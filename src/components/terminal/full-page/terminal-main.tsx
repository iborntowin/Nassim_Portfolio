"use client"

import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import {
  executeCommand,
  CommandContext,
  getCommandSuggestions,
  COMMAND_REGISTRY,
} from '../core/command-registry'
import { completeArgs, describeCommand, TERMINAL_THEMES, type TerminalThemeName } from '../core/portfolio-commands'
import { TerminalOutput, type TerminalLine } from './terminal-output'
import { TerminalInput, Prompt } from './terminal-input'
import { MatrixRain } from './matrix-rain'
import { InlineContactForm, type ContactFormData } from '../forms/inline-contact-form'
import { LegendModeOverlay } from '../effects/legend-mode-overlay'
import { THEMES, themeStyle } from './themes'

const EMAIL = 'nassimmaaoui@outlook.com'
const THEME_KEY = 'cloud-console-theme'
const QUICK = ['neofetch', 'status', 'projects', 'skills', 'resume', 'contact', 'help']

type Completion = { value: string; hint: string }

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

function clock() {
  return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export function FullPageTerminal() {
  const router = useRouter()
  const [lines, setLines] = useState<TerminalLine[]>([])
  const [input, setInput] = useState('')
  const [caret, setCaret] = useState(0)
  const [history, setHistory] = useState<string[]>([])
  const [historyIndex, setHistoryIndex] = useState(-1)
  const [menuIndex, setMenuIndex] = useState(-1)
  const [menuOpen, setMenuOpen] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [isBooting, setIsBooting] = useState(true)
  const [showMatrix, setShowMatrix] = useState(false)
  const [legendMode, setLegendMode] = useState(false)
  const [showContactForm, setShowContactForm] = useState(false)
  const [themeName, setThemeName] = useState<TerminalThemeName>('aurora')
  const [now, setNow] = useState('')
  const [context, setContext] = useState<CommandContext>({
    currentPath: '/home/nassim',
    user: 'nassim',
    host: 'cloud-console',
    environment: 'production',
    variables: {},
    history: [],
  })

  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const measureRef = useRef<HTMLSpanElement>(null)
  const idRef = useRef(0)
  const sessionStart = useRef(Date.now())

  const theme = THEMES[themeName]

  /* ── lines ── */
  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      const el = scrollRef.current
      if (el) el.scrollTop = el.scrollHeight
    })
  }, [])

  const push = useCallback(
    (content: string, type: TerminalLine['type'] = 'output', extra?: Partial<TerminalLine>) => {
      setLines((prev) => [...prev, { id: `l${++idRef.current}`, type, content, timestamp: idRef.current, ...extra }])
      scrollToBottom()
    },
    [scrollToBottom]
  )

  const focusInput = useCallback(() => {
    setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 30)
  }, [])

  /** Width of the screen in characters, so commands can lay out for phones. */
  const columns = useCallback(() => {
    const box = scrollRef.current
    const ch = measureRef.current?.getBoundingClientRect().width || 8
    return box ? Math.floor((box.clientWidth - 32) / ch) : 100
  }, [])

  const ctxNow = useCallback(
    (): CommandContext => ({
      ...context,
      variables: { ...context.variables, cols: String(columns()), sessionStart: String(sessionStart.current) },
    }),
    [context, columns]
  )

  /* ── theme and clock ── */
  useEffect(() => {
    const saved = localStorage.getItem(THEME_KEY) as TerminalThemeName | null
    if (saved && (TERMINAL_THEMES as readonly string[]).includes(saved)) setThemeName(saved)
    setNow(clock())
    const t = setInterval(() => setNow(clock()), 1000)
    return () => clearInterval(t)
  }, [])

  const applyTheme = useCallback((name: TerminalThemeName) => {
    setThemeName(name)
    try {
      localStorage.setItem(THEME_KEY, name)
    } catch {}
  }, [])

  /* ── boot ── */
  useEffect(() => {
    let cancelled = false
    const boot = async () => {
      const steps: Array<[string, string]> = [
        ['Mounted', '/home/nassim'],
        ['Reached target', 'k3s:victory (read-only snapshot, 22 Dec 2026)'],
        ['Started', 'cloud-console, the portfolio shell'],
      ]
      for (const [verb, what] of steps) {
        if (cancelled) return
        await wait(140)
        push(`{c:dim}[{/}{c:ok}  OK  {/}{c:dim}]{/} ${verb} {c:accent}${what}{/}`, 'output')
      }
      await wait(220)
      if (cancelled) return
      const result = await executeCommand('neofetch', {
        ...context,
        variables: { cols: String(columns()), sessionStart: String(sessionStart.current) },
      })
      if (cancelled) return
      result.output.forEach((l) => push(l, 'output'))
      push(`New here? Try {c:ok}status{/} for the platform I run, {c:ok}projects{/} for the work, or {c:ok}help{/}.`, 'output')
      push(`{c:dim}Tab completes · → takes the grey suggestion · ↑↓ history · Ctrl+L clears · click anything below{/}`, 'output')
      setIsBooting(false)
      focusInput()
    }
    boot()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* ── completion ── */
  const completions: Completion[] = useMemo(() => {
    const trimmed = input.trimStart()
    if (!trimmed) return []
    if (/\s/.test(trimmed)) return completeArgs(trimmed)
    return getCommandSuggestions(trimmed)
      .filter((c) => c !== trimmed)
      .filter((c) => !COMMAND_REGISTRY[c]?.hidden)
      .slice(0, 12)
      .map((c) => ({ value: c, hint: describeCommand(COMMAND_REGISTRY, c) }))
  }, [input])

  // Fish-style ghost: your own history first, then the best completion.
  const ghost = useMemo(() => {
    if (!input || caret !== input.length) return ''
    if (menuIndex >= 0 && completions[menuIndex]) {
      const v = completions[menuIndex].value
      return v.toLowerCase().startsWith(input.toLowerCase()) ? v.slice(input.length) : ''
    }
    const fromHistory = [...history].reverse().find((h) => h.startsWith(input) && h !== input)
    if (fromHistory) return fromHistory.slice(input.length)
    const first = completions[0]?.value
    return first && first.toLowerCase().startsWith(input.toLowerCase()) ? first.slice(input.length) : ''
  }, [input, caret, history, completions, menuIndex])

  const setLine = useCallback((value: string, pos?: number) => {
    setInput(value)
    setCaret(pos ?? value.length)
    setMenuIndex(-1)
  }, [])

  /* ── run ── */
  const run = useCallback(
    async (raw: string) => {
      const command = raw.trim()
      setMenuOpen(false)
      setMenuIndex(-1)
      if (!command) {
        push('', 'output')
        return
      }
      push(command, 'command', { path: context.currentPath })
      const nextHistory = [...history.filter((h) => h !== command), command]
      setHistory(nextHistory)
      setHistoryIndex(-1)
      setIsProcessing(true)

      try {
        const result = await executeCommand(command, { ...ctxNow(), history: nextHistory })
        const action = result.data?.action
        if (action === 'clear') {
          setLines([])
        } else if (action === 'show-contact-form') {
          result.output.forEach((l) => push(l, result.type))
          setShowContactForm(true)
        } else {
          result.output.forEach((l) => push(l, result.type, { animation: result.animation }))
          if (action === 'navigate' && result.data?.url) {
            const url: string = result.data.url
            setTimeout(() => {
              if (url.startsWith('mailto:')) window.location.href = url
              else router.push(url)
            }, 700)
          }
          if (action === 'download' && result.data?.url) {
            const a = document.createElement('a')
            a.href = result.data.url
            a.download = ''
            document.body.appendChild(a)
            a.click()
            a.remove()
          }
          if (action === 'cd' && result.data?.path) setContext((c) => ({ ...c, currentPath: result.data.path }))
          if (action === 'theme' && result.data?.theme) applyTheme(result.data.theme)
          if (action === 'activate-legend-mode') {
            setLegendMode(true)
            setTimeout(() => setLegendMode(false), 5000)
          }
          if (result.animation === 'matrix' || command === 'matrix') {
            setShowMatrix(true)
            setTimeout(() => setShowMatrix(false), 3000)
          }
        }
      } catch (error) {
        push(`error: ${error instanceof Error ? error.message : 'unknown error'}`, 'error')
      }
      setIsProcessing(false)
      setContext((c) => ({ ...c, history: nextHistory }))
      focusInput()
    },
    [context.currentPath, history, ctxNow, push, router, applyTheme, focusInput]
  )

  const runFromUi = useCallback(
    (command: string) => {
      if (isProcessing || isBooting || showContactForm) return
      setLine('')
      run(command)
    },
    [isProcessing, isBooting, showContactForm, run, setLine]
  )

  /* ── keys ── */
  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (isProcessing) {
        if (!(e.ctrlKey && e.key === 'c')) e.preventDefault()
        return
      }
      const atEnd = caret === input.length

      if (e.key === 'Enter') {
        e.preventDefault()
        let command = input
        if (menuOpen && menuIndex >= 0 && completions[menuIndex]) command = completions[menuIndex].value
        setLine('')
        run(command)
        return
      }
      if (e.key === 'Tab') {
        e.preventDefault()
        if (completions.length === 0) return
        if (completions.length === 1) {
          const v = completions[0].value
          setLine(/\s/.test(v) || COMMAND_REGISTRY[v]?.usage === v ? v : `${v} `)
          setMenuOpen(false)
          return
        }
        setMenuOpen(true)
        setMenuIndex((i) => (e.shiftKey ? (i <= 0 ? completions.length - 1 : i - 1) : (i + 1) % completions.length))
        return
      }
      if (e.key === 'ArrowRight' && atEnd && ghost) {
        e.preventDefault()
        setLine(input + ghost)
        setMenuOpen(false)
        return
      }
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault()
        if (menuOpen && completions.length > 0) {
          setMenuIndex((i) => (e.key === 'ArrowDown' ? (i + 1) % completions.length : i <= 0 ? completions.length - 1 : i - 1))
          return
        }
        if (history.length === 0) return
        if (e.key === 'ArrowUp') {
          const next = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1)
          setHistoryIndex(next)
          setLine(history[next])
        } else if (historyIndex !== -1) {
          const next = historyIndex + 1
          if (next >= history.length) {
            setHistoryIndex(-1)
            setLine('')
          } else {
            setHistoryIndex(next)
            setLine(history[next])
          }
        }
        return
      }
      if (e.key === 'Escape') {
        setMenuOpen(false)
        setMenuIndex(-1)
        return
      }
      if (e.ctrlKey && e.key.toLowerCase() === 'l') {
        e.preventDefault()
        setLines([])
        return
      }
      if (e.ctrlKey && e.key.toLowerCase() === 'c' && !window.getSelection()?.toString()) {
        e.preventDefault()
        push(input, 'command', { path: context.currentPath })
        push('{c:dim}^C{/}', 'output')
        setLine('')
        return
      }
      if (e.ctrlKey && e.key.toLowerCase() === 'u') {
        e.preventDefault()
        setLine(input.slice(caret), 0)
      }
    },
    [isProcessing, caret, input, menuOpen, menuIndex, completions, ghost, history, historyIndex, run, setLine, push, context.currentPath]
  )

  const onChange = useCallback((value: string, pos: number) => {
    setInput(value)
    setCaret(pos)
    setMenuIndex(-1)
    setMenuOpen(value.trim().length > 0)
  }, [])

  /* ── contact form ── */
  const onContactSubmit = useCallback(
    (data: ContactFormData) => {
      setShowContactForm(false)
      const subject = encodeURIComponent(`Hello from your portfolio${data.project ? ` · ${data.project}` : ''}`)
      const body = encodeURIComponent(`${data.message}\n\n${data.name}\n${data.email}`)
      push(`{c:ok}✔{/} Message ready. Opening your mail app, addressed to ${EMAIL}…`, 'output')
      push(`{c:dim}  nothing opened? write to ${EMAIL} directly.{/}`, 'output')
      setTimeout(() => {
        window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`
      }, 500)
      focusInput()
    },
    [push, focusInput]
  )

  const onContactCancel = useCallback(() => {
    setShowContactForm(false)
    push('{c:dim}contact: cancelled{/}', 'output')
    focusInput()
  }, [push, focusInput])

  /* ── clicks: focus the prompt unless the visitor is selecting text ── */
  const onSurfaceClick = useCallback(
    (e: React.MouseEvent) => {
      if ((e.target as HTMLElement).closest('a,button,input,textarea')) return
      if (window.getSelection()?.toString()) return
      if (!showContactForm) inputRef.current?.focus({ preventScroll: true })
    },
    [showContactForm]
  )

  const cycleTheme = () => {
    const i = TERMINAL_THEMES.indexOf(themeName)
    applyTheme(TERMINAL_THEMES[(i + 1) % TERMINAL_THEMES.length])
  }

  const showMenu = menuOpen && !isProcessing && completions.length > 1

  useEffect(() => {
    if (showMenu) scrollToBottom()
  }, [showMenu, menuIndex, completions.length, scrollToBottom])
  const pathShort = context.currentPath.replace(/^\/home\/nassim/, '~') || '~'

  return (
    <div
      className={`term-root term-theme-${themeName} relative flex h-[100dvh] w-full flex-col overflow-hidden font-mono`}
      style={{ ...themeStyle(theme), background: 'var(--t-bg)', color: 'var(--t-fg)' }}
    >
      {/* light behind the glass */}
      <div aria-hidden className="term-aurora pointer-events-none absolute inset-0" />

      <AnimatePresence>{showMatrix && <MatrixRain />}</AnimatePresence>

      <div className="relative z-10 flex min-h-0 flex-1 flex-col p-0 sm:p-4 lg:p-6">
        <div className={`term-window flex min-h-0 flex-1 flex-col overflow-hidden ${legendMode ? 'term-legend' : ''}`}>
          {/* title bar */}
          <div className="term-titlebar flex shrink-0 items-center gap-3 px-3 py-2 sm:px-4">
            <div className="group flex items-center gap-2">
              <button aria-label="Back to the portfolio" title="Back to the portfolio" onClick={() => router.push('/')} className="term-light bg-[#ff5f57]">
                <span>×</span>
              </button>
              <button aria-label="Clear the screen" title="Clear the screen" onClick={() => { setLines([]); focusInput() }} className="term-light bg-[#febc2e]">
                <span>−</span>
              </button>
              <button aria-label="Change theme" title="Change theme" onClick={cycleTheme} className="term-light bg-[#28c840]">
                <span>+</span>
              </button>
            </div>
            <div className="min-w-0 flex-1 truncate text-center text-[12px]" style={{ color: 'var(--t-dim)' }}>
              <span style={{ color: 'var(--t-fg)' }}>nassim@cloud-console</span>: {pathShort} — zsh
            </div>
            <button
              onClick={() => router.push('/')}
              className="shrink-0 rounded-md px-2 py-1 text-[11px] transition-colors hover:bg-white/5"
              style={{ color: 'var(--t-dim)' }}
            >
              ← portfolio
            </button>
          </div>

          {/* screen */}
          <div
            ref={scrollRef}
            onClick={onSurfaceClick}
            className="term-screen relative min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-4 pb-6 pt-4 text-[12.5px] leading-[1.6] sm:px-6 sm:text-[13.5px]"
          >
            <span ref={measureRef} aria-hidden className="pointer-events-none invisible absolute">M</span>

            <div className="min-w-0">
              {lines.map((line) => (
                <TerminalOutput key={line.id} line={line} />
              ))}
            </div>

            <AnimatePresence>
              {showContactForm && (
                <div className="mt-3">
                  <InlineContactForm onSubmit={onContactSubmit} onCancel={onContactCancel} />
                </div>
              )}
            </AnimatePresence>

            {!isBooting && !showContactForm && (
              <div className="mt-4">
                <Prompt user={context.user} host={context.host} path={context.currentPath} theme={theme.label} legendMode={legendMode} clock={now} />
                <div className="mt-1.5">
                  <TerminalInput
                    ref={inputRef}
                    value={input}
                    caret={caret}
                    ghost={ghost}
                    isProcessing={isProcessing}
                    onChange={onChange}
                    onCaret={setCaret}
                    onKeyDown={onKeyDown}
                  />
                </div>

                {showMenu && (
                  <div className="term-menu mt-1.5 grid gap-x-6 pl-7 sm:grid-cols-2" role="listbox" aria-label="Completions">
                    {completions.map((c, i) => (
                      <button
                        key={c.value}
                        role="option"
                        aria-selected={i === menuIndex}
                        onClick={() => { setLine(''); run(c.value) }}
                        className={`term-menu-item flex min-w-0 items-baseline gap-2 text-left ${i === menuIndex ? 'is-active' : ''}`}
                      >
                        <span className="shrink-0" style={{ color: i === menuIndex ? 'var(--t-bg)' : 'var(--t-ok)' }}>{c.value}</span>
                        <span className="truncate" style={{ color: i === menuIndex ? 'var(--t-bg)' : 'var(--t-dim)' }}>{c.hint && `-- ${c.hint}`}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* tmux-style status bar */}
          <div className="term-status flex shrink-0 items-center gap-2 text-[11px] sm:text-[12px]">
            <span className="term-status-session shrink-0 px-2.5 py-1 font-bold">[cloud]</span>
            <span className="hidden shrink-0 sm:inline" style={{ color: 'var(--t-fg)' }}>0:zsh*</span>
            <div className="term-scroll-x flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
              {QUICK.map((q) => (
                <button key={q} onClick={() => runFromUi(q)} className="term-chip shrink-0">
                  {q}
                </button>
              ))}
            </div>
            <span className="hidden shrink-0 items-center gap-1.5 md:flex" style={{ color: 'var(--t-dim)' }}>
              <span className="term-pulse" /> victory up
            </span>
            <span className="term-status-clock hidden shrink-0 px-2.5 py-1 sm:inline">{now}</span>
          </div>
        </div>
      </div>

      <LegendModeOverlay isActive={legendMode} onComplete={() => setLegendMode(false)} duration={5000} />
    </div>
  )
}

export default FullPageTerminal
