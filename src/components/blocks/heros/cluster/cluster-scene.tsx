'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Edges, Html, Line, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { NODE_COUNT, podColor, type ClusterState, type Pod } from './use-cluster-sim'

/*
 * Three.js view of the simulated cluster. Loaded on demand (see cluster-panel):
 * none of this ships with the first paint.
 */

const RING_RADIUS = 2.3
const CONTROL_PLANE = new THREE.Vector3(0, 1.55, 0)
const INGRESS = new THREE.Vector3(0, 3.05, 0)
const PARTICLES = 72
const SPAWN_PER_SECOND = 24

function nodePosition(i: number) {
  const a = Math.PI / 2 + (i * Math.PI * 2) / NODE_COUNT
  return new THREE.Vector3(Math.cos(a) * RING_RADIUS, 0, Math.sin(a) * RING_RADIUS)
}

const NODE_POSITIONS = Array.from({ length: NODE_COUNT }, (_, i) => nodePosition(i))

function slotPosition(node: number, slot: number, out = new THREE.Vector3()) {
  const col = slot % 3
  const row = Math.floor(slot / 3)
  const base = NODE_POSITIONS[node]
  return out.set(base.x + (col - 1) * 0.42, 0.3, base.z + (row - 0.5) * 0.46)
}

const LABEL_CLASS =
  'pointer-events-none select-none whitespace-nowrap rounded border border-white/10 bg-[#070a12]/80 px-1.5 py-0.5 font-mono text-[10px] text-slate-300'

/* ---------------------------------------------------------------- pods -- */

interface PodMeshProps {
  pod: Pod
  hovered: boolean
  onHover: (id: string | null) => void
  onKill: (id: string) => void
}

function PodMesh({ pod, hovered, onHover, onKill }: PodMeshProps) {
  const mesh = useRef<THREE.Mesh>(null)
  const material = useRef<THREE.MeshStandardMaterial>(null)
  const target = useMemo(() => slotPosition(pod.node, pod.slot), [pod.node, pod.slot])
  // Replacements are born at the control plane and fly to the node the scheduler picked.
  const position = useRef(pod.fresh ? CONTROL_PLANE.clone() : target.clone())
  const scale = useRef(pod.fresh ? 0.15 : 1)
  const color = useMemo(() => new THREE.Color(), [])

  useFrame((state, dt) => {
    if (!mesh.current || !material.current) return
    const t = state.clock.elapsedTime
    const ease = 1 - Math.exp(-dt * (pod.status === 'Pending' ? 4 : 7))

    position.current.lerp(target, ease)
    const bob = pod.status === 'Running' ? Math.sin(t * 2 + pod.slot) * 0.025 : 0
    mesh.current.position.set(position.current.x, position.current.y + bob, position.current.z)

    const goalScale = pod.status === 'Terminating' ? 0.001 : hovered ? 1.25 : 1
    scale.current += (goalScale - scale.current) * (1 - Math.exp(-dt * 6))
    mesh.current.scale.setScalar(scale.current)
    mesh.current.rotation.y += dt * (pod.status === 'ContainerCreating' ? 3 : 0.4)

    color.set(podColor(pod))
    material.current.color.lerp(color, ease)
    material.current.emissive.lerp(color, ease)
    material.current.emissiveIntensity =
      pod.status === 'ContainerCreating' ? 0.5 + Math.sin(t * 10) * 0.35 : pod.status === 'Terminating' ? 1.4 : 0.7
    material.current.wireframe = pod.status === 'ContainerCreating' || pod.status === 'Pending'
  })

  const killable = pod.status === 'Running'

  return (
    <mesh
      ref={mesh}
      onPointerOver={(e) => {
        e.stopPropagation()
        onHover(pod.id)
        document.body.style.cursor = killable ? 'pointer' : 'default'
      }}
      onPointerOut={() => {
        onHover(null)
        document.body.style.cursor = ''
      }}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation()
        // Ignore the click that ends a drag-to-rotate.
        if (e.delta > 4 || !killable) return
        onKill(pod.id)
      }}
    >
      <boxGeometry args={[0.28, 0.28, 0.28]} />
      <meshStandardMaterial ref={material} roughness={0.35} metalness={0.2} toneMapped={false} />
      {hovered && (
        <Html center position={[0, 0.42, 0]} zIndexRange={[30, 0]}>
          <div className={LABEL_CLASS}>
            {pod.id} <span className="text-slate-500">·</span>{' '}
            <span className={killable ? 'text-emerald-300' : 'text-amber-300'}>{pod.status}</span>
            {killable && <span className="text-rose-300"> · click to kill</span>}
          </div>
        </Html>
      )}
    </mesh>
  )
}

/* ------------------------------------------------------------- traffic -- */

interface Particle {
  active: boolean
  t: number
  speed: number
  from: THREE.Vector3
  ctrl: THREE.Vector3
  to: THREE.Vector3
  pos: THREE.Vector3
  podId: string
  app: Pod['app']
}

function pickRunning(pods: Pod[], app?: Pod['app']) {
  const ready = pods.filter((p) => p.status === 'Running' && (!app || p.app === app))
  return ready.length ? ready[Math.floor(Math.random() * ready.length)] : undefined
}

/** Requests leave the ingress and land on Ready pods; in-flight ones reroute when a pod dies. */
function Traffic({ podsRef }: { podsRef: React.MutableRefObject<Pod[]> }) {
  const mesh = useRef<THREE.InstancedMesh>(null)
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const point = useMemo(() => new THREE.Vector3(), [])
  const spawnDebt = useRef(0)
  const particles = useMemo<Particle[]>(
    () =>
      Array.from({ length: PARTICLES }, () => ({
        active: false,
        t: 0,
        speed: 1,
        from: new THREE.Vector3(),
        ctrl: new THREE.Vector3(),
        to: new THREE.Vector3(),
        pos: new THREE.Vector3(),
        podId: '',
        app: 'web' as const,
      })),
    []
  )

  const aim = (p: Particle, pod: Pod, from: THREE.Vector3) => {
    p.podId = pod.id
    p.app = pod.app
    p.from.copy(from)
    slotPosition(pod.node, pod.slot, p.to)
    p.ctrl.copy(p.from).add(p.to).multiplyScalar(0.5)
    p.ctrl.y += 0.9
    p.t = 0
  }

  useFrame((_, rawDt) => {
    if (!mesh.current) return
    const dt = Math.min(rawDt, 0.05)
    const pods = podsRef.current
    const byId = new Map(pods.map((p) => [p.id, p]))

    spawnDebt.current += dt * SPAWN_PER_SECOND
    while (spawnDebt.current >= 1) {
      spawnDebt.current -= 1
      const slot = particles.find((p) => !p.active)
      const pod = pickRunning(pods)
      if (!slot || !pod) break
      slot.active = true
      slot.speed = 0.7 + Math.random() * 0.5
      slot.pos.copy(INGRESS)
      aim(slot, pod, INGRESS)
    }

    particles.forEach((p, i) => {
      if (p.active) {
        const pod = byId.get(p.podId)
        if (!pod || pod.status !== 'Running') {
          // Endpoint removed from the Service: retry on another Ready replica.
          const next = pickRunning(pods, p.app)
          if (next) aim(p, next, p.pos)
          else p.active = false
        }
      }

      if (p.active) {
        p.t += dt * p.speed
        if (p.t >= 1) p.active = false
      }

      if (p.active) {
        const u = 1 - p.t
        point
          .copy(p.from)
          .multiplyScalar(u * u)
          .addScaledVector(p.ctrl, 2 * u * p.t)
          .addScaledVector(p.to, p.t * p.t)
        p.pos.copy(point)
        dummy.position.copy(point)
        dummy.scale.setScalar(1)
      } else {
        dummy.scale.setScalar(0)
      }
      dummy.updateMatrix()
      mesh.current!.setMatrixAt(i, dummy.matrix)
    })
    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, PARTICLES]} frustumCulled={false}>
      <sphereGeometry args={[0.035, 8, 8]} />
      <meshBasicMaterial color="#7dd3fc" toneMapped={false} transparent opacity={0.9} />
    </instancedMesh>
  )
}

/* ------------------------------------------------------- infrastructure -- */

function ControlPlane() {
  const outer = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    if (outer.current) {
      outer.current.rotation.y += dt * 0.5
      outer.current.rotation.x += dt * 0.2
    }
  })
  return (
    <group position={CONTROL_PLANE}>
      <mesh ref={outer}>
        <icosahedronGeometry args={[0.36, 0]} />
        <meshBasicMaterial color="#38bdf8" wireframe toneMapped={false} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.13, 16, 16]} />
        <meshBasicMaterial color="#e0f2fe" toneMapped={false} />
      </mesh>
      <pointLight color="#38bdf8" intensity={4} distance={4} />
      <Html center position={[0, 0.58, 0]} zIndexRange={[20, 0]}>
        <div className={LABEL_CLASS}>control-plane</div>
      </Html>
    </group>
  )
}

function Ingress() {
  const ring = useRef<THREE.Mesh>(null)
  useFrame((state) => {
    if (ring.current) ring.current.rotation.z = state.clock.elapsedTime * 0.6
  })
  return (
    <group position={INGRESS}>
      <mesh ref={ring} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.42, 0.025, 8, 48]} />
        <meshBasicMaterial color="#22d3ee" toneMapped={false} />
      </mesh>
      <Html center position={[0, 0.36, 0]} zIndexRange={[20, 0]}>
        <div className={LABEL_CLASS}>ingress</div>
      </Html>
    </group>
  )
}

function WorkerNode({ index, name, cordoned }: { index: number; name: string; cordoned: boolean }) {
  const pos = NODE_POSITIONS[index]
  const edge = cordoned ? '#fbbf24' : '#38bdf8'
  return (
    <group position={pos}>
      <mesh>
        <cylinderGeometry args={[0.95, 1.02, 0.14, 6]} />
        <meshStandardMaterial color={cordoned ? '#2a1f08' : '#0d1424'} roughness={0.6} metalness={0.3} />
        <Edges color={edge} threshold={15} />
      </mesh>
      <Html center position={[0, -0.32, 0]} zIndexRange={[20, 0]}>
        <div className={LABEL_CLASS}>
          {name}
          {cordoned && <span className="text-amber-300"> · SchedulingDisabled</span>}
        </div>
      </Html>
    </group>
  )
}

/** Narrow stages (phones) need the camera further back to keep all three nodes in frame. */
function FitCamera() {
  const camera = useThree((s) => s.camera)
  const width = useThree((s) => s.size.width)
  const height = useThree((s) => s.size.height)
  useEffect(() => {
    const aspect = width / Math.max(height, 1)
    camera.position.setLength(aspect < 1.1 ? 13 : aspect < 1.6 ? 11.2 : 10.4)
  }, [camera, width, height])
  return null
}

/* ----------------------------------------------------------------- scene -- */

export interface ClusterSceneProps {
  state: ClusterState
  onKill: (id: string) => void
  onReady: () => void
  active: boolean
  /** Drag-to-rotate. Off on touch screens so the page still scrolls. */
  rotatable: boolean
}

export default function ClusterScene({ state, onKill, onReady, active, rotatable }: ClusterSceneProps) {
  const podsRef = useRef(state.pods)
  podsRef.current = state.pods
  const [hovered, setHovered] = useState<string | null>(null)

  const cpLinks = useMemo(
    () => NODE_POSITIONS.map((p) => [CONTROL_PLANE.toArray(), [p.x, 0.08, p.z]] as [number, number, number][]),
    []
  )

  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.75]}
      camera={{ position: [0, 3.9, 8.6], fov: 36 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      onCreated={() => onReady()}
      onPointerMissed={() => setHovered(null)}
    >
      <FitCamera />
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 6, 4]} intensity={0.9} />

      <group position={[0, -0.35, 0]}>
        <gridHelper args={[9, 18, '#1e293b', '#111827']} position={[0, -0.08, 0]} />

        {cpLinks.map((pts, i) => (
          <Line key={i} points={pts} color="#64748b" lineWidth={1} dashed dashSize={0.12} gapSize={0.1} transparent opacity={0.5} />
        ))}

        <Ingress />
        <ControlPlane />
        {state.nodes.map((node, i) => (
          <WorkerNode key={node.name} index={i} name={node.name} cordoned={node.cordoned} />
        ))}
        {state.pods.map((pod) => (
          <PodMesh key={pod.id} pod={pod} hovered={hovered === pod.id} onHover={setHovered} onKill={onKill} />
        ))}
        <Traffic podsRef={podsRef} />
      </group>

      <OrbitControls
        enablePan={false}
        enableZoom={false}
        enableRotate={rotatable}
        autoRotate
        autoRotateSpeed={0.6}
        minPolarAngle={Math.PI / 5}
        maxPolarAngle={Math.PI / 2.3}
        target={[0, 0.6, 0]}
      />
    </Canvas>
  )
}
