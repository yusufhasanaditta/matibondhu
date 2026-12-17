import { useEffect, useRef, useState } from 'react'
import { Grid3x3, Mic, MicOff, Phone, PhoneOff, Volume2, VolumeX, MessageSquareText } from 'lucide-react'
import { useLang, useToast } from '../context/AppContext'
import { useData } from '../context/DataContext'
import { callScripts } from '../services/ai'
import { useSpeak } from '../hooks/useSpeech'
import { api } from '../services/api'
import { LeafMark } from './ui'

export function Waveform({ active = true, bars = 22, className = '' }) {
  return (
    <div className={`flex items-center justify-center gap-[3px] h-10 ${className}`} aria-hidden="true">
      {Array.from({ length: bars }).map((_, i) => (
        <span
          key={i}
          className={`w-[3px] rounded-full bg-brand-500 origin-center ${active ? 'animate-wave' : ''}`}
          style={{ height: `${30 + ((i * 37) % 70)}%`, animationDelay: `${(i % 7) * 0.09}s`, transform: active ? undefined : 'scaleY(0.25)' }}
        />
      ))}
    </div>
  )
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#']

export default function CallModal() {
  const { t, n, lang } = useLang()
  const toast = useToast()
  const { call, closeCall } = useData()
  const { speak, stop } = useSpeak()
  const [phase, setPhase] = useState('ringing') // ringing | connected | ended
  const [secs, setSecs] = useState(0)
  const [lines, setLines] = useState(0)
  const [muted, setMuted] = useState(false)
  const [speaker, setSpeaker] = useState(false)
  const [keypad, setKeypad] = useState(false)
  const [dtmf, setDtmf] = useState('')
  const listRef = useRef(null)
  const callScript = callScripts[call.script] ?? callScripts.diagnosis

  // Reset whenever opened.
  useEffect(() => {
    if (!call.open) return
    setPhase(call.mode === 'incoming' ? 'ringing' : 'dialing')
    setSecs(0)
    setLines(0)
    setKeypad(false)
    setDtmf('')
  }, [call.open, call.mode])

  // Outgoing auto-connects after a moment.
  useEffect(() => {
    if (phase !== 'dialing') return
    const id = setTimeout(() => setPhase('connected'), 2200)
    return () => clearTimeout(id)
  }, [phase])

  // Call timer + scripted transcript.
  useEffect(() => {
    if (phase !== 'connected') return
    const timer = setInterval(() => setSecs((s) => s + 1), 1000)
    const script = setInterval(() => setLines((l) => (l < callScript.length ? l + 1 : l)), 2600)
    setLines(1)
    return () => {
      clearInterval(timer)
      clearInterval(script)
    }
  }, [phase])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
    const line = callScript[lines - 1]
    if (speaker && line?.who === 'ai') speak(t(line.text), lang)
  }, [lines]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!call.open) return null

  const hangUp = () => {
    stop()
    if (phase === 'connected') {
      api.logCall({ type: call.mode === 'incoming' ? 'callback' : 'outgoing', script: call.script, durationSec: secs, topic: call.script === 'irrigation' ? 'Irrigation timing' : 'Crop diagnosis' })
      setPhase('ended')
      setTimeout(() => {
        closeCall()
        toast(t('কল শেষ। বিস্তারিত পরামর্শ এসএমএসে পাঠানো হয়েছে।', 'Call ended. Detailed advice sent to you by SMS.'))
      }, 900)
    } else closeCall()
  }

  const mm = String(Math.floor(secs / 60)).padStart(2, '0')
  const ss = String(secs % 60).padStart(2, '0')
  const statusText = {
    ringing: t('মাটিবন্ধু আপনাকে কল ব্যাক করছে…', 'MatiBondhu is calling you back…'),
    dialing: t('কল করা হচ্ছে…', 'Calling…'),
    connected: t('বাংলায় কথা বলছে…', 'Speaking in Bangla…'),
    ended: t('কল শেষ', 'Call ended'),
  }[phase]

  return (
    <div className="fixed inset-0 z-[1150] flex items-end sm:items-center justify-center sm:p-4" role="dialog" aria-modal="true" aria-label={t('এআই কল', 'AI Call')}>
      <div className="absolute inset-0 bg-brand-950/70 backdrop-blur-sm" />
      <div className="relative w-full sm:max-w-md bg-gradient-to-b from-brand-50 to-white dark:from-brand-950 dark:to-surface rounded-t-[32px] sm:rounded-[32px] shadow-2xl overflow-hidden animate-rise">
        <div className="px-6 pt-7 pb-4 text-center">
          <div className="relative mx-auto w-24 h-24">
            {(phase === 'ringing' || phase === 'dialing' || phase === 'connected') && (
              <>
                <span className="absolute inset-0 rounded-full bg-brand-400/40 animate-ring" />
                <span className="absolute inset-0 rounded-full bg-brand-400/30 animate-ring [animation-delay:.8s]" />
              </>
            )}
            <span className="relative w-24 h-24 rounded-full bg-brand-600 grid place-items-center shadow-lg">
              <LeafMark className="w-14 h-14 [&_path:first-child]:fill-white [&_path:last-child]:fill-brand-200" />
            </span>
          </div>
          <p className="mt-4 text-sm text-ink-2">{statusText}</p>
          <h3 className="font-display font-extrabold text-3xl text-brand-800 dark:text-white">{t('মাটিবন্ধু এআই', 'MatiBondhu AI')}</h3>
          <p className="text-sm text-ink-3 num">{phase === 'connected' || phase === 'ended' ? n(`${mm}:${ss}`) : t('টোল-ফ্রি · আপনার কোনো খরচ নেই', 'Toll-free · no cost to you')}</p>
          <Waveform active={phase === 'connected' && !muted} className="mt-3" />
        </div>

        {phase === 'connected' || phase === 'ended' ? (
          <div ref={listRef} className="mx-4 mb-3 max-h-52 overflow-y-auto scrollbar-thin space-y-2 rounded-2xl bg-surface/80 border border-line p-3" aria-live="polite">
            {callScript.slice(0, lines).map((l, i) => (
              <div key={i} className={`flex ${l.who === 'ai' ? 'justify-start' : 'justify-end'} animate-rise`}>
                <p className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm ${l.who === 'ai' ? 'bg-brand-50 text-ink dark:bg-brand-900/40' : 'bg-brand-600 text-white'}`}>
                  <span className="block text-[10px] font-bold uppercase tracking-wide opacity-70 mb-0.5">{l.who === 'ai' ? t('মাটিবন্ধু', 'MatiBondhu') : t('কৃষক', 'Farmer')}</span>
                  {t(l.text)}
                </p>
              </div>
            ))}
            {lines >= callScript.length && (
              <p className="flex items-center gap-2 text-xs text-brand-700 dark:text-brand-300 font-semibold justify-center pt-1">
                <MessageSquareText className="w-4 h-4" /> {t('এসএমএসে বিস্তারিত পাঠানো হচ্ছে…', 'Sending details by SMS…')}
              </p>
            )}
          </div>
        ) : null}

        {keypad && phase === 'connected' && (
          <div className="mx-6 mb-3">
            <div className="text-center font-mono text-lg h-7 text-ink tracking-widest">{dtmf}</div>
            <div className="grid grid-cols-3 gap-2">
              {KEYS.map((k) => (
                <button key={k} onClick={() => setDtmf((d) => (d + k).slice(-12))} className="h-11 rounded-xl bg-surface border border-line font-semibold text-lg hover:bg-subtle active:scale-95">
                  {k}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="px-6 pb-8 pt-2">
          {phase === 'ringing' ? (
            <div className="flex items-center justify-around">
              <button onClick={hangUp} className="flex flex-col items-center gap-1.5 text-xs text-ink-2">
                <span className="w-16 h-16 rounded-full bg-red-500 text-white grid place-items-center shadow-lg active:scale-95"><PhoneOff className="w-7 h-7" /></span>
                {t('প্রত্যাখ্যান', 'Decline')}
              </button>
              <button onClick={() => setPhase('connected')} className="flex flex-col items-center gap-1.5 text-xs text-ink-2">
                <span className="w-16 h-16 rounded-full bg-brand-600 text-white grid place-items-center shadow-lg animate-float active:scale-95"><Phone className="w-7 h-7" /></span>
                {t('গ্রহণ', 'Accept')}
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-around mb-5">
                {[
                  [muted ? MicOff : Mic, t('মিউট', 'Mute'), muted, () => setMuted((m) => !m)],
                  [Grid3x3, t('কিপ্যাড', 'Keypad'), keypad, () => setKeypad((k) => !k)],
                  [speaker ? Volume2 : VolumeX, t('স্পিকার', 'Speaker'), speaker, () => { if (speaker) stop(); setSpeaker((s) => !s) }],
                ].map(([Icon, label, on, fn]) => (
                  <button key={label} onClick={fn} disabled={phase !== 'connected'} className="flex flex-col items-center gap-1.5 text-xs text-ink-2 disabled:opacity-40" aria-pressed={on}>
                    <span className={`w-14 h-14 rounded-full grid place-items-center border transition ${on ? 'bg-brand-600 border-brand-600 text-white' : 'bg-surface border-line text-ink'}`}>
                      <Icon className="w-6 h-6" />
                    </span>
                    {label}
                  </button>
                ))}
              </div>
              <div className="flex justify-center">
                <button onClick={hangUp} className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 text-white grid place-items-center shadow-lg active:scale-95" aria-label={t('কল শেষ করুন', 'End call')}>
                  <PhoneOff className="w-7 h-7" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
