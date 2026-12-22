'use client'

import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react'
import {
  Check,
  Download,
  FlaskConical,
  GitBranch,
  ListChecks,
  Loader2,
  Mail,
  Package,
  RotateCcw,
  Rocket,
  ShieldCheck,
} from 'lucide-react'
import { cn } from '@/lib/utils'

/*
 * "Deploy me to your team": a CI/CD pipeline the visitor triggers with their
 * company name. Every log line is a fact from the CV, nothing invented.
 */

type Tone = 'cmd' | 'ok' | 'info' | 'dim' | 'warn'
type StageStatus = 'queued' | 'running' | 'passed'

interface LogLine {
  id: number
  at: number
  text: string
  tone: Tone
}

interface Stage {
  key: string
  name: string
  icon: ComponentType<{ className?: string }>
  lines: [Tone, string][]
}

const EMAIL = 'nassimmaaoui@outlook.com'
const LINE_MS = 185
const STAGE_GAP_MS = 260

function slugify(input: string) {
  const slug = input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 28)
  return slug || 'your-team'
}

function buildStages(ns: string, projectCount: number): Stage[] {
  return [
    {
      key: 'checkout',
      name: 'checkout',
      icon: GitBranch,
      lines: [
        ['cmd', 'git clone https://github.com/iborntowin/nassim.git'],
        ['dim', 'Receiving objects: 100% · 5 roles, 2 degrees'],
        ['info', 'HEAD is at ESPRIT · Computer Engineering, Cloud & Network Architecture'],
        ['ok', 'graduating June 2027'],
      ],
    },
    {
      key: 'lint',
      name: 'lint',
      icon: ListChecks,
      lines: [
        ['cmd', 'skills-lint --strict'],
        ['ok', 'kubernetes ✓  openstack ✓  ansible ✓  docker ✓'],
        ['ok', 'prometheus ✓  grafana ✓  python ✓  linux ✓'],
        ['dim', '8 skills checked against shipped projects, 0 unbacked claims'],
      ],
    },
    {
      key: 'test',
      name: 'test',
      icon: FlaskConical,
      lines: [
        ['cmd', `run-tests ./projects (${projectCount} suites)`],
        ['ok', 'PASS huawei: 30–60 min manual health check → 4 s diff, 23 radio sites'],
        ['ok', 'PASS victory-school: every pod force-deleted 6× under load, back in 1 s'],
        ['ok', 'PASS openstack: private cloud built from bare metal'],
        ['ok', 'PASS tech4iot: board power consumption −30%'],
        ['info', '4 internships + 1 client project in production · all green'],
      ],
    },
    {
      key: 'policy',
      name: 'policy',
      icon: ShieldCheck,
      lines: [
        ['cmd', 'policy-check --contract internship'],
        ['ok', 'duration: 6 months, end-of-studies ✓'],
        ['ok', 'window: December 2026 – May 2027 ✓'],
        ['ok', 'location: Tunis · remote · EU/EEA with work-permit sponsorship ✓'],
      ],
    },
    {
      key: 'build',
      name: 'build',
      icon: Package,
      lines: [
        ['cmd', 'podman build -t nassim:2027 .'],
        ['dim', 'STEP 1/4: FROM esprit/cloud-network-architecture'],
        ['dim', 'STEP 2/4: COPY huawei/ felcloud/ tech4iot/ eleonetech/'],
        ['dim', 'STEP 3/4: RUN ship --push-to-deploy --observe --break-it-on-purpose'],
        ['ok', 'STEP 4/4: Successfully tagged localhost/nassim:2027'],
      ],
    },
    {
      key: 'deploy',
      name: 'deploy',
      icon: Rocket,
      lines: [
        ['cmd', `kubectl apply -n ${ns} -f nassim.yaml`],
        ['ok', `deployment.apps/nassim created in namespace ${ns}`],
        ['dim', `Waiting for rollout: 0 of 1 updated replicas are available…`],
        ['warn', 'rollout paused: waiting for approval from your team'],
      ],
    },
  ]
}

function stamp(ms: number) {
  const s = ms / 1000
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${(s % 60).toFixed(1).padStart(4, '0')}`
}

const TONE: Record<Tone, string> = {
  cmd: 'text-slate-100',
  ok: 'text-emerald-300',
  info: 'text-cyan-300',
  dim: 'text-slate-500',
  warn: 'text-amber-300',
}

/* ------------------------------------------------------------ confetti -- */

function burst(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const { width, height } = canvas.getBoundingClientRect()
  canvas.width = width * dpr
  canvas.height = height * dpr
  ctx.scale(dpr, dpr)

  const colors = ['#22d3ee', '#a78bfa', '#34d399', '#f5f5fa', '#fbbf24']
  const parts = Array.from({ length: 140 }, () => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9
    const speed = 6 + Math.random() * 9
    return {
      x: width / 2,
      y: height * 0.62,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 3 + Math.random() * 5,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.4,
      color: colors[Math.floor(Math.random() * colors.length)],
    }
  })

  const start = performance.now()
  const frame = (now: number) => {
    const t = now - start
    ctx.clearRect(0, 0, width, height)
    ctx.globalAlpha = Math.max(0, 1 - t / 2600)
    for (const p of parts) {
      p.vy += 0.28
      p.vx *= 0.99
      p.x += p.vx
      p.y += p.vy
      p.rot += p.vr
      ctx.save()
      ctx.translate(p.x, p.y)
      ctx.rotate(p.rot)
      ctx.fillStyle = p.color
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2)
      ctx.restore()
    }
    if (t < 2600) requestAnimationFrame(frame)
    else ctx.clearRect(0, 0, width, height)
  }
  requestAnimationFrame(frame)
}

/* ----------------------------------------------------------- component -- */

export default function DeployMe({ projectCount }: { projectCount: number }) {
  const [company, setCompany] = useState('')
  const [phase, setPhase] = useState<'idle' | 'running' | 'done'>('idle')
  const [statuses, setStatuses] = useState<StageStatus[]>([])
  const [durations, setDurations] = useState<number[]>([])
  const [logs, setLogs] = useState<LogLine[]>([])
  const [deployedTo, setDeployedTo] = useState({ name: '', ns: '' })
  const runId = useRef(0)
  const logRef = useRef<HTMLDivElement>(null)
  const confettiRef = useRef<HTMLCanvasElement>(null)
  const gateRef = useRef<HTMLDivElement>(null)
  const stages = buildStages(deployedTo.ns || 'your-team', projectCount)

  useEffect(() => () => void (runId.current += 1), [])

  useEffect(() => {
    const el = logRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [logs])

  const run = useCallback(async () => {
    const id = ++runId.current
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const pace = reduced ? 0.15 : 1
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms * pace))
    const alive = () => runId.current === id

    const name = company.trim().slice(0, 40) || 'your team'
    const ns = slugify(company)
    const plan = buildStages(ns, projectCount)
    const t0 = performance.now()
    let seq = 0
    const log = (tone: Tone, text: string) =>
      setLogs((prev) => [...prev, { id: ++seq, at: performance.now() - t0, tone, text }])

    setDeployedTo({ name, ns })
    setPhase('running')
    setStatuses(plan.map(() => 'queued'))
    setDurations(plan.map(() => 0))
    setLogs([])
    log('dim', `Triggered by push to main · workflow hire.yml · target ${ns}`)

    for (let i = 0; i < plan.length; i++) {
      await sleep(STAGE_GAP_MS)
      if (!alive()) return
      const started = performance.now()
      setStatuses((s) => s.map((v, j) => (j === i ? 'running' : v)))
      log('info', `▸ ${plan[i].name}`)
      for (const [tone, text] of plan[i].lines) {
        await sleep(LINE_MS + Math.random() * 110)
        if (!alive()) return
        log(tone, text)
      }
      const took = performance.now() - started
      setStatuses((s) => s.map((v, j) => (j === i ? 'passed' : v)))
      setDurations((d) => d.map((v, j) => (j === i ? took : v)))
    }

    await sleep(400)
    if (!alive()) return
    setPhase('done')
    if (!reduced && confettiRef.current) burst(confettiRef.current)
    // On small screens the approval gate opens below the fold: bring it into view.
    window.setTimeout(() => {
      if (alive()) gateRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' })
    }, 450)
  }, [company, projectCount])

  const mailto = `mailto:${EMAIL}?subject=${encodeURIComponent(
    `Internship at ${deployedTo.name}`
  )}&body=${encodeURIComponent(
    `Hi Nassim,\n\nYour pipeline deployed you to ${deployedTo.name}. We'd like to talk about a six-month internship.\n\n`
  )}`

  // How far the connecting line has filled: up to the furthest stage that started.
  const reached = Math.max(0, statuses.reduce((m, s, i) => (s !== 'queued' ? i : m), -1))

  return (
    <section id="deploy-me" aria-labelledby="deploy-me-title" className="relative px-4 py-20 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/3 mx-auto h-72 max-w-4xl rounded-full bg-[radial-gradient(ellipse,rgba(56,189,248,0.14),transparent_65%)] blur-2xl"
      />

      <div className="relative mx-auto max-w-3xl text-center">
        <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-[var(--color-secondary-accent)]">
          One last pipeline
        </p>
        <h2
          id="deploy-me-title"
          className="mb-4 text-balance text-3xl font-bold text-[var(--color-text-primary)] sm:text-4xl"
        >
          Deploy me to your team
        </h2>
        <p className="text-pretty text-base leading-relaxed text-[var(--color-text-secondary)]">
          Type your company and push. The pipeline checks my work against everything on this page, then
          waits for the one step only you can do.
        </p>
      </div>

      <div className="relative mx-auto mt-10 max-w-5xl">
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0a0e17]/90 shadow-[0_30px_80px_-30px_rgba(56,189,248,0.35)] backdrop-blur-xl">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent"
          />

          {/* Workflow header */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-white/10 bg-white/[0.03] px-4 py-3 font-mono text-xs text-slate-400 sm:px-5">
            <span className="text-slate-200">iborntowin/nassim</span>
            <span className="inline-flex items-center gap-1.5">
              <GitBranch className="h-3.5 w-3.5" /> main
            </span>
            <span>.github/workflows/hire.yml</span>
            <span
              className={cn(
                'ml-auto rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wider',
                phase === 'done'
                  ? 'border-amber-400/40 text-amber-300'
                  : phase === 'running'
                    ? 'border-cyan-400/40 text-cyan-300'
                    : 'border-white/10 text-slate-500'
              )}
            >
              {phase === 'done' ? 'awaiting approval' : phase === 'running' ? 'in progress' : 'idle'}
            </span>
          </div>

          {/* Trigger */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (phase !== 'running') run()
            }}
            className="flex flex-col gap-3 border-b border-white/10 px-4 py-4 sm:flex-row sm:items-center sm:px-5"
          >
            <label className="flex flex-1 items-center gap-2 rounded-lg border border-white/10 bg-black/30 px-3 font-mono text-sm focus-within:border-cyan-400/50">
              <span className="shrink-0 text-slate-500">deploy to</span>
              <input
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                maxLength={40}
                placeholder="your company"
                aria-label="Your company name"
                disabled={phase === 'running'}
                className="h-11 min-w-0 flex-1 bg-transparent text-slate-100 placeholder:text-slate-600 focus:outline-none disabled:opacity-60"
              />
            </label>
            <button
              type="submit"
              disabled={phase === 'running'}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-cyan-400/40 bg-cyan-400/10 px-5 font-mono text-sm font-semibold text-cyan-100 transition-all duration-300 enabled:hover:-translate-y-0.5 enabled:hover:border-cyan-300/70 enabled:hover:bg-cyan-400/15 disabled:cursor-wait disabled:opacity-60"
            >
              {phase === 'running' ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> running…
                </>
              ) : phase === 'done' ? (
                <>
                  <RotateCcw className="h-4 w-4" /> push again
                </>
              ) : (
                <>
                  <span className="text-cyan-400">$</span> git push
                </>
              )}
            </button>
          </form>

          {/* Pipeline graph */}
          <div className="relative px-4 pb-4 pt-6 sm:px-8">
            <div className="relative">
            <div aria-hidden="true" className="absolute left-[8.333%] right-[8.333%] top-5 hidden h-px bg-white/10 sm:block">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-[width] duration-500 ease-out"
                style={{ width: `${(reached / (stages.length - 1)) * 100}%` }}
              />
            </div>
            <ol className="relative grid grid-cols-3 gap-y-5 sm:grid-cols-6">
              {stages.map((stage, i) => {
                const status: StageStatus = statuses[i] ?? 'queued'
                const Icon = stage.icon
                return (
                  <li key={stage.key} className="flex flex-col items-center gap-2 text-center">
                    <span
                      className={cn(
                        'relative flex h-10 w-10 items-center justify-center rounded-full border bg-[#0a0e17] transition-all duration-300',
                        status === 'passed' && 'border-emerald-400/60 text-emerald-300 shadow-[0_0_24px_-6px_rgba(52,211,153,0.8)]',
                        status === 'running' && 'scale-110 border-cyan-400/70 text-cyan-300 shadow-[0_0_28px_-4px_rgba(34,211,238,0.9)]',
                        status === 'queued' && 'border-white/10 text-slate-500'
                      )}
                    >
                      {status === 'passed' ? (
                        <Check className="h-4 w-4" />
                      ) : status === 'running' ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Icon className="h-4 w-4" />
                      )}
                    </span>
                    <span className={cn('font-mono text-xs', status === 'queued' ? 'text-slate-500' : 'text-slate-200')}>
                      {stage.name}
                    </span>
                    <span className="h-3 font-mono text-[10px] text-slate-500">
                      {status === 'passed' ? `${(durations[i] / 1000).toFixed(1)}s` : status === 'running' ? 'running' : ''}
                    </span>
                  </li>
                )
              })}
            </ol>
            </div>
          </div>

          {/* Log */}
          <div
            ref={logRef}
            aria-live="polite"
            className="mx-4 mb-4 h-56 overflow-y-auto rounded-xl border border-white/5 bg-black/40 p-4 font-mono text-[12px] leading-6 sm:mx-5"
          >
            {phase === 'idle' ? (
              <p className="text-slate-500">
                <span className="text-cyan-400">$</span> waiting for a push · type your company above and run{' '}
                <span className="text-slate-300">git push</span>
                <span className="ml-0.5 inline-block h-3.5 w-2 translate-y-0.5 bg-cyan-400/80 motion-safe:animate-pulse" />
              </p>
            ) : (
              logs.map((l) => (
                <p key={l.id} className="flex gap-3">
                  <span className="shrink-0 select-none text-slate-600">{stamp(l.at)}</span>
                  <span className={cn('min-w-0 break-words', TONE[l.tone])}>
                    {l.tone === 'cmd' && <span className="text-cyan-400">$ </span>}
                    {l.text}
                  </span>
                </p>
              ))
            )}
          </div>

          {/* Approval gate */}
          <div
            className={cn(
              'grid transition-all duration-700 ease-out',
              phase === 'done' ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
            )}
          >
            <div ref={gateRef} className="overflow-hidden" inert={phase !== 'done'}>
              <div className="flex flex-col items-center gap-4 border-t border-white/10 bg-gradient-to-b from-emerald-400/[0.06] to-transparent px-5 py-7 text-center">
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-emerald-300">
                  ✓ all checks passed
                </p>
                <p className="text-balance text-2xl font-bold text-white sm:text-3xl">
                  Nassim is ready to ship to{' '}
                  <span className="bg-gradient-to-r from-cyan-300 to-emerald-300 bg-clip-text text-transparent">
                    {deployedTo.name}
                  </span>
                </p>
                <p className="max-w-xl text-sm text-slate-400">
                  The rollout is paused on one manual gate. Approve it and let&apos;s talk.
                  Available December 2026 to May 2027.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={mailto}
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-emerald-400 px-5 text-sm font-semibold text-[#04120c] transition-all duration-300 hover:-translate-y-0.5 hover:bg-emerald-300 hover:shadow-[0_12px_30px_-12px_rgba(52,211,153,0.8)]"
                  >
                    <Mail className="h-4 w-4" />
                    Approve the rollout
                  </a>
                  <a
                    href="/cv/Nassim-Maaoui-CV.pdf"
                    download
                    className="inline-flex h-11 items-center gap-2 rounded-lg border border-white/15 px-5 text-sm text-slate-200 transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-400/50 hover:text-cyan-200"
                  >
                    <Download className="h-4 w-4" />
                    Read the manifest (CV)
                  </a>
                </div>
              </div>
            </div>
          </div>

          <canvas ref={confettiRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
        </div>
      </div>
    </section>
  )
}
