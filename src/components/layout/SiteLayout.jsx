import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { ArrowRight, Download, Megaphone, Menu, X } from 'lucide-react'
import { useLang } from '../../context/AppContext'
import { useStore } from '../../context/StoreContext'
import { Logo } from '../ui'
import { LangSwitch } from './AppLayout'
import CallModal from '../CallModal'

const links = [
  { to: '/', label: { bn: 'হোম', en: 'Home' }, end: true },
  { to: '/features', label: { bn: 'ফিচার', en: 'Features' } },
  { to: '/how-it-works', label: { bn: 'কীভাবে কাজ করে', en: 'How It Works' } },
  { to: '/hardware', label: { bn: 'হার্ডওয়্যার', en: 'Hardware' } },
  { to: '/roadmap', label: { bn: 'পরিকল্পনা', en: 'Plan' } },
  { to: '/about', label: { bn: 'আমাদের সম্পর্কে', en: 'About' } },
  { to: '/contact', label: { bn: 'যোগাযোগ', en: 'Contact' } },
]

function Announcement() {
  const { t } = useLang()
  const { announcement } = useStore().content
  const [hidden, setHidden] = useState(() => {
    try {
      return sessionStorage.getItem('mb-ann-hidden') === JSON.stringify(announcement.text)
    } catch {
      return false
    }
  })
  if (!announcement.enabled || hidden || !t(announcement.text)) return null
  const hide = () => {
    setHidden(true)
    try {
      sessionStorage.setItem('mb-ann-hidden', JSON.stringify(announcement.text))
    } catch {
      /* ignore */
    }
  }
  const link = /^\/(?!\/)/.test(announcement.link ?? '') ? announcement.link : null
  return (
    <div className="bg-brand-800 text-white text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center gap-3">
        <Megaphone className="w-4 h-4 text-leaf shrink-0" aria-hidden="true" />
        {link ? (
          <Link to={link} className="flex-1 hover:underline underline-offset-2">{t(announcement.text)} <ArrowRight className="inline w-3.5 h-3.5" /></Link>
        ) : (
          <p className="flex-1">{t(announcement.text)}</p>
        )}
        <button onClick={hide} className="w-8 h-8 grid place-items-center rounded-full hover:bg-white/10" aria-label={t('বন্ধ করুন', 'Dismiss')}>
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

function useNavLinks() {
  const { pages } = useStore()
  return [...links.slice(0, -1), ...pages.filter((p) => p.inNav).map((p) => ({ to: `/p/${p.slug}`, label: p.title })), links[links.length - 1]]
}

function Header() {
  const { t } = useLang()
  const navLinks = useNavLinks()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [pathname])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-surface/95 backdrop-blur shadow-sm' : 'bg-surface/80 backdrop-blur-sm'}`}>
      <div className="max-w-7xl mx-auto h-[72px] px-4 sm:px-6 flex items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Site" className="hidden xl:flex items-center">
          {navLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `relative px-3 py-2 text-[15px] font-medium transition-colors whitespace-nowrap ${
                  isActive ? 'text-brand-700 dark:text-brand-300 after:absolute after:left-3 after:right-3 after:-bottom-1 after:h-[2px] after:rounded-full after:bg-brand-600' : 'text-ink-2 hover:text-ink'
                }`
              }
            >
              {t(l.label)}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LangSwitch compact />
          <Link to="/download" className="hidden md:inline-flex btn-outline !rounded-full !px-4">
            <Download className="w-4 h-4" /> {t('ডাউনলোড', 'Download')}
          </Link>
          <Link to="/login" className="hidden sm:inline-flex btn-primary !rounded-full !px-5">
            {t('শুরু করুন', 'Get Started')} <ArrowRight className="w-4 h-4" />
          </Link>
          <button onClick={() => setOpen((o) => !o)} className="xl:hidden w-11 h-11 grid place-items-center rounded-full hover:bg-subtle" aria-label="Menu" aria-expanded={open}>
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="xl:hidden border-t border-line bg-surface px-4 py-3 space-y-1 animate-rise max-h-[calc(100dvh-72px)] overflow-y-auto">
          {[...navLinks, { to: '/download', label: { bn: 'ডাউনলোড', en: 'Download' } }, { to: '/connect', label: { bn: 'সেন্সর যুক্ত করুন', en: 'Connect sensor' } }].map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `block px-3 py-3 rounded-xl font-medium ${isActive ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200' : 'text-ink-2'}`}>
              {t(l.label)}
            </NavLink>
          ))}
          <Link to="/login" className="btn-primary w-full mt-2">
            {t('শুরু করুন', 'Get Started')} <ArrowRight className="w-4 h-4" />
          </Link>
        </nav>
      )}
    </header>
  )
}

export function SiteFooter() {
  const { t } = useLang()
  const { footer } = useStore().content
  return (
    <footer className="bg-gradient-to-b from-brand-800 to-brand-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid gap-6 md:grid-cols-[auto_1fr_auto] md:items-center">
        <div className="md:pr-8 md:border-r md:border-white/20">
          <Logo dark size="lg" />
        </div>
        <div className="text-sm text-brand-50/90 space-y-1">
          <p className="font-semibold text-white">{t('প্রকল্প প্রস্তাব ও বিল্ড ব্লুপ্রিন্ট', 'Project proposal & build blueprint')}</p>
          <p>{t(footer.line)}</p>
          <p>
            GP FutureMakers 2026 · {t('এআই ফর সোশ্যাল গুড', 'AI for Social Good')} ·{' '}
            <Link to="/privacy" className="underline underline-offset-2 hover:text-leaf">{t('গোপনীয়তা নীতি', 'Privacy')}</Link> ·{' '}
            <Link to="/about#credits" className="underline underline-offset-2 hover:text-leaf">{t('ছবির কৃতজ্ঞতা', 'Photo credits')}</Link> ·{' '}
            <Link to="/download" className="underline underline-offset-2 hover:text-leaf">{t('ডাউনলোড', 'Download')}</Link> ·{' '}
            <Link to="/connect" className="underline underline-offset-2 hover:text-leaf">{t('সেন্সর যুক্ত করুন', 'Connect sensor')}</Link> ·{' '}
            <Link to="/admin" className="underline underline-offset-2 hover:text-leaf">{t('অ্যাডমিন', 'Admin')}</Link>
          </p>
        </div>
        <p className="font-script text-2xl leading-tight text-brand-100 -rotate-6 md:text-right">
          Technology
          <br />
          for a greener
          <br />
          Bangladesh.
        </p>
      </div>
    </footer>
  )
}

export default function SiteLayout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <div className="min-h-dvh flex flex-col bg-[#FAFBF6] dark:bg-page">
      <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[2000] btn-primary">
        Skip to content
      </a>
      <Announcement />
      <Header />
      <main id="content" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
      <CallModal />
    </div>
  )
}
