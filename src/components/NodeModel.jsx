import { useLang } from '../context/AppContext'

// Parts of the Lite/Full field node (proposal §7.1). Costs are indicative BDT planning ranges.
export const NODE_PARTS = {
  solar: { name: { bn: 'সোলার প্যানেল ও ব্যাটারি', en: 'Solar panel & battery' }, model: '5–10 W panel, Li-ion cells, protection board', cost: '1,500–3,000', why: { bn: 'বর্ষার মেঘলা আকাশেও চলার মতো মাপ; ব্যাটারি কমলে এসএমএস।', en: 'Sized for monsoon cloud cover; sends a low-battery SMS.' }, key: 'battery' },
  box: { name: { bn: 'নিয়ন্ত্রক বাক্স (ESP32 + মডেম)', en: 'Controller box (ESP32 + modem)' }, model: 'ESP32 · LTE Cat-1 modem · IP65 enclosure', cost: '4,100–7,500', why: { bn: 'সেন্সর পড়ে, ১৫–৩০ মিনিট পরপর পাঠায়, মাঝে ঘুমায়। বৃষ্টি বা পানি দ্রুত বাড়লে সাথে সাথে পাঠায়।', en: 'Reads sensors, uploads every 15–30 min and sleeps in between. Uploads immediately on rain or a fast water rise.' } },
  air: { name: { bn: 'বাতাসের সেন্সর (রেডিয়েশন শিল্ডে)', en: 'Air sensor (in radiation shield)' }, model: 'SHT31 / BME280', cost: '500–1,200', why: { bn: 'তাপ চাপ, রোগের আবহাওয়া, বাষ্পীভবন; চাপ কমা ঝড়ের সংকেত।', en: 'Heat stress, disease weather, evapotranspiration; falling pressure is a storm cue.' }, key: 'airTemp' },
  rain: { name: { bn: 'বৃষ্টি মাপক', en: 'Rain gauge' }, model: 'Tipping bucket, 0.2 mm', cost: '2,500–6,000', why: { bn: 'সেচ বাদ দেওয়া, স্প্রের সময় ঠিক করা, স্থানীয় বন্যা সংকেত।', en: 'Skip irrigation, time spraying, local flood signal.' }, key: 'rainfall' },
  tube: { name: { bn: 'পানির স্তর (AWD পাইপ)', en: 'Water level (AWD tube)' }, model: 'JSN-SR04T ultrasonic', cost: '800–1,500', why: { bn: 'ধানের AWD পাইপ, খাল বা পুকুরের স্তর, স্থানীয় বন্যা ট্রিগার।', en: 'Paddy AWD tube, canal or pond level, local flood trigger.' }, key: 'waterLevel' },
  m15: { name: { bn: 'মাটির আর্দ্রতা · ১৫ সেমি', en: 'Soil moisture · 15 cm' }, model: 'Sealed capacitive probe', cost: '500–1,000', why: { bn: 'সেচের মূল সংকেত। মাটির ধরন অনুযায়ী ক্যালিব্রেট করুন।', en: 'Core irrigation signal. Calibrate per soil type against oven-dried samples.' }, key: 'moisture' },
  m30: { name: { bn: 'মাটির আর্দ্রতা · ৩০ সেমি', en: 'Soil moisture · 30 cm' }, model: 'Sealed capacitive probe', cost: '500–1,000', why: { bn: 'গভীর মূলাঞ্চলের পানি — দুই গভীরতায় মাপলে ভুল কম।', en: 'Deeper root-zone water — two depths reduce mistakes.' }, key: 'moisture2' },
  temp: { name: { bn: 'মাটির তাপমাত্রা', en: 'Soil temperature' }, model: 'DS18B20 waterproof', cost: '200–400', why: { bn: 'অঙ্কুরোদগম, মূলের কাজ ও রোগ ঝুঁকি।', en: 'Germination, root activity and disease risk.' }, key: 'soilTemp' },
  probe: { name: { bn: 'মাটির EC · pH · NPK', en: 'Soil EC · pH · NPK' }, model: 'RS485 multi-parameter probe (Full node)', cost: '8,000–15,000', why: { bn: 'উপকূলে লবণাক্ততাই ফসল ঠিক করে। কম দামের NPK প্রোব ল্যাব-নির্ভুল নয় — মাটি পরীক্ষার সাথে মিলিয়ে নিন।', en: 'In coastal districts salinity decides the crop. Low-cost NPK probes are not lab-accurate — combine with an SRDI soil test.' }, key: 'ec' },
}

const lerp = (a, b, t) => Math.round(a + (b - a) * t)
function soilColor(m) {
  const t = Math.max(0, Math.min(1, (m - 15) / 75))
  return `rgb(${lerp(196, 92, t)} ${lerp(160, 62, t)} ${lerp(112, 32, t)})`
}

function Hotspot({ id, x, y, selected, onSelect, label }) {
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={selected === id}
      onClick={() => onSelect(id)}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(id))}
      className="cursor-pointer outline-none group"
    >
      <circle cx={x} cy={y} r="22" fill="transparent" />
      <circle cx={x} cy={y} r="9" className={`transition ${selected === id ? 'fill-brand-600' : 'fill-white group-hover:fill-brand-100 group-focus-visible:fill-brand-200'}`} stroke="#17773F" strokeWidth="2.5" />
      {selected === id && <circle cx={x} cy={y} r="9" fill="none" stroke="#23894A" strokeWidth="2" className="animate-ring origin-center [transform-box:fill-box]" />}
    </g>
  )
}

function Pill({ x, y, text, anchor = 'start', warn = false }) {
  const w = Math.max(44, text.length * 7.2 + 14)
  const rx = anchor === 'end' ? x - w : x
  return (
    <g pointerEvents="none">
      <rect x={rx} y={y - 12} width={w} height={22} rx="11" className={warn ? 'fill-amber-100 stroke-amber-500' : 'fill-surface stroke-line'} strokeWidth="1" />
      <text x={rx + w / 2} y={y + 3.5} textAnchor="middle" className={`text-[11.5px] font-semibold num ${warn ? 'fill-amber-800' : 'fill-ink'}`}>
        {text}
      </text>
    </g>
  )
}

/** Interactive cross-section of the field node. `v` = live sensor values. */
export default function NodeModel({ v, selected, onSelect, online = true }) {
  const { t, n } = useLang()
  const PX = 6 // px per cm below ground
  const G = 300 // ground line
  const wl = Math.max(-22, Math.min(10, v.waterLevel ?? -8))
  const tubeWaterY = G - wl * PX
  const flooded = wl > 0
  const raining = (v.rainfall ?? 0) > 0
  const m2 = v.moisture2 ?? Math.min(100, (v.moisture ?? 60) + 6)
  const fmt = (x, dp = 0) => n(Number(x ?? 0).toFixed(dp))

  return (
    <svg viewBox="0 0 600 520" className="w-full h-auto select-none" role="group" aria-label={t('মাঠ সেন্সর নোডের ইন্টারঅ্যাকটিভ মডেল', 'Interactive model of the field sensor node')}>
      <defs>
        <linearGradient id="nm-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={raining ? '#9fb3c4' : '#cfe9f6'} />
          <stop offset="1" stopColor={raining ? '#c9d4dc' : '#eef8f1'} />
        </linearGradient>
        <linearGradient id="nm-soil-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={soilColor(v.moisture ?? 60)} />
          <stop offset="1" stopColor={soilColor(m2)} />
        </linearGradient>
        <linearGradient id="nm-panel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1e3a8a" />
          <stop offset="1" stopColor="#3b82f6" />
        </linearGradient>
        <pattern id="nm-grid" width="18" height="18" patternUnits="userSpaceOnUse">
          <path d="M18 0H0V18" fill="none" stroke="#ffffff" strokeOpacity=".25" strokeWidth="1" />
        </pattern>
      </defs>

      {/* Sky & cloud uplink */}
      <rect width="600" height={G} fill="url(#nm-sky)" />
      <g transform="translate(40 28)">
        <path d="M18 34h62a16 16 0 0 0 0-32 22 22 0 0 0-42-6A16 16 0 0 0 18 34z" fill="#fff" stroke="#9ec9ad" strokeWidth="1.5" />
        <text x="48" y="25" textAnchor="middle" className="text-[11px] font-bold fill-brand-700">{t('ক্লাউড এআই', 'Cloud AI')}</text>
      </g>
      {online && (
        <g fill="none" stroke="#23894A" strokeWidth="2" strokeLinecap="round" opacity=".8">
          <path d="M150 62 Q 230 70 292 140" strokeDasharray="4 7" className="animate-[dash_1.2s_linear_infinite]" />
        </g>
      )}
      {raining &&
        Array.from({ length: 26 }).map((_, i) => (
          <line key={i} x1={(i * 53) % 600} y1={(i * 37) % 260} x2={((i * 53) % 600) - 4} y2={((i * 37) % 260) + 12} stroke="#5b8db8" strokeWidth="1.5" strokeLinecap="round" className="animate-[rain_0.8s_linear_infinite]" style={{ animationDelay: `${(i % 7) * 0.11}s` }} />
        ))}

      {/* Crop row */}
      {Array.from({ length: 9 }).map((_, i) => {
        const x = 30 + i * 30 + (i > 4 ? 300 : 0)
        if (x > 250 && x < 560) return null
        return <path key={i} d={`M${x} ${G} q -6 -26 -14 -40 M${x} ${G} q 2 -30 6 -46 M${x} ${G} q 8 -22 16 -32`} stroke="#4FA968" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      })}

      {/* Standing water */}
      {flooded && <rect x="0" y={G - wl * PX} width="600" height={wl * PX} fill="#60a5fa" opacity=".45" />}

      {/* Soil cross-section */}
      <rect x="0" y={G} width="600" height={520 - G} fill="url(#nm-soil-top)" />
      <rect x="0" y={G} width="600" height={520 - G} fill="url(#nm-grid)" opacity=".35" />
      {[15, 30].map((cm) => (
        <g key={cm}>
          <line x1="0" x2="600" y1={G + cm * PX} y2={G + cm * PX} stroke="#fff" strokeOpacity=".35" strokeDasharray="3 6" />
          <text x="8" y={G + cm * PX - 4} className="text-[10px] fill-white/80 font-semibold">{n(cm)} {t('সেমি', 'cm')}</text>
        </g>
      ))}
      <line x1="0" x2="600" y1={G} y2={G} stroke="#5E4414" strokeWidth="2" />

      {/* Pole + cables */}
      <rect x="296" y="56" width="8" height={G - 40} rx="3" fill="#94a3b8" />
      <g fill="none" stroke="#334155" strokeWidth="1.6" opacity=".7">
        <path d={`M290 230 C 250 260 150 270 140 ${G + 15 * PX - 30}`} />
        <path d={`M292 232 C 260 270 190 280 186 ${G + 30 * PX - 30}`} />
        <path d={`M294 232 C 280 270 240 280 234 ${G + 15 * PX - 40}`} />
        <path d={`M306 232 C 330 270 370 280 372 ${G + 18 * PX - 40}`} />
        <path d="M310 210 C 400 200 470 215 500 240" />
        <path d="M310 190 C 360 185 400 190 420 205" />
      </g>

      {/* Solar panel */}
      <g transform="rotate(-18 300 70)">
        <rect x="236" y="54" width="128" height="34" rx="3" fill="url(#nm-panel)" stroke="#1e293b" strokeWidth="1.5" />
        {[0, 1, 2, 3].map((i) => <line key={i} x1={268 + i * 32} x2={268 + i * 32} y1="54" y2="88" stroke="#93c5fd" strokeOpacity=".5" />)}
      </g>

      {/* Air sensor in radiation shield */}
      <line x1="300" x2="222" y1="128" y2="128" stroke="#94a3b8" strokeWidth="4" />
      {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx="210" cy={110 + i * 8} rx="22" ry="5" fill="#f8fafc" stroke="#94a3b8" />)}

      {/* Controller box */}
      <rect x="268" y="150" width="64" height="86" rx="8" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
      <rect x="278" y="162" width="44" height="30" rx="3" fill="#0f172a" />
      <text x="300" y="181" textAnchor="middle" className="text-[9px] font-bold fill-emerald-300">ESP32</text>
      <rect x="278" y="198" width="44" height="12" rx="2" fill="#334155" />
      <text x="300" y="207" textAnchor="middle" className="text-[7px] fill-slate-200">LTE · Wi-Fi</text>
      <circle cx="318" cy="224" r="4" className={online ? 'fill-emerald-500 animate-blink' : 'fill-red-500'} />
      <line x1="326" y1="150" x2="334" y2="128" stroke="#475569" strokeWidth="2" />

      {/* Rain gauge */}
      <rect x="416" y="208" width="8" height={G - 208} fill="#94a3b8" />
      <path d="M400 176 h40 l-6 30 h-28 z" fill="#f1f5f9" stroke="#64748b" strokeWidth="1.5" />

      {/* AWD tube with ultrasonic sensor and water inside */}
      <rect x="488" y={G - 46} width="26" height={46 + 22 * PX} fill="#fff" fillOpacity=".25" stroke="#e2e8f0" strokeWidth="2" />
      <rect x="489" y={Math.max(G - 46, tubeWaterY)} width="24" height={G + 22 * PX - Math.max(G - 46, tubeWaterY)} fill="#3b82f6" opacity=".55" className="transition-all duration-700" />
      {Array.from({ length: 6 }).map((_, i) => <circle key={i} cx={i % 2 ? 507 : 495} cy={G + 20 + i * 20} r="2" fill="#475569" />)}
      <rect x="482" y={G - 62} width="38" height="16" rx="3" fill="#1e293b" />
      <circle cx="494" cy={G - 54} r="4" fill="#94a3b8" />
      <circle cx="508" cy={G - 54} r="4" fill="#94a3b8" />
      <line x1="501" x2="501" y1={G - 46} y2={tubeWaterY} stroke="#22c55e" strokeDasharray="2 4" strokeWidth="1.5" />
      <line x1="470" x2="530" y1={G + 15 * PX} y2={G + 15 * PX} stroke="#ef4444" strokeWidth="1.5" strokeDasharray="5 3" />
      <text x="534" y={G + 15 * PX + 4} className="text-[10px] font-bold fill-red-100">AWD −15</text>

      {/* Probes */}
      <rect x="134" y={G - 6} width="12" height={15 * PX + 6} rx="3" fill="#0f172a" />
      <rect x="180" y={G - 6} width="12" height={30 * PX + 6} rx="3" fill="#0f172a" />
      <rect x="231" y={G - 4} width="6" height={15 * PX - 10} rx="3" fill="#cbd5e1" />
      <g>
        <rect x="364" y={G - 8} width="18" height="26" rx="4" fill="#475569" />
        {[0, 1, 2].map((i) => <rect key={i} x={366 + i * 6} y={G + 18} width="2.5" height={18 * PX - 30} fill="#cbd5e1" />)}
      </g>

      {/* Live value pills */}
      <Pill x={240} y={98} text={`${fmt(v.airTemp)}°C · ${fmt(v.humidity)}%`} anchor="end" />
      <Pill x={446} y={170} text={`${fmt(v.rainfall, 1)} mm`} />
      <Pill x={528} y={G - 76} text={`${fmt(wl)} cm`} warn={wl <= -15} />
      <Pill x={100} y={G + 15 * PX - 8} text={`${fmt(v.moisture)}%`} anchor="end" warn={(v.moisture ?? 60) < 40} />
      <Pill x={204} y={G + 30 * PX - 8} text={`${fmt(m2)}%`} warn={m2 < 40} />
      <Pill x={244} y={G + 40} text={`${fmt(v.soilTemp, 1)}°C`} />
      <Pill x={390} y={G + 60} text={`EC ${fmt(v.ec, 1)} · pH ${fmt(v.ph, 1)}`} warn={(v.ec ?? 1) > 4} />
      <Pill x={340} y={150} text={`${fmt(v.battery ?? 88)}%`} />

      {/* Hotspots */}
      {[
        ['solar', 300, 66],
        ['box', 300, 236],
        ['air', 210, 126],
        ['rain', 420, 176],
        ['tube', 501, G - 70],
        ['m15', 140, G + 15 * PX],
        ['m30', 186, G + 30 * PX],
        ['temp', 234, G + 15 * PX - 14],
        ['probe', 373, G + 18 * PX - 10],
      ].map(([id, x, y]) => (
        <Hotspot key={id} id={id} x={x} y={y} selected={selected} onSelect={onSelect} label={t(NODE_PARTS[id].name)} />
      ))}
    </svg>
  )
}
