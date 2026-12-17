import { Link } from 'react-router-dom'
import { useLang } from '../../context/AppContext'
import { LeafMark } from '../../components/ui'

export default function NotFound() {
  const { t, n } = useLang()
  return (
    <div className="min-h-dvh grid place-items-center px-6 text-center bg-page">
      <div>
        <LeafMark className="w-16 h-16 mx-auto" />
        <h1 className="mt-4 font-display text-6xl font-extrabold text-brand-800 dark:text-white">{n(404)}</h1>
        <p className="mt-2 text-ink-2">{t('দুঃখিত, এই পাতাটি খুঁজে পাওয়া যায়নি।', "Sorry, we couldn't find that page.")}</p>
        <div className="mt-6 flex gap-3 justify-center">
          <Link to="/" className="btn-primary">{t('হোমে ফিরুন', 'Go home')}</Link>
          <Link to="/app" className="btn-outline">{t('ড্যাশবোর্ড', 'Dashboard')}</Link>
        </div>
      </div>
    </div>
  )
}
