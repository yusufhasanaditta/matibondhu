import { useEffect, useState } from 'react'
import { AlertCircle, Camera, CheckCircle2, Cpu, Megaphone, Mic, Radio, Target, UserRound, XCircle } from 'lucide-react'
import { useLang } from '../../context/AppContext'
import { useContent } from '../../context/StoreContext'
import { IMG } from '../../data/mock'
import { IconBadge } from '../../components/ui'

export default function About() {
  const { t, n } = useLang()
  const content = useContent()
  const [credits, setCredits] = useState([])
  useEffect(() => {
    fetch('/images/CREDITS.json')
      .then((r) => r.json())
      .then(setCredits)
      .catch(() => setCredits([]))
  }, [])

  const gaps = [
    ['Krishi Call Center 16123 (DAE / AIS)', t('কৃষি কর্মকর্তাদের দ্বারা বিনামূল্যের হেল্পলাইন; জুলাই ২০২৫–জুন ২০২৬-এ ৯২,০৯৪ কল।', 'Free helpline answered by agriculture officers; 92,094 calls in July 2025–June 2026.'), t('মানুষের সক্ষমতা সীমিত; কৃষকের নিজের মাঠের তথ্যের সাথে যুক্ত নয়; আগাম সতর্কতা নেই।', "Human capacity is finite; advice isn't linked to the caller's field data; no proactive warnings.")],
    [t('অপারেটর কৃষি-তথ্য সেবা', 'Operator farm-info services'), t('জিপি ২৭৬৭৬, রবির এমফার্মার, বাংলালিংকের কৃষি জিজ্ঞাসা (২০১৬)।', "GP 27676, Robi's mFarmer, Banglalink's Krishi Jiggyasha (2016)."), t('বেশিরভাগ সাধারণ ও একমুখী।', 'Largely generic and one-way.')],
    ['SRDI "Mrittika", DAM "Krishi Bazar", "Sadai"', t('মাটি-ভিত্তিক সার পরামর্শ ও বাজারদর।', 'Soil-based fertiliser advice and market prices.'), t('আলাদা স্মার্টফোন অ্যাপ; ভয়েস নেই; মাঠ-পর্যায়ের সেন্সিং নেই।', 'Separate smartphone apps; no voice; no field-level sensing.')],
    ['FFWC (BWDB)', t('অফিসিয়াল বন্যা পূর্বাভাস; ২৪–৪৮ ঘণ্টার API।', 'Official flood forecasts; 24–48 hour API.'), t('ডাটা আছে; ব্যক্তিগত, বাংলা, ফসল-নির্দিষ্ট কাজের বার্তা নেই।', 'The data exists; a personal, Bangla, crop-specific action message is the missing last mile.')],
  ]

  const TEAM_ICONS = [Megaphone, Mic, Cpu, UserRound]
  const team = content.team.map((m, i) => [TEAM_ICONS[i % TEAM_ICONS.length], t(m.role), t(m.body), m.name])

  return (
    <div>
      <section className="relative overflow-hidden">
        <img src={IMG.village} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-950/95 via-brand-900/80 to-brand-900/30" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-white max-w-3xl">
          <p className="text-sm font-bold tracking-widest text-leaf uppercase">{t('আমাদের সম্পর্কে', 'About MatiBondhu')}</p>
          <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold text-balance">{t('প্রমাণসহ সমস্যা, অতিরঞ্জন ছাড়া', 'The problem, with evidence — without exaggeration')}</h1>
          <p className="mt-4 text-lg text-brand-50/90">
            {t('মাটিবন্ধু ("মাটির বন্ধু") গ্রামীণফোন ফিউচারমেকার্স ২০২৬-এর জন্য প্রস্তাবিত একটি এআই সেবা, যা জিপি তার নেটওয়ার্কে একটি জনকল্যাণমূলক সেবা হিসেবে চালাতে পারে।', 'MatiBondhu ("friend of the soil") is proposed for Grameenphone FutureMakers 2026 as a new public-good service GP can run on its network.')}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 space-y-16">
        <section className="grid md:grid-cols-3 gap-5">
          {[
            [t('পরামর্শ স্কেল হয় না', 'Advice does not scale'), t('কৃষি কল সেন্টার মানুষ দ্বারা পরিচালিত — বছরে ৯২,০৯৪ কল, দিনে প্রায় ২৫০টি, লাখো কৃষকের জন্য।', 'The Krishi Call Centre is staffed by humans — 92,094 calls a year, about 250 a day, for millions of farmers.')],
            [t('সতর্কতা শেষ মাইলে থামে', 'Warnings stop before the last mile'), t('FFWC API প্রকাশ করে, কিন্তু ২০২৬ সালের এক গবেষণা বলছে হাওর-নির্দিষ্ট পূর্বাভাস সরাসরি কৃষকের কাছে পৌঁছায় না।', 'FFWC publishes an API, but a 2026 preprint notes no haor-specific forecast reaches farming communities directly.')],
            [t('কৃষির স্বাস্থ্য-মূল্য', 'Farming carries a health cost'), t('জাতীয় ক্যান্সার হাসপাতালে ২০১৪–২০২০ প্রতি বছর পুরুষ রোগীর প্রায় অর্ধেক কৃষিজীবী হিসেবে নথিভুক্ত। দীর্ঘমেয়াদি কীটনাশক সংস্পর্শ একটি সম্ভাব্য কারণ।', 'At NICRH, the share of male patients recorded as agricultural workers stayed near or above half every year 2014–2020. Long-term pesticide exposure is one plausible contributor.')],
          ].map(([title, body], i) => (
            <div key={title} className="card p-6">
              <span className="font-display text-4xl font-extrabold text-brand-200 dark:text-brand-800 num">{n(`0${i + 1}`)}</span>
              <h2 className="mt-1 text-xl font-bold text-ink">{title}</h2>
              <p className="mt-2 text-sm text-ink-2 leading-relaxed">{body}</p>
            </div>
          ))}
        </section>

        <section>
          <h2 className="text-2xl sm:text-3xl font-bold text-ink">{t('যা আছে, আর যে ফাঁক মাটিবন্ধু পূরণ করে', 'What already exists — and the gap we fill')}</h2>
          <div className="mt-6 card overflow-x-auto">
            <table className="w-full text-sm min-w-[720px]">
              <thead>
                <tr className="bg-brand-800 text-white text-left">
                  <th className="px-4 py-3 font-semibold">{t('বিদ্যমান সেবা', 'Existing service')}</th>
                  <th className="px-4 py-3 font-semibold">{t('কী করে', 'What it does')}</th>
                  <th className="px-4 py-3 font-semibold">{t('যে ফাঁক পূরণ করি', 'Gap MatiBondhu fills')}</th>
                </tr>
              </thead>
              <tbody>
                {gaps.map(([a, b, c]) => (
                  <tr key={a} className="border-t border-line odd:bg-subtle/60">
                    <td className="px-4 py-3 font-semibold text-brand-700 dark:text-brand-300">{a}</td>
                    <td className="px-4 py-3 text-ink-2">{b}</td>
                    <td className="px-4 py-3 text-ink">{c}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 rounded-2xl border-l-4 border-amber-500 bg-amber-50 dark:bg-amber-500/10 p-4 text-sm">
            <b className="text-ink">{t('আমাদের অবস্থান:', 'Our position:')}</b>{' '}
            <span className="text-ink-2">{t('"বিদ্যমান সেবাগুলো মানুষ-নির্ভর, সাধারণ ও প্রতিক্রিয়াশীল। মাটিবন্ধু এআই-চালিত, প্লট-নির্দিষ্ট ও আগাম সতর্ককারী।"', '"Existing services are human-limited, generic and reactive. MatiBondhu is AI-scaled, personal to the plot, and proactive."')}</span>
          </div>
        </section>

        <section className="grid lg:grid-cols-2 gap-5">
          <div className="card p-6">
            <h3 className="flex items-center gap-2 font-bold text-ink text-lg">
              <CheckCircle2 className="w-5 h-5 text-brand-600" /> {t('উৎস যা সমর্থন করে', 'Supported by sources')}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-2 list-disc pl-5">
              <li>{t('NICRH-এ পুরুষ রোগীর প্রায় অর্ধেক কৃষিজীবী (২০১৪–২০২০); সব রোগীর ৩১.২%।', 'NICRH: about half of male patients recorded as agricultural (2014–2020); 31.2% across all patients.')}</li>
              <li>{t('প্রায় ২৭% কৃষক প্রতি বছর কীটনাশক-সংক্রান্ত অসুস্থতার কথা জানান।', 'About 27% of farmers reportedly experience pesticide-related illness each year.')}</li>
              <li>{t('এক জরিপে মাত্র ১৪% ও ৫% কৃষক পূর্ণ সুরক্ষা সরঞ্জাম ব্যবহার করেন।', 'In one survey only 14% and 5% of farmers reported full protective equipment use.')}</li>
            </ul>
          </div>
          <div className="card p-6">
            <h3 className="flex items-center gap-2 font-bold text-ink text-lg">
              <XCircle className="w-5 h-5 text-red-500" /> {t('আমরা যা দাবি করি না', 'What we do not claim')}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-ink-2 list-disc pl-5">
              <li>{t('হাসপাতালের নিবন্ধন জনসংখ্যার রোগের হার নয়।', 'Hospital registrations are not population incidence.')}</li>
              <li>{t('নিবন্ধন থেকে কীটনাশকই ক্যান্সারের কারণ প্রমাণ করা যায় না।', 'A registry cannot prove pesticides caused cancer in these farmers.')}</li>
              <li>{t('মাটিবন্ধু ক্যান্সার প্রতিরোধ বা নিরাময় করে না — এটি অপ্রয়োজনীয় কীটনাশক সংস্পর্শ কমায়।', 'MatiBondhu does not prevent or cure cancer — it reduces avoidable pesticide exposure.')}</li>
            </ul>
          </div>
        </section>

        <section>
          <h2 className="text-2xl sm:text-3xl font-bold text-ink flex items-center gap-2">
            <Target className="w-7 h-7 text-brand-600" /> {t('পাইলট লক্ষ্য (যাচাই সাপেক্ষ)', 'Pilot targets (to be validated)')}
          </h2>
          <dl className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              [n('20–30'), t('পাইলট কৃষক, ১–২ ইউনিয়ন', 'pilot farmers, 1–2 unions')],
              [n('3'), t('যাচাইকৃত পরামর্শসহ ফসল', 'crops with verified advice')],
              [`< ${n(5)} ${t('মিনিট', 'min')}`, t('বিপদ সতর্কতা পৌঁছানো', 'Danger alert delivery')],
              [`≥ ${n(90)}%`, t('বিশেষজ্ঞ-যাচাইকৃত সঠিক পরামর্শ', 'expert-graded correct advice')],
              [n('0'), t('পরীক্ষায় অনিরাপদ কীটনাশক উত্তর', 'unsafe pesticide answers in tests')],
            ].map(([v, l]) => (
              <div key={l} className="card p-5 text-center">
                <dt className="text-3xl font-extrabold text-brand-700 dark:text-brand-300 num">{v}</dt>
                <dd className="text-xs text-ink-2 mt-1">{l}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <h2 className="text-2xl sm:text-3xl font-bold text-ink">{t('দল', 'Team')}</h2>
          <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {team.map(([Icon, role, body, who], i) => (
              <div key={i} className="card p-5">
                <IconBadge icon={Icon} tone="green" variant="soft" size="lg" />
                <h3 className="mt-3 font-bold text-ink">{role}</h3>
                <p className="text-sm text-ink-2 mt-1">{body}</p>
                <p className="text-xs text-brand-700 dark:text-brand-300 font-semibold mt-3">{who}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="card p-6 sm:p-8 flex flex-col md:flex-row gap-6 items-start">
          <IconBadge icon={Radio} tone="green" size="xl" />
          <div>
            <h2 className="text-2xl font-bold text-ink">{t('কেন জিপি স্বাভাবিক অংশীদার', 'Why GP is the natural partner')}</h2>
            <p className="mt-2 text-ink-2 leading-relaxed">
              {t('মাটিবন্ধু চলে একটি টেলিকম অপারেটরের নিজস্ব সম্পদে: দেশজুড়ে ভয়েস ও এসএমএস, টোল-ফ্রি ও শর্ট কোড, IVR, বিলিং এবং (নিয়ন্ত্রক অনুমোদন সাপেক্ষে) জরুরি সম্প্রচার। মূল সেবা কৃষকের জন্য বিনামূল্যে — অপারেটর/সিএসআর স্পনসরড।', 'MatiBondhu runs on what a telecom operator owns: nationwide voice and SMS reach, toll-free and short codes, IVR, billing and (subject to regulator arrangements) emergency broadcast. The core service is free to the farmer — operator/CSR sponsored.')}
            </p>
            <p className="mt-3 flex items-start gap-2 text-sm text-ink-3">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              {t('পরিসংখ্যানের উৎস: প্রকল্প প্রস্তাবনা (খসড়া v১, ২১ সেপ্টেম্বর ২০২৬), Netra News, C&EN, BSS News, FFWC ও অন্যান্য।', 'Figures from the project proposal (draft v1, 21 Sep 2026) citing Netra News, C&EN, BSS News, FFWC and others.')}
            </p>
          </div>
        </section>
        {credits.length > 0 && (
          <section id="credits">
            <h2 className="text-lg font-bold text-ink flex items-center gap-2">
              <Camera className="w-5 h-5 text-brand-600" /> {t('ছবির কৃতজ্ঞতা', 'Photo credits')}
            </h2>
            <ul className="mt-3 grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1 text-xs text-ink-3">
              {credits.map((c) => (
                <li key={c.file}>
                  <a href={c.source} target="_blank" rel="noreferrer" className="hover:text-brand-600 underline-offset-2 hover:underline">
                    {c.title.replace(/.jpg$/i, '')}
                  </a>{' '}
                  — {c.author} · {c.license} · Wikimedia Commons
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  )
}
