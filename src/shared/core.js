// MatiBondhu data core — shared by the Node server (server/index.mjs) and the
// browser-only fallback (src/services/backend.js). It holds the seed database
// and a tiny router: route(db, req) -> { status, body, mutated }.
// Plain ESM with no JSX so Node can import it directly.

import { alerts as mockAlerts, devices as mockDevices, pesticideTable } from '../data/mock.js'
import { defaultContent } from './content.js'

export const COLLECTIONS = ['farmers', 'leads', 'calls', 'alerts', 'devices', 'kb', 'downloads', 'pages']
export const LEAD_STAGES = ['new', 'contacted', 'qualified', 'pilot', 'closed']
const TELEMETRY_CAP = 288
const ACTIVITY_CAP = 200
const READING_KEYS = ['moisture', 'moisture2', 'soilTemp', 'airTemp', 'humidity', 'pressure', 'ph', 'ec', 'n', 'p', 'k', 'light', 'rainfall', 'waterLevel', 'battery']

export const uid = (prefix = '') => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
const deviceKey = () => Array.from({ length: 24 }, () => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('')
const daysAgo = (d, h = 10) => {
  const t = new Date()
  t.setDate(t.getDate() - d)
  t.setHours(h, Math.floor(Math.random() * 60), 0, 0)
  return t.toISOString()
}
const str = (v, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
export const PHONE_RE = /^(?:\+?880|0)?1[3-9]\d{8}$/
export const normPhone = (p) => {
  const d = String(p ?? '').replace(/\D/g, '')
  const m = d.match(/1[3-9]\d{8}$/)
  return m ? `0${m[0]}` : ''
}

/* --------------------------------- Seed --------------------------------- */
const FARMERS = [
  ['রহিম উদ্দিন', 'Rahim Uddin', '01712345678', 'Narsingdi', 'Chardighaldi', 'Aman rice, Tomato', 2, 'active', 3.5, ['pilot', 'node-owner']],
  ['আমেনা খাতুন', 'Amena Khatun', '01811223344', 'Narsingdi', 'Chardighaldi', 'Brinjal', 1, 'active', 1.2, ['women-farmer']],
  ['করিম মিয়া', 'Karim Mia', '01913556677', 'Sunamganj', 'Dharmapasha', 'Boro rice', 0, 'active', 6, ['haor', 'pilot']],
  ['জাহানারা বেগম', 'Jahanara Begum', '01715889900', 'Sunamganj', 'Tahirpur', 'Boro rice', 0, 'active', 2.5, ['haor', 'women-farmer']],
  ['আব্দুল হক', 'Abdul Haque', '01611002233', 'Sunamganj', 'Dharmapasha', 'Boro rice, Fish', 1, 'active', 4, ['haor']],
  ['মোস্তফা কামাল', 'Mostafa Kamal', '01556677889', 'Satkhira', 'Shyamnagar', 'Salt-tolerant rice', 2, 'onboarding', 3, ['coastal', 'salinity']],
  ['শিউলি রানী', 'Shiuli Rani', '01799887766', 'Satkhira', 'Kaliganj', 'Vegetables', 1, 'active', 0.8, ['coastal', 'women-farmer']],
  ['হাবিবুর রহমান', 'Habibur Rahman', '01822334455', 'Narsingdi', 'Shibpur', 'Potato, Mustard', 1, 'active', 2.2, []],
  ['নুরুল ইসলাম', 'Nurul Islam', '01933445566', 'Bogura', 'Shibganj', 'Maize', 0, 'inactive', 5, []],
  ['ফাতেমা আক্তার', 'Fatema Akter', '01644556677', 'Sunamganj', 'Jamalganj', 'Boro rice', 0, 'onboarding', 1.5, ['haor', 'women-farmer']],
  ['সাইফুল ইসলাম', 'Saiful Islam', '01755667788', 'Narsingdi', 'Raipura', 'Banana, Vegetables', 1, 'active', 2, []],
  ['বিলকিস বানু', 'Bilkis Banu', '01866778899', 'Satkhira', 'Shyamnagar', 'Shrimp-rice', 0, 'lead', 1, ['coastal']],
]

const LEADS = [
  ['Md. Tanvir Ahmed', '01711000111', 'officer', 'SAAO in Dharmapasha. Interested in onboarding 40 haor farmers for the boro season pilot.', 'qualified', 'contact-form', 3],
  ['Nasrin Sultana', '01822000222', 'partner', 'NGO field coordinator (coastal programme). Would like a demo of salinity advice for Shyamnagar.', 'contacted', 'contact-form', 5],
  ['Rafiqul Islam', '01933000333', 'farmer', 'আমি আমার জমিতে সেন্সর বসাতে চাই। খরচ কত?', 'new', 'contact-form', 1],
  ['Dr. S. Mahmud', '01544000444', 'researcher', 'BAU agronomy dept. Happy to review the boro rice knowledge base answers.', 'pilot', 'contact-form', 9],
  ['Union Digital Centre, Tahirpur', '01655000555', 'partner', 'UDC entrepreneur wants to host a shared community sensor node.', 'new', 'download-notify', 0],
  ['Shahida Parvin', '01766000666', 'farmer', 'Please notify me when the Android app is available.', 'new', 'download-notify', 2],
]

function seedCalls(farmers) {
  const scripts = ['diagnosis', 'irrigation', 'diagnosis', 'flood', 'diagnosis']
  const out = []
  for (let i = 0; i < 26; i++) {
    const f = farmers[i % farmers.length]
    const missed = i % 3 === 0
    out.push({
      id: uid('c'),
      type: missed ? 'missed' : i % 4 === 1 ? 'outgoing' : 'callback',
      phone: f.phone,
      farmerId: f.id,
      script: scripts[i % scripts.length],
      durationSec: missed ? 0 : 40 + ((i * 37) % 160),
      status: missed ? 'called-back' : 'completed',
      topic: ['Rice leaf yellowing', 'Irrigation timing', 'Planthopper check', 'Flood preparation', 'Spray-Safe dose check'][i % 5],
      createdAt: daysAgo(Math.floor(i / 2), 7 + (i % 12)),
    })
  }
  return out
}

export function createSeed() {
  const farmers = FARMERS.map(([bn, en, phone, district, union, crops, tier, status, land, tags], i) => ({
    id: `fm${i + 1}`,
    name: en,
    nameBn: bn,
    phone,
    district,
    union,
    crops,
    tier,
    status,
    landBigha: land,
    tags,
    consent: status !== 'lead',
    notes: i === 0 ? 'Demo farmer. Owns the Lite node MB-2026-001 on Field 1.' : '',
    createdAt: daysAgo(30 - i * 2),
    lastContact: daysAgo(i % 6),
  }))

  const devices = [
    ...mockDevices.map((d) => ({
      id: d.id,
      name: d.name.en,
      type: d.type,
      farmerId: 'fm1',
      field: d.field,
      key: deviceKey(),
      paired: true,
      online: d.online,
      battery: d.battery,
      firmware: '1.2.0',
      lastSeen: d.online ? daysAgo(0, new Date().getHours()) : daysAgo(1),
    })),
    ...[5, 6, 7, 8].map((n) => ({
      id: `MB-2026-00${n}`,
      name: 'Lite node (unpaired)',
      type: 'soil',
      farmerId: '',
      field: '',
      key: deviceKey(),
      paired: false,
      online: false,
      battery: 100,
      firmware: '1.2.0',
      lastSeen: null,
    })),
  ]

  const db = {
    meta: { version: 1, createdAt: new Date().toISOString() },
    content: structuredClone(defaultContent),
    farmers,
    leads: LEADS.map(([name, phone, role, message, stage, source, d]) => ({ id: uid('l'), name, phone, role, message, stage, source, notes: '', createdAt: daysAgo(d) })),
    calls: seedCalls(farmers),
    alerts: mockAlerts.map((a, i) => ({ ...a, union: i < 2 ? 'Chardighaldi' : 'All', sentAt: daysAgo(i, 10), reach: 0, read: undefined })),
    devices,
    kb: pesticideTable.map((r, i) => ({ id: `kb${i + 1}`, ...structuredClone(r), status: 'verified', reviewedAt: daysAgo(20) })),
    downloads: [
      { id: 'pwa', platform: 'web', title: 'MatiBondhu Web App (installable)', version: '1.0.0', url: '/app', size: '≈1 MB', notes: 'Installs from the browser on Android, Windows, macOS and ChromeOS. Works offline for saved screens.', enabled: true, count: 128 },
      { id: 'android', platform: 'android', title: 'MatiBondhu for Android (APK)', version: '0.9.0-beta', url: '', size: '', notes: 'Native Android build for low-end phones. Add the APK link here when it is ready.', enabled: true, count: 0 },
      { id: 'windows', platform: 'windows', title: 'MatiBondhu Desktop for Windows', version: '0.9.0-beta', url: '', size: '', notes: 'Officer/UDC desktop app. Until released, install the web app from Chrome or Edge.', enabled: true, count: 0 },
      { id: 'fw-esp32', platform: 'esp32', title: 'Field node firmware — ESP32 (Wi-Fi + USB)', version: '1.2.0', url: '/firmware/matibondhu_esp32.ino', size: '12 KB', notes: 'Arduino IDE sketch. Streams JSON over USB and posts to the cloud over Wi-Fi.', enabled: true, count: 41 },
      { id: 'fw-uno', platform: 'arduino', title: 'Field node firmware — Arduino UNO / Nano (USB)', version: '1.2.0', url: '/firmware/matibondhu_uno.ino', size: '7 KB', notes: 'USB-only node for bench tests and classrooms.', enabled: true, count: 17 },
      { id: 'wiring', platform: 'doc', title: 'Wiring & calibration guide', version: '1.2.0', url: '/firmware/WIRING.md', size: '6 KB', notes: 'Pin map, sensor list and calibration steps.', enabled: true, count: 23 },
    ],
    pages: [
      {
        id: 'pg1',
        slug: 'haor-pilot',
        title: { bn: 'সুনামগঞ্জ হাওর পাইলট', en: 'Sunamganj Haor Pilot' },
        inNav: false,
        published: true,
        updatedAt: daysAgo(4),
        blocks: [
          { id: 'b1', type: 'hero', title: { bn: 'একটি আগাম সতর্কবার্তা, একটি বাঁচানো ফসল', en: 'One early warning, one harvest saved' }, body: { bn: 'বোরো ধান, হাওরের আকস্মিক বন্যা — আমাদের প্রথম পাইলট গল্প।', en: 'Boro rice and haor flash floods — the story of our first pilot.' }, image: '/images/flood.jpg' },
          { id: 'b2', type: 'text', title: { bn: 'কেন হাওর', en: 'Why the haor' }, body: { bn: 'একটি ফসল, উচ্চ ঝুঁকি, আর এপ্রিল ২০১৭-এর আগাম বন্যার মতো সুপরিচিত ধরন। এখানে একটি আগাম সতর্কবার্তা সরাসরি একটি ফসল বাঁচাতে পারে।', en: 'A single crop, high stakes and a well-documented flash-flood pattern like April 2017. Here an early warning can directly save a harvest.' } },
          { id: 'b3', type: 'features', title: { bn: 'পাইলটে যা মাপব', en: 'What the pilot measures' }, items: [
            { title: { bn: '< ৫ মিনিট', en: '< 5 min' }, body: { bn: 'বিপদ সতর্কতা পৌঁছানো', en: 'Danger alert delivery' } },
            { title: { bn: '২০–৩০', en: '20–30' }, body: { bn: 'পাইলট কৃষক', en: 'pilot farmers' } },
            { title: { bn: 'আগাম কাটা', en: 'Early harvests' }, body: { bn: 'সতর্কতার পর নেওয়া পদক্ষেপ', en: 'actions taken after alerts' } },
          ] },
          { id: 'b4', type: 'cta', title: { bn: 'পাইলটে যোগ দিন', en: 'Join the pilot' }, body: { bn: 'কৃষক, SAAO বা ইউনিয়ন ডিজিটাল সেন্টার — আমাদের লিখুন।', en: 'Farmers, SAAOs or Union Digital Centres — write to us.' }, label: { bn: 'যোগাযোগ', en: 'Contact us' }, href: '/contact' },
        ],
      },
    ],
    telemetry: {},
    activity: [{ id: uid('a'), t: new Date().toISOString(), kind: 'system', text: 'Database created with demo data' }],
  }
  for (const al of db.alerts) al.reach = alertReach(db, al.union)
  return db
}

/* -------------------------------- Helpers -------------------------------- */
const ok = (body, mutated = false, status = 200) => ({ status, body, mutated })
const fail = (status, error) => ({ status, body: { error }, mutated: false })

function log(db, kind, text) {
  db.activity = [{ id: uid('a'), t: new Date().toISOString(), kind, text }, ...(db.activity ?? [])].slice(0, ACTIVITY_CAP)
}

function upsertFarmerByPhone(db, phone, patch = {}) {
  let f = db.farmers.find((x) => normPhone(x.phone) === phone)
  if (!f) {
    f = { id: uid('fm'), name: patch.name || 'Unknown caller', nameBn: '', phone, district: '', union: '', crops: '', tier: 0, status: 'lead', landBigha: 0, tags: ['from-call'], consent: false, notes: '', createdAt: new Date().toISOString() }
    db.farmers.unshift(f)
  }
  f.lastContact = new Date().toISOString()
  return f
}

const publicDevice = ({ key: _key, ...d }) => d // never leak device keys to the public API

const safeHref = (h) => (typeof h === 'string' && (/^\/(?!\/)/.test(h) || /^https?:\/\//i.test(h)) ? h : '')

/** Reach = farmers who would receive an alert for the given union ("All" = everyone with consent). */
export function alertReach(db, union) {
  return db.farmers.filter((f) => f.consent && f.status !== 'inactive' && (union === 'All' || f.union === union)).length
}

function publicSnapshot(db) {
  return {
    content: db.content,
    pages: db.pages.filter((p) => p.published).map((p) => ({ ...p, blocks: p.blocks.map((b) => ({ ...b, href: safeHref(b.href) })) })),
    downloads: db.downloads.filter((d) => d.enabled).map((d) => ({ ...d, url: safeHref(d.url) })),
    alerts: [...db.alerts].sort((a, b) => String(b.sentAt).localeCompare(String(a.sentAt))).slice(0, 30),
    kb: db.kb.filter((r) => r.status !== 'draft'),
  }
}

/* --------------------------------- Router -------------------------------- */
/**
 * req = { method, path, body, admin }
 * `admin` is decided by the caller (server checks a bearer token).
 */
export function route(db, { method, path, body = {}, admin = false }) {
  const seg = path.replace(/^\/api\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  const [a, b, c, d] = seg

  // ---------- public ----------
  if (method === 'GET' && a === 'public') return ok(publicSnapshot(db))

  if (method === 'POST' && a === 'leads') {
    const name = str(body.name, 100)
    const phone = normPhone(body.phone)
    const message = str(body.message, 2000)
    if (!name) return fail(400, 'name-required')
    if (!phone) return fail(400, 'invalid-phone')
    if (body.source !== 'download-notify' && message.length < 10) return fail(400, 'message-too-short')
    const role = ['farmer', 'officer', 'researcher', 'partner', 'other'].includes(body.role) ? body.role : 'other'
    const lead = { id: uid('l'), name, phone, role, message, stage: 'new', source: str(body.source, 40) || 'contact-form', notes: '', createdAt: new Date().toISOString() }
    db.leads.unshift(lead)
    log(db, 'lead', `New ${lead.source} lead: ${name}`)
    return ok({ ok: true, id: lead.id }, true, 201)
  }

  if (method === 'POST' && a === 'calls') {
    const type = ['missed', 'callback', 'outgoing', 'incoming'].includes(body.type) ? body.type : 'outgoing'
    const phone = normPhone(body.phone)
    if (type === 'missed' && !phone) return fail(400, 'invalid-phone')
    const farmer = phone ? upsertFarmerByPhone(db, phone) : null
    const call = {
      id: uid('c'),
      type,
      phone: phone || '',
      farmerId: farmer?.id ?? '',
      script: str(body.script, 30) || 'diagnosis',
      durationSec: Math.max(0, Math.min(3600, Number(body.durationSec) || 0)),
      status: type === 'missed' ? 'callback-queued' : 'completed',
      topic: str(body.topic, 120),
      createdAt: new Date().toISOString(),
    }
    db.calls.unshift(call)
    log(db, 'call', type === 'missed' ? `Missed call from ${phone}` : `AI call completed (${call.script}, ${call.durationSec}s)`)
    return ok({ ok: true, id: call.id, callbackInSeconds: 5 }, true, 201)
  }

  if (method === 'POST' && a === 'downloads' && c === 'hit') {
    const dl = db.downloads.find((x) => x.id === b)
    if (!dl) return fail(404, 'not-found')
    dl.count = (dl.count ?? 0) + 1
    return ok({ ok: true, count: dl.count }, true)
  }

  if (method === 'POST' && a === 'devices' && b === 'pair') {
    const id = str(body.id, 40).toUpperCase()
    const dev = db.devices.find((x) => x.id.toUpperCase() === id)
    if (!dev) return fail(404, 'device-not-registered')
    dev.paired = true
    dev.online = true
    dev.lastSeen = new Date().toISOString()
    log(db, 'device', `Device ${dev.id} paired from the farmer app`)
    return ok({ ok: true, device: publicDevice(dev) }, true)
  }

  if (method === 'POST' && a === 'ingest') {
    const id = str(body.id, 40).toUpperCase()
    const dev = db.devices.find((x) => x.id.toUpperCase() === id)
    if (!dev || !body.key || body.key !== dev.key) return fail(401, 'bad-device-credentials')
    const reading = { t: new Date().toISOString() }
    for (const k of READING_KEYS) if (Number.isFinite(Number(body[k])) && body[k] !== null && body[k] !== '') reading[k] = Number(body[k])
    db.telemetry[dev.id] = [...(db.telemetry[dev.id] ?? []), reading].slice(-TELEMETRY_CAP)
    if (!dev.online) log(db, 'device', `Device ${dev.id} came online`)
    Object.assign(dev, { online: true, lastSeen: reading.t, firmware: str(body.fw, 20) || dev.firmware })
    if (reading.battery !== undefined) dev.battery = reading.battery
    return ok({ ok: true, interval: 30 }, true)
  }

  if (method === 'GET' && a === 'telemetry' && b) {
    const dev = db.devices.find((x) => x.id.toUpperCase() === b.toUpperCase())
    if (!dev) return fail(404, 'not-found')
    return ok({ device: publicDevice(dev), readings: (db.telemetry[dev.id] ?? []).slice(-120) })
  }

  // ---------- admin ----------
  if (a !== 'admin') return fail(404, 'not-found')
  if (!admin) return fail(401, 'unauthorized')

  if (method === 'GET' && b === 'db') {
    const { telemetry, ...rest } = db
    const telemetryCounts = Object.fromEntries(Object.entries(telemetry).map(([k, v]) => [k, { count: v.length, last: v[v.length - 1] ?? null }]))
    return ok({ ...rest, telemetryCounts })
  }

  if (method === 'PUT' && b === 'content') {
    if (!body || typeof body !== 'object') return fail(400, 'bad-content')
    db.content = body
    log(db, 'content', 'Site content updated')
    return ok({ ok: true, content: db.content }, true)
  }

  if (method === 'POST' && b === 'broadcast') {
    const level = ['watch', 'warning', 'danger'].includes(body.level) ? body.level : 'watch'
    const union = str(body.union, 60) || 'All'
    const now = new Date()
    const alert = {
      id: uid('al'),
      type: str(body.type, 20) || 'flood',
      category: str(body.category, 20) || 'weather',
      level,
      union,
      title: { bn: str(body.title?.bn, 120), en: str(body.title?.en, 120) },
      body: { bn: str(body.body?.bn, 600), en: str(body.body?.en, 600) },
      action: { bn: str(body.action?.bn, 400), en: str(body.action?.en, 400) },
      source: { bn: str(body.source?.bn, 120), en: str(body.source?.en, 120) },
      sms: str(body.sms, 480),
      time: { bn: 'এইমাত্র', en: now.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) },
      sentAt: now.toISOString(),
      reach: alertReach(db, union),
      voiceEscalation: level === 'danger',
    }
    if (!alert.title.en && !alert.title.bn) return fail(400, 'title-required')
    db.alerts.unshift(alert)
    log(db, 'alert', `${level.toUpperCase()} alert sent to ${union} (${alert.reach} farmers)`)
    return ok({ ok: true, alert }, true, 201)
  }

  if (method === 'POST' && b === 'reset') {
    const fresh = createSeed()
    for (const k of Object.keys(db)) delete db[k]
    Object.assign(db, fresh)
    return ok({ ok: true }, true)
  }

  if (method === 'POST' && b === 'import') {
    const incoming = body?.db
    if (!incoming || !COLLECTIONS.every((k) => Array.isArray(incoming[k]))) return fail(400, 'invalid-backup')
    const fresh = createSeed()
    for (const k of Object.keys(db)) delete db[k]
    Object.assign(db, fresh, incoming, { telemetry: incoming.telemetry ?? {}, activity: incoming.activity ?? [] })
    delete db.telemetryCounts
    log(db, 'system', 'Database restored from backup')
    return ok({ ok: true }, true)
  }

  if (method === 'POST' && b === 'devices' && d === 'rotate-key') {
    const dev = db.devices.find((x) => x.id === c)
    if (!dev) return fail(404, 'not-found')
    dev.key = deviceKey()
    log(db, 'device', `Key rotated for ${dev.id}`)
    return ok({ ok: true, device: dev }, true)
  }

  if (b === 'c' && COLLECTIONS.includes(c)) {
    const list = db[c]
    if (method === 'GET' && !d) return ok(list)
    if (method === 'POST' && !d) {
      const item = { ...body, id: c === 'devices' ? str(body.id, 40).toUpperCase() || uid('MB-') : uid(c.slice(0, 2)), createdAt: new Date().toISOString() }
      if (c === 'devices') {
        if (list.some((x) => x.id === item.id)) return fail(409, 'duplicate-id')
        item.key = deviceKey()
        item.paired = Boolean(item.farmerId)
        item.online = false
      }
      if (c === 'pages') {
        item.slug = slugify(item.slug || item.title?.en || 'page')
        if (list.some((x) => x.slug === item.slug)) item.slug += `-${list.length + 1}`
        item.blocks = Array.isArray(item.blocks) ? item.blocks : []
        item.updatedAt = item.createdAt
      }
      list.unshift(item)
      log(db, c, `Created ${c.slice(0, -1)}: ${labelOf(item)}`)
      return ok(item, true, 201)
    }
    const idx = list.findIndex((x) => x.id === d)
    if (idx < 0) return fail(404, 'not-found')
    if (method === 'PUT') {
      const next = { ...list[idx], ...body, id: list[idx].id }
      if (c === 'devices') next.key = list[idx].key
      if (c === 'pages') {
        next.slug = slugify(next.slug)
        if (list.some((x, i) => i !== idx && x.slug === next.slug)) return fail(409, 'duplicate-slug')
        next.updatedAt = new Date().toISOString()
      }
      list[idx] = next
      return ok(next, true)
    }
    if (method === 'DELETE') {
      const [gone] = list.splice(idx, 1)
      if (c === 'devices') delete db.telemetry[gone.id]
      log(db, c, `Deleted ${c.slice(0, -1)}: ${labelOf(gone)}`)
      return ok({ ok: true }, true)
    }
  }

  return fail(404, 'not-found')
}

export const slugify = (s) =>
  String(s ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9ঀ-৿]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'page'

const labelOf = (x) => x.name ?? x.title?.en ?? x.title ?? x.problem?.en ?? x.id
