import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AppWindow, ArrowRight, BellRing, Cable, CheckCircle2, Compass, Cpu, Download as DownloadIcon, FileText, Globe, Loader2, Monitor, MonitorSmartphone, PhoneMissed, PlugZap, Share, Smartphone, Upload,
} from 'lucide-react'
import { useLang, useToast } from '../../context/AppContext'
import { useStore } from '../../context/StoreContext'
import { api } from '../../services/api'
import { detectPlatform, useInstall } from '../../hooks/useInstall'
import { IconBadge, Modal } from '../../components/ui'

const PLATFORM_ICON = { web: Globe, android: Smartphone, windows: Monitor, esp32: Cpu, arduino: Cpu, doc: FileText }

function NotifyModal({ item, onClose }) {
  const { t } = useLang()
  const toast = useToast()
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return setErr(t('নাম লিখুন', 'Please enter your name'))
    if (!/^(\+?880)?0?1[3-9]\d{8}$/.test(phone.replace(/[\s-]/g, ''))) return setErr(t('সঠিক মোবাইল নম্বর দিন', 'Enter a valid mobile number'))
    setBusy(true)
    try {
      await api.submitContact({ name, phone, role: 'farmer', source: 'download-notify', message: `Notify me: ${item.title} (${item.version})` })
      toast(t('ধন্যবাদ! প্রকাশ হলে এসএমএস পাবেন।', "Thanks! We'll SMS you when it's out."))
      onClose()
    } catch {
      setErr(t('পাঠানো যায়নি, আবার চেষ্টা করুন', 'Could not send, please try again'))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Modal open={!!item} onClose={onClose} title={t('প্রকাশ হলে জানান', 'Notify me when ready')} size="sm">
      <p className="text-sm text-ink-2 mb-4">{item?.title}</p>
      <form onSubmit={submit} className="space-y-3" noValidate>
        <div>
          <label htmlFor="nt-name" className="label">{t('নাম', 'Name')}</label>
          <input id="nt-name" className="input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <label htmlFor="nt-phone" className="label">{t('মোবাইল নম্বর', 'Mobile number')}</label>
          <input id="nt-phone" type="tel" inputMode="tel" autoComplete="tel" className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="017XXXXXXXX" />
        </div>
        {err && <p role="alert" className="text-xs text-red-600">{err}</p>}
        <button className="btn-primary w-full" disabled={busy}>{busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <BellRing className="w-4 h-4" />} {t('জানান', 'Notify me')}</button>
      </form>
    </Modal>
  )
}

function DownloadCard({ d, onNotify }) {
  const { t, n } = useLang()
  const Icon = PLATFORM_ICON[d.platform] ?? DownloadIcon
  const isFile = d.url && !d.url.startsWith('/app') && d.platform !== 'web'
  const external = /^https?:\/\//.test(d.url)
  const hit = () => api.hitDownload(d.id)
  const label = isFile ? t('ডাউনলোড', 'Download') : t('খুলুন', 'Open')
  return (
    <article className="card p-5 flex flex-col">
      <div className="flex items-start gap-3">
        <IconBadge icon={Icon} tone="green" variant="soft" size="lg" />
        <div className="min-w-0">
          <h3 className="font-bold text-ink leading-snug">{d.title}</h3>
          <p className="text-xs text-ink-3 mt-0.5 num">
            v{d.version}
            {d.size && ` · ${d.size}`}
            {d.count > 0 && ` · ${n(d.count)} ${t('বার ডাউনলোড', 'downloads')}`}
          </p>
        </div>
      </div>
      <p className="text-sm text-ink-2 mt-3 flex-1">{d.notes}</p>
      <div className="mt-4">
        {!d.url ? (
          <button onClick={() => onNotify(d)} className="btn-outline w-full"><BellRing className="w-4 h-4" /> {t('শীঘ্রই আসছে — জানান', 'Coming soon — notify me')}</button>
        ) : external || isFile ? (
          <a href={d.url} onClick={hit} {...(isFile && !external ? { download: '' } : { target: '_blank', rel: 'noreferrer' })} className="btn-primary w-full">
            <DownloadIcon className="w-4 h-4" /> {label}
          </a>
        ) : (
          <Link to={d.url} onClick={hit} className="btn-primary w-full">{label} <ArrowRight className="w-4 h-4" /></Link>
        )}
      </div>
    </article>
  )
}

export default function Download() {
  const { t, n } = useLang()
  const toast = useToast()
  const { downloads } = useStore()
  const { canInstall, installed, install } = useInstall()
  const [notify, setNotify] = useState(null)
  const platform = useMemo(() => detectPlatform(), [])
  const apps = downloads.filter((d) => ['web', 'android', 'windows', 'ios', 'mac'].includes(d.platform))
  const hw = downloads.filter((d) => !apps.includes(d))

  const doInstall = async () => {
    const res = await install()
    if (res === 'accepted') {
      toast(t('মাটিবন্ধু ইনস্টল হয়েছে!', 'MatiBondhu installed!'))
      api.hitDownload('pwa')
    }
  }

  const platformName = { android: 'Android', ios: 'iPhone / iPad', windows: 'Windows', mac: 'macOS', chromeos: 'ChromeOS', linux: 'Linux', other: t('আপনার ডিভাইস', 'your device') }[platform]

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-surface to-amber-50/40 dark:from-brand-950 dark:via-page dark:to-page border-b border-line">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 grid lg:grid-cols-[1.3fr_1fr] gap-10 items-center">
          <div>
            <p className="text-sm font-bold tracking-widest text-brand-600 uppercase">{t('ডাউনলোড', 'Download')}</p>
            <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold text-brand-900 dark:text-white text-balance">{t('মাটিবন্ধু আপনার ফোনে ও কম্পিউটারে', 'MatiBondhu on your phone and computer')}</h1>
            <p className="mt-4 text-lg text-ink-2 max-w-xl">{t('অ্যাপ ইনস্টল করুন, সেন্সর নোডের ফার্মওয়্যার নিন, আর আপনার হার্ডওয়্যার যুক্ত করুন। ফিচার ফোনে কিছুই লাগবে না — শুধু মিসড কল দিন।', 'Install the app, get the sensor-node firmware, and connect your hardware. Feature phones need nothing — just give a missed call.')}</p>

            <div id="install" className="mt-7 card p-5 max-w-xl">
              <div className="flex items-center gap-3">
                <IconBadge icon={MonitorSmartphone} tone="green" size="lg" />
                <div>
                  <h2 className="font-bold text-ink">{t('অ্যাপ ইনস্টল করুন', 'Install the app')} · {platformName}</h2>
                  <p className="text-xs text-ink-3">{t('ছোট (≈১ এমবি), অফলাইনে খোলে, হোম স্ক্রিনে আইকন', 'Small (≈1 MB), opens offline, icon on your home screen')}</p>
                </div>
              </div>
              <div className="mt-4">
                {installed ? (
                  <p className="flex items-center gap-2 text-brand-700 dark:text-brand-300 font-semibold"><CheckCircle2 className="w-5 h-5" /> {t('এই ডিভাইসে ইনস্টল করা আছে', 'Installed on this device')}</p>
                ) : canInstall ? (
                  <button onClick={doInstall} className="btn-primary !min-h-[52px] !px-6 text-base w-full sm:w-auto"><DownloadIcon className="w-5 h-5" /> {t('এখনই ইনস্টল করুন', 'Install now')}</button>
                ) : platform === 'ios' ? (
                  <p className="text-sm text-ink-2 flex items-start gap-2"><Share className="w-4 h-4 mt-0.5 shrink-0 text-brand-600" /> {t('Safari-তে শেয়ার বোতাম চাপুন → "Add to Home Screen"।', 'In Safari tap Share → "Add to Home Screen".')}</p>
                ) : (
                  <div className="text-sm text-ink-2 space-y-2">
                    <p className="flex items-start gap-2"><Compass className="w-4 h-4 mt-0.5 shrink-0 text-brand-600" /> {t('Chrome/Edge-এর ঠিকানা বারে ইনস্টল আইকন, বা মেনু → "Install MatiBondhu" চাপুন।', 'Use the install icon in the Chrome/Edge address bar, or Menu → "Install MatiBondhu".')}</p>
                    <Link to="/app" className="btn-outline"><AppWindow className="w-4 h-4" /> {t('ব্রাউজারে খুলুন', 'Open in the browser')}</Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid gap-3">
            {[
              [PhoneMissed, t('ফিচার ফোন (স্তর ০)', 'Feature phone (Tier 0)'), t('কিছু ইনস্টল নয় — মিসড কল দিন, এআই কল ব্যাক করবে।', 'Nothing to install — give a missed call and the AI calls back.')],
              [Smartphone, t('স্মার্টফোন (স্তর ১)', 'Smartphone (Tier 1)'), t('অ্যাপ: ছবি দিয়ে রোগ নির্ণয়, চ্যাট, প্লটের ইতিহাস।', 'App: photo diagnosis, chat, plot history.')],
              [Cpu, t('সেন্সর নোড (স্তর ২)', 'Sensor node (Tier 2)'), t('ESP32/Arduino ফার্মওয়্যার + USB বা Wi-Fi সংযোগ।', 'ESP32/Arduino firmware + USB or Wi-Fi link.')],
            ].map(([Icon, title, body]) => (
              <div key={title} className="card p-4 flex gap-3 items-start">
                <IconBadge icon={Icon} tone="green" variant="soft" size="md" />
                <div>
                  <p className="font-semibold text-ink">{title}</p>
                  <p className="text-sm text-ink-2">{body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-14">
        <section aria-labelledby="apps-h">
          <h2 id="apps-h" className="text-2xl sm:text-3xl font-bold text-ink">{t('অ্যাপ', 'Apps')}</h2>
          <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {apps.map((d) => <DownloadCard key={d.id} d={d} onNotify={setNotify} />)}
          </div>
        </section>

        <section id="firmware" aria-labelledby="fw-h" className="scroll-mt-24">
          <h2 id="fw-h" className="text-2xl sm:text-3xl font-bold text-ink">{t('হার্ডওয়্যার: ফার্মওয়্যার ও নির্দেশিকা', 'Hardware: firmware & guides')}</h2>
          <p className="text-ink-2 mt-1">{t('Arduino IDE (২.x) দিয়ে খুলুন। কোনো সেন্সর ছাড়াই SIMULATE মোডে বোর্ড পরীক্ষা করা যায়।', 'Open in the Arduino IDE (2.x). You can test a bare board with no sensors in SIMULATE mode.')}</p>
          <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {hw.map((d) => <DownloadCard key={d.id} d={d} onNotify={setNotify} />)}
          </div>
        </section>

        <section aria-labelledby="qs-h">
          <h2 id="qs-h" className="text-2xl sm:text-3xl font-bold text-ink">{t('৩ ধাপে সেন্সর চালু', 'Sensor up in 3 steps')}</h2>
          <ol className="mt-6 grid md:grid-cols-3 gap-5">
            {[
              [Upload, t('ফার্মওয়্যার আপলোড', 'Flash the firmware'), t('Arduino IDE-তে বোর্ড বেছে নিন (ESP32 Dev Module বা Arduino Uno), লাইব্রেরি ইনস্টল করে Upload চাপুন।', 'Pick the board in the Arduino IDE (ESP32 Dev Module or Arduino Uno), install the libraries and press Upload.')],
              [Cable, t('সেন্সর লাগান', 'Wire the sensors'), t('WIRING.md-তে পিন ম্যাপ আছে। শুরুতে শুধু একটি আর্দ্রতা প্রোব দিয়েই চলবে।', 'WIRING.md has the pin map. One moisture probe is enough to start.')],
              [PlugZap, t('যুক্ত করুন', 'Connect'), t('USB দিয়ে ব্রাউজারে সরাসরি, অথবা Wi-Fi দিয়ে ক্লাউডে — তারপর ড্যাশবোর্ডে লাইভ।', 'Straight into the browser over USB, or Wi-Fi to the cloud — then live on the dashboard.')],
            ].map(([Icon, title, body], i) => (
              <li key={title} className="card p-6">
                <div className="flex items-center gap-3">
                  <IconBadge icon={Icon} tone="green" size="md" />
                  <span className="font-display text-3xl font-extrabold text-brand-200 dark:text-brand-800">{n(i + 1)}</span>
                </div>
                <h3 className="mt-3 font-bold text-ink text-lg">{title}</h3>
                <p className="text-sm text-ink-2 mt-1">{body}</p>
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/connect" className="btn-primary !min-h-[48px] !px-6"><PlugZap className="w-4 h-4" /> {t('এখন হার্ডওয়্যার যুক্ত করুন', 'Connect hardware now')}</Link>
            <Link to="/hardware" className="btn-outline !min-h-[48px] !px-6">{t('প্রোটোটাইপ মডেল দেখুন', 'See the prototype model')} <ArrowRight className="w-4 h-4" /></Link>
          </div>
        </section>

        <section className="card p-6 grid md:grid-cols-3 gap-6 text-sm">
          {[
            [t('অ্যাপ', 'App'), [t('Android ৮+ (Chrome)', 'Android 8+ (Chrome)'), t('iOS ১৬.৪+ (Safari)', 'iOS 16.4+ (Safari)'), t('Windows/macOS/ChromeOS: Chrome বা Edge', 'Windows/macOS/ChromeOS: Chrome or Edge')]],
            [t('USB সংযোগ', 'USB connection'), [t('কম্পিউটারে Chrome/Edge ৮৯+', 'Chrome/Edge 89+ on a computer'), t('CP210x বা CH340 ড্রাইভার', 'CP210x or CH340 driver'), t('ডেটা-সক্ষম USB কেবল', 'A data-capable USB cable')]],
            [t('Wi-Fi নোড', 'Wi-Fi node'), [t('২.৪ GHz Wi-Fi বা LTE মডেম', '2.4 GHz Wi-Fi or an LTE modem'), t('মাটিবন্ধু সার্ভার চালু থাকতে হবে', 'MatiBondhu server running'), t('অ্যাডমিন থেকে ডিভাইস কী', 'Device key from the admin panel')]],
          ].map(([title, items]) => (
            <div key={title}>
              <h3 className="font-bold text-ink">{title}</h3>
              <ul className="mt-2 space-y-1.5">{items.map((i) => <li key={i} className="flex gap-2 text-ink-2"><CheckCircle2 className="w-4 h-4 mt-0.5 text-brand-600 shrink-0" /> {i}</li>)}</ul>
            </div>
          ))}
        </section>
      </div>

      <NotifyModal item={notify} onClose={() => setNotify(null)} />
    </div>
  )
}
