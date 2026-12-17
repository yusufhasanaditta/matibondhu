import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Badge, DataTable, EditDrawer, PageHead, useAdminDb } from './kit'

const FIELDS = [
  { key: 'title', label: 'Title', type: 'text', required: true, span: 2 },
  { key: 'platform', label: 'Platform', type: 'select', options: [['web', 'Web app (PWA)'], ['android', 'Android'], ['windows', 'Windows'], ['mac', 'macOS'], ['ios', 'iOS'], ['esp32', 'ESP32 firmware'], ['arduino', 'Arduino firmware'], ['doc', 'Document / guide']].map(([value, label]) => ({ value, label })) },
  { key: 'version', label: 'Version', type: 'text' },
  { key: 'url', label: 'Download link', type: 'url', span: 2, mono: true, help: 'A site path (/firmware/file.ino) or a full https:// link (Play Store, GitHub release, Google Drive…). Leave empty to show "Coming soon — notify me".' },
  { key: 'size', label: 'File size', type: 'text' },
  { key: 'enabled', label: 'Show on Download page', type: 'toggle' },
  { key: 'notes', label: 'Description', type: 'textarea' },
]
const BLANK = { title: '', platform: 'android', version: '1.0.0', url: '', size: '', enabled: true, notes: '', count: 0 }
const validate = (v) => {
  const e = {}
  if (!v.title?.trim()) e.title = 'Title is required'
  if (v.url && !/^\/(?!\/)/.test(v.url) && !/^https?:\/\//i.test(v.url)) e.url = 'Use a path starting with / or a full http(s):// link'
  return e
}

export default function Downloads() {
  const { db, create, update, remove } = useAdminDb()
  const [editing, setEditing] = useState(null)
  const isNew = editing && !editing.id
  return (
    <div>
      <PageHead
        title="Downloads"
        sub="What appears on the public Download page: app builds, firmware and guides."
        actions={<button onClick={() => setEditing({ ...BLANK })} className="btn-primary"><Plus className="w-4 h-4" /> Add release</button>}
      />
      <DataTable
        rows={db.downloads}
        searchText={(d) => `${d.title} ${d.platform} ${d.version}`}
        onRowClick={setEditing}
        columns={[
          { key: 'title', label: 'Release', render: (d) => <div><p className="font-semibold">{d.title}</p><p className="text-xs text-ink-3 font-mono truncate max-w-[280px]">{d.url || 'no link yet'}</p></div> },
          { key: 'platform', label: 'Platform', className: 'hidden sm:table-cell' },
          { key: 'version', label: 'Version', className: 'font-mono' },
          { key: 'count', label: 'Downloads', className: 'num', sortValue: (d) => d.count ?? 0, render: (d) => d.count ?? 0 },
          { key: 'enabled', label: 'Visible', render: (d) => (d.enabled ? (d.url ? <Badge tone="green">live</Badge> : <Badge tone="amber">coming soon</Badge>) : <Badge>hidden</Badge>) },
        ]}
      />
      <EditDrawer
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={isNew ? 'Add release' : editing?.title}
        fields={FIELDS}
        initial={editing}
        validate={validate}
        onSave={(v) => (isNew ? create('downloads', v) : update('downloads', v.id, v))}
        onDelete={isNew ? undefined : () => remove('downloads', editing.id)}
        deleteWhat="release"
      />
    </div>
  )
}
