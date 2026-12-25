"use client"

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Volume2, VolumeX, Play, Pause, RotateCcw } from 'lucide-react'

const FILM = {
  poster: '/videos/break-it-on-purpose/poster.jpg',
  av1: '/videos/break-it-on-purpose/film-av1.mp4',
  h264: '/videos/break-it-on-purpose/film-h264.mp4'
}

const CHAPTERS = ['Chaos drill', 'Hardware', 'Private cloud', 'Huawei', 'Victory School']

export default function PersonalFilm() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [soundOn, setSoundOn] = useState(false)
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
    if (!soundOn) {
      // Turning sound on restarts the film so the narration is heard from the first word.
      v.currentTime = 0
      v.muted = false
      v.play().catch(() => {})
    } else {
      v.muted = true
    }
    setSoundOn(!soundOn)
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
    <section id="film" className="py-20 px-4 sm:px-6 lg:px-8" aria-labelledby="film-title">
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7 }}
          className="text-center mb-10"
        >
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[var(--color-secondary-accent)] mb-4">
            78 seconds · watch with sound
          </p>
          <h2 id="film-title" className="text-3xl lg:text-4xl font-bold text-[var(--color-text-primary)] mb-5 leading-tight">
            Break it on purpose
          </h2>
          <p className="text-lg text-[var(--color-text-secondary)] leading-relaxed max-w-2xl mx-auto">
            A short film about what I build and how I test it: I take a live system down on purpose, then show it
            coming back. Every number on screen comes from a real run. I wrote, animated and edited it in code
            (HTML, GSAP, FFmpeg).
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.8 }}
        >
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0A0C0B] shadow-[0_40px_120px_-30px_rgba(34,165,90,0.35)]">
            <div className="relative aspect-video">
              <video
                ref={videoRef}
                className="absolute inset-0 w-full h-full object-cover"
                poster={FILM.poster}
                muted
                loop
                playsInline
                preload="metadata"
                onClick={togglePlay}
                onPlay={() => setPlaying(true)}
                onPause={() => setPlaying(false)}
                onTimeUpdate={(e) => {
                  const v = e.currentTarget
                  if (v.duration) setProgress(v.currentTime / v.duration)
                }}
                aria-label="Break it on purpose, a 78-second film about Nassim Maaoui's infrastructure work, with burned-in English captions"
              >
                <source src={FILM.av1} type='video/mp4; codecs="av01.0.08M.10, opus"' />
                <source src={FILM.h264} type='video/mp4; codecs="avc1.640028, mp4a.40.2"' />
              </video>
            </div>
            <div className="absolute left-0 right-0 bottom-0 h-1 bg-white/10">
              <div className="h-full bg-[#22A55A]" style={{ width: `${progress * 100}%` }} />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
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
              aria-label={playing ? 'Pause the film' : 'Play the film'}
            >
              {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={restart}
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors"
              aria-label="Restart the film"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <ul className="mt-6 flex flex-wrap justify-center gap-2" aria-label="In the film">
            {CHAPTERS.map((c) => (
              <li
                key={c}
                className="text-xs text-[var(--color-text-secondary)] border border-[var(--color-border)] rounded-full px-3 py-1"
              >
                {c}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-center text-xs text-[var(--color-text-secondary)]">
            Quote: Barack Obama, back-to-school address, 2009. The Huawei screens are redrawn with invented data.
          </p>
        </motion.div>
      </div>
    </section>
  )
}
