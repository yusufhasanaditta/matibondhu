import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { devices as seedDevices } from '../data/mock'
import { useStore } from './StoreContext'

const DataContext = createContext(null)
const READ_KEY = 'mb-read-alerts'

function loadRead() {
  try {
    return new Set(JSON.parse(localStorage.getItem(READ_KEY)) ?? ['a3', 'a4', 'a5', 'a6'])
  } catch {
    return new Set(['a3', 'a4', 'a5', 'a6'])
  }
}
function saveRead(set) {
  try {
    localStorage.setItem(READ_KEY, JSON.stringify([...set]))
  } catch {
    /* in-memory only */
  }
}

/** Shared client state for things several screens mutate (alerts read-state, devices, call modal). */
export function DataProvider({ children }) {
  const { alerts: broadcast } = useStore()
  const [readIds, setReadIds] = useState(loadRead)
  const [devices, setDevices] = useState(seedDevices)
  const [call, setCall] = useState({ open: false, mode: 'outgoing', script: 'diagnosis' })

  const alerts = useMemo(() => broadcast.map((a) => ({ ...a, read: readIds.has(a.id) })), [broadcast, readIds])

  const updateRead = useCallback((fn) => {
    setReadIds((prev) => {
      const next = fn(new Set(prev))
      saveRead(next)
      return next
    })
  }, [])
  const markRead = useCallback((id) => updateRead((s) => s.add(id)), [updateRead])
  const markAllRead = useCallback(() => updateRead((s) => (broadcast.forEach((a) => s.add(a.id)), s)), [updateRead, broadcast])
  const addDevice = useCallback((d) => setDevices((ds) => [...ds.filter((x) => x.id !== d.id), d]), [])
  const removeDevice = useCallback((id) => setDevices((ds) => ds.filter((d) => d.id !== id)), [])
  const openCall = useCallback((mode = 'outgoing', script = 'diagnosis') => setCall({ open: true, mode, script }), [])
  const closeCall = useCallback(() => setCall((c) => ({ ...c, open: false })), [])

  const value = useMemo(
    () => ({
      alerts,
      unread: alerts.filter((a) => !a.read).length,
      markRead,
      markAllRead,
      devices,
      addDevice,
      removeDevice,
      call,
      openCall,
      closeCall,
    }),
    [alerts, devices, call, markRead, markAllRead, addDevice, removeDevice, openCall, closeCall],
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export const useData = () => useContext(DataContext)
