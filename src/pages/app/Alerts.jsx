import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AlertTriangle, ArrowRight, Bug, CheckCircle2, ChevronRight, CloudLightning, Download, Droplet, FileText, HeartPulse, LifeBuoy, Map as MapIcon, MessageSquareText, ShieldCheck, Zap, Activity, Leaf,
} from 'lucide-react'
import { useLang, useToast } from '../../context/AppContext'
import { useData } from '../../context/DataContext'
import { useSensors } from '../../hooks/useSensors'
import { IMG, fields, recentReports, weatherNow } from '../../data/mock'
import { downloadCsv, smsSegments } from '../../services/api'
import SensorTile from '../../components/SensorTile'
import FieldMap from '../../components/FieldMap'
import { Card, CardHeader, IconBadge, LEVEL, Modal, Tabs, ViewAll, WeatherIcon } from '../../components/ui'

export const ALERT_META = {
  flood: [AlertTriangle, 'red'],
  storm: [Zap, 'orange'],
  pest: [Bug, 'green'],
  health: [HeartPulse, 'blue'],
  irrigation: [Droplet, 'green'],
  lightning: [CloudLightning, 'violet'],
  heat: [AlertTriangle, 'orange'],
  cold: [AlertTriangle, 'sky'],
}
const metaOf = (type) => ALERT_META[type] ?? ALERT_META.flood

function AlertDetail({ alert, onClose }) {
  const { t, n } = useLang()
  const toast = useToast()
  const [reply, setReply] = useState(null)
  if (!alert) return null
  const [Icon, tone] = metaOf(alert.type)
  const seg = smsSegments(alert.sms)
  return (
    <Modal open={!!alert} onClose={onClose} title={t(alert.title)}>
      <div className="flex items-center gap-3">
        <IconBadge icon={Icon} tone={tone} size="md" />
        <div>
          <span className={`chip ${LEVEL[alert.level].cls}`}>{t(LEVEL[alert.level].label)}</span>
          <p className="text-xs text-ink-3 mt-1">{t(alert.time)}</p>
        </div>
      </div>
      <p className="mt-4 text-sm text-ink leading-relaxed">{t(alert.body)}</p>
      <div className="mt-3 rounded-2xl bg-brand-50 dark:bg-brand-900/40 p-3.5">
        <p className="text-xs font-bold text-brand-700 dark:text-brand-300 uppercase tracking-wide">{t('এখনই করুন', 'Act now')}</p>
        <p className="text-sm text-ink mt-0.5">{t(alert.action)}</p>
      </div>
      <p className="mt-3 text-xs text-ink-3">
        {t('উৎস', 'Source')}: {t(alert.source)} · {t('আমরা কখনো নিজস্ব "অফিসিয়াল" সংকেত দিই না; অফিসিয়াল সতর্কতা ব্যক্তিগতকরণ করি।', 'We never issue our own "official" signals; we personalise official ones.')}
      </p>
      <div className="mt-4">
        <p className="label flex items-center gap-2">
          <MessageSquareText className="w-4 h-4" /> {t('কৃষকের ফোনে যে এসএমএস যায়', 'SMS the farmer receives')}
        </p>
        <div className="rounded-2xl bg-slate-100 dark:bg-slate-700/40 p-3.5 text-sm text-ink font-mono leading-relaxed">{alert.sms}</div>
        <p className="text-[11px] text-ink-3 mt-1 num">
          {n(seg.len)} {t('অক্ষর', 'chars')} · {n(seg.parts)} {t('টি এসএমএস অংশ (ইউনিকোড)', 'SMS parts (Unicode)')}
        </p>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2">
        <button
          onClick={() => {
            setReply(1)
            toast(t('ধন্যবাদ, আপনি সতর্কবার্তা পেয়েছেন বলে নিশ্চিত করা হলো।', 'Thanks — receipt confirmed.'))
          }}
          className={reply === 1 ? 'btn-primary' : 'btn-outline'}
        >
          <CheckCircle2 className="w-4 h-4" /> {n(1)} = {t('পেয়েছি', 'Received')}
        </button>
        <button
          onClick={() => {
            setReply(2)
            toast(t('সাহায্যের অনুরোধ ইউনিয়ন পরিষদ স্বেচ্ছাসেবকের কাছে পাঠানো হয়েছে।', 'Help request routed to Union Parishad volunteers.'), 'warning')
          }}
          className={reply === 2 ? 'btn-danger' : 'btn-outline !border-red-300 !text-red-600'}
        >
          <LifeBuoy className="w-4 h-4" /> {n(2)} = {t('সাহায্য চাই', 'Need help')}
        </button>
      </div>
    </Modal>
  )
}

export default function Alerts() {
  const { t, n } = useLang()
  const { alerts, markRead, markAllRead, unread } = useData()
  const { values } = useSensors()
  const [params, setParams] = useSearchParams()
  const [filter, setFilter] = useState('all')
  const [openId, setOpenId] = useState(null)

  useEffect(() => {
    const id = params.get('id')
    if (id) {
      setOpenId(id)
      setParams({}, { replace: true })
    }
  }, [params, setParams])

  const list = useMemo(() => (filter === 'all' ? alerts : alerts.filter((a) => a.category === filter)), [alerts, filter])
  const open = alerts.find((a) => a.id === openId)
  const hero = alerts.find((a) => a.level === 'danger') ?? alerts.find((a) => a.level === 'warning') ?? alerts[0]

  const openAlert = (id) => {
    markRead(id)
    setOpenId(id)
  }

  const quick = [
    [AlertTriangle, 'red', t('বন্যা ও ঝড় সতর্কতা', 'Flood & Storm Alerts'), t('রিয়েল-টাইম সতর্কতা', 'Real-time warnings'), () => setFilter('weather')],
    [Leaf, 'green', t('কীটনাশক নিরাপত্তা', 'Pesticide Safety'), t('নির্দেশনা ও বিকল্প', 'Guidance & alternatives'), '/app/health?tab=pesticide'],
    [ShieldCheck, 'blue', t('স্বাস্থ্য ঝুঁকি সতর্কতা', 'Health Risk Alerts'), t('রোগ প্রতিরোধ', 'Disease prevention'), () => setFilter('health')],
    [FileText, 'violet', t('রিপোর্ট দেখুন', 'View Reports'), t('খামার ও সেন্সর ডাটা', 'Farm & sensor data'), '/app/reports'],
  ]

  return (
    <div className="space-y-5">
      {/* Storm hero */}
      <section className="relative overflow-hidden rounded-3xl min-h-[200px] shadow-card">
        <img src={IMG.storm} alt="" className="absolute inset-0 w-full h-full object-cover object-[50%_40%]" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/40 via-slate-900/10 to-slate-900/40" />
        <div className="relative p-4 sm:p-6 grid md:grid-cols-[1.4fr_1fr] gap-4 items-center">
          <div className="rounded-2xl bg-white/95 dark:bg-surface/95 backdrop-blur p-4 sm:p-5 shadow-lift max-w-xl">
            <h1 className="flex items-center gap-2 font-display font-extrabold text-2xl sm:text-3xl text-red-600">
              <AlertTriangle className="w-7 h-7" fill="currentColor" stroke="white" /> {hero ? t(hero.title) : t('কোনো সতর্কতা নেই', 'No active alerts')}
            </h1>
            {hero && (
              <>
                <p className="mt-1.5 text-ink text-sm sm:text-base">{t(hero.body)}</p>
                <button onClick={() => openAlert(hero.id)} className="btn-primary mt-3 !rounded-full">
                  {t('বিস্তারিত দেখুন', 'View details')} <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
          <div className="rounded-2xl bg-white/95 dark:bg-surface/95 backdrop-blur p-4 shadow-lift md:justify-self-end w-full md:max-w-[260px]">
            <p className="text-xs text-ink-3">{t('বর্তমান আবহাওয়া', 'Current Weather')}</p>
            <div className="flex items-center gap-3 mt-1">
              <WeatherIcon kind="storm" className="w-11 h-11" />
              <div>
                <p className="font-bold text-ink text-lg leading-tight">{t('ভারী বৃষ্টি', 'Heavy Rain')}</p>
                <p className="text-2xl font-bold text-ink num">{n(28)}°C</p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-line flex items-center gap-2 text-sm">
              <Droplet className="w-4 h-4 text-sky-500" />
              <span className="text-ink-2">{t('আগামী ৬ ঘণ্টা', 'Next 6 hours')}:</span>
              <span className="font-semibold text-ink">{t(weatherNow.rainNext6h)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Quick actions */}
      <Card className="card-pad">
        <h2 className="section-title mb-3">{t('দ্রুত কাজ', 'Quick Actions')}</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {quick.map(([Icon, tone, title, sub, action]) => {
            const inner = (
              <>
                <IconBadge icon={Icon} tone={tone} size="md" />
                <span className="min-w-0 text-left">
                  <span className="block font-semibold text-sm text-ink">{title}</span>
                  <span className="block text-xs text-ink-2">{sub}</span>
                </span>
              </>
            )
            const cls = 'flex items-center gap-3 rounded-2xl border border-line p-3 hover:shadow-card hover:border-brand-200 transition'
            return typeof action === 'string' ? (
              <Link key={title} to={action} className={cls}>{inner}</Link>
            ) : (
              <button key={title} onClick={action} className={cls}>{inner}</button>
            )
          })}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Map */}
        <Card className="card-pad lg:col-span-6">
          <CardHeader
            icon={MapIcon}
            title={t('লাইভ সতর্কতা মানচিত্র', 'Live Alerts Map')}
            action={
              <div className="hidden sm:flex items-center gap-3 text-[11px] text-ink-2">
                {[['bg-brand-500', t('স্বাভাবিক', 'Normal')], ['bg-amber-500', t('সতর্কতা', 'Warning')], ['bg-red-500', t('বিপদ', 'Danger')]].map(([c, l]) => (
                  <span key={l} className="flex items-center gap-1">
                    <span className={`w-2 h-2 rounded-full ${c}`} /> {l}
                  </span>
                ))}
              </div>
            }
          />
          <div className="relative">
            <FieldMap fields={fields} height="h-72 sm:h-80" zoom={16} alertZone={{ center: [23.9322, 90.7215], radius: 170 }} />
            <button onClick={() => openAlert('a1')} className="absolute top-3 right-3 z-[500] max-w-[230px] text-left rounded-xl bg-white/95 shadow-lift p-2.5 border-l-4 border-red-500">
              <span className="flex items-center gap-1.5 text-sm font-bold text-red-600">
                <AlertTriangle className="w-4 h-4" /> {t('বন্যা সতর্কবার্তা', 'Flood Alert')}
              </span>
              <span className="block text-xs text-slate-700">{t('আপনার এলাকার নিম্নাঞ্চলে পানি জমার ঝুঁকি রয়েছে।', 'Waterlogging risk in low-lying parts of your area.')}</span>
              <span className="block text-[10px] text-slate-500 mt-0.5">{t(alerts[0].time)}</span>
            </button>
          </div>
        </Card>

        {/* Recent alerts */}
        <Card className="card-pad lg:col-span-6 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h2 className="section-title">
              {t('সাম্প্রতিক সতর্কতা', 'Recent Alerts')} {unread > 0 && <span className="chip bg-red-500 text-white num">{n(unread)}</span>}
            </h2>
            <button onClick={markAllRead} className="text-xs font-semibold text-brand-600 hover:underline">
              {t('সব পড়া হয়েছে', 'Mark all read')}
            </button>
          </div>
          <Tabs
            size="sm"
            value={filter}
            onChange={setFilter}
            className="mb-3"
            items={[
              { value: 'all', label: t('সব', 'All') },
              { value: 'weather', label: t('আবহাওয়া', 'Weather') },
              { value: 'crop', label: t('ফসল', 'Crop') },
              { value: 'health', label: t('স্বাস্থ্য', 'Health') },
            ]}
          />
          <ul className="divide-y divide-line -mx-1">
            {list.map((a) => {
              const [Icon, tone] = metaOf(a.type)
              return (
                <li key={a.id}>
                  <button onClick={() => openAlert(a.id)} className="w-full flex items-center gap-3 px-1 py-3 text-left hover:bg-subtle rounded-xl transition">
                    <IconBadge icon={Icon} tone={tone} size="md" />
                    <span className="flex-1 min-w-0">
                      <span className="flex items-center gap-2 flex-wrap">
                        <span className={`font-semibold text-sm ${a.level === 'danger' ? 'text-red-600' : 'text-ink'}`}>{t(a.title)}</span>
                        <span className={`chip !text-[10px] !py-0 ${LEVEL[a.level].cls}`}>{t(LEVEL[a.level].label)}</span>
                        {!a.read && <span className="w-2 h-2 rounded-full bg-red-500" aria-label={t('নতুন', 'New')} />}
                      </span>
                      <span className="block text-xs text-ink-2 line-clamp-1">{t(a.body)}</span>
                    </span>
                    <span className="text-[11px] text-ink-3 shrink-0 hidden sm:block">{t(a.time)}</span>
                    <ChevronRight className="w-4 h-4 text-ink-3 shrink-0" />
                  </button>
                </li>
              )
            })}
            {list.length === 0 && <li className="py-10 text-center text-sm text-ink-3">{t('এই বিভাগে কোনো সতর্কতা নেই।', 'No alerts in this category.')}</li>}
          </ul>
        </Card>

        {/* Sensor snapshot */}
        <Card className="card-pad lg:col-span-4">
          <CardHeader icon={Activity} title={`${t('সেন্সর ডাটা', 'Sensor Data')} (${t('প্লট ১', 'Field 1')})`} action={<ViewAll to="/app/sensors">{t('বিস্তারিত', 'Details')}</ViewAll>} />
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
            {['moisture', 'soilTemp', 'ph', 'humidity'].map((k) => (
              <SensorTile key={k} k={k} value={values[k]} />
            ))}
          </div>
        </Card>

        {/* Reports */}
        <Card className="card-pad lg:col-span-4">
          <CardHeader icon={FileText} title={t('সাম্প্রতিক রিপোর্ট', 'Recent Reports')} action={<ViewAll to="/app/reports" />} />
          <ul className="space-y-2">
            {recentReports.slice(0, 4).map((r) => (
              <li key={r.id} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5">
                <FileText className="w-5 h-5 text-brand-600 shrink-0" />
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-medium text-ink truncate">{t(r.title)}</span>
                  <span className="block text-[11px] text-ink-3">{t(r.date)}</span>
                </span>
                <button
                  onClick={() => downloadCsv(`${r.title.en.replace(/\s+/g, '_')}.csv`, [['Report', 'Date', 'Farm'], [r.title.en, r.date.en, 'My Farm 1']])}
                  className="w-9 h-9 grid place-items-center rounded-full hover:bg-subtle text-ink-2"
                  aria-label={`${t('ডাউনলোড', 'Download')} ${t(r.title)}`}
                >
                  <Download className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        </Card>

        {/* Health tips */}
        <section className="lg:col-span-4 rounded-2xl bg-gradient-to-br from-brand-700 to-brand-800 text-white p-5 shadow-card">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold flex items-center gap-2">
              <ShieldCheck className="w-5 h-5" /> {t('স্বাস্থ্য ও নিরাপত্তা টিপস', 'Health & Safety Tips')}
            </h2>
            <Link to="/app/health" className="text-xs font-semibold text-brand-100 hover:text-white">
              {t('সব দেখুন', 'View All')} →
            </Link>
          </div>
          <h3 className="text-xl font-bold">{t('কীটনাশক ব্যবহারে সতর্কতা', 'Pesticide safety')}</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {[
              t('সুরক্ষিত পোশাক ব্যবহার করুন', 'Wear protective clothing'),
              t('হাত ও মুখ ভালোভাবে ধুয়ে ফেলুন', 'Wash hands and face thoroughly'),
              t('নির্দিষ্ট মাত্রায় ব্যবহার করুন', 'Use only the recommended dose'),
              t('নিরাপদ সময়ের মধ্যে ফসল তুলুন', 'Harvest only after the safe interval'),
            ].map((x) => (
              <li key={x} className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-leaf shrink-0" /> {x}
              </li>
            ))}
          </ul>
          <Link to="/app/health?tab=pesticide" className="btn mt-4 bg-leaf/90 hover:bg-leaf text-brand-950 !rounded-full">
            {t('আরও জানুন', 'Learn more')} <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </div>

      <AlertDetail key={openId} alert={open} onClose={() => setOpenId(null)} />
    </div>
  )
}
