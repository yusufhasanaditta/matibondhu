import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Loader2, ShieldCheck } from 'lucide-react'
import { useLang, useToast } from '../../context/AppContext'
import { IMG } from '../../data/mock'
import { api } from '../../services/api'
import { Logo } from '../../components/ui'
import { LangSwitch } from '../../components/layout/AppLayout'

export default function Login() {
  const { t, n } = useLang()
  const toast = useToast()
  const navigate = useNavigate()
  const [step, setStep] = useState('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState(['', '', '', ''])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const refs = useRef([])

  const sendOtp = async (e) => {
    e.preventDefault()
    const digits = phone.replace(/\D/g, '')
    if (!/^01[3-9]\d{8}$/.test(digits)) {
      setError(t('সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন', 'Enter a valid 11-digit mobile number'))
      return
    }
    setError('')
    setBusy(true)
    await api.requestOtp(digits)
    setBusy(false)
    setStep('otp')
    toast(t('ডেমো কোড: ১২৩৪ (যেকোনো ৪ সংখ্যা চলবে)', 'Demo code: 1234 (any 4 digits work)'), 'info')
    setTimeout(() => refs.current[0]?.focus(), 50)
  }

  const setDigit = (i, v) => {
    const d = v.replace(/\D/g, '').slice(-1)
    setOtp((o) => o.map((x, j) => (j === i ? d : x)))
    if (d && i < 3) refs.current[i + 1]?.focus()
  }

  const verify = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      await api.verifyOtp(otp.join(''))
      navigate('/app')
    } catch {
      setError(t('৪ সংখ্যার কোড দিন', 'Enter the 4-digit code'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-dvh grid lg:grid-cols-2 bg-page">
      <div className="relative hidden lg:block">
        <img src={IMG.farmerClose} alt="" className="absolute inset-0 w-full h-full object-cover object-[65%_40%]" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-900/30 to-transparent" />
        <div className="absolute bottom-10 left-10 right-10 text-white">
          <p className="font-display text-4xl font-extrabold leading-tight">
            "সঠিক তথ্য,
            <br />
            সুস্থ ফসল, নিরাপদ জীবন"
          </p>
          <p className="mt-2 text-brand-100">{t('মাটিবন্ধু আপনার পাশে, সবসময়।', 'MatiBondhu is by your side, always.')}</p>
        </div>
      </div>
      <div className="flex flex-col px-5 sm:px-10 py-6">
        <div className="flex items-center justify-between">
          <Logo />
          <LangSwitch compact />
        </div>
        <div className="flex-1 grid place-items-center py-10">
          <div className="w-full max-w-sm">
            <h1 className="text-3xl font-bold text-ink">{step === 'phone' ? t('স্বাগতম!', 'Welcome!') : t('কোড যাচাই করুন', 'Verify code')}</h1>
            <p className="text-ink-2 mt-1">
              {step === 'phone' ? t('আপনার মোবাইল নম্বর দিয়ে প্রবেশ করুন। পাসওয়ার্ড লাগবে না।', 'Sign in with your mobile number. No password needed.') : t(`${n(phone)} নম্বরে পাঠানো ৪ সংখ্যার কোড দিন`, `Enter the 4-digit code sent to ${phone}`)}
            </p>
            {step === 'phone' ? (
              <form onSubmit={sendOtp} noValidate className="mt-8 space-y-4">
                <div>
                  <label htmlFor="phone" className="label">{t('মোবাইল নম্বর', 'Mobile number')}</label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-line bg-subtle text-sm text-ink-2">+880</span>
                    <input id="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="017XXXXXXXX" className="input !rounded-l-none" value={phone} onChange={(e) => setPhone(e.target.value)} aria-invalid={!!error} />
                  </div>
                  {error && <p role="alert" className="text-xs text-red-600 mt-1.5">{error}</p>}
                </div>
                <button disabled={busy} className="btn-primary w-full !min-h-[48px]">
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null} {t('কোড পাঠান', 'Send code')} <ArrowRight className="w-4 h-4" />
                </button>
                <Link to="/app" className="btn-ghost w-full">{t('ডেমো হিসেবে দেখুন', 'Explore the demo')}</Link>
              </form>
            ) : (
              <form onSubmit={verify} className="mt-8 space-y-5">
                <div className="flex gap-3 justify-between" role="group" aria-label={t('যাচাই কোড', 'Verification code')}>
                  {otp.map((d, i) => (
                    <input
                      key={i}
                      ref={(el) => (refs.current[i] = el)}
                      value={d}
                      onChange={(e) => setDigit(i, e.target.value)}
                      onKeyDown={(e) => e.key === 'Backspace' && !otp[i] && i > 0 && refs.current[i - 1]?.focus()}
                      inputMode="numeric"
                      autoComplete={i === 0 ? 'one-time-code' : 'off'}
                      aria-label={`Digit ${i + 1}`}
                      className="input !w-16 !h-16 text-center text-2xl font-bold"
                    />
                  ))}
                </div>
                {error && <p role="alert" className="text-xs text-red-600">{error}</p>}
                <button disabled={busy || otp.join('').length < 4} className="btn-primary w-full !min-h-[48px]">
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />} {t('যাচাই করে প্রবেশ করুন', 'Verify & continue')}
                </button>
                <button type="button" onClick={() => setStep('phone')} className="btn-ghost w-full">
                  <ArrowLeft className="w-4 h-4" /> {t('নম্বর পরিবর্তন করুন', 'Change number')}
                </button>
              </form>
            )}
            <p className="text-xs text-ink-3 mt-8 text-center">{t('ফিচার ফোন? শুধু একটি মিসড কল দিন — অ্যাপ লাগবে না।', 'On a feature phone? Just give a missed call — no app needed.')}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
