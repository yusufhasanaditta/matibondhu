import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { sensorBase, sensorMeta } from '../data/mock'
import { request } from '../services/backend'

const SensorContext = createContext(null)

// Bounded random walk so values drift like a real field node (15–30 min cycle, sped up for demo).
function step(prev) {
  const next = { ...prev }
  const drift = (k, amt, min, max, dp = 0) => {
    const v = prev[k] + (Math.random() - 0.5) * amt
    next[k] = +Math.min(max, Math.max(min, v)).toFixed(dp)
  }
  drift('moisture', 1.6, 55, 78)
  drift('soilTemp', 0.6, 25, 31)
  drift('ph', 0.06, 6.2, 6.8, 1)
  drift('humidity', 2, 60, 85)
  drift('light', 3, 55, 90)
  drift('ec', 0.04, 1.0, 1.5, 1)
  drift('airTemp', 0.6, 28, 34)
  drift('waterLevel', 0.8, -14, -3)
  return next
}

const KNOWN = new Set([...Object.keys(sensorBase), 'moisture2', 'battery'])

/** Keep only numeric, known keys from a device packet (firmware sends JSON lines). */
export function parsePacket(obj) {
  const out = {}
  for (const [k, v] of Object.entries(obj ?? {})) {
    const num = Number(v)
    if (KNOWN.has(k) && v !== null && v !== '' && Number.isFinite(num)) out[k] = num
  }
  return out
}

export const serialSupported = () => typeof navigator !== 'undefined' && 'serial' in navigator

/**
 * source: 'sim' (built-in simulator) | 'usb' (Web Serial, ESP32/Arduino over USB) | 'wifi' (node posts to the cloud; we poll)
 */
export function SensorProvider({ children }) {
  const [values, setValues] = useState(sensorBase)
  const [updatedAt, setUpdatedAt] = useState(() => new Date())
  const [source, setSource] = useState('sim')
  const [device, setDevice] = useState(null) // { id, fw, label }
  const [status, setStatus] = useState('idle') // idle | connecting | connected | error
  const [error, setError] = useState('')
  const [log, setLog] = useState([])
  const [history, setHistory] = useState([])
  const portRef = useRef(null)
  const readerRef = useRef(null)
  const writerRef = useRef(null)
  const pollRef = useRef(null)

  const pushLog = useCallback((dir, text) => setLog((l) => [...l.slice(-199), { t: new Date(), dir, text }]), [])

  const apply = useCallback((patch) => {
    if (!Object.keys(patch).length) return
    const now = new Date()
    setValues((v) => ({ ...v, ...patch }))
    setUpdatedAt(now)
    setHistory((h) => [...h.slice(-119), { t: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), ...patch }])
  }, [])

  // Simulator tick (only while source === 'sim').
  useEffect(() => {
    if (source !== 'sim') return
    const id = setInterval(() => {
      setValues((v) => {
        const next = step(v)
        setHistory((h) => [...h.slice(-119), { t: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), moisture: next.moisture, soilTemp: next.soilTemp, airTemp: next.airTemp, humidity: next.humidity }])
        return next
      })
      setUpdatedAt(new Date())
    }, 5000)
    return () => clearInterval(id)
  }, [source])

  /* --------------------------------- USB ---------------------------------- */
  const disconnect = useCallback(async () => {
    clearInterval(pollRef.current)
    pollRef.current = null
    try {
      await readerRef.current?.cancel()
    } catch {
      /* already closed */
    }
    try {
      writerRef.current?.releaseLock()
      await portRef.current?.close()
    } catch {
      /* already closed */
    }
    readerRef.current = writerRef.current = portRef.current = null
    setSource('sim')
    setDevice(null)
    setStatus('idle')
    pushLog('sys', 'Disconnected — back to the built-in simulator')
  }, [pushLog])

  const send = useCallback(
    async (line) => {
      if (!writerRef.current) return false
      await writerRef.current.write(new TextEncoder().encode(`${line}\n`))
      pushLog('out', line)
      return true
    },
    [pushLog],
  )

  const connectSerial = useCallback(
    async (baudRate = 115200) => {
      if (!serialSupported()) {
        setError('unsupported')
        setStatus('error')
        return
      }
      setError('')
      setStatus('connecting')
      try {
        const port = await navigator.serial.requestPort()
        await port.open({ baudRate })
        portRef.current = port
        writerRef.current = port.writable.getWriter()
        setSource('usb')
        setStatus('connected')
        setDevice({ id: 'USB device', fw: '', label: 'USB serial' })
        pushLog('sys', `Port opened at ${baudRate} baud. Waiting for JSON lines…`)
        readLoop(port)
        setTimeout(() => send('INFO').then(() => send('READ')), 1500) // ask the firmware to identify itself
      } catch (e) {
        setStatus(e?.name === 'NotFoundError' ? 'idle' : 'error') // NotFoundError = user closed the picker
        if (e?.name !== 'NotFoundError') setError(e?.message ?? 'open-failed')
      }
    },
    [pushLog, send], // eslint-disable-line react-hooks/exhaustive-deps
  )

  async function readLoop(port) {
    const decoder = new TextDecoder()
    let buf = ''
    while (port.readable && portRef.current === port) {
      const reader = port.readable.getReader()
      readerRef.current = reader
      try {
        for (;;) {
          const { value, done } = await reader.read()
          if (done) break
          buf += decoder.decode(value, { stream: true })
          let nl
          while ((nl = buf.indexOf('\n')) >= 0) {
            const line = buf.slice(0, nl).trim()
            buf = buf.slice(nl + 1)
            if (line) handleLine(line)
          }
          if (buf.length > 4096) buf = ''
        }
      } catch (e) {
        pushLog('sys', `Read error: ${e.message}`)
        if (e.name === 'NetworkError') {
          // Cable pulled / board reset.
          setStatus('error')
          setError('device-lost')
          break
        }
      } finally {
        reader.releaseLock()
      }
    }
  }

  function handleLine(line) {
    pushLog('in', line)
    if (!line.startsWith('{')) return
    try {
      const obj = JSON.parse(line)
      if (obj.id || obj.fw) setDevice((d) => ({ ...d, id: obj.id ?? d?.id, fw: obj.fw ?? d?.fw, label: obj.board ?? d?.label }))
      apply(parsePacket(obj))
    } catch {
      /* partial / non-JSON line */
    }
  }

  /* --------------------------------- Wi-Fi -------------------------------- */
  const connectWifi = useCallback(
    async (deviceId) => {
      await disconnect()
      setStatus('connecting')
      setError('')
      const poll = async () => {
        try {
          const res = await request('GET', `/api/telemetry/${encodeURIComponent(deviceId)}`)
          const last = res.readings[res.readings.length - 1]
          setDevice({ id: res.device.id, fw: res.device.firmware, label: res.device.name, lastSeen: res.device.lastSeen })
          setStatus('connected')
          if (last) {
            const { t, ...rest } = last
            apply(rest)
            setUpdatedAt(new Date(t))
          }
        } catch (e) {
          setStatus('error')
          setError(e.message === 'not-found' ? 'unknown-device' : e.message)
          clearInterval(pollRef.current)
        }
      }
      setSource('wifi')
      await poll()
      pollRef.current = setInterval(poll, 5000)
    },
    [apply, disconnect],
  )

  useEffect(() => () => clearInterval(pollRef.current), [])

  // Demo moments: "pour water" / "let it dry". Applied on top of whatever source is active.
  const simulateWatering = () => apply({ moisture: Math.min(88, values.moisture + 18), waterLevel: 2 })
  const simulateDrying = () => apply({ moisture: 22, waterLevel: -16 })
  const setManual = (patch) => apply(patch)

  return (
    <SensorContext.Provider
      value={{ values, updatedAt, source, device, status, error, log, history, simulateWatering, simulateDrying, setManual, connectSerial, connectWifi, disconnect, send, clearLog: () => setLog([]) }}
    >
      {children}
    </SensorContext.Provider>
  )
}

export const useSensors = () => useContext(SensorContext)

/** Status for a reading against its optimal band. */
export function sensorStatus(key, value) {
  const band = sensorMeta[key]?.optimal
  if (!band) return 'normal'
  const [lo, hi] = band
  if (value < lo) return 'low'
  if (value > hi) return 'high'
  return 'optimal'
}
