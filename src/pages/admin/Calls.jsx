import { useMemo, useState } from 'react'
import { CheckCheck, FileDown, PhoneIncoming, PhoneMissed, PhoneOutgoing } from 'lucide-react'
import { downloadCsv } from '../../services/api'
import { Badge, ConfirmDelete, DataTable, PageHead, Stat, fmtDate, useAdminDb } from './kit'

const TYPE = {
  missed: [PhoneMissed, 'amber', 'Missed'],
  callback: [PhoneIncoming, 'green', 'AI callback'],
  incoming: [PhoneIncoming, 'green', 'Incoming'],
  outgoing: [PhoneOutgoing, 'sky', 'App call'],
}

export default function Calls() {
  const { db, update, remove } = useAdminDb()
  const [type, setType] = useState('all')
  const farmerName = useMemo(() => Object.fromEntries(db.farmers.map((f) => [f.id, f.name])), [db.farmers])
  const rows = useMemo(() => (type === 'all' ? db.calls : type === 'queued' ? db.calls.filter((c) => c.status === 'callback-queued') : db.calls.filter((c) => c.type === type)), [db.calls, type])
  const queued = db.calls.filter((c) => c.status === 'callback-queued')
  const answered = db.calls.filter((c) => c.type !== 'missed')
  const avg = answered.length ? Math.round(answered.reduce((s, c) => s + (c.durationSec || 0), 0) / answered.length) : 0

  return (
    <div>
      <PageHead
        title="Calls"
        sub="Missed calls, AI callbacks and in-app calls. Each missed call is logged and linked to a farmer record."
        actions={<button onClick={() => downloadCsv('matibondhu-calls.csv', [['Time', 'Type', 'Phone', 'Farmer', 'Topic', 'Duration (s)', 'Status'], ...rows.map((c) => [c.createdAt, c.type, c.phone, farmerName[c.farmerId] ?? '', c.topic || c.script, c.durationSec, c.status])])} className="btn-outline"><FileDown className="w-4 h-4" /> Export CSV</button>}
      />
      <div className="grid sm:grid-cols-3 gap-4 mb-5">
        <Stat icon={PhoneIncoming} label="Answered calls" value={answered.length} />
        <Stat icon={PhoneMissed} label="Waiting for callback" value={queued.length} tone="text-amber-600 bg-amber-50 dark:bg-amber-500/15 dark:text-amber-300" />
        <Stat icon={CheckCheck} label="Average call length" value={`${Math.floor(avg / 60)}:${String(avg % 60).padStart(2, '0')}`} hint="Target: under ~20 s per voice turn" tone="text-sky-600 bg-sky-50 dark:bg-sky-500/15 dark:text-sky-300" />
      </div>
      <DataTable
        rows={rows}
        searchText={(c) => `${c.phone} ${farmerName[c.farmerId] ?? ''} ${c.topic} ${c.script}`}
        initialSort={{ key: 'createdAt', dir: 'desc' }}
        pageSize={15}
        toolbar={
          <>
            <label htmlFor="call-type" className="sr-only">Type</label>
            <select id="call-type" className="input !w-auto" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="all">All calls</option>
              <option value="queued">Waiting for callback</option>
              <option value="missed">Missed</option>
              <option value="callback">AI callbacks</option>
              <option value="outgoing">App calls</option>
            </select>
          </>
        }
        columns={[
          { key: 'createdAt', label: 'When', render: (c) => <span className="whitespace-nowrap text-ink-2">{fmtDate(c.createdAt)}</span> },
          {
            key: 'type',
            label: 'Type',
            render: (c) => {
              const [Icon, tone, label] = TYPE[c.type] ?? TYPE.outgoing
              return <Badge tone={tone}><Icon className="w-3 h-3" /> {label}</Badge>
            },
          },
          { key: 'phone', label: 'Caller', render: (c) => <div><p className="font-medium">{farmerName[c.farmerId] ?? '—'}</p><p className="text-xs text-ink-3 font-mono">{c.phone || 'web demo'}</p></div> },
          { key: 'topic', label: 'Topic', render: (c) => c.topic || c.script, className: 'hidden md:table-cell' },
          { key: 'durationSec', label: 'Length', sortValue: (c) => c.durationSec, render: (c) => (c.durationSec ? `${Math.floor(c.durationSec / 60)}:${String(c.durationSec % 60).padStart(2, '0')}` : '—'), className: 'num hidden sm:table-cell' },
          {
            key: 'status',
            label: 'Status',
            render: (c) => (c.status === 'callback-queued' ? <Badge tone="amber">waiting</Badge> : <Badge tone="green">{c.status}</Badge>),
          },
          {
            key: 'actions',
            label: '',
            sortable: false,
            render: (c) => (
              <div className="flex items-center justify-end gap-1">
                {c.status === 'callback-queued' && (
                  <button onClick={() => update('calls', c.id, { status: 'called-back' })} className="btn-ghost !min-h-[36px] text-xs whitespace-nowrap">
                    <CheckCheck className="w-4 h-4" /> Called back
                  </button>
                )}
                <ConfirmDelete small what="call record" onConfirm={() => remove('calls', c.id)} />
              </div>
            ),
          },
        ]}
      />
    </div>
  )
}
