import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { CheckCircle2, Leaf, HeartHandshake, Users, AudioLines } from 'lucide-react'
import { useLang } from '../../context/AppContext'
import { pillars } from '../../data/site'
import { IconBadge } from '../../components/ui'

const PHASES = [
  { phase: 'MVP', cls: 'bg-brand-600 text-white', items: [
    { bn: 'মিসড কল থেকে এআই কলব্যাক', en: 'Missed-call-to-AI callback' },
    { bn: 'কৌতূহলী রোগনির্ণয় সংলাপ (প্রতি ধাপে সর্বোচ্চ ২ প্রশ্ন)', en: 'Curious diagnostic dialogue (max 2 questions per turn)' },
    { bn: 'দ্বিমুখী বাংলা এসএমএস ও "বাংলিশ"', en: 'Two-way Bangla SMS, incl. "Banglish"' },
    { bn: 'স্থানীয় একক: শতক, কাঠা, বিঘা, মণ', en: 'Local units: shotok, katha, bigha, maund' },
    { bn: 'ইউনিয়ন-পর্যায়ের সতর্কতা ও "এখনই করুন" নির্দেশ', en: 'Union-level alerts & "act now" lines' },
    { bn: 'স্প্রে-সেফ গার্ড', en: 'Spray-Safe guard' },
    { bn: 'কম আত্মবিশ্বাসে মানুষের কাছে হস্তান্তর (১৬১২৩)', en: 'Human hand-off at low confidence (16123)' },
  ] },
  { phase: 'PILOT', cls: 'bg-blue-600 text-white', items: [
    { bn: 'পাতা ও পোকার ছবি বিশ্লেষণ', en: 'Photo diagnosis for leaves and pests' },
    { bn: 'কীটনাশক প্যাকেট রিডার (OCR)', en: 'Pesticide packet reader (OCR)' },
    { bn: 'মাঠ সেন্সর নোড ও AWD সেচ', en: 'Field node & AWD irrigation' },
    { bn: 'বিপদ স্তরে স্বয়ংক্রিয় ভয়েস কল', en: 'Automatic voice call at Danger level' },
    { bn: 'বজ্রপাতের আগাম সতর্কতা', en: 'Lightning early warning' },
  ] },
  { phase: 'VISION', cls: 'bg-violet-600 text-white', items: [
    { bn: 'ইউনিয়ন ডিজিটাল সেন্টারে যৌথ সেন্সর নোড', en: 'Shared community node at a Union Digital Centre' },
    { bn: '"আমি নিরাপদ / সাহায্য চাই" উত্তর', en: '"I am safe / I need help" reply' },
    { bn: 'ফিল্ড পাসপোর্ট: ঋণ ও শস্য বীমার জন্য যাচাইকৃত প্লট ইতিহাস', en: 'Field Passport: verified plot history for credit and crop insurance' },
  ] },
]

export default function Features() {
  const { t } = useLang()
  const { hash } = useLocation()

  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [hash])

  return (
    <div className="relative">
      <div className="absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-brand-50 to-transparent dark:from-brand-950/40 pointer-events-none" />
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14">
        <div className="grid md:grid-cols-[1.4fr_1fr] gap-6 items-end">
          <div>
            <p className="text-sm font-bold tracking-widest text-brand-600 uppercase">{t('আমাদের ফিচার', 'Our Features')}</p>
            <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold text-brand-900 dark:text-white">{t('চারটি স্তম্ভ। একটি লক্ষ্য।', 'Four Pillars. One Mission.')}</h1>
            <p className="mt-3 text-ink-2 max-w-xl text-lg leading-relaxed">
              {t('মাটিবন্ধু আপনার সর্বাঙ্গীণ এআই সঙ্গী — ভয়েস, এসএমএস, সেন্সর ও রিয়েল-টাইম সতর্কতা মিলিয়ে আপনাকে আরও স্মার্ট, নিরাপদ ও সুস্থভাবে চাষ করতে সাহায্য করে।', 'MatiBondhu works as your all-in-one AI companion, combining voice, SMS, sensors and real-time alerts to help you farm smarter, safer and healthier.')}
            </p>
          </div>
          <p className="font-script text-3xl sm:text-4xl text-brand-800 dark:text-brand-200 -rotate-6 text-center md:text-right leading-snug">
            “শুনে সতর্ক করে
            <br />
            মাটি পড়ে সুরক্ষা দেয়”
          </p>
        </div>

        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {pillars.map((p) => (
            <article id={p.key} key={p.key} className="card overflow-hidden flex flex-col scroll-mt-28">
              <div className="p-5 flex-1">
                <div className="flex items-center gap-3">
                  <IconBadge icon={p.icon} tone={p.tone} size="lg" />
                  <div>
                    <h2 className="text-2xl font-bold text-brand-800 dark:text-white">{p.title.en}</h2>
                    <p className="text-xs text-ink-2">{t(p.tag)}</p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-ink-2 leading-relaxed">{t(p.desc)}</p>
                <ul className="mt-4 space-y-2">
                  {p.bullets.map((b) => (
                    <li key={b.en} className="flex items-center gap-2 text-sm text-ink">
                      <CheckCircle2 className="w-4 h-4 text-brand-600 shrink-0" fill="currentColor" stroke="white" /> {t(b)}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="relative h-48 m-3 mt-0 rounded-2xl overflow-hidden">
                <img src={p.image} alt="" className="w-full h-full object-cover" style={{ objectPosition: p.imagePos }} loading="lazy" />
                {p.key === 'listen' && (
                  <div className="absolute top-3 right-3 bg-white/95 rounded-2xl px-3 py-2 text-xs text-slate-800 shadow-lift max-w-[150px]">
                    {t('হ্যালো ভাই, আপনার জমির অবস্থা কেমন আছে?', 'Hello brother, how is your field doing?')}
                    <AudioLines className="w-5 h-5 text-brand-600 mt-1" />
                  </div>
                )}
                {p.key === 'warn' && (
                  <div className="absolute inset-x-3 bottom-3 bg-white/95 rounded-xl p-2.5 text-xs text-slate-800 shadow-lift">
                    <b className="text-red-600">{t('বন্যা সতর্কতা', 'Flood alert')}</b> — {t('আগামী ২৪ ঘণ্টায় ভারী বৃষ্টি। জমির পানি নিষ্কাশন ব্যবস্থা প্রস্তুত রাখুন।', 'Heavy rain in 24 hours. Keep field drainage ready.')}
                  </div>
                )}
                {p.key === 'sense' && (
                  <div className="absolute right-3 top-3 flex flex-col gap-1.5">
                    {[t('মাটির আর্দ্রতা', 'Soil Moisture'), t('তাপমাত্রা', 'Temperature'), t('আর্দ্রতা', 'Humidity'), 'pH'].map((s) => (
                      <span key={s} className="chip bg-white/95 text-brand-800 shadow">{s}</span>
                    ))}
                  </div>
                )}
                {p.key === 'protect' && (
                  <span className="absolute right-3 bottom-3 w-16 h-16 rounded-2xl bg-brand-600 text-white grid place-items-center text-[10px] font-bold text-center shadow-lift ring-4 ring-white/70">
                    Spray-
                    <br />
                    Safe
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>

        {/* Build priority */}
        <section className="mt-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink">{t('নির্মাণ অগ্রাধিকার', 'Build priority')}</h2>
          <p className="text-ink-2 mt-1">{t('হার্ডওয়্যার-মুক্ত ভয়েস + এসএমএস + সতর্কতাই মূল পণ্য; সেন্সর হলো পাইলট মডিউল।', 'The zero-hardware voice + SMS + alert core is the product; sensors are a pilot module.')}</p>
          <div className="mt-6 grid md:grid-cols-3 gap-5">
            {PHASES.map((ph) => (
              <div key={ph.phase} className="card p-5">
                <span className={`chip ${ph.cls}`}>{ph.phase}</span>
                <ul className="mt-4 space-y-2.5">
                  {ph.items.map((it) => (
                    <li key={it.en} className="flex gap-2 text-sm text-ink">
                      <CheckCircle2 className="w-4 h-4 mt-0.5 text-brand-600 shrink-0" /> {t(it)}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Partner banner */}
        <section className="my-16 card p-6 sm:p-8 grid lg:grid-cols-[1.2fr_2fr] gap-6 items-center bg-gradient-to-br from-brand-50 to-surface dark:from-brand-950/40">
          <div>
            <h2 className="text-2xl font-bold text-brand-900 dark:text-white">{t('শুধু তথ্য নয়', 'More than just information')}</h2>
            <p className="text-lg font-semibold text-brand-600">{t('আপনার কৃষি যাত্রার সঙ্গী।', "It's a partner in your farming journey.")}</p>
            <p className="mt-2 text-sm text-ink-2">{t('মাটিবন্ধু শুধু কী ঘটছে তা বলে না — আপনার খামার, ফসল ও প্রয়োজন বুঝে ব্যবহারিক, স্থানীয় ও সময়মতো সহায়তা দেয়।', "MatiBondhu doesn't just tell you what's happening — it understands your farm, your crop and your needs, and gives you practical, local and timely support.")}</p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              [Leaf, t('ভালো ফসল ও বেশি আয়', 'Better crops and higher income')],
              [HeartHandshake, t('নিরাপদ কৃষি ও সুস্থ পরিবার', 'Safer farming and healthier families')],
              [Users, t('বাংলাদেশের জন্য সবুজ আগামী', 'A greener tomorrow for Bangladesh')],
            ].map(([Icon, label]) => (
              <div key={label} className="flex flex-col items-center gap-2">
                <IconBadge icon={Icon} tone="green" variant="soft" size="lg" />
                <span className="text-sm text-ink leading-snug">{label}</span>
              </div>
            ))}
          </div>
        </section>
      </section>
    </div>
  )
}
