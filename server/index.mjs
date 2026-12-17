// MatiBondhu API + static server. Zero dependencies (Node 18+).
//   npm run server            -> API on http://localhost:8787 (Vite dev proxies /api here)
//   npm start                 -> build, then serve dist/ + API on one port
// Env: PORT, ADMIN_PASSWORD, DATA_FILE
import { createServer } from 'node:http'
import { createReadStream, existsSync, mkdirSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, normalize, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { randomBytes, timingSafeEqual } from 'node:crypto'
import { createSeed, route } from '../src/shared/core.js'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')
const DATA_FILE = resolve(process.env.DATA_FILE ?? join(ROOT, 'server', 'data', 'db.json'))
const PORT = Number(process.env.PORT ?? 8787)
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? 'matibondhu2026'
const MAX_BODY = 6 * 1024 * 1024
const TOKEN_TTL = 12 * 60 * 60 * 1000

/* ------------------------------ Persistence ------------------------------ */
function loadDb() {
  try {
    return JSON.parse(readFileSync(DATA_FILE, 'utf8'))
  } catch {
    const db = createSeed()
    saveNow(db)
    return db
  }
}
function saveNow(db) {
  mkdirSync(dirname(DATA_FILE), { recursive: true })
  const tmp = `${DATA_FILE}.tmp`
  writeFileSync(tmp, JSON.stringify(db))
  renameSync(tmp, DATA_FILE)
}
const db = loadDb()
let saveTimer = null
const scheduleSave = () => {
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => saveNow(db), 250)
}

/* --------------------------------- Auth ---------------------------------- */
const tokens = new Map() // token -> expiry
const failures = new Map() // ip -> [timestamps]

function checkPassword(given) {
  const a = Buffer.from(String(given ?? ''))
  const b = Buffer.from(ADMIN_PASSWORD)
  return a.length === b.length && timingSafeEqual(a, b)
}
function isAdmin(req) {
  const m = /^Bearer (\w+)$/.exec(req.headers.authorization ?? '')
  const exp = m && tokens.get(m[1])
  if (!exp) return false
  if (exp < Date.now()) {
    tokens.delete(m[1])
    return false
  }
  return true
}
function rateLimited(ip) {
  const now = Date.now()
  const recent = (failures.get(ip) ?? []).filter((t) => now - t < 60_000)
  failures.set(ip, recent)
  return recent.length >= 5
}

const publicHits = new Map() // ip -> [timestamps]
function publicLimited(ip) {
  const now = Date.now()
  const recent = (publicHits.get(ip) ?? []).filter((t) => now - t < 60_000)
  recent.push(now)
  publicHits.set(ip, recent)
  if (publicHits.size > 5000) publicHits.clear() // keep memory bounded
  return recent.length > 20
}

/* --------------------------------- HTTP ---------------------------------- */
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json', '.ino': 'text/plain; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
}

function send(res, status, body, headers = {}) {
  const data = typeof body === 'string' ? body : JSON.stringify(body)
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers })
  res.end(data)
}

function readBody(req) {
  return new Promise((ok, bad) => {
    let size = 0
    const chunks = []
    req.on('data', (c) => {
      size += c.length
      if (size > MAX_BODY) {
        bad(Object.assign(new Error('too-large'), { status: 413 }))
        req.destroy()
      } else chunks.push(c)
    })
    req.on('end', () => {
      if (!chunks.length) return ok({})
      try {
        ok(JSON.parse(Buffer.concat(chunks).toString('utf8')))
      } catch {
        bad(Object.assign(new Error('bad-json'), { status: 400 }))
      }
    })
    req.on('error', bad)
  })
}

function serveStatic(req, res, pathname) {
  if (!existsSync(DIST)) return send(res, 404, { error: 'no-build', hint: 'Run `npm run build` or use `npm run dev` for the frontend.' })
  let file = normalize(join(DIST, decodeURIComponent(pathname)))
  if (!file.startsWith(DIST + sep) && file !== DIST) return send(res, 403, { error: 'forbidden' })
  if (!existsSync(file) || statSync(file).isDirectory()) file = join(DIST, 'index.html') // SPA fallback
  const ext = extname(file)
  const immutable = file.includes(`${sep}assets${sep}`)
  res.writeHead(200, {
    'Content-Type': MIME[ext] ?? 'application/octet-stream',
    'Cache-Control': immutable ? 'public, max-age=31536000, immutable' : ext === '.html' || file.endsWith('sw.js') ? 'no-cache' : 'public, max-age=3600',
    'X-Content-Type-Options': 'nosniff',
  })
  createReadStream(file).pipe(res)
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost')
  const path = url.pathname

  if (!path.startsWith('/api/')) return serveStatic(req, res, path)

  // Field nodes post from anywhere; allow cross-origin for ingest/telemetry only.
  const cors = path === '/api/ingest' || path.startsWith('/api/telemetry/') ? { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Content-Type' } : {}
  if (req.method === 'OPTIONS') return send(res, 204, '', { ...cors, 'Access-Control-Allow-Methods': 'GET,POST' })

  try {
    if (path === '/api/health') return send(res, 200, { ok: true, mode: 'server', time: new Date().toISOString() })

    const body = req.method === 'GET' || req.method === 'DELETE' ? {} : await readBody(req)

    if (path === '/api/login' && req.method === 'POST') {
      const ip = req.socket.remoteAddress ?? '?'
      if (rateLimited(ip)) return send(res, 429, { error: 'too-many-attempts' })
      if (!checkPassword(body.password)) {
        failures.get(ip).push(Date.now())
        return send(res, 401, { error: 'wrong-password' })
      }
      const token = randomBytes(24).toString('hex')
      tokens.set(token, Date.now() + TOKEN_TTL)
      return send(res, 200, { token, expiresIn: TOKEN_TTL })
    }
    if (path === '/api/logout' && req.method === 'POST') {
      const m = /^Bearer (\w+)$/.exec(req.headers.authorization ?? '')
      if (m) tokens.delete(m[1])
      return send(res, 200, { ok: true })
    }

    // Public write endpoints (contact form, missed calls, download counters): basic anti-spam limit.
    const admin = isAdmin(req)
    const publicWrite = ['/api/leads', '/api/calls', '/api/devices/pair'].includes(path) || /^\/api\/downloads\/[^/]+\/hit$/.test(path)
    if (req.method === 'POST' && !admin && publicWrite) {
      if (publicLimited(req.socket.remoteAddress ?? '?')) return send(res, 429, { error: 'slow-down' })
    }

    const out = route(db, { method: req.method, path, body, admin })
    if (out.mutated) scheduleSave()
    send(res, out.status, out.body, cors)
  } catch (e) {
    send(res, e.status ?? 500, { error: e.status ? e.message : 'server-error' }, cors)
    if (!e.status) console.error(e)
  }
})

server.listen(PORT, () => {
  console.log(`MatiBondhu server  →  http://localhost:${PORT}`)
  console.log(`Data file          →  ${DATA_FILE}`)
  if (!process.env.ADMIN_PASSWORD) console.warn('⚠  ADMIN_PASSWORD not set — using the default "matibondhu2026". Set it before deploying.')
})

process.on('SIGINT', () => {
  saveNow(db)
  process.exit(0)
})
