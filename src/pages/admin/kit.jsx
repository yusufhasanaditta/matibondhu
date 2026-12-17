import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Inbox, Loader2, Search, Trash2, X } from 'lucide-react'
import { request } from '../../services/backend'
import { useToast } from '../../context/AppContext'
import { useStore } from '../../context/StoreContext'
import { Modal, Toggle } from '../../components/ui'

/* ------------------------------ Data access ------------------------------ */
const AdminDbContext = createContext(null)

export function AdminDbProvider({ onUnauthorized, children }) {
  const [db, setDb] = useState(null)
  const [error, setError] = useState('')
  const toast = useToast()
  const { refresh: refreshPublic } = useStore()

  const handle = useCallback(
    (e) => {
      if (e.status === 401) onUnauthorized()
      else toast(`Error: ${e.message}`, 'error')
      throw e
    },
    [onUnauthorized, toast],
  )

  const reload = useCallback(async () => {
    try {
      setDb(await request('GET', '/api/admin/db'))
      setError('')
    } catch (e) {
      if (e.status === 401) onUnauthorized()
      else setError(e.message)
    }
  }, [onUnauthorized])

  useEffect(() => {
    reload()
  }, [reload])

  const publicCols = ['alerts', 'kb', 'downloads', 'pages']
  const after = useCallback((col) => publicCols.includes(col) && refreshPublic(), [refreshPublic]) // eslint-disable-line react-hooks/exhaustive-deps

  const api = useMemo(
    () => ({
      async create(col, item) {
        const saved = await request('POST', `/api/admin/c/${col}`, item).catch(handle)
        setDb((d) => ({ ...d, [col]: [saved, ...d[col]] }))
        after(col)
        return saved
      },
      async update(col, id, patch) {
        const saved = await request('PUT', `/api/admin/c/${col}/${encodeURIComponent(id)}`, patch).catch(handle)
        setDb((d) => ({ ...d, [col]: d[col].map((x) => (x.id === id ? saved : x)) }))
        after(col)
        return saved
      },
      async remove(col, id) {
        await request('DELETE', `/api/admin/c/${col}/${encodeURIComponent(id)}`).catch(handle)
        setDb((d) => ({ ...d, [col]: d[col].filter((x) => x.id !== id) }))
        after(col)
      },
      async call(method, path, body) {
        const res = await request(method, path, body).catch(handle)
        return res
      },
      reload,
      refreshPublic,
    }),
    [handle, after, reload, refreshPublic],
  )

  return <AdminDbContext.Provider value={{ db, error, ...api }}>{children}</AdminDbContext.Provider>
}

export const useAdminDb = () => useContext(AdminDbContext)

/* -------------------------------- Format --------------------------------- */
export function timeAgo(iso) {
  if (!iso) return '—'
  const s = (Date.now() - new Date(iso).getTime()) / 1000
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}
export const fmtDate = (iso) => (iso ? new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—')
export const bi = (x) => (x && typeof x === 'object' ? x.en || x.bn || '' : x ?? '')

/* --------------------------------- Layout -------------------------------- */
export function PageHead({ title, sub, actions }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
      <div>
        <h1 className="text-2xl sm:text-[28px] font-bold text-ink">{title}</h1>
        {sub && <p className="text-sm text-ink-2 mt-0.5">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function Stat({ icon: Icon, label, value, hint, tone = 'text-brand-600 bg-brand-50 dark:bg-brand-900/40 dark:text-brand-300' }) {
  return (
    <div className="card p-4 flex items-center gap-3">
      <span className={`w-11 h-11 rounded-xl grid place-items-center shrink-0 ${tone}`}>
        <Icon className="w-5 h-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-ink-3">{label}</p>
        <p className="text-2xl font-bold text-ink num leading-tight">{value}</p>
        {hint && <p className="text-xs text-ink-3 truncate">{hint}</p>}
      </div>
    </div>
  )
}

export function Loading() {
  return (
    <div className="min-h-[40vh] grid place-items-center text-ink-3" role="status">
      <Loader2 className="w-8 h-8 animate-spin" />
    </div>
  )
}

export function Empty({ title = 'Nothing here yet', children }) {
  return (
    <div className="py-14 text-center text-ink-3">
      <Inbox className="w-10 h-10 mx-auto" />
      <p className="mt-2 font-semibold text-ink-2">{title}</p>
      {children && <div className="mt-2 text-sm">{children}</div>}
    </div>
  )
}

/* -------------------------------- Drawer --------------------------------- */
export function Drawer({ open, onClose, title, children, footer, wide = false }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    ref.current?.focus()
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[1100] flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div ref={ref} tabIndex={-1} className={`relative h-full w-full ${wide ? 'max-w-3xl' : 'max-w-xl'} bg-surface shadow-2xl flex flex-col outline-none animate-[rise_.2s_ease-out]`}>
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-line">
          <h2 className="font-semibold text-lg text-ink truncate">{title}</h2>
          <button onClick={onClose} className="w-10 h-10 grid place-items-center rounded-full hover:bg-subtle text-ink-2" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto scrollbar-thin p-5">{children}</div>
        {footer && <div className="border-t border-line px-5 py-3 flex flex-wrap justify-end gap-2 bg-surface">{footer}</div>}
      </div>
    </div>
  )
}

export function ConfirmDelete({ label = 'Delete', what, onConfirm, small = false }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={small ? 'w-9 h-9 grid place-items-center rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10' : 'btn text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10'} aria-label={`${label} ${what}`}>
        <Trash2 className="w-4 h-4" /> {!small && label}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title={`${label} ${what}?`} size="sm">
        <p className="text-sm text-ink-2">This cannot be undone.</p>
        <div className="flex justify-end gap-2 mt-5">
          <button className="btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
          <button
            className="btn-danger"
            disabled={busy}
            onClick={async () => {
              setBusy(true)
              try {
                await onConfirm()
                setOpen(false)
              } finally {
                setBusy(false)
              }
            }}
          >
            {busy && <Loader2 className="w-4 h-4 animate-spin" />} {label}
          </button>
        </div>
      </Modal>
    </>
  )
}

/* ------------------------------- DataTable ------------------------------- */
/**
 * columns: [{ key, label, render?(row), sortValue?(row), className? }]
 * searchKeys: fields searched by the box (dot paths not needed; use a fn for nested)
 */
export function DataTable({ rows, columns, searchText, onRowClick, toolbar, pageSize = 12, empty, initialSort }) {
  const [q, setQ] = useState('')
  const [sort, setSort] = useState(initialSort ?? null) // { key, dir }
  const [page, setPage] = useState(0)

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    let out = needle ? rows.filter((r) => searchText(r).toLowerCase().includes(needle)) : rows
    if (sort) {
      const col = columns.find((c) => c.key === sort.key)
      const val = col?.sortValue ?? ((r) => r[sort.key])
      out = [...out].sort((a, b) => {
        const x = val(a)
        const y = val(b)
        const cmp = typeof x === 'number' && typeof y === 'number' ? x - y : String(x ?? '').localeCompare(String(y ?? ''))
        return sort.dir === 'asc' ? cmp : -cmp
      })
    }
    return out
  }, [rows, q, sort, columns, searchText])

  useEffect(() => setPage(0), [q, rows.length])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const view = filtered.slice(page * pageSize, page * pageSize + pageSize)

  const toggleSort = (key) => setSort((s) => (s?.key === key ? (s.dir === 'asc' ? { key, dir: 'desc' } : null) : { key, dir: 'asc' }))

  return (
    <div className="card overflow-hidden">
      <div className="flex flex-wrap items-center gap-2 p-3 border-b border-line">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-3" />
          <label htmlFor="dt-search" className="sr-only">Search</label>
          <input id="dt-search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…" className="input pl-9" />
        </div>
        {toolbar}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-subtle/70 text-left text-ink-2">
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" aria-sort={sort?.key === c.key ? (sort.dir === 'asc' ? 'ascending' : 'descending') : undefined} className={`px-4 py-2.5 font-semibold whitespace-nowrap ${c.className ?? ''}`}>
                  {c.sortable === false ? (
                    c.label
                  ) : (
                    <button onClick={() => toggleSort(c.key)} className="inline-flex items-center gap-1 hover:text-ink min-h-[32px]">
                      {c.label}
                      {sort?.key === c.key && (sort.dir === 'asc' ? <ArrowUp className="w-3.5 h-3.5" /> : <ArrowDown className="w-3.5 h-3.5" />)}
                    </button>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {view.map((r) => (
              <tr key={r.id} onClick={onRowClick ? () => onRowClick(r) : undefined} className={onRowClick ? 'cursor-pointer hover:bg-subtle/60 transition-colors' : ''}>
                {columns.map((c) => (
                  <td key={c.key} className={`px-4 py-3 text-ink align-middle ${c.className ?? ''}`}>
                    {c.render ? c.render(r) : r[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (empty ?? <Empty title={q ? 'No matches' : 'Nothing here yet'} />)}
      </div>
      <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-t border-line text-xs text-ink-3">
        <span className="num">
          {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
        </span>
        {pages > 1 && (
          <div className="flex items-center gap-1">
            <button disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="w-9 h-9 grid place-items-center rounded-lg hover:bg-subtle disabled:opacity-40" aria-label="Previous page">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="num px-1">
              {page + 1} / {pages}
            </span>
            <button disabled={page >= pages - 1} onClick={() => setPage((p) => p + 1)} className="w-9 h-9 grid place-items-center rounded-lg hover:bg-subtle disabled:opacity-40" aria-label="Next page">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

/* --------------------------------- Forms --------------------------------- */
export function BiInput({ id, label, value, onChange, multiline = false, rows = 3, required = false }) {
  const v = value && typeof value === 'object' ? value : { bn: '', en: value ?? '' }
  const Tag = multiline ? 'textarea' : 'input'
  return (
    <fieldset>
      <legend className="label">
        {label} {required && <span className="text-red-500">*</span>}
      </legend>
      <div className="grid sm:grid-cols-2 gap-2">
        {[
          ['bn', 'বাংলা'],
          ['en', 'English'],
        ].map(([k, l]) => (
          <div key={k} className="relative">
            <span className="absolute right-2 top-2 text-[10px] font-bold uppercase text-ink-3 pointer-events-none">{l}</span>
            <Tag id={`${id}-${k}`} aria-label={`${label} (${l})`} rows={multiline ? rows : undefined} className={`input pr-14 ${multiline ? 'py-2.5' : ''}`} value={v[k] ?? ''} onChange={(e) => onChange({ ...v, [k]: e.target.value })} lang={k} />
          </div>
        ))}
      </div>
    </fieldset>
  )
}

function TagsInput({ id, value = [], onChange }) {
  const [draft, setDraft] = useState('')
  const add = () => {
    const tag = draft.trim().toLowerCase().replace(/\s+/g, '-')
    if (tag && !value.includes(tag)) onChange([...value, tag])
    setDraft('')
  }
  return (
    <div className="input flex flex-wrap items-center gap-1.5 py-1.5 h-auto">
      {value.map((tag) => (
        <span key={tag} className="chip bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200">
          {tag}
          <button type="button" onClick={() => onChange(value.filter((x) => x !== tag))} aria-label={`Remove ${tag}`} className="ml-0.5 hover:text-red-600">
            <X className="w-3 h-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault()
            add()
          }
        }}
        onBlur={add}
        placeholder="Add tag…"
        className="flex-1 min-w-[80px] bg-transparent outline-none text-sm"
      />
    </div>
  )
}

/**
 * fields: [{ key, label, type: text|textarea|number|select|bi|bitextarea|toggle|tags|phone|url, options?, required?, help?, span? }]
 */
export function SchemaForm({ fields, value, onChange, errors = {} }) {
  const set = (k, v) => onChange({ ...value, [k]: v })
  return (
    <div className="grid sm:grid-cols-2 gap-4">
      {fields.map((f) => {
        const id = `f-${f.key}`
        const wide = f.span === 2 || ['bi', 'bitextarea', 'textarea', 'tags'].includes(f.type)
        let control
        if (f.type === 'bi' || f.type === 'bitextarea') {
          control = <BiInput id={id} label={f.label} value={value[f.key]} onChange={(v) => set(f.key, v)} multiline={f.type === 'bitextarea'} required={f.required} />
        } else if (f.type === 'toggle') {
          control = (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-line px-3.5 min-h-[44px]">
              <span className="text-sm font-medium text-ink-2">{f.label}</span>
              <Toggle checked={Boolean(value[f.key])} onChange={(v) => set(f.key, v)} label={f.label} />
            </div>
          )
        } else {
          const input =
            f.type === 'textarea' ? (
              <textarea id={id} rows={4} className="input py-2.5" value={value[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} />
            ) : f.type === 'select' ? (
              <select id={id} className="input" value={value[f.key] ?? ''} onChange={(e) => set(f.key, f.numeric ? +e.target.value : e.target.value)}>
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : f.type === 'tags' ? (
              <TagsInput id={id} value={value[f.key] ?? []} onChange={(v) => set(f.key, v)} />
            ) : (
              <input
                id={id}
                type={f.type === 'number' ? 'number' : f.type === 'phone' ? 'tel' : f.type === 'url' ? 'text' : 'text'}
                inputMode={f.type === 'phone' ? 'tel' : f.type === 'number' ? 'decimal' : undefined}
                step={f.type === 'number' ? 'any' : undefined}
                className={`input ${f.mono ? 'font-mono' : ''}`}
                value={value[f.key] ?? ''}
                onChange={(e) => set(f.key, f.type === 'number' ? (e.target.value === '' ? '' : +e.target.value) : e.target.value)}
                aria-invalid={Boolean(errors[f.key])}
              />
            )
          control = (
            <div>
              <label htmlFor={id} className="label">
                {f.label} {f.required && <span className="text-red-500">*</span>}
              </label>
              {input}
            </div>
          )
        }
        return (
          <div key={f.key} className={wide ? 'sm:col-span-2' : ''}>
            {control}
            {f.help && <p className="text-xs text-ink-3 mt-1">{f.help}</p>}
            {errors[f.key] && (
              <p role="alert" className="text-xs text-red-600 mt-1">
                {errors[f.key]}
              </p>
            )}
          </div>
        )
      })}
    </div>
  )
}

/** Drawer with a SchemaForm for create/edit. validate(value) -> errors object */
export function EditDrawer({ open, onClose, title, fields, initial, onSave, onDelete, deleteWhat, validate, extra }) {
  const [value, setValue] = useState(initial)
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    setValue(initial)
    setErrors({})
  }, [initial])
  const save = async () => {
    const errs = validate?.(value) ?? {}
    setErrors(errs)
    if (Object.keys(errs).length) {
      document.getElementById(`f-${Object.keys(errs)[0]}`)?.focus()
      return
    }
    setBusy(true)
    try {
      await onSave(value)
      onClose()
    } catch {
      /* toast already shown */
    } finally {
      setBusy(false)
    }
  }
  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={title}
      footer={
        <>
          {onDelete && (
            <span className="mr-auto">
              <ConfirmDelete what={deleteWhat} onConfirm={async () => (await onDelete(), onClose())} />
            </span>
          )}
          <button className="btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={save} disabled={busy}>
            {busy && <Loader2 className="w-4 h-4 animate-spin" />} Save
          </button>
        </>
      }
    >
      {value && <SchemaForm fields={fields} value={value} onChange={setValue} errors={errors} />}
      {extra && value && extra(value)}
    </Drawer>
  )
}

export function Badge({ children, tone = 'slate' }) {
  const map = {
    green: 'bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200',
    amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
    red: 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-300',
    sky: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
    violet: 'bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
    slate: 'bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-300',
  }
  return <span className={`chip whitespace-nowrap ${map[tone]}`}>{children}</span>
}
