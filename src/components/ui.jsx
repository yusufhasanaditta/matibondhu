import { useEffect, useId, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Cloud, CloudLightning, CloudRain, CloudSun, Sun, X } from 'lucide-react'
import { useLang } from '../context/AppContext'

/* --------------------------------- Logo --------------------------------- */
export function LeafMark({ className = 'w-10 h-10' }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`lg1${id}`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#17773F" />
          <stop offset="1" stopColor="#7CC243" />
        </linearGradient>
        <linearGradient id={`lg2${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#23894A" />
          <stop offset="1" stopColor="#0F4F2B" />
        </linearGradient>
      </defs>
      <path d="M17 44C11 30 16 12 42 4c-1 20-9 34-25 40z" fill={`url(#lg1${id})`} />
      <path d="M17 44c3-11 10-21 20-30" stroke="#fff" strokeOpacity=".75" strokeWidth="1.8" fill="none" strokeLinecap="round" />
      <path d="M15 45C6 38 3 26 8 16c7 8 10 19 7 29z" fill={`url(#lg2${id})`} />
    </svg>
  )
}

export function Logo({ dark = false, size = 'md', to = '/' }) {
  const s = { sm: ['w-8 h-8', 'text-lg', 'text-[11px]'], md: ['w-10 h-10', 'text-[22px]', 'text-[13px]'], lg: ['w-14 h-14', 'text-3xl', 'text-base'] }[size]
  return (
    <Link to={to} className="flex items-center gap-2 shrink-0" aria-label="MatiBondhu home">
      <LeafMark className={s[0]} />
      <span className="flex flex-col">
        <span className={`block font-display font-extrabold leading-[1.1] ${s[1]} ${dark ? 'text-white' : 'text-brand-800 dark:text-white'}`}>মাটিবন্ধু</span>
        <span className={`block font-semibold leading-none ${s[2]} ${dark ? 'text-brand-100' : 'text-brand-700 dark:text-brand-200'}`}>MatiBondhu</span>
      </span>
    </Link>
  )
}

/* ---------------------------- Tone utilities ----------------------------- */
export const TONES = {
  green: { solid: 'bg-brand-600 text-white', soft: 'bg-brand-50 text-brand-600 dark:bg-brand-900/50 dark:text-brand-300' },
  red: { solid: 'bg-red-500 text-white', soft: 'bg-red-50 text-red-500 dark:bg-red-500/15 dark:text-red-300' },
  amber: { solid: 'bg-amber-500 text-white', soft: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300' },
  orange: { solid: 'bg-orange-500 text-white', soft: 'bg-orange-50 text-orange-500 dark:bg-orange-500/15 dark:text-orange-300' },
  sky: { solid: 'bg-sky-500 text-white', soft: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-300' },
  blue: { solid: 'bg-blue-600 text-white', soft: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300' },
  violet: { solid: 'bg-violet-500 text-white', soft: 'bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300' },
  rose: { solid: 'bg-rose-500 text-white', soft: 'bg-rose-50 text-rose-500 dark:bg-rose-500/15 dark:text-rose-300' },
  brown: { solid: 'bg-soil-500 text-white', soft: 'bg-amber-100/60 text-soil-500 dark:bg-amber-900/30 dark:text-amber-200' },
  slate: { solid: 'bg-slate-500 text-white', soft: 'bg-slate-100 text-slate-500 dark:bg-slate-500/15 dark:text-slate-300' },
}

export function IconBadge({ icon: Icon, tone = 'green', variant = 'solid', size = 'md', className = '' }) {
  const sz = { xs: 'w-7 h-7 [&>svg]:w-3.5 [&>svg]:h-3.5', sm: 'w-9 h-9 [&>svg]:w-[18px] [&>svg]:h-[18px]', md: 'w-11 h-11 [&>svg]:w-5 [&>svg]:h-5', lg: 'w-14 h-14 [&>svg]:w-7 [&>svg]:h-7', xl: 'w-16 h-16 [&>svg]:w-8 [&>svg]:h-8' }[size]
  return (
    <span className={`inline-flex items-center justify-center rounded-full shrink-0 ${TONES[tone][variant]} ${sz} ${className}`}>
      <Icon strokeWidth={2.1} />
    </span>
  )
}

/* ----------------------------- Card helpers ------------------------------ */
export function Card({ className = '', children, as: As = 'section', ...rest }) {
  return (
    <As className={`card ${className}`} {...rest}>
      {children}
    </As>
  )
}

export function CardHeader({ icon: Icon, title, extra, action, className = '' }) {
  return (
    <div className={`flex items-center justify-between gap-3 mb-3 ${className}`}>
      <h2 className="section-title min-w-0">
        {Icon && <Icon className="w-[18px] h-[18px] text-brand-600 dark:text-brand-300 shrink-0" strokeWidth={2.2} />}
        <span className="truncate">{title}</span>
        {extra}
      </h2>
      {action}
    </div>
  )
}

export function ViewAll({ to, children }) {
  const { t } = useLang()
  const content = (
    <>
      {children ?? t('সব দেখুন', 'View All')} <ArrowRight className="w-3.5 h-3.5" />
    </>
  )
  return to ? (
    <Link to={to} className="link-arrow shrink-0">
      {content}
    </Link>
  ) : (
    <span className="link-arrow shrink-0">{content}</span>
  )
}

export function LiveDot({ label }) {
  const { t } = useLang()
  return (
    <span className="chip bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200">
      <span className="relative flex w-2 h-2">
        <span className="absolute inset-0 rounded-full bg-brand-500 animate-ring" />
        <span className="relative w-2 h-2 rounded-full bg-brand-500" />
      </span>
      {label ?? t('লাইভ', 'Live')}
    </span>
  )
}

export function StatusPill({ status }) {
  const { t } = useLang()
  const map = {
    optimal: ['bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200', t('স্বাভাবিক', 'Optimal')],
    normal: ['bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200', t('স্বাভাবিক', 'Normal')],
    good: ['bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200', t('ভালো', 'Good')],
    low: ['bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300', t('কম', 'Low')],
    high: ['bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-300', t('বেশি', 'High')],
    online: ['bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200', t('অনলাইন', 'Online')],
    offline: ['bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-300', t('অফলাইন', 'Offline')],
  }
  const [cls, label] = map[status] ?? map.normal
  return (
    <span className={`chip ${cls}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${status === 'offline' || status === 'high' ? 'bg-red-500' : status === 'low' ? 'bg-amber-500' : 'bg-brand-500'}`} />
      {label}
    </span>
  )
}

export const LEVEL = {
  watch: { tone: 'sky', label: { bn: 'নজরদারি', en: 'Watch' }, cls: 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300' },
  warning: { tone: 'amber', label: { bn: 'সতর্কতা', en: 'Warning' }, cls: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300' },
  danger: { tone: 'red', label: { bn: 'বিপদ', en: 'Danger' }, cls: 'bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-300' },
}

/* ------------------------------- Controls -------------------------------- */
export function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 ${checked ? 'bg-brand-600' : 'bg-slate-300 dark:bg-slate-600'}`}
    >
      <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${checked ? 'translate-x-[22px]' : 'translate-x-0.5'}`} />
    </button>
  )
}

/** Segmented tabs. items: [{ value, label, icon? }] */
export function Tabs({ items, value, onChange, className = '', size = 'md' }) {
  return (
    <div role="tablist" className={`flex gap-1 overflow-x-auto no-scrollbar ${className}`}>
      {items.map((it) => {
        const active = it.value === value
        const Icon = it.icon
        return (
          <button
            key={it.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(it.value)}
            className={`shrink-0 inline-flex items-center gap-2 rounded-xl font-semibold transition-all duration-200 ${size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm min-h-[40px]'} ${
              active ? 'bg-brand-600 text-white shadow-sm' : 'text-ink-2 hover:bg-subtle hover:text-ink'
            }`}
          >
            {Icon && <Icon className="w-4 h-4" />}
            {it.label}
          </button>
        )
      })}
    </div>
  )
}

export function Select({ value, onChange, options, className = '', icon: Icon, ariaLabel }) {
  return (
    <div className={`relative ${className}`}>
      {Icon && <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-600 pointer-events-none" />}
      <select
        aria-label={ariaLabel}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`input appearance-none pr-9 cursor-pointer ${Icon ? 'pl-9' : ''}`}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <svg className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-3 pointer-events-none" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.17l3.71-3.94a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
      </svg>
    </div>
  )
}

/* --------------------------------- Modal --------------------------------- */
export function Modal({ open, onClose, title, children, size = 'md', hideClose = false }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    ref.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [open, onClose])

  if (!open) return null
  const w = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl' }[size]
  return (
    <div className="fixed inset-0 z-[1100] flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-label={typeof title === 'string' ? title : undefined}>
      <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px] animate-[rise_.2s_ease-out]" onClick={onClose} />
      <div ref={ref} tabIndex={-1} className={`relative w-full ${w} bg-surface rounded-t-3xl sm:rounded-3xl shadow-2xl max-h-[92dvh] overflow-y-auto scrollbar-thin animate-rise outline-none`}>
        {(title || !hideClose) && (
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 pt-5 pb-3 bg-surface">
            <h3 className="font-semibold text-lg text-ink">{title}</h3>
            {!hideClose && (
              <button onClick={onClose} className="w-9 h-9 grid place-items-center rounded-full hover:bg-subtle text-ink-2" aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        )}
        <div className="px-5 pb-5">{children}</div>
      </div>
    </div>
  )
}

/* -------------------------------- Weather -------------------------------- */
export function WeatherIcon({ kind, className = 'w-7 h-7' }) {
  const map = {
    sun: [Sun, 'text-amber-400'],
    partly: [CloudSun, 'text-amber-400'],
    cloud: [Cloud, 'text-slate-400'],
    rain: [CloudRain, 'text-sky-500'],
    storm: [CloudLightning, 'text-indigo-500'],
  }
  const [Icon, cls] = map[kind] ?? map.sun
  return <Icon className={`${className} ${cls}`} strokeWidth={1.9} />
}

/* ------------------------------ Gauge / ring ----------------------------- */
export function ArcGauge({ value, max = 100, label, sub, color = '#23894A' }) {
  const r = 52
  const c = Math.PI * r
  const pct = Math.min(1, value / max)
  return (
    <div className="relative w-40 h-24" role="img" aria-label={`${label}`}>
      <svg viewBox="0 0 128 72" className="w-full h-full">
        <path d="M12 66a52 52 0 01104 0" fill="none" stroke="rgb(var(--line))" strokeWidth="12" strokeLinecap="round" />
        <path
          d="M12 66a52 52 0 01104 0"
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${c * pct} ${c}`}
          className="transition-[stroke-dasharray] duration-700"
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">
        <div className="font-bold text-ink text-lg leading-tight">{label}</div>
        {sub && <div className="text-[11px] text-ink-3">{sub}</div>}
      </div>
    </div>
  )
}

export function Avatar({ initials = 'RU', size = 'md', className = '' }) {
  const s = { sm: 'w-9 h-9 text-xs', md: 'w-11 h-11 text-sm', lg: 'w-20 h-20 text-2xl', xl: 'w-24 h-24 text-3xl' }[size]
  return (
    <span className={`relative inline-grid place-items-center rounded-full bg-gradient-to-br from-amber-200 via-amber-300 to-soil-400 text-soil-600 font-bold ring-2 ring-white dark:ring-surface shadow ${s} ${className}`}>
      {initials}
    </span>
  )
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-xl bg-subtle ${className}`} />
}
