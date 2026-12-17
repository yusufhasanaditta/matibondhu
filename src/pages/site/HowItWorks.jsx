import { Link } from 'react-router-dom'
import {
  ArrowDown, ArrowRight, AudioLines, BookCheck, Bot, CloudRain, Cpu, Database, FileText, MessageSquareReply, Phone, PhoneCall, Radio, ShieldCheck, Speaker, Tag, UserCheck, Waves,
} from 'lucide-react'
import { useLang } from '../../context/AppContext'
import { IconBadge } from '../../components/ui'

function Step({ icon: Icon, title, sub, tone = 'green' }) {
  return (
    <div className="card p-4 flex items-center gap-3 min-w-0">
      <IconBadge icon={Icon} tone={tone} variant="soft" size="md" />
      <div className="min-w-0">
        <div className="font-semibold text-ink text-sm">{title}</div>
        <div className="text-xs text-ink-2">{sub}</div>
      </div>
    </div>
  )
}

export default function HowItWorks() {
  const { t, n } = useLang()

  const pipeline = [
    [Phone, t('কৃষকের ফোন', "Farmer's phone"), t('যেকোনো হ্যান্ডসেট · ২জি যথেষ্ট', 'Any handset · 2G is enough'), 'amber'],
    [PhoneCall, t('টেলিফোনি গেটওয়ে', 'Telephony gateway'), t('টোল-ফ্রি · মিসড কল কলব্যাক', 'Toll-free · missed-call callback'), 'sky'],
    [Waves, t('অডিও পরিষ্কার', 'Audio clean-up'), t('নয়েজ ফিল্টার · ভয়েস শনাক্ত', 'Noise filter · voice detection'), 'sky'],
    [AudioLines, t('বাংলা ASR', 'Bangla ASR'), t('কথা → লেখা, আঞ্চলিক ভাষা', 'Speech → text, dialect-tuned'), 'green'],
    [Tag, t('ভাষা স্তর', 'Language layer'), t('আঞ্চলিক শব্দ · শতক, বিঘা', 'Dialect words · local units'), 'green'],
    [Bot, t('এআই এজেন্ট (LLM)', 'AI agent (LLM)'), t('ফলো-আপ প্রশ্ন · কখনো মাত্রা অনুমান করে না', 'Follow-ups · never guesses doses'), 'green'],
    [MessageSquareReply, t('উত্তর রচনা', 'Response composer'), t('সংক্ষিপ্ত · নিশ্চিতকরণ + এসএমএস কপি', 'Short · confirm + SMS copy'), 'green'],
    [Speaker, t('বাংলা TTS', 'Bangla TTS'), t('লেখা → স্বাভাবিক কণ্ঠ, ≤২০ সেকেন্ড', 'Text → natural voice, ≤ 20 s'), 'green'],
  ]

  const tools = [
    [BookCheck, t('যাচাইকৃত কৃষি জ্ঞানভাণ্ডার', 'Verified agri knowledge base')],
    [UserCheck, t('কৃষক ও প্লট প্রোফাইল', 'Farmer & plot profile')],
    [CloudRain, t('আবহাওয়া · বন্যা (BMD, FFWC)', 'Weather · flood (BMD, FFWC)')],
    [Cpu, t('মাঠ সেন্সর ডাটা', 'Field-sensor data')],
    [Database, t('বাজারদর (DAM) · কীটনাশক তালিকা', 'Market prices (DAM) · pesticide list')],
  ]

  const rules = [
    [t('মাত্রা কখনো বানানো হয় না', 'No invented doses'), t('কীটনাশক, মাত্রা ও অপেক্ষার সময় আসে বিশেষজ্ঞ-পর্যালোচিত টেবিল থেকে। মডেল শুধু বেছে নেয় ও ব্যাখ্যা করে।', 'Products, doses, waiting periods and fertiliser rates come from an expert-reviewed table. The model only selects and explains rows.')],
    [t('কাজের আগে নিশ্চিত করা', 'Confirm before acting'), t('ভয়েসে ফসল, জমি ও মূল তথ্য আবার বলে নিশ্চিত করে: "আপনি কি বিঘা প্রতি বলছেন?"', 'On voice, it repeats back crop, area and the key fact: "Did you say per bigha?"')],
    [t('সংক্ষিপ্ত উত্তর', 'Short answers'), t('ভয়েস উত্তর প্রায় ২০ সেকেন্ডের মধ্যে; বিস্তারিত এসএমএসে।', 'A voice reply lasts under about 20 seconds; details follow by SMS.')],
    [t('সুন্দর বিকল্প পথ', 'Graceful fallback'), t('ভয়েস → কিপ্যাড মেনু → এসএমএস → মানুষ কর্মকর্তা।', 'Voice → keypad menu → SMS → human officer.')],
    [t('উৎস দেখানো', 'Show the source'), t('"উৎস: BRRI" বলে, আর নিশ্চিত না হলে তা স্বীকার করে।', 'Says "Source: BRRI" and admits when unsure.')],
  ]

  const layers = [
    [t('চ্যানেল', 'Channels'), ['Voice / missed call', 'Two-way SMS', 'Chat (web · Messenger)', 'Photo upload', 'Field sensor node'], 'bg-amber-50 border-amber-200 dark:bg-amber-500/10 dark:border-amber-500/30'],
    [t('গেটওয়ে', 'Gateways'), ['Telephony (SIP / IVR)', 'SMS gateway', 'Web / API gateway', 'MQTT broker'], 'bg-sky-50 border-sky-200 dark:bg-sky-500/10 dark:border-sky-500/30'],
    [t('মূল সেবা', 'Core services'), ['Conversation orchestrator', 'Knowledge / RAG', 'Alert engine', 'Irrigation & crop engine', 'Vision service'], 'bg-brand-50 border-brand-200 dark:bg-brand-900/30 dark:border-brand-700'],
    [t('ডাটা', 'Data'), ['PostgreSQL + PostGIS', 'Time-series store', 'Vector index', 'Audio / photo storage'], 'bg-orange-50 border-orange-200 dark:bg-orange-500/10 dark:border-orange-500/30'],
    [t('বাহ্যিক ডাটা', 'External data'), ['BMD forecasts', 'FFWC flood API', 'Satellite (Sentinel · CHIRPS)', 'DAM prices · SRDI / AEZ maps'], 'bg-slate-50 border-slate-200 dark:bg-slate-500/10 dark:border-slate-500/30'],
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-16">
      <header className="max-w-3xl">
        <p className="text-sm font-bold tracking-widest text-brand-600 uppercase">{t('কীভাবে কাজ করে', 'How it works')}</p>
        <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold text-brand-900 dark:text-white text-balance">{t('ভাষা মডেল ব্যাখ্যা করে, যাচাইকৃত ডাটা সিদ্ধান্ত নেয়', 'The language model explains. Verified data decides.')}</h1>
        <p className="mt-3 text-lg text-ink-2">{t('একটি কল থেকে একটি নিরাপদ, ব্যক্তিগত পরামর্শ পর্যন্ত — প্রতিটি ধাপ।', 'Every step from one phone call to one safe, personal piece of advice.')}</p>
      </header>

      {/* Voice pipeline */}
      <section>
        <h2 className="text-2xl font-bold text-ink flex items-center gap-2">
          <Radio className="w-6 h-6 text-brand-600" /> {t('ভয়েস পাইপলাইন', 'The voice pipeline')}
        </h2>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {pipeline.map(([Icon, title, sub, tone], i) => (
            <div key={title} className="relative">
              <Step icon={Icon} title={`${n(i + 1)}. ${title}`} sub={sub} tone={tone} />
              {(i + 1) % 4 !== 0 && <ArrowRight className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-3 z-10" />}
            </div>
          ))}
        </div>
        <div className="flex justify-center my-3">
          <ArrowDown className="w-5 h-5 text-soil-500" />
        </div>
        <div className="rounded-3xl border-2 border-dashed border-soil-400/50 p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-soil-500 mb-3">{t('এজেন্টের টুল কল', 'Agent tool calls')}</p>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {tools.map(([Icon, label]) => (
              <div key={label} className="rounded-2xl bg-amber-50/70 dark:bg-amber-900/20 border border-amber-200/70 dark:border-amber-700/40 p-3 flex items-center gap-2 text-sm text-ink">
                <Icon className="w-5 h-5 text-soil-500 shrink-0" /> {label}
              </div>
            ))}
          </div>
        </div>
        <p className="text-xs text-ink-3 mt-2 text-center">{t('এসএমএস ও চ্যাট ভাষা স্তরে প্রবেশ করে এবং কথার ধাপগুলো এড়িয়ে যায়।', 'SMS and chat enter at the language layer and skip speech steps.')}</p>
      </section>

      {/* Design rules */}
      <section>
        <h2 className="text-2xl font-bold text-ink flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-brand-600" /> {t('নকশার নিয়ম', 'Design rules')}
        </h2>
        <ol className="mt-6 grid md:grid-cols-2 lg:grid-cols-5 gap-4">
          {rules.map(([title, body], i) => (
            <li key={title} className="card p-5">
              <span className="w-8 h-8 rounded-full bg-brand-600 text-white grid place-items-center font-bold text-sm num">{n(i + 1)}</span>
              <h3 className="mt-3 font-semibold text-ink">{title}</h3>
              <p className="mt-1 text-sm text-ink-2 leading-relaxed">{body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6 card p-5 bg-subtle">
          <div className="flex items-center gap-2 font-semibold text-ink">
            <FileText className="w-5 h-5 text-brand-600" /> {t('যাচাইকৃত জ্ঞানভাণ্ডারের কাঠামো', 'Verified knowledge-base schema')}
          </div>
          <code className="block mt-2 text-xs sm:text-sm text-ink-2 font-mono leading-relaxed break-words">
            crop × growth stage × problem × threshold × non-chemical option × registered product × dose (per litre / per শতক) × re-entry interval × pre-harvest interval × source + reviewer + date
          </code>
        </div>
      </section>

      {/* Architecture */}
      <section>
        <h2 className="text-2xl font-bold text-ink">{t('স্তরভিত্তিক স্থাপত্য', 'Layered architecture')}</h2>
        <p className="text-ink-2 mt-1">{t('কৃষকের অভিজ্ঞতা না বদলে যেকোনো স্তর বদলানো যায়।', 'Any layer can be swapped without changing the farmer experience.')}</p>
        <div className="mt-6 space-y-2.5">
          {layers.map(([name, items, cls]) => (
            <div key={name} className={`rounded-2xl border p-3 flex flex-col md:flex-row md:items-center gap-3 ${cls}`}>
              <span className="text-xs font-bold uppercase tracking-wider text-ink-2 md:w-32 shrink-0">{name}</span>
              <div className="flex flex-wrap gap-2 flex-1">
                {items.map((it) => (
                  <span key={it} className="rounded-xl bg-surface border border-line px-3 py-1.5 text-xs sm:text-sm text-ink">
                    {it}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Decision engines */}
      <section>
        <h2 className="text-2xl font-bold text-ink flex items-center gap-2">
          <Cpu className="w-6 h-6 text-brand-600" /> {t('সিদ্ধান্ত ইঞ্জিন', 'Decision engines')}
        </h2>
        <p className="text-ink-2 mt-1">{t('প্রথমে স্বচ্ছ নিয়ম যা কৃষিবিদ পর্যালোচনা করতে পারেন, তারপর তথ্য জমলে শেখা মডেল।', 'Start with transparent rules that agronomists can review, then add learning as data accumulates.')}</p>
        <div className="mt-6 grid lg:grid-cols-3 gap-5">
          <div className="card p-5">
            <h3 className="font-bold text-ink">{t('সেচ উপদেষ্টা (FAO-56)', 'Irrigation advisor (FAO-56)')}</h3>
            <pre className="mt-3 rounded-xl bg-subtle p-3 text-xs font-mono text-ink whitespace-pre-wrap leading-relaxed">{`ETc = Kc × ET₀
Dr,t = Dr,t−1 − (Peff + I) + ETc
Irrigate when Dr ≥ RAW = p × TAW
Skip if forecast Peff (48 h) ≥ deficit`}</pre>
            <p className="text-sm text-ink-2 mt-3">{t('ধানে AWD: পাইপে পানি ~১৫ সেমি নিচে নামলে আবার সেচ, পানির স্তর সেন্সরে যাচাই। কৃষককে বলা হয় কখন, কত মিনিট পাম্প, আর কেন।', 'Rice uses AWD: re-flood when the tube shows ~15 cm below the surface, checked by the water-level sensor. The farmer hears when, roughly how long to run the pump, and why.')}</p>
          </div>
          <div className="card p-5">
            <h3 className="font-bold text-ink">{t('ফসল ও জাত সুপারিশ', 'Crop & variety recommender')}</h3>
            <ol className="mt-3 space-y-2 text-sm text-ink-2 list-decimal pl-5">
              <li>{t('নিয়মভিত্তিক উপযুক্ততা: মাটি, পানি ও মৌসুমের সহনসীমা।', 'Rule-based suitability: crop tolerance for soil, water and season.')}</li>
              <li>{t('ঝুঁকি গুণক: বন্যাপ্রবণ, লবণাক্ত, খরাপ্রবণ।', 'Risk multipliers: flood-prone, saline, drought-prone.')}</li>
              <li>{t('অর্থনীতি: খরচ ও সাধারণ দামের পরিসর।', 'Economics: cost and typical price range.')}</li>
              <li>{t('কারণসহ সেরা তিনটি — যা কৃষক আবার বলতে পারেন।', 'Rank the top three with reasons a farmer can repeat.')}</li>
            </ol>
          </div>
          <div className="card p-5">
            <h3 className="font-bold text-ink">{t('সতর্কতা ইঞ্জিন', 'Alert engine')}</h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-2">
              {[
                [t('গ্রহণ', 'Ingest'), t('FFWC, BMD, স্যাটেলাইট, বৃষ্টি ও নোডের ডাটা', 'FFWC, BMD, satellite, rainfall and node readings')],
                [t('সিদ্ধান্ত', 'Decide'), t('ইউনিয়নপ্রতি নজরদারি / সতর্কতা / বিপদ; নিজস্ব "অফিসিয়াল" সংকেত কখনো নয়', 'Watch / Warning / Danger per union; never our own "official" signal')],
                [t('ব্যক্তিগত', 'Personalise'), t('প্লট ও ফসলের পর্যায় অনুযায়ী বাংলায় কাজের নির্দেশ', 'Bangla action line matched to plot and crop stage')],
                [t('পৌঁছানো', 'Deliver'), t('এসএমএস; বিপদে স্বয়ংক্রিয় ভয়েস কল; "১ = পেয়েছি, ২ = সাহায্য চাই"', 'SMS; automatic voice call at Danger; "1 = received, 2 = need help"')],
                [t('আস্থা রক্ষা', 'Protect trust'), t('দৈনিক সীমা, উৎস উল্লেখ, ভুল সতর্কতার মাসিক পর্যালোচনা', 'Daily cap, name the source, monthly false-alarm review')],
              ].map(([k, v]) => (
                <li key={k}><strong className="text-ink">{k}:</strong> {v}</li>
              ))}
            </ul>
          </div>
        </div>
        <Link to="/hardware" className="btn-outline mt-5">{t('ইঞ্জিন নিজে চালিয়ে দেখুন', 'Run the engine yourself')} <ArrowRight className="w-4 h-4" /></Link>
      </section>

      <section className="rounded-3xl bg-gradient-to-r from-brand-700 to-brand-600 text-white p-6 sm:p-10 flex flex-col md:flex-row md:items-center gap-6 justify-between">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold">{t('নিজে চেষ্টা করে দেখুন', 'Try it yourself')}</h2>
          <p className="text-brand-50/90 mt-1">{t('ড্যাশবোর্ডে এআই সহকারীকে বাংলায় প্রশ্ন করুন — ভয়েস বা লেখা।', 'Ask the AI assistant a question in Bangla on the dashboard — by voice or text.')}</p>
        </div>
        <Link to="/app/assistant" className="btn bg-white text-brand-800 hover:bg-brand-50 !min-h-[48px] !px-6">
          {t('এআই সহকারী খুলুন', 'Open AI Assistant')} <ArrowRight className="w-4 h-4" />
        </Link>
      </section>
    </div>
  )
}
