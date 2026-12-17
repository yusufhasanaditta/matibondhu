import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, ArrowUp, ExternalLink, Loader2, Plus, RotateCcw, Save, Trash2 } from 'lucide-react'
import { useToast } from '../../context/AppContext'
import { defaultContent, mergeContent } from '../../shared/content'
import { Tabs, Toggle } from '../../components/ui'
import { BiInput, PageHead, useAdminDb } from './kit'

/** Reorderable list editor. renderItem(item, setItem, index) */
export function ListEditor({ items, onChange, renderItem, blank, addLabel = 'Add item', itemLabel = (i) => `Item ${i + 1}` }) {
  const move = (i, d) => {
    const next = [...items]
    ;[next[i], next[i + d]] = [next[i + d], next[i]]
    onChange(next)
  }
  return (
    <div className="space-y-3">
      {items.map((it, i) => (
        <div key={i} className="rounded-2xl border border-line p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-bold uppercase tracking-wide text-ink-3">{itemLabel(i, it)}</span>
            <div className="flex gap-1">
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="w-9 h-9 grid place-items-center rounded-lg hover:bg-subtle disabled:opacity-30" aria-label="Move up"><ArrowUp className="w-4 h-4" /></button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === items.length - 1} className="w-9 h-9 grid place-items-center rounded-lg hover:bg-subtle disabled:opacity-30" aria-label="Move down"><ArrowDown className="w-4 h-4" /></button>
              <button type="button" onClick={() => onChange(items.filter((_, j) => j !== i))} className="w-9 h-9 grid place-items-center rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10" aria-label="Remove"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
          {renderItem(it, (v) => onChange(items.map((x, j) => (j === i ? v : x))), i)}
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, structuredClone(blank)])} className="btn-outline w-full"><Plus className="w-4 h-4" /> {addLabel}</button>
    </div>
  )
}

const SECTIONS = [
  ['announcement', 'Announcement', '/'],
  ['hero', 'Home hero', '/'],
  ['stats', 'Impact numbers', '/'],
  ['faq', 'FAQ', '/'],
  ['contact', 'Contact', '/contact'],
  ['team', 'Team', '/about'],
  ['footer', 'Footer', '/'],
]

export default function ContentEditor() {
  const { db, call, refreshPublic } = useAdminDb()
  const toast = useToast()
  const [tab, setTab] = useState('hero')
  const [draft, setDraft] = useState(() => mergeContent(defaultContent, db.content))
  const [saved, setSaved] = useState(() => JSON.stringify(mergeContent(defaultContent, db.content)))
  const [busy, setBusy] = useState(false)
  const dirty = JSON.stringify(draft) !== saved

  useEffect(() => {
    const warn = (e) => {
      if (dirty) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  const set = (section) => (v) => setDraft((d) => ({ ...d, [section]: v }))
  const patch = (section, key) => (v) => setDraft((d) => ({ ...d, [section]: { ...d[section], [key]: v } }))

  const save = async () => {
    setBusy(true)
    try {
      await call('PUT', '/api/admin/content', draft)
      setSaved(JSON.stringify(draft))
      await refreshPublic()
      toast('Website updated.')
    } catch {
      /* toast shown */
    } finally {
      setBusy(false)
    }
  }
  const resetSection = () => set(tab)(structuredClone(defaultContent[tab]))
  const viewPath = SECTIONS.find((s) => s[0] === tab)[2]

  return (
    <div>
      <PageHead
        title="Site content"
        sub="Edit the words on the public website in Bangla and English. Changes go live when you save."
        actions={
          <>
            <Link to={viewPath} target="_blank" className="btn-outline"><ExternalLink className="w-4 h-4" /> View page</Link>
            <button onClick={save} disabled={!dirty || busy} className="btn-primary">{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} {dirty ? 'Save changes' : 'Saved'}</button>
          </>
        }
      />
      <div className="card p-1.5 mb-5 overflow-hidden">
        <Tabs value={tab} onChange={setTab} items={SECTIONS.map(([value, label]) => ({ value, label }))} />
      </div>

      <section className="card p-5 sm:p-6 space-y-5 max-w-4xl">
        {tab === 'announcement' && (
          <>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-line px-4 min-h-[52px]">
              <span className="font-medium text-ink">Show the announcement bar</span>
              <Toggle checked={draft.announcement.enabled} onChange={patch('announcement', 'enabled')} label="Show announcement" />
            </div>
            <BiInput id="ann-text" label="Message" value={draft.announcement.text} onChange={patch('announcement', 'text')} />
            <div>
              <label htmlFor="ann-link" className="label">Link (site path)</label>
              <input id="ann-link" className="input font-mono" value={draft.announcement.link} onChange={(e) => patch('announcement', 'link')(e.target.value)} placeholder="/download" />
              <p className="text-xs text-ink-3 mt-1">Must start with “/”, e.g. /download or /p/haor-pilot.</p>
            </div>
          </>
        )}

        {tab === 'hero' && (
          <>
            <BiInput id="h-eyebrow" label="Eyebrow line" value={draft.hero.eyebrow} onChange={patch('hero', 'eyebrow')} />
            <BiInput id="h-desc" label="Description" value={draft.hero.description} onChange={patch('hero', 'description')} multiline rows={4} />
            <BiInput id="h-cta1" label="Primary button (missed call)" value={draft.hero.primaryCta} onChange={patch('hero', 'primaryCta')} />
            <BiInput id="h-cta2" label="Secondary button (download)" value={draft.hero.secondaryCta} onChange={patch('hero', 'secondaryCta')} />
          </>
        )}

        {tab === 'stats' && (
          <ListEditor
            items={draft.stats}
            onChange={set('stats')}
            blank={{ value: '', label: { bn: '', en: '' } }}
            addLabel="Add number"
            itemLabel={(i, it) => it.value || `Number ${i + 1}`}
            renderItem={(it, setIt, i) => (
              <div className="grid sm:grid-cols-[140px_1fr] gap-3">
                <div>
                  <label htmlFor={`st-v-${i}`} className="label">Value</label>
                  <input id={`st-v-${i}`} className="input" value={it.value} onChange={(e) => setIt({ ...it, value: e.target.value })} placeholder="45,000+" />
                </div>
                <BiInput id={`st-l-${i}`} label="Label" value={it.label} onChange={(v) => setIt({ ...it, label: v })} />
              </div>
            )}
          />
        )}

        {tab === 'faq' && (
          <ListEditor
            items={draft.faq}
            onChange={set('faq')}
            blank={{ q: { bn: '', en: '' }, a: { bn: '', en: '' } }}
            addLabel="Add question"
            itemLabel={(i, it) => it.q?.en || `Question ${i + 1}`}
            renderItem={(it, setIt, i) => (
              <div className="space-y-3">
                <BiInput id={`fq-q-${i}`} label="Question" value={it.q} onChange={(v) => setIt({ ...it, q: v })} />
                <BiInput id={`fq-a-${i}`} label="Answer" value={it.a} onChange={(v) => setIt({ ...it, a: v })} multiline />
              </div>
            )}
          />
        )}

        {tab === 'contact' && (
          <>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="c-phone" className="label">Helpline number</label>
                <input id="c-phone" className="input" value={draft.contact.phone} onChange={(e) => patch('contact', 'phone')(e.target.value)} />
              </div>
              <div>
                <label htmlFor="c-email" className="label">Email</label>
                <input id="c-email" type="email" className="input" value={draft.contact.email} onChange={(e) => patch('contact', 'email')(e.target.value)} placeholder="team@example.com" />
              </div>
            </div>
            <BiInput id="c-addr" label="Pilot area / address" value={draft.contact.address} onChange={patch('contact', 'address')} />
            <BiInput id="c-hours" label="Hours" value={draft.contact.hours} onChange={patch('contact', 'hours')} />
          </>
        )}

        {tab === 'team' && (
          <ListEditor
            items={draft.team}
            onChange={set('team')}
            blank={{ role: { bn: '', en: '' }, body: { bn: '', en: '' }, name: '' }}
            addLabel="Add team member"
            itemLabel={(i, it) => it.name || `Member ${i + 1}`}
            renderItem={(it, setIt, i) => (
              <div className="space-y-3">
                <div>
                  <label htmlFor={`tm-n-${i}`} className="label">Name & affiliation</label>
                  <input id={`tm-n-${i}`} className="input" value={it.name} onChange={(e) => setIt({ ...it, name: e.target.value })} />
                </div>
                <BiInput id={`tm-r-${i}`} label="Role" value={it.role} onChange={(v) => setIt({ ...it, role: v })} />
                <BiInput id={`tm-b-${i}`} label="Responsibilities" value={it.body} onChange={(v) => setIt({ ...it, body: v })} />
              </div>
            )}
          />
        )}

        {tab === 'footer' && <BiInput id="ft-line" label="Footer credit line" value={draft.footer.line} onChange={patch('footer', 'line')} />}

        <div className="pt-2 border-t border-line">
          <button onClick={resetSection} className="btn-ghost"><RotateCcw className="w-4 h-4" /> Restore this section to default</button>
        </div>
      </section>
    </div>
  )
}
