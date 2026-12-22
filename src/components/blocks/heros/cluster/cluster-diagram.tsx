'use client'

import { type KeyboardEvent } from 'react'
import { cn } from '@/lib/utils'
import { podColor, type ClusterState } from './use-cluster-sim'

/*
 * Flat SVG view of the same simulated cluster. It is the server-rendered first
 * paint, the fallback for reduced motion and weak devices, and stays clickable.
 */

const NODE_X = [70, 200, 330]
const NODE_Y = 196
const CP = { x: 200, y: 104 }
const INGRESS = { x: 200, y: 34 }

function slotXY(node: number, slot: number) {
  const col = slot % 3
  const row = Math.floor(slot / 3)
  return { x: NODE_X[node] + (col - 1) * 30, y: NODE_Y - 12 + row * 28 }
}

interface Props {
  state: ClusterState
  onKill: (id: string) => void
  className?: string
}

export function ClusterDiagram({ state, onKill, className }: Props) {
  const onKey = (id: string) => (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onKill(id)
    }
  }

  return (
    <svg
      viewBox="0 0 400 262"
      preserveAspectRatio="xMidYMid meet"
      className={cn('h-full w-full', className)}
      role="img"
      aria-label="Diagram of a three-node Kubernetes cluster with an ingress, a control plane and eight pods"
    >
      <defs>
        <radialGradient id="cp-glow">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ingress to each node, control plane to each node */}
      {NODE_X.map((x, i) => (
        <g key={i}>
          <path
            d={`M${INGRESS.x} ${INGRESS.y + 10} C ${INGRESS.x} 120, ${x} 110, ${x} ${NODE_Y - 32}`}
            fill="none"
            stroke="#22d3ee"
            strokeOpacity={state.nodes[i].cordoned ? 0.06 : 0.18}
            strokeWidth="1"
          />
          <line
            x1={CP.x}
            y1={CP.y + 14}
            x2={x}
            y2={NODE_Y - 32}
            stroke="#94a3b8"
            strokeOpacity="0.25"
            strokeDasharray="3 4"
          />
        </g>
      ))}

      {/* Ingress */}
      <ellipse cx={INGRESS.x} cy={INGRESS.y} rx="34" ry="9" fill="none" stroke="#22d3ee" strokeOpacity="0.7" />
      <text x={INGRESS.x} y={INGRESS.y - 15} textAnchor="middle" className="fill-slate-400 font-mono text-[9px]">
        ingress
      </text>

      {/* Control plane */}
      <circle cx={CP.x} cy={CP.y} r="34" fill="url(#cp-glow)" />
      <polygon
        points={`${CP.x},${CP.y - 15} ${CP.x + 15},${CP.y} ${CP.x},${CP.y + 15} ${CP.x - 15},${CP.y}`}
        fill="#0b1220"
        stroke="#38bdf8"
        strokeWidth="1.2"
      />
      <text x={CP.x + 24} y={CP.y + 3} className="fill-slate-400 font-mono text-[9px]">
        control-plane
      </text>

      {/* Nodes */}
      {state.nodes.map((node, i) => (
        <g key={node.name}>
          <rect
            x={NODE_X[i] - 55}
            y={NODE_Y - 32}
            width="110"
            height="66"
            rx="10"
            fill={node.cordoned ? 'rgba(251,191,36,0.06)' : 'rgba(148,163,184,0.05)'}
            stroke={node.cordoned ? '#fbbf24' : '#334155'}
            strokeDasharray={node.cordoned ? '4 3' : undefined}
            style={{ transition: 'stroke 300ms, fill 300ms' }}
          />
          <text x={NODE_X[i]} y={NODE_Y + 50} textAnchor="middle" className="fill-slate-400 font-mono text-[9px]">
            {node.name}
            {node.cordoned ? ' · cordoned' : ''}
          </text>
        </g>
      ))}

      {/* Pods */}
      {state.pods.map((pod) => {
        const { x, y } = slotXY(pod.node, pod.slot)
        const clickable = pod.status === 'Running'
        return (
          <g
            key={pod.id}
            role={clickable ? 'button' : undefined}
            tabIndex={clickable ? 0 : undefined}
            aria-label={clickable ? `Kill pod ${pod.id}` : undefined}
            onClick={clickable ? () => onKill(pod.id) : undefined}
            onKeyDown={clickable ? onKey(pod.id) : undefined}
            className={cn(
              'outline-none [&:focus-visible>rect]:stroke-white',
              clickable && 'cursor-pointer [&:hover>rect]:stroke-white',
              pod.status === 'ContainerCreating' && 'motion-safe:animate-pulse'
            )}
            style={{
              transform: `translate(${x}px, ${y}px)`,
              opacity: pod.status === 'Terminating' ? 0.35 : 1,
              transition: 'opacity 600ms',
            }}
          >
            <title>{`${pod.id} · ${pod.status}`}</title>
            <rect
              x="-10"
              y="-10"
              width="20"
              height="20"
              rx="4"
              fill={podColor(pod)}
              fillOpacity={pod.status === 'Running' ? 0.85 : 0.35}
              stroke={podColor(pod)}
              strokeWidth="1.2"
              style={{ transition: 'fill 300ms, stroke 300ms' }}
            />
          </g>
        )
      })}
    </svg>
  )
}
