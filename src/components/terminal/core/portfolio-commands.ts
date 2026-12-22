/**
 * The commands that tell the real story: who Nassim is, what is live, what was built.
 *
 * They are layered over the older demo commands in command-registry.ts and replace any
 * command with the same name, so `about`, `skills`, `cat resume` and friends only say
 * things the rest of the portfolio can back up.
 *
 * Output markup, read by the terminal renderer:
 *   {c:ok}text{/}   colour a run of text (fg, dim, accent, accent2, ok, warn, err, info,
 *                   red, yellow, green, cyan, blue, magenta, white)
 *   {pre}           at the very start of a line: keep spacing, never wrap (art, tables)
 */
import type { Command, CommandContext, CommandResult } from './command-registry'
import { getAllProjects } from '../../../lib/projects-data'

const CV_URL = '/cv/Nassim-Maaoui-CV.pdf'
const EMAIL = 'nassimmaaoui@outlook.com'
const SNAPSHOT = '22 Dec 2026'

export const TERMINAL_THEMES = ['aurora', 'matrix', 'amber', 'dracula'] as const
export type TerminalThemeName = (typeof TERMINAL_THEMES)[number]

const c = (color: string, text: string) => `{c:${color}}${text}{/}`
const ok = (output: string[], type: CommandResult['type'] = 'info', data?: CommandResult['data']): CommandResult => ({
  success: true,
  output,
  type,
  data
})

const cols = (ctx: CommandContext) => Number(ctx.variables?.cols) || 100

const shortName = (name: string) => name.split(' — ')[0].split(' - ')[0].trim()

function sessionAge(ctx: CommandContext): string {
  const start = Number(ctx.variables?.sessionStart) || Date.now()
  const s = Math.max(0, Math.floor((Date.now() - start) / 1000))
  const m = Math.floor(s / 60)
  return m > 0 ? `${m} min ${s % 60} s` : `${s} s`
}

/* ─────────────────────────── neofetch ─────────────────────────── */

const LOGO = [
  '██      ██  ██      ██',
  '████    ██  ████  ████',
  '██  ██  ██  ██  ██  ██',
  '██    ████  ██      ██',
  '██      ██  ██      ██',
  '',
  ' cloud · infra · sre',
]

function neofetch(ctx: CommandContext): string[] {
  const projects = getAllProjects()
  const label = (k: string) => c('accent', k.padEnd(9))
  const info = [
    `${c('accent', 'nassim')}${c('dim', '@')}${c('accent2', 'cloud-console')}`,
    c('dim', '─'.repeat(34)),
    `${label('Role')}Cloud & Infrastructure Engineer`,
    `${label('School')}ESPRIT · Cloud & Network Architecture · 2027`,
    `${label('Base')}Tunis, Tunisia · remote or EU/EEA`,
    `${label('Open to')}${c('ok', '6-month internship · Dec 2026 – May 2027')}`,
    `${label('Stack')}Kubernetes · OpenStack · Ansible · Terraform`,
    `${label('')}Prometheus · Grafana · Python · Linux`,
    `${label('Live')}victoryschoolvs.com ${c('ok', '● 0 min down since 18 Dec')}`,
    `${label('Projects')}${projects.length} case studies · type ${c('ok', 'projects')}`,
    `${label('Session')}${sessionAge(ctx)} in this terminal`,
    '',
    `${c('red', '███')}${c('yellow', '███')}${c('green', '███')}${c('cyan', '███')}${c('blue', '███')}${c('magenta', '███')}${c('white', '███')}`,
  ]

  // The logo sits above the facts: block art needs a tight line height the facts should not get.
  const narrow = cols(ctx) < 74
  return [
    '',
    ...LOGO.slice(0, 5).map((l) => `{art}${c('accent', l)}`),
    `{pre}${c('dim', LOGO[6])}`,
    '',
    ...info.map((l) => (narrow ? l : `{pre}${l}`)),
    '',
  ]
}

/* ──────────────────────── Victory School status ──────────────────────── */

const WEEK: Array<[string, number, string]> = [
  ['Wed 16', 94.68, 'supervised 25,000-user overload test'],
  ['Thu 17', 99.76, 'build-out day, 30+ releases'],
  ['Fri 18', 99.93, 'no minute down'],
  ['Sat 19', 99.93, 'no minute down'],
  ['Sun 20', 99.95, 'no minute down'],
  ['Mon 21', 99.76, 'no minute down · probe-side DNS/TLS, fixed'],
  ['Tue 22', 99.98, 'no minute down'],
]

function bar(pct: number, width = 22): string {
  // Scale 90–100 % onto the bar so the differences that matter are visible.
  const filled = Math.max(1, Math.round(((pct - 90) / 10) * width))
  const color = pct >= 99.9 ? 'ok' : pct >= 99 ? 'warn' : 'err'
  return c(color, '█'.repeat(filled)) + c('dim', '░'.repeat(width - filled))
}

function status(ctx?: CommandContext): string[] {
  const narrow = ctx ? cols(ctx) < 74 : false
  const row = (k: string, v: string) => (narrow ? `${c('accent', k)}  ${v}` : `{pre}  ${c('accent', k.padEnd(10))}${v}`)
  return [
    '',
    `${c('accent2', '⎈ victory-school')} ${c('dim', '· production · k3s, one node ·')} ${c('dim', `snapshot ${SNAPSHOT}`)}`,
    `{pre}${c('dim', '─'.repeat(narrow ? 30 : 64))}`,
    row('SITE', `${c('ok', '● up')}      0 minutes down since 18 Dec, the end of the build-out`),
    row('CHECKS', `${c('ok', '99.98%')}    of public HTTPS checks answered, last 24 h`),
    row('LATENCY', `p95 ${c('ok', '244 ms')} · median well under a second`),
    row('ERRORS', `${c('ok', '0')} × 5xx    of 18.7k requests, last 24 h`),
    row('PODS', `web 2/2 ${c('dim', '(autoscales 2 → 8)')} · mysql 1/1 · monitoring up`),
    row('BACKUPS', 'binlogs 5 min · files 15 min · database nightly · encrypted'),
    row('RELEASE', `git push → webhook → build → rollout → smoke check → ${c('ok', 'auto-rollback')}`),
    '',
    `{pre}  ${c('accent', 'LAST 7 DAYS')}  ${c('dim', 'share of checks answered')}`,
    ...WEEK.map(([d, p, note]) =>
      `{pre}  ${c('dim', d)}  ${bar(p, narrow ? 12 : 22)} ${c(p >= 99.9 ? 'ok' : p >= 99 ? 'warn' : 'err', `${p.toFixed(2)}%`.padStart(7))}${narrow ? '' : `  ${c('dim', note)}`}`),
    ...(narrow ? ['', c('dim', 'Wed 16: the supervised 25,000-user overload test. Thu 17: build-out day, 30+ releases. Mon 21: slow probe-side DNS/TLS checks, fixed.')] : []),
    '',
    `  Every red minute on record was supervised work. Full story: ${c('ok', 'view 12')}`,
    `  Live site: ${c('accent2', 'https://victoryschoolvs.com')}`,
    '',
  ]
}

/* ─────────────────────────── kubectl ─────────────────────────── */

const PODS: Array<[string, string, string, string]> = [
  ['victory', 'web-7c9f6d8b5-2xk4p', '1/1', '2d'],
  ['victory', 'web-7c9f6d8b5-q8m7z', '1/1', '2d'],
  ['victory', 'mysql-0', '1/1', '7d'],
  ['monitoring', 'prometheus-0', '1/1', '6d'],
  ['monitoring', 'alertmanager-0', '1/1', '6d'],
  ['monitoring', 'grafana-6b7d9c4f8-m2vx9', '1/1', '5d'],
  ['monitoring', 'node-exporter-r7k2d', '1/1', '6d'],
  ['monitoring', 'kube-state-metrics-5f8d7-hx4qn', '1/1', '6d'],
  ['monitoring', 'blackbox-exporter-7d6c9-zt5lw', '1/1', '6d'],
]

function kubectl(args: string[], base?: Command, ctx?: CommandContext): CommandResult | Promise<CommandResult> {
  const [verb, resource] = args
  const all = args.includes('-A') || args.includes('--all-namespaces')
  const nsIdx = args.findIndex((a) => a === '-n' || a === '--namespace')
  const ns = nsIdx >= 0 ? args[nsIdx + 1] : 'victory'
  const note = c('dim', `# a snapshot of the Victory School cluster, ${SNAPSHOT}; pod hashes are illustrative`)

  if (verb === 'get' && (resource === 'pods' || resource === 'po' || resource === 'pod')) {
    const rows = PODS.filter(([n]) => all || n === ns)
    if (rows.length === 0) return ok([`No resources found in ${ns} namespace.`], 'warning')
    const head = `{pre}${all ? 'NAMESPACE    ' : ''}${'NAME'.padEnd(38)}READY   STATUS    RESTARTS   AGE`
    return ok([
      '',
      head,
      ...rows.map(([n, name, ready, age]) =>
        `{pre}${all ? c('dim', n.padEnd(13)) : ''}${name.padEnd(38)}${ready.padEnd(8)}${c('ok', 'Running'.padEnd(10))}${'0'.padEnd(11)}${age}`),
      '',
      note,
      '',
    ])
  }
  if (verb === 'get' && (resource === 'nodes' || resource === 'node' || resource === 'no')) {
    return ok(['', '{pre}NAME              STATUS   ROLES                  AGE   VERSION',
      `{pre}victory-node-1    ${c('ok', 'Ready')}    control-plane,master   8d    v1.37.3+k3s1`, '',
      c('dim', '# one Contabo VPS · 8 vCPU · 23 GiB · Ubuntu 24.04. One node: no high-availability claim.'), ''])
  }
  if (verb === 'get' && (resource === 'hpa' || resource === 'horizontalpodautoscalers')) {
    return ok(['', '{pre}NAME   REFERENCE        TARGETS                        MINPODS   MAXPODS   REPLICAS',
      `{pre}web    Deployment/web   cpu: ${c('ok', '2%')}/70%, memory: ${c('ok', '12%')}/80%   2         8         2`, '',
      c('dim', '# under a 25,000-user flood on 16 Dec it hit its ceiling (4 then, 8 since)'), ''])
  }
  if (verb === 'get' && (resource === 'ns' || resource === 'namespaces')) {
    return ok(['', '{pre}NAME          STATUS   AGE', `{pre}victory       ${c('ok', 'Active')}   8d`,
      `{pre}monitoring    ${c('ok', 'Active')}   6d`, `{pre}cert-manager  ${c('ok', 'Active')}   8d`, `{pre}kube-system   ${c('ok', 'Active')}   8d`, ''])
  }
  if (!verb || verb === 'help' || verb === '--help') {
    return ok(['', 'kubectl, pointed at the Victory School cluster. Try:',
      `  ${c('ok', 'kubectl get pods')}        ${c('dim', 'the school namespace')}`,
      `  ${c('ok', 'kubectl get pods -A')}     ${c('dim', 'everything, monitoring included')}`,
      `  ${c('ok', 'kubectl get nodes')}       ${c('dim', 'the one node')}`,
      `  ${c('ok', 'kubectl get hpa')}         ${c('dim', 'the autoscaler')}`, ''])
  }
  return base && ctx ? base.handler(args, ctx) : ok([`error: the server doesn't have a resource type "${resource ?? verb}"`], 'error')
}

/* ─────────────────────────── files ─────────────────────────── */

const FILES = ['README.md', 'resume.txt', 'contact.txt', 'cv.pdf', 'projects/', 'victory-school/']

function resume(): string[] {
  const h = (t: string) => c('accent', t)
  return [
    '',
    `${c('accent2', 'NASSIM MAAOUI')} ${c('dim', '· Cloud & Infrastructure Engineer · Tunis')}`,
    c('dim', `${EMAIL} · github.com/iborntowin · linkedin.com/in/maaoui-nassim`),
    '',
    h('NOW'),
    '  Final-year Computer Engineering student at ESPRIT (Cloud & Network Architecture), graduating 2027.',
    `  ${c('ok', 'Open to a 6-month end-of-studies internship, Dec 2026 – May 2027')}, remote or EU/EEA.`,
    '',
    h('EXPERIENCE'),
    `  ${c('fg', 'Dec 2026 – now')}   Cloud & DevOps Engineer · Victory School (client project)`,
    '                   School platform on k3s: git-push releases with auto-rollback, Prometheus,',
    '                   Grafana, encrypted backups. 0 minutes down since the build-out ended.',
    `  ${c('fg', 'Jun – Aug 2026')}   Cloud & Telecom Infrastructure Intern · Huawei Technologies`,
    '                   Internal platform the network operations team uses across 23 radio sites.',
    `  ${c('fg', '2024 – 2025')}      Cloud Intern · Felcloud`,
    `  ${c('fg', 'Feb – Jun 2024')}   Embedded Systems Engineer Intern · Tech4IoT`,
    `  ${c('fg', 'Jul – Aug 2023')}   Software Development Intern · Eleonetech`,
    '',
    h('EDUCATION'),
    '  2024 – 2027   Engineering degree, Computer Engineering · ESPRIT (ArcTIC)',
    '  2021 – 2024   B.Sc. Computer Systems Engineering · Faculté des Sciences de Bizerte, Très Bien',
    '',
    `  The full one-page PDF: ${c('ok', 'cv')}`,
    '',
  ]
}

function readFile(name: string, ctx: CommandContext, base?: Command): CommandResult | Promise<CommandResult> {
  const f = name.replace(/^~\//, '').replace(/^\.\//, '').toLowerCase()
  if (['resume', 'resume.txt', 'cv', 'cv.txt'].includes(f)) return ok(resume())
  if (f === 'cv.pdf') return ok(['cv.pdf is a PDF. Opening the download instead…'], 'info', { action: 'download', url: CV_URL })
  if (f === 'contact.txt' || f === 'contact') {
    return ok(['', `${c('accent', 'email')}     ${EMAIL}`, `${c('accent', 'github')}    https://github.com/iborntowin`,
      `${c('accent', 'linkedin')}  https://www.linkedin.com/in/maaoui-nassim`, '', `Or type ${c('ok', 'contact')} for a form, or ${c('ok', 'sudo hire-me')}.`, ''])
  }
  if (f === 'readme.md' || f === 'readme') {
    return ok(['', c('accent2', '# cloud-console'), '',
      'A terminal for the portfolio of Nassim Maaoui. Everything here is real work;',
      'the cluster views are snapshots of the Victory School platform.', '',
      `- ${c('ok', 'neofetch')} for the short version, ${c('ok', 'resume')} for the long one`,
      `- ${c('ok', 'status')} for the platform that is live right now`,
      `- ${c('ok', 'theme amber')} if you miss CRTs`, ''])
  }
  if (f === 'victory-school' || f === 'victory-school/' || f === 'victory.yaml') return ok(status(ctx))
  return base ? base.handler([name], ctx) : ok([`cat: ${name}: No such file or directory`], 'error')
}

/* ─────────────────────────── skills ─────────────────────────── */

const SKILL_ORDER = ['Kubernetes', 'k3s', 'OpenStack', 'Ansible', 'Terraform', 'Prometheus', 'Grafana', 'Docker', 'Podman',
  'Python', 'Bash', 'Linux', 'MySQL', 'PostgreSQL', 'Flask', 'Spring Boot', 'React', 'TypeScript', 'Rust']

function skills(ctx: CommandContext): string[] {
  const projects = getAllProjects()
  const used = new Map<string, string[]>()
  for (const p of projects) {
    for (const t of p.techStack) {
      const key = SKILL_ORDER.find((s) => t.name.toLowerCase().startsWith(s.toLowerCase()))
      if (!key) continue
      const list = used.get(key) ?? []
      const n = shortName(p.name)
      if (!list.includes(n)) list.push(n)
      used.set(key, list)
    }
  }
  const narrow = cols(ctx) < 74
  const rows = SKILL_ORDER.filter((s) => used.has(s)).map((s) => {
    const list = used.get(s)!
    const dots = c('ok', '■'.repeat(list.length)) + c('dim', '·'.repeat(Math.max(0, 4 - list.length)))
    return narrow
      ? `{pre}${c('accent', s.padEnd(12))}${dots}  ${c('dim', list.join(', '))}`
      : `{pre}  ${c('accent', s.padEnd(13))}${dots}  ${c('dim', list.join(' · '))}`
  })
  return [
    '',
    `${c('accent2', 'SKILLS, WITH RECEIPTS')} ${c('dim', '· no percentages: each tool links to the projects that used it')}`,
    '',
    ...rows,
    '',
    `Open any of them with ${c('ok', 'projects')} then ${c('ok', 'view <id>')}.`,
    '',
  ]
}

/* ─────────────────────────── help ─────────────────────────── */

function help(): string[] {
  const g = (t: string) => c('accent', t)
  const r = (cmd: string, desc: string) => `{pre}  ${c('ok', cmd.padEnd(22))}${c('dim', desc)}`
  return [
    '',
    `${c('accent2', 'cloud-console')} ${c('dim', '· every command below works · Tab completes · → accepts a suggestion · ↑↓ history · Ctrl+L clears')}`,
    '',
    g('START HERE'),
    r('neofetch', 'who I am, at a glance'),
    r('status', 'Victory School in production, right now'),
    r('projects', 'every case study, then: view <id>'),
    r('skills', 'tools, each with the projects that used it'),
    r('resume', 'the CV as text · cv downloads the PDF'),
    r('contact', 'a form, right here · or: sudo hire-me'),
    '',
    g('THE CLUSTER'),
    r('kubectl get pods -A', 'the Victory School workloads'),
    r('kubectl get hpa', 'the autoscaler, 2 → 8 pods'),
    r('uptime', 'this session, and the platform'),
    '',
    g('SHELL'),
    r('ls · cd · pwd · cat', 'walk the home directory'),
    r('history · echo · date', 'the usual'),
    r('theme <name>', `${TERMINAL_THEMES.join(' · ')}`),
    r('clear · exit', 'clean up, or back to the portfolio'),
    '',
    g('FOR FUN'),
    `{pre}  ${c('dim', 'matrix · fortune · cowsay <text> · coffee · sl · sudo become-legend · and a few you have to find')}`,
    '',
  ]
}

/* ─────────────────────────── the commands ─────────────────────────── */

export function createPortfolioCommands(base: Record<string, Command>): Record<string, Command> {
  const cmd = (name: string, category: Command['category'], description: string, handler: Command['handler'], aliases?: string[], usage?: string): Command =>
    ({ name, category, description, handler, aliases, usage: usage ?? name })

  return {
    help: cmd('help', 'system', 'Show the commands', () => ok(help()), ['h', '?', 'man']),

    neofetch: cmd('neofetch', 'system', 'Who I am, at a glance', (_a, ctx) => ok(neofetch(ctx)), ['fastfetch', 'screenfetch']),

    status: cmd('status', 'cloud', 'Victory School in production', (_a, ctx) => ok(status(ctx)), ['victory', 'prod', 'grafana', 'k9s']),

    monitor: cmd('monitor', 'cloud', 'Victory School in production', (_a, ctx) => ok(status(ctx)), ['htop', 'top']),

    uptime: cmd('uptime', 'system', 'This session and the platform', (_a, ctx) => {
      const now = new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      return ok([
        `{pre} ${now} up ${sessionAge(ctx)} (this terminal), 1 user`,
        `{pre} victoryschoolvs.com: ${c('ok', '0 minutes down')} since 18 Dec 2026 · 99.98% of checks, last 24 h ${c('dim', `(snapshot ${SNAPSHOT})`)}`,
      ], 'info')
    }),

    kubectl: cmd('kubectl', 'devops', 'Look at the Victory School cluster', (args, ctx) => kubectl(args, base.kubectl, ctx), ['k'], 'kubectl get pods|nodes|hpa|ns [-A]'),

    skills: cmd('skills', 'navigation', 'Tools, with the projects that used them', (_a, ctx) => ok(skills(ctx)), ['abilities', 'tech']),

    about: cmd('about', 'navigation', 'A short bio', () => ok([
      '',
      `${c('accent2', 'Nassim Maaoui')} ${c('dim', '· Cloud & Infrastructure Engineer · Tunis, Tunisia')}`,
      '',
      '  Final-year Computer Engineering student at ESPRIT, specialising in cloud and network',
      '  architecture. I built a private cloud from bare metal (OpenStack, Kubernetes with',
      '  Kubespray and Calico, Ansible, Prometheus), shipped an internal platform at Huawei',
      '  Technologies used across 23 radio sites, and run a school platform on k3s that has',
      '  not had a minute down since its build-out ended.',
      '',
      `  ${c('accent', 'Also')}  B.Sc. with distinction (Très Bien) · led a 20-member robotics club`,
      `  ${c('accent', 'Next')}  ${c('ok', 'a 6-month internship from Dec 2026')} · remote or EU/EEA`,
      '',
      `  ${c('ok', 'resume')} for the details · ${c('ok', 'contact')} to say hello`,
      '',
    ]), ['info', 'bio']),

    whoami: cmd('whoami', 'system', 'Current user', (_a, ctx) => ok([
      `${ctx.user}`,
      c('dim', 'Nassim Maaoui · Cloud & Infrastructure Engineer · open to a 6-month internship from Dec 2026'),
    ])),

    resume: cmd('resume', 'navigation', 'The CV as text', () => ok(resume()), ['cv.txt']),

    cv: cmd('cv', 'navigation', 'Download the CV (PDF)', () => ok([
      `${c('ok', '↓')} Downloading Nassim-Maaoui-CV.pdf …`,
      c('dim', '  one page · PDF · if nothing happens: /cv/Nassim-Maaoui-CV.pdf'),
    ], 'success', { action: 'download', url: CV_URL }), ['download-cv', 'pdf']),

    'sudo hire-me': cmd('sudo hire-me', 'fun', 'You know you want to', () => ok([
      `[sudo] password for recruiter: ${c('dim', '••••••••')}`,
      `${c('ok', '✔')} Authenticated. Checking availability…`,
      `${c('ok', '✔')} 6-month internship · Dec 2026 – May 2027 · remote or EU/EEA`,
      `${c('ok', '✔')} Opening a mail to ${EMAIL}`,
    ], 'success', { action: 'navigate', url: `mailto:${EMAIL}?subject=Internship%20opportunity` }), ['hire-me', 'hire']),

    cat: cmd('cat', 'system', 'Print a file', (args, ctx) => {
      if (!args[0]) return ok(['usage: cat <file>   try: cat README.md'], 'warning')
      return readFile(args[0], ctx, base.cat)
    }, ['less', 'more', 'bat']),

    ls: cmd('ls', 'system', 'List the directory', (args, ctx) => {
      const target = (args.find((a) => !a.startsWith('-')) ?? '').replace(/\/$/, '')
      const here = ctx.currentPath
      if (target === 'projects' || (!target && here.endsWith('/projects'))) {
        return ok(['', ...getAllProjects().map((p) => `{pre}${c('accent2', `${p.id.padStart(2)}`)}  ${shortName(p.name).padEnd(34)}${c('dim', p.category)}`), '',
          `${c('dim', 'open one with')} ${c('ok', 'view <id>')}`, ''])
      }
      if (target === 'victory-school' || (!target && here.endsWith('/victory-school'))) {
        return ok([`{pre}${c('accent2', 'k8s/')}  ${c('accent2', 'monitoring/')}  ${c('accent2', 'runbooks/')}  status  ${c('dim', '← try: cat victory-school')}`])
      }
      const entries = FILES.map((f) => (f.endsWith('/') ? c('accent2', f) : f.endsWith('.pdf') ? c('warn', f) : f))
      return ok([`{pre}${entries.join('   ')}`])
    }, ['dir', 'll', 'la']),

    cd: cmd('cd', 'system', 'Change directory', (args, ctx) => {
      const t = (args[0] ?? '~').replace(/\/$/, '')
      const home = '/home/nassim'
      let next = ctx.currentPath
      if (t === '~' || t === '' || t === home) next = home
      else if (t === '..') next = ctx.currentPath === home ? home : home
      else if (['projects', 'victory-school', '~/projects', '~/victory-school'].includes(t)) next = `${home}/${t.replace('~/', '')}`
      else return ok([`cd: no such file or directory: ${t}`], 'error')
      return ok([], 'system', { action: 'cd', path: next })
    }),

    pwd: cmd('pwd', 'system', 'Print the directory', (_a, ctx) => ok([ctx.currentPath])),

    history: cmd('history', 'system', 'Commands you ran', (_a, ctx) => ok(
      ctx.history.length ? ctx.history.map((h, i) => `{pre}${c('dim', String(i + 1).padStart(4))}  ${h}`) : [c('dim', 'nothing yet')])),

    echo: cmd('echo', 'system', 'Print text', (args) => ok([args.join(' ')], 'info')),

    date: cmd('date', 'system', 'Print the date', () => ok([new Date().toString()])),

    theme: cmd('theme', 'system', 'Change the colours', (args) => {
      const t = args[0]?.toLowerCase()
      if (t && (TERMINAL_THEMES as readonly string[]).includes(t)) {
        return ok([`${c('ok', '✔')} theme set to ${c('accent', t)}`], 'success', { action: 'theme', theme: t })
      }
      return ok(['', 'themes:', ...TERMINAL_THEMES.map((n) => `  ${c('ok', `theme ${n}`)}`), ''], t ? 'warning' : 'info')
    }, ['colors', 'colours'], 'theme <name>'),

    secret: cmd('secret', 'fun', 'A few true things', () => ok([
      '',
      c('accent2', 'Things you might not have noticed'),
      `  ${c('ok', '•')} The command you type turns ${c('ok', 'green')} when it exists and ${c('err', 'red')} when it does not.`,
      `  ${c('ok', '•')} Grey text after your cursor is a suggestion: press → or Tab to take it.`,
      `  ${c('ok', '•')} The red light in the title bar takes you home; the yellow one clears.`,
      `  ${c('ok', '•')} Every number in ${c('ok', 'status')} comes from the Victory School Prometheus.`,
      `  ${c('ok', '•')} There are older commands hiding in here. ${c('dim', 'Try a movie quote.')}`,
      '',
    ]), ['secrets']),
  }
}

/** Commands a visitor most likely means, ranked first in completion. */
export const COMMAND_PRIORITY = ['help', 'neofetch', 'status', 'projects', 'skills', 'resume', 'cv', 'contact', 'view', 'open',
  'about', 'kubectl', 'theme', 'whoami', 'uptime', 'ls', 'cd', 'cat', 'clear', 'exit', 'history', 'matrix']

/** Short descriptions for the completion menu. */
export function describeCommand(registry: Record<string, Command>, name: string): string {
  const direct = registry[name]
  if (direct) return direct.description
  const viaAlias = Object.values(registry).find((x) => x.aliases?.includes(name))
  return viaAlias?.description ?? ''
}

/**
 * Completions for the argument after a command: project ids after view/open,
 * themes after theme, files after cat, resources after kubectl get.
 * Returns full command lines, each with a short description.
 */
export function completeArgs(input: string): Array<{ value: string; hint: string }> {
  const m = input.match(/^(\S+)\s+(.*)$/)
  if (!m) return []
  const [, cmd, rest] = m
  const lower = rest.toLowerCase()
  const pick = (items: Array<[string, string]>, prefix = `${cmd} `) =>
    items.filter(([v]) => v.toLowerCase().startsWith(lower) && v.toLowerCase() !== lower).map(([v, hint]) => ({ value: prefix + v, hint }))

  if (cmd === 'view' || cmd === 'open' || cmd === 'details' || cmd === 'show') {
    return pick(getAllProjects().map((p) => [p.id, shortName(p.name)]))
  }
  if (cmd === 'theme') return pick(TERMINAL_THEMES.map((t) => [t, 'colour theme']))
  if (cmd === 'cat' || cmd === 'less' || cmd === 'bat') {
    return pick([['README.md', 'start here'], ['resume.txt', 'the CV as text'], ['contact.txt', 'how to reach me'], ['cv.pdf', 'download'], ['victory-school', 'live status']])
  }
  if (cmd === 'cd') return pick([['projects', 'directory'], ['victory-school', 'directory'], ['~', 'home']])
  if (cmd === 'skills') return []
  if (cmd === 'kubectl' || cmd === 'k') {
    if (/^get\s/.test(lower)) {
      const sub = lower.slice(4)
      return ['pods', 'pods -A', 'nodes', 'hpa', 'ns']
        .filter((r) => r.startsWith(sub) && r !== sub)
        .map((r) => ({ value: `${cmd} get ${r}`, hint: 'victory cluster' }))
    }
    return pick([['get pods', 'victory namespace'], ['get pods -A', 'all namespaces'], ['get nodes', 'the node'], ['get hpa', 'autoscaler']])
  }
  return []
}
