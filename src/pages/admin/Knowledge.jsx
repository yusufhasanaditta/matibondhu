import { useState } from 'react'
import { Plus, ShieldCheck } from 'lucide-react'
import { Badge, DataTable, EditDrawer, PageHead, bi, timeAgo, useAdminDb } from './kit'

const FIELDS = [
  { key: 'status', label: 'Status', type: 'select', options: [{ value: 'verified', label: 'Verified — shown to farmers' }, { value: 'draft', label: 'Draft — hidden until reviewed' }] },
  { key: 'reviewer', label: 'Reviewed by', type: 'text', help: 'Agronomist name and organisation' },
  { key: 'crop', label: 'Crop', type: 'bi', required: true },
  { key: 'problem', label: 'Problem (pest / disease)', type: 'bi', required: true },
  { key: 'threshold', label: 'Action threshold', type: 'bi' },
  { key: 'nonChem', label: 'Non-chemical options first', type: 'bitextarea' },
  { key: 'product', label: 'Registered product', type: 'text', span: 2 },
  { key: 'dosePerLitre', label: 'Dose per litre', type: 'bi' },
  { key: 'dosePerShotok', label: 'Dose per shotok (decimal)', type: 'bi' },
  { key: 'reentry', label: 'Re-entry interval', type: 'bi' },
  { key: 'phi', label: 'Pre-harvest interval', type: 'bi' },
  { key: 'source', label: 'Source', type: 'text', span: 2, help: 'e.g. BRRI Rice Knowledge Bank, BARI handbook, DAE registered list' },
]
const E = { bn: '', en: '' }
const BLANK = { status: 'draft', reviewer: '', crop: { ...E }, problem: { ...E }, threshold: { ...E }, nonChem: { ...E }, product: '', dosePerLitre: { ...E }, dosePerShotok: { ...E }, reentry: { ...E }, phi: { ...E }, source: '' }

const validate = (v) => {
  const e = {}
  if (!v.crop?.en && !v.crop?.bn) e.crop = 'Crop is required'
  if (!v.problem?.en && !v.problem?.bn) e.problem = 'Problem is required'
  if (v.status === 'verified' && !v.reviewer?.trim()) e.reviewer = 'A verified row needs a named reviewer'
  if (v.status === 'verified' && !v.source?.trim()) e.source = 'A verified row needs a source'
  return e
}

export default function Knowledge() {
  const { db, create, update, remove } = useAdminDb()
  const [editing, setEditing] = useState(null)
  const isNew = editing && !editing.id
  return (
    <div>
      <PageHead
        title="Knowledge base"
        sub="The verified table behind Spray-Safe. The AI only selects and explains rows — it never invents doses."
        actions={<button onClick={() => setEditing(structuredClone(BLANK))} className="btn-primary"><Plus className="w-4 h-4" /> Add row</button>}
      />
      <div className="card p-4 mb-5 flex gap-3 items-start text-sm bg-brand-50/60 dark:bg-brand-900/20">
        <ShieldCheck className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
        <p className="text-ink-2">Every row needs an agronomist review before it is marked <strong className="text-ink">verified</strong>. Drafts are never shown to farmers. Check products against the DAE registered and banned lists.</p>
      </div>
      <DataTable
        rows={db.kb}
        searchText={(r) => `${bi(r.crop)} ${r.crop?.bn} ${bi(r.problem)} ${r.product} ${r.source}`}
        onRowClick={(r) => setEditing({ ...structuredClone(BLANK), ...r })}
        columns={[
          { key: 'crop', label: 'Crop', sortValue: (r) => bi(r.crop), render: (r) => bi(r.crop) },
          { key: 'problem', label: 'Problem', sortValue: (r) => bi(r.problem), render: (r) => <span className="font-medium">{bi(r.problem)}</span> },
          { key: 'product', label: 'Product', className: 'hidden md:table-cell' },
          { key: 'dose', label: 'Dose / litre', sortable: false, render: (r) => bi(r.dosePerLitre), className: 'hidden lg:table-cell' },
          { key: 'status', label: 'Status', render: (r) => <Badge tone={r.status === 'draft' ? 'amber' : 'green'}>{r.status ?? 'verified'}</Badge> },
          { key: 'reviewedAt', label: 'Updated', render: (r) => <span className="text-ink-2">{timeAgo(r.reviewedAt ?? r.createdAt)}</span>, className: 'hidden sm:table-cell' },
        ]}
      />
      <EditDrawer
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={isNew ? 'Add knowledge row' : `${bi(editing?.crop)} · ${bi(editing?.problem)}`}
        fields={FIELDS}
        initial={editing}
        validate={validate}
        onSave={(v) => {
          const row = { ...v, reviewedAt: new Date().toISOString() }
          return isNew ? create('kb', row) : update('kb', v.id, row)
        }}
        onDelete={isNew ? undefined : () => remove('kb', editing.id)}
        deleteWhat="row"
      />
    </div>
  )
}
