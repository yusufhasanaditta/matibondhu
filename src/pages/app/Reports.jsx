import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, Calendar, CloudSun, Coins, Download, FileText, Layers, Leaf, LineChart, ShieldCheck, Sprout, Sun, TrendingUp, Wheat,
} from 'lucide-react'
import { useLang, useToast } from '../../context/AppContext'
import { IMG, recentReports, soilHealth, weatherImpact, yieldComparison } from '../../data/mock'
import { api, downloadCsv } from '../../services/api'
import PageBanner from '../../components/PageBanner'
import { Donut, DualLine, GroupedBars } from '../../components/Charts'
import { Card, CardHeader, IconBadge, Select, Skeleton, ViewAll } from '../../components/ui'

function Kpi({ icon, label, note, value, delta, loading }) {
  const { t, n } = useLang()
  const up = delta >= 0
  return (
    <Card className="card-pad flex items-center gap-3.5">
      <IconBadge icon={icon} tone="green" size="lg" />
      <div className="min-w-0">
        <div className="text-xs sm:text-sm text-ink-2">
          {label} {note && <span className="text-ink-3">({note})</span>}
        </div>
        {loading ? <Skeleton className="h-7 w-28 my-1" /> : <div className="text-xl sm:text-2xl font-bold text-ink num">{value}</div>}
        <div className={`text-xs flex items-center gap-0.5 ${up ? 'text-brand-600' : 'text-red-500'}`}>
          {up ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
          <span className="num">
            {up ? '+' : ''}
            {n(delta)}%
          </span>
          <span className="text-ink-3 ml-1">{t('গত মাসের তুলনায়', 'vs last month')}</span>
        </div>
      </div>
    </Card>
  )
}

export default function Reports() {
  const { t, n } = useLang()
  const toast = useToast()
  const [range, setRange] = useState('30')
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    setLoading(true)
    api.getReports(range).then((d) => {
      if (alive) {
        setData(d)
        setLoading(false)
      }
    })
    return () => {
      alive = false
    }
  }, [range])

  const taka = (v) => `৳ ${n(v.toLocaleString('en-IN'))}`

  const exportAll = () => {
    downloadCsv(`MatiBondhu_Report_${range}d.csv`, [
      ['Metric', 'Value'],
      ['Range (days)', range],
      ['Total yield (tons, est.)', data.yield],
      ['Revenue (BDT, est.)', data.revenue],
      ['Cost (BDT)', data.cost],
      ['Net profit (BDT)', data.profit],
      [],
      ['Crop', 'This month (t)', 'Last month (t)'],
      ...yieldComparison.map((y) => [y.crop.en, y.thisMonth, y.lastMonth]),
      [],
      ['Soil health band', 'Share %'],
      ...soilHealth.map((s) => [s.name.en, s.value]),
    ])
    toast(t('পূর্ণ রিপোর্ট ডাউনলোড হয়েছে (CSV)।', 'Full report downloaded (CSV).'))
  }

  const rangeSelect = (
    <div className="w-[190px]">
      <Select
        ariaLabel="Date range"
        icon={Calendar}
        value={range}
        onChange={setRange}
        options={[
          { value: '7', label: t('গত ৭ দিন', 'Last 7 Days') },
          { value: '30', label: t('গত ৩০ দিন', 'Last 30 Days') },
          { value: '90', label: t('গত ৯০ দিন', 'Last 90 Days') },
        ]}
      />
    </div>
  )

  return (
    <div className="space-y-5">
      <PageBanner icon={Leaf} title={t('রিপোর্ট ও বিশ্লেষণ', 'Reports & Analytics')} subtitle={t('আপনার অগ্রগতি দেখুন। ভালো সিদ্ধান্ত নিন।', 'Track your progress. Make better decisions.')} right={rangeSelect} />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <Kpi loading={loading} icon={Sprout} label={t('মোট ফলন', 'Total Yield')} note={t('আনুমানিক', 'Estimated')} value={data && `${n(data.yield)} ${t('টন', 'Tons')}`} delta={data?.dY ?? 0} />
        <Kpi loading={loading} icon={Coins} label={t('আয়', 'Revenue')} note={t('আনুমানিক', 'Estimated')} value={data && taka(data.revenue)} delta={data?.dR ?? 0} />
        <Kpi loading={loading} icon={Layers} label={t('খরচ', 'Cost')} note={t('মোট', 'Total')} value={data && taka(data.cost)} delta={data?.dC ?? 0} />
        <Kpi loading={loading} icon={TrendingUp} label={t('নিট লাভ', 'Net Profit')} value={data && taka(data.profit)} delta={data?.dP ?? 0} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        <Card className="card-pad lg:col-span-7">
          <CardHeader
            icon={BarChart3}
            title={t('ফলন তুলনা', 'Yield Comparison')}
            action={
              <div className="flex items-center gap-3 text-xs text-ink-2">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-brand-700" /> {t('এই মাস', 'This Month')}</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-brand-300" /> {t('গত মাস', 'Last Month')}</span>
              </div>
            }
          />
          <p className="text-xs text-ink-3 mb-1">{t('টন', 'Tons')}</p>
          <GroupedBars
            data={yieldComparison.map((y) => ({ ...y, name: t(y.crop) }))}
            x="name"
            unit={` ${t('টন', 't')}`}
            height={260}
            bars={[
              { key: 'thisMonth', name: t('এই মাস', 'This Month'), color: '#126334', label: true },
              { key: 'lastMonth', name: t('গত মাস', 'Last Month'), color: '#86C697', label: true },
            ]}
          />
        </Card>

        <Card className="card-pad lg:col-span-5">
          <CardHeader icon={Leaf} title={t('মাটির স্বাস্থ্য স্কোর', 'Soil Health Score')} />
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <Donut data={soilHealth} center={`${n(78)}%`} sub={t('ভালো', 'Good')} />
            <ul className="flex-1 w-full space-y-2.5">
              {soilHealth.map((s) => (
                <li key={s.name.en} className="flex items-center gap-2.5 text-sm">
                  <span className="w-3 h-3 rounded-full" style={{ background: s.color }} />
                  <span className="flex-1 text-ink">{t(s.name)}</span>
                  <span className="font-semibold text-ink num">{n(s.value)}%</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-4 rounded-xl bg-subtle p-3 text-xs text-ink-2 flex gap-2">
            <Leaf className="w-4 h-4 text-brand-600 shrink-0" />
            {t('আপনার মাটির স্বাস্থ্য ভালো। জৈব কম্পোস্ট ব্যবহার চালিয়ে যান এবং ভালো ফলনের জন্য pH ঠিক রাখুন।', 'Your soil health is good. Keep using organic compost and maintain pH for better yield.')}
          </p>
        </Card>

        <Card className="card-pad lg:col-span-5">
          <CardHeader icon={CloudSun} title={t('আবহাওয়ার প্রভাব', 'Weather Impact')} />
          <DualLine
            data={weatherImpact}
            x="d"
            height={220}
            lines={[
              { key: 'temp', name: t('তাপমাত্রা (°C)', 'Temperature (°C)'), color: '#F5A524', axis: 'l' },
              { key: 'humidity', name: t('আর্দ্রতা (%)', 'Humidity (%)'), color: '#2F80ED', axis: 'r' },
            ]}
          />
          <p className="mt-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 p-3 text-xs text-ink-2 flex gap-2">
            <Sun className="w-4 h-4 text-amber-500 shrink-0" />
            {t('বেশিরভাগ ফসলের জন্য আবহাওয়া আদর্শ। সঠিক সেচ বজায় রাখুন, অতিরিক্ত পানি এড়িয়ে চলুন।', 'Weather is ideal for most crops. Maintain proper irrigation and avoid overwatering.')}
          </p>
        </Card>

        <Card className="card-pad lg:col-span-4">
          <CardHeader icon={Wheat} title={t('ফসলের পারফরম্যান্স', 'Crop Performance')} />
          <p className="text-xs font-semibold text-ink-2 mb-2">{t('সেরা ফসল', 'Best performing crop')}</p>
          <div className="flex gap-3 rounded-2xl border border-line p-2.5">
            <img src={IMG.panicle} alt="" className="w-20 h-20 rounded-xl object-cover" loading="lazy" />
            <div className="flex-1">
              <p className="font-bold text-ink">{t('ধান', 'Rice')}</p>
              <p className="text-xs text-ink-2 num">{t('ফলন', 'Yield')}: {n(4.2)} {t('টন', 'Tons')} (↑{n(12)}%)</p>
              <p className="text-xs text-brand-600">● {t('স্বাস্থ্য: ভালো', 'Health: Good')}</p>
              <Link to="/app/farm" className="btn-primary !min-h-[30px] !text-xs !px-3 mt-1.5">{t('বিস্তারিত', 'View details')} <ArrowRight className="w-3 h-3" /></Link>
            </div>
          </div>
          <p className="text-xs font-semibold text-ink-2 mt-3 mb-2">{t('কম ফলনের ফসল', 'Lowest performing crop')}</p>
          <div className="flex gap-3 rounded-2xl border border-line p-2.5">
            <img src={IMG.sowing} alt="" className="w-20 h-20 rounded-xl object-cover" loading="lazy" />
            <div className="flex-1">
              <p className="font-bold text-ink">{t('অন্যান্য', 'Others')}</p>
              <p className="text-xs text-ink-2 num">{t('ফলন', 'Yield')}: {n(0.9)} {t('টন', 'Tons')} (↑{n(3)}%)</p>
              <p className="text-xs text-amber-600">● {t('স্বাস্থ্য: মাঝারি', 'Health: Moderate')}</p>
              <Link to="/app/assistant?q=yield" className="btn !min-h-[30px] !text-xs !px-3 mt-1.5 bg-amber-400 hover:bg-amber-500 text-amber-950">{t('এআই পরামর্শ', 'AI advice')} <ArrowRight className="w-3 h-3" /></Link>
            </div>
          </div>
        </Card>

        <Card className="card-pad lg:col-span-3">
          <CardHeader icon={FileText} title={t('সাম্প্রতিক রিপোর্ট', 'Recent Reports')} action={<ViewAll />} />
          <ul className="space-y-1">
            {recentReports.map((r) => (
              <li key={r.id} className="flex items-center gap-2.5 py-1.5">
                <IconBadge icon={FileText} tone="green" variant="soft" size="xs" />
                <span className="flex-1 min-w-0">
                  <span className="block text-sm text-ink truncate">{t(r.title)}</span>
                  <span className="block text-[11px] text-ink-3">{t(r.date)}</span>
                </span>
                <button onClick={() => downloadCsv(`${r.title.en.replace(/\s+/g, '_')}.csv`, [['Report', 'Date'], [r.title.en, r.date.en]])} className="w-9 h-9 grid place-items-center rounded-full hover:bg-subtle text-ink-2" aria-label={`Download ${r.title.en}`}>
                  <Download className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        </Card>

        {/* Spray-Safe impact (pilot measurement, proposal §9.3) */}
        <Card className="card-pad lg:col-span-12">
          <CardHeader icon={ShieldCheck} title={t('স্প্রে-সেফ প্রভাব (পাইলট পরিমাপ)', 'Spray-Safe impact (pilot measures)')} />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              [n(6), t('অপ্রয়োজনীয় স্প্রে এড়ানো', 'Unneeded sprays avoided')],
              [`${n(4)}/${n(5)}`, t('স্প্রেতে পূর্ণ সুরক্ষা সরঞ্জাম', 'Sprays with full protective gear')],
              [n(3), t('বৃষ্টির আগে স্প্রে থামানো', 'Sprays delayed before rain')],
              [n('0'), t('খালি বোতল পানিতে ফেলা', 'Containers dumped in water')],
            ].map(([v, l]) => (
              <div key={l} className="rounded-2xl bg-subtle p-4">
                <div className="text-2xl font-bold text-brand-700 dark:text-brand-300 num">{v}</div>
                <div className="text-xs text-ink-2 mt-0.5">{l}</div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-ink-3 mt-2">{t('স্ব-প্রতিবেদিত, ছোট পাইলট হিসেবে সৎভাবে চিহ্নিত।', 'Self-reported; honestly labelled as a small pilot.')}</p>
        </Card>
      </div>

      <section className="rounded-2xl bg-gradient-to-r from-brand-800 to-brand-700 text-white p-5 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div className="flex items-center gap-4">
          <span className="w-12 h-12 rounded-full bg-white/15 grid place-items-center">
            <LineChart className="w-6 h-6" />
          </span>
          <div>
            <p className="font-bold text-lg">{t('ভালো তথ্য। সুস্থ ফসল। বেশি ফলন।', 'Better Data. Healthier Crops. Higher Yields.')}</p>
            <p className="text-sm text-brand-100">{t('মাটিবন্ধু হোক স্মার্ট কৃষিতে আপনার বিশ্বস্ত সঙ্গী।', 'Let MatiBondhu be your trusted partner in smart farming.')}</p>
          </div>
        </div>
        <button onClick={exportAll} disabled={!data} className="btn bg-white text-brand-800 hover:bg-brand-50">
          <Download className="w-4 h-4" /> {t('পূর্ণ রিপোর্ট ডাউনলোড', 'Download Full Report')}
        </button>
      </section>
    </div>
  )
}
