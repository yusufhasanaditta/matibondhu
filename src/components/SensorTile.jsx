import { Droplets, FlaskConical, Gauge, Sun, Thermometer, Waves, Wind, CloudRain } from 'lucide-react'
import { useLang } from '../context/AppContext'
import { sensorMeta } from '../data/mock'
import { sensorStatus } from '../hooks/useSensors'
import { IconBadge, StatusPill } from './ui'

export const SENSOR_ICON = {
  moisture: [Droplets, 'sky'],
  soilTemp: [Thermometer, 'red'],
  ph: [FlaskConical, 'green'],
  humidity: [Wind, 'sky'],
  light: [Sun, 'amber'],
  rainfall: [CloudRain, 'blue'],
  ec: [Gauge, 'violet'],
  waterLevel: [Waves, 'sky'],
}

/** Compact reading tile. layout: 'stack' (mockup grid) | 'row' (list style) */
export default function SensorTile({ k, value, layout = 'stack', short = false }) {
  const { t, n } = useLang()
  const meta = sensorMeta[k]
  const [Icon, tone] = SENSOR_ICON[k]
  const status = sensorStatus(k, value)
  const display = `${n(value)}${meta.unit === '%' || meta.unit === '°C' ? meta.unit : ''}`

  if (layout === 'row') {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
        <IconBadge icon={Icon} tone={tone} variant="soft" size="sm" />
        <div className="min-w-0">
          <div className="text-xs text-ink-2 truncate">{t(meta.label)}</div>
          <div className="font-bold text-lg text-ink num leading-tight">
            {display}
            {meta.unit && meta.unit !== '%' && meta.unit !== '°C' && <span className="text-xs font-medium text-ink-3 ml-1">{meta.unit}</span>}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center text-center gap-1.5 rounded-2xl border border-line bg-surface px-2 py-3.5 transition hover:shadow-card">
      <IconBadge icon={Icon} tone={tone} variant="soft" size="sm" />
      <div className="text-[11px] sm:text-xs text-ink-2 leading-tight min-h-[2em] flex items-center">{short ? t(meta.short) : t(meta.label)}</div>
      <div className="font-bold text-xl text-ink num leading-none">{display}</div>
      <StatusPill status={status} />
    </div>
  )
}
