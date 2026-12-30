import { isProjectPublic } from './visibility'

export interface TechStackItem {
  name: string
  color: string
}

export interface ProjectStats {
  stars: number
  forks: number
  commits: number
}

export interface ProjectImage {
  src: string
  alt: string
  caption?: string
  /** Full-width in the gallery at natural height, for screenshots with small text. */
  wide?: boolean
}

export interface ProjectVideo {
  src: string
  poster: string
  caption: string
  /** Intrinsic size, so the player reserves the right space before it loads. */
  width: number
  height: number
}

export interface WorkflowStep {
  title: string
  description: string
  icon: string
  details: string[]
}

export interface DetailedProject {
  id: string
  name: string
  description: string
  longDescription: string
  category: 'Full-Stack' | 'AI/ML' | 'Embedded' | 'Productivity' | 'DevOps' | 'Cloud/Infrastructure'
  techStack: TechStackItem[]
  stats: ProjectStats
  /** Public repository. Omit when the code is internal or private. */
  githubUrl?: string
  liveUrl?: string
  featured?: boolean
  images: ProjectImage[]
  /** Short muted clips shown above the gallery on the generic detail page. */
  videos?: ProjectVideo[]
  workflow: WorkflowStep[]
  challenges: string[]
  solutions: string[]
  impact: string[]
  keyFeatures: string[]
  architecture?: string
  /** Planned work that is not implemented yet; rendered as a visible block on the detail page. */
  knownGaps?: string[]
  timeline: string
  teamSize?: string
  role: string
}

const projectsData: DetailedProject[] = [
  {
    id: '12',
    name: 'Victory School — A School Platform on Kubernetes, Live and Watched Minute by Minute',
    description:
      'Client project, live at victoryschoolvs.com and in its testing phase: a PHP/MySQL school platform I containerised and run on Kubernetes (k3s), released by a git push with automatic rollback, watched by Prometheus and Grafana and backed up down to 5-minute binary logs. Since the build-out ended on 18 Dec 2026 the site has not had a single minute down.',
    longDescription:
      'Victory School is an online school in Tunisia: live classes in Arabic, English, French, Quran and Tunisian dialect, a public site in three languages, online pre-registration, a family portal and a back office. The application is a fork of Gibbon (PHP 8.3, Apache, MySQL) with custom Victory modules; Gibbon core is upstream work, not mine. My part is the platform that carries it and the proof that it holds. I containerised the application and deployed it on a single-node Kubernetes cluster (k3s) on a Contabo VPS behind Cloudflare, with Traefik, cert-manager, an autoscaled web tier, a MySQL StatefulSet and encrypted restic backups. Releases are self-hosted: a signed GitHub webhook makes the server build, roll out and smoke-test each push, and roll back on its own if the check fails. Prometheus, Alertmanager and a 46-panel Grafana dashboard watch the site from inside the cluster and from the public internet every 15 seconds. Then I tried to break it on purpose: a chaos drill that killed every pod six times under load, and a supervised 25,000-user overload test that found the ceiling of one node. Every outage on the record belongs to that supervised work. Since 18 December, the end of the build-out, the monitoring shows zero minutes with the site down. The platform is deployed and in its testing and validation phase.',
    category: 'DevOps',
    techStack: [
      { name: 'Kubernetes', color: 'text-blue-400 bg-blue-400/10' },
      { name: 'k3s', color: 'text-yellow-400 bg-yellow-400/10' },
      { name: 'Kustomize', color: 'text-blue-400 bg-blue-400/10' },
      { name: 'Traefik', color: 'text-cyan-400 bg-cyan-400/10' },
      { name: 'cert-manager', color: 'text-teal-400 bg-teal-400/10' },
      { name: 'Cloudflare', color: 'text-orange-400 bg-orange-400/10' },
      { name: 'Podman', color: 'text-purple-400 bg-purple-400/10' },
      { name: 'GitHub webhooks', color: 'text-slate-300 bg-slate-300/10' },
      { name: 'Prometheus', color: 'text-orange-500 bg-orange-500/10' },
      { name: 'Alertmanager', color: 'text-red-400 bg-red-400/10' },
      { name: 'Grafana', color: 'text-amber-400 bg-amber-400/10' },
      { name: 'restic', color: 'text-emerald-400 bg-emerald-400/10' },
      { name: 'Locust', color: 'text-green-400 bg-green-400/10' },
      { name: 'k6', color: 'text-sky-400 bg-sky-400/10' },
      { name: 'MySQL', color: 'text-blue-300 bg-blue-300/10' },
      { name: 'PHP 8.3', color: 'text-violet-400 bg-violet-400/10' },
      { name: 'Bash', color: 'text-lime-400 bg-lime-400/10' }
    ],
    stats: { stars: 0, forks: 0, commits: 0 },
    liveUrl: 'https://victoryschoolvs.com',
    featured: true,
    images: [
      {
        src: '/images/projects/victory-school/live-site.webp',
        alt: 'The live Victory School website on 22 December 2026, on a desktop and on a phone: French home page with the headline Apprendre, grandir et réussir ensemble, the five subjects and the pre-registration button',
        caption: 'The live site, captured on 22 Dec 2026 on a desktop and on a phone. Every page here is served by the cluster described below.',
        wide: true
      },
      {
        src: '/images/projects/victory-school/platform-architecture.webp',
        alt: 'Architecture diagram: families reach Cloudflare, then Traefik, an autoscaled Apache and PHP web tier of 2 to 8 pods and a MySQL StatefulSet on one k3s node; encrypted restic backups; a monitoring namespace with Prometheus, Alertmanager, Grafana and exporters; a six-step self-hosted release pipeline from git push to smoke check',
        caption: 'The whole platform on one k3s node, and the six steps between a git push and a verified release. The footer lists what comes next.',
        wide: true
      },
      {
        src: '/images/projects/victory-school/uptime-seven-days.webp',
        alt: 'Seven days of production uptime, minute by minute, 16 to 22 December 2026: red minutes only during the 16 December overload test and one minute on 17 December; from 18 December no minute down, 99.94 percent of checks answered, 0 server errors in 24 hours, p95 244 ms',
        caption: 'A week of public checks, minute by minute, from Prometheus. Red is a minute when the site failed every check: 11 of the 12 fell inside the supervised overload test, the last one on the build-out day. Amber is a single slow check, traced to the probe side (DNS and TLS lookups, an hourly cache-drop cron) and fixed on 21 Dec.',
        wide: true
      },
      {
        src: '/images/projects/victory-school/grafana-2026-12-30-heartbeat-uptime.webp',
        alt: 'Live Grafana dashboard, last 24 hours, 30 December 2026: a fully green website heartbeat, 99.99 percent uptime over 7 days, 0 minutes down and 100 percent uptime on both probed pages in 24 hours, average response 493 and 724 ms, and 2 web pods ready',
        caption: 'Live Grafana, last 24 h, captured on 30 Dec 2026: a fully green heartbeat, 0 minutes down, 100% uptime on both probed pages and 99.99% over 7 days, now that the 16 Dec overload test has left the window. The 5xx panel reads “No data” because no server error was recorded.',
        wide: true
      },
      {
        src: '/images/projects/victory-school/grafana-2026-12-30-traffic-latency.webp',
        alt: 'Grafana panels, last 24 hours, 30 December 2026: Traefik requests per second by status class with no 5xx series, 4xx error rate, average response time and p50, p95 and p99 response time percentiles',
        caption: 'Traffic and latency over the same 24 h: no 5xx at all, a median near 120 ms and a p95 around 640 ms, slower than the week before and the next thing to tune. The 4xx spikes are client errors on a very small volume.',
        wide: true
      },
      {
        src: '/images/projects/victory-school/grafana-2026-12-30-autoscaler.webp',
        alt: 'Grafana autoscaler panels, 30 December 2026: web pods held at the minimum of 2 under normal traffic, with a ceiling of 8, and CPU and memory per pod far below the 70 and 80 percent targets',
        caption: 'The autoscaler at rest: 2 web pods with room to grow to 8, CPU and memory far below their targets. Two pods are always serving, so a pod can fail or be replaced without a visitor noticing.',
        wide: true
      },
      {
        src: '/images/projects/victory-school/grafana-2026-12-30-workload-health.webp',
        alt: 'Grafana workload panels, last 24 hours, 30 December 2026: 2 of 2 web pods ready with none unavailable, no web pod restarts, 2 healthy pods against a disruption budget of 1, the school metrics endpoint up, alerts briefly pending but none firing, and Grafana itself up',
        caption: 'The workloads over the same 24 h: 2 of 2 web pods ready, no restarts, the disruption budget satisfied and no alert firing. The orange ticks are short-lived cron job pods that briefly match the “pod not ready” rule and clear before its 5-minute threshold.',
        wide: true
      },
      {
        src: '/images/projects/victory-school/overload-test-grafana.webp',
        alt: 'Grafana panels of the supervised overload test on 16 December 2026, 16:20 to 17:50 Tunis time: website flapping under the flood, the autoscaler at its ceiling, up to 65 requests per second with 5xx under the load, pod restarts climbing, then everything green from 17:25',
        caption: 'The supervised overload test, as Grafana recorded it: a Locust ramp to 25,000 simulated users from one machine. The autoscaler hit its ceiling (4 pods then; 8 since), the rate limiter and the pods took the flood, and the site answered again at 17:25, a minute after the load ended. The web tier has since been given a ceiling of 8 pods.',
        wide: true
      },
      {
        src: '/images/projects/victory-school/grafana-2026-12-30-backups.webp',
        alt: 'Grafana backup panels, 30 December 2026: time of the last database, files and binary-log backups, database backup age of 5.4 hours, hours since each job last succeeded, no failed backup runs, weekly repository check and prune on 27 December, and the off-site copy job paused',
        caption: 'Backups you can see: binary logs every 5 minutes, files every 15, the database nightly, a weekly integrity check and prune, with no failed run. The off-site copy is wired and waits for a second repository. Red timestamps are the panel default colour, not an error.',
        wide: true
      },
      {
        src: '/images/projects/victory-school/grafana-2026-12-30-server-resources.webp',
        alt: 'Grafana server panels, last 24 hours, 30 December 2026: CPU mostly under 20 percent, memory near 23 percent, disk near 43 percent, load average, network traffic and every Prometheus scrape target up',
        caption: 'The node itself, last 24 h: plenty of headroom in CPU, memory and disk, and every scrape target up.',
        wide: true
      },
      {
        src: '/images/projects/victory-school/live-preinscription.webp',
        alt: 'The live Victory School pre-registration form, step 1 of 4, identity of the parent and the student, in French',
        caption: 'The live pre-registration form, step 1 of 4. It is one of the two pages the public probes check every 15 seconds.'
      }
    ],
    workflow: [
      {
        title: 'Containerise',
        description: 'A hardened, reproducible image of a PHP monolith',
        icon: '📦',
        details: [
          'Multi-stage Containerfile; base image and composer pinned by digest',
          'Apache and PHP run as non-root with a read-only root filesystem and every capability dropped',
          '/healthz.php, /readyz.php and /metrics.php endpoints for probes and monitoring',
          'Kustomize base and overlays for the k3s manifests, one per server size'
        ]
      },
      {
        title: 'Release on a push',
        description: 'From git push to a verified release, with no CI bill and no registry',
        icon: '🚀',
        details: [
          'A signed GitHub webhook reaches a small service on the server; it checks the HMAC signature and the branch',
          'The server checks the scripts and manifests, builds the app and backup images with Podman and imports them into k3s',
          'Rolling release with maxUnavailable 0 and a PodDisruptionBudget: two pods always serve while the new ones start',
          'A smoke check follows every release (home page 200, two pods Ready); if it fails, the previous release is applied again on its own',
          'It replaced the first pipeline (GitHub Actions to GHCR to SSH) when Actions became unavailable on the account'
        ]
      },
      {
        title: 'Observe',
        description: 'See the platform from inside the cluster and from the public internet',
        icon: '📈',
        details: [
          'Prometheus, Alertmanager, Grafana, node-exporter, kube-state-metrics, blackbox-exporter and Traefik metrics',
          '17 alert rules and a 46-panel Grafana dashboard provisioned from git: heartbeat, uptime, latency percentiles, autoscaler, backup freshness, TLS expiry, server resources',
          'Public HTTPS checks of the home and pre-registration pages every 15 seconds',
          'A custom /metrics endpoint that counts visitors on the site and on the platform'
        ]
      },
      {
        title: 'Protect',
        description: 'Autoscaling, isolation and data that can come back',
        icon: '🛡️',
        details: [
          'HPA from 2 to 8 web pods on CPU and memory, with requests and limits on every container',
          'Default-deny NetworkPolicies; Cloudflare in front, Traefik with a per-visitor rate limit, TLS from Let’s Encrypt',
          'Encrypted restic backups: binary logs every 5 minutes, files every 15, the database nightly, a weekly check and prune',
          'A scripted restore drill and backup freshness panels, so a stale backup shows up before it is needed'
        ]
      },
      {
        title: 'Break it on purpose',
        description: 'Chaos and overload tests, supervised and written up',
        icon: '🧪',
        details: [
          'Locust run A: 100 users, 9,926 requests, 0 failures, p95 160 ms',
          'Chaos drill (16 Dec): 60 concurrent clients while every pod of the school and of the monitoring stack was force-deleted 6 times, once every 15 s. Kubernetes rebuilt everything; the site answered 200 one second after the traffic stopped, the autoscaler had doubled the web tier, and the row written to MySQL before the test was still there',
          'Locust run B (16 Dec): a ramp to 25,000 simulated users from one machine to find the ceiling of one node. The rate limiter answered 429 to most of the flood, the pods saturated and restarted, and the site answered again a minute after the load ended. The web tier ceiling has since been raised from 4 to 8 pods',
          'Every test was planned and watched live, during the testing phase'
        ]
      },
      {
        title: 'Run it',
        description: 'Quiet days in production after the build-out',
        icon: '✅',
        details: [
          'Zero minutes with the site down since 18 Dec 2026, the end of the build-out',
          '99.98% of public checks answered since then, 100% over the last 24 h (30 Dec 2026)',
          '0 server errors (5xx) in the last 24 h, of about 12,000 requests; p95 response time about 640 ms',
          'Slow checks on the probe side traced to an hourly cache-drop cron and DNS/TLS lookups, removed and fixed the same day'
        ]
      }
    ],
    challenges: [
      'Running a PHP monolith, a database, monitoring and backups on a single node, with no managed platform underneath',
      'Releasing many times a day without taking the school offline',
      'Knowing the real limits of the platform instead of assuming them',
      'Telling a real outage apart from a slow probe'
    ],
    solutions: [
      'Kustomize overlays, resource limits and a priority class so monitoring and backups never starve the school',
      'Rolling releases with two pods always serving, three kinds of probes, a smoke check and an automatic rollback',
      'Supervised chaos and overload tests, reported separately, with the numbers kept',
      'Per-minute check history in Prometheus, read against the server log, so every red minute has a cause'
    ],
    impact: [
      'Live at victoryschoolvs.com and in its testing phase, released by a git push with automatic rollback',
      'Zero minutes down since the build-out ended (18 Dec 2026); 99.98% of checks answered since, 100% over the last 24 h (30 Dec 2026)',
      'Every outage on the record happened during supervised work: the overload test and the build-out day',
      'Chaos drill passed: every pod killed 6 times under load, the site back 1 s after the traffic stopped, data intact',
      '0 server errors over the last 24 h, p95 about 640 ms, backups down to 5-minute binary logs',
      'Single node: no high-availability claim is made'
    ],
    keyFeatures: [
      'Kubernetes (k3s) with Kustomize base and overlays',
      'Push-to-deploy by signed webhook, smoke check and automatic rollback',
      'HPA from 2 to 8 pods, PodDisruptionBudget, rolling updates',
      'Prometheus, Alertmanager and Grafana: 17 alert rules, 46 panels',
      'Public HTTPS checks every 15 seconds',
      'Default-deny NetworkPolicies and hardened containers',
      'Encrypted restic backups on four cadences',
      'Supervised Locust, k6 and chaos tests'
    ],
    knownGaps: [
      'Alert delivery: Alertmanager has no receiver yet, so alerts show in Grafana but do not page anyone',
      'Off-site backup copy: the job is ready and waits for a second repository',
      'Centralised logging (Loki) and distributed tracing (OpenTelemetry)',
      'Database metrics with mysqld_exporter',
      'Image and dependency scanning (Trivy) in the release',
      'A capacity benchmark for signed-in users (the first k6 run gave p95 1.57 s at 50 users, the tuning target)',
      'Single node: no high availability'
    ],
    architecture:
      'Cloudflare fronts the domain. Traefik terminates TLS (cert-manager and Let’s Encrypt) and applies a per-visitor rate limit, then routes to a web Deployment of Apache and PHP (2 to 8 pods behind an HPA and a PodDisruptionBudget) backed by a MySQL StatefulSet on retained volumes. CronJobs ship encrypted restic backups. A monitoring namespace runs Prometheus, Alertmanager, Grafana, node-exporter, kube-state-metrics and blackbox probes. Everything runs on one k3s node; a push to the release branch reaches the server by signed webhook, which builds, rolls out, smoke-tests and, if needed, rolls back.',
    timeline: 'Dec 2026 – present',
    teamSize: 'Solo, client project',
    role: 'Cloud & DevOps engineer'
  },
  {
    id: '9',
    name: 'HuaweiHelper — RAN Health Monitoring Platform',
    description:
      'Internal Flask/htmx platform that automates radio-network health monitoring across 23 sites, replacing a 30–60 minute manual comparison with a 4-second diff.',
    longDescription:
      'Built during my internship at Huawei Technologies and now used by the network operations team to check radio access network health every day. HuaweiHelper ingests raw MML console dumps, native U2000/M2000 alarm exports, inventory CSVs and nationwide 2G/3G/4G/5G exports, normalises them into a daily per-site snapshot, and produces a git-style diff that flags operationally significant changes — cells down, antennas offline, network elements disappearing. It ships with an idempotent offline installer for Windows Server 2022 so it can run on isolated operator networks with no internet access and no manual steps.',
    category: 'Cloud/Infrastructure',
    techStack: [
      { name: 'Python', color: 'text-yellow-400 bg-yellow-400/10' },
      { name: 'Flask', color: 'text-slate-300 bg-slate-300/10' },
      { name: 'htmx', color: 'text-blue-400 bg-blue-400/10' },
      { name: 'Jinja2', color: 'text-orange-400 bg-orange-400/10' },
      { name: 'PowerShell', color: 'text-sky-400 bg-sky-400/10' },
      { name: 'Windows Server 2022', color: 'text-cyan-400 bg-cyan-400/10' },
      { name: 'pywin32', color: 'text-emerald-400 bg-emerald-400/10' }
    ],
    stats: { stars: 0, forks: 0, commits: 0 },
    featured: true,
    images: [
      {
        src: '/images/projects/huaweihelper/full-services-annotated.png',
        alt: 'HuaweiHelper service overview',
        caption: 'Service overview — every monitoring component running on the Windows Server host'
      },
      {
        src: '/images/projects/huaweihelper/dashboard-missing-cells-panel.png',
        alt: 'Missing cells dashboard',
        caption: 'Dashboard surfacing cells that disappeared between two daily snapshots'
      },
      {
        src: '/images/projects/huaweihelper/diff-result.png',
        alt: 'Diff result',
        caption: 'Git-style diff of two snapshots, matched by network element and identity key'
      },
      {
        src: '/images/projects/huaweihelper/architecture-diagram.png',
        alt: 'Architecture diagram',
        caption: 'Detect → extract → compare → notify pipeline'
      },
      {
        src: '/images/projects/huaweihelper/ftp-settings.png',
        alt: 'Data source configuration',
        caption: 'Configurable data sources, so new report formats are added without code changes'
      }
    ],
    workflow: [
      {
        title: 'Parsing heterogeneous report formats',
        description: 'Turned four unrelated export formats into one comparable data model',
        icon: '📥',
        details: [
          'Fixed-width MML console output parsed field by field',
          '50,000-row U2000/M2000 alarm exports',
          'Inventory CSVs and nationwide 2G/3G/4G/5G exports',
          '19 report types mapped onto a single normalised schema'
        ]
      },
      {
        title: 'Snapshot + diff engine',
        description: 'Compares each day against the previous baseline instead of eyeballing spreadsheets',
        icon: '🧮',
        details: [
          'Rows matched by network element and identity key rather than position',
          'Duplicate identity keys surfaced as warnings instead of being silently collapsed',
          'Diff rendered as readable added / removed / changed sections',
          'A 30–60 minute manual check becomes a 4-second result'
        ]
      },
      {
        title: 'Offline deployment',
        description: 'One idempotent installer that works on an isolated operator network',
        icon: '📦',
        details: [
          'Vendored Python runtime and wheels — no internet, no pip at install time',
          '9-stage idempotent installer, safe to re-run',
          'pywin32 service registration, firewall rules and configuration generated automatically',
          'Installed and validated on a clean Windows Server 2022 machine'
        ]
      },
      {
        title: 'Operational reliability',
        description: 'Built so the service recovers without anyone logging in',
        icon: '🛡️',
        details: [
          'Service Control Manager supervision — a killed process is back in ~2 seconds',
          'Survives a full VM reboot unattended',
          '32/32 health checks passing on the validation machine',
          'Logs and health endpoints for the operations team'
        ]
      }
    ],
    challenges: [
      'Heterogeneous input formats with no shared schema or stable ordering',
      'Running on an air-gapped Windows Server with no package manager',
      'Distinguishing a genuine network outage from a missing report file',
      'Making the tool trustworthy enough that operators stop double-checking it by hand'
    ],
    solutions: [
      'Built a normalisation layer with per-format extractors feeding one snapshot model',
      'Vendored every dependency and wrote an idempotent installer with health validation',
      'Surfaced parse problems and duplicate keys as explicit warnings in the UI',
      'Kept a full run history so any diff can be traced back to its source files'
    ],
    impact: [
      'Used by the network operations team across 23 radio sites',
      'Manual comparison reduced from 30–60 minutes to 4 seconds',
      '19 report types and 4 input formats handled by one pipeline',
      '32/32 health checks passing; service recovers from failure in ~2 seconds'
    ],
    keyFeatures: [
      'Automated daily RAN health snapshots per site',
      'Git-style diff of network state between two days',
      'Duplicate identity keys flagged as warnings',
      'Configurable data sources and report types',
      'Offline, idempotent Windows Server installer',
      'SCM-supervised service with automatic respawn',
      'Health-check suite for post-deployment validation'
    ],
    architecture:
      'Flask + htmx application on Windows Server 2022. Extractors per input format feed a normalisation layer, which writes a daily snapshot; a diff engine matches rows by network element and identity key and renders the result through Jinja templates. Deployment is a vendored, idempotent PowerShell installer that registers the app as an SCM service.',
    timeline: 'Jun – Aug 2026',
    teamSize: 'Solo project (Huawei internship)',
    role: 'Developer — design, implementation and deployment'
  },
  {
    id: '8',
    name: 'OpenStack Private Cloud — Bare-Metal IaaS',
    description:
      'A complete OpenStack private cloud deployed from bare metal — compute, SDN, block and object storage, orchestration and monitoring — plus a Telegram control plane and Kubernetes provisioning on top.',
    longDescription:
      'A two-phase private cloud platform. Phase 1 is the infrastructure itself: Nova compute on KVM/QEMU, Neutron with OVS/VXLAN tenant networks, floating IPs and security groups, Cinder block storage, Swift object storage, Glance images and Heat orchestration, all provisioned with role-based Ansible playbooks and monitored with Prometheus, Grafana and Alertmanager. Phase 2 adds a Telegram control plane: deploy instances, provision a full Kubespray Kubernetes cluster, or add a worker to a running cluster from a phone, stream Grafana alerts into chat, and get an architecture recommendation from a short description of an application.',
    category: 'Cloud/Infrastructure',
    techStack: [
      { name: 'OpenStack', color: 'text-red-400 bg-red-400/10' },
      { name: 'Nova', color: 'text-orange-400 bg-orange-400/10' },
      { name: 'Neutron', color: 'text-blue-400 bg-blue-400/10' },
      { name: 'Cinder', color: 'text-yellow-400 bg-yellow-400/10' },
      { name: 'Swift', color: 'text-cyan-400 bg-cyan-400/10' },
      { name: 'Glance', color: 'text-pink-400 bg-pink-400/10' },
      { name: 'Heat', color: 'text-amber-400 bg-amber-400/10' },
      { name: 'Kubernetes', color: 'text-blue-500 bg-blue-500/10' },
      { name: 'Kubespray', color: 'text-indigo-400 bg-indigo-400/10' },
      { name: 'Calico', color: 'text-purple-400 bg-purple-400/10' },
      { name: 'Ansible', color: 'text-red-500 bg-red-500/10' },
      { name: 'Prometheus', color: 'text-orange-500 bg-orange-500/10' },
      { name: 'Grafana', color: 'text-green-400 bg-green-400/10' }
    ],
    stats: { stars: 0, forks: 0, commits: 0 },
    featured: true,
    images: [
      { src: '/images/projects/openstack/1770235637771.jpeg', alt: 'OpenStack Horizon dashboard', caption: 'Horizon dashboard with compute and network overview' },
      { src: '/images/projects/openstack/1770235639020.jpeg', alt: 'Infrastructure monitoring', caption: 'Prometheus and Grafana monitoring stack' },
      { src: '/images/projects/openstack/1770235639023.jpeg', alt: 'Network topology', caption: 'Neutron topology with floating IPs and security groups' },
      { src: '/images/projects/openstack/1770235639246.jpeg', alt: 'Operational validation', caption: 'Instance boot, volume attach and SSH access validated' },
      { src: '/images/projects/openstack/telegram/main-menu.PNG', alt: 'Telegram bot main menu', caption: 'Control menu for the whole cloud, from a phone' },
      { src: '/images/projects/openstack/telegram/list-instances.PNG', alt: 'Instance listing', caption: 'Live instance listing directly in Telegram' },
      { src: '/images/projects/openstack/telegram/add_worker-final.PNG', alt: 'Worker node added', caption: 'Worker node added to a running Kubernetes cluster' },
      { src: '/images/projects/openstack/telegram/graphana_bot.PNG', alt: 'Grafana alert bot', caption: 'Node health alerts streamed to Telegram' },
      { src: '/images/projects/openstack/award-bal-des-projets-2026.webp', alt: 'Nassim Maaoui holding the First Prize certificate at ESPRIT Bal des Projets 2026', caption: 'First Prize, Cloud Integration Project, ESPRIT Bal des Projets 2026' }
    ],
    workflow: [
      {
        title: 'Topology and network design',
        description: 'Designed the controller/compute split and the overlay network before installing anything',
        icon: '🏗️',
        details: [
          'Controller/compute node split with a separate storage role',
          'Flat/VLAN provider networks plus a VXLAN tenant overlay',
          'NAT for external access, floating IP pools per tenant',
          'Security groups as the primary isolation boundary'
        ]
      },
      {
        title: 'Core services',
        description: 'Deployed and validated every OpenStack service in the stack',
        icon: '⚙️',
        details: [
          'Nova with KVM/QEMU compute',
          'Neutron with OVS, tenant networks and floating IPs',
          'Cinder block storage and Swift object storage',
          'Glance image registry and Heat orchestration'
        ]
      },
      {
        title: 'Automation and hardening',
        description: 'Made the whole environment reproducible from the repository',
        icon: '📜',
        details: [
          'Role-based Ansible playbooks for every node type',
          'Heat templates for repeatable stack creation',
          'iptables, SSH hardening, fail2ban and systemd units on every node',
          'Kubespray + Calico to bring up a multi-node Kubernetes cluster'
        ]
      },
      {
        title: 'Observability',
        description: 'Built the monitoring stack before it was needed',
        icon: '📊',
        details: [
          'Prometheus with node exporters per host',
          'Grafana dashboards for compute, network and storage',
          'Alertmanager rules for resource thresholds',
          'Python alerting bot for incidents outside the dashboard'
        ]
      },
      {
        title: 'Telegram control plane',
        description: 'Moved daily operations off the terminal',
        icon: '📱',
        details: [
          'Conversation state machine with per-user deployment locks',
          'Instance lifecycle and volume management from chat',
          'Kubespray runs triggered from the bot with live log streaming',
          'Grafana webhook routing for targeted alert delivery'
        ]
      }
    ],
    challenges: [
      'Bringing up a multi-service OpenStack deployment with tight inter-service dependencies',
      'Designing tenant isolation and floating-IP access that still works with NAT',
      'Running long Kubespray jobs from an asynchronous chat interface without race conditions',
      'Keeping monitoring useful without drowning operators in alerts'
    ],
    solutions: [
      'Ordered service bring-up with Heat so dependencies are explicit and repeatable',
      'Separated provider and tenant networks with security groups and per-tenant floating IPs',
      'Per-user locks plus streamed run logs so a second deployment cannot start mid-run',
      'Alert rules grouped by severity with webhook routing into the right chat'
    ],
    impact: [
      'First Prize, Cloud Integration Project, at ESPRIT Bal des Projets 2026 (13th edition)',
      'Full OpenStack cloud deployed and validated from bare metal',
      'Every node reproducible from Ansible playbooks instead of manual setup',
      'Kubernetes cluster and worker scaling driven from a phone',
      'Observability stack covering compute, network and storage'
    ],
    keyFeatures: [
      'OpenStack: Nova, Neutron, Cinder, Swift, Glance and Heat',
      'Software-defined networking with OVS/VXLAN tenant overlays',
      'Block and object storage with floating IP access',
      'Prometheus, Grafana and Alertmanager observability',
      'Telegram bot for instance and volume management',
      'Kubespray Kubernetes provisioning from chat',
      'Grafana alert streaming to Telegram'
    ],
    architecture:
      'Multi-node OpenStack (Nova, Neutron, Cinder, Swift, Glance, Heat) with Prometheus and Grafana, provisioned by role-based Ansible. A Python Telegram bot drives Heat and Ansible for instance lifecycle and Kubespray cluster provisioning, and receives Grafana webhook alerts.',
    timeline: 'Q1 2025 – 2026',
    teamSize: 'Solo project',
    role: 'Cloud infrastructure engineer and automation developer'
  },
  {
    id: '11',
    name: 'Ansible Studio — Desktop IDE for Ansible',
    description:
      'A native desktop IDE for Ansible infrastructure: it parses playbooks, inventories and roles into an interactive architecture map and runs playbooks against the live inventory with streamed output.',
    longDescription:
      'Ansible Studio treats infrastructure code as a navigable structure instead of a folder of YAML. It parses playbooks, INI/YAML inventories and roles into a three-tier architecture map, so you can see which plays touch which hosts and which roles they pull in. Editing happens in a CodeMirror 6 editor with a custom Ansible YAML highlighter, and the map stays in sync with the code. Playbooks run against the real inventory with ansible-playbook output streamed over WebSockets; every run is persisted to SQLite so check, diff and verbose runs can be compared afterwards.',
    category: 'DevOps',
    techStack: [
      { name: 'Tauri 2', color: 'text-orange-400 bg-orange-400/10' },
      { name: 'Rust', color: 'text-red-400 bg-red-400/10' },
      { name: 'SvelteKit', color: 'text-orange-500 bg-orange-500/10' },
      { name: 'FastAPI', color: 'text-teal-400 bg-teal-400/10' },
      { name: 'WebSockets', color: 'text-purple-400 bg-purple-400/10' },
      { name: 'SQLite', color: 'text-green-400 bg-green-400/10' },
      { name: 'CodeMirror 6', color: 'text-blue-400 bg-blue-400/10' }
    ],
    stats: { stars: 0, forks: 0, commits: 0 },
    featured: true,
    images: [
      {
        src: '/images/projects/ansible-studio/arch-map.png',
        alt: 'Ansible Studio architecture map showing four playbooks connected to plays, target groups, roles and six hosts',
        caption: 'The architecture map — playbooks, plays, target groups, roles and hosts in four connected tiers, coloured by host status'
      },
      {
        src: '/images/projects/ansible-studio/arch-map-targeting.png',
        alt: 'Kubernetes playbook selected in the inspector with Host Targeting showing the k8s_cluster group and its hosts',
        caption: 'Selecting a playbook shows exactly what it targets: the k8s_cluster group, its tags, roles and four member hosts'
      },
      {
        src: '/images/projects/ansible-studio/arch-map-exclusions.png',
        alt: 'Harden playbook selected showing an exclusion pattern that targets all hosts except monitor-01',
        caption: 'Exclusion patterns are visualised too — Harden runs on every host except monitor-01'
      },
      {
        src: '/images/projects/ansible-studio/workbench.png',
        alt: 'Ansible Studio editor showing the Kubespray playbook, the project tree and the live host inventory',
        caption: 'The editor with a five-playbook project open — inventory groups and all six target hosts stay pinned in the sidebar'
      },
      {
        src: '/images/projects/ansible-studio/new-project.png',
        alt: 'New Ansible Project modal listing project templates',
        caption: 'New project — scaffold a real structure from a template, or start from scratch'
      },
      {
        src: '/images/projects/ansible-studio/docs.png',
        alt: 'Ansible Studio Docs and Vision page listing core features and roadmap ideas',
        caption: 'Docs & Vision — the feature map and roadmap that ship inside the app'
      },
      {
        src: '/images/projects/ansible-studio/cover.png',
        alt: 'Ansible Studio',
        caption: 'Desktop IDE for Ansible playbooks, inventories and roles'
      }
    ],
    workflow: [
      {
        title: 'Parsing infrastructure as a graph',
        description: 'Read playbooks, inventories and roles into a three-tier map',
        icon: '🗺️',
        details: [
          'Playbooks and plays parsed into their task structure',
          'INI and YAML inventories resolved to hosts and groups',
          'Roles linked to the plays that include them',
          'Three-tier interactive map instead of a file tree'
        ]
      },
      {
        title: 'Editor with language support',
        description: 'Ansible YAML deserves its own highlighting, not generic YAML',
        icon: '⌨️',
        details: [
          'CodeMirror 6 editor',
          'Custom Ansible YAML syntax highlighter',
          'Two-way sync between the map and the code',
          'Safe edits that preserve file structure'
        ]
      },
      {
        title: 'Live execution',
        description: 'Run playbooks against the real inventory from the IDE',
        icon: '▶️',
        details: [
          'ansible-playbook executed against the selected inventory',
          'Output streamed over WebSockets as it happens',
          'Check, diff and verbose modes exposed in the run panel',
          'Every run persisted to SQLite for later comparison'
        ]
      }
    ],
    challenges: [
      'Keeping a structured map and raw YAML files in sync without corrupting either',
      'Streaming long-running playbook output without blocking the UI',
      'Effective YAML highlighting where keywords depend on Ansible semantics, not just syntax',
      'Shipping a native desktop app rather than another web tab'
    ],
    solutions: [
      'Round-trip parsing that models structure while preserving the original file layout',
      'WebSocket channel from the Rust backend to the UI with incremental rendering',
      'Custom CodeMirror tokenizer built around Ansible keywords and module names',
      'Tauri 2 for a small native binary with a local SQLite store'
    ],
    impact: [
      'Infrastructure maps generated from existing repositories, not hand-drawn',
      'Playbook runs and their output kept locally and searchable',
      'Check and diff modes make dry runs the default habit'
    ],
    keyFeatures: [
      'Three-tier interactive architecture map',
      'INI/YAML inventory parsing',
      'Role and play relationship graph',
      'CodeMirror 6 editor with Ansible YAML highlighting',
      'Live ansible-playbook execution with streamed output',
      'Check, diff and verbose run modes',
      'Run history persisted in SQLite',
      'Native desktop app via Tauri 2'
    ],
    architecture:
      'Tauri 2 shell with a SvelteKit frontend. A Rust/FastAPI backend parses playbooks, inventories and roles into a graph, executes ansible-playbook against the live inventory and streams output over WebSockets. Runs are stored in SQLite.',
    timeline: '2025 – present',
    teamSize: 'Solo project',
    role: 'Desktop application and backend developer'
  },
  {
    id: '10',
    name: 'Hackership — Internship Platform for Felcloud',
    description:
      'The first version of Felcloud’s summer-2026 internship platform: missions, leaderboard, XP, badges, activity feed and chat — built on Flask and HTMX, and deployed on OpenStack infrastructure I administered.',
    longDescription:
      'Hackership is Felcloud’s internship programme platform. I built the first version end to end: missions with completion tracking, a leaderboard driven by earned XP, badges, an activity feed and chat, all as a server-rendered Flask + HTMX application on PostgreSQL and Redis, containerised with Docker. I also provisioned and ran the OpenStack infrastructure it lives on — virtual machines, bastion hosts, tenant networks, floating IPs and security groups — with Ansible playbooks so environments are rebuilt from the repository rather than by hand.',
    category: 'Full-Stack',
    techStack: [
      { name: 'Python', color: 'text-yellow-400 bg-yellow-400/10' },
      { name: 'Flask', color: 'text-slate-300 bg-slate-300/10' },
      { name: 'HTMX', color: 'text-blue-400 bg-blue-400/10' },
      { name: 'PostgreSQL', color: 'text-indigo-400 bg-indigo-400/10' },
      { name: 'Redis', color: 'text-red-400 bg-red-400/10' },
      { name: 'Docker', color: 'text-sky-400 bg-sky-400/10' },
      { name: 'OpenStack', color: 'text-red-300 bg-red-300/10' },
      { name: 'Ansible', color: 'text-rose-400 bg-rose-400/10' }
    ],
    stats: { stars: 0, forks: 0, commits: 0 },
    liveUrl: 'https://hackership.felcloud.io',
    images: [
      {
        src: '/images/projects/hackership/cover.png',
        alt: 'Hackership',
        caption: 'Felcloud summer-2026 internship platform'
      }
    ],
    workflow: [
      {
        title: 'Product and data model',
        description: 'Shaped missions, XP and badges into a schema that could grow',
        icon: '🧩',
        details: [
          'Missions with completion state and validation',
          'XP ledger driving the leaderboard',
          'Badge rules evaluated from awarded XP',
          'Activity feed as an append-only event stream'
        ]
      },
      {
        title: 'Server-rendered application',
        description: 'Flask + HTMX instead of a SPA for fast, simple pages',
        icon: '🧱',
        details: [
          'Jinja templates with HTMX partial updates',
          'PostgreSQL for durable data, Redis for sessions and hot counters',
          'Chat and feed updates without full page reloads',
          'Docker Compose for local and server parity'
        ]
      },
      {
        title: 'Infrastructure',
        description: 'Ran the platform on OpenStack I administered myself',
        icon: '☁️',
        details: [
          'Instances, bastion host and tenant networking',
          'Floating IPs, security groups and key-based SSH through the bastion',
          'Ansible playbooks for provisioning and configuration',
          'Every environment reproducible from the repository'
        ]
      }
    ],
    challenges: [
      'Leaderboard correctness when XP arrives from concurrent requests',
      'Keeping the UI responsive with server-rendered partials',
      'Running a public app on self-managed OpenStack with no managed platform underneath',
      'Bootstrapping the first version fast enough to launch the programme'
    ],
    solutions: [
      'XP as an append-only ledger with aggregates recomputed from facts, not counters',
      'HTMX partials with Redis-backed caching for the hot lists',
      'Bastion-based access plus Ansible roles for repeatable provisioning',
      'Kept the scope to the features the programme needed on day one'
    ],
    impact: [
      'First version of Felcloud’s summer-2026 internship platform',
      'Missions, leaderboard, XP, badges, feed and chat in one application',
      'Deployed on OpenStack infrastructure provisioned with Ansible'
    ],
    keyFeatures: [
      'Missions with completion tracking',
      'XP-driven leaderboard',
      'Badges and achievements',
      'Activity feed',
      'Chat',
      'PostgreSQL + Redis backend',
      'Docker-based deployment',
      'OpenStack infrastructure provisioned with Ansible'
    ],
    architecture:
      'Flask application with Jinja templates and HTMX partial updates, PostgreSQL for durable data and Redis for sessions and caching, containerised with Docker and deployed on OpenStack VMs accessed through a bastion host, provisioned by Ansible.',
    timeline: '2026',
    role: 'Full-stack developer and infrastructure administrator'
  },
  {
    id: '7',
    name: 'InventoryERP — Desktop Inventory & Management',
    description:
      'A native desktop ERP built with Tauri, React and Rust: inventory, Quick Sell POS, invoicing, batch tracking and role-based access in a ~15 MB offline executable.',
    longDescription:
      'InventoryERP is an enterprise resource planning application for small and medium businesses, built as a native desktop app with Tauri (Rust backend) and React + TypeScript. It covers inventory with SKU/barcode and stock alerts, a keyboard-driven Quick Sell POS, purchases with partial receiving, invoice generation, customer and supplier management, batch/lot tracking with expiry monitoring, and financial dashboards. Security is handled with Argon2id password hashing, hierarchical role-based access control, session management and audit logging. Everything runs offline on SQLite, with English and French localisation and light/dark/system themes.',
    category: 'Full-Stack',
    techStack: [
      { name: 'Tauri 2', color: 'text-orange-400 bg-orange-400/10' },
      { name: 'React', color: 'text-cyan-400 bg-cyan-400/10' },
      { name: 'Rust', color: 'text-red-400 bg-red-400/10' },
      { name: 'TypeScript', color: 'text-blue-400 bg-blue-400/10' },
      { name: 'SQLite', color: 'text-green-400 bg-green-400/10' },
      { name: 'Tailwind CSS', color: 'text-sky-400 bg-sky-400/10' }
    ],
    stats: { stars: 0, forks: 0, commits: 0 },
    featured: true,
    images: [
      { src: '/images/projects/erp/dashboard.png', alt: 'Dashboard', caption: 'KPI widgets, charts, top-selling products and low-stock alerts' },
      { src: '/images/projects/erp/login.png', alt: 'Login', caption: 'Argon2id password hashing with session management' },
      { src: '/images/projects/erp/quick_sell.png', alt: 'Quick Sell', caption: 'Keyboard-driven POS with category shortcuts' },
      { src: '/images/projects/erp/factures.png', alt: 'Invoices', caption: 'Invoice management with payment tracking' },
      { src: '/images/projects/erp/users.png', alt: 'Users', caption: 'User management with RBAC, account locking and audit logs' },
      { src: '/images/projects/erp/database_maintainense.png', alt: 'Database maintenance', caption: 'Backup, optimisation and integrity checks' },
      { src: '/images/projects/erp/archived_data.png', alt: 'Archived data', caption: 'Archived records kept for compliance' },
      { src: '/images/projects/erp/theme.png', alt: 'Theme', caption: 'Light, dark and system themes' },
      { src: '/images/projects/erp/languge.png', alt: 'Language', caption: 'Full English and French localisation' }
    ],
    workflow: [
      {
        title: 'Stack selection',
        description: 'Chose Tauri + Rust so the app could run offline on modest hardware',
        icon: '🏗️',
        details: [
          'Tauri 2 for a small native binary (~15 MB)',
          'Rust backend for memory safety and fast queries',
          'SQLite for a zero-configuration local database',
          'React + TypeScript frontend with a modular structure'
        ]
      },
      {
        title: 'Security and access control',
        description: 'The data is a business’s inventory and invoices, so access had to be real',
        icon: '🔒',
        details: [
          'Argon2id password hashing',
          'Hierarchical roles: admin, manager, cashier',
          'Session timeouts and account locking',
          'Audit logging on sensitive operations'
        ]
      },
      {
        title: 'Core modules',
        description: 'Inventory, sales, purchases, invoicing and batch tracking',
        icon: '⚙️',
        details: [
          'Products with SKU/barcode, categories and stock alerts',
          'Quick Sell POS with F-key and number shortcuts',
          'Purchase orders with partial receiving',
          'Batch/lot tracking with manufacturing and expiry dates'
        ]
      },
      {
        title: 'UI and localisation',
        description: 'Used daily by cashiers, so speed and clarity came first',
        icon: '🎨',
        details: [
          'Keyboard-first flows for the POS',
          'Light, dark and system themes',
          'Complete English and French translation',
          'Backup and database maintenance tools in-app'
        ]
      }
    ],
    challenges: [
      'Bridging React and Rust through the Tauri IPC layer without adding latency',
      'Keeping SQLite consistent under concurrent access',
      'Making a keyboard-driven POS feel faster than a paper process',
      'Modelling permissions across ten modules without a per-module mess'
    ],
    solutions: [
      'Typed Tauri commands with serde serialisation',
      'Mutex-guarded SQLite connections in WAL mode',
      'F-key and category shortcuts with sub-100 ms feedback',
      'A single hierarchical permission model enforced on both frontend and backend'
    ],
    impact: [
      'One ~15 MB executable replaces a cloud ERP subscription',
      'Works fully offline — suitable for shops with unreliable connectivity',
      'Millisecond responses from the Rust + SQLite backend',
      'Audit trail covering stock, invoices and user actions'
    ],
    keyFeatures: [
      'Native desktop app (Windows, macOS, Linux)',
      'Rust backend with SQLite',
      'Keyboard-driven Quick Sell POS',
      'Inventory, sales, purchases and invoicing',
      'Batch/lot tracking with expiry monitoring',
      'Role-based access control',
      'Audit logging',
      'Light, dark and system themes',
      'English and French localisation',
      'In-app backup and maintenance'
    ],
    architecture:
      'Tauri 2 desktop shell with a React + TypeScript frontend, a Rust backend over SQLite (WAL mode) and typed IPC commands with TanStack Query caching on the frontend.',
    timeline: '2025',
    teamSize: 'Solo project',
    role: 'Full-stack developer and desktop app architect'
  },
  {
    id: '2',
    name: 'Cession App — Wage-Garnishment Management',
    description:
      'A desktop-first cession (wage garnishment) platform: client files, repayment schedules, payment tracking, inventory, bank reports and a phone handover — Spring Boot behind a SvelteKit interface.',
    longDescription:
      'Cession App runs wage-garnishment (cession sur salaire) files from the first instalment to the last. It covers the client directory, cession records with repayment schedules and projected payoff dates, payment tracking with collection analytics, inventory and selling for the same business, expenses, and the monthly nominal report the banks receive. The backend is Spring Boot with JWT authentication, role-based access and an H2 database that ships as a single file; the frontend is a SvelteKit interface that also builds as a Tauri desktop app. A sync vault exports the database as JSON snapshots and hands them to a phone over local Wi-Fi, so field work does not depend on connectivity.',
    category: 'Full-Stack',
    techStack: [
      { name: 'Spring Boot', color: 'text-green-400 bg-green-400/10' },
      { name: 'SvelteKit', color: 'text-orange-400 bg-orange-400/10' },
      { name: 'Tauri', color: 'text-amber-400 bg-amber-400/10' },
      { name: 'H2 / SQL', color: 'text-blue-400 bg-blue-400/10' },
      { name: 'JWT Auth', color: 'text-purple-400 bg-purple-400/10' }
    ],
    stats: { stars: 0, forks: 0, commits: 0 },
    githubUrl: 'https://github.com/iborntowin/cession-frontend',
    featured: true,
    images: [
      {
        src: '/images/projects/1/shots/dashboard.png',
        alt: 'Cession App dashboard with active cessions, monthly revenue, portfolio health and a six-month cession chart',
        caption: 'Dashboard — active cessions, portfolio health and cessions versus payments over six months'
      },
      {
        src: '/images/projects/1/shots/dashboard-payments-analysis.png',
        alt: 'The same dashboard chart switched to payments analysis mode',
        caption: 'The monthly chart in its payments-analysis mode, isolating what was actually collected'
      },
      {
        src: '/images/projects/1/shots/cessions.png',
        alt: 'Cession list with status filters, client names, monthly payment and repayment progress',
        caption: 'Cessions — filtered by status, with monthly payment and progress on every file'
      },
      {
        src: '/images/projects/1/shots/cession-detail.png',
        alt: 'Cession detail with repayment progress, remaining balance and projected payoff date',
        caption: 'Cession detail — amount repaid, months remaining and the projected payoff date'
      },
      {
        src: '/images/projects/1/shots/cession-payments.png',
        alt: 'Cession payment history with total paid, remaining balance, progress and an add-payment form',
        caption: 'Payments recorded straight from the cession — total paid, remaining balance and progress'
      },
      {
        src: '/images/projects/1/shots/cession-new.png',
        alt: 'Three-step cession wizard: select client, cession details, review and submit',
        caption: 'New cession wizard — pick the client, fill the details, review before submitting'
      },
      {
        src: '/images/projects/1/shots/clients.png',
        alt: 'Client directory with search, cession counts and workplace',
        caption: 'Clients — every profile with its cession count and workplace; ID and worker numbers masked'
      },
      {
        src: '/images/projects/1/shots/client-new.png',
        alt: 'New client form with CIN, worker number, workplace and job fields',
        caption: 'Client creation with 8-digit CIN and 10-digit worker-number validation'
      },
      {
        src: '/images/projects/1/shots/client-detail.png',
        alt: 'Client profile with personal and work information, cessions and analytics tabs, identity numbers masked',
        caption: 'Client profile — personal and work details, cessions and per-client analytics (ID numbers masked)'
      },
      {
        src: '/images/projects/1/shots/clients-analytics.png',
        alt: 'Client analytics with totals, acquisition trend chart, job categories and top workplaces',
        caption: 'Client analytics — acquisition by month, job categories and the most represented workplaces'
      },
      {
        src: '/images/projects/1/shots/payments.png',
        alt: 'Payment table with total collected, payment count and row-level filters',
        caption: 'Payments — the full ledger, 3,761 records and 515 144 TND collected'
      },
      {
        src: '/images/projects/1/shots/payments-analytics.png',
        alt: 'Payment intelligence analytics with collection trends, monthly performance and business health',
        caption: 'Payment intelligence — collected versus outstanding, month by month'
      },
      {
        src: '/images/projects/1/shots/inventory.png',
        alt: 'Inventory grid with stock state, selling price, purchase price and margin per product',
        caption: 'Inventory — stock state, cost, selling price and margin on every product'
      },
      {
        src: '/images/projects/1/shots/selling.png',
        alt: 'Selling view listing sellable products with quick-sell and invoice actions',
        caption: 'Selling — the sellable subset of inventory, with quick-sell and invoicing'
      },
      {
        src: '/images/projects/1/shots/sales-invoices.png',
        alt: 'Sales invoices list with revenue, profit, status and print actions',
        caption: 'Sales invoices — revenue and profit per invoice, with print and PDF actions'
      },
      {
        src: '/images/projects/1/shots/reports.png',
        alt: 'Monthly nominal list of salary cessions with totals per client and bank agency',
        caption: 'Nominal report — the monthly salary-cession list sent to the banks, exportable to CSV'
      },
      {
        src: '/images/projects/1/shots/salary-assignment.png',
        alt: 'Arabic right-to-left salary assignment legal form with court register, supplier and client sections',
        caption: 'Salary-assignment form — the Arabic legal document, right-to-left, filled from the cession'
      },
      {
        src: '/images/projects/1/shots/workplaces.png',
        alt: 'Workplace directory, each workplace expanding into its job positions',
        caption: 'Workplaces — every employer and its job positions'
      },
      {
        src: '/images/projects/1/shots/workplaces-analytics.png',
        alt: 'Workplace analytics with totals, most popular workplace and a performance leaderboard',
        caption: 'Workplace analytics — clients per employer and a performance leaderboard'
      },
      {
        src: '/images/projects/1/shots/logs.png',
        alt: 'Activity log with per-type counters, filters and a timeline of events',
        caption: 'Activity log — sign-ins and changes, counted and filterable by type'
      },
      {
        src: '/images/projects/1/shots/mobile.png',
        alt: 'Mobile sync vault with export files, scheduled export and QR handoff to a phone',
        caption: 'Mobile sync vault — JSON snapshots handed to the phone over local Wi-Fi, no internet needed'
      },
      {
        src: '/images/projects/1/shots/qr-handoff.png',
        alt: 'QR handoff card showing a QR code, a six-digit PIN and an expiry countdown',
        caption: 'QR handoff — the phone scans the code, the agent types the PIN, data moves over local Wi-Fi'
      },
      {
        src: '/images/projects/1/shots/mobile-web.png',
        alt: 'Three phone screens of the mobile web app: dashboard, clients and cessions',
        caption: 'Mobile web app — opens from the QR code in the phone browser, no install, works offline'
      },
      {
        src: '/images/projects/1/shots/settings.png',
        alt: 'Settings page with language, appearance, mobile sync vault and database backup options',
        caption: 'Settings — language, appearance, mobile sync and full database backups'
      },
      {
        src: '/images/projects/1/shots/backup-vault.png',
        alt: 'Backup vault with backup counts, cloud upload, local import and a weekly backup schedule',
        caption: 'Backup vault — weekly scheduled backups, cloud upload and restore from a .sql file'
      },
      {
        src: '/images/projects/1/shots/login.png',
        alt: 'Login screen with an API and database health panel',
        caption: 'Login — the app checks API and database health before letting anyone in'
      }
    ],
    workflow: [
      {
        title: 'Requirements and data model',
        description: 'Modelled clients, cessions and payments before writing UI',
        icon: '📋',
        details: [
          'Defined the cession lifecycle and its states',
          'Modelled payments against cession records',
          'Set the permission model per role',
          'Agreed on what the audit trail had to capture'
        ]
      },
      {
        title: 'Backend',
        description: 'Spring Boot REST API with JWT and role checks',
        icon: '🧱',
        details: [
          'REST endpoints with validation',
          'JWT authentication and refresh handling',
          'Dynamic role-based access control',
          'Audit entries written on mutation'
        ]
      },
      {
        title: 'Frontend',
        description: 'Svelte UI designed mobile-first',
        icon: '🎨',
        details: [
          'Component-based Svelte application',
          'Responsive layouts for phone and desktop',
          'Client and cession workflows with inline validation',
          'Reporting and analytics views'
        ]
      }
    ],
    challenges: [
      'A permission model that changes per role without duplicating logic',
      'Keeping contract history auditable across every mutation',
      'Usable data entry on a phone',
      'Coordinating a Spring Boot API and a Svelte frontend as a team'
    ],
    solutions: [
      'Hierarchical roles with granular permissions checked server-side',
      'Audit records written in one place, at the service layer',
      'Mobile-first layouts with large touch targets for data entry',
      'A shared API contract agreed up front'
    ],
    impact: [
      'Contract tracking replaced spreadsheet workflows',
      'Every change attributable to a user in the audit trail',
      'Works on mobile for field use'
    ],
    keyFeatures: [
      'JWT authentication with role-based access',
      'Client directory and cession files',
      'Repayment schedules with payoff forecasting',
      'Payment ledger and collection analytics',
      'Inventory and selling surface',
      'Monthly nominal bank report (CSV and print)',
      'Mobile sync vault with QR handoff over local Wi-Fi',
      'Tauri desktop build alongside the web UI'
    ],
    architecture:
      'Spring Boot REST API on an embedded H2 database with JWT authentication, consumed by a SvelteKit frontend that is also packaged as a Tauri desktop application. A sync service exports JSON snapshots for the mobile client.',
    timeline: '2025 – 2026',
    teamSize: 'Team project',
    role: 'Full-stack developer'
  },
  {
    id: '13',
    name: 'Nanosatellite LoRaWAN Communication Board — 1U CubeSat',
    description:
      'My B.Sc. end-of-study internship (Tech4IoT, Feb – Jun 2024): I designed, built and validated the LoRaWAN communication board of a 1U CubeSat, from the KiCad layout to RF tests, raising transmission performance by 40% and cutting power draw by 30% with an optimised STM32 sleep mode.',
    longDescription:
      'The end-of-study project of my B.Sc. in Computer Systems Engineering at the Faculté des Sciences de Bizerte, carried out as an embedded-systems internship at Tech4IoT in Ariana. The goal was the communication link of a 1U nanosatellite: a board that fits the CubeSat stack, carries a LoRaWAN radio and survives on the power budget of a 10 cm cube. I drew the board in KiCad to the CubeSat outline with its stacking header, milled and assembled the prototypes, and mounted an SX1302 LoRaWAN gateway module (with GNSS) on it. On the software side I adapted the SX1302 packet forwarder so every received frame is also stored locally, and built a small ground-station web app that shows the received data and sends e-mail alerts. Low-power work on the STM32 node, with an optimised sleep mode, cut consumption by 30%, and the whole path was validated on the bench: board bring-up, communication tests and RF measurements, benchmarked rather than taken from datasheets.',
    category: 'Embedded',
    techStack: [
      { name: 'STM32', color: 'text-blue-400 bg-blue-400/10' },
      { name: 'C/C++', color: 'text-sky-400 bg-sky-400/10' },
      { name: 'LoRaWAN', color: 'text-green-400 bg-green-400/10' },
      { name: 'SX1302', color: 'text-emerald-400 bg-emerald-400/10' },
      { name: 'KiCad', color: 'text-indigo-400 bg-indigo-400/10' },
      { name: 'Raspberry Pi', color: 'text-pink-400 bg-pink-400/10' },
      { name: 'Node.js', color: 'text-lime-400 bg-lime-400/10' },
      { name: 'React', color: 'text-cyan-400 bg-cyan-400/10' },
      { name: 'MySQL', color: 'text-orange-400 bg-orange-400/10' }
    ],
    stats: { stars: 0, forks: 0, commits: 0 },
    githubUrl: 'https://github.com/iborntowin/Esat-Pcb-KiCad',
    featured: true,
    images: [
      { src: '/images/projects/nanosatellite/hero.webp', alt: 'Assembled 1U CubeSat with its transparent side panels', caption: 'The assembled 1U CubeSat' },
      { src: '/images/projects/nanosatellite/kicad-3d.webp', alt: 'KiCad 3D view of the communication board', caption: 'The board in KiCad, drawn to the CubeSat outline with its stacking header' },
      { src: '/images/projects/nanosatellite/pcb-milled.webp', alt: 'Bare milled copper prototype board', caption: 'First milled prototype, before assembly' },
      { src: '/images/projects/nanosatellite/pcb-headers.webp', alt: 'Stacking header soldered on the prototype', caption: 'Stacking header soldered for the CubeSat bus' },
      { src: '/images/projects/nanosatellite/gateway-hat-on-pcb.webp', alt: 'SX1302 LoRaWAN gateway module mounted on the custom board', caption: 'SX1302 LoRaWAN gateway module with GNSS, mounted on the custom board' },
      { src: '/images/projects/nanosatellite/board-antenna-top.webp', alt: 'Communication board with its antenna, seen from above', caption: 'Board with its antenna fitted' },
      { src: '/images/projects/nanosatellite/stack-antenna.webp', alt: 'Close-up of the board stack and SMA antenna connector', caption: 'Board stack and SMA antenna connector' },
      { src: '/images/projects/nanosatellite/node-and-gateway-test.webp', alt: 'Node and gateway on the bench during a link test', caption: 'Node and gateway on the bench during a link test' },
      { src: '/images/projects/nanosatellite/cubesat-assembled.webp', alt: 'CubeSat with the communication board integrated', caption: 'Communication board integrated into the cube' },
      { src: '/images/projects/nanosatellite/cubesat-stand.webp', alt: 'The CubeSat on its display stand', caption: 'The CubeSat on its stand' }
    ],
    videos: [
      { src: '/videos/nanosatellite/cubesat.mp4', poster: '/videos/nanosatellite/poster.webp', caption: 'The assembled CubeSat', width: 720, height: 1280 }
    ],
    workflow: [
      {
        title: 'Requirements and link budget',
        description: 'Started from what a 10 cm cube in orbit can afford',
        icon: '🛰️',
        details: [
          'Power, mass and volume limits of a 1U CubeSat',
          'LoRaWAN chosen for long range at very low power',
          'Link budget worked out for a 500 km orbit',
          'Board outline and stacking header fixed by the CubeSat standard'
        ]
      },
      {
        title: 'Board design in KiCad',
        description: 'Schematic and layout drawn to the CubeSat form factor',
        icon: '📐',
        details: [
          'Custom footprints and symbol library for the parts',
          'Layout to the CubeSat outline, mounting holes and stacking header',
          'RF path kept short to the SMA antenna connectors',
          'Gerbers and drill files generated for fabrication'
        ]
      },
      {
        title: 'Prototype and bring-up',
        description: 'Milled, assembled and powered up board by board',
        icon: '🔧',
        details: [
          'Milled copper prototypes, then soldered headers and connectors',
          'SX1302 LoRaWAN gateway module with GNSS mounted on the board',
          'Power rails and interfaces checked before the radio was enabled',
          'Integrated into the 1U frame with the rest of the stack'
        ]
      },
      {
        title: 'Firmware and low power',
        description: 'Made every milliwatt count on the STM32 node',
        icon: '🔋',
        details: [
          'STM32 firmware in C for the LoRaWAN node',
          'Optimised sleep mode between transmissions: 30% lower consumption',
          'SX1302 packet forwarder adapted to store every received frame locally',
          'Duty cycle tuned against the power budget'
        ]
      },
      {
        title: 'Ground station and validation',
        description: 'Measured the link instead of trusting the datasheet',
        icon: '📡',
        details: [
          'Ground-station web app: React front end, Node.js/Express API, MySQL',
          'E-mail alerts on received data with Nodemailer',
          'Communication tests and RF validation on the bench',
          'Throughput and power benchmarked: +40% transmission performance'
        ]
      }
    ],
    challenges: [
      'Fitting a radio board into the tight volume and power budget of a 1U CubeSat',
      'Getting reliable long-range transmission out of a low-power LoRaWAN link',
      'Keeping a microcontroller node alive on very little energy',
      'Validating RF behaviour without relying on nominal component figures'
    ],
    solutions: [
      'Board drawn in KiCad directly to the CubeSat outline and stacking header',
      'RF path and antenna placement reworked until the link improved by 40%',
      'Optimised STM32 sleep mode between transmissions, saving 30% of the power',
      'Bench measurements of throughput and consumption at every revision'
    ],
    impact: [
      '+40% transmission performance on the LoRaWAN link',
      '30% lower power consumption with the optimised STM32 sleep mode',
      'Board designed, fabricated, brought up and RF-validated end to end',
      'Ground station that stores and displays every received frame'
    ],
    keyFeatures: [
      'Custom KiCad board in the 1U CubeSat form factor',
      'SX1302 LoRaWAN gateway module with GNSS',
      'STM32 low-power node firmware',
      'Packet forwarder that keeps a local copy of every frame',
      'Ground-station web app with e-mail alerts',
      'Bench-validated RF link and power budget'
    ],
    architecture:
      'A 1U CubeSat stack with a custom KiCad communication board carrying an SX1302 LoRaWAN gateway module and GNSS. An STM32 node sends over LoRaWAN; the gateway runs a modified SX1302 packet forwarder that also stores each frame locally, and a ground-station web app (React, Node.js/Express, MySQL) displays the data and sends e-mail alerts.',
    timeline: 'Feb – Jun 2024',
    teamSize: 'End-of-study internship (B.Sc.), Tech4IoT',
    role: 'Embedded systems engineer intern'
  },
  {
    id: '15',
    name: 'PCB Solder Defect Detection — Computer Vision on a Production Line',
    description:
      'An object-detection model that finds solder defects on PCB pads, black spots and contamination, and marks each one with a box and a confidence score, running on an inspection station next to an SMT assembly line.',
    longDescription:
      'Visual inspection of solder joints is slow and tiring when it is done by eye. This project trained an object-detection model to do the first pass: a camera above the board feeds images to the model, which marks each defect it finds on the solder pads with a bounding box, a class and a confidence score. The two defect classes were black spots on the solder ("tache noire") and contamination ("microbe"). The model ran on an inspection station set up beside an SMT assembly line, with the board under a camera stand and the detections shown live on screen. Most of the work was in the data: capturing real boards from the line, labelling small defects precisely and checking the model on boards it had never seen.',
    category: 'AI/ML',
    techStack: [
      { name: 'Python', color: 'text-yellow-400 bg-yellow-400/10' },
      { name: 'YOLOv8', color: 'text-purple-400 bg-purple-400/10' },
      { name: 'OpenCV', color: 'text-green-400 bg-green-400/10' },
      { name: 'Roboflow', color: 'text-pink-400 bg-pink-400/10' },
      { name: 'Google Colab', color: 'text-orange-400 bg-orange-400/10' }
    ],
    stats: { stars: 0, forks: 0, commits: 0 },
    images: [
      { src: '/images/projects/pcb-defect-detection/hero.webp', alt: 'Black spot defect detected on a solder pad with a confidence score', caption: 'A black-spot defect detected on a solder pad' },
      { src: '/images/projects/pcb-defect-detection/black-spot-detection.webp', alt: 'Second black spot detection on the same pad row', caption: 'Black spot found on the same connector row, confidence 0.44' },
      { src: '/images/projects/pcb-defect-detection/microbe-detection.webp', alt: 'Contamination defect detected on a solder pad', caption: 'Contamination ("microbe") detected between pads' },
      { src: '/images/projects/pcb-defect-detection/pad-row-detection.webp', alt: 'Detection on a row of fine-pitch pads', caption: 'Detection on a row of fine-pitch pads' },
      { src: '/images/projects/pcb-defect-detection/inspection-station.webp', alt: 'Laptop showing live detection next to the board under test', caption: 'Live detections on the laptop, board under test beside it' },
      { src: '/images/projects/pcb-defect-detection/station-overview.webp', alt: 'Inspection station with camera stand, monitor and laptop', caption: 'The inspection station: camera stand, monitor and laptop' },
      { src: '/images/projects/pcb-defect-detection/smt-line.webp', alt: 'SMT assembly line machines in the factory', caption: 'The SMT assembly line the station sat beside' }
    ],
    workflow: [
      {
        title: 'Data from the line',
        description: 'Real boards, real defects, real lighting',
        icon: '📷',
        details: [
          'Images of solder pads captured under the inspection camera',
          'Small defects labelled with tight bounding boxes',
          'Two classes: black spot ("tache noire") and contamination ("microbe")',
          'Augmentation for lighting, angle and focus changes'
        ]
      },
      {
        title: 'Training',
        description: 'An object detector, not just a classifier',
        icon: '🧠',
        details: [
          'YOLO-family detector trained from pre-trained weights',
          'Training and validation runs on a GPU in Colab',
          'Confusion matrix and per-class results reviewed after each run',
          'Confidence threshold chosen so real defects are not missed'
        ]
      },
      {
        title: 'Inspection station',
        description: 'Running next to the line instead of in a notebook',
        icon: '🏭',
        details: [
          'Camera stand above the board under test',
          'OpenCV capture feeding the model frame by frame',
          'Boxes, class and confidence drawn live on screen',
          'Tested on boards the model had never seen'
        ]
      }
    ],
    challenges: [
      'Defects that cover only a few pixels of a fine-pitch pad',
      'Reflective solder that changes appearance with every angle of light',
      'Few examples of each defect, since good boards are the norm',
      'Telling a real defect from dust or a reflection'
    ],
    solutions: [
      'Close-up captures and tight labels on the defect itself',
      'Augmentation for lighting and angle, plus a fixed camera stand',
      'Pre-trained weights instead of training from scratch',
      'Per-class review and a tuned confidence threshold'
    ],
    impact: [
      'Defects marked automatically with a box, class and confidence',
      'Working inspection station beside a real SMT line',
      'A first automated pass before the operator looks at a board'
    ],
    keyFeatures: [
      'Object detection of solder defects',
      'Two defect classes: black spot and contamination',
      'Live inference from a camera feed',
      'Bounding box and confidence on every detection',
      'Inspection station beside the production line'
    ],
    timeline: '2024',
    teamSize: 'Team project',
    role: 'Machine learning engineer'
  },
  {
    id: '3',
    name: 'Board-AI — PCB Component Detection',
    description:
      'A CNN trained on PCB component images to identify parts in real time, with an inference pipeline aimed at electronics inspection.',
    longDescription:
      'Board-AI applies computer vision to electronics inspection: given an image of a PCB, it detects and classifies components. The work covered dataset preparation and augmentation, CNN training and evaluation, and turning the trained model into a pipeline that can run on a live image feed rather than a notebook. It started as an academic machine-learning project and was kept as an exercise in the unglamorous parts of ML — data quality, labelling and evaluation.',
    category: 'AI/ML',
    techStack: [
      { name: 'Python', color: 'text-yellow-400 bg-yellow-400/10' },
      { name: 'OpenCV', color: 'text-green-400 bg-green-400/10' },
      { name: 'TensorFlow', color: 'text-orange-400 bg-orange-400/10' },
      { name: 'Jupyter', color: 'text-orange-300 bg-orange-300/10' }
    ],
    stats: { stars: 0, forks: 0, commits: 0 },
    githubUrl: 'https://github.com/iborntowin/Board-Ai-detection',
    images: [
      { src: '/images/projects/2/hero.jpg', alt: 'Board-AI detection interface', caption: 'Component detection on a PCB image' },
      { src: '/images/projects/2/training.jpg', alt: 'Training process', caption: 'CNN training run' },
      { src: '/images/projects/2/results.jpg', alt: 'Results', caption: 'Detection results' },
      { src: '/images/projects/2/architecture.jpg', alt: 'Pipeline architecture', caption: 'Inference pipeline' }
    ],
    workflow: [
      {
        title: 'Dataset preparation',
        description: 'The model is only as good as its labels',
        icon: '📊',
        details: [
          'Collected and cleaned PCB component images',
          'Data augmentation for lighting and rotation variation',
          'Annotation pipeline for component labelling',
          'Class balance checked before training'
        ]
      },
      {
        title: 'Model and training',
        description: 'CNN designed for component detection, with transfer learning',
        icon: '🧠',
        details: [
          'Custom CNN with transfer learning from a pre-trained backbone',
          'Cross-validation for evaluation',
          'Regularisation to limit overfitting on a small dataset',
          'Accuracy and per-class error reviewed, not just aggregate accuracy'
        ]
      },
      {
        title: 'Inference pipeline',
        description: 'Made the model usable outside the notebook',
        icon: '⚡',
        details: [
          'OpenCV preprocessing for live images',
          'Model export for faster inference',
          'Simple detection interface for testing',
          'Benchmarked inference time on real images'
        ]
      }
    ],
    challenges: [
      'Component variety and visual similarity between classes',
      'Limited labelled data for some component types',
      'Varying lighting and image quality in captures',
      'Getting inference fast enough to be interactive'
    ],
    solutions: [
      'Augmentation and transfer learning instead of training from scratch',
      'Per-class error analysis to find the weak categories',
      'Preprocessing and normalisation before inference',
      'Model export and benchmarking rather than assuming nominal speeds'
    ],
    impact: [
      'Working component detection pipeline from raw images',
      'Documented accuracy and per-class weaknesses',
      'Reproducible training notebook in the repository'
    ],
    keyFeatures: [
      'CNN-based component detection',
      'Transfer learning',
      'Augmented training set',
      'OpenCV preprocessing',
      'Interactive detection interface',
      'Reproducible notebook'
    ],
    timeline: '2024',
    teamSize: 'Academic project',
    role: 'Machine learning engineer'
  },
  {
    id: '14',
    name: 'NeuroVigil — EEG-Based Driver Fatigue Detection',
    description:
      'An EEG system that watches the brain activity of truck drivers in real time and raises an alert at signs of drowsiness, distraction or cognitive impairment, before fatigue causes an accident.',
    longDescription:
      'NeuroVigil is an EEG-based system designed to monitor the brain activity of truck drivers in real time, to keep them safe and prevent accidents caused by fatigue. By analysing EEG signals it looks for signs of drowsiness, distraction or cognitive impairment and alerts the driver, and the fleet manager, when intervention is needed. We built it as our end-of-year project (PFA) at the Faculté des Sciences de Bizerte: electrodes on the forehead pick up signals of a few microvolts, a battery-powered analogue front end on breadboards amplifies and filters them, and the conditioned signal is digitised and plotted live on a laptop, where it is analysed for the patterns of fatigue. The demo ran live on a volunteer wearing the electrodes.',
    category: 'Embedded',
    techStack: [
      { name: 'EEG', color: 'text-purple-400 bg-purple-400/10' },
      { name: 'Analogue electronics', color: 'text-amber-400 bg-amber-400/10' },
      { name: 'Op-amps & filters', color: 'text-orange-400 bg-orange-400/10' },
      { name: 'Signal processing', color: 'text-cyan-400 bg-cyan-400/10' }
    ],
    stats: { stars: 0, forks: 0, commits: 0 },
    images: [
      { src: '/images/projects/neurovigil/hero.webp', alt: 'Laptop plotting the live EEG signal during the demo', caption: 'The live EEG signal on the laptop during the demo' },
      { src: '/images/projects/neurovigil/live-demo.webp', alt: 'Volunteer wearing the electrodes while the signal is plotted', caption: 'Live demo: a volunteer wears the electrodes while the signal is plotted' },
      { src: '/images/projects/neurovigil/front-end-breadboard.webp', alt: 'Analogue front end built on breadboards', caption: 'The analogue front end on breadboards' },
      { src: '/images/projects/neurovigil/filter-stage.webp', alt: 'Amplifier and filter stage on a breadboard', caption: 'Amplification and filter stages' },
      { src: '/images/projects/neurovigil/full-circuit.webp', alt: 'Complete acquisition circuit with its battery supply', caption: 'The complete acquisition circuit, battery-powered' },
      { src: '/images/projects/neurovigil/full-circuit-2.webp', alt: 'Complete acquisition circuit from another angle', caption: 'The same circuit, wired for the demo' }
    ],
    videos: [
      { src: '/videos/neurovigil/live-demo.mp4', poster: '/videos/neurovigil/poster.webp', caption: 'Live demo: brain activity picked up and plotted in real time', width: 368, height: 640 }
    ],
    workflow: [
      {
        title: 'Signal acquisition',
        description: 'Picking up microvolt signals from the scalp',
        icon: '🧠',
        details: [
          'Electrodes held on the forehead with a headband',
          'Battery supply, which keeps the person isolated from the mains',
          'Short, tidy leads to limit the noise they pick up'
        ]
      },
      {
        title: 'Analogue front end',
        description: 'Amplify the brain signal, reject everything else',
        icon: '🔌',
        details: [
          'High-gain differential amplification of the electrode signal',
          'Band-pass filtering to the EEG band',
          'Rejection of mains hum and movement artefacts',
          'Built and debugged stage by stage on breadboards'
        ]
      },
      {
        title: 'Analysis and alerting',
        description: 'From a waveform to a warning',
        icon: '🚨',
        details: [
          'Signal digitised and plotted live on the laptop',
          'Signal analysed for the patterns of drowsiness and lost attention',
          'Alert raised for the driver and the fleet manager'
        ]
      }
    ],
    challenges: [
      'EEG signals are only a few microvolts, far below the surrounding noise',
      'Mains hum and muscle movement swamp the signal',
      'The electronics must be safe for the person wearing the electrodes',
      'Fatigue has to be read from a noisy, changing signal'
    ],
    solutions: [
      'High-gain differential amplification followed by filtering',
      'Band-pass and mains rejection stages in the front end',
      'Battery power, so nothing on the person connects to the mains',
      'Live plotting to see the effect of each stage while tuning'
    ],
    impact: [
      'Working EEG acquisition chain, shown live on a volunteer',
      'A proof of concept for fatigue alerts in road transport',
      'Hands-on work in biomedical analogue electronics and signal processing'
    ],
    keyFeatures: [
      'Real-time EEG monitoring',
      'Drowsiness, distraction and impairment detection',
      'Alerts for the driver and the fleet manager',
      'Battery-powered analogue front end',
      'Live signal display'
    ],
    timeline: '2023',
    teamSize: 'Team project (PFA, Faculté des Sciences de Bizerte)',
    role: 'Embedded and signal-acquisition developer'
  },
  {
    id: '1',
    name: 'NasmyTunes — Playlist Converter',
    description:
      'Convert Spotify playlists into MP3 files, with a command-line interface for batch work and a web UI for everything else.',
    longDescription:
      'NasmyTunes takes a Spotify playlist, resolves each track, fetches the audio and converts it to MP3 with FFmpeg. It ships two interfaces: a CLI for batch conversion on your own machine and a Flask web app with progress tracking so you can queue a playlist and watch it complete. Most of the engineering was in robustness — API rate limits, unreliable sources, partial failures — because a converter is only useful if it finishes.',
    category: 'Productivity',
    techStack: [
      { name: 'Python', color: 'text-yellow-400 bg-yellow-400/10' },
      { name: 'Spotify API', color: 'text-green-400 bg-green-400/10' },
      { name: 'FFmpeg', color: 'text-blue-400 bg-blue-400/10' },
      { name: 'Flask', color: 'text-slate-300 bg-slate-300/10' }
    ],
    stats: { stars: 2, forks: 0, commits: 0 },
    githubUrl: 'https://github.com/iborntowin/NasmyTunes',
    liveUrl: 'https://nasmytunes.onrender.com',
    featured: true,
    images: [
      { src: '/images/projects/6/Modern Web UI.png', alt: 'NasmyTunes interface', caption: 'Web UI with real-time conversion progress' },
      { src: '/images/projects/6/Playlist Analysis.png', alt: 'Playlist analysis', caption: 'Playlist analysis before conversion' },
      { src: '/images/projects/6/CLI Interface.png', alt: 'CLI interface', caption: 'Command-line interface for batch processing' }
    ],
    workflow: [
      {
        title: 'Playlist resolution',
        description: 'Spotify API integration and track matching',
        icon: '🔗',
        details: [
          'Spotify Web API for playlist and track metadata',
          'Track matching when metadata is incomplete',
          'Rate limiting with backoff',
          'Fallbacks for tracks that cannot be resolved'
        ]
      },
      {
        title: 'Conversion engine',
        description: 'Fetch, convert and package audio',
        icon: '⚙️',
        details: [
          'Audio retrieval with retry on failure',
          'FFmpeg conversion to 192 kbps MP3',
          'Per-track error isolation so one failure does not abort a playlist',
          'ZIP packaging of finished playlists'
        ]
      },
      {
        title: 'Two interfaces',
        description: 'CLI for batch work, web UI for everything else',
        icon: '💻',
        details: [
          'Interactive CLI menu with progress output',
          'Flask web app with live progress updates',
          'Cross-platform launcher scripts',
          'Graceful degradation on constrained hosts'
        ]
      }
    ],
    challenges: [
      'Third-party rate limits and bot detection breaking long runs',
      'Maintaining audio quality while converting at scale',
      'Partial failures in the middle of a 100-track playlist',
      'Cloud hosts with limited CPU for audio processing'
    ],
    solutions: [
      'Retries with backoff and multiple retrieval paths per track',
      'FFmpeg settings tuned for 192 kbps output',
      'Per-track error isolation with a summary at the end',
      'Progress reporting that survives slow conversion'
    ],
    impact: [
      'Batch playlist conversion with a usable progress model',
      'Deployed web version on Render',
      'Works on Windows, macOS and Linux'
    ],
    keyFeatures: [
      'Spotify playlist analysis',
      'MP3 conversion at 192 kbps',
      'Real-time progress tracking',
      'Batch processing',
      'Web UI and CLI',
      'ZIP download of finished playlists',
      'Per-track error isolation'
    ],
    timeline: '2024',
    teamSize: 'Solo project',
    role: 'Developer'
  }
]

export function getAllProjects(): DetailedProject[] {
  return projectsData.filter(project => isProjectPublic(project.id))
}

/** Every project, including the ones hidden from the public site. */
export function getAllProjectsIncludingHidden(): DetailedProject[] {
  return projectsData
}

/** Uses only public projects, so hidden ids behave like missing ones. */
export function getProjectById(id: string): DetailedProject | undefined {
  const project = projectsData.find(item => item.id === id)
  return project && isProjectPublic(project.id) ? project : undefined
}

/** Look up a project even when it is hidden from the public site. */
export function getProjectByIdIncludingHidden(id: string): DetailedProject | undefined {
  return projectsData.find(project => project.id === id)
}

export function getProjectsByCategory(category: string): DetailedProject[] {
  const projects = getAllProjects()
  if (category === 'All') return projects
  return projects.filter(project => project.category === category)
}

export function getFeaturedProjects(): DetailedProject[] {
  return getAllProjects().filter(project => project.featured)
}
