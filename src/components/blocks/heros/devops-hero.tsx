'use client';

import { memo, useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight, ArrowDown, Download } from 'lucide-react';

const TYPING_SPEED = 100;
const PAUSE_DURATION = 2000;

const roles = [
  "Cloud Engineer",
  "Infrastructure Engineer",
  "DevOps Engineer",
  "Platform Engineer",
  "Site Reliability Engineer"
];

// Code sections with IDs for scrolling
const codeSections = {
  ansible: {
    id: 'ansible-section',
    startLine: 0,
    code: `---
# ═══════════════════════════════════════════════════════
# 🚀 ANSIBLE - Infrastructure Automation Playbook
# ═══════════════════════════════════════════════════════
- name: Deploy Production Infrastructure
  hosts: production
  become: yes
  gather_facts: yes
  
  vars:
    app_name: "portfolio-app"
    app_version: "v3.0.0"
    environment: "production"
    
  pre_tasks:
    - name: Validate deployment environment
      assert:
        that:
          - environment is defined
          - app_version is defined
        fail_msg: "Required variables not set"`
  },
  docker: {
    id: 'docker-section',
    startLine: 20,
    code: `
# ═══════════════════════════════════════════════════════
# 🐳 DOCKER - Container Orchestration
# ═══════════════════════════════════════════════════════
  tasks:
    - name: Install Docker Engine
      apt:
        name:
          - docker.io
          - docker-compose
          - containerd
        state: present
        update_cache: yes
        
    - name: Start Docker service
      systemd:
        name: docker
        state: started
        enabled: yes
        
    - name: Pull application image
      docker_image:
        name: "ghcr.io/{{ app_name }}"
        tag: "{{ app_version }}"
        source: pull
        
    - name: Deploy application container
      docker_container:
        name: "{{ app_name }}"
        image: "ghcr.io/{{ app_name }}:{{ app_version }}"
        state: started
        restart_policy: always
        ports:
          - "3000:3000"
        env:
          NODE_ENV: "{{ environment }}"
          DATABASE_URL: "{{ vault_db_url }}"`
  },
  nginx: {
    id: 'nginx-section',
    startLine: 55,
    code: `
# ═══════════════════════════════════════════════════════
# 🌐 NGINX - Reverse Proxy & Load Balancer
# ═══════════════════════════════════════════════════════
    - name: Install Nginx
      apt:
        name: nginx
        state: present
        
    - name: Configure Nginx reverse proxy
      template:
        src: nginx.conf.j2
        dest: /etc/nginx/sites-available/{{ app_name }}
      vars:
        upstream_port: 3000
        ssl_enabled: true
        http2_enabled: true
        gzip_compression: true
      notify: restart nginx
      
    - name: Enable Nginx site
      file:
        src: /etc/nginx/sites-available/{{ app_name }}
        dest: /etc/nginx/sites-enabled/{{ app_name }}
        state: link
      notify: restart nginx
      
    - name: Configure SSL certificate
      command: >
        certbot --nginx -d {{ domain }}
        --non-interactive --agree-tos
        --email admin@{{ domain }}`
  },
  linux: {
    id: 'linux-section',
    startLine: 85,
    code: `
# ═══════════════════════════════════════════════════════
# 🐧 LINUX - System Configuration & Hardening
# ═══════════════════════════════════════════════════════
    - name: Update system packages
      apt:
        update_cache: yes
        upgrade: dist
        autoremove: yes
        
    - name: Configure system limits
      pam_limits:
        domain: '*'
        limit_type: soft
        limit_item: nofile
        value: 65536
        
    - name: Optimize kernel parameters
      sysctl:
        name: "{{ item.key }}"
        value: "{{ item.value }}"
        state: present
        reload: yes
      loop:
        - { key: 'net.core.somaxconn', value: '65535' }
        - { key: 'vm.swappiness', value: '10' }
        - { key: 'fs.file-max', value: '2097152' }
        
  handlers:
    - name: restart nginx
      systemd:
        name: nginx
        state: restarted
        
    - name: restart docker
      systemd:
        name: docker
        state: restarted`
  }
};

const fullCodeSnippet = Object.values(codeSections).map(s => s.code).join('');

interface CodeHighlighterProps {
  code: string;
  highlightSection?: string | null;
  sectionRefs: React.MutableRefObject<{ [key: string]: HTMLDivElement | null }>;
}

function CodeHighlighterImpl({ code, highlightSection, sectionRefs }: CodeHighlighterProps) {
  const lines = code.split('\n');
  
  // Find which section each line belongs to
  const getSectionForLine = (lineIndex: number): string | null => {
    const sections = Object.entries(codeSections);
    for (let i = sections.length - 1; i >= 0; i--) {
      if (lineIndex >= sections[i][1].startLine) {
        return sections[i][0];
      }
    }
    return 'ansible';
  };

  return (
    <pre className="text-gray-300 whitespace-pre-wrap text-sm leading-6">
      {lines.map((line, lineIndex) => {
        const section = getSectionForLine(lineIndex);
        const isHighlighted = highlightSection && section === highlightSection;
        const isSectionStart = line.includes('═══════════════');
        
        return (
          <div 
            key={lineIndex} 
            ref={isSectionStart && section ? (el) => { sectionRefs.current[section] = el; } : undefined}
            data-section={section}
            className={`min-h-[1.5rem] transition-all duration-300 ${
              isHighlighted 
                ? 'bg-blue-500/10 border-l-2 border-blue-500 pl-2 -ml-2' 
                : ''
            }`}
          >
            {line.split(/(\b(?:apiVersion|kind|metadata|spec|containers|image|resources|kubectl|aws|terraform|resource|provider|name|hosts|become|vars|tasks|apt|systemd|docker_image|docker_container|template|file|handlers|pre_tasks|assert|pam_limits|sysctl|command|gather_facts|loop)\b|\b(?:true|false|null|yes|no)\b|\b\d+\.?\d*[a-zA-Z]*\b|["'][^"']*["']|#.*$)/).map((part, partIndex) => {
              if (!part) return null;

              // Section headers (emoji lines)
              if (/[🚀🐳🌐🐧]/.test(part)) {
                return <span key={partIndex} className="text-yellow-400 font-bold">{part}</span>;
              }
              // Separator lines
              if (/═+/.test(part)) {
                return <span key={partIndex} className="text-slate-500">{part}</span>;
              }
              if (/\b(apiVersion|kind|metadata|spec|containers|image|resources|kubectl|aws|terraform|resource|provider|name|hosts|become|vars|tasks|apt|systemd|docker_image|docker_container|template|file|handlers|pre_tasks|assert|pam_limits|sysctl|command|gather_facts|loop)\b/.test(part)) {
                return <span key={partIndex} className="text-blue-400 font-semibold">{part}</span>;
              }
              if (/\b(true|false|null|yes|no)\b/.test(part)) {
                return <span key={partIndex} className="text-orange-400">{part}</span>;
              }
              if (/\b\d+\.?\d*[a-zA-Z]*\b/.test(part)) {
                return <span key={partIndex} className="text-green-400">{part}</span>;
              }
              if (/["'][^"']*["']/.test(part)) {
                return <span key={partIndex} className="text-green-300">{part}</span>;
              }
              if (/#.*$/.test(part)) {
                return <span key={partIndex} className="text-gray-400 italic">{part}</span>;
              }

              return <span key={partIndex}>{part}</span>;
            })}
          </div>
        );
      })}
    </pre>
  );
}

const techBadges = [
  { name: 'Ansible', section: 'ansible', color: 'from-red-500 to-red-600', icon: '🚀' },
  { name: 'Docker', section: 'docker', color: 'from-blue-500 to-blue-600', icon: '🐳' },
  { name: 'Nginx', section: 'nginx', color: 'from-green-500 to-green-600', icon: '🌐' },
  { name: 'Linux', section: 'linux', color: 'from-yellow-500 to-orange-500', icon: '🐧' }
];

// The typing animation re-renders the hero 10x a second; memoising keeps the
// whole syntax-highlighted document from being re-tokenised every tick.
const CodeHighlighter = memo(CodeHighlighterImpl);

export default function DevOpsHero() {
  const [currentRole, setCurrentRole] = useState(0);
  const [displayText, setDisplayText] = useState("Cloud Engineer");
  const [isTyping, setIsTyping] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const router = useRouter();
  const codeContainerRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  // Handle section click - scroll to section and highlight
  const handleSectionClick = (sectionKey: string) => {
    setActiveSection(sectionKey);
    
    // Scroll to section in code container
    const sectionElement = sectionRefs.current[sectionKey];
    if (sectionElement && codeContainerRef.current) {
      const container = codeContainerRef.current;
      const elementTop = sectionElement.offsetTop;
      container.scrollTo({
        top: elementTop - 20,
        behavior: 'smooth'
      });
    }
    
    // Remove highlight after 3 seconds
    setTimeout(() => {
      setActiveSection(null);
    }, 3000);
  };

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

          {/* Right side - Code Display */}
          <div>
            <div className="relative">
              {/* Ambient glow behind the editor */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 rounded-[2rem] bg-[radial-gradient(circle_at_70%_20%,rgba(56,189,248,0.18),transparent_60%),radial-gradient(circle_at_20%_80%,rgba(124,58,237,0.20),transparent_60%)] blur-2xl"
              />
              {/* Code editor */}
              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0a0e17]/90 shadow-[0_30px_80px_-30px_rgba(56,189,248,0.45)] backdrop-blur-xl">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/70 to-transparent"
                />
                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/10 bg-white/[0.03] px-6 py-4">
                  <div className="flex items-center space-x-3">
                    <div className="flex space-x-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    </div>
                    <span className="text-gray-300 text-sm font-mono">
                      ansible-playbook.yaml
                    </span>
                  </div>
                  {activeSection && (
                    <span className="text-xs px-2 py-1 bg-blue-500/20 text-blue-400 rounded-full animate-pulse">
                      📍 {activeSection.charAt(0).toUpperCase() + activeSection.slice(1)} Section
                    </span>
                  )}
                </div>

                {/* Code content */}
                <div 
                  ref={codeContainerRef}
                  className="h-96 overflow-y-auto bg-transparent p-6 scroll-smooth"
                >
                  <CodeHighlighter 
                    code={fullCodeSnippet} 
                    highlightSection={activeSection}
                    sectionRefs={sectionRefs}
                  />
                </div>
              </div>

              {/* Tech badges — column beside the editor on desktop, row below on mobile */}
              <div className="mt-4 flex flex-wrap gap-2 sm:absolute sm:-top-4 sm:-right-4 sm:mt-0 sm:flex-col sm:flex-nowrap sm:space-y-2">
                {techBadges.map((tech, index) => (
                  <button
                    key={tech.name}
                    onClick={() => handleSectionClick(tech.section)}
                    className={`group flex items-center gap-2 backdrop-blur-sm border px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-300 cursor-pointer
                      ${activeSection === tech.section 
                        ? `bg-gradient-to-r ${tech.color} text-white border-transparent shadow-lg shadow-cyan-500/25 scale-105` 
                        : 'border-white/10 bg-white/[0.04] text-slate-300 hover:-translate-y-0.5 hover:border-cyan-400/40 hover:bg-white/[0.08] hover:text-white'
                      }`}
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <span className="group-hover:animate-bounce">{tech.icon}</span>
                    {tech.name}
                  </button>
                ))}
              </div>

              {/* Click hint */}
              <div className="absolute -bottom-8 right-0 hidden items-center gap-1 text-xs text-slate-500 sm:flex">
                <span>👆 Click badges to navigate</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}