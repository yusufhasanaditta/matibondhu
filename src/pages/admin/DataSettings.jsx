import { useRef, useState } from 'react'
import { AlertTriangle, Database, FileDown, FileUp, KeyRound, RotateCcw, Server } from 'lucide-react'
import { useToast } from '../../context/AppContext'
import { useStore } from '../../context/StoreContext'
import { request } from '../../services/backend'
import { Modal } from '../../components/ui'
import { PageHead, useAdminDb } from './kit'

export default function DataSettings() {
  const { db, call, reload, refreshPublic } = useAdminDb()
  const { mode } = useStore()
  const toast = useToast()
  const fileRef = useRef(null)
  const [confirmReset, setConfirmReset] = useState(false)

  const exportJson = async () => {
    const full = await request('GET', '/api/admin/db')
    const blob = new Blob([JSON.stringify(full, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `matibondhu-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  const importJson = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      await call('POST', '/api/admin/import', { db: parsed })
      await reload()
      refreshPublic()
      toast('Backup restored.')
    } catch (err) {
      if (err instanceof SyntaxError) toast('That file is not valid JSON.', 'error')
    }
  }

  const reset = async () => {
    await call('POST', '/api/admin/reset')
    await reload()
    refreshPublic()
    setConfirmReset(false)
    toast('Demo data restored.')
  }

  const counts = ['farmers', 'leads', 'calls', 'alerts', 'devices', 'kb', 'downloads', 'pages'].map((k) => [k, db[k].length])

  return (
    <div className="max-w-4xl">
      <PageHead title="Data & settings" sub="Where your data lives, backups, and the demo reset." />

      <section className="card p-5 mb-5">
        <h2 className="section-title"><Server className="w-[18px] h-[18px] text-brand-600" /> Storage mode</h2>
        {mode === 'server' ? (
          <p className="text-sm text-ink-2 mt-2">Connected to the <strong className="text-ink">MatiBondhu server</strong>. Data is saved in <code className="font-mono">server/data/db.json</code> and every visitor sees your changes. Field nodes can post readings to <code className="font-mono">/api/ingest</code>.</p>
        ) : (
          <p className="text-sm mt-2 flex gap-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-200 p-3">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>No server found, so this is a <strong>browser-only demo</strong>: changes are saved in this browser and other visitors will not see them. Run <code className="font-mono">npm start</code> (see README) to share data and accept Wi-Fi sensor readings.</span>
          </p>
        )}
        <dl className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          {counts.map(([k, v]) => (
            <div key={k} className="rounded-xl bg-subtle p-3">
              <dt className="text-xs text-ink-3 capitalize">{k === 'kb' ? 'Knowledge rows' : k}</dt>
              <dd className="text-lg font-bold text-ink num">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="card p-5 mb-5">
        <h2 className="section-title"><Database className="w-[18px] h-[18px] text-brand-600" /> Backup</h2>
        <p className="text-sm text-ink-2 mt-1">Download everything as one JSON file, or restore a previous backup.</p>
        <div className="flex flex-wrap gap-2 mt-4">
          <button onClick={exportJson} className="btn-primary"><FileDown className="w-4 h-4" /> Download backup</button>
          <button onClick={() => fileRef.current?.click()} className="btn-outline"><FileUp className="w-4 h-4" /> Restore from file</button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" onChange={importJson} aria-label="Backup file" />
        </div>
      </section>

      <section className="card p-5 mb-5">
        <h2 className="section-title"><KeyRound className="w-[18px] h-[18px] text-brand-600" /> Admin password</h2>
        <p className="text-sm text-ink-2 mt-1">
          {mode === 'server' ? (
            <>Set the <code className="font-mono">ADMIN_PASSWORD</code> environment variable before starting the server. If it is not set, the default <code className="font-mono">matibondhu2026</code> is used — change it before you deploy.</>
          ) : (
            <>Browser-only demo uses the fixed password <code className="font-mono">matibondhu2026</code>. Real access control needs the server.</>
          )}
        </p>
      </section>

      <section className="card p-5 border-red-200 dark:border-red-500/30">
        <h2 className="section-title text-red-600"><RotateCcw className="w-[18px] h-[18px]" /> Reset demo data</h2>
        <p className="text-sm text-ink-2 mt-1">Replace all farmers, leads, calls, alerts, devices, pages and site content with the original prototype data. Download a backup first if you want to keep anything.</p>
        <button onClick={() => setConfirmReset(true)} className="btn-danger mt-4">Reset everything</button>
      </section>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Reset all data?" size="sm">
        <p className="text-sm text-ink-2">Everything you have added or edited will be replaced with the demo data. This cannot be undone.</p>
        <div className="flex justify-end gap-2 mt-5">
          <button className="btn-ghost" onClick={() => setConfirmReset(false)}>Cancel</button>
          <button className="btn-danger" onClick={reset}>Reset</button>
        </div>
      </Modal>
    </div>
  )
}
