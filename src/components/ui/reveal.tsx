'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface RevealProps {
  children: ReactNode
  className?: string
  /** Extra delay in milliseconds before the entrance transition starts. */
  delay?: number
}

/**
 * Little scroll-in wrapper. Content stays visible without JavaScript: it only
 * receives a hidden pre-state once mounted below the fold, so there is no
 * flash and no risk of a blank page when scripts fail.
 */
export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'idle' | 'hidden' | 'visible'>('idle')

  useEffect(() => {
    const element = ref.current
    if (!element) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setState('visible')
      return
    }

    // Above the fold: show immediately, no entrance animation.
    if (element.getBoundingClientRect().top < window.innerHeight * 0.92) {
      setState('visible')
      return
    }

    setState('hidden')

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState('visible')
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.08 }
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={cn(
        'reveal',
        state === 'hidden' && 'reveal-hidden',
        state === 'visible' && 'is-visible',
        className
      )}
    >
      {children}
    </div>
  )
}

export default Reveal
