import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, ExternalLink, Eye, ImagePlus, LayoutTemplate, Loader2, Plus, Save } from 'lucide-react'
import { useToast } from '../../context/AppContext'
import { slugify, uid } from '../../shared/core'
import { Toggle } from '../../components/ui'
import Blocks from '../../components/Blocks'
import { Badge, BiInput, ConfirmDelete, Empty, PageHead, timeAgo, useAdminDb } from './kit'
import { ListEditor } from './ContentEditor'

const E = () => ({ bn: '', en: '' })
const BLOCK_TYPES = {
  hero: { label: 'Hero banner', make: () => ({ type: 'hero', title: E(), body: E(), image: '/images/paddy-harvest.jpg', label: E(), href: '' }) },
  text: { label: 'Text', make: () => ({ type: 'text', title: E(), body: E() }) },
  image: { label: 'Image', make: () => ({ type: 'image', title: E(), image: '' }) },
  features: { label: 'Feature cards', make: () => ({ type: 'features', title: E(), items: [{ title: E(), body: E() }] }) },
  cta: { label: 'Call to action', make: () => ({ type: 'cta', title: E(), body: E(), label: E(), href: '/contact' }) },
}

/** Read an image file, shrink it to ≤1600px and return a JPEG data URL. */
function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) return reject(new Error('not-image'))
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const scale = Math.min(1, 1600 / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * scale)
      c.height = Math.round(img.height * scale)
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(url)
      resolve(c.toDataURL('image/jpeg', 0.8))
    }
    img.onerror = () => reject(new Error('bad-image'))
    img.src = url
  })
}

function ImageField({ id, value, onChange }) {
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const upload = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    try {
      onChange(await fileToDataUrl(file))
    } catch {
      toast('Please choose a JPG, PNG or WebP image.', 'error')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div>
      <label htmlFor={id} className="label">Image</label>
      <div className="flex gap-2">
        <input id={id} className="input font-mono text-xs" value={value?.startsWith('data:') ? '(uploaded image)' : value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder="/images/flood.jpg or https://…" readOnly={value?.startsWith('data:')} />
        <label className="btn-outline shrink-0 cursor-pointer">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />} Upload
          <input type="file" accept="image/*" className="sr-only" onChange={upload} />
        </label>
      </div>
      {value && <img src={value} alt="" className="mt-2 h-24 rounded-lg object-cover border border-line" />}
      {value?.startsWith('data:') && <button type="button" onClick={() => onChange('')} className="text-xs text-red-600 mt-1">Remove image</button>}
    </div>
  )
}

function BlockFields({ b, set, i }) {
  const f = (k) => (v) => set({ ...b, [k]: v })
  return (
    <div className="space-y-3">
      {'title' in b && <BiInput id={`b${i}-t`} label={b.type === 'image' ? 'Caption' : 'Heading'} value={b.title} onChange={f('title')} />}
      {'body' in b && <BiInput id={`b${i}-b`} label="Text" value={b.body} onChange={f('body')} multiline rows={b.type === 'text' ? 5 : 2} />}
      {'image' in b && <ImageField id={`b${i}-img`} value={b.image} onChange={f('image')} />}
      {b.type === 'features' && (
        <ListEditor
          items={b.items}
          onChange={f('items')}
          blank={{ title: E(), body: E() }}
          addLabel="Add card"
          itemLabel={(j) => `Card ${j + 1}`}
          renderItem={(it, setIt, j) => (
            <div className="space-y-2">
              <BiInput id={`b${i}-c${j}-t`} label="Title" value={it.title} onChange={(v) => setIt({ ...it, title: v })} />
              <BiInput id={`b${i}-c${j}-b`} label="Text" value={it.body} onChange={(v) => setIt({ ...it, body: v })} />
            </div>
          )}
        />
      )}
      {'label' in b && (
        <div className="grid sm:grid-cols-[1fr_200px] gap-3 items-start">
          <BiInput id={`b${i}-l`} label="Button label" value={b.label} onChange={f('label')} />
          <div>
            <label htmlFor={`b${i}-h`} className="label">Button link</label>
            <input id={`b${i}-h`} className="input font-mono text-xs" value={b.href} onChange={(e) => f('href')(e.target.value)} placeholder="/contact" />
          </div>
        </div>
      )}
    </div>
  )
}

function PageEditor({ page, onBack }) {
  const { update, remove } = useAdminDb()
  const toast = useToast()
  const [draft, setDraft] = useState(page)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [preview, setPreview] = useState(false)
  useEffect(() => setDraft(page), [page])
  const dirty = JSON.stringify(draft) !== JSON.stringify(page)
  const set = (k) => (v) => setDraft((d) => ({ ...d, [k]: v }))

  const save = async () => {
    if (!draft.title.en && !draft.title.bn) return setErr('Give the page a title.')
    setErr('')
    setBusy(true)
    try {
      await update('pages', draft.id, { ...draft, slug: slugify(draft.slug), blocks: draft.blocks.map((b) => (b.id ? b : { ...b, id: uid('b') })) })
      toast(draft.published ? 'Page saved and live.' : 'Draft saved.')
    } catch (e) {
      if (e.message === 'duplicate-slug') setErr('Another page already uses this address.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-5">
        <button onClick={onBack} className="btn-ghost"><ArrowLeft className="w-4 h-4" /> All pages</button>
        <h1 className="text-xl font-bold text-ink mr-auto truncate">{draft.title.en || draft.title.bn || 'Untitled'}</h1>
        <button onClick={() => setPreview((p) => !p)} className="btn-outline xl:hidden"><Eye className="w-4 h-4" /> {preview ? 'Edit' : 'Preview'}</button>
        {page.published && <Link to={`/p/${page.slug}`} target="_blank" className="btn-outline"><ExternalLink className="w-4 h-4" /> Open</Link>}
        <ConfirmDelete what="page" onConfirm={async () => (await remove('pages', page.id), onBack())} />
        <button onClick={save} disabled={!dirty || busy} className="btn-primary">{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} {dirty ? 'Save' : 'Saved'}</button>
      </div>
      {err && <p role="alert" className="text-sm text-red-600 mb-3">{err}</p>}

      <div className="grid xl:grid-cols-2 gap-5 items-start">
        <div className={`space-y-5 ${preview ? 'hidden xl:block' : ''}`}>
          <section className="card p-5 space-y-4">
            <BiInput id="pg-title" label="Page title" value={draft.title} onChange={set('title')} required />
            <div>
              <label htmlFor="pg-slug" className="label">Address</label>
              <div className="flex items-center rounded-xl border border-line overflow-hidden focus-within:ring-4 focus-within:ring-brand-500/15 focus-within:border-brand-500">
                <span className="px-3 text-sm text-ink-3 bg-subtle self-stretch grid place-items-center">/p/</span>
                <input id="pg-slug" className="flex-1 bg-surface px-3 min-h-[44px] text-sm font-mono outline-none" value={draft.slug} onChange={(e) => set('slug')(e.target.value)} onBlur={() => set('slug')(slugify(draft.slug))} />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="flex items-center justify-between gap-3 rounded-xl border border-line px-3.5 min-h-[44px]">
                <span className="text-sm font-medium text-ink-2">Published</span>
                <Toggle checked={draft.published} onChange={set('published')} label="Published" />
              </div>
              <div className="flex items-center justify-between gap-3 rounded-xl border border-line px-3.5 min-h-[44px]">
                <span className="text-sm font-medium text-ink-2">Show in top menu</span>
                <Toggle checked={draft.inNav} onChange={set('inNav')} label="Show in menu" />
              </div>
            </div>
          </section>

          <section className="card p-5">
            <h2 className="section-title mb-4">Blocks</h2>
            <ListEditor
              items={draft.blocks}
              onChange={set('blocks')}
              blank={BLOCK_TYPES.text.make()}
              addLabel="Add text block"
              itemLabel={(i, b) => `${i + 1}. ${BLOCK_TYPES[b.type]?.label ?? b.type}`}
              renderItem={(b, setB, i) => <BlockFields b={b} set={setB} i={i} />}
            />
            <div className="mt-3 flex flex-wrap gap-2">
              <span className="text-xs text-ink-3 self-center">Add:</span>
              {Object.entries(BLOCK_TYPES).map(([k, v]) => (
                <button key={k} onClick={() => set('blocks')([...draft.blocks, { id: uid('b'), ...v.make() }])} className="chip !py-1.5 !px-3 border border-line text-ink-2 hover:bg-subtle">
                  <Plus className="w-3 h-3" /> {v.label}
                </button>
              ))}
            </div>
          </section>
        </div>

        <section className={`card p-4 xl:sticky xl:top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto scrollbar-thin ${preview ? '' : 'hidden xl:block'}`} aria-label="Live preview">
          <p className="text-xs font-bold uppercase tracking-wide text-ink-3 mb-3">Live preview</p>
          {draft.blocks.length ? <Blocks blocks={draft.blocks.map((b, i) => ({ id: b.id ?? i, ...b }))} /> : <Empty title="Add a block to start" />}
        </section>
      </div>
    </div>
  )
}

export default function Pages() {
  const { db, create } = useAdminDb()
  const [openId, setOpenId] = useState(null)
  const page = db.pages.find((p) => p.id === openId)
  if (page) return <PageEditor page={page} onBack={() => setOpenId(null)} />

  const newPage = async () => {
    const p = await create('pages', { title: { bn: 'নতুন পেজ', en: 'New page' }, slug: `new-page-${db.pages.length + 1}`, published: false, inNav: false, blocks: [{ id: uid('b'), ...BLOCK_TYPES.hero.make() }, { id: uid('b'), ...BLOCK_TYPES.text.make() }] })
    setOpenId(p.id)
  }

  return (
    <div>
      <PageHead title="Pages" sub="Build extra pages — pilot stories, partner pages, announcements — from simple blocks." actions={<button onClick={newPage} className="btn-primary"><Plus className="w-4 h-4" /> New page</button>} />
      {db.pages.length === 0 ? (
        <div className="card"><Empty title="No custom pages yet"><button onClick={newPage} className="btn-primary mt-2"><Plus className="w-4 h-4" /> Create the first page</button></Empty></div>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {db.pages.map((p) => (
            <button key={p.id} onClick={() => setOpenId(p.id)} className="card p-5 text-left hover:shadow-lift hover:-translate-y-0.5 transition">
              <div className="flex items-start justify-between gap-2">
                <LayoutTemplate className="w-6 h-6 text-brand-600" />
                <div className="flex gap-1">
                  {p.inNav && <Badge tone="sky">menu</Badge>}
                  <Badge tone={p.published ? 'green' : 'amber'}>{p.published ? 'live' : 'draft'}</Badge>
                </div>
              </div>
              <h2 className="mt-3 font-bold text-ink">{p.title.en || p.title.bn}</h2>
              <p className="text-xs text-ink-3 font-mono mt-0.5">/p/{p.slug}</p>
              <p className="text-xs text-ink-3 mt-2">{p.blocks.length} blocks · updated {timeAgo(p.updatedAt)}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
