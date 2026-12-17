// API layer for the farmer app and public site. Calls that create records
// (missed calls, contact leads, device pairing, call logs) go through
// services/backend.js — the Node API when running, browser storage otherwise.
// Read-only farm data still comes from the mock contract in data/mock.js.
import * as db from '../data/mock'
import { request } from './backend'

const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms))
const clone = (x) => structuredClone(x)

export const api = {
  async getUser() {
    await delay(150)
    return clone(db.user)
  },
  async getFarms() {
    await delay()
    return { farms: clone(db.farms), fields: clone(db.fields) }
  },
  async getAlerts() {
    await delay()
    return clone(db.alerts)
  },
  async getDevices() {
    await delay()
    return clone(db.devices)
  },
  async getReports(range = '30') {
    await delay(450)
    return clone(db.reportsByRange[range])
  },
  async sendMissedCall(phone) {
    await delay(400)
    const res = await request('POST', '/api/calls', { type: 'missed', phone })
    return { ok: true, callbackInSeconds: res.callbackInSeconds ?? 5, phone }
  },
  /** Log a finished AI call to the CRM call log (fire-and-forget). */
  logCall(payload) {
    return request('POST', '/api/calls', payload).catch(() => null)
  },
  async pairDevice(deviceId) {
    await delay(900)
    if (!/^MB-\d{4}-\d{3}$/i.test(deviceId)) throw new Error('invalid-id')
    const res = await request('POST', '/api/devices/pair', { id: deviceId })
    return { ...res.device, online: true }
  },
  hitDownload(id) {
    return request('POST', `/api/downloads/${encodeURIComponent(id)}/hit`).catch(() => null)
  },
  async saveSettings(payload) {
    await delay(700)
    return { ok: true, payload }
  },
  async requestOtp(phone) {
    await delay(700)
    return { ok: true, phone }
  },
  async verifyOtp(code) {
    await delay(700)
    if (code.length !== 4) throw new Error('bad-otp')
    return { ok: true, token: 'demo-token' }
  },
  async submitContact(form) {
    await delay(300)
    return request('POST', '/api/leads', form)
  },
}

/** Download helper for reports (real CSV generated client-side). */
export function downloadCsv(filename, rows) {
  const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

/** Bangla Unicode SMS: 70 chars single, 67 per part when concatenated. */
export function smsSegments(text) {
  const len = [...text].length
  if (len <= 70) return { len, parts: 1 }
  return { len, parts: Math.ceil(len / 67) }
}
