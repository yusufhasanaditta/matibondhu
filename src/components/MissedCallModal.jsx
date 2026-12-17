import { useState } from 'react'
import { Loader2, PhoneIncoming, PhoneMissed } from 'lucide-react'
import { useLang, useToast } from '../context/AppContext'
import { useData } from '../context/DataContext'
import { api } from '../services/api'
import { Modal } from './ui'

/** "Start with a missed call" — the farmer rings, the AI calls back for free. */
export default function MissedCallModal({ open, onClose }) {
  const { t, n } = useLang()
  const toast = useToast()
  const { openCall } = useData()
  const [phone, setPhone] = useState('01712345678')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    const digits = phone.replace(/\D/g, '')
    if (!/^01[3-9]\d{8}$/.test(digits)) {
      setError(t('সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (যেমন 017XXXXXXXX)', 'Enter a valid 11-digit mobile number (e.g. 017XXXXXXXX)'))
      return
    }
    setError('')
    setBusy(true)
    const res = await api.sendMissedCall(digits)
    setBusy(false)
    onClose()
    toast(t(`মিসড কল পেয়েছি! ${n(res.callbackInSeconds)} সেকেন্ডের মধ্যে মাটিবন্ধু আপনাকে কল ব্যাক করবে।`, `Missed call received! MatiBondhu will call you back in ${res.callbackInSeconds} seconds.`), 'info')
    setTimeout(() => openCall('incoming'), res.callbackInSeconds * 1000)
  }

  return (
    <Modal open={open} onClose={onClose} title={t('মিসড কল দিয়ে শুরু করুন', 'Start with a Missed Call')} size="sm">
      <div className="flex items-center gap-3 rounded-2xl bg-brand-50 dark:bg-brand-900/40 p-3 mb-4">
        <PhoneMissed className="w-8 h-8 text-brand-600 shrink-0" />
        <p className="text-sm text-ink-2">
          {t('শুধু একটি মিসড কল দিন — এআই আপনাকে কল ব্যাক করবে। আপনার কোনো খরচ নেই, যেকোনো ফোনে কাজ করে।', 'Just give a missed call — the AI calls you back. It costs you nothing and works on any phone.')}
        </p>
      </div>
      <form onSubmit={submit} noValidate>
        <label htmlFor="mc-phone" className="label">
          {t('আপনার মোবাইল নম্বর', 'Your mobile number')}
        </label>
        <input id="mc-phone" type="tel" inputMode="tel" autoComplete="tel" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={!!error} aria-describedby="mc-err" />
        {error && (
          <p id="mc-err" role="alert" className="text-xs text-red-600 mt-1.5">
            {error}
          </p>
        )}
        <p className="text-xs text-ink-3 mt-2">{t('ডেমো: আসল কল হবে না, ব্রাউজারে কল ব্যাক দেখানো হবে।', 'Demo: no real call is placed; the callback is simulated in your browser.')}</p>
        <button type="submit" disabled={busy} className="btn-primary w-full mt-4">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <PhoneIncoming className="w-4 h-4" />}
          {t('মিসড কল দিন', 'Give Missed Call')}
        </button>
      </form>
    </Modal>
  )
}
