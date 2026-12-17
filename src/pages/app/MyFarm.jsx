import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight, Bot, Bug, CheckCircle2, Circle, CloudSun, Cpu, Droplet, Droplets, FlaskConical, Home, LayoutGrid, Leaf, Loader2, MapPin, Mic, Plus, Radio, Sprout, Waves,
} from 'lucide-react'
import { useLang, useToast } from '../../context/AppContext'
import { useData } from '../../context/DataContext'
import { useSensors } from '../../hooks/useSensors'
import { IMG, cropTasks, farms, fields as seedFields, forecast7, mainCrop, waterUsage } from '../../data/mock'
import PageBanner from '../../components/PageBanner'
import SensorTile from '../../components/SensorTile'
import FieldMap from '../../components/FieldMap'
import { SimpleBars } from '../../components/Charts'
import { Card, CardHeader, IconBadge, Modal, Select, Tabs, ViewAll, WeatherIcon } from '../../components/ui'

const TASK_ICON = { sprout: Sprout, flask: FlaskConical, bug: Bug, droplet: Droplet }

function AddLandModal({ open, onClose, onAdd }) {
  const { t } = useLang()
  const [form, setForm] = useState({ name: '', crop: 'rice', area: '', unit: 'bigha' })
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const submit = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !(+form.area > 0)) {
      setErr(t('নাম ও সঠিক পরিমাণ দিন', 'Enter a name and a valid area'))
      return
    }
    setBusy(true)
    await new Promise((r) => setTimeout(r, 600))
    setBusy(false)
    onAdd(form)
    setForm({ name: '', crop: 'rice', area: '', unit: 'bigha' })
    setErr('')
    onClose()
  }
  return (
    <Modal open={open} onClose={onClose} title={t('নতুন জমি যোগ করুন', 'Add New Land')}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div>
          <label className="label" htmlFor="ln">{t('জমির নাম', 'Plot name')}</label>
          <input id="ln" className="input" placeholder={t('যেমন: প্লট ৪ (পুকুর পাড়)', 'e.g. Field 4 (by the pond)')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="la">{t('পরিমাণ', 'Area')}</label>
            <input id="la" type="number" min="0" step="0.1" inputMode="decimal" className="input" value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} />
          </div>
          <div>
            <span className="label">{t('একক', 'Unit')}</span>
            <Select
              ariaLabel="Unit"
              value={form.unit}
              onChange={(v) => setForm({ ...form, unit: v })}
              options={[
                { value: 'bigha', label: t('বিঘা', 'Bigha') },
                { value: 'katha', label: t('কাঠা', 'Katha') },
                { value: 'shotok', label: t('শতক', 'Shotok (decimal)') },
                { value: 'acre', label: t('একর', 'Acre') },
              ]}
            />
          </div>
        </div>
        <p className="text-xs text-ink-3">{t('বিঘা ও কাঠার মাপ অঞ্চলভেদে আলাদা — আমরা আপনার এলাকার মাপ নিশ্চিত করব।', 'Bigha and katha vary by region — we will confirm your local definition.')}</p>
        <div>
          <span className="label">{t('ফসল', 'Crop')}</span>
          <Select
            ariaLabel="Crop"
            value={form.crop}
            onChange={(v) => setForm({ ...form, crop: v })}
            options={[
              { value: 'rice', label: t('ধান', 'Rice') },
              { value: 'tomato', label: t('টমেটো', 'Tomato') },
              { value: 'brinjal', label: t('বেগুন', 'Brinjal') },
              { value: 'mustard', label: t('সরিষা', 'Mustard') },
              { value: 'potato', label: t('আলু', 'Potato') },
            ]}
          />
        </div>
        {err && <p role="alert" className="text-xs text-red-600">{err}</p>}
        <button disabled={busy} className="btn-primary w-full">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />} {t('যোগ করুন', 'Add land')}
        </button>
      </form>
    </Modal>
  )
}

export default function MyFarm() {
  const { t, n } = useLang()
  const toast = useToast()
  const navigate = useNavigate()
  const { values } = useSensors()
  const { devices } = useData()
  const [farm, setFarm] = useState('farm-1')
  const [fields, setFields] = useState(seedFields)
  const [plot, setPlot] = useState('f1')
  const [range, setRange] = useState('7')
  const [tasks, setTasks] = useState(cropTasks)
  const [addOpen, setAddOpen] = useState(false)
  const [irrigation, setIrrigation] = useState(null)

  const current = fields.find((f) => f.id === plot) ?? fields[0]
  const needIrrigation = values.moisture < 60
  const totalWater = useMemo(() => waterUsage[range].reduce((a, d) => a + d.liters, 0), [range])

  const addLand = (form) => {
    const id = `f${fields.length + 1}`
    const base = fields[0].polygon.map(([a, b]) => [a - 0.0026, b + 0.0021])
    const cropName = { rice: ['ধান', 'Rice'], tomato: ['টমেটো', 'Tomato'], brinjal: ['বেগুন', 'Brinjal'], mustard: ['সরিষা', 'Mustard'], potato: ['আলু', 'Potato'] }[form.crop]
    setFields((fs) => [...fs, { id, farmId: farm, name: { bn: form.name, en: form.name }, crop: { bn: cropName[0], en: cropName[1] }, area: +form.area, status: 'good', color: '#38bdf8', polygon: base }])
    setPlot(id)
    toast(t('নতুন জমি যোগ হয়েছে। মানচিত্রে সীমানা ঠিক করে নিন।', 'New land added. Adjust its boundary on the map.'))
  }

  return (
    <div className="space-y-5">
      <PageBanner eyebrow={t('আমার খামার', 'My Farm')} title={t('স্মার্ট কৃষি, নিরাপদ ভবিষ্যৎ', 'Smart farming, safer future')} subtitle={t('আপনার জমি, আপনার ফসল, আমাদের প্রযুক্তির সহায়তা', 'Your land, your crop, supported by our technology')} />

      {/* Selectors */}
      <div className="grid md:grid-cols-[1fr_1fr_auto] gap-3 sm:gap-4">
        <Card className="p-3.5 flex items-center gap-3">
          <IconBadge icon={Home} tone="green" variant="soft" size="sm" />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-ink-2 mb-1">{t('ফার্ম নির্বাচন', 'Select farm')}</div>
            <Select ariaLabel="Farm" value={farm} onChange={setFarm} icon={MapPin} options={farms.map((f) => ({ value: f.id, label: `${t(f.name)} · ${t(f.location)}` }))} />
          </div>
        </Card>
        <Card className="p-3.5 flex items-center gap-3">
          <IconBadge icon={LayoutGrid} tone="green" variant="soft" size="sm" />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-semibold text-ink-2 mb-1">{t('জমি/প্লট নির্বাচন', 'Select plot')}</div>
            <Select ariaLabel="Plot" value={plot} onChange={setPlot} options={fields.map((f) => ({ value: f.id, label: `${t(f.name)} (${n(f.area)} ${t('বিঘা', 'bigha')}) · ${t(f.crop)}` }))} />
          </div>
        </Card>
        <button onClick={() => setAddOpen(true)} className="btn-primary !min-h-[52px] md:!min-h-full !rounded-2xl !px-6">
          <Plus className="w-5 h-5" /> {t('নতুন জমি যোগ করুন', 'Add New Land')}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Crop card */}
        <Card className="card-pad lg:col-span-4 flex flex-col">
          <div className="flex gap-4">
            <img src={IMG.panicle} alt={t('ধানের শীষ', 'Rice panicle')} className="w-24 h-28 rounded-2xl object-cover" loading="lazy" />
            <div>
              <h2 className="text-2xl font-bold text-ink">{current.id === 'f1' ? t(mainCrop.name) : t(current.crop)}</h2>
              <p className="text-sm text-ink-3">{current.id === 'f1' ? mainCrop.latin : current.variety}</p>
              <p className="text-xs text-ink-2 mt-2">{t('বর্তমান পর্যায়', 'Current stage')}</p>
              <span className="chip bg-brand-600 text-white mt-1">{t(mainCrop.stage)}</span>
            </div>
          </div>
          {/* stage progress */}
          <ol className="flex items-center gap-1 mt-5" aria-label={t('ফসলের পর্যায়', 'Crop stages')}>
            {mainCrop.stages.map((s, i) => (
              <li key={s.en} className="flex-1 text-center">
                <span className={`block h-1.5 rounded-full ${i <= mainCrop.stageIndex ? 'bg-brand-600' : 'bg-line'}`} />
                <span className={`block text-[10px] mt-1 ${i === mainCrop.stageIndex ? 'text-brand-700 font-bold dark:text-brand-300' : 'text-ink-3'}`}>{t(s)}</span>
              </li>
            ))}
          </ol>
          <div className="grid grid-cols-2 gap-3 mt-5 pt-4 border-t border-line text-sm">
            <div>
              <div className="text-xs text-ink-3">{t('রোপণ তারিখ', 'Planting date')}</div>
              <div className="font-semibold text-ink">{t(mainCrop.planted)}</div>
            </div>
            <div className="border-l border-line pl-3">
              <div className="text-xs text-ink-3">{t('আনুমানিক ফসল তোলা', 'Expected harvest')}</div>
              <div className="font-semibold text-ink">{t(mainCrop.harvest)}</div>
            </div>
          </div>
          <Link to="/app/soil-weather" className="btn-outline mt-auto self-start !mt-5">
            {t('বিস্তারিত দেখুন', 'View details')} <ArrowRight className="w-4 h-4" />
          </Link>
        </Card>

        {/* Map */}
        <Card className="card-pad lg:col-span-4">
          <CardHeader icon={MapPin} title={`${t('জমির মানচিত্র', 'Land map')} (${t(current.name)})`} />
          <div className="grid grid-cols-[1.3fr_1fr] gap-3">
            <FieldMap fields={fields} selected={plot} onSelect={setPlot} height="h-48" showToggle={false} zoom={17} />
            <div className="space-y-2">
              <div className="rounded-xl border border-line p-2.5 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-600 shrink-0" />
                <div className="text-xs">
                  <div className="font-semibold text-ink">{t(current.name)}</div>
                  <div className="text-ink-3 num">{n(current.area)} {t('বিঘা', 'bigha')}</div>
                </div>
              </div>
              <div className="rounded-xl border border-line p-2.5 flex items-center gap-2">
                <Radio className="w-4 h-4 text-brand-600 shrink-0" />
                <div className="text-xs">
                  <div className="font-semibold text-ink">{t('সেন্সর সংযুক্ত', 'Sensor linked')}</div>
                  <div className="text-brand-600">{t('সঠিকভাবে চলছে', 'Working properly')}</div>
                </div>
              </div>
            </div>
          </div>
          <Link to="/app" className="btn-outline w-full mt-3 !min-h-[38px]">
            {t('ম্যাপ দেখুন', 'Open map')} <ArrowRight className="w-4 h-4" />
          </Link>
        </Card>

        {/* Irrigation advice */}
        <Card className="card-pad lg:col-span-4 bg-gradient-to-br from-brand-50/70 to-surface dark:from-brand-900/20">
          <div className="flex items-center justify-between gap-2">
            <h2 className="section-title">
              <IconBadge icon={Droplets} tone="green" size="sm" /> {t('সেচের পরামর্শ', 'Irrigation advice')}
            </h2>
            <span className="text-[11px] text-ink-3">{t('শেষ আপডেট: এইমাত্র', 'Updated: just now')}</span>
          </div>
          <h3 className="mt-4 text-xl font-bold text-ink">
            {irrigation === 'now' ? t('সেচ চালু হয়েছে ✓', 'Irrigation started ✓') : needIrrigation ? t('এখনই সেচ দেওয়া ভালো', 'Better to irrigate now') : t('এখন সেচের প্রয়োজন নেই', 'No irrigation needed now')}
          </h3>
          <p className="text-sm text-ink-2 mt-1 leading-relaxed">
            {needIrrigation
              ? t(`মাটির আর্দ্রতা ${n(Math.round(values.moisture))}%-এ নেমে এসেছে এবং আগামী ২ দিন আবহাওয়া শুষ্ক থাকবে। তাই এখন সেচ দিলে গাছের জন্য উপকারী হবে।`, `Soil moisture has dropped to ${Math.round(values.moisture)}% and the next 2 days will be dry, so irrigating now will help the crop.`)
              : t(`মাটির আর্দ্রতা ${n(Math.round(values.moisture))}% — স্বাভাবিক। AWD পাইপে পানির স্তর ${n(values.waterLevel)} সেমি। আগামী ২ দিনে বৃষ্টির সম্ভাবনা আছে।`, `Soil moisture ${Math.round(values.moisture)}% — optimal. AWD tube water level ${values.waterLevel} cm. Rain is likely in the next 2 days.`)}
          </p>
          <div className="grid grid-cols-2 gap-2 mt-4">
            <button
              onClick={() => {
                setIrrigation('now')
                toast(t('পাম্প চালুর নির্দেশ পাঠানো হয়েছে (প্রায় ৪০ মিনিট)।', 'Pump start sent (about 40 minutes).'))
              }}
              className="btn-primary"
            >
              {t('এখনই সেচ দিন', 'Irrigate now')}
            </button>
            <button
              onClick={() => {
                setIrrigation('later')
                toast(t('কাল ভোর ৬টায় মনে করিয়ে দেব।', "I'll remind you tomorrow at 6 AM."), 'info')
              }}
              className="btn-outline"
            >
              {t('পরে দিন', 'Later')}
            </button>
          </div>
          <div className="mt-4 pt-3 border-t border-line">
            <p className="text-xs text-ink-3 mb-2">{t('এই পরামর্শ দেওয়া হয়েছে:', 'Based on:')}</p>
            <div className="flex flex-wrap gap-2 text-[11px] text-ink-2">
              {[
                [Waves, t('মাটির সেন্সর', 'Soil sensor')],
                [CloudSun, t('আবহাওয়া পূর্বাভাস', 'Weather forecast')],
                [Sprout, t('ফসলের পর্যায়', 'Crop stage')],
              ].map(([Icon, l]) => (
                <span key={l} className="inline-flex items-center gap-1">
                  <Icon className="w-3.5 h-3.5 text-brand-600" /> {l}
                </span>
              ))}
            </div>
          </div>
        </Card>

        {/* Sensor tiles */}
        <Card className="card-pad lg:col-span-4">
          <CardHeader icon={Cpu} title={t('সেন্সর ডাটা (রিয়েল-টাইম)', 'Sensor data (real-time)')} action={<ViewAll to="/app/sensors" />} />
          <div className="grid grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2">
            {['moisture', 'soilTemp', 'humidity', 'ph'].map((k) => (
              <SensorTile key={k} k={k} value={values[k]} short />
            ))}
          </div>
        </Card>

        {/* Forecast */}
        <Card className="card-pad lg:col-span-5">
          <CardHeader icon={CloudSun} title={t('৭ দিনের আবহাওয়া পূর্বাভাস', '7-day weather forecast')} extra={<span className="text-xs font-normal text-ink-3 ml-1">· {t('নরসিংদী', 'Narsingdi')}</span>} />
          <div className="grid grid-cols-7 gap-1 text-center">
            {forecast7.map((d, i) => (
              <div key={i} className={`rounded-xl py-2 flex flex-col items-center gap-1 ${i === 0 ? 'bg-brand-50 dark:bg-brand-900/40' : ''}`}>
                <span className="text-[10px] sm:text-xs text-ink-2 truncate max-w-full px-0.5">{t(d.d)}</span>
                <WeatherIcon kind={d.icon} className="w-6 h-6" />
                <span className="text-xs font-semibold text-ink num">
                  {n(d.hi)}° <span className="text-ink-3 font-normal">{n(d.lo)}°</span>
                </span>
                <span className="text-[10px] text-sky-600 num">{n(d.rain)}%</span>
              </div>
            ))}
          </div>
        </Card>

        {/* Ask AI */}
        <Card className="card-pad lg:col-span-3 flex flex-col">
          <CardHeader icon={Bot} title={t('এআই সহকারীর সাথে কথা বলুন', 'Talk to the AI')} />
          <div className="rounded-2xl bg-subtle p-3 flex gap-2 text-sm text-ink-2 flex-1">
            <Bot className="w-5 h-5 text-brand-600 shrink-0" />
            {t('আপনার সেচের পরামর্শটি কীভাবে দেওয়া হলো জানতে চান?', 'Want to know how your irrigation advice was worked out?')}
          </div>
          <button onClick={() => navigate('/app/assistant?q=' + encodeURIComponent(t('আমার জমিতে এখন সেচ দেওয়া যাবে কিনা?', 'Should I irrigate my field now?')))} className="btn-primary w-full mt-3 !rounded-full">
            <Mic className="w-4 h-4" /> {t('জিজ্ঞাসা করুন', 'Ask now')}
          </button>
        </Card>

        {/* Water usage */}
        <Card className="card-pad lg:col-span-5">
          <CardHeader
            icon={Droplet}
            title={t('পানির ব্যবহারের ইতিহাস', 'Water usage history')}
            action={<Tabs size="sm" value={range} onChange={setRange} items={['7', '30', '90'].map((v) => ({ value: v, label: `${n(v)} ${t('দিন', 'days')}` }))} />}
          />
          <p className="text-xs text-ink-3 mb-2">
            {t('মোট', 'Total')}: <b className="text-ink num">{n(totalWater.toLocaleString('en-IN'))} {t('লিটার', 'litres')}</b> · {t('AWD পদ্ধতিতে সাশ্রয় পাইলটে মাপা হবে', 'AWD savings will be measured in the pilot')}
          </p>
          <SimpleBars data={waterUsage[range]} x="d" y="liters" name={t('লিটার', 'Litres')} height={190} />
        </Card>

        {/* Tasks */}
        <Card className="card-pad lg:col-span-4">
          <CardHeader icon={Leaf} title={t('ফসলের পর্যায়ভিত্তিক কাজ', 'Crop-stage tasks')} extra={<span className="chip bg-subtle text-ink-2 ml-1 num">{n(tasks.filter((x) => x.done).length)}/{n(tasks.length)}</span>} />
          <ul className="space-y-1">
            {tasks.map((task) => {
              const Icon = TASK_ICON[task.icon]
              return (
                <li key={task.id}>
                  <button
                    onClick={() => setTasks((ts) => ts.map((x) => (x.id === task.id ? { ...x, done: !x.done } : x)))}
                    className="w-full flex items-center gap-3 rounded-xl px-2 py-2 hover:bg-subtle text-left"
                    aria-pressed={task.done}
                  >
                    {task.done ? <CheckCircle2 className="w-5 h-5 text-brand-600 shrink-0" fill="currentColor" stroke="white" /> : <Circle className="w-5 h-5 text-ink-3 shrink-0" />}
                    <IconBadge icon={Icon} tone={task.done ? 'green' : 'sky'} variant="soft" size="xs" />
                    <span className="min-w-0">
                      <span className={`block text-sm font-medium ${task.done ? 'text-ink-3 line-through' : 'text-ink'}`}>{t(task.title)}</span>
                      <span className="block text-[11px] text-ink-3">
                        {task.done ? t('সম্পন্ন', 'Done') : t('প্রয়োজন', 'Due')} · {t(task.date)}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </Card>

        {/* Hardware */}
        <Card className="card-pad lg:col-span-3">
          <CardHeader icon={Cpu} title={t('হার্ডওয়্যার সংযোগ', 'Hardware')} action={<ViewAll to="/app/sensors" />} />
          <ul className="space-y-3">
            {devices.map((d) => (
              <li key={d.id} className="flex items-center gap-3">
                <IconBadge icon={d.type === 'pump' ? Droplet : Radio} tone={d.online ? 'green' : 'slate'} variant="soft" size="sm" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-ink truncate">{t(d.name)}</div>
                  <div className={`text-[11px] ${d.online ? 'text-brand-600' : 'text-red-500'}`}>● {d.online ? t('অনলাইন', 'Online') : t('অফলাইন', 'Offline')}</div>
                </div>
                <span className="text-xs text-ink-3 num">{d.online ? `${n(d.battery)}%` : '—'}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <AddLandModal open={addOpen} onClose={() => setAddOpen(false)} onAdd={addLand} />
    </div>
  )
}
