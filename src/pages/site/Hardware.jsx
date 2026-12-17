import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, Battery, BrainCircuit, CheckCircle2, Cloud, CloudRain, Cpu, Download, Droplets, Gauge, MessageSquareText, PhoneIncoming, Plug, Radio, ShieldCheck, Sprout, Usb, Wifi, Wrench,
} from 'lucide-react'
import { useLang } from '../../context/AppContext'
import { useData } from '../../context/DataContext'
import { useSensors } from '../../hooks/useSensors'
import { smsSegments } from '../../services/api'
import { CROPS, SOILS, STAGES, cropFit, irrigationAdvice } from '../../services/engine'
import NodeModel, { NODE_PARTS } from '../../components/NodeModel'
import { IconBadge, Select } from '../../components/ui'

export function SourceBadge() {
  const { t } = useLang()
  const { source, device, status } = useSensors()
  const map = {
    sim: [Cpu, t('সিমুলেটর (প্রোটোটাইপ ডাটা)', 'Simulator (prototype data)'), 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'],
    usb: [Usb, `${t('USB যুক্ত', 'USB connected')}${device?.id ? ` · ${device.id}` : ''}`, 'bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200'],
    wifi: [Wifi, `${t('Wi-Fi নোড', 'Wi-Fi node')}${device?.id ? ` · ${device.id}` : ''}`, 'bg-sky-50 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'],
  }
  const [Icon, label, cls] = map[source]
  return (
    <span className={`chip !py-1 ${cls}`}>
      <Icon className="w-3.5 h-3.5" /> {label}
      {status === 'error' && <span className="text-red-600"> · {t('ত্রুটি', 'error')}</span>}
    </span>
  )
}

function Slider({ id, label, value, min, max, step = 1, unit, onChange }) {
  const { n } = useLang()
  return (
    <div>
      <div className="flex justify-between text-sm">
        <label htmlFor={id} className="font-medium text-ink-2">{label}</label>
        <span className="font-semibold text-ink num">{n(value)}{unit}</span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} className="w-full accent-brand-600 h-8 cursor-pointer" />
    </div>
  )
}

const ACTION = {
  irrigate: ['bg-sky-600', Droplets, { bn: 'সেচ দিন', en: 'Irrigate' }],
  wait: ['bg-brand-600', CheckCircle2, { bn: 'এখন সেচ লাগবে না', en: 'No irrigation needed yet' }],
  skip: ['bg-violet-600', CloudRain, { bn: 'সেচ বাদ দিন — বৃষ্টি আসছে', en: 'Skip — rain is coming' }],
  drain: ['bg-amber-600', Droplets, { bn: 'জমির পানি সরান', en: 'Drain the field' }],
  ok: ['bg-brand-600', CheckCircle2, { bn: 'সব ঠিক আছে', en: 'All good' }],
}

export default function Hardware() {
  const { t, n } = useLang()
  const { openCall } = useData()
  const { values, setManual, simulateWatering, simulateDrying, source } = useSensors()
  const [part, setPart] = useState('m15')
  const [crop, setCrop] = useState('rice')
  const [stage, setStage] = useState(2)
  const [soil, setSoil] = useState('loam')
  const [et0, setEt0] = useState(4.5)
  const [rain48, setRain48] = useState(0)
  const [area, setArea] = useState(33)

  const advice = useMemo(() => irrigationAdvice({ crop, stage, soil, moisture: values.moisture, waterLevel: values.waterLevel, et0, rain48, area }), [crop, stage, soil, values.moisture, values.waterLevel, et0, rain48, area])
  const fit = useMemo(() => cropFit({ ec: values.ec, ph: values.ph, moisture: values.moisture }), [values.ec, values.ph, values.moisture])
  const [actCls, ActIcon, actLabel] = ACTION[advice.action]

  const sms = {
    irrigate: `সেচ পরামর্শ: ${t(CROPS[crop].label)} ক্ষেতে ${advice.when === 'today' ? 'আজই' : 'কাল ভোর ৬টায়'} প্রায় ${n(advice.minutes ?? 0)} মিনিট পাম্প চালান (~${n(advice.mm ?? 0)} মিমি)। উৎস: মাঠ নোড`,
    wait: `মাটিবন্ধু: আপনার ক্ষেতে এখন সেচ লাগবে না। প্রায় ${n(advice.days ?? 1)} দিন পর আবার দেখব।`,
    skip: `মাটিবন্ধু: ৪৮ ঘণ্টায় বৃষ্টি আসছে (~${n(advice.peff)} মিমি)। সেচ দেবেন না, পানি ও ডিজেল বাঁচান।`,
    drain: 'মাটিবন্ধু: ধান পাকছে। কাটার আগে জমির পানি সরিয়ে দিন।',
    ok: 'মাটিবন্ধু: জমির পানি ঠিক আছে। কিছু করতে হবে না।',
  }[advice.action]
  const seg = smsSegments(sms)
  const info = NODE_PARTS[part]
  const live = info.key ? values[info.key] ?? (info.key === 'moisture2' ? Math.min(100, values.moisture + 6) : info.key === 'battery' ? 88 : undefined) : undefined

  const sensors = [
    ['Soil moisture ×2', 'Sealed capacitive / RS485 probe', '500–1,000 / 3,000–8,000', t('সেচের মূল সংকেত; ১৫ ও ৩০ সেমি গভীরতায়।', 'Core irrigation signal at about 15 and 30 cm.')],
    ['Soil temperature', 'DS18B20 waterproof', '200–400', t('অঙ্কুরোদগম, মূলের কাজ, রোগ ঝুঁকি।', 'Germination, root activity, disease risk.')],
    ['Soil EC (salinity)', 'RS485 EC / multi-parameter', '4,000–9,000', t('উপকূলে কোন ফসল টিকবে তা ঠিক করে।', 'Decides which crop survives in coastal districts.')],
    ['Soil pH', 'Multi-parameter probe', t('প্রোবে অন্তর্ভুক্ত', 'in probe'), t('কম দামের pH ড্রিফট করে — প্রবণতা হিসেবে দেখুন।', 'Low-cost pH drifts — use as a trend.')],
    ['Soil N, P, K', 'RS485 NPK probe', '8,000–15,000', t('শুধু আনুমানিক; মাটি পরীক্ষা ছাড়া সার মাত্রা নয়।', 'Indicative only; never a dose without a soil test.')],
    ['Air temp · humidity · pressure', 'SHT31 / BME280 + shield', '500–1,200', t('তাপ চাপ, রোগের আবহাওয়া, ঝড়ের সংকেত।', 'Heat stress, disease weather, storm cue.')],
    ['Rainfall', 'Tipping bucket 0.2 mm', '2,500–6,000', t('সেচ বাদ, স্প্রের সময়, বন্যা সংকেত।', 'Skip irrigation, time spraying, flood signal.')],
    ['Water level', 'JSN-SR04T / submersible', '800–1,500 / 4,000–10,000', t('AWD পাইপ, খাল বা পুকুর।', 'AWD tube, canal or pond.')],
    ['Wind (optional)', 'Cup anemometer', '3,000–6,000', t('স্প্রে উড়ে যাওয়া ও ঝড়।', 'Spray drift and storm warning.')],
    ['Lightning (optional)', 'AS3935-class detector', '2,000–4,000', t('খোলা মাঠে "আশ্রয় নিন" সতর্কতা।', 'Open-field "take shelter" alert.')],
    ['Controller', 'ESP32 board', '600–1,000', t('সেন্সর পড়ে, মাঝে ঘুমায়।', 'Reads sensors, sleeps between cycles.')],
    ['Connectivity', 'LTE Cat-1 modem / LoRa', '3,500–6,500', t('২জি-মডিউল পুরোনো হচ্ছে; LoRa ব্যান্ডে BTRC নিয়ম দেখুন।', '2G modules may age out; check BTRC rules for LoRa.')],
  ]

  return (
    <div>
      {/* Header */}
      <section className="bg-gradient-to-br from-brand-900 via-brand-800 to-brand-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid lg:grid-cols-[1.4fr_1fr] gap-8 items-end">
          <div>
            <p className="text-sm font-bold tracking-widest text-leaf uppercase">{t('হার্ডওয়্যার · স্তর ২', 'Hardware · Tier 2')}</p>
            <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold text-balance">{t('মাঠ সেন্সর নোড — প্রোটোটাইপ মডেল', 'The field sensor node — prototype model')}</h1>
            <p className="mt-4 text-brand-50/90 text-lg max-w-2xl">
              {t('ESP32 বা Arduino দিয়ে তৈরি কম খরচের নোড মাটি, বাতাস, বৃষ্টি ও পানি মাপে। নিচের মডেলে প্রতিটি অংশে ক্লিক করুন, মান বদলান, আর দেখুন এআই কী সিদ্ধান্ত নেয়।', 'A low-cost node built on an ESP32 or Arduino measures soil, air, rain and water. Click any part of the model below, change the conditions, and watch the AI decide.')}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/connect" className="btn bg-white text-brand-800 hover:bg-brand-50 !min-h-[48px] !px-5">
                <Plug className="w-4 h-4" /> {t('আমার সেন্সর যুক্ত করুন', 'Connect my sensor')}
              </Link>
              <Link to="/download#firmware" className="btn border border-white/40 text-white hover:bg-white/10 !min-h-[48px] !px-5">
                <Download className="w-4 h-4" /> {t('ফার্মওয়্যার ডাউনলোড', 'Download firmware')}
              </Link>
            </div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 p-5 text-sm space-y-2">
            <p className="font-semibold flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-leaf" /> {t('সেন্সর ঐচ্ছিক — কখনো একমাত্র ভরসা নয়', 'Sensors are optional — never a single point of failure')}</p>
            <p className="text-brand-50/85">{t('মূল সেবা হার্ডওয়্যার ছাড়াই চলে। নোড একটি প্লট বা গ্রামের নির্ভুলতা বাড়ায়।', 'The core service works with no hardware. The node sharpens accuracy for a plot or a village.')}</p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-14">
        {/* Model + inspector */}
        <section className="grid lg:grid-cols-[1.6fr_1fr] gap-5">
          <div className="card p-3 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-3">
              <h2 className="section-title"><Radio className="w-[18px] h-[18px] text-brand-600" /> {t('লাইভ নোড মডেল', 'Live node model')}</h2>
              <SourceBadge />
            </div>
            <div className="rounded-xl overflow-hidden border border-line">
              <NodeModel v={values} selected={part} onSelect={setPart} />
            </div>
            <p className="text-xs text-ink-3 mt-2 px-1">{t('সবুজ বিন্দুতে ক্লিক বা ট্যাব করে অংশ বেছে নিন। মাটির রং আর্দ্রতা অনুযায়ী বদলায়।', 'Click or tab to the dots to inspect a part. Soil colour follows moisture.')}</p>
          </div>

          <div className="space-y-5">
            <div className="card p-5" aria-live="polite">
              <p className="text-xs font-bold uppercase tracking-wide text-brand-600">{t('নির্বাচিত অংশ', 'Selected part')}</p>
              <h3 className="mt-1 text-xl font-bold text-ink">{t(info.name)}</h3>
              <p className="text-sm text-ink-3 font-mono mt-0.5">{info.model}</p>
              {live !== undefined && (
                <p className="mt-3 text-3xl font-extrabold text-brand-700 dark:text-brand-300 num">{n(Number(live).toFixed(1))}</p>
              )}
              <p className="mt-3 text-sm text-ink-2 leading-relaxed">{t(info.why)}</p>
              <p className="mt-3 text-xs text-ink-3">{t('আনুমানিক খরচ', 'Approx. cost')}: <span className="font-semibold text-ink">৳ {n(info.cost)}</span> {t('(পরিকল্পনা পরিসর, কোটেশন নয়)', '(planning range, not a quote)')}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {Object.entries(NODE_PARTS).map(([k, p]) => (
                  <button key={k} onClick={() => setPart(k)} className={`chip !py-1 border transition ${part === k ? 'bg-brand-600 text-white border-brand-600' : 'border-line text-ink-2 hover:bg-subtle'}`}>
                    {t(p.name).split(' ·')[0].split(' (')[0]}
                  </button>
                ))}
              </div>
            </div>
            <div className="card p-5 grid grid-cols-2 gap-3 text-sm">
              {[
                [Battery, t('ঘুম চক্র', 'Duty cycle'), t('১৫–৩০ মিনিট', '15–30 min')],
                [Cloud, t('প্রোটোকল', 'Protocol'), 'HTTPS · MQTT/TLS'],
                [Usb, t('USB', 'USB'), '115200 baud JSON'],
                [Gauge, t('লাইট নোড খরচ', 'Lite node cost'), '৳ 12k–20k'],
              ].map(([Icon, k, v]) => (
                <div key={k} className="flex items-center gap-2">
                  <IconBadge icon={Icon} tone="green" variant="soft" size="sm" />
                  <span><span className="block text-xs text-ink-3">{k}</span><span className="font-semibold text-ink">{v}</span></span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Playground + engine */}
        <section>
          <h2 className="text-2xl sm:text-3xl font-bold text-ink flex items-center gap-2"><BrainCircuit className="w-7 h-7 text-brand-600" /> {t('নিজে চেষ্টা করুন: এআই কীভাবে সিদ্ধান্ত নেয়', 'Try it: how the AI decides')}</h2>
          <p className="text-ink-2 mt-1">{t('স্বচ্ছ নিয়ম (FAO-56 পানি হিসাব ও AWD), যা একজন কৃষিবিদ যাচাই করতে পারেন।', 'Transparent rules (FAO-56 water balance and AWD) that an agronomist can review.')}</p>
          <div className="mt-6 grid lg:grid-cols-[1fr_1.15fr] gap-5">
            <div className="card p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="label">{t('ফসল', 'Crop')}</span>
                  <Select ariaLabel="Crop" value={crop} onChange={setCrop} options={Object.entries(CROPS).map(([k, c]) => ({ value: k, label: t(c.label) }))} />
                </div>
                <div>
                  <span className="label">{t('পর্যায়', 'Stage')}</span>
                  <Select ariaLabel="Stage" value={String(stage)} onChange={(v) => setStage(+v)} options={STAGES.map((s, i) => ({ value: String(i), label: t(s) }))} />
                </div>
                <div>
                  <span className="label">{t('মাটি', 'Soil')}</span>
                  <Select ariaLabel="Soil" value={soil} onChange={setSoil} options={Object.entries(SOILS).map(([k, s]) => ({ value: k, label: t(s.label) }))} />
                </div>
                <div>
                  <label htmlFor="area" className="label">{t('জমি (শতক)', 'Area (shotok)')}</label>
                  <input id="area" type="number" min="1" max="1000" className="input" value={area} onChange={(e) => setArea(Math.max(1, Math.min(1000, +e.target.value || 1)))} />
                </div>
              </div>
              <Slider id="s-m" label={t('মাটির আর্দ্রতা (১৫ সেমি)', 'Soil moisture (15 cm)')} value={Math.round(values.moisture)} min={5} max={100} unit="%" onChange={(v) => setManual({ moisture: v })} />
              <Slider id="s-w" label={t('AWD পাইপে পানি', 'Water in AWD tube')} value={Math.round(values.waterLevel)} min={-22} max={10} unit=" cm" onChange={(v) => setManual({ waterLevel: v })} />
              <Slider id="s-ec" label={t('লবণাক্ততা (EC)', 'Salinity (EC)')} value={values.ec} min={0.2} max={12} step={0.1} unit=" dS/m" onChange={(v) => setManual({ ec: v })} />
              <Slider id="s-r" label={t('৪৮ ঘণ্টার বৃষ্টির পূর্বাভাস', 'Rain forecast, next 48 h')} value={rain48} min={0} max={80} unit=" mm" onChange={(v) => { setRain48(v); setManual({ rainfall: v > 0 ? +(v / 10).toFixed(1) : 0 }) }} />
              <Slider id="s-et" label={t('ET₀ (বাষ্পীভবন চাহিদা)', 'ET₀ (evaporative demand)')} value={et0} min={1} max={8} step={0.5} unit=" mm/d" onChange={setEt0} />
              <div className="flex flex-wrap gap-2 pt-1">
                <button onClick={simulateWatering} className="btn-outline"><Droplets className="w-4 h-4" /> {t('পানি ঢালুন', 'Pour water')}</button>
                <button onClick={simulateDrying} className="btn-outline"><Sprout className="w-4 h-4" /> {t('শুকাতে দিন', 'Let it dry')}</button>
              </div>
              {source !== 'sim' && <p className="text-xs text-ink-3">{t('আসল ডিভাইস যুক্ত — পরের রিডিং এলে স্লাইডারের মান বদলে যাবে।', 'A real device is connected — the next reading will overwrite slider values.')}</p>}
            </div>

            <div className="space-y-5">
              <div className="card overflow-hidden" aria-live="polite">
                <div className={`${actCls} text-white px-5 py-4 flex items-center gap-3`}>
                  <ActIcon className="w-8 h-8 shrink-0" />
                  <div>
                    <p className="text-xs uppercase tracking-wide font-bold opacity-80">{t('এআই সিদ্ধান্ত', 'AI decision')}</p>
                    <p className="text-xl font-bold">{t(actLabel)}</p>
                  </div>
                  {advice.minutes && (
                    <div className="ml-auto text-right">
                      <p className="text-2xl font-extrabold num">{n(advice.minutes)} {t('মিনিট', 'min')}</p>
                      <p className="text-xs opacity-80">{advice.when === 'today' ? t('আজই', 'today') : t('কাল ভোর ৬টা', 'tomorrow 6 AM')} · ~{n(advice.mm)} mm</p>
                    </div>
                  )}
                  {advice.action === 'wait' && advice.days && <p className="ml-auto text-sm font-semibold">~{n(advice.days)} {t('দিন পর দেখব', 'day(s) to go')}</p>}
                </div>
                <ul className="p-5 space-y-2">
                  {advice.why.map((w) => (
                    <li key={w.k} className="flex gap-2 text-sm text-ink"><CheckCircle2 className="w-4 h-4 mt-0.5 text-brand-600 shrink-0" /> {n(t(w.text))}</li>
                  ))}
                </ul>
                <div className="mx-5 mb-5 rounded-xl bg-subtle p-3">
                  <p className="text-xs font-bold text-ink-3 flex items-center gap-1.5"><MessageSquareText className="w-3.5 h-3.5" /> {t('কৃষকের এসএমএস', 'SMS to the farmer')} · {n(seg.len)} {t('অক্ষর', 'chars')} · {n(seg.parts)} {t('অংশ', 'part(s)')}</p>
                  <p className="mt-1 text-sm text-ink">{sms}</p>
                </div>
                <div className="px-5 pb-5">
                  <button onClick={() => openCall('incoming', 'irrigation')} className="btn-primary w-full"><PhoneIncoming className="w-4 h-4" /> {t('এআই আমাকে কল করে বলুক', 'Have the AI call me with this')}</button>
                </div>
              </div>

              <div className="card p-5">
                <h3 className="section-title"><Sprout className="w-[18px] h-[18px] text-brand-600" /> {t('এই মাটিতে কোন ফসল', 'Which crop fits this soil')}</h3>
                <ol className="mt-3 space-y-3">
                  {fit.map((f, i) => (
                    <li key={f.name.en}>
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="font-semibold text-ink">{n(i + 1)}. {t(f.name)}</span>
                        <span className="font-bold text-brand-700 dark:text-brand-300 num">{n(f.score)}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-subtle mt-1.5 overflow-hidden"><div className="h-full bg-brand-500 rounded-full transition-all duration-500" style={{ width: `${f.score}%` }} /></div>
                      <p className="text-xs text-ink-3 mt-1">{n(f.reasons.map((r) => t(r)).join(' · '))}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </section>

        {/* Data flow */}
        <section>
          <h2 className="text-2xl sm:text-3xl font-bold text-ink">{t('সেন্সর থেকে পরামর্শ', 'From sensor to advice')}</h2>
          <ol className="mt-6 grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {[
              [Droplets, t('সেন্সর', 'Sensors'), t('মাটি ×২, তাপ, EC/pH, বাতাস, বৃষ্টি, পানি', 'Soil ×2, temp, EC/pH, air, rain, water')],
              [Cpu, 'ESP32', t('পড়ে, সময় দেয়, ঘুমায়', 'Reads, timestamps, sleeps')],
              [Wifi, t('আপলোড', 'Upload'), t('LTE/Wi-Fi → HTTPS বা MQTT/TLS', 'LTE/Wi-Fi → HTTPS or MQTT/TLS')],
              [BrainCircuit, t('নিয়ম + এমএল', 'Rules + ML'), t('সেচ, ফসল, বন্যা ঝুঁকি', 'Irrigation, crop fit, flood risk')],
              [PhoneIncoming, t('কৃষক', 'Farmer'), t('ভয়েস · এসএমএস · অ্যাপ', 'Voice · SMS · app')],
            ].map(([Icon, title, sub], i) => (
              <li key={title} className="card p-4 relative">
                <IconBadge icon={Icon} tone="green" variant="soft" size="md" />
                <p className="mt-3 font-semibold text-ink">{n(i + 1)}. {title}</p>
                <p className="text-xs text-ink-2 mt-0.5">{sub}</p>
                {i < 4 && <ArrowRight className="hidden lg:block absolute -right-3 top-1/2 w-4 h-4 text-ink-3" />}
              </li>
            ))}
          </ol>
        </section>

        {/* Sensor table */}
        <section>
          <h2 className="text-2xl sm:text-3xl font-bold text-ink">{t('সেন্সর তালিকা ও খরচ', 'Sensors and what to expect')}</h2>
          <p className="text-sm text-ink-3 mt-1">{t('খরচ ২০২৬-এর আনুমানিক পরিকল্পনা পরিসর (টাকা), বর্তমান কোটেশন নয়। কেনার আগে স্থানীয় সরবরাহকারীর কাছে দাম নিন।', 'Costs are indicative 2026 planning ranges in BDT, not current quotes. Re-quote from local suppliers before ordering.')}</p>
          <div className="mt-5 card overflow-x-auto">
            <table className="w-full text-sm min-w-[720px]">
              <thead className="bg-subtle text-left text-ink-2">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">{t('মাপ', 'Measure')}</th>
                  <th scope="col" className="px-4 py-3 font-semibold">{t('উদাহরণ সেন্সর', 'Example sensor')}</th>
                  <th scope="col" className="px-4 py-3 font-semibold">{t('খরচ (৳)', 'Cost (BDT)')}</th>
                  <th scope="col" className="px-4 py-3 font-semibold">{t('কেন ও সীমা', 'Why it matters, limits')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {sensors.map(([m, s, c, w]) => (
                  <tr key={m}>
                    <th scope="row" className="px-4 py-3 font-semibold text-ink text-left">{m}</th>
                    <td className="px-4 py-3 text-ink-2">{s}</td>
                    <td className="px-4 py-3 text-ink num whitespace-nowrap">{c}</td>
                    <td className="px-4 py-3 text-ink-2">{w}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Lite vs Full */}
        <section className="grid md:grid-cols-2 gap-5">
          {[
            [t('লাইট নোড (প্রস্তাবিত প্রোটোটাইপ)', 'Lite node (recommended prototype)'), '৳ 12,000–20,000', [t('মাটির আর্দ্রতা ×২, মাটির তাপমাত্রা', 'Soil moisture ×2, soil temperature'), t('বাতাসের সেন্সর, বৃষ্টি মাপক', 'Air sensor, rain gauge'), t('পানির স্তর (AWD)', 'Water level (AWD)'), 'ESP32, LTE modem, solar'], true],
            [t('ফুল নোড (পাইলট গ্রাম)', 'Full node (pilot village)'), '৳ 30,000–45,000', [t('লাইট নোডের সব', 'Everything in Lite'), t('মাল্টি-প্যারামিটার প্রোব (EC, pH, NPK)', 'Multi-parameter soil probe (EC, pH, NPK)'), t('বজ্রপাত ও বাতাস সেন্সর', 'Lightning and wind sensors'), t('ইউনিয়ন ডিজিটাল সেন্টারে যৌথ নোড', 'Shared node at a Union Digital Centre')], false],
          ].map(([title, cost, items, rec]) => (
            <div key={title} className={`card p-6 ${rec ? 'ring-2 ring-brand-500' : ''}`}>
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-lg font-bold text-ink">{title}</h3>
                <span className="chip bg-brand-600 text-white whitespace-nowrap">{cost}</span>
              </div>
              <ul className="mt-4 space-y-2">
                {items.map((it) => <li key={it} className="flex gap-2 text-sm text-ink"><CheckCircle2 className="w-4 h-4 mt-0.5 text-brand-600 shrink-0" /> {it}</li>)}
              </ul>
            </div>
          ))}
        </section>

        {/* Quality notes */}
        <section>
          <h2 className="text-2xl sm:text-3xl font-bold text-ink flex items-center gap-2"><Wrench className="w-7 h-7 text-brand-600" /> {t('নকশা ও মান', 'Design and quality notes')}</h2>
          <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              [t('প্রতিনিধিত্ব', 'Representativeness'), t('একটি প্রোব একটি বিন্দু মাপে। একটি নোড আশপাশের একই মাটি ও ফসলের প্লটের প্রতিনিধি; স্যাটেলাইট সূচক দিয়ে বিস্তৃত করুন।', 'A probe measures one point. One node stands for nearby parcels with similar soil and crop; extend it with satellite indices.')],
              [t('ক্যালিব্রেশন', 'Calibration'), t('মাটির ধরন অনুযায়ী আর্দ্রতা ক্যালিব্রেশন; pH, EC ও পুষ্টি ল্যাব পরীক্ষার সাথে মিলিয়ে নিন।', 'Gravimetric moisture calibration per soil type; cross-check pH, EC and nutrients with a lab test.')],
              [t('শক্তি ও ডাটা', 'Power and data'), t('১৫–৩০ মিনিট পরপর পাঠায়; বৃষ্টি বা পানি দ্রুত বাড়লে সাথে সাথে। ডিভাইস ও সার্ভার দুই জায়গায় সময় লেখা।', 'Sends every 15–30 min, immediately on rain or a fast water rise. Timestamped on device and server.')],
              [t('রক্ষণাবেক্ষণ', 'Maintenance'), t('ইউনিয়ন ডিজিটাল সেন্টারের উদ্যোক্তা প্রোব পরিষ্কার করেন, ব্যাটারি দেখেন ও ত্রুটি জানান।', 'A Union Digital Centre entrepreneur cleans probes, checks the battery and reports faults.')],
            ].map(([title, body]) => (
              <div key={title} className="card p-5">
                <h3 className="font-bold text-ink">{title}</h3>
                <p className="text-sm text-ink-2 mt-1.5 leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
          <p className="mt-4 text-sm text-ink-2">
            <strong className="text-ink">{t('প্রোটোটাইপ পথ:', 'Prototype path:')}</strong> {t('প্রথমে এক ট্রে মাটিতে লাইট নোড পরীক্ষা; তারপর অন্তত তিন সপ্তাহ একটি মাঠে, যাতে একটি ভেজা-শুকনো চক্র থাকে।', 'bench-test the Lite node on a tray of soil; then a field plot for at least three weeks that includes a wetting and drying cycle.')}
          </p>
        </section>
      </div>
    </div>
  )
}
