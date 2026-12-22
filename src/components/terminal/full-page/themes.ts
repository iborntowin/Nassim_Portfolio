import type { CSSProperties } from 'react'
import type { TerminalThemeName } from '../core/portfolio-commands'

export interface TerminalTheme {
  name: TerminalThemeName
  label: string
  /** CSS variables the whole terminal reads. */
  vars: Record<string, string>
}

const theme = (name: TerminalThemeName, label: string, v: Record<string, string>): TerminalTheme => ({ name, label, vars: v })

export const THEMES: Record<TerminalThemeName, TerminalTheme> = {
  aurora: theme('aurora', 'Aurora', {
    '--t-bg': '#07080d',
    '--t-fg': '#d6deeb',
    '--t-dim': '#5f6b85',
    '--t-accent': '#38bdf8',
    '--t-accent2': '#a78bfa',
    '--t-ok': '#4ade80',
    '--t-warn': '#fbbf24',
    '--t-err': '#f87171',
    '--t-info': '#7dd3fc',
    '--t-glow': 'rgba(56,189,248,0.35)',
    '--t-glow2': 'rgba(124,58,237,0.30)',
    '--t-seg1': '#38bdf8',
    '--t-seg2': '#a78bfa',
    '--t-seg3': '#1e293b',
    '--t-seg-fg': '#06121d',
    '--t-cursor': '#38bdf8',
  }),
  matrix: theme('matrix', 'Matrix', {
    '--t-bg': '#020604',
    '--t-fg': '#b7f7c4',
    '--t-dim': '#3f7a4f',
    '--t-accent': '#22c55e',
    '--t-accent2': '#86efac',
    '--t-ok': '#4ade80',
    '--t-warn': '#d9f99d',
    '--t-err': '#f87171',
    '--t-info': '#86efac',
    '--t-glow': 'rgba(34,197,94,0.40)',
    '--t-glow2': 'rgba(21,128,61,0.35)',
    '--t-seg1': '#22c55e',
    '--t-seg2': '#15803d',
    '--t-seg3': '#0b2414',
    '--t-seg-fg': '#02130a',
    '--t-cursor': '#4ade80',
  }),
  amber: theme('amber', 'Amber CRT', {
    '--t-bg': '#0a0603',
    '--t-fg': '#ffd8a8',
    '--t-dim': '#8a6236',
    '--t-accent': '#ffb000',
    '--t-accent2': '#ff8c42',
    '--t-ok': '#ffcc66',
    '--t-warn': '#ffe08a',
    '--t-err': '#ff6b4a',
    '--t-info': '#ffc46b',
    '--t-glow': 'rgba(255,176,0,0.38)',
    '--t-glow2': 'rgba(255,120,0,0.28)',
    '--t-seg1': '#ffb000',
    '--t-seg2': '#ff8c42',
    '--t-seg3': '#2a1a08',
    '--t-seg-fg': '#1a0f00',
    '--t-cursor': '#ffb000',
  }),
  dracula: theme('dracula', 'Dracula', {
    '--t-bg': '#14121c',
    '--t-fg': '#f8f8f2',
    '--t-dim': '#6272a4',
    '--t-accent': '#ff79c6',
    '--t-accent2': '#bd93f9',
    '--t-ok': '#50fa7b',
    '--t-warn': '#f1fa8c',
    '--t-err': '#ff5555',
    '--t-info': '#8be9fd',
    '--t-glow': 'rgba(255,121,198,0.30)',
    '--t-glow2': 'rgba(189,147,249,0.30)',
    '--t-seg1': '#ff79c6',
    '--t-seg2': '#bd93f9',
    '--t-seg3': '#2b2640',
    '--t-seg-fg': '#1a1424',
    '--t-cursor': '#ff79c6',
  }),
}

export const themeStyle = (t: TerminalTheme) => t.vars as CSSProperties

/** Named colours available to command output through {c:name}. */
export const MARKUP_COLORS: Record<string, string> = {
  fg: 'var(--t-fg)',
  dim: 'var(--t-dim)',
  accent: 'var(--t-accent)',
  accent2: 'var(--t-accent2)',
  ok: 'var(--t-ok)',
  warn: 'var(--t-warn)',
  err: 'var(--t-err)',
  info: 'var(--t-info)',
  red: '#f87171',
  yellow: '#facc15',
  green: '#4ade80',
  cyan: '#22d3ee',
  blue: '#60a5fa',
  magenta: '#e879f9',
  white: '#f1f5f9',
}
