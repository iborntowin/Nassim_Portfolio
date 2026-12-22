"use client"

import { forwardRef, memo } from 'react'
import { isKnownCommand } from '../core/command-registry'

type Token = { text: string; color: string; weight?: number }

/** Splits a command line into coloured tokens, zsh-syntax-highlighting style. */
function tokenize(value: string): Array<Token & { start: number }> {
  const known = isKnownCommand(value)
  const out: Array<Token & { start: number }> = []
  const re = /(\s+)|([^\s]+)/g
  let m: RegExpExecArray | null
  let first = true
  while ((m = re.exec(value))) {
    if (m[1]) {
      out.push({ text: m[1], color: 'inherit', start: m.index })
      continue
    }
    const word = m[2]
    let color = 'var(--t-info)'
    let weight: number | undefined
    if (first) {
      color = known ? 'var(--t-ok)' : 'var(--t-err)'
      weight = 600
      first = false
    } else if (word.startsWith('-')) color = 'var(--t-warn)'
    else if (/^\d+$/.test(word)) color = 'var(--t-accent2)'
    out.push({ text: word, color, weight, start: m.index })
  }
  return out
}

/** A finished command, coloured. */
export const HighlightedCommand = memo(function HighlightedCommand({ value }: { value: string }) {
  return (
    <>
      {tokenize(value).map((t) => (
        <span key={t.start} style={{ color: t.color, fontWeight: t.weight }}>
          {t.text}
        </span>
      ))}
    </>
  )
})

/** The coloured characters between two positions of the line being typed. */
function Slice({ tokens, from, to }: { tokens: ReturnType<typeof tokenize>; from: number; to: number }) {
  if (from >= to) return null
  return (
    <>
      {tokens.map((t) => {
        const end = t.start + t.text.length
        if (end <= from || t.start >= to) return null
        const text = t.text.slice(Math.max(0, from - t.start), Math.min(t.text.length, to - t.start))
        return (
          <span key={t.start} style={{ color: t.color, fontWeight: t.weight }}>
            {text}
          </span>
        )
      })}
    </>
  )
}

interface PromptProps {
  user: string
  host: string
  path: string
  theme: string
  legendMode?: boolean
  clock: string
}

/** The first line of the starship-style prompt: powerline segments and a right-hand clock. */
export function Prompt({ user, host, path, theme, legendMode, clock }: PromptProps) {
  const short = path.replace(/^\/home\/nassim/, '~') || '~'
  return (
    <div className="flex min-w-0 items-center text-[12px] leading-none sm:text-[13px]">
      <span className="mr-1.5 select-none" style={{ color: 'var(--t-dim)' }}>╭─</span>
      <span className="seg seg-first" style={{ background: legendMode ? '#fbbf24' : 'var(--t-seg1)', color: 'var(--t-seg-fg)' }}>
        {legendMode ? '♛ ' : ''}{user}<span className="hidden sm:inline">@{host}</span>
      </span>
      <span className="seg" style={{ background: 'var(--t-seg2)', color: 'var(--t-seg-fg)' }}>{short}</span>
      <span className="seg hidden sm:inline-flex" style={{ background: 'var(--t-seg3)', color: 'var(--t-fg)' }}>⎈ k3s:victory</span>
      <span className="seg seg-last hidden md:inline-flex" style={{ background: 'var(--t-seg3)', color: 'var(--t-dim)' }}>⎇ main · {theme}</span>
      <span className="ml-auto hidden select-none pl-3 sm:inline" style={{ color: 'var(--t-dim)' }}>
        <span style={{ color: 'var(--t-ok)' }}>✔</span> {clock}
      </span>
    </div>
  )
}

interface TerminalInputProps {
  value: string
  caret: number
  ghost: string
  isProcessing: boolean
  onChange: (value: string, caret: number) => void
  onCaret: (caret: number) => void
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void
}

/**
 * A real input, invisible, laid exactly over a rendered copy of the line: the copy
 * carries the colours, the block cursor and the grey suggestion, the input carries
 * the keyboard, selection, paste and the phone keyboard.
 */
export const TerminalInput = forwardRef<HTMLInputElement, TerminalInputProps>(
  ({ value, caret, ghost, isProcessing, onChange, onCaret, onKeyDown }, ref) => {
    const tokens = tokenize(value)
    const at = value.slice(caret, caret + 1)
    const showGhost = Boolean(ghost) && caret === value.length && !isProcessing

    return (
      <div className="flex min-w-0 items-baseline gap-2">
        <span className="select-none" style={{ color: 'var(--t-dim)' }}>╰─</span>
        <span className="term-chevron select-none font-bold" style={{ color: isProcessing ? 'var(--t-dim)' : 'var(--t-accent)' }}>❯</span>
        <div className="relative min-w-0 flex-1">
          <div aria-hidden="true" className="pointer-events-none whitespace-pre-wrap break-all">
            <Slice tokens={tokens} from={0} to={caret} />
            {!isProcessing && (
              <span className="term-cursor">{at === '' || at === ' ' ? '\u00a0' : at}</span>
            )}
            {isProcessing && at && <span>{at}</span>}
            <Slice tokens={tokens} from={caret + 1} to={value.length} />
            {showGhost && <span className="term-ghost">{ghost}</span>}
            {value === '' && !isProcessing && (
              <span className="term-placeholder">
                {' '}type <span style={{ color: 'var(--t-ok)' }}>help</span>, or start typing: suggestions appear in grey
              </span>
            )}
            {isProcessing && <span className="term-spinner" style={{ color: 'var(--t-accent)' }} />}
          </div>
          <input
            ref={ref}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value, e.target.selectionStart ?? e.target.value.length)}
            onKeyDown={onKeyDown}
            onSelect={(e) => onCaret(e.currentTarget.selectionStart ?? value.length)}
            className="term-input absolute inset-0 h-full w-full"
            aria-label="Terminal command"
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="send"
          />
        </div>
      </div>
    )
  }
)
TerminalInput.displayName = 'TerminalInput'
