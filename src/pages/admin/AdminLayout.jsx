import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  BellRing, BookCheck, Cpu, Database, Download, ExternalLink, Eye, EyeOff, FileText, KeyRound, LayoutDashboard, LayoutTemplate, Loader2, LogOut, Menu, Moon, PhoneCall, Sun, UserRound, Users, X,
} from 'lucide-react'
import { useTheme } from '../../context/AppContext'
import { useStore } from '../../context/StoreContext'
import { hasToken, login, logout } from '../../services/backend'
import { Logo } from '../../components/ui'
import { AdminDbProvider, useAdminDb } from './kit'

const NAV = [
  ['Overview', [[LayoutDashboard, 'Dashboard', '/admin', true]]],
  ['CRM', [[Users, 'Farmers', '/admin/farmers'], [UserRound, 'Leads', '/admin/leads', false, 'leads'], [PhoneCall, 'Calls', '/admin/calls']]],
  ['Operations', [[BellRing, 'Alert broadcast', '/admin/broadcast'], [Cpu, 'Devices', '/admin/devices'], [BookCheck, 'Knowledge base', '/admin/knowledge']]],
  ['Website', [[FileText, 'Site content', '/admin/content'], [LayoutTemplate, 'Pages', '/admin/pages'], [Download, 'Downloads', '/admin/downloads']]],
  ['System', [[Database, 'Data & settings', '/admin/settings']]],
]

function LoginScreen({ onDone }) {
  const { mode } = useStore()
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setErr('')
    try {
      await login(pw)
      onDone()
    } catch (e2) {
      setErr(e2.message === 'too-many-attempts' ? 'Too many attempts. Wait a minute and try again.' : 'Wrong password.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="min-h-dvh grid place-items-center bg-page px-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-6"><Logo /></div>
        <form onSubmit={submit} className="card p-6 space-y-4">
          <div>
            <h1 className="text-xl font-bold text-ink flex items-center gap-2"><KeyRound className="w-5 h-5 text-brand-600" /> Admin sign in</h1>
            <p className="text-sm text-ink-2 mt-1">CRM, alerts, devices and website editor.</p>
          </div>
          <div>
            <label htmlFor="admin-pw" className="label">Password</label>
            <div className="relative">
              <input id="admin-pw" type={show ? 'text' : 'password'} autoComplete="current-password" className="input pr-11" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus aria-invalid={Boolean(err)} />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 grid place-items-center text-ink-3 hover:text-ink" aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {err && <p role="alert" className="text-xs text-red-600 mt-1">{err}</p>}
          </div>
          <button className="btn-primary w-full !min-h-[46px]" disabled={busy || !pw}>{busy && <Loader2 className="w-4 h-4 animate-spin" />} Sign in</button>
          {mode === 'local' && (
            <p className="text-xs text-ink-3 rounded-lg bg-subtle p-2.5">
              Demo mode (no server): data is saved in this browser only. Default password: <code className="font-mono text-ink">matibondhu2026</code>
            </p>
          )}
        </form>
        <Link to="/" className="block text-center text-sm text-ink-2 hover:text-ink mt-4">← Back to website</Link>
      </div>
    </div>
  )
}

function Sidebar({ onNavigate }) {
  const { db } = useAdminDb()
  const newLeads = db?.leads.filter((l) => l.stage === 'new').length ?? 0
  return (
    <nav aria-label="Admin" className="space-y-5">
      {NAV.map(([group, items]) => (
        <div key={group}>
          <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-brand-200/70">{group}</p>
          <ul className="mt-1.5 space-y-0.5">
            {items.map(([Icon, label, to, end, badge]) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  onClick={onNavigate}
                  className={({ isActive }) => `flex items-center gap-3 px-3 min-h-[42px] rounded-xl text-sm font-medium transition ${isActive ? 'bg-white/15 text-white' : 'text-brand-50/85 hover:bg-white/10 hover:text-white'}`}
                >
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span className="flex-1">{label}</span>
                  {badge === 'leads' && newLeads > 0 && <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-leaf text-brand-950 text-xs font-bold grid place-items-center num">{newLeads}</span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

function Shell({ onLogout }) {
  const { mode } = useStore()
  const { theme, setTheme } = useTheme()
  const { db, error, reload } = useAdminDb()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="min-h-dvh bg-page lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="hidden lg:flex flex-col sticky top-0 h-dvh bg-gradient-to-b from-brand-900 to-brand-950 px-3 py-5 overflow-y-auto scrollbar-thin">
        <div className="px-2 mb-6"><Logo dark to="/admin" /></div>
        <Sidebar />
      </aside>

      {open && (
        <div className="lg:hidden fixed inset-0 z-[1000]" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[280px] bg-gradient-to-b from-brand-900 to-brand-950 px-3 py-5 overflow-y-auto animate-[rise_.2s_ease-out]">
            <div className="flex items-center justify-between px-2 mb-6">
              <Logo dark to="/admin" />
              <button onClick={() => setOpen(false)} className="w-10 h-10 grid place-items-center rounded-full text-white hover:bg-white/10" aria-label="Close menu"><X className="w-5 h-5" /></button>
            </div>
            <Sidebar onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <div className="min-w-0 flex flex-col">
        <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur border-b border-line">
          <div className="h-16 px-4 sm:px-6 flex items-center gap-3">
            <button onClick={() => setOpen(true)} className="lg:hidden w-10 h-10 grid place-items-center rounded-full hover:bg-subtle" aria-label="Open menu"><Menu className="w-5 h-5" /></button>
            <span className="font-semibold text-ink hidden sm:block">MatiBondhu Admin</span>
            <span className={`chip ${mode === 'server' ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200' : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'}`} title={mode === 'server' ? 'Data is saved on the server and shared with all visitors' : 'No server found — data is saved in this browser only'}>
              <span className={`w-1.5 h-1.5 rounded-full ${mode === 'server' ? 'bg-brand-500' : 'bg-amber-500'}`} />
              {mode === 'server' ? 'Server' : 'Browser-only demo'}
            </span>
            <div className="ml-auto flex items-center gap-1">
              <button onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')} className="w-10 h-10 grid place-items-center rounded-full hover:bg-subtle text-ink-2" aria-label="Toggle dark mode">
                {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              <Link to="/" target="_blank" className="btn-ghost !min-h-[40px]"><ExternalLink className="w-4 h-4" /> <span className="hidden sm:inline">View site</span></Link>
              <button onClick={onLogout} className="btn-ghost !min-h-[40px]"><LogOut className="w-4 h-4" /> <span className="hidden sm:inline">Sign out</span></button>
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 max-w-[1400px] w-full">
          {error ? (
            <div className="card p-6 text-center">
              <p className="text-ink-2">Could not load data ({error}).</p>
              <button onClick={reload} className="btn-primary mt-3">Retry</button>
            </div>
          ) : db ? (
            <Outlet />
          ) : (
            <div className="min-h-[50vh] grid place-items-center"><Loader2 className="w-8 h-8 animate-spin text-ink-3" /></div>
          )}
        </main>
      </div>
    </div>
  )
}

export default function AdminLayout() {
  const [authed, setAuthed] = useState(hasToken)
  useEffect(() => {
    document.title = 'Admin · MatiBondhu'
    return () => {
      document.title = 'মাটিবন্ধু · MatiBondhu'
    }
  }, [])
  const onUnauthorized = useCallback(() => setAuthed(false), [])
  const doLogout = async () => {
    await logout()
    setAuthed(false)
  }
  if (!authed) return <LoginScreen onDone={() => setAuthed(true)} />
  return (
    <AdminDbProvider onUnauthorized={onUnauthorized}>
      <Shell onLogout={doLogout} />
    </AdminDbProvider>
  )
}
