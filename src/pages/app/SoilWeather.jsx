import { Link } from 'react-router-dom'
import { Award, CloudSun, Droplets, FlaskConical, Gauge, Leaf, Sprout, Sunrise, Thermometer, Wind, Calculator } from 'lucide-react'
import { Bar, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, CartesianGrid } from 'recharts'
import { useLang } from '../../context/AppContext'
import { useSensors } from '../../hooks/useSensors'
import { IMG, cropRecommendations, fertilizerPlan, forecast7, hourly, weatherNow } from '../../data/mock'
import PageBanner from '../../components/PageBanner'
import { Card, CardHeader, IconBadge, WeatherIcon } from '../../components/ui'

function Band({ label, value, unit = '', min, max, lo, hi }) {
  const { n } = useLang()
  const pct = ((value - min) / (max - min)) * 100
  const loP = ((lo - min) / (max - min)) * 100
  const hiP = ((hi - min) / (max - min)) * 100
  const ok = value >= lo && value <= hi
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span className="text-ink-2">{label}</span>
        <span className={`font-semibold num ${ok ? 'text-ink' : 'text-amber-600'}`}>
          {n(value)}
          {unit}
        </span>
      </div>
      <div className="relative h-2.5 rounded-full bg-subtle mt-1.5">
        <div className="absolute h-full rounded-full bg-brand-200 dark:bg-brand-800" style={{ left: `${loP}%`, width: `${hiP - loP}%` }} />
        <div className={`absolute -top-1 w-1.5 h-[18px] rounded-full ${ok ? 'bg-brand-700' : 'bg-amber-500'} transition-all duration-700`} style={{ left: `calc(${Math.min(100, Math.max(0, pct))}% - 3px)` }} />
      </div>
    </div>
  )
}

export default function SoilWeather() {
  const { t, n } = useLang()
  const { values } = useSensors()

  // FAO-56 simplified daily water balance for the explainer.
  const et0 = 4.2
  const kc = 1.15
  const etc = +(et0 * kc).toFixed(1)

  return (
    <div className="space-y-5">
      <PageBanner eyebrow={t('মাটি ও আবহাওয়া', 'Soil & Weather')} title={t('মাটি জানুন, আকাশ বুঝুন', 'Know your soil, read the sky')} subtitle={t('আবহাওয়া পূর্বাভাস, মাটির পুষ্টি ও আপনার জমির জন্য সেরা ফসল।', 'Forecasts, soil nutrients and the best crops for your land.')} image={IMG.cow} position="55% 55%" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Current weather */}
        <Card className="card-pad lg:col-span-5 bg-gradient-to-br from-sky-50 to-surface dark:from-sky-500/10">
          <CardHeader icon={CloudSun} title={t('এখনকার আবহাওয়া', 'Current weather')} extra={<span className="text-xs font-normal text-ink-3 ml-1">· {t(weatherNow.place)}</span>} />
          <div className="flex items-center gap-5">
            <WeatherIcon kind="partly" className="w-20 h-20" />
            <div>
              <div className="text-5xl font-bold text-ink num">{n(weatherNow.temp)}°C</div>
              <div className="text-ink-2">{t(weatherNow.cond)}</div>
              <div className="text-xs text-ink-3 num">
                {t('অনুভূত', 'Feels like')} {n(weatherNow.feels)}° · H {n(weatherNow.hi)}° L {n(weatherNow.lo)}°
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-5 text-center">
            {[
              [Droplets, t('আর্দ্রতা', 'Humidity'), `${n(weatherNow.humidity)}%`],
              [Wind, t('বাতাস', 'Wind'), `${n(weatherNow.wind)} km/h`],
              [Sunrise, t('সূর্যোদয়', 'Sunrise'), n('5:52')],
            ].map(([Icon, l, v]) => (
              <div key={l} className="rounded-xl bg-surface/80 border border-line p-2.5">
                <Icon className="w-4 h-4 mx-auto text-sky-600" />
                <div className="text-[11px] text-ink-3 mt-1">{l}</div>
                <div className="text-sm font-semibold text-ink num">{v}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Hourly */}
        <Card className="card-pad lg:col-span-7">
          <CardHeader icon={Thermometer} title={t('আজকের ঘণ্টাভিত্তিক পূর্বাভাস', "Today's hourly forecast")} extra={<span className="text-xs font-normal text-ink-3 ml-1">· BMD</span>} />
          <div className="h-56">
            <ResponsiveContainer>
              <ComposedChart data={hourly} margin={{ top: 8, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid stroke="rgb(var(--line))" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="h" tick={{ fontSize: 11, fill: 'rgb(var(--ink-3))' }} tickLine={false} axisLine={false} tickFormatter={(v) => n(v)} />
                <YAxis yAxisId="l" tick={{ fontSize: 11, fill: 'rgb(var(--ink-3))' }} tickLine={false} axisLine={false} tickFormatter={(v) => `${n(v)}%`} />
                <YAxis yAxisId="r" orientation="right" domain={[20, 36]} tick={{ fontSize: 11, fill: 'rgb(var(--ink-3))' }} tickLine={false} axisLine={false} tickFormatter={(v) => `${n(v)}°`} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid rgb(var(--line))', background: 'rgb(var(--surface))', fontSize: 12 }} />
                <Bar isAnimationActive={false} yAxisId="l" dataKey="rain" name={t('বৃষ্টির সম্ভাবনা %', 'Rain chance %')} fill="#7DD3FC" radius={[6, 6, 0, 0]} maxBarSize={28} />
                <Line isAnimationActive={false} yAxisId="r" dataKey="temp" name={t('তাপমাত্রা °C', 'Temp °C')} stroke="#F5A524" strokeWidth={2.4} dot={{ r: 3 }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 rounded-xl p-2.5 mt-2">
            {t('সন্ধ্যা ৬টায় বৃষ্টির সম্ভাবনা ৬০% — আজ বিকেলে স্প্রে করবেন না।', '60% rain chance at 6 PM — avoid spraying this afternoon.')}
          </p>
        </Card>

        {/* 7-day */}
        <Card className="card-pad lg:col-span-12">
          <CardHeader icon={CloudSun} title={t('৭ দিনের পূর্বাভাস', '7-day forecast')} />
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
            {forecast7.map((d, i) => (
              <div key={i} className={`rounded-2xl border p-3 text-center ${i === 0 ? 'border-brand-300 bg-brand-50 dark:bg-brand-900/40' : 'border-line'}`}>
                <div className="text-xs text-ink-2">{t(d.d)}</div>
                <WeatherIcon kind={d.icon} className="w-8 h-8 mx-auto my-1.5" />
                <div className="text-sm font-bold text-ink num">
                  {n(d.hi)}° <span className="text-ink-3 font-normal">{n(d.lo)}°</span>
                </div>
                <div className="text-[11px] text-sky-600 num flex items-center justify-center gap-0.5">
                  <Droplets className="w-3 h-3" /> {n(d.rain)}%
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Soil */}
        <Card className="card-pad lg:col-span-5">
          <CardHeader icon={FlaskConical} title={t('মাটির পুষ্টি ও রসায়ন', 'Soil nutrients & chemistry')} extra={<span className="text-xs font-normal text-ink-3 ml-1">· {t('প্লট ১', 'Field 1')}</span>} />
          <div className="space-y-4">
            <Band label={t('মাটির আর্দ্রতা', 'Soil moisture')} value={Math.round(values.moisture)} unit="%" min={0} max={100} lo={60} hi={80} />
            <Band label="pH" value={values.ph} min={4} max={9} lo={6} hi={7} />
            <Band label={t('নাইট্রোজেন (N)', 'Nitrogen (N)')} value={values.n} min={0} max={140} lo={60} hi={110} />
            <Band label={t('ফসফরাস (P)', 'Phosphorus (P)')} value={values.p} min={0} max={100} lo={30} hi={70} />
            <Band label={t('পটাশিয়াম (K)', 'Potassium (K)')} value={values.k} min={0} max={140} lo={70} hi={120} />
            <Band label={t('লবণাক্ততা (EC)', 'Salinity (EC)')} value={values.ec} unit=" dS/m" min={0} max={8} lo={0} hi={2} />
          </div>
          <p className="text-[11px] text-ink-3 mt-4">
            {t('সবুজ অংশ = আদর্শ মাত্রা। সেন্সর NPK আনুমানিক — SRDI মাটি পরীক্ষা দিয়ে নিশ্চিত করুন।', 'Green band = optimal range. Sensor NPK is indicative — confirm with an SRDI soil test.')}
          </p>
        </Card>

        {/* Crop recommender */}
        <Card className="card-pad lg:col-span-7">
          <CardHeader icon={Award} title={t('ফসল ও জাত পরামর্শ (রবি মৌসুম)', 'Crop & variety recommender (Rabi)')} />
          <ol className="space-y-3">
            {cropRecommendations.map((c, i) => (
              <li key={c.crop.en} className="rounded-2xl border border-line p-4">
                <div className="flex items-center gap-3">
                  <span className={`w-9 h-9 rounded-full grid place-items-center font-bold text-white num ${i === 0 ? 'bg-brand-600' : i === 1 ? 'bg-brand-500' : 'bg-brand-400'}`}>{n(i + 1)}</span>
                  <p className="flex-1 font-semibold text-ink">{t(c.crop)}</p>
                  <span className="text-sm font-bold text-brand-700 dark:text-brand-300 num">{n(c.score)}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-subtle mt-2.5">
                  <div className="h-full rounded-full bg-brand-500" style={{ width: `${c.score}%` }} />
                </div>
                <ul className="flex flex-wrap gap-x-4 gap-y-1 mt-2.5">
                  {c.reasons.map((r) => (
                    <li key={r.en} className="text-xs text-ink-2 flex items-center gap-1">
                      <Leaf className="w-3 h-3 text-brand-600" /> {t(r)}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>
          <p className="text-[11px] text-ink-3 mt-3">{t('ভিত্তি: কৃষি-পরিবেশ অঞ্চল (AEZ), SRDI মাটির মানচিত্র, পানির উৎস, বন্যা/লবণাক্ততার ইতিহাস ও DAM বাজারদর।', 'Based on agro-ecological zone, SRDI soil maps, water source, flood/salinity history and DAM prices.')}</p>
        </Card>

        {/* Fertilizer */}
        <Card className="card-pad lg:col-span-6">
          <CardHeader icon={Sprout} title={t('সার পরিকল্পনা (আমন ধান)', 'Fertiliser plan (Aman rice)')} extra={<span className="text-xs font-normal text-ink-3 ml-1">· {t('কেজি/বিঘা', 'kg/bigha')}</span>} />
          <ul className="space-y-3">
            {fertilizerPlan.map((f) => {
              const splits = f.split.en.includes('3') ? 3 : f.split.en.includes('2') ? 2 : 1
              return (
                <li key={f.name.en} className="flex items-center gap-3">
                  <IconBadge icon={FlaskConical} tone="brown" variant="soft" size="sm" />
                  <div className="flex-1">
                    <div className="flex justify-between text-sm">
                      <span className="font-semibold text-ink">{t(f.name)}</span>
                      <span className="text-ink num">
                        {n(f.perBigha)} {t('কেজি', 'kg')} <span className="text-ink-3">· {t(f.split)}</span>
                      </span>
                    </div>
                    <div className="flex gap-1 mt-1.5">
                      {Array.from({ length: splits }).map((_, i) => (
                        <span key={i} className={`h-1.5 flex-1 rounded-full ${i < f.done ? 'bg-brand-600' : 'bg-subtle'}`} />
                      ))}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
          <p className="text-[11px] text-ink-3 mt-3">{t('উৎস: BARC সার সুপারিশ নির্দেশিকা। মাত্রা বিশেষজ্ঞ-পর্যালোচিত টেবিল থেকে।', 'Source: BARC Fertilizer Recommendation Guide. Rates from an expert-reviewed table.')}</p>
        </Card>

        {/* Water balance */}
        <Card className="card-pad lg:col-span-6">
          <CardHeader icon={Calculator} title={t('সেচ হিসাব কীভাবে হয় (FAO-56)', 'How irrigation is worked out (FAO-56)')} />
          <div className="rounded-2xl bg-subtle p-4 font-mono text-xs sm:text-sm text-ink space-y-1.5">
            <p>
              ETc = Kc × ET0 = {n(kc)} × {n(et0)} = <b>{n(etc)} mm/{t('দিন', 'day')}</b>
            </p>
            <p>Dr,t = Dr,t-1 − (Peff + I) + ETc</p>
            <p>{t('সেচ দিন যখন', 'Irrigate when')} Dr ≥ RAW = p × TAW</p>
            <p>{t('বাদ দিন যদি ৪৮ ঘণ্টার বৃষ্টি ঘাটতি পূরণ করে', 'Skip if 48 h forecast rain covers the deficit')}</p>
          </div>
          <div className="grid grid-cols-3 gap-2 mt-3 text-center">
            {[
              [Gauge, t('ফসলের পানি ব্যবহার', 'Crop water use'), `${n(etc)} mm`],
              [Droplets, t('AWD পানির স্তর', 'AWD level'), `${n(values.waterLevel)} cm`],
              [CloudSun, t('৪৮ ঘণ্টার বৃষ্টি', '48 h rain'), `${n(forecast7[1].rain)}%`],
            ].map(([Icon, l, v]) => (
              <div key={l} className="rounded-xl border border-line p-2.5">
                <Icon className="w-4 h-4 mx-auto text-brand-600" />
                <div className="text-[11px] text-ink-3 mt-1 leading-tight">{l}</div>
                <div className="text-sm font-semibold text-ink num">{v}</div>
              </div>
            ))}
          </div>
          <p className="text-sm text-ink-2 mt-3">
            {t('ধানের জন্য AWD নিয়ম: পাইপে পানি মাটির প্রায় ১৫ সেমি নিচে নামলে আবার সেচ দিন।', 'For rice, the AWD rule: re-flood when water in the tube falls about 15 cm below the surface.')}{' '}
            <Link to="/app/farm" className="font-semibold text-brand-600 hover:underline">
              {t('সেচ পরামর্শ দেখুন →', 'See irrigation advice →')}
            </Link>
          </p>
        </Card>
      </div>
    </div>
  )
}
