import { Link } from 'react-router-dom'
import { BookOpen, Building2, CheckCircle2, Coins, Flag, Landmark, Phone, PhoneCall, Sprout, Target, TriangleAlert, Users } from 'lucide-react'
import { useLang } from '../../context/AppContext'
import { IconBadge } from '../../components/ui'

const SEV = {
  Critical: 'bg-red-50 text-red-700 dark:bg-red-500/15 dark:text-red-300',
  High: 'bg-orange-50 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300',
  Medium: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
}

export default function Roadmap() {
  const { t, n } = useLang()

  const phases = [
    [t('০. এখন → ৩০ সেপ্টেম্বর', '0. Now → 30 Sep'), t('নিবন্ধন (সর্বোচ্চ ৩ জনের দল)। এক পাতার ধারণা, তিন ডেমো মুহূর্তের স্টোরিবোর্ড, পাইলট ফসল ও উপজেলা বাছাই।', 'Register (team of up to 3). One-page concept, storyboard of the three demo moments, choice of pilot crops and upazila.'), t('নিবন্ধিত; ধারণা চূড়ান্ত।', 'Registered; concept agreed.'), 'done'],
    [t('১. ভয়েস + এসএমএস মূল', '1. Voice + SMS core'), t('বোরো ধান + ২টি সবজির জ্ঞানভাণ্ডার; টেক্সট এজেন্ট, এসএমএস, মিসড-কল কলব্যাক, ASR + TTS; বিশেষজ্ঞ পর্যালোচনা।', 'Knowledge base for boro rice + 2 vegetables; text agent, SMS, missed-call callback, ASR + TTS; expert review of answers.'), t('একজন অপরিচিত ফোন করে সঠিক বাংলা উত্তর পান।', 'A stranger can phone and get a correct Bangla answer.'), 'now'],
    [t('২. সতর্কতা + স্প্রে-সেফ', '2. Alerts + Spray-Safe'), t('FFWC/BMD ডাটা, ইউনিয়ন-পর্যায়ের ব্যক্তিগত সতর্কতা, এসএমএস + ভয়েস, স্প্রে-সেফ।', 'FFWC/BMD ingest, union-level personalised alerts, SMS + voice escalation, Spray-Safe flows.'), t('পরীক্ষামূলক সতর্কতা মিনিটে দলের ফোনে পৌঁছায়।', 'Test alert reaches team phones in minutes.'), 'next'],
    [t('৩. সেন্স', '3. Sense'), t('লাইট নোড, সেচ উপদেষ্টা, ছবি দিয়ে রোগ নির্ণয়ের প্রোটোটাইপ।', 'Lite node, irrigation advisor, photo diagnosis prototype.'), t('নোডের ডাটা লাইভ কলে এআই-এর পরামর্শ বদলায়।', "Node data changes the AI's advice on a live call."), 'next'],
    [t('৪. পাইলট + পরিমার্জন', '4. Pilot + polish'), t('১–২ ইউনিয়নে ২০–৩০ কৃষক, ফলাফল মাপা, ডেমো ও পিচ ফিল্ম চূড়ান্ত।', '20–30 farmers in one or two unions, measure results, finalise demo and pitch film.'), t('সংখ্যা, উদ্ধৃতি ও ৯০ সেকেন্ডের ফিল্ম।', 'Numbers, quotes and a 90-second film.'), 'later'],
  ]
  const phaseCls = { done: 'bg-brand-600 text-white', now: 'bg-amber-500 text-white', next: 'bg-sky-500 text-white', later: 'bg-slate-400 text-white' }
  const phaseLabel = { done: t('সম্পন্ন', 'Done'), now: t('চলমান', 'In progress'), next: t('পরবর্তী', 'Next'), later: t('পরে', 'Later') }

  const moments = [
    [PhoneCall, t('১. কল', '1. The call'), t('একজন বিচারক স্পিকারে ফোন করে বাংলায় প্রশ্ন করেন। এআই ফলো-আপ প্রশ্ন করে, উত্তর দেয়, এসএমএসে বিস্তারিত আসে।', 'A judge phones on speaker and asks a farm question in Bangla. The AI asks a follow-up, answers, and an SMS with the details arrives.'), '/app/assistant'],
    [TriangleAlert, t('২. সতর্কতা', '2. The warning'), t('রিপ্লে করা অফিসিয়াল ডাটা থেকে বন্যা সতর্কতা কয়েক সেকেন্ডে স্বেচ্ছাসেবকদের ফোনে, ফসল-পর্যায়ের নির্দেশসহ।', "A flood alert (from replayed official data) lands on volunteers' phones in seconds, with a crop-stage action line."), '/app/alerts'],
    [Sprout, t('৩. মাটি', '3. The soil'), t('নোডসহ এক ট্রে মাটি: পানি ঢাললে আর্দ্রতা লাফ দেয়; শুকাতে দিলে এআই সেচের নির্দেশ দিয়ে কল করে।', 'A tray of soil with the node: pour water and moisture jumps; let it dry and the AI calls with an irrigation instruction.'), '/hardware'],
  ]

  const payers = [
    [Phone, t('অপারেটর / সিএসআর', 'Operator / CSR'), t('স্পনসরড টোল-ফ্রি মূল সেবা: ভয়েস, এসএমএস ও সতর্কতা কৃষকের জন্য বিনামূল্যে।', 'Sponsored toll-free core service: voice, SMS and alerts free to the farmer.')],
    [Landmark, t('সরকার ও উন্নয়ন অংশীদার', 'Government & development partners'), t('কভারেজ, ড্যাশবোর্ড ও প্রাদুর্ভাব/বন্যা পৌঁছানোর জন্য লাইসেন্স বা কর্মসূচি অর্থায়ন (DAE, a2i, এনজিও)।', 'Licence or programme funding for coverage, dashboards and outbreak/flood reach (DAE, a2i, NGOs, research programmes).')],
    [Users, t('সম্প্রদায় ও সমবায়', 'Community & cooperatives'), t('ইউনিয়ন ডিজিটাল সেন্টারের মাধ্যমে সেন্সর নোডের ছোট সেবা ফি।', 'Small service fee for the sensor node through a Union Digital Centre.')],
    [Building2, t('পরে: ব্যাংক ও বীমা', 'Later: banks & insurers'), t('যাচাইকৃত প্লট ডাটা ব্যবহার; AWD পানি সাশ্রয় মাপে এমন জলবায়ু কর্মসূচি। শুধু রোডম্যাপ।', 'Banks and insurers using verified plot data; climate programmes that measure AWD water savings. Roadmap only.')],
  ]

  const risks = [
    [t('বাংলা ASR ভুল (আঞ্চলিক ভাষা, শব্দ)', 'Bangla ASR errors (dialect, noise)'), 'High', t('কৃষকের কণ্ঠে ফাইন-টিউন; নিশ্চিতকরণ; কিপ্যাড ও এসএমএস বিকল্প; আগে পাইলটের উপভাষায় পরীক্ষা।', 'Farmer-speech fine-tuning; confirm-back loops; keypad and SMS fallback; test in the pilot dialect first.')],
    [t('ভুল বা অনিরাপদ পরামর্শ', 'Wrong or unsafe advice'), 'Critical', t('মাত্রার জন্য যাচাইকৃত টেবিল; বিশেষজ্ঞ পর্যালোচনা; আস্থার সীমা; মানুষের কাছে হস্তান্তর; রেড-টিম পরীক্ষা।', 'Verified tables for doses; expert review; confidence thresholds; human hand-off; red-team tests.')],
    [t('পরিধি অনেক বড়', 'Scope too big'), 'High', t('হার্ডওয়্যার-মুক্ত MVP; পাঁচটি মূল ধারণা; দুটি ফসল।', 'Zero-hardware MVP; five headline ideas only; two crops.')],
    [t('হার্ডওয়্যার বিকল বা ড্রিফট', 'Hardware failure or drift'), 'Medium', t('একটি সিল করা, ক্যালিব্রেটেড নোড; রেকর্ড করা বিকল্প; সেন্সর ঐচ্ছিক।', 'One sealed, calibrated node; recorded fallback; sensors optional to the product.')],
    [t('ভুল বা হারানো সতর্কতা', 'False or missed alerts'), 'Critical', t('শুধু অফিসিয়াল উৎস রিলে; লগ ও পর্যালোচনা; সংখ্যা সীমিত; উৎস উল্লেখ।', 'Relay official sources only; log and review; cap frequency; name the source.')],
    [t('টেলিফোনি ও এসএমএস প্রবেশাধিকার', 'Telephony and SMS access'), 'Medium', t('SIP/GSM গেটওয়েতে প্রোটোটাইপ; জিপির মাধ্যমে প্রোডাকশন; BTRC নিয়ম মানা।', 'Prototype on SIP/GSM gateway; production through GP; comply with operator and BTRC requirements.')],
    [t('কৃষকের আস্থা ও গ্রহণ', 'Farmer trust and adoption'), 'Medium', t('UDC এজেন্ট, পরিবার-বান্ধব কণ্ঠ, বিনামূল্যে কল, স্থানীয় জ্ঞানের প্রতি সম্মান।', 'Union Digital Centre agents, family-safe voice, free calls, respect for local knowledge.')],
    [t('গোপনীয়তা ও তথ্যের অপব্যবহার', 'Privacy and data misuse'), 'Medium', t('সম্মতি, ন্যূনতম তথ্য, এনক্রিপশন, তথ্য বিক্রি নয়, প্রকাশিত নিয়ম।', 'Consent, minimisation, encryption, no data sales, published rules.')],
  ]

  const judging = [
    [t('মৌলিকতা', 'Originality'), t('মিসড-কল ভয়েস এআই + ফসল-পর্যায়ের সতর্কতা + স্প্রে-সেফ + যৌথ গ্রাম সেন্সর, বাংলায়; প্রশ্ন করে নির্ণয় করা কৌতূহলী এআই।', 'Missed-call voice AI + crop-stage alerts + Spray-Safe + shared village sensor, in Bangla; a curious AI that diagnoses through questions.')],
    [t('বাস্তবায়নযোগ্যতা', 'Feasibility'), t('হার্ডওয়্যার-মুক্ত MVP; ধাপে ধাপে পরিকল্পনা; যাচাইকৃত জ্ঞানভাণ্ডার; টেলিকম-নেটিভ; তিন মুহূর্তের কার্যকর ডেমো।', 'Zero-hardware MVP; phased plan; verified knowledge base; telecom-native delivery; a working three-moment demo.')],
    [t('সামাজিক প্রভাব', 'Social impact'), t('অ্যাপ পড়তে না পারা কৃষকের কাছে পৌঁছায়; আগাম সতর্কতা; কম কীটনাশক সংস্পর্শ; পানি ও খরচ সাশ্রয় — পাইলটে মাপা।', 'Reaches farmers who cannot read apps; earlier warnings; lower pesticide exposure; water and cost savings; measured in a pilot.')],
    [t('অর্থবহ এআই', 'Meaningful AI'), t('বক্তৃতা, সংলাপ, দৃষ্টি, রিট্রিভাল ও ঝুঁকি মডেল — প্রত্যেকে একটি সিদ্ধান্ত বহন করে; এআই-ই পণ্য।', 'Speech, dialogue, vision, retrieval and risk models each carry a decision; the AI is the product, not a decoration.')],
  ]

  const sources = [
    ['Grameenphone press release, "FutureMakers Grand Finale Ignites AI Innovation Among Students," 5 Nov 2025.', 'https://www.grameenphone.com'],
    ['The Daily Star, "Bangla sign language translator wins at FutureMakers," 6 Nov 2025.', 'https://www.thedailystar.net'],
    ['The Daily Star, "Grameenphone launches second FutureMakers competition," 3 Sep 2026.', 'https://www.thedailystar.net/news/technology/news/grameenphone-launches-second-futuremakers-competition-4263831'],
    ['Netra News, "At Bangladesh\'s top cancer hospital, the farmers keep coming," Aug 2026 (citing Shahjalal et al., JCO Global Oncology 2026).', 'https://netra.news/2026/bangladesh-farmers-cancer-pesticide/'],
    ['C&EN, "While Bangladesh struggles to regulate pesticides, its farmers suffer," Jul 2026.', 'https://cen.acs.org'],
    ['Scientific Reports (2026), pesticide use patterns in Tangail and Sirajganj.', 'https://www.nature.com/articles/s41598-026-53466-8'],
    ['ScienceDirect (2018), pesticide exposure and farmers\' perception in Savar and Mehendiganj.', 'https://www.sciencedirect.com/science/article/pii/S1658077X16301485'],
    ['IJRSI (2025), "Public Health Implications of Pesticide Use in Bangladesh: A Comprehensive Review."', 'https://rsisinternational.org'],
    ['BSS News, "Farmers\' trust in \'Agriculture Call Centre\' grows, calls top 92,000 annually," 1 Jul 2026.', 'https://www.bssnews.net/special-stories/401845'],
    ['FFWC API service, Bangladesh Water Development Board.', 'https://ffwc.bwdb.gov.bd'],
    ['HaorFloodAlert preprint, arXiv 2605.20167 (2026).', 'https://arxiv.org/abs/2605.20167'],
    ['Robust Long-Form Bangla Speech Processing, arXiv 2602.21741 (2026); BanglaTalk, arXiv 2510.06188 (2025).', 'https://arxiv.org/abs/2602.21741'],
    ['FAO Irrigation and Drainage Paper 56 (Allen et al., 1998) — background, verify before quoting.', 'https://www.fao.org/4/x0490e/x0490e00.htm'],
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-16">
      <header className="max-w-3xl">
        <p className="text-sm font-bold tracking-widest text-brand-600 uppercase">{t('পরিকল্পনা ও প্রভাব', 'Plan & impact')}</p>
        <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold text-brand-900 dark:text-white text-balance">{t('কীভাবে আমরা এটি বানাব, মাপব ও টিকিয়ে রাখব', 'How we build it, measure it and keep it running')}</h1>
        <p className="mt-3 text-lg text-ink-2">{t('সময় নির্ধারণ করবে জিপি; পরিকল্পনাটি ধাপে ভাগ করা যাতে সংকুচিত করা যায়। সময় কম হলে ধাপ ১ ও ২ এবং বেঞ্চ-নোডই একটি সম্পূর্ণ, সৎ এন্ট্রি।', 'GP sets the timing after registration; the plan is phased so it can be compressed. If time is short, phases 1 and 2 plus a bench-only node already make a complete, honest entry.')}</p>
      </header>

      <section>
        <h2 className="text-2xl sm:text-3xl font-bold text-ink flex items-center gap-2"><Flag className="w-7 h-7 text-brand-600" /> {t('ধাপে ধাপে পরিকল্পনা', 'Phased plan')}</h2>
        <ol className="mt-6 relative border-l-2 border-brand-200 dark:border-brand-800 ml-3 space-y-6">
          {phases.map(([title, body, done, st]) => (
            <li key={title} className="ml-6">
              <span className={`absolute -left-[11px] w-5 h-5 rounded-full ring-4 ring-page ${phaseCls[st]}`} />
              <div className="card p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-ink text-lg">{title}</h3>
                  <span className={`chip ${phaseCls[st]}`}>{phaseLabel[st]}</span>
                </div>
                <p className="text-sm text-ink-2 mt-1.5">{body}</p>
                <p className="text-sm mt-2 flex gap-2 text-ink"><CheckCircle2 className="w-4 h-4 mt-0.5 text-brand-600 shrink-0" /> <span><strong>{t('সম্পন্ন মানে:', 'Done means:')}</strong> {done}</span></p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h2 className="text-2xl sm:text-3xl font-bold text-ink">{t('ফাইনাল ডেমো: তিনটি লাইভ মুহূর্ত', 'The finale demo: three live moments')}</h2>
        <p className="text-ink-2 mt-1">{t('প্রতিটি মুহূর্ত এই ওয়েবসাইটেই চেষ্টা করা যায়।', 'You can try each moment on this website.')}</p>
        <div className="mt-6 grid md:grid-cols-3 gap-5">
          {moments.map(([Icon, title, body, to]) => (
            <Link key={title} to={to} className="card p-6 hover:-translate-y-1 hover:shadow-lift transition-all duration-200">
              <IconBadge icon={Icon} tone="green" size="lg" />
              <h3 className="mt-4 font-bold text-ink text-lg">{title}</h3>
              <p className="text-sm text-ink-2 mt-1">{body}</p>
              <span className="link-arrow mt-3">{t('এখন চেষ্টা করুন', 'Try it now')} →</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl sm:text-3xl font-bold text-ink flex items-center gap-2"><Coins className="w-7 h-7 text-brand-600" /> {t('কে খরচ দেয়', 'Who pays')}</h2>
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {payers.map(([Icon, title, body]) => (
            <div key={title} className="card p-5">
              <IconBadge icon={Icon} tone="green" variant="soft" size="md" />
              <h3 className="mt-3 font-bold text-ink">{title}</h3>
              <p className="text-sm text-ink-2 mt-1">{body}</p>
            </div>
          ))}
        </div>
        <p className="text-sm text-ink-3 mt-4">{t('পাইলটে প্রতি এআই কলের আসল খরচ (বক্তৃতা, মডেল, টেলিফোনি) মাপব, যাতে পিচে অনুমান নয়, মাপা খরচ বলা যায়।', 'We will measure the real cost per AI call (speech, model, telephony) in the pilot, so the pitch cites measured cost, not a guess.')}</p>
      </section>

      <section>
        <h2 className="text-2xl sm:text-3xl font-bold text-ink flex items-center gap-2"><TriangleAlert className="w-7 h-7 text-brand-600" /> {t('ঝুঁকি ও প্রতিকার', 'Risks and mitigations')}</h2>
        <div className="mt-6 card overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead className="bg-subtle text-left text-ink-2">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">{t('ঝুঁকি', 'Risk')}</th>
                <th scope="col" className="px-4 py-3 font-semibold">{t('প্রভাব', 'Impact')}</th>
                <th scope="col" className="px-4 py-3 font-semibold">{t('প্রতিকার', 'Mitigation')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {risks.map(([r, sev, m]) => (
                <tr key={r}>
                  <th scope="row" className="px-4 py-3 font-semibold text-ink text-left">{r}</th>
                  <td className="px-4 py-3"><span className={`chip ${SEV[sev]}`}>{sev}</span></td>
                  <td className="px-4 py-3 text-ink-2">{m}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="text-2xl sm:text-3xl font-bold text-ink flex items-center gap-2"><Target className="w-7 h-7 text-brand-600" /> {t('প্রভাব ও বিচারের মানদণ্ড', 'Impact and judging alignment')}</h2>
        <dl className="mt-6 grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            [n('20–30'), t('পাইলট কৃষক, ১–২ ইউনিয়ন', 'pilot farmers, 1–2 unions')],
            [n('3'), t('যাচাইকৃত পরামর্শসহ ফসল', 'crops with verified advice')],
            [`< ${n(5)} ${t('মিনিট', 'min')}`, t('বিপদ সতর্কতা পৌঁছানো', 'Danger alert delivery')],
            [`${n(90)}%`, t('বিশেষজ্ঞ-যাচাইকৃত সঠিক পরামর্শ', 'expert-graded correct advice')],
            [n('0'), t('পরীক্ষায় অনিরাপদ কীটনাশক উত্তর', 'unsafe pesticide answers in tests')],
          ].map(([v, l]) => (
            <div key={l} className="card p-5 text-center">
              <dt className="text-3xl font-extrabold text-brand-700 dark:text-brand-300 num">{v}</dt>
              <dd className="text-xs text-ink-2 mt-1">{l}</dd>
            </div>
          ))}
        </dl>
        <p className="text-sm text-ink-2 mt-4">{t('আরও মাপব: নোড-পরামর্শিত প্লটে পানি বা পাম্প-ঘণ্টা; সুরক্ষা সরঞ্জাম ব্যবহারের আগে-পরে; সতর্কতার পর নেওয়া পদক্ষেপ; প্রতি কৃষকের খরচ; সন্তুষ্টি। SDG ২, ৩, ৬, ১৩।', 'Also measured: water or pump-hours on node-advised plots versus similar plots; protective-gear use before and after; alert-driven actions; cost per farmer served; satisfaction. Aligned with SDGs 2, 3, 6 and 13.')}</p>
        <div className="mt-6 grid md:grid-cols-2 gap-4">
          {judging.map(([c, a]) => (
            <div key={c} className="card p-5">
              <h3 className="font-bold text-brand-700 dark:text-brand-300">{c}</h3>
              <p className="text-sm text-ink-2 mt-1">{a}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-ink flex items-center gap-2"><BookOpen className="w-6 h-6 text-brand-600" /> {t('উৎস', 'Sources')}</h2>
        <p className="text-sm text-ink-3 mt-1">{t('২১ সেপ্টেম্বর ২০২৬-এ দেখা। অনুমান ও আন্দাজ লেখায় চিহ্নিত।', 'Accessed 21 September 2026. Assumptions and estimates are marked as such in the text.')}</p>
        <ol className="mt-4 space-y-2 text-sm list-decimal pl-5 text-ink-2">
          {sources.map(([s, href]) => (
            <li key={s}>
              <a href={href} target="_blank" rel="noreferrer" className="hover:text-brand-600 hover:underline underline-offset-2">{s}</a>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
