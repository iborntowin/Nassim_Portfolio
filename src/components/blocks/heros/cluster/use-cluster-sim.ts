'use client'

import { useCallback, useEffect, useState } from 'react'

/*
 * A tiny Kubernetes control loop that runs in the browser.
 *
 * It models just enough of the real thing for the hero to be honest:
 *  - a ReplicaSet controller that recreates missing pods,
 *  - a scheduler that spreads replicas across nodes (anti-affinity),
 *  - PodDisruptionBudgets (minAvailable = replicas - 1) that refuse an
 *    eviction which would take a service below its budget,
 *  - cordon + drain of a node, then uncordon.
 * Traffic is only counted as failed when a service has no Running pod.
 */

export type AppName = 'web' | 'api' | 'queue'
export type PodStatus = 'Pending' | 'ContainerCreating' | 'Running' | 'Terminating'

export interface Pod {
  id: string
  app: AppName
  node: number
  slot: number
  status: PodStatus
  /** When the current phase ends (performance.now() clock). */
  until: number
  /** Created after the page loaded, so it is a replacement: it flies in from the control plane. */
  fresh: boolean
}

export interface ClusterNode {
  name: string
  cordoned: boolean
  draining: boolean
  drainedAt: number | null
}

export interface ClusterEvent {
  id: number
  at: number
  type: 'Normal' | 'Warning'
  reason: string
  object: string
  message: string
}

export interface ClusterState {
  pods: Pod[]
  nodes: ClusterNode[]
  events: ClusterEvent[]
  seq: number
  heals: number
  served: number
  failed: number
  nextEvictAt: number
  lastTick: number
}

export const APPS: Record<AppName, { replicas: number; hash: string; color: string; rps: number }> = {
  web: { replicas: 3, hash: '7c9d8', color: '#22d3ee', rps: 46 },
  api: { replicas: 3, hash: '5f6b4', color: '#a78bfa', rps: 31 },
  queue: { replicas: 2, hash: '9b2c1', color: '#34d399', rps: 12 },
}

export const APP_NAMES = Object.keys(APPS) as AppName[]
export const NODE_COUNT = 3
export const SLOTS_PER_NODE = 6

export const STATUS_COLORS: Record<Exclude<PodStatus, 'Running'>, string> = {
  Pending: '#e2e8f0',
  ContainerCreating: '#fbbf24',
  Terminating: '#f43f5e',
}

export function podColor(pod: Pod) {
  return pod.status === 'Running' ? APPS[pod.app].color : STATUS_COLORS[pod.status]
}

const PHASE_MS = { Pending: 650, ContainerCreating: 1100, Terminating: 1000 } as const
const MAX_EVENTS = 6
const EVICT_GAP_MS = 750
const UNCORDON_AFTER_MS = 4500
const TICK_MS = 200

// Fixed suffixes so the server render and the first client render match.
const INITIAL: [AppName, number, string][] = [
  ['web', 0, 'x2k4p'],
  ['api', 0, 'm8qzt'],
  ['queue', 0, 'b7wfn'],
  ['web', 1, 'r5jdc'],
  ['api', 1, 'h3vny'],
  ['web', 2, 'k9tlz'],
  ['api', 2, 'p6gxw'],
  ['queue', 2, 'd4scv'],
]

export function initialState(): ClusterState {
  const used = new Array(NODE_COUNT).fill(0)
  return {
    pods: INITIAL.map(([app, node, sfx]) => ({
      id: `${app}-${APPS[app].hash}-${sfx}`,
      app,
      node,
      slot: used[node]++,
      status: 'Running',
      until: 0,
      fresh: false,
    })),
    nodes: Array.from({ length: NODE_COUNT }, (_, i) => ({
      name: `node-${i + 1}`,
      cordoned: false,
      draining: false,
      drainedAt: null,
    })),
    events: [],
    seq: 0,
    heals: 0,
    served: 0,
    failed: 0,
    nextEvictAt: 0,
    lastTick: 0,
  }
}

// The alphabet Kubernetes uses for generated name suffixes (no vowels, no look-alikes).
const ALPHABET = 'bcdfghjklmnpqrstvwxz2456789'
function randomSuffix() {
  let s = ''
  for (let i = 0; i < 5; i++) s += ALPHABET[Math.floor(Math.random() * ALPHABET.length)]
  return s
}

function clone(state: ClusterState): ClusterState {
  return {
    ...state,
    pods: state.pods.map((p) => ({ ...p })),
    nodes: state.nodes.map((n) => ({ ...n })),
    events: [...state.events],
  }
}

function addEvent(
  s: ClusterState,
  now: number,
  type: ClusterEvent['type'],
  reason: string,
  object: string,
  message: string
) {
  s.seq += 1
  s.events = [...s.events, { id: s.seq, at: now, type, reason, object, message }].slice(-MAX_EVENTS)
}

export function runningCount(s: ClusterState, app: AppName) {
  return s.pods.filter((p) => p.app === app && p.status === 'Running').length
}

/** PodDisruptionBudget with minAvailable = replicas - 1. */
function canDisrupt(s: ClusterState, app: AppName) {
  return runningCount(s, app) - 1 >= APPS[app].replicas - 1
}

function pdbRefusal(s: ClusterState, now: number, pod: Pod) {
  addEvent(
    s,
    now,
    'Warning',
    'DisruptionBlocked',
    `pdb/${pod.app}-pdb`,
    `Cannot evict ${pod.id}: needs ${APPS[pod.app].replicas - 1} ${pod.app} pods available`
  )
}

export function killPod(state: ClusterState, now: number, id?: string): ClusterState {
  const s = clone(state)
  let pod: Pod | undefined

  if (id) {
    pod = s.pods.find((p) => p.id === id)
    if (!pod || pod.status !== 'Running') return state
    if (!canDisrupt(s, pod.app)) {
      pdbRefusal(s, now, pod)
      return s
    }
  } else {
    const candidates = s.pods.filter((p) => p.status === 'Running' && canDisrupt(s, p.app))
    if (candidates.length === 0) {
      addEvent(s, now, 'Warning', 'DisruptionBlocked', 'pdb/*', 'Every budget is at its limit, waiting for replicas')
      return s
    }
    pod = candidates[Math.floor(Math.random() * candidates.length)]
  }

  pod.status = 'Terminating'
  pod.until = now + PHASE_MS.Terminating
  addEvent(s, now, 'Normal', 'Killing', `pod/${pod.id}`, `Stopping container ${pod.app}`)
  return s
}

export function drainNode(state: ClusterState, now: number): ClusterState {
  if (state.nodes.some((n) => n.cordoned)) return state
  const s = clone(state)

  // Drain the busiest node: it makes the reschedule easiest to see.
  let target = 0
  let most = -1
  s.nodes.forEach((_, i) => {
    const n = s.pods.filter((p) => p.node === i && p.status !== 'Terminating').length
    if (n > most) {
      most = n
      target = i
    }
  })

  const node = s.nodes[target]
  node.cordoned = true
  node.draining = true
  s.nextEvictAt = now + 300
  addEvent(s, now, 'Normal', 'NodeNotSchedulable', `node/${node.name}`, `Node ${node.name} status is now: NodeNotSchedulable`)
  return s
}

function schedule(s: ClusterState, now: number, app: AppName) {
  let best = -1
  let bestScore = Infinity
  s.nodes.forEach((node, i) => {
    if (node.cordoned) return
    const onNode = s.pods.filter((p) => p.node === i)
    if (onNode.length >= SLOTS_PER_NODE) return
    // Spread replicas of one app first, then balance total load.
    const score = onNode.filter((p) => p.app === app).length * 10 + onNode.length
    if (score < bestScore) {
      bestScore = score
      best = i
    }
  })

  const rs = `${app}-${APPS[app].hash}`
  if (best === -1) {
    addEvent(s, now, 'Warning', 'FailedScheduling', `replicaset/${rs}`, '0/3 nodes are available')
    return false
  }

  const taken = new Set(s.pods.filter((p) => p.node === best).map((p) => p.slot))
  let slot = 0
  while (taken.has(slot)) slot++

  const id = `${rs}-${randomSuffix()}`
  s.pods.push({ id, app, node: best, slot, status: 'Pending', until: now + PHASE_MS.Pending, fresh: true })
  addEvent(s, now, 'Normal', 'SuccessfulCreate', `replicaset/${rs}`, `Created pod: ${id}`)
  addEvent(s, now, 'Normal', 'Scheduled', `pod/${id}`, `Successfully assigned default/${id} to ${s.nodes[best].name}`)
  return true
}

export function step(state: ClusterState, now: number): ClusterState {
  const s = clone(state)
  const dt = state.lastTick ? Math.min(now - state.lastTick, 1000) : 0
  s.lastTick = now

  // 1. Pod phases (kubelet).
  const gone = new Set<string>()
  for (const pod of s.pods) {
    if (pod.status === 'Running' || now < pod.until) continue
    if (pod.status === 'Terminating') {
      gone.add(pod.id)
    } else if (pod.status === 'Pending') {
      pod.status = 'ContainerCreating'
      pod.until = now + PHASE_MS.ContainerCreating
    } else if (pod.status === 'ContainerCreating') {
      pod.status = 'Running'
      addEvent(s, now, 'Normal', 'Started', `pod/${pod.id}`, `Started container ${pod.app}, readiness probe passed`)
      if (pod.fresh) s.heals += 1
    }
  }
  if (gone.size) s.pods = s.pods.filter((p) => !gone.has(p.id))

  // 2. ReplicaSet controller: a terminating pod no longer counts toward replicas.
  for (const app of APP_NAMES) {
    let have = s.pods.filter((p) => p.app === app && p.status !== 'Terminating').length
    while (have < APPS[app].replicas && schedule(s, now, app)) have++
  }

  // 3. Drain, one eviction at a time, respecting the budgets.
  s.nodes.forEach((node, i) => {
    if (node.draining) {
      const onNode = s.pods.filter((p) => p.node === i)
      const remaining = onNode.filter((p) => p.status !== 'Terminating')
      if (remaining.length === 0) {
        if (onNode.length === 0) {
          node.draining = false
          node.drainedAt = now
          addEvent(s, now, 'Normal', 'Drained', `node/${node.name}`, `All pods evicted, ${node.name} is empty`)
        }
        return
      }
      if (now < s.nextEvictAt) return
      const pod = remaining.find((p) => p.status !== 'Running' || canDisrupt(s, p.app))
      if (!pod) return // Budget exhausted: wait for a replacement to become Ready.
      pod.status = 'Terminating'
      pod.until = now + PHASE_MS.Terminating
      s.nextEvictAt = now + EVICT_GAP_MS
      addEvent(s, now, 'Normal', 'Evicted', `pod/${pod.id}`, `Evicted while draining ${node.name}`)
    } else if (node.drainedAt !== null && now - node.drainedAt >= UNCORDON_AFTER_MS) {
      node.cordoned = false
      node.drainedAt = null
      addEvent(s, now, 'Normal', 'NodeSchedulable', `node/${node.name}`, `Node ${node.name} status is now: NodeSchedulable`)
    }
  })

  // 4. Traffic through the Service: only Ready pods are endpoints.
  if (dt > 0) {
    for (const app of APP_NAMES) {
      const n = (APPS[app].rps * (0.85 + Math.random() * 0.3) * dt) / 1000
      if (runningCount(s, app) > 0) s.served += n
      else s.failed += n
    }
  }

  return s
}

/** Runs the control loop while `active` (the hero is on screen and the tab is visible). */
export function useClusterSim(active: boolean) {
  const [state, setState] = useState(initialState)

  useEffect(() => {
    if (!active) return
    setState((s) => ({ ...s, lastTick: 0 }))
    const id = window.setInterval(() => setState((s) => step(s, performance.now())), TICK_MS)
    return () => window.clearInterval(id)
  }, [active])

  const kill = useCallback((id?: string) => setState((s) => killPod(s, performance.now(), id)), [])
  const drain = useCallback(() => setState((s) => drainNode(s, performance.now())), [])

  return { state, kill, drain }
}
