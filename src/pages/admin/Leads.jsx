import { useState } from 'react'
import { ChevronLeft, ChevronRight, Columns3, FileDown, Plus, Rows3, UserPlus } from 'lucide-react'
import { useToast } from '../../context/AppContext'
import { downloadCsv } from '../../services/api'
import { LEAD_STAGES, PHONE_RE } from '../../shared/core'
import { Tabs } from '../../components/ui'
import { Badge, DataTable, EditDrawer, PageHead, timeAgo, useAdminDb } from './kit'

const STAGE_TONE = { new: 'violet', contacted: 'sky', qualified: 'amber', pilot: 'green', closed: 'slate' }
const ROLES = ['farmer', 'officer', 'researcher', 'partner', 'other']

const FIELDS = [
  { key: 'name', label: 'Name', type: 'text', required: true },
  { key: 'phone', label: 'Mobile', type: 'phone', required: true },
  { key: 'role', label: 'Role', type: 'select', options: ROLES.map((r) => ({ value: r, label: r })) },
  { key: 'stage', label: 'Stage', type: 'select', options: LEAD_STAGES.map((s) => ({ value: s, label: s })) },
  { key: 'source', label: 'Source', type: 'text' },
  { key: 'message', label: 'Message', type: 'textarea' },
  { key: 'notes', label: 'Internal notes', type: 'textarea' },
]
const BLANK = { name: '', phone: '', role: 'farmer', stage: 'new', source: 'manual', message: '', notes: '' }
const validate = (v) => {
  const e = {}
  if (!v.name?.trim()) e.name = 'Name is required'
  if (!PHONE_RE.test(String(v.phone).replace(/[\s-]/g, ''))) e.phone = 'Enter a valid mobile number'
  return e
}

export default function Leads() {
  const { db, create, update, remove } = useAdminDb()
  const toast = useToast()
  const [view, setView] = useState('board')
  const [editing, setEditing] = useState(null)
  const isNew = editing && !editing.id

  const move = (lead, dir) => {
    const i = LEAD_STAGES.indexOf(lead.stage) + dir
    if (i >= 0 && i < LEAD_STAGES.length) update('leads', lead.id, { stage: LEAD_STAGES[i] })
  }

  const convert = async (lead) => {
    if (db.farmers.some((f) => f.phone === lead.phone)) {
      toast('A farmer with this number already exists.', 'warning')
      return
    }
    await create('farmers', { name: lead.name, nameBn: '', phone: lead.phone, status: 'onboarding', district: '', union: '', crops: '', landBigha: 0, tier: 0, consent: true, tags: ['from-lead'], notes: lead.message })
    await update('leads', lead.id, { stage: 'pilot' })
    toast(`${lead.name} added to Farmers.`)
    setEditing(null)
  }

  const exportCsv = () => downloadCsv('matibondhu-leads.csv', [['Name', 'Phone', 'Role', 'Stage', 'Source', 'Message', 'Created'], ...db.leads.map((l) => [l.name, l.phone, l.role, l.stage, l.source, l.message, l.createdAt])])

  return (
    <div>
      <PageHead
        title="Leads"
        sub="Contact-form messages, download sign-ups and partners — move them through the pipeline."
        actions={
          <>
            <div className="card p-1"><Tabs size="sm" value={view} onChange={setView} items={[{ value: 'board', label: 'Board', icon: Columns3 }, { value: 'table', label: 'Table', icon: Rows3 }]} /></div>
            <button onClick={exportCsv} className="btn-outline"><FileDown className="w-4 h-4" /> CSV</button>
            <button onClick={() => setEditing({ ...BLANK })} className="btn-primary"><Plus className="w-4 h-4" /> Add lead</button>
          </>
        }
      />

      {view === 'board' ? (
        <div className="grid grid-flow-col auto-cols-[minmax(250px,1fr)] gap-4 overflow-x-auto pb-3 scrollbar-thin">
          {LEAD_STAGES.map((stage, si) => {
            const items = db.leads.filter((l) => l.stage === stage)
            return (
              <section key={stage} aria-label={`${stage} leads`} className="rounded-2xl bg-subtle/70 border border-line p-3 min-h-[200px]">
                <h2 className="flex items-center justify-between px-1 mb-3">
                  <Badge tone={STAGE_TONE[stage]}>{stage}</Badge>
                  <span className="text-xs font-semibold text-ink-3 num">{items.length}</span>
                </h2>
                <ul className="space-y-2.5">
                  {items.map((l) => (
                    <li key={l.id} className="card p-3">
                      <button onClick={() => setEditing(l)} className="text-left w-full">
                        <p className="font-semibold text-ink text-sm">{l.name}</p>
                        <p className="text-xs text-ink-3 mt-0.5">{l.role} · {l.source} · {timeAgo(l.createdAt)}</p>
                        {l.message && <p className="text-xs text-ink-2 mt-1.5 line-clamp-3">{l.message}</p>}
                      </button>
                      <div className="flex justify-between mt-2 -mb-1">
                        <button onClick={() => move(l, -1)} disabled={si === 0} className="w-9 h-9 grid place-items-center rounded-lg hover:bg-subtle disabled:opacity-30" aria-label={`Move ${l.name} back`}><ChevronLeft className="w-4 h-4" /></button>
                        <button onClick={() => move(l, 1)} disabled={si === LEAD_STAGES.length - 1} className="w-9 h-9 grid place-items-center rounded-lg hover:bg-subtle disabled:opacity-30" aria-label={`Move ${l.name} forward`}><ChevronRight className="w-4 h-4" /></button>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      ) : (
        <DataTable
          rows={db.leads}
          searchText={(l) => `${l.name} ${l.phone} ${l.role} ${l.source} ${l.message}`}
          onRowClick={setEditing}
          initialSort={{ key: 'createdAt', dir: 'desc' }}
          columns={[
            { key: 'name', label: 'Name', render: (l) => <span className="font-semibold">{l.name}</span> },
            { key: 'phone', label: 'Mobile', className: 'font-mono whitespace-nowrap' },
            { key: 'role', label: 'Role', className: 'hidden sm:table-cell capitalize' },
            { key: 'stage', label: 'Stage', render: (l) => <Badge tone={STAGE_TONE[l.stage]}>{l.stage}</Badge> },
            { key: 'source', label: 'Source', className: 'hidden md:table-cell' },
            { key: 'createdAt', label: 'Received', render: (l) => <span className="text-ink-2 whitespace-nowrap">{timeAgo(l.createdAt)}</span> },
          ]}
        />
      )}

      <EditDrawer
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={isNew ? 'Add lead' : editing?.name}
        fields={FIELDS}
        initial={editing}
        validate={validate}
        onSave={(v) => (isNew ? create('leads', v) : update('leads', v.id, v))}
        onDelete={isNew ? undefined : () => remove('leads', editing.id)}
        deleteWhat="lead"
        extra={
          isNew
            ? undefined
            : (v) => (
                <button onClick={() => convert(v)} className="btn-outline mt-6"><UserPlus className="w-4 h-4" /> Convert to farmer</button>
              )
        }
      />
    </div>
  )
}
