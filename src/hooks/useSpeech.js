import { useCallback, useEffect, useRef, useState } from 'react'

/** Text-to-speech using the browser's voices (bn-BD when available). */
export function useSpeak() {
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window
  const [speaking, setSpeaking] = useState(false)

  const speak = useCallback(
    (text, lang = 'bn') => {
      if (!supported || !text) return
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(text)
      const code = lang === 'bn' ? 'bn-BD' : 'en-US'
      const voice = window.speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().startsWith(lang === 'bn' ? 'bn' : 'en'))
      if (voice) u.voice = voice
      u.lang = code
      u.rate = 0.95
      u.onstart = () => setSpeaking(true)
      u.onend = () => setSpeaking(false)
      u.onerror = () => setSpeaking(false)
      window.speechSynthesis.speak(u)
    },
    [supported],
  )

  const stop = useCallback(() => {
    if (supported) window.speechSynthesis.cancel()
    setSpeaking(false)
  }, [supported])

  useEffect(() => stop, [stop])

  return { speak, stop, speaking, supported }
}

/** Speech-to-text (Chrome/Edge support bn-BD). Falls back gracefully. */
export function useVoiceInput(onResult) {
  const Rec = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null
  const [listening, setListening] = useState(false)
  const recRef = useRef(null)
  const cbRef = useRef(onResult)
  cbRef.current = onResult

  const start = useCallback(
    (lang = 'bn') => {
      if (!Rec) return false
      const rec = new Rec()
      rec.lang = lang === 'bn' ? 'bn-BD' : 'en-US'
      rec.interimResults = false
      rec.maxAlternatives = 1
      rec.onresult = (e) => cbRef.current?.(e.results[0][0].transcript)
      rec.onend = () => setListening(false)
      rec.onerror = () => setListening(false)
      recRef.current = rec
      rec.start()
      setListening(true)
      return true
    },
    [Rec],
  )

  const stop = useCallback(() => {
    recRef.current?.stop()
    setListening(false)
  }, [])

  return { start, stop, listening, supported: !!Rec }
}
