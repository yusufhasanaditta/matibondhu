import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BatteryMedium, Camera, Usb, CheckCircle2, Clock, Cpu, Droplet, Droplets, Loader2, Plus, Radio, RefreshCw, Signal, SunMedium, Trash2, Wifi, WifiOff, Zap, Beaker,
} from 'lucide-react'
import { useLang, useToast } from '../../context/AppContext'
import { useData } from '../../context/DataContext'
import { sensorStatus, useSensors } from '../../hooks/useSensors'
import { IMG, fields, moisture24h, sensorMeta } from '../../data/mock'
import { api } from '../../services/api'
import PageBanner from '../../components/PageBanner'
import SensorTile from '../../components/SensorTile'
import { TrendArea } from '../../components/Charts'
import { Card, CardHeader, IconBadge, LiveDot, Modal, StatusPill, Tabs } from '../../components/ui'

const DEVICE_ICON = { soil: Cpu, weather: Radio, camera: Camera, pump: Droplet }

function AddDeviceModal({ open, onClose }) {
  const { t } = useLang()
  const toast = useToast()
  const { addDevice } = useData()
  const [id, setId] = useState('MB-2026-005')
  const [type, setType] = useState('soil')
  const [state, setState] = useState('idle')
  const [err, setErr] = useState('')

  const pair = async (e) => {
    e.preventDefault()
    setState('pairing')
    setErr('')
    try {
      const d = await api.pairDevice(id.trim())
      addDevice({ id: d.id, type, name: { bn: type === 'soil' ? 'মাটি সেন্সর' : 'আবহাওয়া স্টেশন', en: type === 'soil' ? 'Soil Sensor' : 'Weather Station' }, field: 'f3', online: true, battery: 100, signal: 4, lastSync: 0 })
      toast(t('ডিভাইস সফলভাবে যুক্ত হয়েছে!', 'Device paired successfully!'))
      setState('idle')
      onClose()
    } catch (e) {
      setErr(
        e.message === 'device-not-registered'
          ? t('এই আইডির ডিভাইস নিবন্ধিত নেই। বাক্সের আইডি দেখুন বা অ্যাডমিনকে জানান।', 'No device with this ID is registered. Check the ID on the box or ask your admin.')
          : t('ডিভাইস আইডি সঠিক নয়। ফরম্যাট: MB-2026-001', 'Invalid device ID. Format: MB-2026-001'),
      )
      setState('idle')
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={t('নতুন ডিভাইস যোগ করুন', 'Add New Device')}>
      <form onSubmit={pair} className="space-y-4" noValidate>
        <ol className="text-sm text-ink-2 space-y-1 list-decimal pl-5">
          <li>{t('নোডের সুইচ চালু করুন (সবুজ বাতি জ্বলবে)', 'Switch on the node (green light blinks)')}</li>
          <li>{t('বাক্সের গায়ে লেখা ডিভাইস আইডি দিন', 'Enter the device ID printed on the box')}</li>
          <li>{t('নোড MQTT (TLS) দিয়ে ক্লাউডে যুক্ত হবে', 'The node connects to the cloud over MQTT (TLS)')}</li>
        </ol>
        <div>
          <label htmlFor="dev-id" className="label">{t('ডিভাইস আইডি', 'Device ID')}</label>
          <input id="dev-id" className="input font-mono uppercase" value={id} onChange={(e) => setId(e.target.value)} aria-invalid={!!err} />
          {err && <p role="alert" className="text-xs text-red-600 mt-1">{err}</p>}
        </div>
        <fieldset>
          <legend className="label">{t('ধরন', 'Type')}</legend>
          <div className="grid grid-cols-2 gap-2">
            {[
              ['soil', t('মাটি সেন্সর নোড', 'Soil sensor node')],
              ['weather', t('আবহাওয়া স্টেশন', 'Weather station')],
            ].map(([v, l]) => (
              <label key={v} className={`cursor-pointer rounded-xl border p-3 text-sm font-medium text-center transition ${type === v ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200' : 'border-line text-ink-2'}`}>
                <input type="radio" className="sr-only" name="type" value={v} checked={type === v} onChange={() => setType(v)} />
                {l}
              </label>
            ))}
          </div>
        </fieldset>
        <button disabled={state === 'pairing'} className="btn-primary w-full">
          {state === 'pairing' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wifi className="w-4 h-4" />}
          {state === 'pairing' ? t('যুক্ত হচ্ছে…', 'Pairing…') : t('যুক্ত করুন', 'Pair device')}
        </button>
      </form>
    </Modal>
  )
}

export default function Sensors() {
  const { t, n } = useLang()
  const toast = useToast()
  const { values, updatedAt, simulateWatering, simulateDrying, source } = useSensors()
  const { devices, removeDevice, openCall } = useData()
  const [tab, setTab] = useState('live')
  const [metric, setMetric] = useState('moisture')
  const [addOpen, setAddOpen] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const [confirmId, setConfirmId] = useState(null)
  const calledRef = useRef(false)

  // Demo moment 3: when the soil dries out, the AI proactively calls.
  useEffect(() => {
    if (values.moisture < 30 && !calledRef.current) {
      calledRef.current = true
      toast(t('মাটি শুকিয়ে গেছে! মাটিবন্ধু সেচের নির্দেশসহ আপনাকে কল করছে…', 'Soil is dry! MatiBondhu is calling you with an irrigation instruction…'), 'warning')
      const id = setTimeout(() => openCall('incoming', 'irrigation'), 2000)
      return () => clearTimeout(id)
    }
    if (values.moisture >= 30) calledRef.current = false
  }, [values.moisture]) // eslint-disable-line react-hooks/exhaustive-deps

  const main = devices[0]
  const history = moisture24h.map((h) => ({ ...h, moisture: h.moisture }))

  return (
    <div className="space-y-5">
      <PageBanner icon={Cpu} eyebrow={t('মাটি পড়ে', 'Sense')} title={t('সেন্সর ডাটা', 'Sensor Data')} subtitle={t('মাঠের নোড থেকে রিয়েল-টাইম মাটি, বাতাস, বৃষ্টি ও পানির তথ্য।', 'Real-time soil, air, rain and water readings from your field node.')} image={IMG.station} position="50% 45%" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Card className="p-1.5 inline-flex">
          <Tabs
            value={tab}
            onChange={setTab}
            items={[
              { value: 'live', label: t('লাইভ ডাটা', 'Live Data') },
              { value: 'history', label: t('ইতিহাস', 'History') },
              { value: 'devices', label: t('ডিভাইস', 'Devices') },
            ]}
          />
        </Card>
        <Link to="/connect" className="btn-outline !min-h-[36px] text-xs"><Usb className="w-4 h-4" /> {source === 'sim' ? t('আসল সেন্সর যুক্ত করুন', 'Connect real sensor') : t('সংযোগ', 'Connection')}</Link>
        <div className="text-xs text-ink-3 flex items-center gap-2">
          <LiveDot label={source === 'sim' ? t('সিমুলেটর', 'Simulator') : source === 'usb' ? 'USB' : 'Wi-Fi'} /> {t('শেষ আপডেট', 'Last update')}: <span className="num">{n(updatedAt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }))}</span>
        </div>
      </div>

      {tab === 'live' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 animate-rise">
          <Card className="card-pad lg:col-span-8">
            <CardHeader icon={Radio} title={`${t('প্লট ১', 'Field 1')} (${t('ধান', 'Rice')}, ${n(1.2)} ${t('বিঘা', 'bigha')})`} extra={<span className="text-xs font-normal text-ink-3 ml-1">· {main?.id}</span>} />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              {['moisture', 'soilTemp', 'ph', 'humidity', 'rainfall', 'ec', 'waterLevel', 'light'].map((k) => (
                <SensorTile key={k} k={k} value={values[k]} layout="row" />
              ))}
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-ink">{t('গত ২৪ ঘণ্টা', 'Last 24 hours')}</p>
              <Tabs
                size="sm"
                value={metric}
                onChange={setMetric}
                items={[
                  { value: 'moisture', label: t('আর্দ্রতা', 'Moisture') },
                  { value: 'temp', label: t('তাপমাত্রা', 'Temperature') },
                ]}
              />
            </div>
            <TrendArea
              data={history.filter((_, i) => i % 2 === 0)}
              x="hour"
              y={metric}
              name={metric === 'moisture' ? t('আর্দ্রতা', 'Moisture') : t('তাপমাত্রা', 'Temperature')}
              unit={metric === 'moisture' ? '%' : '°'}
              domain={metric === 'moisture' ? [40, 90] : [15, 35]}
              color={metric === 'moisture' ? '#23894A' : '#F5A524'}
              height={200}
            />
            <p className="text-[11px] text-ink-3 mt-2">{t('সেন্সরের NPK ও pH আনুমানিক; সঠিক সার মাত্রার জন্য SRDI মাটি পরীক্ষা মিলিয়ে নিন।', 'Sensor NPK and pH are indicative; cross-check with an SRDI soil test before exact fertiliser doses.')}</p>
          </Card>

          <div className="lg:col-span-4 space-y-4 sm:space-y-5">
            {/* Demo moment */}
            <Card className="card-pad border-2 border-dashed border-brand-300 dark:border-brand-700">
              <CardHeader icon={Beaker} title={t('ডেমো: মাটির মুহূর্ত', 'Demo: the soil moment')} />
              <p className="text-sm text-ink-2">{t('মাটিতে পানি ঢালুন, আর্দ্রতা বাড়বে। শুকিয়ে যেতে দিন — এআই সেচের নির্দেশসহ কল করবে।', 'Pour water and moisture jumps. Let it dry — the AI calls with an irrigation instruction.')}</p>
              <div className="flex items-center justify-center my-4">
                <div className="relative w-32 h-32">
                  <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke="rgb(var(--line))" strokeWidth="3" />
                    <circle cx="18" cy="18" r="15.9" fill="none" stroke={values.moisture < 30 ? '#ef4444' : values.moisture < 60 ? '#f59e0b' : '#23894A'} strokeWidth="3" strokeLinecap="round" strokeDasharray={`${values.moisture} 100`} className="transition-all duration-700" />
                  </svg>
                  <div className="absolute inset-0 grid place-items-center text-center">
                    <div>
                      <div className="text-2xl font-bold text-ink num">{n(Math.round(values.moisture))}%</div>
                      <div className="text-[11px] text-ink-3">{t('আর্দ্রতা', 'moisture')}</div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button onClick={simulateWatering} className="btn-primary">
                  <Droplets className="w-4 h-4" /> {t('পানি ঢালুন', 'Pour water')}
                </button>
                <button onClick={simulateDrying} className="btn-outline">
                  <SunMedium className="w-4 h-4" /> {t('শুকাতে দিন', 'Let it dry')}
                </button>
              </div>
            </Card>

            {/* Hardware connection */}
            {main && (
              <Card className="card-pad">
                <CardHeader icon={Wifi} title={t('হার্ডওয়্যার সংযোগ', 'Hardware Connection')} />
                <div className="flex gap-3">
                  <div className="flex-1">
                    <p className="flex items-center gap-2 font-bold text-ink">
                      <CheckCircle2 className="w-5 h-5 text-brand-600" fill="currentColor" stroke="white" /> {t('ডিভাইস সংযুক্ত', 'Device Connected')}
                    </p>
                    <p className="text-xs text-ink-2 mt-1">MatiBondhu Smart Sensor v2.0</p>
                    <p className="text-xs text-ink-3 font-mono">ID: {main.id}</p>
                  </div>
                  <img src={IMG.station} alt="" className="w-20 h-20 rounded-xl object-cover" loading="lazy" />
                </div>
                <dl className="mt-3 divide-y divide-line text-sm">
                  {[
                    [Signal, t('সিগন্যাল', 'Signal Strength'), `${n(main.signal)}/${n(5)}`],
                    [Clock, t('শেষ সিঙ্ক', 'Last Sync'), `${n(main.lastSync)} ${t('মিনিট আগে', 'min ago')}`],
                    [BatteryMedium, t('ব্যাটারি', 'Battery'), `${n(main.battery)}%`],
                    [Zap, t('পাওয়ার', 'Power'), t('সোলার + Li-ion', 'Solar + Li-ion')],
                  ].map(([Icon, k, v]) => (
                    <div key={k} className="flex items-center gap-2 py-2">
                      <Icon className="w-4 h-4 text-brand-600" />
                      <dt className="flex-1 text-ink-2">{k}</dt>
                      <dd className="font-semibold text-ink num">{v}</dd>
                    </div>
                  ))}
                </dl>
                <button
                  onClick={() => {
                    setSyncing(true)
                    setTimeout(() => {
                      setSyncing(false)
                      toast(t('সিঙ্ক সম্পন্ন', 'Sync complete'))
                    }, 1200)
                  }}
                  className="btn-primary w-full mt-2"
                >
                  <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} /> {t('এখনই সিঙ্ক করুন', 'Sync now')}
                </button>
              </Card>
            )}
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="grid lg:grid-cols-2 gap-4 sm:gap-5 animate-rise">
          {[
            ['moisture', '#23894A', [40, 90], '%'],
            ['temp', '#F5A524', [15, 35], '°'],
          ].map(([k, color, domain, unit]) => (
            <Card key={k} className="card-pad">
              <CardHeader title={k === 'moisture' ? t('মাটির আর্দ্রতা (২৪ ঘণ্টা)', 'Soil moisture (24 h)') : t('মাটির তাপমাত্রা (২৪ ঘণ্টা)', 'Soil temperature (24 h)')} />
              <TrendArea data={moisture24h} x="hour" y={k} name={k} unit={unit} domain={domain} color={color} height={220} />
            </Card>
          ))}
          <Card className="card-pad lg:col-span-2 overflow-x-auto">
            <CardHeader title={t('রিডিং লগ', 'Reading log')} />
            <table className="w-full text-sm min-w-[520px]">
              <thead>
                <tr className="text-left text-ink-3 text-xs">
                  <th className="py-2 font-medium">{t('সময়', 'Time')}</th>
                  <th className="py-2 font-medium">{t(sensorMeta.moisture.label)}</th>
                  <th className="py-2 font-medium">{t(sensorMeta.soilTemp.label)}</th>
                  <th className="py-2 font-medium">{t('অবস্থা', 'Status')}</th>
                </tr>
              </thead>
              <tbody>
                {moisture24h.filter((_, i) => i % 4 === 0).reverse().map((r) => (
                  <tr key={r.hour} className="border-t border-line">
                    <td className="py-2 num text-ink-2">{n(r.hour)}</td>
                    <td className="py-2 num font-semibold text-ink">{n(r.moisture)}%</td>
                    <td className="py-2 num text-ink">{n(r.temp)}°C</td>
                    <td className="py-2"><StatusPill status={sensorStatus('moisture', r.moisture)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {tab === 'devices' && (
        <div className="space-y-4 animate-rise">
          <div className="flex justify-end">
            <button onClick={() => setAddOpen(true)} className="btn-primary">
              <Plus className="w-4 h-4" /> {t('নতুন ডিভাইস যোগ করুন', 'Add New Device')}
            </button>
          </div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {devices.map((d) => {
              const Icon = DEVICE_ICON[d.type] ?? Cpu
              const f = fields.find((x) => x.id === d.field)
              return (
                <Card key={d.id} className="card-pad">
                  <div className="flex items-start gap-3">
                    <IconBadge icon={Icon} tone={d.online ? 'green' : 'slate'} size="md" />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-ink">{t(d.name)}</p>
                      <p className="text-xs text-ink-3 font-mono">{d.id}</p>
                      <p className="text-xs text-ink-2">{f ? t(f.name) : ''}</p>
                    </div>
                    <StatusPill status={d.online ? 'online' : 'offline'} />
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-4 text-center text-xs">
                    <div className="rounded-xl bg-subtle p-2">
                      <Signal className="w-4 h-4 mx-auto text-brand-600" />
                      <span className="num text-ink">{n(d.signal)}/{n(5)}</span>
                    </div>
                    <div className="rounded-xl bg-subtle p-2">
                      <BatteryMedium className="w-4 h-4 mx-auto text-brand-600" />
                      <span className="num text-ink">{n(d.battery)}%</span>
                    </div>
                    <div className="rounded-xl bg-subtle p-2">
                      {d.online ? <Wifi className="w-4 h-4 mx-auto text-brand-600" /> : <WifiOff className="w-4 h-4 mx-auto text-red-500" />}
                      <span className="num text-ink">{d.lastSync < 60 ? `${n(d.lastSync)}m` : `${n(Math.round(d.lastSync / 60))}h`}</span>
                    </div>
                  </div>
                  {!d.online && <p className="text-xs text-red-600 mt-3">{t('৫ ঘণ্টা ধরে সংযোগ নেই। পাওয়ার ও সিম কার্ড দেখুন; প্রয়োজনে ইউনিয়ন ডিজিটাল সেন্টারে যোগাযোগ করুন।', 'Offline for 5 hours. Check power and SIM; contact your Union Digital Centre if needed.')}</p>}
                  <button onClick={() => setConfirmId(d.id)} className="mt-3 text-xs font-semibold text-red-600 inline-flex items-center gap-1 hover:underline">
                    <Trash2 className="w-3.5 h-3.5" /> {t('সংযোগ বিচ্ছিন্ন', 'Disconnect')}
                  </button>
                </Card>
              )
            })}
          </div>
          <Card className="card-pad">
            <CardHeader icon={Cpu} title={t('নোড বিকল্প (পরিকল্পনা মূল্য)', 'Node options (planning cost)')} />
            <div className="grid md:grid-cols-2 gap-3">
              <div className="rounded-2xl border-l-4 border-brand-600 bg-brand-50/60 dark:bg-brand-900/30 p-4">
                <p className="font-bold text-ink">{t('লাইট নোড (প্রস্তাবিত প্রোটোটাইপ)', 'Lite node (recommended prototype)')}</p>
                <p className="text-sm text-ink-2 mt-1">{t('মাটির আর্দ্রতা ×২, মাটির তাপমাত্রা, বায়ু সেন্সর, বৃষ্টি মাপক, পানির স্তর, ESP32, LTE মডেম, সোলার।', 'Soil moisture ×2, soil temperature, air sensor, rain gauge, water level, ESP32, LTE modem, solar.')}</p>
                <p className="text-sm font-bold text-brand-700 dark:text-brand-300 mt-2 num">BDT {n('12,000–20,000')}</p>
              </div>
              <div className="rounded-2xl border-l-4 border-blue-600 bg-blue-50/60 dark:bg-blue-500/10 p-4">
                <p className="font-bold text-ink">{t('ফুল নোড (পাইলট গ্রাম)', 'Full node (pilot village)')}</p>
                <p className="text-sm text-ink-2 mt-1">{t('লাইট-এর সব, সাথে মাল্টি-প্যারামিটার প্রোব (EC, pH, NPK), বজ্রপাত ও বাতাস।', 'Lite plus multi-parameter soil probe (EC, pH, NPK), lightning and wind.')}</p>
                <p className="text-sm font-bold text-blue-700 dark:text-blue-300 mt-2 num">BDT {n('30,000–45,000')}</p>
              </div>
            </div>
            <p className="text-[11px] text-ink-3 mt-2">{t('আনুমানিক ২০২৬ মূল্য; অর্ডারের আগে স্থানীয় সরবরাহকারী থেকে দাম নিন।', 'Indicative 2026 ranges; re-quote from local suppliers before ordering.')}</p>
          </Card>
        </div>
      )}

      <AddDeviceModal open={addOpen} onClose={() => setAddOpen(false)} />
      <Modal open={!!confirmId} onClose={() => setConfirmId(null)} title={t('ডিভাইস বিচ্ছিন্ন করবেন?', 'Disconnect device?')} size="sm">
        <p className="text-sm text-ink-2">{t('এই ডিভাইসের ডাটা আর আসবে না। পরে আবার যুক্ত করতে পারবেন।', 'Data from this device will stop. You can pair it again later.')}</p>
        <div className="grid grid-cols-2 gap-2 mt-5">
          <button onClick={() => setConfirmId(null)} className="btn-outline">{t('বাতিল', 'Cancel')}</button>
          <button
            onClick={() => {
              removeDevice(confirmId)
              setConfirmId(null)
              toast(t('ডিভাইস বিচ্ছিন্ন হয়েছে', 'Device disconnected'), 'info')
            }}
            className="btn-danger"
          >
            {t('বিচ্ছিন্ন করুন', 'Disconnect')}
          </button>
        </div>
      </Modal>
    </div>
  )
}
