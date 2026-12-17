import { Link, useNavigate } from 'react-router-dom'
import {
  AlertTriangle, ArrowRight, Bot, CheckCircle2, Cpu, FileBarChart, Leaf, MapPin, Phone, Radio, ShieldCheck, Sprout, Tractor, Camera, CloudSun, Droplet, Sparkles, SearchCheck, Activity,
} from 'lucide-react'
import { useLang } from '../../context/AppContext'
import { useData } from '../../context/DataContext'
import { useSensors } from '../../hooks/useSensors'
import { IMG, farmStats, fields, forecast7, insights, moistureWeek, user } from '../../data/mock'
import PageBanner from '../../components/PageBanner'
import SensorTile from '../../components/SensorTile'
import FieldMap from '../../components/FieldMap'
import { TrendArea } from '../../components/Charts'
import { Card, CardHeader, IconBadge, LEVEL, LiveDot, StatusPill, ViewAll, WeatherIcon } from '../../components/ui'

function greeting(t) {
  const h = new Date().getHours()
  if (h < 12) return t('সুপ্রভাত', 'Good Morning')
  if (h < 17) return t('শুভ অপরাহ্ন', 'Good Afternoon')
  return t('শুভ সন্ধ্যা', 'Good Evening')
}

export function FarmStatusCard() {
  const { t } = useLang()
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-white/95 dark:bg-surface/95 border border-line shadow-card px-4 py-3.5 min-w-[250px]">
      <IconBadge icon={Sprout} tone="green" size="md" />
      <div className="flex-1">
        <div className="text-xs text-ink-2">{t('খামারের অবস্থা', 'Farm Status')}</div>
        <div className="text-xl font-bold text-brand-700 dark:text-brand-300">{t('সুস্থ', 'Healthy')}</div>
        <div className="text-xs text-ink-3">{t('সব সিস্টেম ঠিকঠাক চলছে', 'All systems working fine')}</div>
      </div>
      <CheckCircle2 className="w-6 h-6 text-brand-600" fill="currentColor" stroke="white" />
    </div>
  )
}

export function KpiCard({ icon, tone = 'green', label, value, sub, subTone = 'text-brand-600' }) {
  return (
    <Card className="card-pad flex items-center gap-3.5">
      <IconBadge icon={icon} tone={tone} size="lg" />
      <div className="min-w-0">
        <div className="text-xs sm:text-sm text-ink-2">{label}</div>
        <div className="text-lg sm:text-xl font-bold text-ink leading-tight truncate">{value}</div>
        {sub && <div className={`text-[11px] sm:text-xs mt-0.5 ${subTone}`}>{sub}</div>}
      </div>
    </Card>
  )
}

const ALERT_ICON = { flood: AlertTriangle, storm: AlertTriangle, pest: Leaf, health: ShieldCheck, irrigation: Droplet, lightning: AlertTriangle }

export default function Dashboard() {
  const { t, n } = useLang()
  const { values } = useSensors()
  const { alerts, devices, openCall } = useData()
  const navigate = useNavigate()
  const onlineCount = devices.filter((d) => d.online).length

  const quick = [
    { icon: SearchCheck, label: t('মাটির অবস্থা দেখুন', 'Check Soil Health'), onClick: () => navigate('/app/soil-weather') },
    { icon: Sparkles, label: t('এআই পরামর্শ নিন', 'Get AI Advice'), onClick: () => navigate('/app/assistant') },
    { icon: FileBarChart, label: t('রিপোর্ট দেখুন', 'View Reports'), onClick: () => navigate('/app/reports') },
    { icon: Phone, label: t('এআই-কে কল করুন', 'Call AI Assistant'), onClick: () => openCall('outgoing') },
  ]

  const deviceIcon = { soil: Cpu, weather: Radio, camera: Camera, pump: Droplet }

  return (
    <div className="space-y-5">
      <PageBanner
        title={`${greeting(t)}, ${t(user.name)}!`}
        subtitle={t('আজ আপনার খামারে যা ঘটছে তা দেখুন।', "Here's what's happening with your farm today.")}
        right={<FarmStatusCard />}
      />

      {/* KPI row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard icon={Tractor} label={t('মোট জমি', 'Total Land')} value={`${n(farmStats.totalLand)} ${t('বিঘা', 'Bigha')}`} sub={`+${n(farmStats.landDelta)} ${t('বিঘা (এই মৌসুমে)', 'Bigha (this season)')}`} />
        <KpiCard icon={Sprout} tone="sky" label={t('মোট ফসল', 'Total Crops')} value={t(farmStats.crops)} sub={`${n(farmStats.cropCount)} ${t('টি ফসল', 'Crops')}`} />
        <KpiCard
          icon={Cpu}
          tone="green"
          label={t('সংযুক্ত ডিভাইস', 'Connected Devices')}
          value={`${n(onlineCount)} ${t('টি সংযুক্ত', 'Connected')}`}
          sub={devices.length - onlineCount > 0 ? `${n(devices.length - onlineCount)} ${t('টি অফলাইন', 'Offline')}` : t('সব অনলাইন', 'All Online')}
          subTone={devices.length - onlineCount > 0 ? 'text-red-500' : 'text-brand-600'}
        />
        <KpiCard icon={Leaf} tone="green" label={t('মাটির স্বাস্থ্য', 'Soil Health')} value={t(farmStats.soilHealth)} sub={`pH ${n(farmStats.npk.ph)} | N ${n(farmStats.npk.n)} | P ${n(farmStats.npk.p)} | K ${n(farmStats.npk.k)}`} subTone="text-ink-3" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Sensor data */}
        <Card className="card-pad lg:col-span-5">
          <CardHeader icon={Activity} title={t('সর্বশেষ সেন্সর ডাটা', 'Latest Sensor Data')} action={<LiveDot />} />
          <div className="grid grid-cols-4 gap-2">
            {['moisture', 'soilTemp', 'ph', 'light'].map((k) => (
              <SensorTile key={k} k={k} value={values[k]} short />
            ))}
          </div>
          <div className="flex items-center justify-between mt-4 mb-1 text-sm">
            <span className="text-ink-2">{t('মাটির আর্দ্রতা (গত ৭ দিন)', 'Soil Moisture Trend (Last 7 Days)')}</span>
            <span className="font-semibold text-brand-700 dark:text-brand-300 num">
              {n(Math.round(values.moisture))}% {t('(আজ)', '(Today)')}
            </span>
          </div>
          <TrendArea data={moistureWeek.map((d, i) => ({ ...d, label: t(d.dayBn, d.day), moisture: i === 6 ? Math.round(values.moisture) : d.moisture }))} x="label" y="moisture" name={t('আর্দ্রতা', 'Moisture')} height={170} />
        </Card>

        {/* AI insights */}
        <Card className="card-pad lg:col-span-4">
          <CardHeader icon={Bot} title={t('এআই অন্তর্দৃষ্টি', 'AI Insights')} action={<ViewAll to="/app/assistant" />} />
          <div className="space-y-3">
            {insights.map((i) => (
              <div key={i.id} className={`rounded-2xl border p-3.5 ${i.tone === 'good' ? 'border-brand-100 bg-brand-50/60 dark:bg-brand-900/20 dark:border-brand-800' : 'border-red-100 bg-red-50/50 dark:bg-red-500/10 dark:border-red-500/20'}`}>
                <div className="flex gap-3">
                  <IconBadge icon={i.tone === 'good' ? Sprout : AlertTriangle} tone={i.tone === 'good' ? 'green' : 'red'} size="sm" />
                  <div className="min-w-0">
                    <div className={`font-semibold text-sm ${i.tone === 'good' ? 'text-ink' : 'text-red-600 dark:text-red-300'}`}>{t(i.title)}</div>
                    {i.subtitle && <div className="font-semibold text-sm text-ink">{t(i.subtitle)}</div>}
                    <p className="text-xs text-ink-2 mt-1 leading-relaxed">{t(i.body)}</p>
                    <div className="text-[11px] text-ink-3 mt-1.5 text-right num">{n(i.time)}</div>
                  </div>
                </div>
              </div>
            ))}
            <Link to="/app/health" className="btn-outline w-full">
              {t('বিস্তারিত দেখুন', 'View Details')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </Card>

        {/* Quick actions + recent alerts */}
        <div className="lg:col-span-3 grid sm:grid-cols-2 lg:grid-cols-1 gap-4 sm:gap-5">
          <Card className="card-pad">
            <CardHeader icon={Sparkles} title={t('দ্রুত কাজ', 'Quick Actions')} />
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
              {quick.map(({ icon: Icon, label, onClick }) => (
                <button key={label} onClick={onClick} className="flex items-center gap-2.5 rounded-xl border border-line px-3 py-2.5 text-sm font-medium text-ink hover:border-brand-300 hover:bg-brand-50/60 dark:hover:bg-brand-900/30 transition text-left min-h-[44px]">
                  <Icon className="w-[18px] h-[18px] text-brand-600 shrink-0" />
                  <span className="leading-tight">{label}</span>
                </button>
              ))}
            </div>
          </Card>
          <Card className="card-pad">
            <CardHeader icon={AlertTriangle} title={t('সাম্প্রতিক সতর্কতা', 'Recent Alerts')} action={<ViewAll to="/app/alerts" />} />
            <ul className="space-y-3">
              {alerts.slice(0, 3).map((a) => {
                const Icon = ALERT_ICON[a.type] ?? AlertTriangle
                return (
                  <li key={a.id}>
                    <Link to={`/app/alerts?id=${a.id}`} className="flex gap-2.5 group">
                      <IconBadge icon={Icon} tone={LEVEL[a.level].tone === 'sky' ? 'green' : LEVEL[a.level].tone} size="xs" className="mt-0.5" />
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-ink group-hover:text-brand-700 truncate">{t(a.title)}</span>
                        <span className="block text-xs text-ink-2 line-clamp-1">{t(a.body)}</span>
                        <span className="block text-[11px] text-ink-3">{t(a.time)}</span>
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </Card>
        </div>

        {/* Field map */}
        <Card className="card-pad lg:col-span-7">
          <CardHeader icon={MapPin} title={t('মাঠের মানচিত্র ও ফসলের অবস্থা', 'Field Map & Crop Status')} />
          <div className="grid sm:grid-cols-[1.4fr_1fr] gap-4">
            <FieldMap height="h-60" zoom={17} />
            <div className="space-y-2.5">
              {fields.map((f) => (
                <div key={f.id} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5">
                  <IconBadge icon={Sprout} tone={f.status === 'watch' ? 'amber' : 'green'} variant="soft" size="sm" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-ink">
                      {t(f.name)} <span className="font-normal text-ink-3">({n(f.area)} {t('বিঘা', 'Bigha')})</span>
                    </div>
                    <div className="text-xs text-ink-2">{t(f.crop)}</div>
                  </div>
                  <span className={`chip ${f.status === 'watch' ? LEVEL.warning.cls : 'bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200'}`}>
                    {f.status === 'healthy' ? t('সুস্থ', 'Healthy') : f.status === 'good' ? t('ভালো', 'Good') : t('নজরদারি', 'Watch')}
                  </span>
                </div>
              ))}
              <Link to="/app/farm" className="btn-outline w-full !min-h-[38px]">
                {t('পূর্ণ মানচিত্র দেখুন', 'View Full Map')} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </Card>

        {/* Devices */}
        <Card className="card-pad lg:col-span-5">
          <CardHeader icon={Cpu} title={t('সংযুক্ত ডিভাইস', 'Connected Devices')} action={<ViewAll to="/app/sensors" />} />
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-2">
            {devices.slice(0, 4).map((d) => {
              const Icon = deviceIcon[d.type] ?? Cpu
              const f = fields.find((x) => x.id === d.field)
              return (
                <div key={d.id} className="rounded-2xl border border-line p-3 text-center flex flex-col items-center gap-1">
                  <Icon className={`w-7 h-7 ${d.online ? 'text-brand-700 dark:text-brand-300' : 'text-red-500'}`} />
                  <div className="text-sm font-semibold text-ink leading-tight">{t(d.name)}</div>
                  <div className="text-[11px] text-ink-3">{f ? t(f.name) : ''}</div>
                  <StatusPill status={d.online ? 'online' : 'offline'} />
                </div>
              )
            })}
          </div>
          <div className="mt-4 rounded-2xl bg-subtle p-3.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink mb-2">
              <CloudSun className="w-4 h-4 text-brand-600" /> {t('৫ দিনের আবহাওয়া', '5-Day Weather')}
            </div>
            <div className="grid grid-cols-5 gap-1 text-center">
              {forecast7.slice(0, 5).map((d, i) => (
                <div key={i} className="flex flex-col items-center gap-0.5">
                  <span className="text-[11px] text-ink-2 truncate max-w-full">{t(d.d)}</span>
                  <WeatherIcon kind={d.icon} className="w-6 h-6" />
                  <span className="text-xs font-semibold text-ink num">{n(d.hi)}°</span>
                  <span className="text-[10px] text-sky-600 num">{n(d.rain)}%</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Health banner */}
        <section className="lg:col-span-12 relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-700 to-brand-600 text-white shadow-card">
          <img src={IMG.spraying} alt="" className="absolute right-0 top-0 h-full w-1/2 object-cover opacity-40 [mask-image:linear-gradient(to_right,transparent,black_40%)]" loading="lazy" />
          <div className="relative p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4">
            <span className="w-14 h-14 rounded-2xl bg-white/15 grid place-items-center shrink-0">
              <ShieldCheck className="w-8 h-8" />
            </span>
            <div className="flex-1">
              <div className="text-sm text-brand-100">{t('আপনার স্বাস্থ্য ও নিরাপত্তা', 'Your Health & Safety')}</div>
              <h3 className="text-xl font-bold">{t('আপনার ফসল ও স্বাস্থ্যের যত্ন নিন', 'Protect your crops and your health')}</h3>
              <p className="text-sm text-brand-50/90 max-w-xl">{t('স্প্রে-সেফ গাইড মেনে অপ্রয়োজনীয় কীটনাশকের সংস্পর্শ কমান।', 'Follow the Spray-Safe guide to reduce avoidable pesticide exposure.')}</p>
            </div>
            <Link to="/app/health" className="btn bg-white text-brand-700 hover:bg-brand-50 self-start sm:self-auto">
              {t('স্বাস্থ্য রিপোর্ট দেখুন', 'View Health Report')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </div>
    </div>
  )
}
