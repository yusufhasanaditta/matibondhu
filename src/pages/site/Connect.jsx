import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle, ArrowRight, CheckCircle2, Copy, Cpu, Download, LayoutDashboard, Loader2, PlugZap, Send, Terminal, Trash2, Unplug, Usb, Wifi,
} from 'lucide-react'
import { useLang, useToast } from '../../context/AppContext'
import { useStore } from '../../context/StoreContext'
import { serialSupported, useSensors } from '../../hooks/useSensors'
import { sensorMeta } from '../../data/mock'
import { Tabs } from '../../components/ui'
import { SourceBadge } from './Hardware'

function Readings() {
  const { t, n } = useLang()
  const { values, updatedAt } = useSensors()
  const keys = ['moisture', 'soilTemp', 'airTemp', 'humidity', 'waterLevel', 'ec', 'ph', 'light']
  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {keys.map((k) => (
          <div key={k} className="rounded-xl border border-line p-3">
            <p className="text-xs text-ink-3">{k === 'airTemp' ? t('বাতাসের তাপমাত্রা', 'Air temperature') : t(sensorMeta[k]?.label ?? { bn: k, en: k })}</p>
            <p className="text-xl font-bold text-ink num mt-0.5">
              {n(Number(values[k] ?? 0).toFixed(k === 'ph' || k === 'ec' ? 1 : 0))}
              <span className="text-xs font-medium text-ink-3 ml-0.5">{k === 'airTemp' ? '°C' : sensorMeta[k]?.unit}</span>
            </p>
          </div>
        ))}
      </div>
      <p className="text-xs text-ink-3 mt-2">{t('শেষ আপডেট', 'Last update')}: {updatedAt.toLocaleTimeString()}</p>
    </div>
  )
}

function Console() {
  const { t } = useLang()
  const { log, send, source, clearLog } = useSensors()
  const [cmd, setCmd] = useState('')
  const ref = useRef(null)
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight })
  }, [log])
  const canSend = source === 'usb'
  const submit = (e) => {
    e.preventDefault()
    if (!cmd.trim()) return
    send(cmd.trim())
    setCmd('')
  }
  return (
    <div className="rounded-2xl bg-slate-950 text-slate-100 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-white/10 text-xs">
        <span className="flex items-center gap-2 font-semibold"><Terminal className="w-4 h-4" /> {t('সিরিয়াল কনসোল', 'Serial console')}</span>
        <button onClick={clearLog} className="flex items-center gap-1 text-slate-400 hover:text-white min-h-[32px]" aria-label={t('কনসোল মুছুন', 'Clear console')}><Trash2 className="w-3.5 h-3.5" /> {t('মুছুন', 'Clear')}</button>
      </div>
      <div ref={ref} className="h-56 overflow-y-auto scrollbar-thin font-mono text-[12px] leading-relaxed p-3" role="log" aria-live="off">
        {log.length === 0 && <p className="text-slate-500">{t('এখনো কিছু নেই। ডিভাইস যুক্ত করুন।', 'Nothing yet. Connect a device.')}</p>}
        {log.map((l, i) => (
          <p key={i} className={l.dir === 'in' ? 'text-emerald-300' : l.dir === 'out' ? 'text-sky-300' : 'text-amber-300'}>
            <span className="text-slate-500">{l.t.toLocaleTimeString()} {l.dir === 'in' ? '←' : l.dir === 'out' ? '→' : '•'} </span>
            {l.text}
          </p>
        ))}
      </div>
      <form onSubmit={submit} className="flex gap-2 p-2 border-t border-white/10">
        <label htmlFor="serial-cmd" className="sr-only">{t('কমান্ড', 'Command')}</label>
        <input id="serial-cmd" value={cmd} onChange={(e) => setCmd(e.target.value)} disabled={!canSend} placeholder="READ · INFO · INTERVAL 10 · SIM ON" className="flex-1 bg-white/5 rounded-lg px-3 min-h-[40px] text-sm font-mono placeholder:text-slate-500 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
        <button disabled={!canSend} className="btn bg-emerald-600 text-white hover:bg-emerald-500"><Send className="w-4 h-4" /><span className="sr-only">{t('পাঠান', 'Send')}</span></button>
      </form>
      <div className="flex flex-wrap gap-1.5 px-2 pb-2">
        {['READ', 'INFO', 'INTERVAL 5', 'SIM ON', 'SIM OFF'].map((c) => (
          <button key={c} disabled={!canSend} onClick={() => send(c)} className="px-2.5 py-1 rounded-md bg-white/5 hover:bg-white/10 text-xs font-mono disabled:opacity-40 min-h-[32px]">{c}</button>
        ))}
      </div>
    </div>
  )
}

export default function Connect() {
  const { t } = useLang()
  const toast = useToast()
  const { mode } = useStore()
  const { source, status, error, device, connectSerial, connectWifi, disconnect } = useSensors()
  const [tab, setTab] = useState(serialSupported() ? 'usb' : 'wifi')
  const [baud, setBaud] = useState(115200)
  const [devId, setDevId] = useState('MB-2026-001')
  const connected = status === 'connected'
  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  const curl = `curl -X POST ${origin}/api/ingest -H "Content-Type: application/json" -d '{"id":"${devId}","key":"YOUR_DEVICE_KEY","moisture":42,"soilTemp":27.5,"waterLevel":-12}'`

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      toast(t('কপি হয়েছে', 'Copied'))
    } catch {
      toast(t('কপি করা যায়নি', 'Could not copy'), 'error')
    }
  }

  const errText = {
    unsupported: t('এই ব্রাউজারে Web Serial নেই। কম্পিউটারে Chrome বা Edge ব্যবহার করুন।', 'This browser has no Web Serial. Use Chrome or Edge on a computer.'),
    'device-lost': t('ডিভাইসের সংযোগ বিচ্ছিন্ন হয়েছে। কেবল দেখে আবার যুক্ত করুন।', 'The device was disconnected. Check the cable and connect again.'),
    'unknown-device': t('এই আইডির কোনো ডিভাইস নিবন্ধিত নেই। অ্যাডমিন প্যানেলে যোগ করুন।', 'No device with this ID is registered. Add it in the admin panel.'),
  }[error] ?? error

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <header className="max-w-3xl">
        <p className="text-sm font-bold tracking-widest text-brand-600 uppercase">{t('হার্ডওয়্যার সংযোগ', 'Connect hardware')}</p>
        <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold text-brand-900 dark:text-white text-balance">{t('আপনার ESP32 বা Arduino সেন্সর যুক্ত করুন', 'Connect your ESP32 or Arduino sensor')}</h1>
        <p className="mt-3 text-lg text-ink-2">{t('USB কেবলে সরাসরি ব্রাউজারে, অথবা Wi-Fi দিয়ে ক্লাউডে। যুক্ত হলে পুরো ওয়েবসাইট ও ড্যাশবোর্ড আপনার আসল রিডিং দেখাবে।', 'Straight into the browser over a USB cable, or through the cloud over Wi-Fi. Once connected, the whole website and dashboard use your real readings.')}</p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <SourceBadge />
          {source !== 'sim' && (
            <button onClick={disconnect} className="btn-outline !min-h-[36px]"><Unplug className="w-4 h-4" /> {t('বিচ্ছিন্ন করুন', 'Disconnect')}</button>
          )}
        </div>
      </header>

      <div className="mt-8 grid lg:grid-cols-[1.1fr_1fr] gap-6">
        <div className="space-y-5">
          <div className="card p-1.5 inline-flex">
            <Tabs
              value={tab}
              onChange={setTab}
              items={[
                { value: 'usb', label: 'USB', icon: Usb },
                { value: 'wifi', label: 'Wi-Fi', icon: Wifi },
                { value: 'sim', label: t('সিমুলেটর', 'Simulator'), icon: Cpu },
              ]}
            />
          </div>

          {tab === 'usb' && (
            <section className="card p-6 space-y-4" aria-labelledby="usb-h">
              <h2 id="usb-h" className="text-xl font-bold text-ink">{t('USB (Web Serial)', 'USB (Web Serial)')}</h2>
              <ol className="list-decimal pl-5 space-y-1.5 text-sm text-ink-2">
                <li>{t('ডাউনলোড পেজ থেকে ফার্মওয়্যার নিয়ে Arduino IDE দিয়ে বোর্ডে আপলোড করুন।', 'Flash the firmware from the Download page using the Arduino IDE.')}</li>
                <li>{t('বোর্ড USB কেবলে কম্পিউটারে লাগান (Arduino IDE-র Serial Monitor বন্ধ রাখুন)।', 'Plug the board into this computer by USB (close the Arduino IDE Serial Monitor).')}</li>
                <li>{t('"যুক্ত করুন" চাপুন এবং তালিকা থেকে পোর্ট বেছে নিন (CP210x / CH340 / USB Serial)।', 'Press "Connect" and pick the port (CP210x / CH340 / USB Serial).')}</li>
              </ol>
              {!serialSupported() ? (
                <p className="flex gap-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-200 p-3 text-sm"><AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" /> {t('এই ব্রাউজারে Web Serial নেই। কম্পিউটারে Chrome বা Edge ব্যবহার করুন, অথবা Wi-Fi বেছে নিন।', 'This browser has no Web Serial. Use Chrome or Edge on a computer, or choose Wi-Fi.')}</p>
              ) : (
                <div className="flex flex-wrap items-end gap-3">
                  <div>
                    <label htmlFor="baud" className="label">{t('বড রেট', 'Baud rate')}</label>
                    <select id="baud" className="input w-36" value={baud} onChange={(e) => setBaud(+e.target.value)}>
                      {[9600, 57600, 115200].map((b) => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                  <button onClick={() => connectSerial(baud)} disabled={status === 'connecting' || source === 'usb'} className="btn-primary !min-h-[44px]">
                    {status === 'connecting' && tab === 'usb' ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlugZap className="w-4 h-4" />}
                    {source === 'usb' ? t('যুক্ত আছে', 'Connected') : t('যুক্ত করুন', 'Connect')}
                  </button>
                </div>
              )}
              {status === 'error' && source !== 'wifi' && serialSupported() && <p role="alert" className="text-sm text-red-600">{errText}</p>}
            </section>
          )}

          {tab === 'wifi' && (
            <section className="card p-6 space-y-4" aria-labelledby="wifi-h">
              <h2 id="wifi-h" className="text-xl font-bold text-ink">{t('Wi-Fi (ক্লাউডের মাধ্যমে)', 'Wi-Fi (through the cloud)')}</h2>
              {mode === 'local' && (
                <p className="flex gap-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-200 p-3 text-sm">
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                  {t('এই সাইট এখন সার্ভার ছাড়া চলছে। Wi-Fi নোডের জন্য মাটিবন্ধু সার্ভার চালু করুন (npm start)।', 'This site is running without its server. Start the MatiBondhu server (npm start) for Wi-Fi nodes.')}
                </p>
              )}
              <ol className="list-decimal pl-5 space-y-1.5 text-sm text-ink-2">
                <li>{t('অ্যাডমিন প্যানেল → ডিভাইস থেকে ডিভাইস আইডি ও গোপন কী নিন।', 'Get the device ID and secret key from Admin → Devices.')}</li>
                <li>{t('ESP32 ফার্মওয়্যারে WIFI_SSID, WIFI_PASS, API_URL, DEVICE_ID, DEVICE_KEY বসান।', 'Set WIFI_SSID, WIFI_PASS, API_URL, DEVICE_ID and DEVICE_KEY in the ESP32 firmware.')}</li>
                <li>{t('নোড প্রতি ৩০ সেকেন্ডে রিডিং পাঠাবে। নিচে আইডি দিয়ে দেখুন।', 'The node posts a reading every 30 s. Enter its ID below to watch it.')}</li>
              </ol>
              <div className="rounded-xl bg-subtle p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-ink-2">API_URL</span>
                  <button onClick={() => copy(`${origin}/api/ingest`)} className="link-arrow min-h-[32px]"><Copy className="w-3.5 h-3.5" /> {t('কপি', 'Copy')}</button>
                </div>
                <code className="block font-mono text-ink break-all mt-1">{origin}/api/ingest</code>
              </div>
              <form onSubmit={(e) => { e.preventDefault(); connectWifi(devId.trim().toUpperCase()) }} className="flex flex-wrap items-end gap-3">
                <div className="flex-1 min-w-[180px]">
                  <label htmlFor="wifi-id" className="label">{t('ডিভাইস আইডি', 'Device ID')}</label>
                  <input id="wifi-id" className="input font-mono uppercase" value={devId} onChange={(e) => setDevId(e.target.value)} />
                </div>
                <button className="btn-primary !min-h-[44px]" disabled={status === 'connecting'}>
                  {status === 'connecting' && tab === 'wifi' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wifi className="w-4 h-4" />} {t('দেখুন', 'Watch device')}
                </button>
              </form>
              {source === 'wifi' && status === 'error' && <p role="alert" className="text-sm text-red-600">{errText}</p>}
              {source === 'wifi' && connected && (
                <p className="text-sm text-brand-700 dark:text-brand-300 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> {device?.label} · {t('শেষ দেখা', 'last seen')} {device?.lastSeen ? new Date(device.lastSeen).toLocaleString() : '—'}</p>
              )}
              <details className="text-xs">
                <summary className="cursor-pointer font-semibold text-ink-2 min-h-[32px] flex items-center">{t('হার্ডওয়্যার ছাড়া পরীক্ষা (curl)', 'Test without hardware (curl)')}</summary>
                <div className="mt-2 rounded-xl bg-slate-950 text-emerald-300 p-3 font-mono break-all">{curl}</div>
                <button onClick={() => copy(curl)} className="link-arrow mt-2 min-h-[32px]"><Copy className="w-3.5 h-3.5" /> {t('কপি', 'Copy')}</button>
              </details>
            </section>
          )}

          {tab === 'sim' && (
            <section className="card p-6 space-y-3" aria-labelledby="sim-h">
              <h2 id="sim-h" className="text-xl font-bold text-ink">{t('বিল্ট-ইন সিমুলেটর', 'Built-in simulator')}</h2>
              <p className="text-sm text-ink-2">{t('হার্ডওয়্যার না থাকলে মাটিবন্ধু প্রোটোটাইপ ডাটা দিয়ে চলে — একটি আমন ধানের প্লটের মতো মান, প্রতি ৫ সেকেন্ডে একটু বদলায়।', 'With no hardware, MatiBondhu runs on prototype data — values like an Aman rice plot that drift every 5 seconds.')}</p>
              <div className="flex flex-wrap gap-2">
                {source !== 'sim' ? (
                  <button onClick={disconnect} className="btn-primary"><Cpu className="w-4 h-4" /> {t('সিমুলেটরে ফিরুন', 'Switch to simulator')}</button>
                ) : (
                  <p className="text-sm text-brand-700 dark:text-brand-300 flex items-center gap-2"><CheckCircle2 className="w-4 h-4" /> {t('সিমুলেটর চালু আছে', 'Simulator is running')}</p>
                )}
                <Link to="/hardware" className="btn-outline">{t('প্রোটোটাইপ মডেল খুলুন', 'Open the prototype model')} <ArrowRight className="w-4 h-4" /></Link>
              </div>
            </section>
          )}

          <Console />
        </div>

        <aside className="space-y-5">
          <section className="card p-6">
            <h2 className="section-title mb-4">{t('লাইভ রিডিং', 'Live readings')}</h2>
            <Readings />
            <div className="mt-5 flex flex-wrap gap-2">
              <Link to="/app/sensors" className="btn-primary"><LayoutDashboard className="w-4 h-4" /> {t('ড্যাশবোর্ডে দেখুন', 'Open in dashboard')}</Link>
              <Link to="/hardware" className="btn-outline">{t('নোড মডেল', 'Node model')}</Link>
            </div>
          </section>
          <section className="card p-6 text-sm">
            <h2 className="section-title mb-3">{t('ডাটা ফরম্যাট', 'Data format')}</h2>
            <p className="text-ink-2">{t('ফার্মওয়্যার প্রতি লাইনে একটি JSON পাঠায়। যেকোনো বোর্ড এই ফরম্যাট মানলেই চলবে:', 'The firmware sends one JSON object per line. Any board that follows this format works:')}</p>
            <pre className="mt-3 rounded-xl bg-subtle p-3 text-xs font-mono text-ink overflow-x-auto">{`{"id":"MB-2026-001","fw":"1.2.0",
 "moisture":64.2,"moisture2":70.1,
 "soilTemp":27.5,"airTemp":31.2,
 "humidity":72,"waterLevel":-8,
 "rainfall":0,"light":70,
 "ec":1.2,"ph":6.5,"battery":88}`}</pre>
            <Link to="/download#firmware" className="link-arrow mt-3"><Download className="w-3.5 h-3.5" /> {t('ফার্মওয়্যার ও তারের নির্দেশিকা', 'Firmware & wiring guide')}</Link>
          </section>
        </aside>
      </div>
    </div>
  )
}
