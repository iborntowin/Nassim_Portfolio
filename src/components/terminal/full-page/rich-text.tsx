"use client"

import { Fragment, memo } from 'react'
import { MARKUP_COLORS } from './themes'

const URL_RE = /(https?:\/\/[^\s)]+)/g
const IS_URL = /^https?:\/\//

/** Turns bare URLs into links that open in a new tab. */
function Linkified({ text }: { text: string }) {
  const parts = text.split(URL_RE)
  return (
    <>
      {parts.map((part, i) =>
        IS_URL.test(part) ? (
          <a
            key={i}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-dotted underline-offset-4 hover:decoration-solid"
          >
            {part}
          </a>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  )
}

/**
 * Renders one line of terminal output, reading the small markup the commands use:
 * {c:name}text{/} colours a run, {pre} at the start keeps spacing and never wraps.
 */
export const RichText = memo(function RichText({ text }: { text: string }) {
  const tokens = text.split(/(\{c:[a-z0-9]+\}|\{\/\})/)
  const out: React.ReactNode[] = []
  let color: string | undefined
  tokens.forEach((tok, i) => {
    const open = tok.match(/^\{c:([a-z0-9]+)\}$/)
    if (open) {
      color = MARKUP_COLORS[open[1]] ?? undefined
      return
    }
    if (tok === '{/}') {
      color = undefined
      return
    }
    if (!tok) return
    out.push(
      <span key={i} style={color ? { color } : undefined}>
        <Linkified text={tok} />
      </span>
    )
  })
  return <>{out}</>
})

export function isPreLine(text: string) {
  return text.startsWith('{pre}') || text.startsWith('{art}')
}

/** Block-letter art: no gaps between rows. */
export function isArtLine(text: string) {
  return text.startsWith('{art}')
}

export function stripPre(text: string) {
  return isPreLine(text) ? text.slice(5) : text
}
