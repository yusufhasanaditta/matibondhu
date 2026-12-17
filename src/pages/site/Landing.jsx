import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight, ChevronDown, Cpu, CloudRain, Download, Globe2, LayoutDashboard, PlugZap, HeartHandshake, Leaf, MessageSquareText, Phone, PhoneCall, PhoneMissed, Play, ShieldCheck, Smartphone, Sprout, TriangleAlert, Users, Radio, Droplets,
} from 'lucide-react'
import { useLang } from '../../context/AppContext'
import { useContent } from '../../context/StoreContext'
import { IMG } from '../../data/mock'
import { pillars } from '../../data/site'
import { IconBadge, LeafMark, Modal } from '../../components/ui'
import MissedCallModal from '../../components/MissedCallModal'
import Village from '../../components/Village'

function FloatAlert({ icon: Icon, tone, title, body, className = '' }) {
  const toneCls = { red: 'bg-red-500', green: 'bg-brand-600', blue: 'bg-sky-500' }[tone]
  const titleCls = { red: 'text-red-600', green: 'text-brand-700', blue: 'text-sky-700' }[tone]
  return (
    <div className={`flex gap-3 items-start rounded-2xl bg-white/85 backdrop-blur-md border border-white shadow-lift px-3.5 py-3 w-[255px] ${className}`}>
      <span className={`w-8 h-8 rounded-full grid place-items-center text-white shrink-0 ${toneCls}`}>
        <Icon className="w-4 h-4" />
      </span>
      <div>
        <div className={`text-sm font-bold ${titleCls}`}>{title}</div>
        <p className="text-xs text-slate-700 leading-snug">{body}</p>
      </div>
    </div>
  )
}

function DemoModal({ open, onClose }) {
  const { t } = useLang()
  const moments = [
    { icon: PhoneCall, title: t('১. কল', '1. The call'), body: t('একজন বিচারক স্পিকারে ফোন করে বাংলায় প্রশ্ন করেন। এআই ফলো-আপ প্রশ্ন করে, উত্তর দেয়, আর এসএমএসে বিস্তারিত আসে।', 'A judge phones on speaker and asks a farm question in Bangla. The AI asks a follow-up, answers, and an SMS with details arrives.'), img: IMG.farmerClose },
    { icon: TriangleAlert, title: t('২. সতর্কবার্তা', '2. The warning'), body: t('অফিসিয়াল ডাটা থেকে বন্যা সতর্কতা সেকেন্ডের মধ্যে ফোনে পৌঁছায়, ফসলের পর্যায় অনুযায়ী কাজের নির্দেশসহ।', 'A flood alert from official data lands on phones in seconds, with a crop-stage action line.'), img: IMG.flood },
    { icon: Droplets, title: t('৩. মাটি', '3. The soil'), body: t('মাটিতে পানি ঢাললে আর্দ্রতা বাড়ে; শুকিয়ে গেলে এআই সেচের নির্দেশসহ কল করে।', 'Pour water on a soil tray and moisture jumps; let it dry and the AI calls with an irrigation instruction.'), img: IMG.station },
  ]
  return (
    <Modal open={open} onClose={onClose} title={t('মাটিবন্ধু ডেমো — তিনটি লাইভ মুহূর্ত', 'MatiBondhu demo — three live moments')} size="lg">
      <div className="grid sm:grid-cols-3 gap-3">
        {moments.map((m) => (
          <div key={m.title} className="rounded-2xl border border-line overflow-hidden">
            <img src={m.img} alt="" className="h-28 w-full object-cover" loading="lazy" />
            <div className="p-3">
              <div className="flex items-center gap-2 font-semibold text-ink">
                <m.icon className="w-4 h-4 text-brand-600" /> {m.title}
              </div>
              <p className="text-xs text-ink-2 mt-1">{m.body}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 mt-4">
        <Link to="/app/assistant" className="btn-primary">{t('এআই সহকারী চেষ্টা করুন', 'Try the AI Assistant')}</Link>
        <Link to="/app/alerts" className="btn-outline">{t('সতর্কবার্তা দেখুন', 'See alerts')}</Link>
        <Link to="/app/sensors" className="btn-outline">{t('সেন্সর ডেমো', 'Sensor demo')}</Link>
      </div>
    </Modal>
  )
}

function Faq({ items }) {
  const { t } = useLang()
  const [open, setOpen] = useState(0)
  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-20" aria-labelledby="faq-h">
      <div className="text-center">
        <p className="text-sm font-bold tracking-widest text-brand-600 uppercase">{t('প্রশ্নোত্তর', 'FAQ')}</p>
        <h2 id="faq-h" className="mt-2 text-3xl sm:text-4xl font-bold text-ink">{t('সাধারণ প্রশ্ন', 'Common questions')}</h2>
      </div>
      <div className="mt-8 space-y-3">
        {items.map((f, i) => {
          const isOpen = open === i
          return (
            <div key={i} className="card overflow-hidden">
              <h3>
                <button onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen} aria-controls={`faq-${i}`} className="w-full flex items-center justify-between gap-4 text-left px-5 py-4 min-h-[56px] font-semibold text-ink hover:bg-subtle/60 transition">
                  {t(f.q)}
                  <ChevronDown className={`w-5 h-5 shrink-0 text-brand-600 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                </button>
              </h3>
              {isOpen && <p id={`faq-${i}`} className="px-5 pb-5 text-ink-2 leading-relaxed animate-rise">{t(f.a)}</p>}
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default function Landing() {
  const { t, n } = useLang()
  const content = useContent()
  const { hero } = content
  const [missed, setMissed] = useState(false)
  const [demo, setDemo] = useState(false)

  return (
    <>
      {/* ------------------------------ HERO ------------------------------ */}
      <section className="relative overflow-hidden">
        <img src={IMG.heroLanding} alt={t('ধান ক্ষেতে কৃষক', 'Farmer in a paddy field')} className="absolute inset-y-0 right-0 w-full md:w-[68%] h-full object-cover object-[50%_35%]" fetchPriority="high" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#FAFBF6] from-[34%] via-[#FAFBF6]/60 via-[50%] to-transparent to-[70%] dark:from-page dark:via-page/60" />
        <div className="absolute inset-0 bg-[#FAFBF6]/80 md:hidden dark:bg-page/80" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-10 sm:pt-14 pb-28 md:pb-36 grid md:grid-cols-[1.15fr_1fr] gap-8 items-center">
          <div className="animate-rise">
            <p className="font-display font-semibold text-brand-600 text-lg">{t(hero.eyebrow)}</p>
            <h1 className="mt-4 relative inline-block">
              <span className="block font-display font-extrabold text-brand-800 dark:text-white text-[64px] sm:text-[92px] leading-[1.05] tracking-tight">মাটিবন্ধু</span>
              <LeafMark className="absolute -top-6 -right-12 w-16 h-16 sm:w-20 sm:h-20 rotate-12" />
              <span className="block font-display font-extrabold text-brand-800 dark:text-brand-200 text-[40px] sm:text-[58px] leading-none mt-1">MatiBondhu</span>
            </h1>
            <p className="mt-5 text-ink-2 text-base sm:text-lg max-w-xl leading-relaxed">
              {t(hero.description)}
            </p>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
              {[
                [Leaf, t('পরিবেশ ও জলবায়ু সহনশীলতা', 'Environmental harmony & climate response')],
                [HeartHandshake, t('স্বাস্থ্য ও সুস্থতা', 'Healthcare & wellbeing')],
                [Users, t('ডিজিটাল অন্তর্ভুক্তি', 'Digital inclusion')],
              ].map(([Icon, label]) => (
                <li key={label} className="flex items-center gap-2 text-sm text-ink-2 max-w-[170px] leading-snug">
                  <Icon className="w-6 h-6 text-brand-600 shrink-0" /> {label}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button onClick={() => setMissed(true)} className="btn-primary !rounded-full !px-6 !min-h-[52px] text-base shadow-lg shadow-brand-900/20">
                <Phone className="w-5 h-5" /> {t(hero.primaryCta)} <ArrowRight className="w-4 h-4" />
              </button>
              <Link to="/download" className="btn-outline !rounded-full !px-5 !min-h-[52px] text-base bg-surface/80">
                <Download className="w-5 h-5" /> {t(hero.secondaryCta)}
              </Link>
              <button onClick={() => setDemo(true)} className="flex items-center gap-3 text-left group">
                <span className="w-12 h-12 rounded-full bg-white shadow-lift grid place-items-center text-brand-700 group-hover:scale-105 transition">
                  <Play className="w-5 h-5 ml-0.5" fill="currentColor" />
                </span>
                <span className="leading-tight">
                  <span className="block font-semibold text-ink">{t('ভিডিও দেখুন', 'Watch Video')}</span>
                  <span className="block text-xs text-ink-3">{n(2)} {t('মিনিট', 'min')}</span>
                </span>
              </button>
            </div>
          </div>
          <div className="relative hidden md:block h-[420px]">
            <FloatAlert icon={TriangleAlert} tone="red" title={t('বন্যার সতর্কতা', 'Flood Alert')} body={t('আগামী ২ দিনের মধ্যে আপনার এলাকায় ভারী বৃষ্টির সম্ভাবনা।', 'Heavy rain likely in your area within the next 2 days.')} className="absolute top-4 left-0 animate-float" />
            <FloatAlert icon={Sprout} tone="green" title={t('মাটির আর্দ্রতা', 'Soil Moisture')} body={t('আপনার জমিতে এখন সেচের প্রয়োজন নেই।', 'Your field does not need irrigation right now.')} className="absolute top-32 left-6 animate-float [animation-delay:1.2s]" />
            <FloatAlert icon={CloudRain} tone="blue" title={t('আবহাওয়া আপডেট', 'Weather Update')} body={t('আজ বিকেলে হালকা বৃষ্টি হতে পারে।', 'Light rain may fall this afternoon.')} className="absolute top-60 left-0 animate-float [animation-delay:2.4s]" />
          </div>
        </div>
        <svg className="absolute bottom-0 inset-x-0 w-full h-16 sm:h-24 text-[#FAFBF6] dark:text-page" viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 60 C 240 110 480 20 760 55 S 1200 90 1440 30 V100 H0Z" fill="currentColor" />
        </svg>
      </section>

      {/* ----------------------------- PILLARS ----------------------------- */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 -mt-4 sm:-mt-8 z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {pillars.map((p, i) => (
            <Link key={p.key} to={`/features#${p.key}`} className="card p-5 sm:p-7 text-center flex flex-col items-center gap-2 hover:-translate-y-1 hover:shadow-lift transition-all duration-300 animate-rise" style={{ animationDelay: `${i * 60}ms` }}>
              <IconBadge icon={p.icon} tone={p.tone} size="xl" />
              <h3 className="mt-2 text-xl sm:text-2xl font-bold text-brand-800 dark:text-white">{t(p.title.en, p.title.en)}</h3>
              <p className="text-xs sm:text-sm text-ink-2">{t(p.tag)}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------------------------- HOW, IN 3 ---------------------------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-sm font-bold tracking-widest text-brand-600 uppercase">{t('কীভাবে কাজ করে', 'How it works')}</p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-ink text-balance">{t('একটি নম্বর, একটি এসএমএস, একটি বিশ্বস্ত সেন্সর', 'One number to call, one SMS to read, one sensor to trust')}</h2>
        </div>
        <ol className="mt-10 grid md:grid-cols-3 gap-5">
          {[
            [PhoneMissed, t('মিসড কল দিন', 'Give a missed call'), t('যেকোনো ফোন থেকে — ২জি ফিচার ফোনও চলবে। কৃষকের কোনো খরচ নেই।', 'From any phone — even a 2G feature phone. The farmer pays nothing.')],
            [Radio, t('এআই কল ব্যাক করে', 'The AI calls back'), t('বাংলায় কথা বলে, প্রয়োজনীয় প্রশ্ন করে, আপনার জমির তথ্য দেখে উত্তর দেয়।', 'It talks in Bangla, asks the right questions and answers using your plot data.')],
            [MessageSquareText, t('এসএমএসে বিস্তারিত', 'Details by SMS'), t('মাত্রা, সময় ও উৎস — সব এসএমএসে আসে, যাতে পরে আবার পড়তে পারেন।', 'Dose, timing and source arrive by SMS so you can read it again later.')],
          ].map(([Icon, title, body], i) => (
            <li key={title} className="card p-6 relative">
              <span className="absolute top-5 right-5 font-display text-5xl font-extrabold text-brand-100 dark:text-brand-900 num">{n(i + 1)}</span>
              <IconBadge icon={Icon} tone="green" variant="soft" size="lg" />
              <h3 className="mt-4 text-lg font-bold text-ink">{title}</h3>
              <p className="mt-1 text-sm text-ink-2 leading-relaxed">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------------------------- IMPACT ---------------------------- */}
      <section className="bg-brand-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid lg:grid-cols-[1fr_1.4fr] gap-10 items-center">
          <div>
            <p className="text-sm font-bold tracking-widest text-leaf uppercase">{t('কেন দরকার', 'Why it matters')}</p>
            <h2 className="mt-2 text-3xl font-bold text-balance">{t('পরামর্শ স্কেল হয় না। সতর্কতা শেষ মাইলে পৌঁছায় না।', "Advice doesn't scale. Warnings stop before the last mile.")}</h2>
            <p className="mt-3 text-brand-100/90">
              {t('বিদ্যমান সেবাগুলো মানুষ-নির্ভর, সাধারণ ও প্রতিক্রিয়াশীল। মাটিবন্ধু এআই-চালিত, প্লট-নির্দিষ্ট ও আগাম সতর্ককারী।', 'Existing services are human-limited, generic and reactive. MatiBondhu is AI-scaled, personal to the plot, and proactive.')}
            </p>
            <Link to="/about" className="btn mt-6 bg-white text-brand-800 hover:bg-brand-50">
              {t('প্রমাণসহ সমস্যাটি পড়ুন', 'Read the evidence')} <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {content.stats.map((s) => [n(s.value), t(s.label)]).map(([v, l]) => (
              <div key={l} className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <dt className="text-3xl font-bold text-leaf num">{v}</dt>
                <dd className="text-xs text-brand-100/90 mt-1 leading-snug">{l}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ---------------------------- TIERS ---------------------------- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-sm font-bold tracking-widest text-brand-600 uppercase">{t('কেউ বাদ যাবে না', 'Nobody left out')}</p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-ink">{t('তিনভাবে ব্যবহার করুন', 'Three ways in')}</h2>
        </div>
        <div className="mt-10 grid md:grid-cols-3 gap-5">
          {[
            [Phone, t('স্তর ০ · যেকোনো ফোন', 'Tier 0 · Any phone'), t('মিসড কল → এআই কল ব্যাক। দ্বিমুখী বাংলা এসএমএস। সব সতর্কবার্তা। কিছু ইনস্টল করতে হয় না।', 'Missed call → AI calls back. Two-way Bangla SMS. All alerts. Nothing to install.')],
            [Smartphone, t('স্তর ১ · স্মার্টফোন', 'Tier 1 · Smartphone'), t('স্তর ০-এর সব, সাথে পাতা ও কীটনাশক প্যাকেটের ছবি বিশ্লেষণ, চ্যাট ও প্লটের ইতিহাস।', 'Everything in Tier 0, plus photo diagnosis for leaves and pesticide packets, chat and plot history.')],
            [Radio, t('স্তর ২ · মাঠ সেন্সর নোড', 'Tier 2 · Field sensor node'), t('উপরের সব, সাথে প্লটের মাপা মাটি ও বাতাস অনুযায়ী সেচ ও ফসল পরামর্শ।', "Everything above, with irrigation and crop advice tuned to that plot's measured soil and air.")],
          ].map(([Icon, title, body], i) => (
            <div key={title} className={`card p-6 ${i === 0 ? 'ring-2 ring-brand-500' : ''}`}>
              <div className="flex items-center justify-between">
                <IconBadge icon={Icon} tone="green" size="md" />
                {i === 0 && <span className="chip bg-brand-600 text-white">{t('মূল সেবা · হার্ডওয়্যার লাগে না', 'Core · no hardware')}</span>}
              </div>
              <h3 className="mt-4 text-lg font-bold text-ink">{title}</h3>
              <p className="mt-1 text-sm text-ink-2 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------ TRY THE PROTOTYPE ------------------------ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="card p-6 sm:p-10 grid lg:grid-cols-[1.1fr_1fr] gap-8 items-center bg-gradient-to-br from-brand-50 via-surface to-surface dark:from-brand-950/50">
          <div>
            <p className="text-sm font-bold tracking-widest text-brand-600 uppercase">{t('এখনই চেষ্টা করুন', 'Try it now')}</p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-ink text-balance">{t('পুরো সফটওয়্যার এই ওয়েবসাইটেই চলে', 'The whole software runs right here on the website')}</h2>
            <p className="mt-3 text-ink-2">{t('প্রোটোটাইপ ডাটা দিয়ে কৃষকের ড্যাশবোর্ড ব্যবহার করুন, নোড মডেলে মান বদলে এআই-এর সিদ্ধান্ত দেখুন, অথবা আপনার নিজের ESP32/Arduino যুক্ত করুন।', "Use the farmer dashboard with prototype data, change the node model's readings to watch the AI decide, or plug in your own ESP32/Arduino.")}</p>
          </div>
          <div className="grid sm:grid-cols-3 lg:grid-cols-1 gap-3">
            {[
              [LayoutDashboard, '/app', t('কৃষকের ড্যাশবোর্ড', 'Farmer dashboard'), t('সেন্সর, সতর্কতা, এআই সহকারী, কল', 'Sensors, alerts, AI assistant, calls')],
              [Cpu, '/hardware', t('প্রোটোটাইপ নোড মডেল', 'Prototype node model'), t('ইন্টারঅ্যাকটিভ ডিজিটাল টুইন', 'Interactive digital twin')],
              [PlugZap, '/connect', t('আমার সেন্সর যুক্ত করুন', 'Connect my sensor'), t('USB বা Wi-Fi', 'USB or Wi-Fi')],
            ].map(([Icon, to, title, sub]) => (
              <Link key={to} to={to} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4 hover:border-brand-400 hover:shadow-card transition group">
                <IconBadge icon={Icon} tone="green" size="md" />
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold text-ink">{title}</span>
                  <span className="block text-xs text-ink-3">{sub}</span>
                </span>
                <ArrowRight className="w-4 h-4 text-brand-600 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Faq items={content.faq} />

      {/* ---------------------------- TAGLINE ---------------------------- */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-40 sm:pb-48 grid md:grid-cols-2 gap-10 items-center relative z-10">
          <div className="relative">
            <div className="absolute -inset-x-6 -inset-y-4 bg-brand-100/70 dark:bg-brand-900/40 rounded-[40%_60%_55%_45%/60%_40%_60%_40%] -rotate-2" />
            <div className="relative py-6 px-2 sm:px-6">
              <h2 className="font-display font-extrabold text-brand-800 dark:text-white text-4xl sm:text-5xl leading-tight">
                প্রতিটি কৃষকের ফোনে
                <br />
                একজন বন্ধু
              </h2>
              <p className="mt-3 text-lg text-ink-2">"A friend on every farmer's phone"</p>
              <svg viewBox="0 0 120 12" className="w-28 mt-3 text-brand-600" aria-hidden="true">
                <path d="M2 9 C 30 2, 70 2, 118 6" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
          <ul className="space-y-5 md:pl-10">
            {[
              [Sprout, t('ভালো ফসল', 'Better crops'), t('ও বেশি আয়', 'and higher income')],
              [ShieldCheck, t('নিরাপদ কৃষি', 'Safer farming'), t('ও সুস্থ পরিবার', 'and healthier families')],
              [Globe2, t('একটি সবুজ আগামী', 'A greener tomorrow'), t('বাংলাদেশের জন্য', 'for Bangladesh')],
            ].map(([Icon, a, b]) => (
              <li key={a} className="flex items-center gap-4">
                <span className="w-14 h-14 rounded-full bg-brand-50 dark:bg-brand-900/50 border border-brand-100 dark:border-brand-800 grid place-items-center text-brand-600">
                  <Icon className="w-7 h-7" />
                </span>
                <span className="text-lg text-ink leading-snug">
                  {a}
                  <br />
                  {b}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <Village className="absolute bottom-0 inset-x-0 w-full h-48 sm:h-60" />
      </section>

      <MissedCallModal open={missed} onClose={() => setMissed(false)} />
      <DemoModal open={demo} onClose={() => setDemo(false)} />
    </>
  )
}
