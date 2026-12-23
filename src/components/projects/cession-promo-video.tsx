"use client"

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Volume2, VolumeX, Play, Pause, RotateCcw } from 'lucide-react'

const DAYS = [
  { day: '1', label: 'New client file' },
  { day: '2', label: 'Sale + cession, stock updates' },
  { day: '3', label: 'Arabic contract, auto-filled' },
  { day: '5', label: 'Payslip sheet scanned' },
  { day: '10', label: 'Who is late' },
  { day: '15', label: 'Low-stock alert' },
  { day: '20', label: 'Expenses' },
  { day: '28', label: 'Nominal list: print or CSV' },
  { day: '30', label: 'Dashboard in FR / AR / EN' },
  { day: '31', label: 'Backups and activity log' }
]

export default function CessionPromoVideo() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)
  const [playing, setPlaying] = useState(false)
  const [progress, setProgress] = useState(0)

  // Play muted while on screen, pause when scrolled away (saves bandwidth and battery).
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !reduce) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.4 }
    )
    io.observe(v)
    return () => io.disconnect()
  }, [])

  const toggleSound = () => {
    const v = videoRef.current
    if (!v) return
    const next = !muted
    // Turning sound on restarts the film so the voiceover is heard from the first word.
    if (!next) {
      v.currentTime = 0
      v.play().catch(() => {})
    }
    v.muted = next
    setMuted(next)
  }

  const togglePlay = () => {
    const v = videoRef.current
    if (!v) return
    if (v.paused) v.play().catch(() => {})
    else v.pause()
  }

  const restart = () => {
    const v = videoRef.current
    if (!v) return
    v.currentTime = 0
    v.play().catch(() => {})
  }

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden" aria-labelledby="cession-film-title">
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] gap-12 lg:gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
        >
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--color-secondary-accent)] mb-4">
            The film · 67 s · French voiceover
          </p>
          <h2 id="cession-film-title" className="text-3xl lg:text-4xl font-bold text-[var(--color-text-primary)] mb-5 leading-tight">
            L&apos;Éphéméride — one month of a shop, one page a day
          </h2>
          <p className="text-lg text-[var(--color-text-secondary)] mb-8 leading-relaxed max-w-xl">
            A tear-off desk calendar runs through December. Each page that tears away reveals the real app doing that
            day&apos;s job. Every screen is the running product on a demo database with invented data; I wrote, animated
            and edited the film in code (HTML, GSAP, FFmpeg).
          </p>
          <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 max-w-xl">
            {DAYS.map((d) => (
              <li key={d.day} className="flex items-baseline gap-3 text-sm text-[var(--color-text-secondary)]">
                <span className="font-mono text-[var(--color-text-primary)] tabular-nums w-6 text-right shrink-0">{d.day}</span>
                <span>{d.label}</span>
              </li>
            ))}
          </ol>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="mx-auto order-first lg:order-none"
        >
          <div className="relative w-[min(78vw,340px)] rounded-[2.6rem] p-2.5 bg-[#1b1b26] border border-white/10 shadow-[0_40px_120px_-30px_rgba(124,58,237,0.45)]">
            <div className="relative overflow-hidden rounded-[2.1rem] aspect-[9/16] bg-[#f6f4ef]">
              <video
                ref={videoRef}
                className="absolute inset-0 w-full h-full object-cover"
                poster="/videos/cession/ephemeride-poster.jpg"
                muted
                loop
                playsInline
                preload="metadata"
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onTimeUpdate={(e) => {
                  const v = e.currentTarget
                  if (v.duration) setProgress(v.currentTime / v.duration)
                }}
                aria-label="L'Éphéméride, a 67-second film about the Cession App, with burned-in French captions"
              >
                <source src="/videos/cession/ephemeride-av1.mp4" type='video/mp4; codecs="av01.0.08M.10, opus"' />
                <source src="/videos/cession/ephemeride-h264.mp4" type='video/mp4; codecs="avc1.640029, mp4a.40.2"' />
              </video>

              <div className="absolute left-0 right-0 bottom-0 h-1 bg-black/10">
                <div className="h-full bg-[#1e6b52]" style={{ width: `${progress * 100}%` }} />
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium bg-[var(--color-primary-accent)] text-white hover:bg-[var(--color-primary-accent)]/85 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-secondary-accent)]"
              aria-pressed={!muted}
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              {muted ? 'Watch with sound' : 'Sound on'}
            </button>
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
              aria-label={playing ? 'Pause' : 'Play'}
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={restart}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
              aria-label="Restart"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
