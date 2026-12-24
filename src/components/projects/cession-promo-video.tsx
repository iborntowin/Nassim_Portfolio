"use client"

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Volume2, VolumeX, Play, Pause, RotateCcw } from 'lucide-react'

interface Film {
  id: string
  title: string
  meta: string
  description: string
  poster: string
  av1: string
  h264: string
  points: string[]
}

const FILMS: Film[] = [
  {
    id: 'la-feuille',
    title: 'La Feuille',
    meta: '43 s · the hook',
    description:
      "On the 5th of every month, the employer's payslip deductions sheet lands on the desk: forty lines to type, and one question, who hasn't paid? One photo later, the payments are in, and the month is under control.",
    poster: '/videos/cession/la-feuille-poster.jpg',
    av1: '/videos/cession/la-feuille-av1.mp4',
    h264: '/videos/cession/la-feuille-h264.mp4',
    points: ['Scan the sheet', 'Payments matched', 'Late payers', 'Liste nominative', 'Works offline']
  },
  {
    id: 'ephemeride',
    title: "L'Éphéméride",
    meta: '67 s · every feature',
    description:
      "A tear-off desk calendar runs through December. Each page that tears away reveals the real app doing that day's job, from the first client file to the year-end backup.",
    poster: '/videos/cession/ephemeride-poster.jpg',
    av1: '/videos/cession/ephemeride-av1.mp4',
    h264: '/videos/cession/ephemeride-h264.mp4',
    points: [
      'Client file',
      'Sale + cession',
      'Arabic contract',
      'Payslip scan',
      'Late payers',
      'Stock alert',
      'Expenses',
      'Liste nominative',
      'FR / AR / EN',
      'Backups and logs'
    ]
  }
]

function FilmPlayer({
  film,
  index,
  soundOn,
  onSound
}: {
  film: Film
  index: number
  soundOn: boolean
  onSound: (on: boolean) => void
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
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

  // Only one film speaks at a time: the parent decides which one has sound.
  useEffect(() => {
    const v = videoRef.current
    if (v) v.muted = !soundOn
  }, [soundOn])

  const toggleSound = () => {
    const v = videoRef.current
    if (!v) return
    if (!soundOn) {
      // Turning sound on restarts the film so the voiceover is heard from the first word.
      v.currentTime = 0
      v.muted = false
      v.play().catch(() => {})
    }
    onSound(!soundOn)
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
    <motion.article
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.8, delay: index * 0.12 }}
      className="flex flex-col items-center"
      aria-labelledby={`film-${film.id}-title`}
    >
      <div className="relative w-[min(78vw,320px)] rounded-[2.5rem] p-2.5 bg-[#1b1b26] border border-white/10 shadow-[0_40px_120px_-30px_rgba(124,58,237,0.45)]">
        <div className="relative overflow-hidden rounded-[2rem] aspect-[9/16] bg-[#f6f4ef]">
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover"
            poster={film.poster}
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
            aria-label={`${film.title}, a film about the Cession App, with burned-in French captions`}
          >
            <source src={film.av1} type='video/mp4; codecs="av01.0.08M.10, opus"' />
            <source src={film.h264} type='video/mp4; codecs="avc1.640029, mp4a.40.2"' />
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
          aria-pressed={soundOn}
        >
          {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          {soundOn ? 'Sound on' : 'Watch with sound'}
        </button>
        <button
          type="button"
          onClick={togglePlay}
          className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
          aria-label={playing ? `Pause ${film.title}` : `Play ${film.title}`}
        >
          {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
        </button>
        <button
          type="button"
          onClick={restart}
          className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
          aria-label={`Restart ${film.title}`}
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-7 max-w-md text-center">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--color-secondary-accent)] mb-2">{film.meta}</p>
        <h3 id={`film-${film.id}-title`} className="text-2xl font-bold text-[var(--color-text-primary)] mb-3">
          {film.title}
        </h3>
        <p className="text-[var(--color-text-secondary)] leading-relaxed mb-4">{film.description}</p>
        <ul className="flex flex-wrap justify-center gap-2">
          {film.points.map((p) => (
            <li
              key={p}
              className="text-xs text-[var(--color-text-secondary)] border border-[var(--color-border)] rounded-full px-3 py-1"
            >
              {p}
            </li>
          ))}
        </ul>
      </div>
    </motion.article>
  )
}

export default function CessionPromoVideo() {
  const [soundId, setSoundId] = useState<string | null>(null)

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden" aria-labelledby="cession-film-title">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
          className="text-center mb-14"
        >
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--color-secondary-accent)] mb-4">
            The films · French voiceover
          </p>
          <h2 id="cession-film-title" className="text-3xl lg:text-4xl font-bold text-[var(--color-text-primary)] mb-5 leading-tight">
            Two short films about the app
          </h2>
          <p className="text-lg text-[var(--color-text-secondary)] leading-relaxed max-w-2xl mx-auto">
            Every screen is the running product on a demo database with invented data. I wrote, animated and edited
            both films in code (HTML, GSAP, FFmpeg).
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 md:gap-10 lg:gap-16 items-start">
          {FILMS.map((film, i) => (
            <FilmPlayer
              key={film.id}
              film={film}
              index={i}
              soundOn={soundId === film.id}
              onSound={(on) => setSoundId(on ? film.id : null)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
