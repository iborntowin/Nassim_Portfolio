'use client'

import { Component, useEffect, useRef, useState, type ReactNode } from 'react'
import dynamic from 'next/dynamic'
import { Skull, ServerOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ClusterDiagram } from './cluster-diagram'
import { APPS, APP_NAMES, useClusterSim } from './use-cluster-sim'

// three.js + R3F only download once the hero is on screen and the browser is idle.
const ClusterScene = dynamic(() => import('./cluster-scene'), { ssr: false })

/** If WebGL or the scene throws, drop back to the SVG diagram instead of taking the page down. */
class SceneBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {
    this.props.onError()
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

/** WebGL only where it will run smoothly and the visitor has not asked for less motion. */
function canRun3D() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  if (nav.connection?.saveData) return false
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 4) return false
  if (nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency < 4) return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

function age(ms: number) {
  const s = Math.max(0, Math.round(ms / 1000))
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m`
}

const fmt = new Intl.NumberFormat('en-US')

export default function ClusterPanel() {
  const rootRef = useRef<HTMLDivElement>(null)
  const [onScreen, setOnScreen] = useState(false)
  const [pageVisible, setPageVisible] = useState(true)
  const [want3D, setWant3D] = useState(false)
  const [ready3D, setReady3D] = useState(false)
  const [rotatable, setRotatable] = useState(true)
  const [failed3D, setFailed3D] = useState(false)

  const active = onScreen && pageVisible
  const { state, kill, drain } = useClusterSim(active)

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.05 })
    io.observe(el)
    const onVis = () => setPageVisible(document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', onVis)
    setRotatable(!window.matchMedia('(pointer: coarse)').matches)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  // Load the 3D scene after first paint, when the main thread is free.
  useEffect(() => {
    if (!onScreen || want3D || failed3D || !canRun3D()) return
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number
      cancelIdleCallback?: (id: number) => void
    }
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setWant3D(true), { timeout: 2500 })
      return () => w.cancelIdleCallback?.(id)
    }
    const id = window.setTimeout(() => setWant3D(true), 800)
    return () => window.clearTimeout(id)
  }, [onScreen, want3D, failed3D])

  const ready = state.pods.filter((p) => p.status === 'Running').length
  const desired = APP_NAMES.reduce((n, app) => n + APPS[app].replicas, 0)
  const draining = state.nodes.some((n) => n.cordoned)
  const now = typeof performance !== 'undefined' ? performance.now() : 0

  return (
    <div ref={rootRef} className="relative">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-[radial-gradient(circle_at_70%_20%,rgba(56,189,248,0.18),transparent_60%),radial-gradient(circle_at_20%_80%,rgba(124,58,237,0.20),transparent_60%)] blur-2xl"
      />

      <section
        aria-label="Interactive Kubernetes cluster simulation"
        className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0a0e17]/90 shadow-[0_30px_80px_-30px_rgba(56,189,248,0.45)] backdrop-blur-xl"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent"
        />

        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div aria-hidden="true" className="flex shrink-0 gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
            </div>
            <span className="truncate font-mono text-xs text-slate-300 sm:text-sm">kubectl get pods --watch</span>
          </div>
          <span className="shrink-0 rounded-full border border-white/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-400">
            simulated<span className="hidden sm:inline"> · in your browser</span>
          </span>
        </div>

        {/* Stage */}
        <div className="relative h-72 sm:h-80">
          <ClusterDiagram
            state={state}
            onKill={kill}
            className={cn('absolute inset-0 p-3 transition-opacity duration-700', ready3D && 'pointer-events-none opacity-0')}
          />
          {want3D && !failed3D && (
            <div
              aria-hidden="true"
              className={cn('absolute inset-0 transition-opacity duration-700', ready3D ? 'opacity-100' : 'opacity-0')}
            >
              <SceneBoundary
                onError={() => {
                  setFailed3D(true)
                  setReady3D(false)
                }}
              >
                <ClusterScene
                  state={state}
                  onKill={kill}
                  onReady={() => setReady3D(true)}
                  active={active}
                  rotatable={rotatable}
                />
              </SceneBoundary>
            </div>
          )}

          <div className="pointer-events-none absolute left-3 top-3 flex gap-3 font-mono text-[10px] text-slate-400">
            {APP_NAMES.map((app) => (
              <span key={app} className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-sm" style={{ background: APPS[app].color }} />
                {app}
              </span>
            ))}
          </div>
          <p className="pointer-events-none absolute right-3 top-3 font-mono text-[10px] text-slate-500">
            {ready3D && rotatable ? 'drag to rotate · ' : ''}click a pod to kill it
          </p>
        </div>

        {/* Stats */}
        <dl className="grid grid-cols-4 divide-x divide-white/5 border-t border-white/10 font-mono">
          {[
            { label: 'ready', value: `${ready}/${desired}`, tone: ready === desired ? 'text-emerald-300' : 'text-amber-300' },
            { label: 'healed', value: fmt.format(state.heals), tone: 'text-cyan-300' },
            { label: 'requests', value: fmt.format(Math.floor(state.served)), tone: 'text-slate-200' },
            {
              label: 'failed',
              value: fmt.format(Math.floor(state.failed)),
              tone: state.failed >= 1 ? 'text-rose-300' : 'text-emerald-300',
            },
          ].map((s) => (
            <div key={s.label} className="px-2 py-2.5 text-center sm:px-3">
              <dt className="text-[9px] uppercase tracking-[0.16em] text-slate-500 sm:text-[10px]">{s.label}</dt>
              <dd className={cn('mt-0.5 text-sm font-semibold tabular-nums sm:text-base', s.tone)}>{s.value}</dd>
            </div>
          ))}
        </dl>

        {/* Chaos controls */}
        <div className="grid grid-cols-2 gap-2 border-t border-white/10 px-3 py-3 sm:px-4">
          <button
            type="button"
            onClick={() => kill()}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 font-mono text-xs font-semibold text-rose-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-400/60 hover:bg-rose-500/15 active:translate-y-0"
          >
            <Skull className="h-3.5 w-3.5" />
            kill a random pod
          </button>
          <button
            type="button"
            onClick={drain}
            disabled={draining}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 font-mono text-xs font-semibold text-amber-200 transition-all duration-200 enabled:hover:-translate-y-0.5 enabled:hover:border-amber-400/60 enabled:hover:bg-amber-500/15 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ServerOff className="h-3.5 w-3.5" />
            {draining ? 'draining…' : 'drain a node'}
          </button>
        </div>

        {/* Event log */}
        <div
          aria-live="polite"
          className="h-[5.5rem] overflow-hidden border-t border-white/10 bg-black/30 px-3 py-2 font-mono text-[10.5px] leading-[1.15rem] sm:px-4"
        >
          {state.events.length === 0 ? (
            <p className="text-slate-500">
              <span className="text-cyan-400">$</span> 3 nodes Ready · 8 pods Running · waiting for chaos
            </p>
          ) : (
            state.events
              .slice(-4)
              .reverse()
              .map((e) => (
                <p key={e.id} className="flex gap-2 truncate">
                  <span className="w-6 shrink-0 text-right text-slate-600">{age(now - e.at)}</span>
                  <span className={cn('w-14 shrink-0', e.type === 'Warning' ? 'text-amber-300' : 'text-slate-500')}>
                    {e.type}
                  </span>
                  <span className="shrink-0 text-cyan-300">{e.reason}</span>
                  <span className="truncate text-slate-400">{e.message}</span>
                </p>
              ))
          )}
        </div>
      </section>
    </div>
  )
}
