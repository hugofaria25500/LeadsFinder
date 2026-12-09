#!/usr/bin/env node
// Visual check in one command: starts the real backend on a throw-away database, fills it with sample
// leads, opens the built UI in headless Edge/Chrome and saves one PNG per page. Nothing touches your real data.
//
//   node tools/screenshot.js <outDir> [route ...]
//   node tools/screenshot.js shots / /categorias/clinicas-1 "/categorias/clinicas-1?lead=nova"
//
// Needs (build them first): backend/target/backend-*.jar   (cd backend && ./mvnw package -DskipTests)
//                           frontend/dist                 (cd frontend && npm run build)
// Needs Java (JAVA_HOME or `java` on PATH) and Edge or Chrome (or set BROWSER_PATH). No npm packages.
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawn, spawnSync } = require('node:child_process')

const root = path.join(__dirname, '..')
const PORT = 18771 // not the dev ports, so it never clashes with a running dev.bat
const TOKEN = 'shot-token-' + Math.random().toString(36).slice(2, 12).padEnd(10, '0')
const [outDir = path.join(os.tmpdir(), 'leadsfinder-shots'), ...routeArgs] = process.argv.slice(2)
const routes = routeArgs.length ? routeArgs : ['/', '/categorias/clinicas-1']

/** First existing file among the candidates. */
const firstExisting = (list) => list.filter(Boolean).find((p) => fs.existsSync(p))

function findBrowser() {
  const pf = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles, process.env.LOCALAPPDATA]
  const candidates = [process.env.BROWSER_PATH]
  for (const base of pf) {
    if (!base) continue
    candidates.push(path.join(base, 'Microsoft', 'Edge', 'Application', 'msedge.exe'))
    candidates.push(path.join(base, 'Google', 'Chrome', 'Application', 'chrome.exe'))
  }
  return firstExisting(candidates)
}

function findJar() {
  const dir = path.join(root, 'backend', 'target')
  const jar = fs.existsSync(dir) && fs.readdirSync(dir).find((f) => /^backend-.*\.jar$/.test(f) && !f.includes('original'))
  return jar ? path.join(dir, jar) : null
}

const api = (p, body, method = body ? 'POST' : 'GET') =>
  fetch(`http://127.0.0.1:${PORT}${p}`, {
    method,
    headers: { 'X-Api-Token': TOKEN, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })

/** Sample data: one category with leads in every state worth looking at (overdue, rated, unrated, no website...). */
async function seed() {
  const category = await (await api('/api/categories', { name: 'Clínicas', color: 'teal' })).json()
  const restaurants = await (await api('/api/categories', { name: 'Restaurantes', color: 'amber' })).json()
  // One lead per potential value 0-10, to check the whole colour scale at once.
  for (let potential = 0; potential <= 10; potential++) {
    await api('/api/companies', { categoryId: restaurants.id, name: `Restaurante ${potential}`, phone: '912000000', leadDate: '2026-12-01', status: 'NEW', potential })
  }
  const leads = [
    ['Clínica Sol', 'Maria Costa', '912345678', 'maria@clinicasol.pt', 'https://www.clinicasol.pt', 'Porto', 8, '2026-11-20', 'CONTACT_ATTEMPT', '2026-11-25', 'Site desatualizado'],
    ['Dental Lua', 'João Pires', '961222333', 'geral@dentallua.pt', null, 'Braga', 5, '2026-11-28', 'NEW', null, null],
    ['Oral Care Porto', null, '220111222', null, 'https://oralcare.pt', 'Porto', 9, '2026-12-01', 'NEGOTIATION', '2026-12-10', 'Quer marcações online'],
    ['Sorriso Perfeito', 'Ana Dias', null, 'ana@sorriso.pt', 'https://sorriso.pt', null, 2, '2026-10-05', 'FOLLOW_UP', '2026-12-01', null],
    ['Clínica do Parque', 'Rui Alves', '939888777', null, null, 'Lisboa', null, '2026-12-02', 'DECISION_MAKER', '2026-12-05', null],
    ['Vita Clínica', 'Sara Melo', '918000111', 'sara@vita.pt', 'https://vita.pt', 'Faro', 7, '2026-09-12', 'WON', null, null],
  ]
  for (const [name, contactName, phone, email, website, location, potential, leadDate, status, nextFollowUp, notes] of leads) {
    await api('/api/companies', { categoryId: category.id, name, contactName, phone, email, website, location, potential, leadDate, status, nextFollowUp, notes })
  }
  // Won leads with a sale value (and one without), for the sales page.
  await api('/api/companies', { categoryId: category.id, name: 'Clínica Aurora', contactName: 'Paula Reis', phone: '910000111', leadDate: '2026-11-10', status: 'WON', potential: 9, saleValue: 2400 })
  await api('/api/companies', { categoryId: category.id, name: 'Dentista Norte', contactName: 'Hugo Dias', phone: '910000222', leadDate: '2026-10-05', status: 'WON', potential: 6, saleValue: 1250.5 })
  // Costs: one running subscription, one yearly domain tied to a won lead, one one-off.
  await api('/api/expenses', { name: 'Hospedagem', amount: 19.9, startDate: '2026-09-01', recurrence: 'MONTHLY' })
  await api('/api/expenses', { name: 'Domínio clinicaaurora.pt', amount: 14.5, startDate: '2026-11-12', recurrence: 'YEARLY', companyId: 18 })
  await api('/api/expenses', { name: 'Tema premium', amount: 59, startDate: '2026-12-02', recurrence: 'ONCE' })
  // Domains: one about to expire, one already expired, one far away (dates relative to today).
  const inDays = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10)
  const ago = (n, years = 1) => inDays(-n - 365 * years)
  await api('/api/domains', { name: 'clinicaaurora.pt', companyId: 18, registrar: 'Dominios.pt', registeredOn: ago(-12), expiresOn: inDays(12), annualCost: 14.5 })
  await api('/api/domains', { name: 'sorrisoperfeito.pt', registeredOn: ago(5), expiresOn: inDays(-5), annualCost: 12 })
  await api('/api/domains', { name: 'dentistanorte.com', companyId: 19, registrar: 'GoDaddy', registeredOn: inDays(-165), expiresOn: inDays(200), annualCost: 18.99 })
  // A few inspirations (no pictures: the gallery shows a globe placeholder).
  // Projects: one in progress, one late, one not started.
  const steps = ['Briefing', 'Design', 'Desenvolvimento', 'Revisão com o cliente', 'Publicação']
  const project = async (body, done) => {
    const p = await (await api('/api/projects', { ...body, steps })).json()
    for (const task of p.tasks.slice(0, done)) await api(`/api/projects/${p.id}/tasks/${task.id}`, { done: true }, 'PATCH')
  }
  await project({ name: 'Site Clínica Aurora', companyId: 18, deadline: inDays(20), notes: 'Quer marcações online.' }, 2)
  await project({ name: 'Loja Dentista Norte', companyId: 19, deadline: inDays(-3) }, 4)
  await project({ name: 'Menu do Restaurante 7', companyId: 8 }, 0)

  await api('/api/inspirations', { categoryId: category.id, title: 'Padaria com hero grande', url: 'https://example.com', notes: 'Gosto do topo com foto a ecrã inteiro.' })
  await api('/api/inspirations', { categoryId: category.id, title: 'Clínica moderna', url: 'https://example.org' })
}

async function waitForBackend() {
  for (let i = 0; i < 60; i++) {
    try { if ((await api('/api/categories')).ok) return } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 500))
  }
  throw new Error('The backend did not start in 30 s. Check the log in the temp folder.')
}

async function main() {
  const jar = findJar(), dist = path.join(root, 'frontend', 'dist'), browser = findBrowser()
  if (!jar) throw new Error('No backend jar: run `cd backend && ./mvnw package -DskipTests` first.')
  if (!fs.existsSync(path.join(dist, 'index.html'))) throw new Error('No frontend build: run `cd frontend && npm run build` first.')
  if (!browser) throw new Error('No Edge/Chrome found. Set BROWSER_PATH to the browser executable.')

  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'leadsfinder-shot-'))
  fs.mkdirSync(outDir, { recursive: true })
  // Serve a COPY of the UI plus a tiny page that stores the token and jumps to the wanted route
  // (the real app removes the token from the address on start, so a route cannot be passed with it).
  const ui = path.join(work, 'ui')
  fs.cpSync(dist, ui, { recursive: true })
  fs.writeFileSync(path.join(ui, 'go.html'),
    `<script>sessionStorage.setItem('leadsfinder.token','${TOKEN}');location.replace('./#'+new URLSearchParams(location.search).get('to'))</script>`)

  const java = process.env.JAVA_HOME ? path.join(process.env.JAVA_HOME, 'bin', 'java') : 'java'
  const server = spawn(java, ['--enable-native-access=ALL-UNNAMED', '-jar', jar], {
    stdio: ['ignore', fs.openSync(path.join(work, 'backend.log'), 'w'), 'inherit'],
    env: { ...process.env, LEADS_PORT: String(PORT), LEADS_API_TOKEN: TOKEN, LEADS_DB_PATH: path.join(work, 'shot.db'), LEADS_STATIC_DIR: ui },
  })
  const stop = () => { server.kill(); if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(server.pid), '/t', '/f']) }
  process.on('exit', stop)

  try {
    await waitForBackend()
    await seed()
    routes.forEach((route, i) => {
      const file = path.resolve(outDir, `${String(i + 1).padStart(2, '0')}-${route.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'home'}.png`)
      spawnSync(browser, [
        '--headless', '--disable-gpu', '--hide-scrollbars', '--window-size=1500,900', '--virtual-time-budget=6000',
        `--screenshot=${file}`, `http://127.0.0.1:${PORT}/go.html?to=${encodeURIComponent(route)}`,
      ], { stdio: 'ignore' })
      console.log(fs.existsSync(file) ? file : `FAILED: ${route}`)
    })
  } finally {
    stop()
    fs.rmSync(work, { recursive: true, force: true })
  }
}

main().catch((e) => { console.error(e.message); process.exit(1) })
