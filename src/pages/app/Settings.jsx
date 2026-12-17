import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Bell, ChevronDown, ChevronRight, Cloud, Cpu, Crown, Download, Globe2, HeartPulse, HelpCircle, History, KeyRound, LayoutGrid, Loader2, Lock, Mail, MapPin, Monitor, Moon, Pencil, Phone, Plus, RefreshCw, Shield, ShieldCheck, Smartphone, Sprout, Sun, Trash2, User, Users, Volume2, Zap,
} from 'lucide-react'
import { useLang, useTheme, useToast } from '../../context/AppContext'
import { useData } from '../../context/DataContext'
import { IMG, farmStats, healthPrefs, notificationPrefs, user } from '../../data/mock'
import { api } from '../../services/api'
import PageBanner from '../../components/PageBanner'
import { Avatar, Card, CardHeader, IconBadge, Modal, Select, StatusPill, Tabs, Toggle } from '../../components/ui'

function Row({ icon: Icon, title, hint, right, onClick }) {
  const Comp = onClick ? 'button' : 'div'
  return (
    <Comp onClick={onClick} className={`w-full flex items-center gap-3 rounded-xl border border-line px-3 py-3 text-left ${onClick ? 'hover:bg-subtle transition' : ''}`}>
      {Icon && <IconBadge icon={Icon} tone="green" variant="soft" size="sm" />}
      <span className="flex-1 min-w-0">
        <span className="block text-sm font-medium text-ink">{title}</span>
        {hint && <span className="block text-xs text-ink-3">{hint}</span>}
      </span>
      {right ?? (onClick && <ChevronRight className="w-4 h-4 text-ink-3" />)}
    </Comp>
  )
}

function Faq({ q, a }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="border-b border-line last:border-0">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} className="w-full flex items-center justify-between gap-3 py-3.5 text-left text-sm font-medium text-ink">
        {q}
        <ChevronDown className={`w-4 h-4 text-ink-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <p className="pb-4 text-sm text-ink-2 animate-rise">{a}</p>}
    </div>
  )
}

export default function Settings() {
  const { t, n, lang, setLang } = useLang()
  const { theme, setTheme } = useTheme()
  const toast = useToast()
  const { devices } = useData()
  const navigate = useNavigate()
  const [tab, setTab] = useState('account')
  const [notif, setNotif] = useState(() => Object.fromEntries(notificationPrefs.map((p) => [p.key, p.on])))
  const [health, setHealth] = useState(() => Object.fromEntries(healthPrefs.map((p) => [p.key, p.on])))
  const [channels, setChannels] = useState({ sms: true, voiceDanger: true, app: true })
  const [cap, setCap] = useState('3')
  const [privacy, setPrivacy] = useState({ record: true, shared: false, anon: true })
  const [voice, setVoice] = useState('female')
  const [units, setUnits] = useState('local')
  const [layout, setLayout] = useState('compact')
  const [refresh, setRefresh] = useState('5')
  const [autoSync, setAutoSync] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleteText, setDeleteText] = useState('')
  const [profile, setProfile] = useState({ name: t(user.name), phone: user.phone, email: user.email })

  const save = async () => {
    setSaving(true)
    await api.saveSettings({ notif, health, channels, cap, privacy, voice, units, layout, refresh })
    setSaving(false)
    toast(t('পরিবর্তন সংরক্ষিত হয়েছে', 'Changes saved'))
  }

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ user: profile, farm: farmStats, preferences: { notif, health, channels, privacy, voice, units } }, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'matibondhu-my-data.json'
    a.click()
    URL.revokeObjectURL(url)
    toast(t('আপনার ডাটা ডাউনলোড হয়েছে', 'Your data has been downloaded'))
  }

  const tabs = [
    { value: 'account', label: t('অ্যাকাউন্ট', 'Account') },
    { value: 'device', label: t('ডিভাইস ও হার্ডওয়্যার', 'Device & Hardware') },
    { value: 'notifications', label: t('বিজ্ঞপ্তি', 'Notifications') },
    { value: 'privacy', label: t('গোপনীয়তা ও নিরাপত্তা', 'Privacy & Security') },
    { value: 'language', label: t('ভাষা ও অ্যাপ', 'Language & App') },
    { value: 'help', label: t('সাহায্য', 'Help & Support') },
  ]

  const SaveBar = (
    <div className="flex justify-end">
      <button onClick={save} disabled={saving} className="btn-primary !px-8">
        {saving && <Loader2 className="w-4 h-4 animate-spin" />} {t('পরিবর্তন সংরক্ষণ করুন', 'Save Changes')}
      </button>
    </div>
  )

  return (
    <div className="space-y-5">
      <PageBanner eyebrow={t('সেটিংস', 'Settings')} title={t('আপনার অ্যাকাউন্ট ও পছন্দ', 'Your account & preferences')} subtitle={t('আপনার অ্যাকাউন্ট, ডিভাইস এবং সব সেটিংস এখানে ব্যবস্থাপনা করুন।', 'Manage your account, devices and all settings here.')} image={IMG.farmerClose} position="70% 38%" />

      <Card className="p-2">
        <Tabs items={tabs} value={tab} onChange={setTab} />
      </Card>

      {tab === 'account' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 animate-rise">
          <Card className="card-pad lg:col-span-4">
            <CardHeader icon={User} title={t('প্রোফাইল তথ্য', 'Profile Information')} />
            <div className="flex items-center gap-4">
              <Avatar size="lg" />
              <div className="min-w-0">
                <p className="font-bold text-lg text-ink">{profile.name}</p>
                <p className="text-sm text-ink-3">{t(user.role)}</p>
                <p className="text-sm text-ink-2 flex items-center gap-1.5 mt-1 num"><Phone className="w-3.5 h-3.5" /> {n(profile.phone)}</p>
                <p className="text-sm text-ink-2 flex items-center gap-1.5 truncate"><Mail className="w-3.5 h-3.5" /> {profile.email}</p>
                <p className="text-sm text-ink-2 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {t(user.location)}</p>
              </div>
            </div>
            <button onClick={() => setProfileOpen(true)} className="btn-outline w-full mt-4">
              <Pencil className="w-4 h-4" /> {t('প্রোফাইল সম্পাদনা', 'Edit Profile')}
            </button>
          </Card>

          <Card className="card-pad lg:col-span-4">
            <CardHeader icon={ShieldCheck} title={t('অ্যাকাউন্ট নিরাপত্তা', 'Account Security')} />
            <div className="space-y-2">
              <Row icon={Smartphone} title={t('মোবাইল নম্বর', 'Phone number')} hint={n(profile.phone)} onClick={() => setProfileOpen(true)} />
              <Row icon={KeyRound} title={t('ওটিপি দিয়ে প্রবেশ', 'OTP sign-in')} hint={t('পাসওয়ার্ড ছাড়া, এসএমএস কোড', 'No password, SMS code')} right={<span className="chip bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200">{t('চালু', 'Enabled')}</span>} />
              <Row icon={History} title={t('লগইন কার্যকলাপ', 'Login Activity')} hint={t('আজ ০৯:১২ · Android · নরসিংদী', 'Today 09:12 · Android · Narsingdi')} onClick={() => toast(t('শেষ ৫টি লগইন: সব আপনার ডিভাইস থেকে।', 'Last 5 logins: all from your devices.'), 'info')} />
            </div>
          </Card>

          <Card className="lg:col-span-4 overflow-hidden relative text-white bg-brand-800 p-5">
            <img src={IMG.panicle} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" loading="lazy" />
            <div className="relative">
              <IconBadge icon={Crown} tone="amber" size="md" />
              <p className="mt-3 text-sm text-brand-100">{t('আপনার প্ল্যান', 'Your plan')}</p>
              <h3 className="text-2xl font-bold">{t('মূল সেবা · বিনামূল্যে', 'Core service · Free')}</h3>
              <p className="text-sm text-brand-50/90">{t('ভয়েস, এসএমএস ও সতর্কতা — অপারেটর/সিএসআর স্পনসরড।', 'Voice, SMS and alerts — operator/CSR sponsored.')}</p>
              <div className="mt-4 rounded-xl bg-white/10 p-3 text-sm">
                <p className="font-semibold flex items-center gap-2"><Cpu className="w-4 h-4" /> {t('স্তর ২: সেন্সর নোড সেবা', 'Tier 2: sensor node service')}</p>
                <p className="text-xs text-brand-100 mt-0.5">{t('ইউনিয়ন ডিজিটাল সেন্টারের মাধ্যমে ছোট সার্ভিস ফি', 'Small service fee via your Union Digital Centre')}</p>
              </div>
            </div>
          </Card>

          <Card className="card-pad lg:col-span-6">
            <CardHeader icon={Sprout} title={t('খামারের বিবরণ', 'Farm Details')} />
            <dl className="divide-y divide-line">
              {[
                [t('খামারের নাম', 'Farm Name'), t('রহিমের খামার', "Rahim's Farm")],
                [t('অবস্থান', 'Farm Location'), t('নরসিংদী, ঢাকা', 'Narsingdi, Dhaka')],
                [t('মোট জমি', 'Total Land'), `${n(farmStats.totalLand)} ${t('বিঘা', 'Bigha')}`],
                [t('প্রধান ফসল', 'Primary Crops'), t(farmStats.crops)],
                [t('খামারের ধরন', 'Farm Type'), t('মিশ্র চাষ', 'Mixed Farming')],
                [t('ইউনিয়ন', 'Union'), t(user.union)],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center gap-3 py-2.5 text-sm">
                  <dt className="w-36 text-ink-2 shrink-0">{k}</dt>
                  <dd className="flex-1 text-ink font-medium">{v}</dd>
                  <button className="w-8 h-8 grid place-items-center rounded-full hover:bg-subtle text-brand-600" aria-label={`${t('সম্পাদনা', 'Edit')} ${k}`} onClick={() => toast(t('সম্পাদনা শীঘ্রই আসছে — এখন আমার খামার পাতা ব্যবহার করুন।', 'Inline editing coming soon — use the My Farm page for now.'), 'info')}>
                    <Pencil className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </dl>
            <Link to="/app/farm" className="btn-primary w-full mt-3">{t('খামার পরিচালনা', 'Manage Farm')}</Link>
          </Card>

          <Card className="card-pad lg:col-span-6">
            <CardHeader icon={Zap} title={t('দ্রুত কাজ', 'Quick Actions')} />
            <div className="space-y-2">
              <Row icon={Plus} title={t('নতুন খামার যোগ করুন', 'Add New Farm')} onClick={() => toast(t('খামার যোগ করতে আমার খামার পাতায় যান।', 'Go to My Farm to add a farm.'), 'info')} />
              <Row icon={Sprout} title={t('নতুন ফসল যোগ করুন', 'Add New Crop')} onClick={() => toast(t('আমার খামার → নতুন জমি যোগ করুন', 'My Farm → Add New Land'), 'info')} />
              <Row icon={LayoutGrid} title={t('রিপোর্ট দেখুন', 'View Reports')} onClick={() => navigate('/app/reports')} />
              <Row icon={Phone} title={t('সহায়তায় যোগাযোগ', 'Contact Support')} hint="16123" onClick={() => setTab('help')} />
            </div>
          </Card>
        </div>
      )}

      {tab === 'device' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 animate-rise">
          <Card className="card-pad lg:col-span-7">
            <CardHeader icon={Cpu} title={t('সংযুক্ত ডিভাইস', 'Connected Devices')} extra={<span className="chip bg-brand-50 text-brand-700 dark:bg-brand-900/50 dark:text-brand-200 ml-1 num">{n(devices.filter((d) => d.online).length)} {t('সংযুক্ত', 'connected')}</span>} action={<Link to="/app/sensors" className="btn-outline !min-h-[34px] !text-xs"><Plus className="w-3.5 h-3.5" /> {t('নতুন ডিভাইস', 'Add Device')}</Link>} />
            <div className="flex gap-4 rounded-2xl border border-line p-3">
              <img src={IMG.station} alt="" className="w-32 h-28 rounded-xl object-cover" loading="lazy" />
              <div className="flex-1 min-w-0 text-sm">
                <p className="font-bold text-ink flex items-center gap-2">MatiSensor Pro <StatusPill status="online" /></p>
                <p className="text-ink-2 mt-1">{t('ডিভাইস আইডি', 'Device ID')}: <span className="font-mono">{devices[0]?.id}</span></p>
                <p className="text-ink-2">{t('শেষ সিঙ্ক', 'Last Sync')}: {t('৫ মিনিট আগে', '5 min ago')}</p>
                <p className="text-ink-2">{t('অবস্থান', 'Location')}: {t('প্লট ১ (আমন ধান)', 'Field 1 (Aman rice)')}</p>
                <Link to="/app/sensors" className="btn-outline !min-h-[32px] !text-xs mt-2">{t('ডিভাইস পরিচালনা', 'Manage Device')}</Link>
              </div>
            </div>
            <ul className="mt-3 space-y-2">
              {devices.slice(1).map((d) => (
                <li key={d.id} className="flex items-center justify-between rounded-xl border border-line px-3 py-2 text-sm">
                  <span className="text-ink">{t(d.name)} <span className="text-ink-3 font-mono text-xs">{d.id}</span></span>
                  <StatusPill status={d.online ? 'online' : 'offline'} />
                </li>
              ))}
            </ul>
          </Card>
          <Card className="card-pad lg:col-span-5">
            <CardHeader icon={Cloud} title={t('ডাটা সিঙ্ক ও ব্যাকআপ', 'Data Sync & Backup')} />
            <p className="text-sm text-ink-2">{t('আপনার ডাটা স্বয়ংক্রিয়ভাবে সিঙ্ক ও ব্যাকআপ হয়।', 'Your data is automatically synced and backed up.')}</p>
            <div className="mt-3 space-y-2">
              <Row icon={RefreshCw} title={t('স্বয়ংক্রিয় সিঙ্ক', 'Auto Sync')} right={<Toggle checked={autoSync} onChange={setAutoSync} label="Auto sync" />} />
              <Row icon={Lock} title={t('শেষ ব্যাকআপ', 'Last Backup')} hint={t('২৭ সেপ্টেম্বর ২০২৬, সকাল ১০:৩০', '27 Sep 2026, 10:30 AM')} />
            </div>
            <button onClick={() => toast(t('সিঙ্ক সম্পন্ন', 'Sync complete'))} className="btn-outline w-full mt-3">
              <RefreshCw className="w-4 h-4" /> {t('এখনই সিঙ্ক', 'Sync Now')}
            </button>
            <p className="text-[11px] text-ink-3 mt-3">{t('নোড প্রতি ১৫–৩০ মিনিটে পড়ে, বৃষ্টি বা দ্রুত পানি বাড়লে সাথে সাথে পাঠায় (MQTT over TLS)।', 'Nodes read every 15–30 min and upload immediately on rain or a rapid water rise (MQTT over TLS).')}</p>
          </Card>
        </div>
      )}

      {tab === 'notifications' && (
        <div className="space-y-5 animate-rise">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
            <Card className="card-pad">
              <CardHeader icon={Bell} title={t('বিজ্ঞপ্তি পছন্দ', 'Notification Preferences')} />
              <div className="space-y-1">
                {notificationPrefs.map((p) => (
                  <div key={p.key} className="flex items-center gap-3 py-2">
                    <span className="flex-1">
                      <span className="block text-sm font-medium text-ink">{t(p.label)}</span>
                      <span className="block text-xs text-ink-3">{t(p.hint)}</span>
                    </span>
                    <Toggle checked={notif[p.key]} onChange={(v) => setNotif((s) => ({ ...s, [p.key]: v }))} label={t(p.label)} />
                  </div>
                ))}
              </div>
            </Card>
            <Card className="card-pad">
              <CardHeader icon={HeartPulse} title={t('স্বাস্থ্য ও নিরাপত্তা', 'Health & Safety (Farmer Wellbeing)')} />
              <div className="space-y-1">
                {healthPrefs.map((p) => (
                  <div key={p.key} className="flex items-center gap-3 py-2.5">
                    <span className="flex-1 text-sm font-medium text-ink">{t(p.label)}</span>
                    <Toggle checked={health[p.key]} onChange={(v) => setHealth((s) => ({ ...s, [p.key]: v }))} label={t(p.label)} />
                  </div>
                ))}
              </div>
              <p className="mt-3 rounded-xl bg-brand-50 dark:bg-brand-900/40 text-brand-800 dark:text-brand-200 text-xs p-2.5">{t('আপনার স্বাস্থ্য গুরুত্বপূর্ণ। নিরাপদ থাকুন, স্মার্টভাবে চাষ করুন।', 'Your health matters. Stay safe, farm smart.')}</p>
            </Card>
            <Card className="card-pad">
              <CardHeader icon={Volume2} title={t('চ্যানেল ও সীমা', 'Channels & limits')} />
              <div className="space-y-1">
                {[
                  ['sms', t('এসএমএস সতর্কতা', 'SMS alerts')],
                  ['voiceDanger', t('বিপদ স্তরে স্বয়ংক্রিয় কল', 'Auto voice call at Danger')],
                  ['app', t('অ্যাপ বিজ্ঞপ্তি', 'App notifications')],
                ].map(([k, l]) => (
                  <div key={k} className="flex items-center gap-3 py-2.5">
                    <span className="flex-1 text-sm font-medium text-ink">{l}</span>
                    <Toggle checked={channels[k]} onChange={(v) => setChannels((s) => ({ ...s, [k]: v }))} label={l} />
                  </div>
                ))}
              </div>
              <label className="label mt-3">{t('দৈনিক সর্বোচ্চ সতর্কতা', 'Max alerts per day')}</label>
              <Select ariaLabel="Max alerts per day" value={cap} onChange={setCap} options={['2', '3', '5'].map((v) => ({ value: v, label: n(v) }))} />
              <p className="text-[11px] text-ink-3 mt-2">{t('বিপদ স্তরের সতর্কতা সবসময় আসবে। একটি ভুল ভয় দশটি শান্ত দিনের চেয়ে বেশি আস্থা নষ্ট করে।', 'Danger alerts always come through. One wrong scare costs more trust than ten quiet days earn.')}</p>
            </Card>
          </div>
          {SaveBar}
        </div>
      )}

      {tab === 'privacy' && (
        <div className="space-y-5 animate-rise">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
            <Card className="card-pad lg:col-span-7">
              <CardHeader icon={Shield} title={t('গোপনীয়তা', 'Privacy')} />
              <div className="space-y-1">
                {[
                  ['record', t('উন্নতির জন্য কল রেকর্ড করার অনুমতি', 'Allow call recording to improve service'), t('প্রতিটি কলের শুরুতে জানানো হয়; ৯ চেপে বন্ধ করা যায়', 'Announced at the start of every call; press 9 to opt out')],
                  ['shared', t('যৌথ-ফোন মোড', 'Shared-phone mode'), t('পরিবারের একাধিক কৃষক একই ফোন ব্যবহার করলে', 'For households where several farmers share one phone')],
                  ['anon', t('বেনামী ডাটা দিয়ে গবেষণায় সহায়তা', 'Help research with anonymised data'), t('জনস্বাস্থ্য কর্মকর্তাদের জন্য বেনামী সংস্পর্শ মানচিত্র', 'Anonymised exposure map for public-health officers')],
                ].map(([k, l, h]) => (
                  <div key={k} className="flex items-center gap-3 py-3 border-b border-line last:border-0">
                    <span className="flex-1">
                      <span className="block text-sm font-medium text-ink">{l}</span>
                      <span className="block text-xs text-ink-3">{h}</span>
                    </span>
                    <Toggle checked={privacy[k]} onChange={(v) => setPrivacy((s) => ({ ...s, [k]: v }))} label={l} />
                  </div>
                ))}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={exportData} className="btn-outline">
                  <Download className="w-4 h-4" /> {t('আমার ডাটা ডাউনলোড', 'Download my data')}
                </button>
                <Link to="/privacy" className="btn-ghost">{t('গোপনীয়তা নীতি', 'Privacy policy')}</Link>
              </div>
            </Card>
            <Card className="card-pad lg:col-span-5 border-red-200 dark:border-red-500/30">
              <CardHeader icon={Trash2} title={<span className="text-red-600">{t('অ্যাকাউন্ট মুছুন', 'Delete Account')}</span>} />
              <p className="text-sm text-ink-2">{t('আপনার অ্যাকাউন্ট ও সব সংশ্লিষ্ট ডাটা স্থায়ীভাবে মুছে যাবে। এটি ফেরানো যাবে না।', 'Permanently delete your account and all associated data. This action cannot be undone.')}</p>
              <button onClick={() => setDeleteOpen(true)} className="btn-danger w-full mt-4">
                {t('অ্যাকাউন্ট মুছুন', 'Delete Account')}
              </button>
            </Card>
          </div>
          {SaveBar}
        </div>
      )}

      {tab === 'language' && (
        <div className="space-y-5 animate-rise">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
            <Card className="card-pad">
              <CardHeader icon={Globe2} title={t('ভাষা ও অঞ্চল', 'Language & Region')} />
              <div className="space-y-4">
                <div>
                  <span className="label">{t('ইন্টারফেসের ভাষা', 'Interface Language')}</span>
                  <Select ariaLabel="Language" value={lang} onChange={setLang} options={[{ value: 'bn', label: 'বাংলা (Bangla)' }, { value: 'en', label: 'English' }]} />
                </div>
                <div>
                  <span className="label">{t('সময় অঞ্চল', 'Time Zone')}</span>
                  <Select ariaLabel="Time zone" value="dhaka" onChange={() => {}} options={[{ value: 'dhaka', label: 'Asia/Dhaka (GMT+6)' }]} />
                </div>
                <div>
                  <span className="label">{t('এককের ধরন', 'Unit System')}</span>
                  <Select ariaLabel="Units" value={units} onChange={setUnits} options={[{ value: 'local', label: t('স্থানীয় (বিঘা, শতক, মণ)', 'Local (bigha, shotok, maund)') }, { value: 'metric', label: t('মেট্রিক (হেক্টর, কেজি)', 'Metric (hectare, kg)') }]} />
                </div>
                <div>
                  <span className="label">{t('এআই কণ্ঠ', 'AI voice')}</span>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      ['female', t('নারী কণ্ঠ', 'Female voice')],
                      ['male', t('পুরুষ কণ্ঠ', 'Male voice')],
                    ].map(([v, l]) => (
                      <button key={v} onClick={() => setVoice(v)} aria-pressed={voice === v} className={`rounded-xl border min-h-[44px] text-sm font-medium transition ${voice === v ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200' : 'border-line text-ink-2'}`}>
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
            <Card className="card-pad">
              <CardHeader icon={Monitor} title={t('অ্যাপ পছন্দ', 'App Preferences')} />
              <div className="space-y-4">
                <div>
                  <span className="label">{t('থিম', 'Theme')}</span>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      ['light', Sun, t('লাইট', 'Light')],
                      ['dark', Moon, t('ডার্ক', 'Dark')],
                    ].map(([v, Icon, l]) => (
                      <button key={v} onClick={() => setTheme(v)} aria-pressed={theme === v} className={`rounded-xl border min-h-[44px] text-sm font-medium flex items-center justify-center gap-2 transition ${theme === v ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200' : 'border-line text-ink-2'}`}>
                        <Icon className="w-4 h-4" /> {l}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="label">{t('ড্যাশবোর্ড লেআউট', 'Dashboard Layout')}</span>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      ['compact', t('কমপ্যাক্ট', 'Compact')],
                      ['detailed', t('বিস্তারিত', 'Detailed')],
                    ].map(([v, l]) => (
                      <button key={v} onClick={() => setLayout(v)} aria-pressed={layout === v} className={`rounded-xl border min-h-[44px] text-sm font-medium transition ${layout === v ? 'border-brand-600 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200' : 'border-line text-ink-2'}`}>
                        {l}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="label">{t('ডাটা রিফ্রেশ হার', 'Data Refresh Rate')}</span>
                  <Select ariaLabel="Refresh rate" value={refresh} onChange={setRefresh} options={['1', '5', '15', '30'].map((v) => ({ value: v, label: `${t('প্রতি', 'Every')} ${n(v)} ${t('মিনিটে', 'minutes')}` }))} />
                </div>
              </div>
            </Card>
          </div>
          {SaveBar}
        </div>
      )}

      {tab === 'help' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 animate-rise">
          <Card className="card-pad lg:col-span-8">
            <CardHeader icon={HelpCircle} title={t('সাধারণ প্রশ্ন', 'Frequently asked questions')} />
            {[
              [t('মাটিবন্ধু ব্যবহার করতে কি টাকা লাগে?', 'Does MatiBondhu cost money?'), t('না। মিসড কল দিলে এআই আপনাকে কল ব্যাক করে — আপনার কোনো খরচ নেই। মূল সেবা অপারেটর/সিএসআর স্পনসরড।', 'No. Give a missed call and the AI calls you back — at no cost to you. The core service is operator/CSR sponsored.')],
              [t('স্মার্টফোন ছাড়া কি ব্যবহার করা যায়?', 'Can I use it without a smartphone?'), t('হ্যাঁ। যেকোনো ফোন (২জি ফিচার ফোনও) দিয়ে কল ও এসএমএস করা যায়।', 'Yes. Any phone — even a 2G feature phone — works for calls and SMS.')],
              [t('কীটনাশকের মাত্রা কোথা থেকে আসে?', 'Where do pesticide doses come from?'), t('বিশেষজ্ঞ-পর্যালোচিত যাচাইকৃত টেবিল থেকে (BRRI, BARI, DAE)। এআই কখনো মাত্রা বানায় না।', 'From an expert-reviewed, verified table (BRRI, BARI, DAE). The AI never invents doses.')],
              [t('সেন্সর না থাকলে কি কাজ করবে?', 'Does it work without a sensor?'), t('হ্যাঁ। আবহাওয়া, স্যাটেলাইট, মাটির মানচিত্র ও আপনার দেওয়া তথ্য দিয়ে কাজ করে — সেন্সর নির্ভুলতা বাড়ায়।', 'Yes. It uses weather, satellite, soil maps and what you tell it — a sensor just improves accuracy.')],
              [t('এআই নিশ্চিত না হলে কী হয়?', 'What if the AI is unsure?'), t('এটি অনুমান করে না — আপনাকে ১৬১২৩ বা উপ-সহকারী কৃষি কর্মকর্তার সাথে যুক্ত করে।', "It doesn't guess — it connects you to 16123 or your block agriculture officer.")],
            ].map(([q, a]) => (
              <Faq key={q} q={q} a={a} />
            ))}
          </Card>
          <Card className="card-pad lg:col-span-4">
            <CardHeader icon={Users} title={t('সহায়তা', 'Support')} />
            <div className="space-y-2">
              <a href="tel:16123" className="flex items-center gap-3 rounded-xl border border-line p-3 hover:bg-subtle">
                <IconBadge icon={Phone} tone="green" size="sm" />
                <span className="flex-1 text-sm font-medium text-ink">{t('কৃষি কল সেন্টার', 'Krishi Call Centre')}</span>
                <span className="font-bold text-ink num">{n(16123)}</span>
              </a>
              <Link to="/contact" className="flex items-center gap-3 rounded-xl border border-line p-3 hover:bg-subtle">
                <IconBadge icon={Mail} tone="green" size="sm" />
                <span className="flex-1 text-sm font-medium text-ink">{t('বার্তা পাঠান', 'Send a message')}</span>
                <ChevronRight className="w-4 h-4 text-ink-3" />
              </Link>
              <Link to="/how-it-works" className="flex items-center gap-3 rounded-xl border border-line p-3 hover:bg-subtle">
                <IconBadge icon={HelpCircle} tone="green" size="sm" />
                <span className="flex-1 text-sm font-medium text-ink">{t('কীভাবে কাজ করে', 'How it works')}</span>
                <ChevronRight className="w-4 h-4 text-ink-3" />
              </Link>
            </div>
          </Card>
        </div>
      )}

      {/* Edit profile */}
      <Modal open={profileOpen} onClose={() => setProfileOpen(false)} title={t('প্রোফাইল সম্পাদনা', 'Edit Profile')}>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setProfileOpen(false)
            toast(t('প্রোফাইল আপডেট হয়েছে', 'Profile updated'))
          }}
          className="space-y-4"
        >
          {[
            ['name', t('নাম', 'Name'), 'text', 'name'],
            ['phone', t('মোবাইল নম্বর', 'Phone'), 'tel', 'tel'],
            ['email', t('ইমেইল', 'Email'), 'email', 'email'],
          ].map(([k, l, type, ac]) => (
            <div key={k}>
              <label htmlFor={`p-${k}`} className="label">{l}</label>
              <input id={`p-${k}`} type={type} autoComplete={ac} className="input" value={profile[k]} onChange={(e) => setProfile((p) => ({ ...p, [k]: e.target.value }))} />
            </div>
          ))}
          <button className="btn-primary w-full">{t('সংরক্ষণ', 'Save')}</button>
        </form>
      </Modal>

      {/* Delete confirm */}
      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title={t('আপনি কি নিশ্চিত?', 'Are you sure?')} size="sm">
        <p className="text-sm text-ink-2">{t('নিশ্চিত করতে নিচে DELETE লিখুন।', 'Type DELETE below to confirm.')}</p>
        <input className="input mt-3 font-mono" value={deleteText} onChange={(e) => setDeleteText(e.target.value)} aria-label="Type DELETE" />
        <div className="grid grid-cols-2 gap-2 mt-4">
          <button onClick={() => setDeleteOpen(false)} className="btn-outline">{t('বাতিল', 'Cancel')}</button>
          <button
            disabled={deleteText !== 'DELETE'}
            onClick={() => {
              setDeleteOpen(false)
              setDeleteText('')
              toast(t('ডেমো: অ্যাকাউন্ট মোছা হয়নি (মক ডাটা)।', 'Demo: account not actually deleted (mock data).'), 'warning')
            }}
            className="btn-danger"
          >
            {t('মুছে ফেলুন', 'Delete')}
          </button>
        </div>
      </Modal>
    </div>
  )
}
