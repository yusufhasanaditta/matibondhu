import { useState } from 'react'
import { CheckCircle2, Clock, Loader2, Mail, MapPin, Phone, Send } from 'lucide-react'
import { useLang, useToast } from '../../context/AppContext'
import { useContent } from '../../context/StoreContext'
import { api } from '../../services/api'
import { IconBadge } from '../../components/ui'

export default function Contact() {
  const { t } = useLang()
  const toast = useToast()
  const { contact } = useContent()
  const [form, setForm] = useState({ name: '', phone: '', role: 'farmer', message: '' })
  const [errors, setErrors] = useState({})
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = t('নাম লিখুন', 'Please enter your name')
    if (!/^(\+?880)?0?1[3-9]\d{8}$/.test(form.phone.replace(/[\s-]/g, ''))) e.phone = t('সঠিক মোবাইল নম্বর দিন', 'Enter a valid mobile number')
    if (form.message.trim().length < 10) e.message = t('অন্তত ১০ অক্ষরের বার্তা লিখুন', 'Write at least 10 characters')
    return e
  }

  const submit = async (ev) => {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) {
      document.getElementById(`c-${Object.keys(e)[0]}`)?.focus()
      return
    }
    setBusy(true)
    try {
      await api.submitContact(form)
      setSent(true)
      toast(t('ধন্যবাদ! আমরা শীঘ্রই যোগাযোগ করব।', "Thanks! We'll be in touch soon."))
    } catch {
      toast(t('বার্তা পাঠানো যায়নি। আবার চেষ্টা করুন।', 'Could not send your message. Please try again.'), 'error')
    } finally {
      setBusy(false)
    }
  }

  const field = (k, label, props = {}) => (
    <div>
      <label htmlFor={`c-${k}`} className="label">
        {label} <span className="text-red-500">*</span>
      </label>
      {props.as === 'textarea' ? (
        <textarea id={`c-${k}`} rows={5} className="input py-3" value={form[k]} onChange={set(k)} aria-invalid={!!errors[k]} />
      ) : (
        <input id={`c-${k}`} className="input" value={form[k]} onChange={set(k)} aria-invalid={!!errors[k]} {...props} />
      )}
      {errors[k] && (
        <p role="alert" className="text-xs text-red-600 mt-1">
          {errors[k]}
        </p>
      )}
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 grid lg:grid-cols-[1fr_1.3fr] gap-8">
      <div>
        <p className="text-sm font-bold tracking-widest text-brand-600 uppercase">{t('যোগাযোগ', 'Contact')}</p>
        <h1 className="mt-2 text-4xl font-extrabold text-brand-900 dark:text-white">{t('আমাদের সাথে কথা বলুন', 'Talk to us')}</h1>
        <p className="mt-3 text-ink-2">{t('কৃষক, কৃষি কর্মকর্তা, গবেষক বা অংশীদার — পাইলটে যোগ দিতে বা মতামত জানাতে লিখুন।', 'Farmers, extension officers, researchers or partners — write to join the pilot or share feedback.')}</p>
        <ul className="mt-8 space-y-4">
          {[
            [Phone, t('হেল্পলাইন', 'Helpline'), contact.phone],
            [Mail, t('ইমেইল', 'Email'), contact.email || t('[দলের ইমেইল যোগ করুন]', '[add team email]')],
            [MapPin, t('পাইলট এলাকা', 'Pilot area'), t(contact.address)],
            [Clock, t('সময়', 'Hours'), t(contact.hours)],
          ].filter(([, , val]) => val).map(([Icon, label, val]) => (
            <li key={label} className="flex items-center gap-3">
              <IconBadge icon={Icon} tone="green" variant="soft" size="md" />
              <span>
                <span className="block text-xs text-ink-3">{label}</span>
                <span className="block font-semibold text-ink">{val}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="card p-6 sm:p-8">
        {sent ? (
          <div className="text-center py-10">
            <CheckCircle2 className="w-16 h-16 text-brand-600 mx-auto" />
            <h2 className="mt-4 text-2xl font-bold text-ink">{t('বার্তা পাঠানো হয়েছে', 'Message sent')}</h2>
            <p className="text-ink-2 mt-1">{t('আমরা ২৪ ঘণ্টার মধ্যে উত্তর দেব।', "We'll reply within 24 hours.")}</p>
            <button className="btn-outline mt-6" onClick={() => { setSent(false); setForm({ name: '', phone: '', role: 'farmer', message: '' }) }}>
              {t('আরেকটি বার্তা', 'Send another')}
            </button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              {field('name', t('নাম', 'Name'), { autoComplete: 'name' })}
              {field('phone', t('মোবাইল নম্বর', 'Mobile number'), { type: 'tel', inputMode: 'tel', autoComplete: 'tel', placeholder: '017XXXXXXXX' })}
            </div>
            <fieldset>
              <legend className="label">{t('আপনি কে?', 'I am a…')}</legend>
              <div className="flex flex-wrap gap-2">
                {[
                  ['farmer', t('কৃষক', 'Farmer')],
                  ['officer', t('কৃষি কর্মকর্তা', 'Extension officer')],
                  ['researcher', t('গবেষক', 'Researcher')],
                  ['partner', t('অংশীদার', 'Partner')],
                ].map(([v, l]) => (
                  <label key={v} className={`cursor-pointer rounded-xl border px-4 py-2 text-sm font-medium transition ${form.role === v ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200' : 'border-line text-ink-2 hover:bg-subtle'}`}>
                    <input type="radio" name="role" value={v} checked={form.role === v} onChange={set('role')} className="sr-only" />
                    {l}
                  </label>
                ))}
              </div>
            </fieldset>
            {field('message', t('বার্তা', 'Message'), { as: 'textarea' })}
            <button type="submit" disabled={busy} className="btn-primary w-full sm:w-auto !px-8">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />} {t('পাঠান', 'Send message')}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
