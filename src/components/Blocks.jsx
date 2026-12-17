import { Link } from 'react-router-dom'
import { ArrowRight, CheckCircle2 } from 'lucide-react'
import { useLang } from '../context/AppContext'

const safeSrc = (s) => (typeof s === 'string' && (/^\/(?!\/)/.test(s) || /^https:\/\//i.test(s) || /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(s)) ? s : '')
const safeHref = (h) => (typeof h === 'string' && (/^\/(?!\/)/.test(h) || /^https?:\/\//i.test(h)) ? h : '')

function Cta({ href, children, className }) {
  const h = safeHref(href)
  if (!h) return null
  return h.startsWith('/') ? (
    <Link to={h} className={className}>{children}</Link>
  ) : (
    <a href={h} target="_blank" rel="noreferrer" className={className}>{children}</a>
  )
}

/** Renders page-builder blocks: hero | text | image | features | cta */
export function Block({ b }) {
  const { t } = useLang()
  const tt = (x) => (x ? t(x) : '')
  switch (b.type) {
    case 'hero': {
      const img = safeSrc(b.image)
      return (
        <section className="relative overflow-hidden rounded-3xl bg-brand-900 text-white">
          {img && <img src={img} alt="" className="absolute inset-0 w-full h-full object-cover opacity-50" />}
          <div className="absolute inset-0 bg-gradient-to-r from-brand-950/90 to-brand-900/30" />
          <div className="relative px-6 sm:px-10 py-14 sm:py-20 max-w-3xl">
            <h1 className="text-3xl sm:text-5xl font-extrabold text-balance">{tt(b.title)}</h1>
            {b.body && <p className="mt-4 text-lg text-brand-50/90 whitespace-pre-line">{tt(b.body)}</p>}
            {b.label && <Cta href={b.href} className="btn mt-6 bg-white text-brand-800 hover:bg-brand-50 !min-h-[48px] !px-6">{tt(b.label)} <ArrowRight className="w-4 h-4" /></Cta>}
          </div>
        </section>
      )
    }
    case 'text':
      return (
        <section className="max-w-3xl">
          {b.title && <h2 className="text-2xl sm:text-3xl font-bold text-ink">{tt(b.title)}</h2>}
          <p className="mt-3 text-ink-2 leading-relaxed whitespace-pre-line">{tt(b.body)}</p>
        </section>
      )
    case 'image': {
      const img = safeSrc(b.image)
      return img ? (
        <figure>
          <img src={img} alt={tt(b.title)} className="w-full max-h-[480px] object-cover rounded-2xl border border-line" loading="lazy" />
          {b.title && <figcaption className="text-sm text-ink-3 mt-2">{tt(b.title)}</figcaption>}
        </figure>
      ) : null
    }
    case 'features':
      return (
        <section>
          {b.title && <h2 className="text-2xl sm:text-3xl font-bold text-ink">{tt(b.title)}</h2>}
          <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(b.items ?? []).map((it, i) => (
              <div key={i} className="card p-5">
                <CheckCircle2 className="w-6 h-6 text-brand-600" />
                <h3 className="mt-2 font-bold text-ink text-lg">{tt(it.title)}</h3>
                <p className="text-sm text-ink-2 mt-1">{tt(it.body)}</p>
              </div>
            ))}
          </div>
        </section>
      )
    case 'cta':
      return (
        <section className="card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 bg-gradient-to-br from-brand-50 to-surface dark:from-brand-950/40">
          <div>
            <h2 className="text-2xl font-bold text-brand-900 dark:text-white">{tt(b.title)}</h2>
            {b.body && <p className="text-ink-2 mt-1">{tt(b.body)}</p>}
          </div>
          {b.label && <Cta href={b.href} className="btn-primary !min-h-[48px] !px-6 shrink-0">{tt(b.label)} <ArrowRight className="w-4 h-4" /></Cta>}
        </section>
      )
    default:
      return null
  }
}

export default function Blocks({ blocks }) {
  return (
    <div className="space-y-10">
      {(blocks ?? []).map((b) => <Block key={b.id} b={b} />)}
    </div>
  )
}
