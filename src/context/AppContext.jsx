import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react'

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯']

function readPref(key, fallback) {
  try {
    return localStorage.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}
function writePref(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* storage unavailable — preference stays in memory */
  }
}

/* ------------------------------ Language ------------------------------ */
const LangContext = createContext(null)

export function LangProvider({ children }) {
  const [lang, setLangState] = useState(() => readPref('mb-lang', 'bn'))

  const setLang = useCallback((l) => {
    setLangState(l)
    writePref('mb-lang', l)
  }, [])

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const value = useMemo(() => {
    /** t('বাংলা', 'English') or t({ bn, en }) */
    const t = (bn, en) => {
      if (bn && typeof bn === 'object') return bn[lang] ?? bn.en ?? bn.bn
      return lang === 'bn' ? bn : en ?? bn
    }
    /** Localise digits in any number/string (Bangla numerals in bn mode). */
    const n = (val) => {
      const s = String(val)
      return lang === 'bn' ? s.replace(/[0-9]/g, (d) => BN_DIGITS[d]) : s
    }
    return { lang, setLang, t, n, isBn: lang === 'bn' }
  }, [lang, setLang])

  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}

export const useLang = () => useContext(LangContext)

/* ------------------------------- Theme -------------------------------- */
const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(() => readPref('mb-theme', 'light'))

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }, [theme])

  const setTheme = useCallback((th) => {
    setThemeState(th)
    writePref('mb-theme', th)
  }, [])

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>
}

export const useTheme = () => useContext(ThemeContext)

/* ------------------------------- Toasts ------------------------------- */
const ToastContext = createContext(null)

const TOAST_STYLE = {
  success: { icon: CheckCircle2, cls: 'text-brand-600' },
  warning: { icon: AlertTriangle, cls: 'text-amber-500' },
  error: { icon: AlertTriangle, cls: 'text-red-500' },
  info: { icon: Info, cls: 'text-sky-600' },
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)

  const dismiss = useCallback((id) => setToasts((ts) => ts.filter((x) => x.id !== id)), [])

  const toast = useCallback(
    (message, type = 'success') => {
      const id = ++idRef.current
      setToasts((ts) => [...ts.slice(-2), { id, message, type }])
      setTimeout(() => dismiss(id), 4000)
    },
    [dismiss],
  )

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        aria-live="polite"
        className="fixed z-[1200] bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 lg:left-auto lg:right-6 lg:translate-x-0 flex flex-col gap-2 w-[min(92vw,380px)]"
      >
        {toasts.map((x) => {
          const { icon: Icon, cls } = TOAST_STYLE[x.type] ?? TOAST_STYLE.info
          return (
            <div key={x.id} className="card flex items-start gap-3 px-4 py-3 animate-rise shadow-lift">
              <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${cls}`} />
              <p className="text-sm text-ink flex-1">{x.message}</p>
              <button onClick={() => dismiss(x.id)} aria-label="Dismiss" className="text-ink-3 hover:text-ink p-1 -m-1">
                <X className="w-4 h-4" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)
