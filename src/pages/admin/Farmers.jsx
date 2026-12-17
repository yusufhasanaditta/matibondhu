import { useMemo, useState } from 'react'
import { FileDown, MessageSquareText, Phone, PhoneCall, Plus } from 'lucide-react'
import { downloadCsv } from '../../services/api'
import { PHONE_RE } from '../../shared/core'
import { Badge, DataTable, EditDrawer, PageHead, fmtDate, timeAgo, useAdminDb } from './kit'

const STATUS_TONE = { active: 'green', onboarding: 'sky', lead: 'violet', inactive: 'slate' }

export const FARMER_FIELDS = [
  { key: 'name', label: 'Name (English)', type: 'text', required: true },
  { key: 'nameBn', label: 'Name (বাংলা)', type: 'text' },
  { key: 'phone', label: 'Mobile', type: 'phone', required: true },
  { key: 'status', label: 'Status', type: 'select', options: ['lead', 'onboarding', 'active', 'inactive'].map((v) => ({ value: v, label: v })) },
  { key: 'district', label: 'District', type: 'text' },
  { key: 'union', label: 'Union', type: 'text', help: 'Alerts are targeted by union.' },
  { key: 'crops', label: 'Crops', type: 'text' },
  { key: 'landBigha', label: 'Land (bigha)', type: 'number' },
  { key: 'tier', label: 'Tier', type: 'select', numeric: true, options: [{ value: 0, label: 'Tier 0 — any phone' }, { value: 1, label: 'Tier 1 — smartphone' }, { value: 2, label: 'Tier 2 — sensor node' }] },
  { key: 'consent', label: 'Consent to receive alerts', type: 'toggle' },
  { key: 'tags', label: 'Tags', type: 'tags' },
  { key: 'notes', label: 'Notes', type: 'textarea' },
]

const BLANK = { name: '', nameBn: '', phone: '', status: 'onboarding', district: '', union: '', crops: '', landBigha: 0, tier: 0, consent: true, tags: [], notes: '' }

export const validateFarmer = (v) => {
  const e = {}
  if (!v.name?.trim()) e.name = 'Name is required'
  if (!PHONE_RE.test(String(v.phone).replace(/[\s-]/g, ''))) e.phone = 'Enter a valid Bangladeshi mobile number (01XXXXXXXXX)'
  return e
}

export default function Farmers() {
  const { db, create, update, remove } = useAdminDb()
  const [editing, setEditing] = useState(null)
  const [status, setStatus] = useState('all')
  const [district, setDistrict] = useState('all')

  const districts = useMemo(() => [...new Set(db.farmers.map((f) => f.district).filter(Boolean))].sort(), [db.farmers])
  const rows = useMemo(() => db.farmers.filter((f) => (status === 'all' || f.status === status) && (district === 'all' || f.district === district)), [db.farmers, status, district])
  const isNew = editing && !editing.id

  const exportCsv = () =>
    downloadCsv('matibondhu-farmers.csv', [
      ['Name', 'Name (bn)', 'Phone', 'District', 'Union', 'Crops', 'Land (bigha)', 'Tier', 'Status', 'Consent', 'Tags', 'Last contact'],
      ...rows.map((f) => [f.name, f.nameBn, f.phone, f.district, f.union, f.crops, f.landBigha, f.tier, f.status, f.consent ? 'yes' : 'no', (f.tags ?? []).join(' '), f.lastContact ?? '']),
    ])

  const timeline = (f) => {
    const calls = db.calls.filter((c) => c.farmerId === f.id || (c.phone && c.phone === f.phone))
    const devices = db.devices.filter((d) => d.farmerId === f.id)
    return (
      <div className="mt-6 space-y-5">
        <div className="flex flex-wrap gap-2">
          <a href={`tel:${f.phone}`} className="btn-outline"><Phone className="w-4 h-4" /> Call</a>
          <a href={`sms:${f.phone}`} className="btn-outline"><MessageSquareText className="w-4 h-4" /> SMS</a>
        </div>
        {devices.length > 0 && (
          <div>
            <h3 className="font-semibold text-ink text-sm mb-2">Devices</h3>
            <ul className="space-y-1.5 text-sm">
              {devices.map((d) => <li key={d.id} className="flex justify-between"><span className="font-mono">{d.id}</span><Badge tone={d.online ? 'green' : 'red'}>{d.online ? 'online' : 'offline'}</Badge></li>)}
            </ul>
          </div>
        )}
        <div>
          <h3 className="font-semibold text-ink text-sm mb-2">Interaction history ({calls.length})</h3>
          {calls.length === 0 ? (
            <p className="text-sm text-ink-3">No calls yet.</p>
          ) : (
            <ol className="border-l-2 border-line ml-1.5 space-y-3">
              {calls.slice(0, 15).map((c) => (
                <li key={c.id} className="ml-4 relative text-sm">
                  <span className="absolute -left-[23px] top-1 w-3 h-3 rounded-full bg-brand-500 ring-4 ring-surface" />
                  <p className="text-ink font-medium capitalize"><PhoneCall className="inline w-3.5 h-3.5 mr-1" />{c.type} call · {c.topic || c.script}</p>
                  <p className="text-xs text-ink-3">{fmtDate(c.createdAt)}{c.durationSec ? ` · ${Math.round(c.durationSec / 6) / 10} min` : ''}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHead
        title="Farmers"
        sub="Everyone who calls, registers or joins the pilot. Missed calls create records automatically."
        actions={
          <>
            <button onClick={exportCsv} className="btn-outline"><FileDown className="w-4 h-4" /> Export CSV</button>
            <button onClick={() => setEditing({ ...BLANK })} className="btn-primary"><Plus className="w-4 h-4" /> Add farmer</button>
          </>
        }
      />
      <DataTable
        rows={rows}
        searchText={(f) => `${f.name} ${f.nameBn} ${f.phone} ${f.union} ${f.district} ${f.crops} ${(f.tags ?? []).join(' ')}`}
        onRowClick={(f) => setEditing(f)}
        initialSort={{ key: 'lastContact', dir: 'desc' }}
        toolbar={
          <>
            <label htmlFor="flt-status" className="sr-only">Status</label>
            <select id="flt-status" className="input !w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
              <option value="all">All statuses</option>
              {['active', 'onboarding', 'lead', 'inactive'].map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <label htmlFor="flt-district" className="sr-only">District</label>
            <select id="flt-district" className="input !w-auto" value={district} onChange={(e) => setDistrict(e.target.value)}>
              <option value="all">All districts</option>
              {districts.map((d) => <option key={d}>{d}</option>)}
            </select>
          </>
        }
        columns={[
          { key: 'name', label: 'Farmer', render: (f) => <div><p className="font-semibold">{f.name}</p>{f.nameBn && <p className="text-xs text-ink-3" lang="bn">{f.nameBn}</p>}</div> },
          { key: 'phone', label: 'Mobile', className: 'font-mono whitespace-nowrap' },
          { key: 'union', label: 'Location', render: (f) => <span>{[f.union, f.district].filter(Boolean).join(', ') || '—'}</span> },
          { key: 'crops', label: 'Crops', className: 'hidden md:table-cell' },
          { key: 'tier', label: 'Tier', sortValue: (f) => Number(f.tier), render: (f) => `T${f.tier}`, className: 'hidden sm:table-cell' },
          { key: 'status', label: 'Status', render: (f) => <Badge tone={STATUS_TONE[f.status]}>{f.status}</Badge> },
          { key: 'lastContact', label: 'Last contact', render: (f) => <span className="text-ink-2 whitespace-nowrap">{timeAgo(f.lastContact)}</span>, className: 'hidden lg:table-cell' },
        ]}
      />

      <EditDrawer
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={isNew ? 'Add farmer' : editing?.name}
        fields={FARMER_FIELDS}
        initial={editing}
        validate={validateFarmer}
        onSave={(v) => (isNew ? create('farmers', v) : update('farmers', v.id, v))}
        onDelete={isNew ? undefined : () => remove('farmers', editing.id)}
        deleteWhat="farmer"
        extra={isNew ? undefined : timeline}
      />
    </div>
  )
}
