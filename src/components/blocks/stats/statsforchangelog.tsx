"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import React, { useState } from "react";
import { AnimatePresence, motion, useMotionValue } from "framer-motion";
import { cn } from "@/lib/utils";
import { isProjectPublic } from "@/lib/visibility";

export function StatsForChangelog() {
  const stats = [
    {
      title: "2026 · Victory School",
      projectId: '12',
      content: (
        <div className="flex flex-col">
          <h2 className="mt-6 text-xl font-bold text-[var(--color-text-primary)] md:text-3xl">
            Victory School — live on Kubernetes, watched minute by minute
          </h2>
          <p className="mb-6 mt-4 text-[var(--color-text-secondary)] leading-relaxed">
            Client project, live at victoryschoolvs.com and in its testing phase. I containerised a
            PHP/MySQL school platform and run it on Kubernetes (k3s): a git push builds, rolls out and
            smoke-tests each release, with automatic rollback; Prometheus and Grafana check the site
            every 15 seconds; encrypted backups go down to 5-minute binary logs. I broke it on purpose
            with a chaos drill and a supervised 25,000-user overload test, and since the build-out
            ended the site has not had a minute down.
          </p>
          <dl className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ["0 min", "down since the build-out ended (18 Dec 2026)"],
              ["99.98%", "of public checks answered since 18 Dec 2026"],
              ["1 s", "back after every pod was force-deleted 6 times"],
              ["0", "server errors (5xx) in 24 h, p95 about 640 ms"],
            ].map(([value, label]) => (
              <div
                key={label}
                className="rounded-xl border border-[var(--color-secondary-background)] p-3"
              >
                <dt className="text-xl font-bold text-[var(--color-text-primary)] md:text-2xl">
                  {value}
                </dt>
                <dd className="mt-1 text-xs leading-snug text-[var(--color-text-secondary)]">
                  {label}
                </dd>
              </div>
            ))}
          </dl>
          <Image
            src="/images/projects/victory-school/platform-architecture.webp"
            height={957}
            width={1800}
            sizes="(max-width: 1024px) 92vw, 1088px"
            className="h-auto w-full rounded-xl border border-[var(--color-secondary-background)] md:rounded-2xl"
            alt="Victory School architecture: Cloudflare, Traefik, autoscaled web pods and MySQL on one k3s node, with monitoring, encrypted backups and a self-hosted release pipeline from git push to smoke check"
          />
          <Image
            src="/images/projects/victory-school/uptime-seven-days.webp"
            height={1087}
            width={1800}
            sizes="(max-width: 1024px) 92vw, 1088px"
            className="mt-4 h-auto w-full rounded-xl border border-[var(--color-secondary-background)] md:rounded-2xl"
            alt="Seven days of Victory School production uptime, minute by minute: red minutes only during the supervised overload test and the build-out day, then no minute down from 18 December 2026"
          />
        </div>
      ),
    },
    {
      title: "2026 · Huawei",
      projectId: '9',
      content: (
        <div className="flex flex-col">
          <h2 className="mt-6 text-xl font-bold text-[var(--color-text-primary)] md:text-3xl">
            HuaweiHelper — radio network monitoring across 23 sites
          </h2>
          <p className="mb-6 mt-4 text-[var(--color-text-secondary)] leading-relaxed">
            Built and deployed an internal Flask/htmx platform during my internship at Huawei
            Technologies. It normalises 19 report types across four input formats, snapshots RAN
            state daily and produces a diff that flags cells down, antennas offline and network
            elements that disappeared — turning a 30–60 minute manual comparison into 4 seconds.
            Installed on an air-gapped Windows Server 2022 host with an idempotent offline installer.
          </p>
          <Image
            src="/images/projects/huaweihelper/dashboard-missing-cells-panel.png"
            height={903}
            width={1919}
            sizes="(max-width: 1024px) 92vw, 1088px"
            className="h-auto w-full rounded-xl border border-[var(--color-secondary-background)] md:rounded-2xl"
            alt="HuaweiHelper dashboard showing missing cells"
            fetchPriority="high"
          />
        </div>
      ),
    },
    {
      title: "2026 · Hackership",
      projectId: '10',
      content: (
        <div className="flex flex-col">
          <h2 className="mt-6 text-xl font-bold text-[var(--color-text-primary)] md:text-3xl">
            Hackership — Felcloud’s internship platform
          </h2>
          <p className="mb-6 mt-4 text-[var(--color-text-secondary)] leading-relaxed">
            Built the first version of Felcloud’s summer-2026 internship platform: missions,
            leaderboard, XP, badges, activity feed and chat, as a server-rendered Flask + HTMX
            application on PostgreSQL and Redis. Provisioned and administered the OpenStack
            infrastructure it runs on, with Ansible playbooks so environments are reproducible
            from the repository.
          </p>
          <Image
            src="/images/projects/hackership/cover.png"
            height={630}
            width={1200}
            sizes="(max-width: 1024px) 92vw, 1088px"
            className="h-auto w-full rounded-xl border border-[var(--color-secondary-background)] md:rounded-2xl"
            alt="Hackership internship platform"
          />
        </div>
      ),
    },
    {
      title: "2025 · OpenStack",
      projectId: '8',
      content: (
        <div className="flex flex-col">
          <h2 className="mt-6 text-xl font-bold text-[var(--color-text-primary)] md:text-3xl">
            An OpenStack cloud, from bare metal
          </h2>
          <p className="mb-6 mt-4 text-[var(--color-text-secondary)] leading-relaxed">
            Deployed and validated a complete OpenStack private cloud: Nova compute on KVM/QEMU,
            Neutron with OVS/VXLAN tenant networks, Cinder and Swift storage, Glance and Heat,
            provisioned with role-based Ansible playbooks and monitored with Prometheus, Grafana
            and Alertmanager. A Kubespray Kubernetes cluster runs on top, with a Telegram control
            plane for instance and cluster management. It won first prize in the Cloud Integration
            Project category at ESPRIT&apos;s Bal des Projets 2026.
          </p>
          <Image
            src="/images/projects/openstack/1770235637771.jpeg"
            height={620}
            width={1197}
            sizes="(max-width: 1024px) 92vw, 1088px"
            className="h-auto w-full rounded-xl border border-[var(--color-secondary-background)] md:rounded-2xl"
            alt="OpenStack Horizon dashboard"
            fetchPriority="high"
          />
        </div>
      ),
    },
    {
      title: "2025 · Ansible Studio",
      projectId: '11',
      content: (
        <div className="flex flex-col">
          <h2 className="mt-6 text-xl font-bold text-[var(--color-text-primary)] md:text-3xl">
            Ansible Studio — a desktop IDE for infrastructure
          </h2>
          <p className="mb-6 mt-4 text-[var(--color-text-secondary)] leading-relaxed">
            A native desktop IDE for Ansible infrastructure. It parses playbooks, INI/YAML
            inventories and roles into a three-tier architecture map behind a CodeMirror 6 editor,
            then executes playbooks against the live inventory and streams ansible-playbook output
            over WebSockets, persisting every run to SQLite with check, diff and verbose modes.
          </p>
          <Image
            src="/images/projects/ansible-studio/workbench.png"
            height={1000}
            width={1600}
            sizes="(max-width: 1024px) 92vw, 1088px"
            className="h-auto w-full rounded-xl border border-[var(--color-secondary-background)] md:rounded-2xl"
            alt="Ansible Studio editor with playbooks and inventory targets"
          />
        </div>
      ),
    },
    {
      title: "2024 · Nanosatellite",
      projectId: '13',
      content: (
        <div className="flex flex-col">
          <h2 className="mt-6 text-xl font-bold text-[var(--color-text-primary)] md:text-3xl">
            A LoRaWAN radio board for a 1U CubeSat
          </h2>
          <p className="mb-6 mt-4 text-[var(--color-text-secondary)] leading-relaxed">
            My B.Sc. end-of-study internship at Tech4IoT: I designed the nanosatellite&apos;s
            LoRaWAN communication board in KiCad, milled and assembled the prototypes, and took it
            through bring-up and RF validation. The link gained 40% in transmission performance, and
            an optimised STM32 sleep mode cut power consumption by 30%.
          </p>
          <Image
            src="/images/projects/nanosatellite/hero.webp"
            height={800}
            width={1200}
            sizes="(max-width: 1024px) 92vw, 1088px"
            className="h-auto w-full rounded-xl border border-[var(--color-secondary-background)] md:rounded-2xl"
            alt="The assembled 1U CubeSat with its communication board"
          />
        </div>
      ),
    },
  ];

  const visibleStats = stats.filter((stat) => !stat.projectId || isProjectPublic(stat.projectId))

  return (
    <section className="bg-[var(--color-primary-background)] py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-10 max-w-3xl">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[var(--color-secondary-accent)] mb-3">
            Timeline
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-[var(--color-text-primary)] mb-4">
            What I have shipped, year by year
          </h2>
          <p className="text-base leading-relaxed text-[var(--color-text-secondary)]">
            A short history of the work that mattered most — each entry links to a full write-up.
          </p>
        </div>
        <StatsForChangelogDesktop stats={visibleStats} />
        <StatsForChangelogMobile stats={visibleStats} />
      </div>
    </section>
  );
}

type Stats = { title: string; content: React.ReactNode; projectId?: string };

export const StatsForChangelogMobile = ({ stats }: { stats: Stats[] }) => {
  return (
    <div className="mx-auto block w-full max-w-6xl lg:hidden">
      {stats.map((stat, index) => (
        <div className="mb-12 flex flex-col gap-4" key={`stat-tab-mobile-${index}`}>
          <div className="flex items-center">
            <span className="mr-4 flex-shrink-0 font-mono text-sm text-[var(--color-text-primary)]">
              {stat.title}
            </span>
            <div className="flex w-full items-center gap-2">
              <div className="h-1 w-1 flex-shrink-0 rounded-full bg-[var(--color-text-secondary)]/40" />
              <div className="h-px w-full bg-[var(--color-text-secondary)]/20" />
              <div className="h-1 w-1 flex-shrink-0 rounded-full bg-[var(--color-text-secondary)]/40" />
            </div>
          </div>
          {stat.content}
          {stat.projectId && (
            <Link
              href={`/projects/${stat.projectId}`}
              className="inline-flex w-fit items-center gap-1.5 text-sm font-medium text-[var(--color-secondary-accent)] transition-colors hover:text-[var(--color-text-primary)]"
            >
              Read the full case study <ArrowUpRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      ))}
    </div>
  );
};

export const StatsForChangelogDesktop = ({ stats }: { stats: Stats[] }) => {
  const [active, setActive] = useState(stats[0]);
  const direction = useMotionValue(0);

  const isActive = (stat: (typeof stats)[number]) => stat.title === active.title;

  const handleSetActive = (stat: (typeof stats)[number]) => {
    const currentIndex = stats.findIndex((s) => s.title === active.title);
    const newIndex = stats.findIndex((s) => s.title === stat.title);
    direction.set(newIndex > currentIndex ? 1 : -1);
    setActive(stat);
  };

  return (
    <div className="mx-auto hidden w-full max-w-6xl lg:block">
      <div
        className="grid w-full gap-4"
        style={{ gridTemplateColumns: `repeat(${stats.length}, minmax(0, 1fr))` }}
      >
        {stats.map((stat, index) => (
          <button
            key={`stat-tab-${index}`}
            onClick={() => handleSetActive(stat)}
            className={cn(
              "flex items-center rounded-xl border p-4 text-left transition-colors",
              isActive(stat)
                ? "border-[var(--color-secondary-accent)]/50 bg-[var(--color-secondary-background)]/60"
                : "border-transparent hover:bg-[var(--color-secondary-background)]/30"
            )}
          >
            <span className="mr-3 flex-shrink-0 font-mono text-sm text-[var(--color-text-primary)]">
              {stat.title}
            </span>
            <div className="flex w-full items-center gap-2">
              <div className="h-1 w-1 flex-shrink-0 rounded-full bg-[var(--color-text-secondary)]/40" />
              <div className="h-px w-full bg-[var(--color-text-secondary)]/20" />
              <div className="h-1 w-1 flex-shrink-0 rounded-full bg-[var(--color-text-secondary)]/40" />
            </div>
          </button>
        ))}
      </div>
      <div className="relative mt-8 w-full overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={String(active.title)}
            initial={{ opacity: 0, x: 40 }}
            exit={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ ease: "easeOut", duration: 0.35 }}
            className="w-full"
          >
            {active.content}
            {active.projectId && (
              <Link
                href={`/projects/${active.projectId}`}
                className="mt-6 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-[var(--color-secondary-accent)] transition-colors hover:text-[var(--color-text-primary)]"
              >
                Read the full case study <ArrowUpRight className="h-4 w-4" />
              </Link>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
