// Transparent decision rules from the proposal (section 8), small enough for an
// agronomist to review. Numbers here are planning defaults, not field-calibrated.

export const SHOTOK_M2 = 40.47 // 1 shotok (decimal) ≈ 40.47 m²

export const CROPS = {
  rice: { label: { bn: 'ধান (AWD)', en: 'Rice (AWD)' }, zr: 0.3, p: 0.2, kc: [1.05, 1.1, 1.2, 1.2, 1.2, 0.9] },
  tomato: { label: { bn: 'টমেটো', en: 'Tomato' }, zr: 0.7, p: 0.4, kc: [0.6, 0.6, 0.85, 1.15, 1.15, 0.8] },
  brinjal: { label: { bn: 'বেগুন', en: 'Brinjal' }, zr: 0.7, p: 0.45, kc: [0.6, 0.6, 0.85, 1.05, 1.05, 0.9] },
  potato: { label: { bn: 'আলু', en: 'Potato' }, zr: 0.4, p: 0.35, kc: [0.5, 0.5, 0.8, 1.15, 1.15, 0.75] },
}

// Available water between field capacity and wilting point (m³/m³).
export const SOILS = {
  sandy: { label: { bn: 'বেলে', en: 'Sandy' }, aw: 0.1 },
  loam: { label: { bn: 'দোআঁশ', en: 'Loam' }, aw: 0.16 },
  clay: { label: { bn: 'এঁটেল', en: 'Clay' }, aw: 0.2 },
}

export const STAGES = [
  { bn: 'বীজতলা', en: 'Seedbed' },
  { bn: 'রোপণ', en: 'Transplant' },
  { bn: 'কুশি', en: 'Tillering' },
  { bn: 'থোড়', en: 'Panicle' },
  { bn: 'ফুল', en: 'Flowering' },
  { bn: 'পাকা', en: 'Ripening' },
]

const r1 = (x) => Math.round(x * 10) / 10

/**
 * Irrigation advisor.
 * moisture: sensor reading as % of field capacity (100 = field capacity, 0 = wilting point)
 * waterLevel: AWD tube level in cm relative to the soil surface (negative = below)
 * et0: reference evapotranspiration mm/day; rain48: forecast rain mm in the next 48 h
 * flow: pump flow in litres/second
 */
export function irrigationAdvice({ crop = 'rice', stage = 3, soil = 'loam', moisture, waterLevel, et0 = 4.5, rain48 = 0, area = 40, flow = 8 }) {
  const c = CROPS[crop] ?? CROPS.rice
  const kc = c.kc[stage] ?? 1
  const etc = r1(kc * et0)
  const peff = rain48 > 5 ? r1(0.8 * rain48) : 0
  const areaM2 = area * SHOTOK_M2
  const pumpMinutes = (mm) => Math.max(5, Math.round((mm * areaM2) / flow / 60))
  const why = []

  if (crop === 'rice') {
    // Alternate wetting and drying: re-flood when the tube shows ~15 cm below the surface.
    const threshold = -15
    why.push({ k: 'awd', text: { bn: `AWD নিয়ম: পানি মাটির ${Math.abs(threshold)} সেমি নিচে নামলে আবার সেচ`, en: `AWD rule: re-flood when water falls ${Math.abs(threshold)} cm below the surface` } })
    why.push({ k: 'level', text: { bn: `পাইপে এখন পানি: ${r1(waterLevel)} সেমি`, en: `Water tube now reads ${r1(waterLevel)} cm` } })
    if (stage === 4) {
      // Keep standing water around flowering.
      if (waterLevel < 2) {
        const mm = r1(Math.max(20, (3 - waterLevel) * 10))
        why.push({ k: 'flower', text: { bn: 'ফুল আসার সময় AWD বন্ধ — ৩–৫ সেমি পানি রাখুন', en: 'AWD paused at flowering — keep 3–5 cm standing water' } })
        return { action: 'irrigate', when: 'today', mm, minutes: pumpMinutes(mm), etc, peff, why }
      }
      why.push({ k: 'flower', text: { bn: 'ফুল আসার সময় পানি ঠিক আছে', en: 'Standing water is right for flowering' } })
      return { action: 'ok', etc, peff, why }
    }
    if (stage === 5) {
      why.push({ k: 'ripen', text: { bn: 'পাকার ২ সপ্তাহ আগে পানি সরিয়ে দিন', en: 'Drain about two weeks before harvest' } })
      return waterLevel > 0 ? { action: 'drain', etc, peff, why } : { action: 'ok', etc, peff, why }
    }
    if (waterLevel > threshold) {
      // Water leaves the field by crop use (ETc) plus seepage/percolation (~4 mm/day on puddled clay-loam).
      const PERC = 4
      const days = Math.max(1, Math.round(((waterLevel - threshold) * 10) / (etc + PERC)))
      why.push({ k: 'wait', text: { bn: `ETc ${etc} + চুইয়ে যাওয়া ${PERC} মিমি/দিন হারে প্রায় ${days} দিনে সীমায় পৌঁছাবে`, en: `At ETc ${etc} + ${PERC} mm/day seepage it reaches the threshold in about ${days} day(s)` } })
      return { action: 'wait', days, etc, peff, why }
    }
    const mm = r1((5 - waterLevel) * 10) // refill to +5 cm, 1 cm = 10 mm
    if (peff >= mm * 0.6) {
      why.push({ k: 'rain', text: { bn: `৪৮ ঘণ্টায় কার্যকর বৃষ্টি ~${peff} মিমি — সেচ বাদ দিন`, en: `~${peff} mm effective rain due in 48 h — skip irrigation` } })
      return { action: 'skip', mm, etc, peff, why }
    }
    why.push({ k: 'refill', text: { bn: `+৫ সেমি পর্যন্ত ভরাতে ~${mm} মিমি পানি`, en: `About ${mm} mm needed to refill to +5 cm` } })
    return { action: 'irrigate', when: 'tomorrow-6am', mm, minutes: pumpMinutes(mm), etc, peff, why }
  }

  // FAO-56 root-zone water balance for upland crops.
  const s = SOILS[soil] ?? SOILS.loam
  const taw = r1(s.aw * c.zr * 1000)
  const raw = r1(c.p * taw)
  const dr = r1(Math.max(0, (1 - Math.min(100, moisture) / 100) * taw))
  why.push({ k: 'etc', text: { bn: `ETc = Kc × ET₀ = ${kc} × ${et0} = ${etc} মিমি/দিন`, en: `ETc = Kc × ET₀ = ${kc} × ${et0} = ${etc} mm/day` } })
  why.push({ k: 'taw', text: { bn: `TAW ${taw} মিমি, RAW (p=${c.p}) ${raw} মিমি`, en: `TAW ${taw} mm, RAW (p=${c.p}) ${raw} mm` } })
  why.push({ k: 'dr', text: { bn: `মূলাঞ্চলে ঘাটতি Dr ≈ ${dr} মিমি`, en: `Root-zone depletion Dr ≈ ${dr} mm` } })
  if (dr < raw) {
    const days = Math.max(1, Math.floor((raw - dr) / Math.max(etc, 0.5)))
    return { action: 'wait', days, etc, peff, taw, raw, dr, why }
  }
  if (peff >= dr) {
    why.push({ k: 'rain', text: { bn: `৪৮ ঘণ্টার বৃষ্টি (~${peff} মিমি) ঘাটতি পূরণ করবে`, en: `Forecast rain (~${peff} mm) covers the deficit` } })
    return { action: 'skip', mm: dr, etc, peff, taw, raw, dr, why }
  }
  const mm = r1(dr - peff)
  return { action: 'irrigate', when: 'tomorrow-6am', mm, minutes: pumpMinutes(mm), etc, peff, taw, raw, dr, why }
}

/** Spray-Safe weather window. */
export function sprayWindow({ wind = 8, rainProb6h = 20, airTemp = 30 }) {
  const reasons = []
  if (wind > 15) reasons.push({ bn: 'বাতাস বেশি — স্প্রে উড়ে যাবে', en: 'Wind too strong — spray will drift' })
  if (rainProb6h >= 50) reasons.push({ bn: '৬ ঘণ্টার মধ্যে বৃষ্টির সম্ভাবনা — ধুয়ে যাবে', en: 'Rain likely within 6 h — it will wash off' })
  if (airTemp > 34) reasons.push({ bn: 'খুব গরম — ভোরে বা বিকেলে স্প্রে করুন', en: 'Too hot — spray early morning or late afternoon' })
  return { ok: reasons.length === 0, reasons }
}

/** Crop/variety fit, ranked with reasons a farmer can repeat (salinity first). */
export function cropFit({ ec = 1.2, ph = 6.5, moisture = 60 }) {
  const options = [
    { name: { bn: 'বোরো ধান — BRRI dhan89', en: 'Boro rice — BRRI dhan89' }, base: 88, ecMax: 3, phMin: 5.5, phMax: 7.5, wet: true },
    { name: { bn: 'লবণসহিষ্ণু বোরো — BRRI dhan47', en: 'Salt-tolerant boro — BRRI dhan47' }, base: 80, ecMax: 8, phMin: 5.5, phMax: 8, wet: true },
    { name: { bn: 'সরিষা — BARI Sarisha-14', en: 'Mustard — BARI Sarisha-14' }, base: 82, ecMax: 4, phMin: 5.8, phMax: 7.5, wet: false },
    { name: { bn: 'আলু — BARI Alu-25', en: 'Potato — BARI Alu-25' }, base: 76, ecMax: 2.5, phMin: 5.0, phMax: 6.8, wet: false },
    { name: { bn: 'সূর্যমুখী', en: 'Sunflower' }, base: 70, ecMax: 6, phMin: 6, phMax: 8, wet: false },
  ]
  return options
    .map((o) => {
      let score = o.base
      const reasons = []
      if (ec > o.ecMax) {
        score -= 35
        reasons.push({ bn: `লবণাক্ততা ${ec} dS/m — সহ্যসীমার বেশি`, en: `Salinity ${ec} dS/m is above its tolerance` })
      } else if (ec > 4 && o.ecMax >= 6) {
        score += 12
        reasons.push({ bn: `লবণাক্ত মাটিতে টিকে থাকে (EC ${ec})`, en: `Survives saline soil (EC ${ec})` })
      }
      if (ph < o.phMin || ph > o.phMax) {
        score -= 12
        reasons.push({ bn: `pH ${ph} আদর্শ সীমার বাইরে`, en: `pH ${ph} outside its ideal range` })
      } else reasons.push({ bn: `pH ${ph} উপযুক্ত`, en: `pH ${ph} suits it` })
      if (o.wet && moisture < 40) {
        score -= 10
        reasons.push({ bn: 'সেচের পানি বেশি লাগবে', en: 'Will need more irrigation water' })
      }
      if (!o.wet && moisture > 85) {
        score -= 10
        reasons.push({ bn: 'জলাবদ্ধতার ঝুঁকি', en: 'Risk of waterlogging' })
      }
      return { ...o, score: Math.max(5, Math.min(99, score)), reasons }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
}
