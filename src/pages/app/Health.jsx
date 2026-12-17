import { useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AlertOctagon, ArrowRight, BadgeCheck, CheckCircle2, ChevronRight, CloudLightning, CloudRain, Droplets, Eye, Glasses, Hand, HeartPulse, Hospital, Leaf, Loader2, Phone, ScanLine, Shield, ShieldCheck, Shirt, Siren, Sun, ThermometerSun, Upload, Wind, XCircle, Ribbon, Activity,
} from 'lucide-react'
import { useLang } from '../../context/AppContext'
import { IMG, emergencyContacts, forecast7, healthCentres, healthRisk, healthTopics } from '../../data/mock'
import { useStore } from '../../context/StoreContext'
import PageBanner from '../../components/PageBanner'
import { ArcGauge, Card, CardHeader, IconBadge, Modal, Select, Tabs } from '../../components/ui'

const TOPIC_ICON = { cancer: Ribbon, lungs: Wind, skin: Eye, safe: ShieldCheck }

function RiskCheckModal({ open, onClose }) {
  const { t, n } = useLang()
  const qs = [
    t('গত মাসে কি কীটনাশক স্প্রে করেছেন?', 'Did you spray pesticide in the last month?'),
    t('স্প্রের সময় কি মাস্ক ও গ্লাভস পরেননি?', 'Did you spray without a mask and gloves?'),
    t('স্প্রের সময় কি খেয়েছেন, পান বা ধূমপান করেছেন?', 'Did you eat, chew betel or smoke while spraying?'),
    t('স্প্রের পর কি মাথা ঘোরা, বমি ভাব বা ত্বক জ্বালা হয়েছে?', 'Any dizziness, nausea or skin burning after spraying?'),
    t('খালি বোতল কি পানিতে বা মাঠে ফেলেছেন?', 'Did you throw empty containers in water or the field?'),
  ]
  const [ans, setAns] = useState({})
  const score = Object.values(ans).filter(Boolean).length
  const done = Object.keys(ans).length === qs.length
  const level = score <= 1 ? ['green', t('কম ঝুঁকি', 'Low risk')] : score <= 3 ? ['amber', t('মাঝারি ঝুঁকি', 'Moderate risk')] : ['red', t('বেশি ঝুঁকি', 'Higher risk')]
  return (
    <Modal open={open} onClose={onClose} title={t('আমার স্বাস্থ্য ঝুঁকি যাচাই', 'Check my health risk')}>
      <ol className="space-y-3">
        {qs.map((q, i) => (
          <li key={i} className="rounded-2xl border border-line p-3">
            <p className="text-sm text-ink">
              {n(i + 1)}. {q}
            </p>
            <div className="flex gap-2 mt-2">
              {[
                [true, t('হ্যাঁ', 'Yes')],
                [false, t('না', 'No')],
              ].map(([v, l]) => (
                <button key={l} onClick={() => setAns((a) => ({ ...a, [i]: v }))} className={`flex-1 rounded-xl border py-2 text-sm font-semibold transition ${ans[i] === v ? 'bg-brand-600 border-brand-600 text-white' : 'border-line text-ink-2 hover:bg-subtle'}`} aria-pressed={ans[i] === v}>
                  {l}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ol>
      {done && (
        <div className={`mt-4 rounded-2xl p-4 ${level[0] === 'green' ? 'bg-brand-50 dark:bg-brand-900/40' : level[0] === 'amber' ? 'bg-amber-50 dark:bg-amber-500/10' : 'bg-red-50 dark:bg-red-500/10'}`} role="status">
          <p className="font-bold text-ink">{level[1]}</p>
          <p className="text-sm text-ink-2 mt-1">
            {score >= 2
              ? t('সুরক্ষা সরঞ্জাম পরুন, স্প্রের সময় খাওয়া-ধূমপান বন্ধ রাখুন। উপসর্গ থাকলে নিকটস্থ উপজেলা স্বাস্থ্য কমপ্লেক্সে যান।', 'Wear protective gear and avoid eating or smoking while spraying. If you have symptoms, visit the nearest Upazila Health Complex.')
              : t('চমৎকার! এই অভ্যাসগুলো বজায় রাখুন।', 'Great! Keep up these habits.')}
          </p>
          <p className="text-[11px] text-ink-3 mt-2">{t('এটি শুধু নির্দেশনা, রোগনির্ণয় নয়।', 'This is guidance only, never a diagnosis.')}</p>
        </div>
      )}
    </Modal>
  )
}

function SpraySafe() {
  const { t, n } = useLang()
  const [row, setRow] = useState('0')
  const [needed, setNeeded] = useState(null)
  const pesticideTable = useStore().kb
  const kb = pesticideTable[+row] ?? pesticideTable[0]
  const rainSoon = forecast7[1].rain >= 40
  const [gear, setGear] = useState({ mask: false, gloves: false, sleeves: false, goggles: false })
  const allGear = Object.values(gear).every(Boolean)
  if (!kb) return <Card className="card-pad text-sm text-ink-2">{t('যাচাইকৃত টেবিলে এখনো কোনো সারি নেই।', 'The verified table has no rows yet.')}</Card>

  return (
    <div className="grid lg:grid-cols-12 gap-4 sm:gap-5">
      <Card className="card-pad lg:col-span-7">
        <CardHeader icon={ShieldCheck} title={t('স্প্রে-সেফ চেকার', 'Spray-Safe checker')} extra={<span className="chip bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200 ml-1">{t('যাচাইকৃত টেবিল', 'Verified table')}</span>} />
        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <span className="label">{t('ফসল ও সমস্যা', 'Crop & problem')}</span>
            <Select ariaLabel="Crop and problem" value={row} onChange={(v) => { setRow(v); setNeeded(null) }} options={pesticideTable.map((r, i) => ({ value: String(i), label: `${t(r.crop)} · ${t(r.problem)}` }))} />
          </div>
          <div>
            <span className="label">{t('সীমা পার হয়েছে?', 'Threshold crossed?')} <span className="text-ink-3 font-normal">({t(kb.threshold)})</span></span>
            <div className="flex gap-2">
              {[
                [true, t('হ্যাঁ', 'Yes')],
                [false, t('না', 'No')],
              ].map(([v, l]) => (
                <button key={l} onClick={() => setNeeded(v)} className={`flex-1 rounded-xl border min-h-[44px] text-sm font-semibold transition ${needed === v ? 'bg-brand-600 border-brand-600 text-white' : 'border-line text-ink-2 hover:bg-subtle'}`} aria-pressed={needed === v}>
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>

        <ol className="mt-5 space-y-3">
          <li className="flex gap-3">
            <IconBadge icon={Leaf} tone="green" variant="soft" size="sm" />
            <div>
              <p className="font-semibold text-sm text-ink">{t('১. আগে অরাসায়নিক উপায়', '1. Non-chemical options first')}</p>
              <p className="text-sm text-ink-2">{t(kb.nonChem)}</p>
            </div>
          </li>
          {needed === false && (
            <li className="rounded-2xl bg-brand-50 dark:bg-brand-900/40 p-4 flex gap-3 animate-rise">
              <BadgeCheck className="w-6 h-6 text-brand-600 shrink-0" />
              <p className="text-sm text-ink">{t('স্প্রে দরকার নেই। অরাসায়নিক পদ্ধতি চালিয়ে যান এবং ৩ দিন পর আবার দেখুন। আপনি একটি অপ্রয়োজনীয় স্প্রে এড়ালেন!', 'No spray needed. Continue non-chemical control and check again in 3 days. You just avoided an unnecessary spray!')}</p>
            </li>
          )}
          {needed && (
            <>
              <li className="flex gap-3 animate-rise">
                <IconBadge icon={rainSoon ? CloudRain : Sun} tone={rainSoon ? 'amber' : 'green'} variant="soft" size="sm" />
                <div>
                  <p className="font-semibold text-sm text-ink">{t('২. আবহাওয়ার সময়', '2. Weather window')}</p>
                  <p className={`text-sm ${rainSoon ? 'text-amber-700 dark:text-amber-300 font-semibold' : 'text-ink-2'}`}>
                    {rainSoon
                      ? t(`আগামীকাল বৃষ্টির সম্ভাবনা ${n(forecast7[1].rain)}% — এখন স্প্রে করবেন না, ধুয়ে পানিতে মিশবে। বুধবার ভোরে স্প্রে করুন।`, `Rain chance tomorrow ${forecast7[1].rain}% — do not spray now; it will wash off into water. Spray Wednesday early morning.`)
                      : t('আবহাওয়া উপযুক্ত। ভোরে বা বিকেলে বাতাস কম থাকলে স্প্রে করুন।', 'Weather is suitable. Spray early morning or late afternoon when wind is low.')}
                  </p>
                </div>
              </li>
              <li className="flex gap-3 animate-rise">
                <IconBadge icon={Droplets} tone="sky" variant="soft" size="sm" />
                <div className="flex-1">
                  <p className="font-semibold text-sm text-ink">{t('৩. সঠিক পণ্য ও মাত্রা (স্থানীয় এককে)', '3. Registered product & dose (local units)')}</p>
                  <div className="mt-1 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    {[
                      [t('পণ্য', 'Product'), kb.product],
                      [t('প্রতি লিটার', 'Per litre'), t(kb.dosePerLitre)],
                      [t('প্রতি শতক', 'Per shotok'), t(kb.dosePerShotok)],
                      [t('পুনঃপ্রবেশ', 'Re-entry'), t(kb.reentry)],
                    ].map(([k, v]) => (
                      <div key={k} className="rounded-xl bg-subtle p-2">
                        <div className="text-ink-3">{k}</div>
                        <div className="font-semibold text-ink num">{v}</div>
                      </div>
                    ))}
                  </div>
                  <p className="text-[11px] text-ink-3 mt-1.5">
                    {t('উৎস', 'Source')}: {kb.source} · {t('পর্যালোচক', 'Reviewer')}: {kb.reviewer}
                  </p>
                </div>
              </li>
              <li className="flex gap-3 animate-rise">
                <IconBadge icon={Shirt} tone={allGear ? 'green' : 'red'} variant="soft" size="sm" />
                <div className="flex-1">
                  <p className="font-semibold text-sm text-ink">{t('৪. সুরক্ষা সরঞ্জাম নিশ্চিত করুন', '4. Confirm protective gear')}</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {[
                      ['mask', t('মাস্ক', 'Mask')],
                      ['gloves', t('গ্লাভস', 'Gloves')],
                      ['sleeves', t('লম্বা হাতা', 'Long sleeves')],
                      ['goggles', t('চশমা', 'Goggles')],
                    ].map(([k, l]) => (
                      <button key={k} onClick={() => setGear((g) => ({ ...g, [k]: !g[k] }))} className={`chip !px-3 !py-1.5 border transition ${gear[k] ? 'bg-brand-600 border-brand-600 text-white' : 'border-line text-ink-2'}`} aria-pressed={gear[k]}>
                        {gear[k] ? <CheckCircle2 className="w-3.5 h-3.5" /> : null} {l}
                      </button>
                    ))}
                  </div>
                  {!allGear && <p className="text-xs text-red-600 mt-1.5">{t('সব সরঞ্জাম ছাড়া স্প্রে করবেন না।', 'Do not spray without all gear.')}</p>}
                </div>
              </li>
              <li className="flex gap-3 animate-rise">
                <IconBadge icon={HeartPulse} tone="violet" variant="soft" size="sm" />
                <div>
                  <p className="font-semibold text-sm text-ink">{t('৫. ফসল তোলার আগে অপেক্ষা', '5. Pre-harvest interval')}</p>
                  <p className="text-sm text-ink-2">{t(`স্প্রের পর অন্তত ${kb.phi.bn} ফসল তুলবেন না। আমরা আপনাকে মনে করিয়ে দেব।`, `Do not harvest for at least ${kb.phi.en} after spraying. We will remind you.`)}</p>
                </div>
              </li>
            </>
          )}
        </ol>
      </Card>

      <div className="lg:col-span-5 space-y-4 sm:space-y-5">
        <PacketReader />
        <Card className="card-pad">
          <CardHeader icon={Shield} title={t('স্প্রের নিয়ম', 'Spray rules')} />
          <ul className="space-y-2.5 text-sm">
            {[
              [Hand, t('স্প্রের সময় খাওয়া, পান বা ধূমপান নয়', 'No eating, betel or smoking while spraying')],
              [Wind, t('বাতাসের বিপরীতে স্প্রে নয়', 'Never spray against the wind')],
              [Droplets, t('পরে সাবান দিয়ে ধুয়ে পোশাক বদলান', 'Wash with soap and change clothes after')],
              [XCircle, t('খালি বোতল পুনরায় ব্যবহার বা পানিতে ফেলবেন না', 'Never reuse or dump empty containers in water')],
            ].map(([Icon, l]) => (
              <li key={l} className="flex items-center gap-2.5 text-ink">
                <Icon className="w-4 h-4 text-brand-600 shrink-0" /> {l}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  )
}

function PacketReader() {
  const { t } = useLang()
  const ref = useRef(null)
  const [state, setState] = useState('idle')
  const [img, setImg] = useState(null)
  const onFile = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    setImg(URL.createObjectURL(f))
    setState('reading')
    setTimeout(() => setState('done'), 1800)
    e.target.value = ''
  }
  return (
    <Card className="card-pad">
      <CardHeader icon={ScanLine} title={t('কীটনাশক প্যাকেট রিডার', 'Pesticide packet reader')} extra={<span className="chip bg-blue-600 text-white ml-1">PILOT</span>} />
      <p className="text-sm text-ink-2">{t('প্যাকেটের ছবি তুলুন — আমরা বাংলা লেখা পড়ে পণ্য, বিপদের মাত্রা ও নিষিদ্ধ কিনা যাচাই করব।', "Snap the packet — we read the Bangla text and check the product, hazard class and whether it's banned.")}</p>
      <input ref={ref} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFile} />
      {state === 'idle' && (
        <button onClick={() => ref.current?.click()} className="mt-3 w-full rounded-2xl border-2 border-dashed border-brand-300 dark:border-brand-700 py-6 flex flex-col items-center gap-2 text-brand-700 dark:text-brand-300 hover:bg-brand-50/60 dark:hover:bg-brand-900/30">
          <Upload className="w-6 h-6" />
          <span className="text-sm font-semibold">{t('ছবি আপলোড করুন', 'Upload photo')}</span>
        </button>
      )}
      {state !== 'idle' && (
        <div className="mt-3 flex gap-3">
          <img src={img} alt="" className="w-20 h-20 rounded-xl object-cover" />
          {state === 'reading' ? (
            <p className="flex items-center gap-2 text-sm text-ink-2">
              <Loader2 className="w-4 h-4 animate-spin" /> {t('লেখা পড়া হচ্ছে…', 'Reading label…')}
            </p>
          ) : (
            <div className="text-sm space-y-1 animate-rise">
              <p className="font-semibold text-ink">Imidacloprid 20 SL</p>
              <p className="flex items-center gap-1.5 text-brand-700 dark:text-brand-300"><CheckCircle2 className="w-4 h-4" /> {t('DAE নিবন্ধিত', 'DAE registered')}</p>
              <p className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300"><AlertOctagon className="w-4 h-4" /> {t('বিপদ শ্রেণি: II (মাঝারি)', 'Hazard class: II (moderate)')}</p>
              <p className="flex items-center gap-1.5 text-brand-700 dark:text-brand-300"><BadgeCheck className="w-4 h-4" /> {t('নিষিদ্ধ তালিকায় নেই', 'Not on the banned list')}</p>
              <button onClick={() => setState('idle')} className="text-xs font-semibold text-brand-600 underline">{t('আরেকটি স্ক্যান', 'Scan another')}</button>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}

export default function Health() {
  const { t, n } = useLang()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') ?? 'prevention'
  const setTab = (v) => setParams({ tab: v }, { replace: true })
  const [riskOpen, setRiskOpen] = useState(false)
  const [topic, setTopic] = useState(null)
  const currentTopic = useMemo(() => healthTopics.find((x) => x.id === topic), [topic])

  const tabs = [
    { value: 'prevention', label: t('রোগ প্রতিরোধ', 'Disease Prevention'), icon: ShieldCheck },
    { value: 'pesticide', label: t('কীটনাশক নিরাপত্তা', 'Pesticide Safety'), icon: Leaf },
    { value: 'weather', label: t('আবহাওয়া সতর্কতা', 'Weather Alerts'), icon: CloudLightning },
    { value: 'tips', label: t('স্বাস্থ্য টিপস', 'Health Tips'), icon: HeartPulse },
    { value: 'emergency', label: t('জরুরি', 'Emergency'), icon: Siren },
  ]

  return (
    <div className="space-y-5">
      <PageBanner eyebrow={t('স্বাস্থ্য ও নিরাপত্তা', 'Health & Safety')} title={t('সুস্থ থাকুন, নিরাপদে থাকুন', 'Stay healthy, stay safe')} subtitle={t('কৃষক বন্ধু, আপনার স্বাস্থ্য ও নিরাপত্তা আমাদের অগ্রাধিকার। জানুন, সতর্ক থাকুন, সুস্থ থাকুন।', 'Farmer friend, your health and safety are our priority. Know, stay alert, stay well.')} />

      <Card className="p-2">
        <Tabs items={tabs} value={tab} onChange={setTab} />
      </Card>

      {tab === 'prevention' && (
        <div className="space-y-5 animate-rise">
          <div className="grid lg:grid-cols-12 gap-4 sm:gap-5">
            <Card className="lg:col-span-8 overflow-hidden grid md:grid-cols-2">
              <div className="p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <IconBadge icon={ShieldCheck} tone="green" size="lg" />
                  <div>
                    <h2 className="text-xl font-bold text-ink">{t('রোগ প্রতিরোধ', 'Disease Prevention')}</h2>
                    <p className="text-sm text-ink-2">{t('কৃষি কাজের ঝুঁকি কমান, সুস্থ থাকুন প্রতিদিন', 'Reduce farm-work risks, stay well every day')}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-ink-2 leading-relaxed">
                  {t('কীটনাশক, অতিরিক্ত রাসায়নিক সার এবং দীর্ঘ সময় মাঠে কাজ করার ফলে কৃষকদের মধ্যে বিভিন্ন স্বাস্থ্য ঝুঁকি থাকে। মাটিবন্ধু দিচ্ছে নিরাপদ কাজের নির্দেশনা, স্বাস্থ্য সতর্কতা এবং নিয়মিত স্বাস্থ্য পর্যবেক্ষণের পরামর্শ।', 'Pesticides, excess chemical fertiliser and long hours in the field carry health risks for farmers. MatiBondhu gives safe-work guidance, health alerts and regular check-up reminders.')}
                </p>
                <button onClick={() => setRiskOpen(true)} className="btn-primary mt-5 !rounded-full !px-6">
                  {t('আমার স্বাস্থ্য ঝুঁকি দেখুন', 'Check My Health Risk')} <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <div className="relative min-h-[220px]">
                <img src={IMG.spraying} alt={t('কীটনাশক স্প্রে করছেন একজন কৃষক', 'A farmer spraying pesticide')} className="absolute inset-0 w-full h-full object-cover object-[72%_60%]" loading="lazy" />
                <div className="absolute right-3 top-3 bottom-3 flex flex-col justify-center gap-2">
                  {[
                    [ShieldCheck, t('সংস্পর্শ কমান', 'Lower exposure')],
                    [Leaf, t('নিরাপদ কীটনাশক ব্যবহার', 'Safer pesticide use')],
                    [HeartPulse, t('ভালো স্বাস্থ্য', 'Better health')],
                  ].map(([Icon, l]) => (
                    <span key={l} className="flex items-center gap-2 rounded-full bg-white/95 pl-1 pr-3 py-1 shadow-lift text-xs font-semibold text-slate-800 max-w-[170px]">
                      <span className="w-8 h-8 rounded-full bg-brand-600 grid place-items-center text-white shrink-0">
                        <Icon className="w-4 h-4" />
                      </span>
                      {l}
                    </span>
                  ))}
                </div>
              </div>
            </Card>

            <Card className="card-pad lg:col-span-4">
              <h2 className="section-title">{t('স্বাস্থ্য ঝুঁকি মূল্যায়ন', 'Health Risk Assessment')}</h2>
              <div className="flex items-center gap-4 mt-3">
                <ArcGauge value={100 - healthRisk.score} label={t(healthRisk.level)} />
                <p className="text-xs text-ink-3">{t('আপনার কাজ ও সেন্সর ডাটার ভিত্তিতে', 'Based on your activity & sensor data')}</p>
              </div>
              <ul className="mt-3 divide-y divide-line">
                {healthRisk.items.map((it) => {
                  const Icon = { pesticide: Leaf, air: Wind, water: Droplets, heat: ThermometerSun }[it.key]
                  return (
                    <li key={it.key} className="flex items-center gap-3 py-2.5 text-sm">
                      <Icon className="w-4 h-4 text-brand-600" />
                      <span className="flex-1 text-ink">{t(it.label)}</span>
                      <span className="font-semibold text-brand-700 dark:text-brand-300">{t(it.value)}</span>
                    </li>
                  )
                })}
              </ul>
              <button onClick={() => setRiskOpen(true)} className="btn-primary w-full mt-3">
                {t('পূর্ণ স্বাস্থ্য রিপোর্ট', 'View Full Health Report')} <ArrowRight className="w-4 h-4" />
              </button>
            </Card>
          </div>

          <Card className="card-pad">
            <CardHeader title={t('দীর্ঘমেয়াদি ও অন্যান্য ঝুঁকি সম্পর্কে জানুন', 'Learn about long-term and other risks')} />
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {healthTopics.map((h) => {
                const Icon = TOPIC_ICON[h.id]
                return (
                  <button key={h.id} onClick={() => setTopic(h.id)} className="text-left rounded-2xl border border-line p-4 hover:shadow-card hover:border-brand-200 transition">
                    <IconBadge icon={Icon} tone={h.color} variant="soft" size="lg" />
                    <h3 className="mt-3 font-bold text-ink">{t(h.title)}</h3>
                    <p className="text-sm text-ink-2 mt-1 line-clamp-2">{t(h.body)}</p>
                    <span className="link-arrow mt-3">
                      {t('জানুন', 'Learn')} <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                )
              })}
            </div>
            <p className="text-[11px] text-ink-3 mt-3">
              {t('আমরা ক্যান্সার প্রতিরোধ বা নিরাময়ের দাবি করি না; লক্ষ্য হলো অপ্রয়োজনীয় কীটনাশক সংস্পর্শ কমানো।', 'We do not claim to prevent or cure cancer; the goal is to reduce avoidable pesticide exposure.')}
            </p>
          </Card>

          <section className="relative overflow-hidden rounded-3xl bg-brand-800 text-white">
            <img src={IMG.cow} alt="" className="absolute inset-0 w-full h-full object-cover opacity-25" loading="lazy" />
            <div className="relative p-6 flex flex-col md:flex-row md:items-center gap-6 justify-between">
              <div>
                <p className="text-2xl font-bold">“{t('সুস্থ কৃষক, সমৃদ্ধ বাংলাদেশ', 'Healthy farmers, prosperous Bangladesh')}”</p>
                <p className="text-brand-100 text-sm">{t('মাটিবন্ধু আপনার পাশে, সবসময়।', 'MatiBondhu is by your side, always.')}</p>
              </div>
              <div className="flex flex-wrap gap-4 text-sm">
                {[
                  [HeartPulse, t('ভালো স্বাস্থ্য', 'Better Health')],
                  [Leaf, t('নিরাপদ কৃষি', 'Safer Farming')],
                  [Sun, t('টেকসই ভবিষ্যৎ', 'Sustainable Future')],
                ].map(([Icon, l]) => (
                  <span key={l} className="flex items-center gap-2">
                    <span className="w-10 h-10 rounded-full bg-white/15 grid place-items-center">
                      <Icon className="w-5 h-5" />
                    </span>
                    {l}
                  </span>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {tab === 'pesticide' && (
        <div className="animate-rise">
          <SpraySafe />
        </div>
      )}

      {tab === 'weather' && (
        <div className="grid md:grid-cols-3 gap-4 sm:gap-5 animate-rise">
          {[
            [ThermometerSun, 'orange', t('তাপপ্রবাহ', 'Heat wave'), [t('দুপুর ১২–৩টা মাঠে কাজ এড়ান', 'Avoid field work 12–3 PM'), t('প্রতি ঘণ্টায় পানি ও স্যালাইন পান করুন', 'Drink water and saline every hour'), t('মাথা ঢেকে রাখুন (মাথাল/গামছা)', 'Cover your head (mathal/gamchha)')]],
            [CloudLightning, 'violet', t('বজ্রপাত', 'Lightning'), [t('খোলা মাঠ থেকে দ্রুত পাকা ঘরে যান', 'Leave open fields for a concrete building'), t('উঁচু গাছ ও বিদ্যুতের খুঁটি থেকে দূরে থাকুন', 'Stay away from tall trees and poles'), t('ঝড়ের ৩০ মিনিট পর বের হন', 'Wait 30 minutes after the last thunder')]],
            [CloudRain, 'sky', t('বন্যা', 'Flood'), [t('বিশুদ্ধ পানি ও শুকনো খাবার মজুত রাখুন', 'Store safe water and dry food'), t('ঘা বা ক্ষত পানিতে লাগাবেন না', 'Keep wounds out of floodwater'), t('ডায়রিয়া হলে খাবার স্যালাইন খান', 'Take oral saline for diarrhoea')]],
          ].map(([Icon, tone, title, pts]) => (
            <Card key={title} className="card-pad">
              <IconBadge icon={Icon} tone={tone} size="lg" />
              <h3 className="mt-3 font-bold text-lg text-ink">{title}</h3>
              <ul className="mt-2 space-y-2">
                {pts.map((p) => (
                  <li key={p} className="flex gap-2 text-sm text-ink-2">
                    <CheckCircle2 className="w-4 h-4 text-brand-600 mt-0.5 shrink-0" /> {p}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
          <Link to="/app/alerts" className="md:col-span-3 btn-outline">
            {t('সব আবহাওয়া সতর্কবার্তা দেখুন', 'See all weather alerts')} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {tab === 'tips' && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-rise">
          {[
            [Glasses, t('চোখের সুরক্ষা', 'Protect your eyes'), t('স্প্রে ও ধান মাড়াইয়ের সময় চশমা পরুন।', 'Wear goggles when spraying and threshing.')],
            [Hand, t('হাত ধোয়া', 'Wash your hands'), t('খাওয়ার আগে ও মাঠ থেকে ফিরে সাবান দিয়ে হাত ধুন।', 'Wash with soap before eating and after fieldwork.')],
            [Activity, t('নিয়মিত চেকআপ', 'Regular check-ups'), t('প্রতি ৬ মাসে উপজেলা স্বাস্থ্য কমপ্লেক্সে পরীক্ষা করান।', 'Get checked at the Upazila Health Complex every 6 months.')],
            [Droplets, t('বিশুদ্ধ পানি', 'Safe water'), t('স্প্রে বোতল যেখানে ধোয়া হয় সেখানের পানি পান করবেন না।', "Don't drink from water where spray tanks are washed.")],
            [Shirt, t('আলাদা পোশাক', 'Separate clothes'), t('স্প্রের পোশাক পরিবারের কাপড় থেকে আলাদা ধুন।', 'Wash spray clothes separately from family laundry.')],
            [ShieldCheck, t('শিশুদের দূরে রাখুন', 'Keep children away'), t('কীটনাশক তালাবদ্ধ জায়গায় শিশুদের নাগালের বাইরে রাখুন।', 'Lock pesticides away from children.')],
          ].map(([Icon, title, body]) => (
            <Card key={title} className="card-pad flex gap-3">
              <IconBadge icon={Icon} tone="green" variant="soft" size="md" />
              <div>
                <h3 className="font-semibold text-ink">{title}</h3>
                <p className="text-sm text-ink-2 mt-0.5">{body}</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'emergency' && (
        <div className="grid lg:grid-cols-12 gap-4 sm:gap-5 animate-rise">
          <Card className="card-pad lg:col-span-7 border-red-200 dark:border-red-500/30">
            <CardHeader icon={Siren} title={t('স্প্রের পর অসুস্থ বোধ করছেন?', 'Feeling unwell after spraying?')} />
            <ol className="space-y-3">
              {[
                [t('থামুন', 'Stop'), t('সাথে সাথে স্প্রে বন্ধ করে ছায়ায় যান।', 'Stop spraying immediately and move to shade.')],
                [t('ধুয়ে ফেলুন', 'Wash'), t('দূষিত কাপড় খুলে সাবান ও প্রচুর পানি দিয়ে শরীর ধুন। চোখে লাগলে ১৫ মিনিট ধুন।', 'Remove contaminated clothes and wash with soap and lots of water. Rinse eyes for 15 minutes.')],
                [t('সাহায্য নিন', 'Get help'), t('কীটনাশকের বোতল/লেবেল সাথে নিয়ে নিকটস্থ উপজেলা স্বাস্থ্য কমপ্লেক্সে যান।', 'Take the pesticide label with you to the nearest Upazila Health Complex.')],
              ].map(([title, body], i) => (
                <li key={title} className="flex gap-3">
                  <span className="w-8 h-8 rounded-full bg-red-500 text-white grid place-items-center font-bold text-sm shrink-0 num">{n(i + 1)}</span>
                  <div>
                    <p className="font-semibold text-ink">{title}</p>
                    <p className="text-sm text-ink-2">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-xs text-ink-3">{t('এটি শুধু নির্দেশনা, রোগনির্ণয় নয়। গুরুতর হলে ৯৯৯-এ কল করুন।', 'Guidance only, never a diagnosis. If serious, call 999.')}</p>
            <div className="mt-4 space-y-2">
              {healthCentres.map((h) => (
                <div key={h.phone} className="flex items-center gap-3 rounded-xl border border-line p-3">
                  <Hospital className="w-5 h-5 text-red-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-ink">{t(h.name)}</p>
                    <p className="text-xs text-ink-3 num">{n(h.dist)} {t('কিমি দূরে', 'km away')}</p>
                  </div>
                  <a href={`tel:${h.phone.replace(/\s/g, '')}`} className="btn-outline !min-h-[36px] !px-3">
                    <Phone className="w-4 h-4" />
                  </a>
                </div>
              ))}
            </div>
          </Card>
          <Card className="card-pad lg:col-span-5">
            <CardHeader icon={Phone} title={t('জরুরি নম্বর', 'Emergency numbers')} />
            <ul className="space-y-2">
              {emergencyContacts.map((c) => (
                <li key={c.number}>
                  <a href={`tel:${c.number}`} className="flex items-center gap-3 rounded-xl border border-line p-3 hover:bg-subtle">
                    <IconBadge icon={Phone} tone={c.number === '999' ? 'red' : 'green'} size="sm" />
                    <span className="flex-1 text-sm font-medium text-ink">{t(c.name)}</span>
                    <span className="font-bold text-lg text-ink num">{n(c.number)}</span>
                    <ChevronRight className="w-4 h-4 text-ink-3" />
                  </a>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      <RiskCheckModal open={riskOpen} onClose={() => setRiskOpen(false)} />
      <Modal open={!!currentTopic} onClose={() => setTopic(null)} title={currentTopic ? t(currentTopic.title) : ''}>
        {currentTopic && (
          <>
            <p className="text-sm text-ink-2 leading-relaxed">{t(currentTopic.body)}</p>
            <ul className="mt-4 space-y-2">
              {currentTopic.points.map((p) => (
                <li key={p.en} className="flex gap-2 text-sm text-ink">
                  <CheckCircle2 className="w-4 h-4 text-brand-600 mt-0.5 shrink-0" /> {t(p)}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[11px] text-ink-3">{t('উৎস: প্রকল্প প্রস্তাবনা (Netra News, C&EN, IJRSI পর্যালোচনা)। নির্দেশনা মাত্র।', 'Source: project proposal (Netra News, C&EN, IJRSI review). Guidance only.')}</p>
          </>
        )}
      </Modal>
    </div>
  )
}
