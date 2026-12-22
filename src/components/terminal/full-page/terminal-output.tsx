"use client"

import { memo } from 'react'
import { RichText, isArtLine, isPreLine, stripPre } from './rich-text'
import { HighlightedCommand } from './terminal-input'

export interface TerminalLine {
  id: string
  type: 'command' | 'output' | 'error' | 'success' | 'warning' | 'info' | 'system'
  content: string
  timestamp: number
  animation?: 'typing' | 'matrix' | 'deploy' | 'scan'
  /** For command lines: the directory the command ran in. */
  path?: string
}

const TYPE_COLOR: Record<TerminalLine['type'], string> = {
  command: 'var(--t-fg)',
  output: 'var(--t-fg)',
  success: 'var(--t-ok)',
  error: 'var(--t-err)',
  warning: 'var(--t-warn)',
  info: 'var(--t-fg)',
  system: 'var(--t-accent)',
}

export const shortPath = (path?: string) => (path ?? '/home/nassim').replace(/^\/home\/nassim/, '~') || '~'

export const TerminalOutput = memo(function TerminalOutput({ line }: { line: TerminalLine }) {
  // A command that already ran keeps a compact, "transient" prompt.
  if (line.type === 'command') {
    return (
      <div className="term-line mt-3 flex min-w-0 items-baseline gap-2 first:mt-0">
        <span style={{ color: 'var(--t-dim)' }}>{shortPath(line.path)}</span>
        <span style={{ color: 'var(--t-accent)' }}>❯</span>
        <span className="min-w-0 break-all">
          <HighlightedCommand value={line.content} />
        </span>
      </div>
    )
  }

  const legacyArt = /[╔║╚┌│└]/.test(line.content)
  const art = isArtLine(line.content)
  const pre = isPreLine(line.content) || legacyArt
  const text = stripPre(line.content)

  return (
    <div
      className={`term-line min-w-0 ${art ? 'term-art ' : ''}${pre ? 'term-scroll-x overflow-x-auto whitespace-pre' : 'whitespace-pre-wrap break-words'}`}
      style={{ color: TYPE_COLOR[line.type] }}
    >
      {text === '' ? '\u00a0' : <RichText text={text} />}
    </div>
  )
})
