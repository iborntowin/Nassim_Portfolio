'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowDown, Download } from 'lucide-react';
import ClusterPanel from './cluster/cluster-panel';

const TYPING_SPEED = 100;
const PAUSE_DURATION = 2000;

const roles = [
  "Cloud Engineer",
  "Infrastructure Engineer",
  "DevOps Engineer",
  "Platform Engineer",
  "Site Reliability Engineer"
];

export default function DevOpsHero() {
  const [currentRole, setCurrentRole] = useState(0);
  const [displayText, setDisplayText] = useState("Cloud Engineer");
  const [isTyping, setIsTyping] = useState(true);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  // Set mounted on client to prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Typing animation - only run on client
  useEffect(() => {
    if (!mounted) return;

    const currentRoleText = roles[currentRole];
    let timeoutId: NodeJS.Timeout;

    if (isTyping) {
      if (displayText.length < currentRoleText.length) {
        timeoutId = setTimeout(() => {
          setDisplayText(currentRoleText.slice(0, displayText.length + 1));
        }, TYPING_SPEED);
      } else {
        timeoutId = setTimeout(() => {
          setIsTyping(false);
        }, PAUSE_DURATION);
      }
    } else {
      if (displayText.length > 0) {
        timeoutId = setTimeout(() => {
          setDisplayText(displayText.slice(0, -1));
        }, TYPING_SPEED / 2);
      } else {
        setCurrentRole((prev) => (prev + 1) % roles.length);
        setIsTyping(true);
      }
    }

    return () => clearTimeout(timeoutId);
  }, [displayText, isTyping, currentRole, mounted]);

  // Correct indefinite article for the role that is being typed
  const article = /^[aeiou]/i.test(roles[currentRole]) ? 'an' : 'a';

  // Static particles for consistent rendering
  const staticParticles = [];
  for (let i = 0; i < 20; i++) {
    staticParticles.push(
      <div
        key={i}
        className="absolute w-1 h-1 bg-blue-500 rounded-full opacity-20"
        style={{
          left: `${(i * 17 + 23) % 100}%`,
          top: `${(i * 13 + 37) % 100}%`
        }}
      />
    );
  }

  return (
    <div className="relative isolate min-h-[100svh] overflow-hidden bg-[#06060c]">
      {/* Ambient background: aurora haze, engineering grid, dust */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-40 h-[38rem] w-[38rem] rounded-full bg-[radial-gradient(circle,rgba(124,58,237,0.30),transparent_65%)] blur-2xl animate-aurora-slow" />
        <div className="absolute -right-40 -top-24 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.22),transparent_65%)] blur-2xl animate-aurora-slower" />
        <div className="absolute -bottom-56 left-1/3 h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.14),transparent_65%)] blur-2xl animate-aurora-slow" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(148,163,184,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(148,163,184,0.06)_1px,transparent_1px)] bg-[size:64px_64px] [mask-image:radial-gradient(ellipse_at_center,black_15%,transparent_72%)]" />
        <div className="absolute inset-0 opacity-40">{staticParticles}</div>
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#06060c] to-transparent" />
      </div>

      <div className="relative z-20 mx-auto max-w-7xl px-6 pb-24 pt-24 sm:pb-32 sm:pt-32 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Left side - Content */}
          <div>
            <div>
              {/* Availability indicator */}
              <div className="mb-6 flex flex-col items-start gap-2 sm:mb-8">
                <a
                  href="mailto:nassimmaaoui@outlook.com"
                  className="group inline-flex w-fit items-center gap-2 rounded-full border border-green-500/40 bg-green-500/10 px-3.5 py-1.5 transition-all duration-200 hover:border-green-400 hover:bg-green-500/20"
                >
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-green-500"></span>
                  </span>
                  <span className="whitespace-nowrap text-xs font-semibold text-green-400 sm:text-sm">
                    Open to a 6-month internship
                  </span>
                </a>
                <span className="text-xs text-slate-400 sm:text-sm">
                  Dec 2026 – May 2027 · Tunis · open to EU/EEA
                </span>
              </div>

              {/* Name and title */}
              <div className="mb-6">
                <h1 className="mb-3 max-w-full break-words text-5xl font-bold tracking-[-0.03em] text-white sm:mb-4 sm:text-6xl lg:text-[5.25rem] lg:leading-[0.95]">
                  Nassim{' '}
                  <span className="block animate-shimmer bg-gradient-to-r from-cyan-300 via-sky-400 to-purple-500 bg-clip-text text-transparent [background-size:200%_auto]">
                    Maaoui
                  </span>
                </h1>

                <div className="flex min-h-[2.75rem] flex-wrap items-baseline gap-x-2 text-xl font-semibold text-slate-400 sm:text-2xl lg:text-3xl">
                  <span>I&apos;m {article}</span>
                  <span className="break-words bg-gradient-to-r from-cyan-300 to-sky-400 bg-clip-text text-transparent">
                    {displayText}
                    <span className="ml-0.5 animate-pulse text-cyan-300">|</span>
                  </span>
                </div>
              </div>

              {/* Description */}
              <p className="text-lg text-slate-300 leading-relaxed mb-6 max-w-2xl">
                Final-year Computer Engineering student at ESPRIT, specialising in cloud and network
                architecture. I built a private cloud from bare metal — OpenStack, Kubernetes, Ansible,
                Prometheus — and shipped an internal automation platform at Huawei Technologies that the
                network operations team uses across 23 radio sites.
              </p>
              {/* Cloud Provider Badges */}
              <div className="flex flex-wrap gap-2 mb-8">
                {[
                  { name: 'OpenStack', color: 'border-red-500/30 text-red-400 bg-red-500/10' },
                  { name: 'Kubernetes', color: 'border-blue-500/30 text-blue-400 bg-blue-500/10' },
                  { name: 'Ansible', color: 'border-rose-500/30 text-rose-300 bg-rose-500/10' },
                  { name: 'Terraform', color: 'border-purple-500/30 text-purple-400 bg-purple-500/10' },
                  { name: 'Python', color: 'border-yellow-500/30 text-yellow-300 bg-yellow-500/10' },
                  { name: 'Prometheus', color: 'border-orange-500/30 text-orange-300 bg-orange-500/10' },
                  { name: 'Linux', color: 'border-slate-500/30 text-slate-300 bg-slate-500/10' },
                ].map((badge) => (
                  <span key={badge.name} className={`px-3 py-1 text-xs font-mono font-medium border rounded-full ${badge.color}`}>
                    {badge.name}
                  </span>
                ))}
              </div>

              {/* CTA Buttons: the CV and the terminal carry equal weight */}
              <div className="mb-10 max-w-xl">
                <div className="grid grid-cols-2 gap-3">
                  <a
                    href="/cv/Nassim-Maaoui-CV.pdf"
                    download
                    className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-3 text-sm font-semibold text-cyan-100 transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-300/70 hover:bg-cyan-400/15 hover:text-white sm:text-base"
                  >
                    <Download className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-y-0.5 sm:h-5 sm:w-5" />
                    Download CV
                  </a>
                  <button
                    onClick={() => router.push('/terminal')}
                    aria-label="Open the terminal version of this portfolio"
                    className="hero-term-cta group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden sm:justify-start rounded-xl border border-white/10 bg-[#07080d] px-3 font-mono text-[13px] text-slate-200 shadow-[0_0_0_1px_rgba(56,189,248,0.08),0_14px_40px_-20px_rgba(56,189,248,0.7)] transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-400/50 hover:shadow-[0_0_0_1px_rgba(56,189,248,0.25),0_18px_50px_-18px_rgba(56,189,248,0.9)] sm:px-4 sm:text-[15px]"
                  >
                    <span aria-hidden="true" className="hidden shrink-0 gap-1 sm:flex">
                      <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
                      <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
                      <span className="h-2 w-2 rounded-full bg-[#28c840]" />
                    </span>
                    <span className="min-w-0 truncate">
                      <span className="text-violet-300">~</span>
                      <span className="text-cyan-400"> ❯ </span>
                      <span className="font-semibold text-emerald-300">./terminal</span>
                      <span className="hero-term-cursor" aria-hidden="true" />
                    </span>
                  </button>
                </div>
                <button
                  onClick={() => document.getElementById('technical-portfolio')?.scrollIntoView({ behavior: 'smooth' })}
                  className="group mt-3 inline-flex items-center text-sm font-medium text-slate-400 transition-colors hover:text-cyan-300"
                >
                  or scroll to the projects
                  <ArrowDown className="ml-1.5 h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
                </button>
              </div>

              {/* Quick contact */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-400">
                <a href="mailto:nassimmaaoui@outlook.com" className="hover:text-cyan-300 transition-colors">
                  nassimmaaoui@outlook.com
                </a>
                <span className="hidden text-slate-700 sm:inline">|</span>
                <a href="https://github.com/iborntowin" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-300 transition-colors">
                  GitHub
                </a>
                <span className="hidden text-slate-700 sm:inline">|</span>
                <a href="https://www.linkedin.com/in/maaoui-nassim" target="_blank" rel="noopener noreferrer" className="hover:text-cyan-300 transition-colors">
                  LinkedIn
                </a>
              </div>
            </div>
          </div>

          {/* Right side - live cluster you can break */}
          <ClusterPanel />
        </div>

      </div>
    </div>
  );
}