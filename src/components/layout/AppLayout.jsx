import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Bell, ChevronDown, Headset, LogOut, Menu, MoreHorizontal, Moon, Phone, Sun, User, X } from 'lucide-react'
import { useLang, useTheme } from '../../context/AppContext'
import { useData } from '../../context/DataContext'
import { IMG, user, weatherNow } from '../../data/mock'
import { Avatar, LEVEL, Logo, WeatherIcon } from '../ui'
import { bottomNav, sideNav, topNav } from './nav'
import CallModal from '../CallModal'

export function LangSwitch({ compact = false, dark = false }) {
  const { lang, setLang } = useLang()
  return (
    <div className={`inline-flex rounded-full p-0.5 text-xs font-bold ${dark ? 'bg-white/10' : 'bg-subtle'}`} role="group" aria-label="Language">
      {[
        ['bn', compact ? 'বাং' : 'বাংলা'],
        ['en', compact ? 'EN' : 'English'],
      ].map(([code, label]) => (
        <button
          key={code}
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          className={`px-2.5 py-1 rounded-full transition ${lang === code ? 'bg-brand-600 text-white shadow' : dark ? 'text-brand-100' : 'text-ink-2 hover:text-ink'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

function ThemeButton() {
  const { theme, setTheme } = useTheme()
  const dark = theme === 'dark'
  return (
    <button
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      className="w-10 h-10 grid place-items-center rounded-full hover:bg-subtle text-ink-2"
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {dark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  )
}

function useClickOutside(onOutside) {
  const ref = useRef(null)
  useEffect(() => {
    const h = (e) => ref.current && !ref.current.contains(e.target) && onOutside()
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [onOutside])
  return ref
}

function NotificationMenu() {
  const { t } = useLang()
  const { alerts, unread, markAllRead, markRead } = useData()
  const [open, setOpen] = useState(false)
  const ref = useClickOutside(() => setOpen(false))
  const navigate = useNavigate()

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative w-10 h-10 grid place-items-center rounded-full hover:bg-subtle text-brand-800 dark:text-brand-200"
        aria-label={t(`বিজ্ঞপ্তি, ${unread}টি নতুন`, `Notifications, ${unread} unread`)}
        aria-expanded={open}
      >
        <Bell className="w-[22px] h-[22px]" fill="currentColor" strokeWidth={1.6} />
        {unread > 0 && (
          <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-bold grid place-items-center ring-2 ring-surface">{unread}</span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-[min(92vw,360px)] card shadow-lift z-50 animate-rise overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-line">
            <span className="font-semibold">{t('বিজ্ঞপ্তি', 'Notifications')}</span>
            <button onClick={markAllRead} className="text-xs font-semibold text-brand-600 hover:underline">
              {t('সব পড়া হয়েছে', 'Mark all read')}
            </button>
          </div>
          <ul className="max-h-80 overflow-y-auto scrollbar-thin">
            {alerts.slice(0, 5).map((a) => (
              <li key={a.id}>
                <button
                  onClick={() => {
                    markRead(a.id)
                    setOpen(false)
                    navigate(`/app/alerts?id=${a.id}`)
                  }}
                  className={`w-full text-left flex gap-3 px-4 py-3 hover:bg-subtle ${!a.read ? 'bg-brand-50/50 dark:bg-brand-900/20' : ''}`}
                >
                  <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${!a.read ? 'bg-red-500' : 'bg-transparent'}`} />
                  <span className="min-w-0">
                    <span className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-ink truncate">{t(a.title)}</span>
                      <span className={`chip !text-[10px] !py-0 ${LEVEL[a.level].cls}`}>{t(LEVEL[a.level].label)}</span>
                    </span>
                    <span className="block text-xs text-ink-2 line-clamp-2">{t(a.body)}</span>
                    <span className="block text-[11px] text-ink-3 mt-0.5">{t(a.time)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <Link to="/app/alerts" onClick={() => setOpen(false)} className="block text-center text-sm font-semibold text-brand-600 py-3 border-t border-line hover:bg-subtle">
            {t('সব সতর্কবার্তা দেখুন', 'View all alerts')}
          </Link>
        </div>
      )}
    </div>
  )
}

function UserMenu() {
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  const ref = useClickOutside(() => setOpen(false))
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2.5 rounded-full pl-1 pr-2 py-1 hover:bg-subtle" aria-expanded={open}>
        <Avatar size="sm" />
        <span className="hidden xl:block text-left leading-tight">
          <span className="block text-sm font-semibold text-ink">{t(user.name)}</span>
          <span className="block text-xs text-ink-3">{t(user.role)}</span>
        </span>
        <ChevronDown className="w-4 h-4 text-ink-2" />
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-56 card shadow-lift z-50 py-2 animate-rise">
          <Link to="/app/settings" onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-subtle">
            <User className="w-4 h-4 text-brand-600" /> {t('প্রোফাইল', 'Profile')}
          </Link>
          <div className="px-4 py-2.5">
            <LangSwitch />
          </div>
          <Link to="/" onClick={() => setOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10">
            <LogOut className="w-4 h-4" /> {t('লগ আউট', 'Log out')}
          </Link>
        </div>
      )}
    </div>
  )
}

function SideLinks({ onNavigate }) {
  const { t } = useLang()
  return (
    <nav aria-label="Main" className="space-y-1">
      {sideNav.map(({ to, end, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl text-[15px] font-medium transition-colors duration-200 ${
              isActive ? 'bg-brand-600 text-white shadow-md shadow-black/10' : 'text-brand-50/90 hover:bg-white/10 hover:text-white'
            }`
          }
        >
          <Icon className="w-5 h-5 shrink-0" strokeWidth={2.1} />
          {t(label)}
        </NavLink>
      ))}
    </nav>
  )
}

function SideWidgets() {
  const { t, n } = useLang()
  const { openCall } = useData()
  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-white/15 bg-white/5 p-4 flex items-center gap-3">
        <WeatherIcon kind="partly" className="w-11 h-11" />
        <div className="text-white leading-tight">
          <div className="text-xs text-brand-100/90">{t(weatherNow.place)}</div>
          <div className="text-2xl font-bold num">{n(weatherNow.temp)}°C</div>
          <div className="text-xs text-brand-100/90">{t(weatherNow.cond)}</div>
        </div>
      </div>
      <div className="rounded-2xl border border-white/15 bg-white/5 p-4">
        <div className="flex items-center gap-3">
          <span className="w-11 h-11 rounded-full border-2 border-white/80 grid place-items-center text-white shrink-0">
            <Headset className="w-5 h-5" />
          </span>
          <div className="leading-tight">
            <div className="text-sm font-semibold text-white">{t('সহায়তার প্রয়োজন?', 'Need Help?')}</div>
            <div className="text-xs text-brand-100/90">{t('আমাদের এআইকে কল করুন', 'Call our AI')}</div>
          </div>
        </div>
        <button onClick={() => openCall('outgoing')} className="btn w-full mt-3 bg-brand-500 hover:bg-brand-400 text-white">
          <Phone className="w-4 h-4" /> {t('কল করুন', 'Call Now')}
        </button>
      </div>
    </div>
  )
}

function Sidebar() {
  const { t } = useLang()
  return (
    <aside className="hidden lg:flex fixed top-[72px] left-0 bottom-0 w-[244px] flex-col bg-gradient-to-b from-brand-800 via-brand-900 to-brand-950 rounded-tr-[28px] overflow-hidden z-30">
      <div className="flex-1 overflow-y-auto no-scrollbar px-3 pt-5 pb-3 space-y-6">
        <SideLinks />
        <SideWidgets />
      </div>
      <div className="relative h-44 shrink-0 hidden [@media(min-height:960px)]:block">
        <img src={IMG.sowing} alt="" className="absolute inset-0 w-full h-full object-cover object-[40%_30%] opacity-60" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-900 via-brand-900/40 to-brand-950/95" />
        <div className="absolute bottom-4 left-4 right-4 text-white">
          <p className="font-semibold leading-snug">{t('"প্রতিটি কৃষকের ফোনে একজন বন্ধু"', '"A friend on every farmer\'s phone"')}</p>
          <p className="text-[11px] text-brand-100/80 mt-1">{t('সুস্থ মাটি · নিরাপদ কৃষক · সমৃদ্ধ ভবিষ্যৎ', 'Healthy Soil · Safe Farmers · Prosperous Future')}</p>
        </div>
      </div>
    </aside>
  )
}

function Topbar() {
  const { t } = useLang()
  return (
    <header className="hidden lg:flex fixed top-0 inset-x-0 h-[72px] z-40 bg-surface/95 backdrop-blur border-b border-line/60 items-center">
      <div className="w-[244px] pl-6 shrink-0">
        <Logo to="/app" />
      </div>
      <nav aria-label="Top" className="flex-1 flex items-center gap-1 px-4 overflow-x-auto no-scrollbar">
        {topNav.map(({ to, end, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `relative flex items-center gap-2 px-3 py-2 text-sm font-medium whitespace-nowrap rounded-lg transition-colors ${
                isActive ? 'text-brand-700 dark:text-brand-300 after:absolute after:left-3 after:right-3 after:-bottom-[15px] after:h-[3px] after:rounded-full after:bg-brand-600' : 'text-ink-2 hover:text-ink hover:bg-subtle'
              }`
            }
          >
            <Icon className="w-4 h-4" />
            {t(label)}
          </NavLink>
        ))}
      </nav>
      <div className="flex items-center gap-1 pr-5">
        <LangSwitch compact />
        <ThemeButton />
        <NotificationMenu />
        <UserMenu />
      </div>
    </header>
  )
}

function MobileHeader({ onMenu }) {
  return (
    <header className="lg:hidden sticky top-0 z-40 h-16 bg-surface/95 backdrop-blur border-b border-line/60 flex items-center justify-between px-4">
      <Logo to="/app" size="sm" />
      <div className="flex items-center gap-1">
        <LangSwitch compact />
        <NotificationMenu />
        <button onClick={onMenu} className="w-10 h-10 grid place-items-center rounded-full hover:bg-subtle text-brand-800 dark:text-brand-200" aria-label="Open menu">
          <Menu className="w-6 h-6" />
        </button>
      </div>
    </header>
  )
}

function MobileDrawer({ open, onClose }) {
  const { t } = useLang()
  if (!open) return null
  return (
    <div className="lg:hidden fixed inset-0 z-[1000]">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <aside className="absolute right-0 top-0 bottom-0 w-[86%] max-w-[320px] bg-gradient-to-b from-brand-800 to-brand-950 p-4 overflow-y-auto animate-[rise_.25s_ease-out] flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <Logo dark size="sm" to="/app" />
          <button onClick={onClose} className="w-10 h-10 grid place-items-center rounded-full bg-white/10 text-white" aria-label="Close menu">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex items-center gap-3 rounded-2xl bg-white/5 border border-white/10 p-3">
          <Avatar size="sm" />
          <div className="text-white leading-tight">
            <div className="font-semibold">{t(user.name)}</div>
            <div className="text-xs text-brand-100/80">{t(user.role)}</div>
          </div>
          <div className="ml-auto">
            <ThemeToggleDark />
          </div>
        </div>
        <SideLinks onNavigate={onClose} />
        <SideWidgets />
      </aside>
    </div>
  )
}

function ThemeToggleDark() {
  const { theme, setTheme } = useTheme()
  return (
    <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="w-9 h-9 grid place-items-center rounded-full bg-white/10 text-white" aria-label="Toggle theme">
      {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  )
}

function BottomNav({ onMore }) {
  const { t } = useLang()
  return (
    <nav aria-label="Bottom" className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-surface/95 backdrop-blur border-t border-line safe-bottom">
      <div className="grid grid-cols-5 h-[66px]">
        {bottomNav.map(({ to, end, icon: Icon, label, center }) =>
          center ? (
            <NavLink key={to} to={to} className="flex flex-col items-center justify-end pb-1.5 -mt-6" aria-label={t(label)}>
              {({ isActive }) => (
                <>
                  <span className={`w-14 h-14 rounded-full grid place-items-center text-white shadow-lg ring-4 ring-surface transition ${isActive ? 'bg-brand-700' : 'bg-brand-600'}`}>
                    <Icon className="w-7 h-7" />
                  </span>
                  <span className={`text-[11px] font-semibold mt-0.5 ${isActive ? 'text-brand-700 dark:text-brand-300' : 'text-ink-2'}`}>{t(label)}</span>
                </>
              )}
            </NavLink>
          ) : (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${isActive ? 'text-brand-700 dark:text-brand-300' : 'text-ink-2'}`}
            >
              <Icon className="w-[22px] h-[22px]" />
              {t(label)}
            </NavLink>
          ),
        )}
        <button onClick={onMore} className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold text-ink-2">
          <MoreHorizontal className="w-[22px] h-[22px]" />
          {t('আরও', 'More')}
        </button>
      </div>
    </nav>
  )
}

export function AppFooter() {
  const { t } = useLang()
  return (
    <footer className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-3 border-t border-line pt-4 pb-2">
      <span className="flex items-center gap-2">
        <span className="font-display font-bold text-brand-800 dark:text-brand-200 text-sm">মাটিবন্ধু</span>| MatiBondhu · GP FutureMakers 2026
      </span>
      <span className="flex gap-3">
        <Link to="/about" className="hover:text-brand-600">{t('সম্পর্কে', 'About')}</Link>
        <Link to="/privacy" className="hover:text-brand-600">{t('গোপনীয়তা', 'Privacy Policy')}</Link>
        <Link to="/contact" className="hover:text-brand-600">{t('যোগাযোগ', 'Contact')}</Link>
      </span>
      <span>© 2026 MatiBondhu</span>
    </footer>
  )
}

export default function AppLayout() {
  const [drawer, setDrawer] = useState(false)
  const { pathname } = useLocation()
  const mainRef = useRef(null)

  useEffect(() => {
    window.scrollTo(0, 0)
    setDrawer(false)
    mainRef.current?.focus({ preventScroll: true })
  }, [pathname])

  return (
    <div className="min-h-dvh bg-page">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[2000] btn-primary">
        Skip to content
      </a>
      <Topbar />
      <Sidebar />
      <MobileHeader onMenu={() => setDrawer(true)} />
      <MobileDrawer open={drawer} onClose={() => setDrawer(false)} />
      <main id="main" ref={mainRef} tabIndex={-1} className="outline-none lg:pl-[244px] lg:pt-[72px] pb-24 lg:pb-6">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-5 lg:px-6 pt-4 lg:pt-5">
          <Outlet />
          <AppFooter />
        </div>
      </main>
      <BottomNav onMore={() => setDrawer(true)} />
      <CallModal />
    </div>
  )
}
