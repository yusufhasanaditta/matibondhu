// Transport for every data call. Uses the Node API (server/index.mjs) when it is
// reachable; otherwise runs the very same router in the browser against a
// localStorage copy of the database, so the site still works on static hosting.
import { createSeed, route } from '../shared/core.js'

const LS_DB = 'mb-db-v1'
const SS_TOKEN = 'mb-admin-token'
const LOCAL_ADMIN_PASSWORD = 'matibondhu2026'

let modePromise = null
export function getMode() {
  modePromise ??= fetch('/api/health', { cache: 'no-store' })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => (j?.ok ? 'server' : 'local'))
    .catch(() => 'local')
  return modePromise
}

/* ----------------------------- Local database ---------------------------- */
let localDb = null
function loadLocal() {
  if (localDb) return localDb
  try {
    localDb = JSON.parse(localStorage.getItem(LS_DB))
  } catch {
    localDb = null
  }
  if (!localDb?.farmers) {
    localDb = createSeed()
    saveLocal()
  }
  return localDb
}
function saveLocal() {
  try {
    localStorage.setItem(LS_DB, JSON.stringify(localDb))
  } catch {
    // Quota exceeded (large images?) — drop old telemetry and retry once.
    localDb.telemetry = {}
    try {
      localStorage.setItem(LS_DB, JSON.stringify(localDb))
    } catch {
      /* keep in memory only */
    }
  }
}

/* --------------------------------- Token --------------------------------- */
const getToken = () => {
  try {
    return sessionStorage.getItem(SS_TOKEN)
  } catch {
    return null
  }
}
const setToken = (t) => {
  try {
    if (t) sessionStorage.setItem(SS_TOKEN, t)
    else sessionStorage.removeItem(SS_TOKEN)
  } catch {
    /* ignore */
  }
}
export const hasToken = () => Boolean(getToken())

export class ApiError extends Error {
  constructor(code, status) {
    super(code)
    this.status = status
  }
}

/* -------------------------------- Request -------------------------------- */
export async function request(method, path, body) {
  const mode = await getMode()
  if (mode === 'server') {
    const token = getToken()
    const res = await fetch(path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
    const json = await res.json().catch(() => ({}))
    if (res.status === 401 && path.startsWith('/api/admin')) setToken(null)
    if (!res.ok) throw new ApiError(json.error ?? 'request-failed', res.status)
    return json
  }
  const db = loadLocal()
  const out = route(db, { method, path, body: body ?? {}, admin: getToken() === 'local' })
  if (out.mutated) saveLocal()
  if (out.status >= 400) throw new ApiError(out.body.error, out.status)
  return structuredClone(out.body)
}

export async function login(password) {
  const mode = await getMode()
  if (mode === 'server') {
    const res = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) })
    const json = await res.json().catch(() => ({}))
    if (!res.ok) throw new ApiError(json.error ?? 'login-failed', res.status)
    setToken(json.token)
    return
  }
  if (password !== LOCAL_ADMIN_PASSWORD) throw new ApiError('wrong-password', 401)
  setToken('local')
}

export async function logout() {
  if ((await getMode()) === 'server') await fetch('/api/logout', { method: 'POST', headers: { Authorization: `Bearer ${getToken()}` } }).catch(() => {})
  setToken(null)
}
