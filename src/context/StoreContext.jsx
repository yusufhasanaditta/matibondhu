import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { getMode, request } from '../services/backend'
import { defaultContent, mergeContent } from '../shared/content'
import { alerts as seedAlerts, pesticideTable } from '../data/mock'

const StoreContext = createContext(null)

/** Public, admin-editable data: site content, custom pages, downloads, broadcast alerts, verified KB. */
export function StoreProvider({ children }) {
  const [snap, setSnap] = useState({ content: defaultContent, pages: [], downloads: [], alerts: seedAlerts, kb: pesticideTable })
  const [mode, setMode] = useState(null)
  const [loaded, setLoaded] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const data = await request('GET', '/api/public')
      setSnap({ ...data, content: mergeContent(defaultContent, data.content) })
    } catch {
      /* keep defaults */
    } finally {
      setLoaded(true)
    }
  }, [])

  useEffect(() => {
    getMode().then(setMode)
    refresh()
    // Pick up new broadcasts and edits from other tabs/admins.
    const id = setInterval(refresh, 60_000)
    const onFocus = () => refresh()
    window.addEventListener('focus', onFocus)
    return () => {
      clearInterval(id)
      window.removeEventListener('focus', onFocus)
    }
  }, [refresh])

  const value = useMemo(() => ({ ...snap, mode, loaded, refresh }), [snap, mode, loaded, refresh])
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export const useStore = () => useContext(StoreContext)
export const useContent = () => useContext(StoreContext).content
