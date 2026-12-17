import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Copy, Eye, EyeOff, Plug, Plus, RefreshCw } from 'lucide-react'
import { useToast } from '../../context/AppContext'
import { Badge, DataTable, EditDrawer, PageHead, fmtDate, timeAgo, useAdminDb } from './kit'

const ONLINE_WINDOW = 60 * 60 * 1000
export const isOnline = (d) => Boolean(d.lastSeen) && Date.now() - new Date(d.lastSeen).getTime() < ONLINE_WINDOW

function KeyPanel({ device }) {
  const { call, reload } = useAdminDb()
  const toast = useToast()
  const [show, setShow] = useState(false)
  const origin = window.location.origin
  const snippet = `#define DEVICE_ID  "${device.id}"
#define DEVICE_KEY "${show ? device.key : '••••••••••••••••••••••••'}"
#define API_URL    "${origin}/api/ingest"`
  const copy = async (text, what) => {
    try {
      await navigator.clipboard.writeText(text)
      toast(`${what} copied`)
    } catch {
      toast('Could not copy', 'error')
    }
  }
  const rotate = async () => {
    await call('POST', `/api/admin/devices/${encodeURIComponent(device.id)}/rotate-key`)
    await reload()
    toast('New key issued — update the firmware on the node.', 'warning')
  }
  return (
    <div className="mt-6 space-y-4">
      <div className="rounded-xl border border-line p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold text-ink text-sm">Firmware settings</h3>
          <div className="flex gap-1">
            <button onClick={() => setShow((s) => !s)} className="btn-ghost !min-h-[36px] text-xs">{show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />} {show ? 'Hide' : 'Reveal'} key</button>
            <button onClick={() => copy(snippet.replace(/•+/, device.key), 'Settings')} className="btn-ghost !min-h-[36px] text-xs"><Copy className="w-4 h-4" /> Copy</button>
          </div>
        </div>
        <pre className="mt-2 rounded-lg bg-slate-950 text-emerald-300 p-3 text-xs font-mono overflow-x-auto">{snippet}</pre>
        <p className="text-xs text-ink-3 mt-2">Paste into <code>matibondhu_esp32.ino</code>. Keep the key secret: anyone with it can post readings for this node.</p>
        <button onClick={rotate} className="btn-outline mt-3 !min-h-[36px] text-xs"><RefreshCw className="w-4 h-4" /> Rotate key</button>
      </div>
      <div className="rounded-xl border border-line p-4 text-sm">
        <h3 className="font-semibold text-ink">Status</h3>
        <dl className="mt-2 grid grid-cols-2 gap-y-1.5">
          <dt className="text-ink-3">Last seen</dt><dd className="text-ink">{fmtDate(device.lastSeen)}</dd>
          <dt className="text-ink-3">Firmware</dt><dd className="text-ink">{device.firmware || '—'}</dd>
          <dt className="text-ink-3">Battery</dt><dd className="text-ink num">{device.battery ?? '—'}%</dd>
          <dt className="text-ink-3">Paired with app</dt><dd className="text-ink">{device.paired ? 'yes' : 'no'}</dd>
        </dl>
        <Link to="/connect" target="_blank" className="link-arrow mt-3"><Plug className="w-3.5 h-3.5" /> Watch live on the Connect page</Link>
      </div>
    </div>
  )
}

export default function Devices() {
  const { db, create, update, remove } = useAdminDb()
  const [editing, setEditing] = useState(null)
  const isNew = editing && !editing.key
  const owners = useMemo(() => Object.fromEntries(db.farmers.map((f) => [f.id, f.name])), [db.farmers])

  const fields = [
    ...(isNew ? [{ key: 'id', label: 'Device ID', type: 'text', required: true, mono: true, help: 'Printed on the box, e.g. MB-2026-009' }] : []),
    { key: 'name', label: 'Name', type: 'text' },
    { key: 'type', label: 'Type', type: 'select', options: [['soil', 'Soil sensor node'], ['weather', 'Weather station'], ['camera', 'Camera'], ['pump', 'Water pump controller']].map(([value, label]) => ({ value, label })) },
    { key: 'farmerId', label: 'Owner', type: 'select', options: [{ value: '', label: '— Unassigned / community node —' }, ...db.farmers.map((f) => ({ value: f.id, label: `${f.name} (${f.union || f.district || f.phone})` }))] },
    { key: 'field', label: 'Field / plot', type: 'text' },
    { key: 'firmware', label: 'Firmware version', type: 'text' },
  ]
  const validate = (v) => {
    const e = {}
    if (isNew) {
      if (!/^MB-\d{4}-\d{3}$/i.test(v.id ?? '')) e.id = 'Format: MB-2026-001'
      else if (db.devices.some((d) => d.id.toUpperCase() === v.id.toUpperCase())) e.id = 'This ID already exists'
    }
    return e
  }

  return (
    <div>
      <PageHead
        title="Devices"
        sub="Register field nodes, hand out device keys and watch which ones are reporting."
        actions={<button onClick={() => setEditing({ id: '', name: 'Lite node', type: 'soil', farmerId: '', field: '', firmware: '1.2.0', battery: 100 })} className="btn-primary"><Plus className="w-4 h-4" /> Register device</button>}
      />
      <DataTable
        rows={db.devices}
        searchText={(d) => `${d.id} ${d.name} ${owners[d.farmerId] ?? ''} ${d.type}`}
        onRowClick={setEditing}
        columns={[
          { key: 'id', label: 'Device', render: (d) => <div><p className="font-mono font-semibold">{d.id}</p><p className="text-xs text-ink-3">{d.name}</p></div> },
          { key: 'type', label: 'Type', className: 'hidden sm:table-cell capitalize' },
          { key: 'farmerId', label: 'Owner', render: (d) => owners[d.farmerId] ?? <span className="text-ink-3">—</span> },
          { key: 'online', label: 'Status', sortValue: (d) => (isOnline(d) ? 1 : 0), render: (d) => (isOnline(d) ? <Badge tone="green">online</Badge> : d.paired ? <Badge tone="red">offline</Badge> : <Badge>unpaired</Badge>) },
          { key: 'lastSeen', label: 'Last seen', render: (d) => <span className="text-ink-2 whitespace-nowrap">{timeAgo(d.lastSeen)}</span>, className: 'hidden md:table-cell' },
          { key: 'battery', label: 'Battery', render: (d) => `${d.battery ?? '—'}%`, className: 'num hidden lg:table-cell' },
          { key: 'readings', label: 'Readings', sortValue: (d) => db.telemetryCounts?.[d.id]?.count ?? 0, render: (d) => db.telemetryCounts?.[d.id]?.count ?? 0, className: 'num hidden lg:table-cell' },
        ]}
      />
      <EditDrawer
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={isNew ? 'Register device' : editing?.id}
        fields={fields}
        initial={editing}
        validate={validate}
        onSave={(v) => (isNew ? create('devices', { ...v, id: v.id.toUpperCase() }) : update('devices', v.id, { ...v, paired: v.paired || Boolean(v.farmerId) }))}
        onDelete={isNew ? undefined : () => remove('devices', editing.id)}
        deleteWhat="device"
        extra={isNew ? undefined : (v) => <KeyPanel device={db.devices.find((d) => d.id === v.id) ?? v} />}
      />
    </div>
  )
}
