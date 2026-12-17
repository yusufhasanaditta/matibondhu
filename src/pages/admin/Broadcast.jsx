import { useMemo, useState } from 'react'
import { AlertTriangle, BellRing, Loader2, MessageSquareText, PhoneCall, Send, Users } from 'lucide-react'
import { useToast } from '../../context/AppContext'
import { smsSegments } from '../../services/api'
import { alertReach } from '../../shared/core'
import { Modal } from '../../components/ui'
import { Badge, BiInput, ConfirmDelete, PageHead, timeAgo, useAdminDb } from './kit'

const TEMPLATES = {
  flood: {
    category: 'weather',
    level: 'danger',
    title: { bn: 'বন্যা সতর্কবার্তা', en: 'Flood Alert' },
    body: { bn: 'আগামী ৪৮ ঘণ্টায় আকস্মিক বন্যার ঝুঁকি। নিম্নাঞ্চলে পানি জমতে পারে।', en: 'Flash-flood risk in the next 48 hours. Low-lying fields may waterlog.' },
    action: { bn: 'ধান ৮০% পাকলে আজই কেটে নিন; কাটা ধান উঁচু জায়গায় রাখুন।', en: 'If rice is 80% ripe, harvest today; store cut paddy on high ground.' },
    source: { bn: 'বন্যা পূর্বাভাস কেন্দ্র (FFWC)', en: 'FFWC' },
    sms: 'বন্যা সতর্কতা: ৪৮ ঘণ্টায় আকস্মিক বন্যার ঝুঁকি। ধান ৮০% পাকলে আজই কাটুন। ১=পেয়েছি ২=সাহায্য। উৎস: FFWC',
  },
  storm: {
    category: 'weather',
    level: 'warning',
    title: { bn: 'ঝড়ের সতর্কবার্তা', en: 'Storm Warning' },
    body: { bn: 'আজ রাতে ভারী বৃষ্টি ও ঝড়ের সম্ভাবনা।', en: 'Heavy rain and storm likely tonight.' },
    action: { bn: 'গবাদিপশু নিরাপদে রাখুন, বীজ ও সার উঁচুতে তুলুন।', en: 'Move livestock to safety; keep seed and fertiliser raised.' },
    source: { bn: 'বাংলাদেশ আবহাওয়া অধিদপ্তর (BMD)', en: 'BMD' },
    sms: 'ঝড় সতর্কতা: আজ রাতে ভারী বৃষ্টি ও ঝড়। গবাদিপশু নিরাপদে রাখুন, বীজ-সার উঁচুতে তুলুন। উৎস: BMD',
  },
  heat: {
    category: 'health',
    level: 'warning',
    title: { bn: 'তাপপ্রবাহ সতর্কতা', en: 'Heatwave Warning' },
    body: { bn: 'আগামী ৩ দিন তাপমাত্রা ৩৮°সে ছাড়াতে পারে।', en: 'Temperatures may exceed 38°C for the next 3 days.' },
    action: { bn: 'দুপুর ১২–৩টায় মাঠে কাজ এড়িয়ে চলুন; প্রচুর পানি পান করুন।', en: 'Avoid field work 12–3 PM; drink plenty of water.' },
    source: { bn: 'বাংলাদেশ আবহাওয়া অধিদপ্তর (BMD)', en: 'BMD' },
    sms: 'তাপ সতর্কতা: ৩ দিন ৩৮° এর বেশি গরম। দুপুর ১২-৩টা মাঠে কাজ নয়, বেশি পানি পান করুন। উৎস: BMD',
  },
  lightning: {
    category: 'weather',
    level: 'danger',
    title: { bn: 'বজ্রপাত সতর্কতা', en: 'Lightning Warning' },
    body: { bn: 'আগামী ১ ঘণ্টায় বজ্রপাতের ঝুঁকি।', en: 'Lightning risk in the next hour.' },
    action: { bn: 'খোলা মাঠ ছাড়ুন; পাকা ঘরে আশ্রয় নিন।', en: 'Leave open fields; shelter in a concrete building.' },
    source: { bn: 'BMD + মাঠ বজ্রপাত সেন্সর', en: 'BMD + field lightning sensor' },
    sms: 'বজ্রপাত সতর্কতা: ১ ঘণ্টা খোলা মাঠে থাকবেন না। পাকা ঘরে আশ্রয় নিন। উৎস: BMD',
  },
  pest: {
    category: 'crop',
    level: 'watch',
    title: { bn: 'পোকামাকড়ের আক্রমণ', en: 'Pest Outbreak' },
    body: { bn: 'আশেপাশের ধান ক্ষেতে বাদামি গাছফড়িং দেখা গেছে।', en: 'Brown planthopper reported in nearby paddy fields.' },
    action: { bn: 'গোছার গোড়া দেখুন; ১০টির বেশি হলে কল দিন। আগে অরাসায়নিক উপায়।', en: 'Check plant bases; call if more than 10 per hill. Non-chemical first.' },
    source: { bn: 'কৃষি সম্প্রসারণ অধিদপ্তর (DAE)', en: 'DAE' },
    sms: 'পোকা সতর্কতা: আশেপাশে বাদামি গাছফড়িং। গোছার গোড়া দেখুন, ১০টির বেশি হলে ১৬১২৩ বা মাটিবন্ধুতে কল দিন।',
  },
}
const LEVEL_TONE = { watch: 'sky', warning: 'amber', danger: 'red' }
const DAILY_CAP = 3

export default function Broadcast() {
  const { db, call, reload, refreshPublic, remove } = useAdminDb()
  const toast = useToast()
  const [type, setType] = useState('flood')
  const [form, setForm] = useState({ union: 'All', ...structuredClone(TEMPLATES.flood) })
  const [confirm, setConfirm] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const unions = useMemo(() => [...new Set(db.farmers.map((f) => f.union).filter(Boolean))].sort(), [db.farmers])
  const reach = alertReach(db, form.union)
  const seg = smsSegments(form.sms)
  const today = new Date().toISOString().slice(0, 10)
  const sentToday = db.alerts.filter((a) => a.sentAt?.slice(0, 10) === today && (a.union === form.union || a.union === 'All' || form.union === 'All')).length
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }))

  const applyTemplate = (key) => {
    setType(key)
    setForm((f) => ({ union: f.union, ...structuredClone(TEMPLATES[key]) }))
  }

  const check = () => {
    if (!form.title.bn && !form.title.en) return 'Add a title.'
    if (!form.sms.trim()) return 'Write the SMS text.'
    if (!form.source.bn && !form.source.en) return 'Name the official source — we relay, we never issue our own signals.'
    return ''
  }
  const openConfirm = () => {
    const e = check()
    setErr(e)
    if (!e) setConfirm(true)
  }
  const send = async () => {
    setBusy(true)
    try {
      const { alert } = await call('POST', '/api/admin/broadcast', { ...form, type })
      toast(`Alert sent to ${alert.reach} farmers in ${alert.union === 'All' ? 'all unions' : alert.union}.`)
      setConfirm(false)
      await reload()
      refreshPublic()
    } catch {
      /* toast shown */
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <PageHead title="Alert broadcast" sub="Relay official warnings to farmers by union, with a crop-stage action line. Danger alerts also trigger an automatic voice call." />

      <div className="grid xl:grid-cols-[1.4fr_1fr] gap-5">
        <section className="card p-5 space-y-5" aria-label="Compose alert">
          <div>
            <p className="label">Start from a template</p>
            <div className="flex flex-wrap gap-2">
              {Object.keys(TEMPLATES).map((k) => (
                <button key={k} onClick={() => applyTemplate(k)} className={`chip !py-1.5 !px-3 border capitalize transition ${type === k ? 'bg-brand-600 text-white border-brand-600' : 'border-line text-ink-2 hover:bg-subtle'}`}>{k}</button>
              ))}
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="bc-union" className="label">Union</label>
              <select id="bc-union" className="input" value={form.union} onChange={(e) => set('union')(e.target.value)}>
                <option value="All">All unions</option>
                {unions.map((u) => <option key={u}>{u}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="bc-level" className="label">Level</label>
              <select id="bc-level" className="input" value={form.level} onChange={(e) => set('level')(e.target.value)}>
                <option value="watch">Watch</option>
                <option value="warning">Warning</option>
                <option value="danger">Danger</option>
              </select>
            </div>
            <div>
              <label htmlFor="bc-cat" className="label">Category</label>
              <select id="bc-cat" className="input" value={form.category} onChange={(e) => set('category')(e.target.value)}>
                <option value="weather">Weather</option>
                <option value="crop">Crop</option>
                <option value="health">Health</option>
              </select>
            </div>
          </div>
          <BiInput id="bc-title" label="Title" value={form.title} onChange={set('title')} required />
          <BiInput id="bc-body" label="What is happening" value={form.body} onChange={set('body')} multiline rows={2} />
          <BiInput id="bc-action" label="Action line (what to do now)" value={form.action} onChange={set('action')} multiline rows={2} />
          <BiInput id="bc-source" label="Official source" value={form.source} onChange={set('source')} required />
          <div>
            <label htmlFor="bc-sms" className="label">SMS text (Bangla) <span className="text-red-500">*</span></label>
            <textarea id="bc-sms" rows={3} className="input py-2.5" lang="bn" value={form.sms} onChange={(e) => set('sms')(e.target.value)} />
            <p className={`text-xs mt-1 ${seg.parts > 3 ? 'text-red-600 font-semibold' : 'text-ink-3'}`}>
              {seg.len} characters · {seg.parts} SMS part{seg.parts > 1 ? 's' : ''} (Unicode: 70 single, 67 per part). Keep it within about 3 parts.
            </p>
          </div>
          {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <button onClick={openConfirm} className="btn-primary !min-h-[46px] !px-6"><Send className="w-4 h-4" /> Review & send</button>
            <span className="text-sm text-ink-2 flex items-center gap-1.5"><Users className="w-4 h-4" /> Reaches <strong className="text-ink num">{reach}</strong> farmers with consent</span>
          </div>
          {sentToday >= DAILY_CAP && (
            <p className="flex gap-2 text-sm rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-200 p-3">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" /> {sentToday} alerts already reached this area today. Alert fatigue costs trust — send only if it matters.
            </p>
          )}
        </section>

        <aside className="space-y-5">
          <section className="card p-5" aria-label="Phone preview">
            <h2 className="section-title mb-3"><MessageSquareText className="w-[18px] h-[18px] text-brand-600" /> What the farmer receives</h2>
            <div className="mx-auto max-w-[300px] rounded-[28px] border-[6px] border-slate-800 bg-slate-100 dark:bg-slate-900 p-3 min-h-[280px]">
              <p className="text-center text-[10px] text-slate-500 mb-2">MatiBondhu · SMS</p>
              <div className="rounded-2xl rounded-tl-sm bg-white dark:bg-slate-800 p-3 text-sm text-slate-800 dark:text-slate-100 shadow-sm" lang="bn">{form.sms || '…'}</div>
              {form.level === 'danger' && (
                <div className="mt-3 rounded-xl bg-red-600 text-white p-2.5 text-xs flex items-center gap-2"><PhoneCall className="w-4 h-4" /> + automatic voice call (Danger)</div>
              )}
              <p className="text-[11px] text-slate-500 mt-3">Reply 1 = received · 2 = need help</p>
            </div>
          </section>
          <section className="card p-5">
            <h2 className="section-title mb-3"><BellRing className="w-[18px] h-[18px] text-brand-600" /> Sent alerts</h2>
            <ul className="divide-y divide-line max-h-[420px] overflow-y-auto scrollbar-thin -mx-1">
              {db.alerts.map((a) => (
                <li key={a.id} className="flex items-center gap-3 py-2.5 px-1">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{a.title?.en || a.title?.bn}</p>
                    <p className="text-xs text-ink-3">{a.union === 'All' ? 'All unions' : a.union} · {a.reach ?? 0} farmers · {timeAgo(a.sentAt)}</p>
                  </div>
                  <Badge tone={LEVEL_TONE[a.level]}>{a.level}</Badge>
                  <ConfirmDelete small what="alert" onConfirm={() => remove('alerts', a.id)} />
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      <Modal open={confirm} onClose={() => setConfirm(false)} title="Send this alert?" size="sm">
        <p className="text-sm text-ink-2">
          <Badge tone={LEVEL_TONE[form.level]}>{form.level}</Badge> “{form.title.en || form.title.bn}” goes to <strong className="text-ink">{reach}</strong> farmers in {form.union === 'All' ? 'all unions' : form.union}.
          {form.level === 'danger' && ' They will also get an automatic voice call.'}
        </p>
        <div className="flex justify-end gap-2 mt-5">
          <button className="btn-ghost" onClick={() => setConfirm(false)}>Cancel</button>
          <button className={form.level === 'danger' ? 'btn-danger' : 'btn-primary'} onClick={send} disabled={busy}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} Send now</button>
        </div>
      </Modal>
    </div>
  )
}
