import { useEffect, useRef, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import {
  ArrowRight, Bug, CheckCheck, CheckSquare, ChevronRight, CloudRain, Heart, Leaf, MessageCircle, MessageSquareText, Mic, MicOff, Paperclip, Phone, PhoneMissed, SendHorizontal, ShieldCheck, Sprout, UserRound, Volume2, Headset, Square,
} from 'lucide-react'
import { useLang, useToast } from '../../context/AppContext'
import { useData } from '../../context/DataContext'
import { useSensors } from '../../hooks/useSensors'
import { useSpeak, useVoiceInput } from '../../hooks/useSpeech'
import { greeting, respond } from '../../services/ai'
import { smsSegments } from '../../services/api'
import { IMG, quickQuestions } from '../../data/mock'
import PageBanner from '../../components/PageBanner'
import MissedCallModal from '../../components/MissedCallModal'
import { Waveform } from '../../components/CallModal'
import { Avatar, Card, IconBadge, LeafMark } from '../../components/ui'

const QQ_ICON = { leaf: Leaf, sprout: Sprout, flood: CloudRain, bug: Bug, heart: Heart }
const now = () => new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })

function BotAvatar() {
  return (
    <span className="w-9 h-9 rounded-full bg-brand-600 grid place-items-center shrink-0 shadow">
      <LeafMark className="w-6 h-6 [&_path:first-child]:fill-white [&_path:last-child]:fill-brand-200" />
    </span>
  )
}

function BotMessage({ m, onChip, channel }) {
  const { t, n, lang } = useLang()
  const { speak, speaking, stop } = useSpeak()
  const r = m.reply
  const plain = [t(r.text), ...(r.bullets ?? []).map((b) => t(b))].join(' ')

  if (channel === 'sms') {
    const seg = smsSegments(plain)
    return (
      <div className="flex gap-2.5 animate-rise">
        <BotAvatar />
        <div className="max-w-[85%]">
          <div className="rounded-2xl rounded-tl-md bg-slate-100 dark:bg-slate-700/40 px-3.5 py-2.5 text-sm text-ink font-mono leading-relaxed">{plain}</div>
          <div className="text-[11px] text-ink-3 mt-1 num">
            SMS · {n(seg.len)} {t('অক্ষর', 'chars')} · {n(seg.parts)} {t('অংশ', 'parts')} · {m.time}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex gap-2.5 animate-rise">
      <BotAvatar />
      <div className="max-w-[88%] sm:max-w-[80%] min-w-0">
        <div className="rounded-2xl rounded-tl-md bg-surface border border-line px-4 py-3 text-sm text-ink shadow-sm">
          {r.image ? (
            <div className="flex gap-3 items-start">
              <img src={r.image} alt={t(r.text)} className="w-28 h-20 sm:w-36 sm:h-24 rounded-xl object-cover" />
              <div>
                <p className="font-semibold">{t(r.text)}</p>
                {r.bullets?.map((b) => (
                  <p key={b.en} className="text-xs text-ink-2 mt-1">{t(b)}</p>
                ))}
              </div>
            </div>
          ) : (
            <>
              <p className="leading-relaxed whitespace-pre-line">{t(r.text)}</p>
              {r.bullets && (
                <ul className="mt-2 space-y-1.5">
                  {r.bullets.map((b) => (
                    <li key={b.en} className="flex gap-2 items-start">
                      <CheckSquare className="w-4 h-4 text-brand-600 mt-0.5 shrink-0" fill="currentColor" stroke="white" />
                      <span>{t(b)}</span>
                    </li>
                  ))}
                </ul>
              )}
              {r.follow && <p className="mt-3 text-ink-2">{t(r.follow)}</p>}
            </>
          )}
          {r.source && (
            <p className="mt-2 text-[11px] text-ink-3">
              {t('উৎস', 'Source')}: {typeof r.source === 'string' ? r.source : t(r.source)}
            </p>
          )}
          {r.sms && (
            <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand-700 dark:text-brand-300">
              <MessageSquareText className="w-3.5 h-3.5" /> {t('মাত্রা ও সময় এসএমএসে পাঠানো হয়েছে', 'Dose and timing sent by SMS')}
            </p>
          )}
          {r.handoff && (
            <Link to="/app/health?tab=emergency" className="mt-3 flex items-center gap-2 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 px-3 py-2 text-xs font-semibold text-amber-800 dark:text-amber-200">
              <Headset className="w-4 h-4" /> {t('কৃষি কর্মকর্তার সাথে যুক্ত হোন · ১৬১২৩', 'Connect to an agriculture officer · 16123')}
              <ChevronRight className="w-4 h-4 ml-auto" />
            </Link>
          )}
        </div>
        {r.chips && (
          <div className="flex flex-wrap gap-2 mt-2">
            {r.chips.map((c) => (
              <button key={c.en} onClick={() => onChip(t(c))} className="rounded-full border border-brand-600/50 text-brand-700 dark:text-brand-300 bg-surface px-3.5 py-1.5 text-xs font-semibold hover:bg-brand-50 dark:hover:bg-brand-900/40 transition min-h-[34px]">
                {t(c)}
              </button>
            ))}
          </div>
        )}
        <div className="flex items-center gap-2 mt-1 text-[11px] text-ink-3">
          <span className="num">{m.time}</span>
          <button onClick={() => (speaking ? stop() : speak(plain, lang))} className="inline-flex items-center gap-1 hover:text-brand-600" aria-label={t('শুনুন', 'Listen')}>
            {speaking ? <Square className="w-3 h-3" /> : <Volume2 className="w-3.5 h-3.5" />} {speaking ? t('থামান', 'Stop') : t('শুনুন', 'Listen')}
          </button>
        </div>
      </div>
    </div>
  )
}

function UserMessage({ m }) {
  return (
    <div className="flex gap-2.5 justify-end animate-rise">
      <div className="max-w-[80%]">
        {m.image ? (
          <img src={m.image} alt="uploaded" className="w-48 h-36 object-cover rounded-2xl rounded-tr-md border-4 border-brand-600" />
        ) : (
          <div className="rounded-2xl rounded-tr-md bg-brand-600 text-white px-4 py-2.5 text-sm font-medium shadow-sm">{m.text}</div>
        )}
        <div className="flex items-center justify-end gap-1 mt-1 text-[11px] text-ink-3">
          <span className="num">{m.time}</span>
          <CheckCheck className="w-3.5 h-3.5 text-brand-500" />
        </div>
      </div>
      <Avatar size="sm" className="!w-8 !h-8 !text-[10px]" />
    </div>
  )
}

export default function Assistant() {
  const { t, lang } = useLang()
  const toast = useToast()
  const { values } = useSensors()
  const { openCall } = useData()
  const [params, setParams] = useSearchParams()
  const [messages, setMessages] = useState([{ id: 0, from: 'bot', reply: greeting, time: now() }])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [channel, setChannel] = useState('chat')
  const [missed, setMissed] = useState(false)
  const ctxRef = useRef({})
  const listRef = useRef(null)
  const fileRef = useRef(null)
  const idRef = useRef(1)

  const voice = useVoiceInput((text) => send(text))

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, typing])

  const botReply = (reply, delay = 900) => {
    setTyping(true)
    setTimeout(() => {
      setTyping(false)
      setMessages((ms) => [...ms, { id: idRef.current++, from: 'bot', reply, time: now() }])
    }, delay)
  }

  function send(text) {
    const q = (text ?? input).trim()
    if (!q) return
    setInput('')
    setMessages((ms) => [...ms, { id: idRef.current++, from: 'user', text: q, time: now() }])
    const { reply, ctx } = respond(q, ctxRef.current, values)
    ctxRef.current = ctx
    botReply(reply)
  }

  // Deep link: /app/assistant?q=...
  useEffect(() => {
    const q = params.get('q')
    if (q) {
      send(q)
      setParams({}, { replace: true })
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const onPhoto = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const url = URL.createObjectURL(file)
    setMessages((ms) => [...ms, { id: idRef.current++, from: 'user', image: url, time: now() }])
    e.target.value = ''
    botReply(
      {
        text: { bn: 'ছবিটি বিশ্লেষণ করা হয়েছে (আত্মবিশ্বাস ৮২%)। সম্ভবত বাদামি গাছফড়িং-এর আক্রমণ।', en: 'Photo analysed (82% confidence). Likely a brown planthopper attack.' },
        bullets: [
          { bn: 'গাছের গোড়ায় প্রতি গোছায় কতগুলো পোকা আছে গুনে দেখুন', en: 'Count insects at the base of each hill' },
          { bn: '১০টির বেশি হলে আমাকে জানান — যাচাইকৃত মাত্রা পাঠাব', en: 'If more than 10, tell me — I will send the verified dose' },
          { bn: '৭০%-এর কম আত্মবিশ্বাসে আমি কৃষি কর্মকর্তার কাছে পাঠাই', en: 'Below 70% confidence I route you to an officer' },
        ],
        chips: [{ bn: 'রোগের ছবি দেখুন', en: 'See disease photo' }],
        source: 'MatiBondhu Vision (demo)',
      },
      1600,
    )
  }

  const toggleMic = () => {
    if (voice.listening) return voice.stop()
    if (!voice.start(lang)) toast(t('এই ব্রাউজারে ভয়েস ইনপুট নেই। Chrome ব্যবহার করুন বা টাইপ করুন।', 'Voice input is not supported in this browser. Use Chrome or type instead.'), 'warning')
  }

  const channels = [
    { key: 'call', icon: Phone, title: t('কল (ভয়েস)', 'Call (Voice)'), sub: t('সরাসরি কথা বলুন', 'Talk directly'), onClick: () => openCall('outgoing') },
    { key: 'chat', icon: MessageCircle, title: t('চ্যাট', 'Chat'), sub: t('লিখে প্রশ্ন করুন', 'Type your question'), onClick: () => setChannel('chat') },
    { key: 'sms', icon: MessageSquareText, title: t('এসএমএস', 'SMS'), sub: t('এসএমএস ভিউ দেখুন', 'See the SMS view'), onClick: () => setChannel('sms') },
    { key: 'missed', icon: PhoneMissed, title: t('মিসড কল', 'Missed Call'), sub: t('কল দিন, আমরা কল ব্যাক করব', 'Ring us, we call back'), onClick: () => setMissed(true) },
  ]

  return (
    <div className="space-y-5">
      <PageBanner
        icon={MessageCircle}
        title={t('মাটিবন্ধু এআই সহায়ক', 'MatiBondhu AI Assistant')}
        subtitle={t('আপনার প্রশ্ন করুন, আমরা আছি আপনার সাথে!', 'Ask your question — we are with you!')}
        note={t('ফোন করুন, চ্যাট করুন, অথবা ভয়েস মেসেজ দিন — কৃষি, স্বাস্থ্য ও নিরাপত্তা নিয়ে সব ধরনের তথ্য পেতে।', 'Call, chat or send a voice message — for farming, health and safety information.')}
        image={IMG.farmerClose}
        position="70% 35%"
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {channels.map((c) => (
          <button
            key={c.key}
            onClick={c.onClick}
            className={`card p-3.5 sm:p-4 flex items-center gap-3 text-left transition hover:shadow-lift ${channel === c.key ? 'ring-2 ring-brand-500' : ''}`}
          >
            <IconBadge icon={c.icon} tone="green" size="md" />
            <span className="min-w-0">
              <span className="block font-semibold text-ink">{c.title}</span>
              <span className="block text-xs text-ink-2 truncate">{c.sub}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Chat */}
        <Card className="lg:col-span-7 flex flex-col h-[70dvh] min-h-[520px]">
          <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-line">
            <h2 className="section-title">
              <MessageCircle className="w-5 h-5 text-brand-600" /> {t('এআই সহকারী', 'AI Assistant')} – {channel === 'sms' ? 'SMS' : t('চ্যাট', 'Chat')}
            </h2>
            <span className="flex items-center gap-1.5 text-xs font-semibold text-brand-600">
              <span className="w-2 h-2 rounded-full bg-brand-500" /> {t('অনলাইন', 'Online')}
            </span>
          </div>
          {channel === 'sms' && (
            <div className="px-5 py-2 text-xs bg-sky-50 dark:bg-sky-500/10 text-sky-800 dark:text-sky-200 border-b border-line">
              {t('বাংলা ইউনিকোড এসএমএস: একটি বার্তায় ৭০ অক্ষর (যুক্ত হলে প্রতি অংশে ৬৭)। প্রতিটি সতর্কতা প্রায় ৩ অংশে সীমিত।', 'Bangla Unicode SMS: 70 chars per message (67 per part when joined). Each alert is kept to about 3 parts.')}
            </div>
          )}
          <div ref={listRef} className="flex-1 overflow-y-auto scrollbar-thin px-3 sm:px-5 py-4 space-y-4 bg-page/40" aria-live="polite">
            {messages.map((m) => (m.from === 'bot' ? <BotMessage key={m.id} m={m} onChip={send} channel={channel} /> : <UserMessage key={m.id} m={m} />))}
            {typing && (
              <div className="flex gap-2.5 items-center">
                <BotAvatar />
                <div className="rounded-2xl bg-surface border border-line px-4 py-3 flex gap-1" aria-label={t('লিখছে', 'Typing')}>
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="w-2 h-2 rounded-full bg-brand-500 animate-blink" style={{ animationDelay: `${i * 0.2}s` }} />
                  ))}
                </div>
              </div>
            )}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              send()
            }}
            className="p-3 sm:p-4 border-t border-line flex items-center gap-2"
          >
            <div className="flex-1 flex items-center rounded-full border border-line bg-surface focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/15 pl-4 pr-1.5 min-h-[48px]">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={voice.listening ? t('শুনছি… বলুন', 'Listening… speak now') : t('আপনার বার্তা লিখুন…', 'Type your message…')}
                className="flex-1 bg-transparent outline-none text-sm text-ink placeholder:text-ink-3 min-w-0"
                aria-label={t('বার্তা', 'Message')}
              />
              <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onPhoto} />
              <button type="button" onClick={() => fileRef.current?.click()} className="w-10 h-10 grid place-items-center rounded-full text-ink-2 hover:bg-subtle" aria-label={t('ছবি পাঠান', 'Attach photo')}>
                <Paperclip className="w-5 h-5" />
              </button>
              <button type="button" onClick={toggleMic} className={`w-10 h-10 grid place-items-center rounded-full ${voice.listening ? 'bg-red-500 text-white animate-pulse' : 'text-ink-2 hover:bg-subtle'}`} aria-label={t('ভয়েস ইনপুট', 'Voice input')} aria-pressed={voice.listening}>
                {voice.listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
            </div>
            <button type="submit" className="w-12 h-12 rounded-full bg-brand-600 hover:bg-brand-700 text-white grid place-items-center shadow active:scale-95 shrink-0" aria-label={t('পাঠান', 'Send')}>
              <SendHorizontal className="w-5 h-5" />
            </button>
          </form>
        </Card>

        <div className="lg:col-span-5 space-y-4 sm:space-y-5">
          {/* Voice call */}
          <Card className="card-pad">
            <div className="flex items-start gap-3">
              <IconBadge icon={Phone} tone="green" size="lg" />
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-lg font-bold text-ink">{t('ভয়েস কল', 'Voice Call')}</h2>
                  <span className="chip bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200">● {t('২৪/৭ চালু', 'Available 24/7')}</span>
                </div>
                <p className="text-sm text-ink-2">{t('আমাদের এআই সহকারীকে কল করুন', 'Call our AI Assistant')}</p>
              </div>
            </div>
            <p className="text-sm text-ink-2 mt-3">{t('সরাসরি কথা বলুন। আপনার প্রশ্নের উত্তর দিন, এবং আমরা সাথে সাথে সাহায্য করব।', 'Talk directly. Answer a couple of questions and we help right away.')}</p>
            <div className="flex items-center gap-4 mt-4">
              <button onClick={() => openCall('outgoing')} className="btn-primary !rounded-full !px-6 !min-h-[46px]">
                <Phone className="w-4 h-4" /> {t('কল করুন', 'Call Now')}
              </button>
              <Waveform className="flex-1" bars={18} />
            </div>
          </Card>

          {/* Quick questions */}
          <Card className="card-pad">
            <h2 className="section-title mb-3">{t('দ্রুত প্রশ্ন', 'Quick Questions')}</h2>
            <ul className="space-y-2">
              {quickQuestions.map((q) => {
                const Icon = QQ_ICON[q.icon]
                return (
                  <li key={q.q.en}>
                    <button onClick={() => send(t(q.q))} className="w-full flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 text-left text-sm text-ink hover:border-brand-300 hover:bg-brand-50/60 dark:hover:bg-brand-900/30 transition min-h-[46px]">
                      <IconBadge icon={Icon} tone="green" variant="soft" size="xs" />
                      <span className="flex-1">{t(q.q)}</span>
                      <ChevronRight className="w-4 h-4 text-ink-3" />
                    </button>
                  </li>
                )
              })}
            </ul>
          </Card>

          {/* Health */}
          <Card className="card-pad flex gap-4 items-start">
            <IconBadge icon={ShieldCheck} tone="green" size="lg" />
            <div>
              <h2 className="font-bold text-ink">{t('স্বাস্থ্য ও রোগ প্রতিরোধ', 'Health & Disease Prevention')}</h2>
              <p className="text-sm text-ink-2 mt-1">{t('কৃষকের স্বাস্থ্য সুরক্ষা – নিরাপদ ভবিষ্যৎ। কীটনাশকের অপ্রয়োজনীয় সংস্পর্শ কমান, নিরাপদ থাকুন।', "Protecting farmers' health. Reduce avoidable pesticide exposure and stay safe.")}</p>
              <Link to="/app/health" className="btn-primary mt-3 !rounded-full">
                {t('স্বাস্থ্য টিপস দেখুন', 'View Health Tips')} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Card>
          <p className="flex items-center gap-2 text-xs text-ink-3 px-1">
            <UserRound className="w-4 h-4" /> {t('মাত্রা সবসময় বিশেষজ্ঞ-যাচাইকৃত টেবিল থেকে আসে; এআই কখনো মাত্রা বানায় না।', 'Doses always come from an expert-verified table; the AI never invents them.')}
          </p>
        </div>
      </div>
      <MissedCallModal open={missed} onClose={() => setMissed(false)} />
    </div>
  )
}
