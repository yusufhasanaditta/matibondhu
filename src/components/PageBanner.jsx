import { IMG } from '../data/mock'

/**
 * Photo hero used at the top of every app screen (mockup: farmer in paddy,
 * white fade on the left holding the title).
 */
export default function PageBanner({ image = IMG.banner, position = '50% 38%', eyebrow, title, subtitle, note, icon: Icon, right, tall = false }) {
  return (
    <section className={`relative overflow-hidden rounded-3xl border border-line/60 shadow-card ${tall ? 'min-h-[210px]' : 'min-h-[168px]'} flex items-stretch`}>
      <div className="absolute inset-0 bg-white dark:bg-surface" />
      <div className="absolute inset-y-0 right-0 w-full sm:w-[64%]">
        <img src={image} alt="" className="w-full h-full object-cover" style={{ objectPosition: position }} />
        <div className="absolute inset-0 bg-gradient-to-r from-white via-white/40 to-transparent dark:from-surface dark:via-surface/50 sm:via-transparent sm:[background-image:linear-gradient(to_right,white,transparent_45%)] dark:sm:[background-image:linear-gradient(to_right,rgb(var(--surface)),transparent_45%)]" />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-brand-900/25 to-transparent" />
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full p-5 sm:p-7">
        <div className="flex items-start gap-4 max-w-xl">
          {Icon && (
            <span className="hidden sm:grid w-14 h-14 rounded-full bg-brand-600 text-white place-items-center shrink-0 shadow-lg ring-4 ring-white/70">
              <Icon className="w-7 h-7" />
            </span>
          )}
          <div>
            {eyebrow && <p className="text-brand-700 dark:text-brand-300 font-semibold text-sm sm:text-base">{eyebrow}</p>}
            <h1 className="font-display font-extrabold text-brand-800 dark:text-white text-[28px] sm:text-4xl leading-[1.15] text-balance">{title}</h1>
            {subtitle && <p className="mt-1.5 text-ink-2 text-sm sm:text-base max-w-lg">{subtitle}</p>}
            {note && <p className="mt-1 text-ink-3 text-xs sm:text-sm">{note}</p>}
          </div>
        </div>
        {right && <div className="shrink-0">{right}</div>}
      </div>
    </section>
  )
}
