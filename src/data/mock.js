// Realistic mock data for MatiBondhu. Every text field is bilingual { bn, en }.
// Swap `src/services/api.js` to real endpoints later — the shapes here are the contract.

export const IMG = {
  heroLanding: '/images/paddy-harvest.jpg',
  banner: '/images/paddy-harvest.jpg',
  wideField: '/images/hero-farmer.jpg',
  farmerClose: '/images/farmer-field.jpg',
  sowing: '/images/farmer-sowing.jpg',
  village: '/images/farmers-life.jpg',
  threshing: '/images/agri-field.jpg',
  cow: '/images/farmer-cow.jpg',
  spraying: '/images/spraying.jpg',
  flood: '/images/flood.jpg',
  planthopper: '/images/planthopper.jpg',
  storm: '/images/storm-field.jpg',
  panicle: '/images/rice-panicle.jpg',
  station: '/images/weather-station.jpg',
}

export const user = {
  name: { bn: 'রহিম উদ্দিন', en: 'Rahim Uddin' },
  role: { bn: 'কৃষক', en: 'Farmer' },
  phone: '+880 1712 345678',
  email: 'rahimuddin@gmail.com',
  location: { bn: 'নরসিংদী, ঢাকা, বাংলাদেশ', en: 'Narsingdi, Dhaka, Bangladesh' },
  union: { bn: 'চরদিঘলদী ইউনিয়ন', en: 'Chardighaldi Union' },
  avatarInitials: 'RU',
  tier: 2,
  plan: { bn: 'প্রিমিয়াম প্ল্যান', en: 'Premium Plan' },
}

export const farms = [
  { id: 'farm-1', name: { bn: 'আমার খামার ১', en: 'My Farm 1' }, location: { bn: 'নরসিংদী, বাংলাদেশ', en: 'Narsingdi, Bangladesh' } },
  { id: 'farm-2', name: { bn: 'আমার খামার ২', en: 'My Farm 2' }, location: { bn: 'শিবপুর, নরসিংদী', en: 'Shibpur, Narsingdi' } },
]

// Polygons roughly over paddy land near Narsingdi (lat, lng).
export const fields = [
  {
    id: 'f1',
    farmId: 'farm-1',
    name: { bn: 'প্লট ১', en: 'Field 1' },
    crop: { bn: 'আমন ধান', en: 'Aman Rice' },
    variety: 'BRRI dhan87',
    area: 1.2,
    status: 'healthy',
    color: '#4ade80',
    polygon: [
      [23.93455, 90.71745],
      [23.93505, 90.71905],
      [23.93395, 90.71955],
      [23.93345, 90.71795],
    ],
  },
  {
    id: 'f2',
    farmId: 'farm-1',
    name: { bn: 'প্লট ২', en: 'Field 2' },
    crop: { bn: 'টমেটো', en: 'Tomato' },
    variety: 'BARI Tomato-15',
    area: 1.1,
    status: 'good',
    color: '#facc15',
    polygon: [
      [23.93325, 90.71985],
      [23.93375, 90.72125],
      [23.93275, 90.72165],
      [23.93225, 90.72025],
    ],
  },
  {
    id: 'f3',
    farmId: 'farm-1',
    name: { bn: 'প্লট ৩', en: 'Field 3' },
    crop: { bn: 'বেগুন', en: 'Brinjal' },
    variety: 'BARI Begun-8',
    area: 1.2,
    status: 'watch',
    color: '#fb923c',
    polygon: [
      [23.93195, 90.71765],
      [23.93245, 90.71915],
      [23.93135, 90.71955],
      [23.93085, 90.71805],
    ],
  },
]

export const mainCrop = {
  name: { bn: 'ধান (আমন)', en: 'Rice (Aman)' },
  latin: 'Aman Rice · BRRI dhan87',
  stage: { bn: 'থোড় আসার পর্যায়', en: 'Panicle initiation' },
  stageIndex: 3,
  stages: [
    { bn: 'বীজতলা', en: 'Seedbed' },
    { bn: 'রোপণ', en: 'Transplant' },
    { bn: 'কুশি', en: 'Tillering' },
    { bn: 'থোড়', en: 'Panicle' },
    { bn: 'ফুল', en: 'Flowering' },
    { bn: 'পাকা', en: 'Ripening' },
  ],
  planted: { bn: '২০ জুলাই ২০২৬', en: '20 Jul 2026' },
  harvest: { bn: 'নভেম্বর ২০২৬ (প্রায়)', en: 'Nov 2026 (approx.)' },
  daysSincePlanting: 69,
}

export const farmStats = {
  totalLand: 3.5,
  landDelta: 0.5,
  crops: { bn: 'ধান, টমেটো, বেগুন', en: 'Rice, Tomato, Brinjal' },
  cropCount: 3,
  devices: 4,
  devicesOffline: 1,
  soilHealth: { bn: 'ভালো', en: 'Good' },
  npk: { ph: 6.5, n: 72, p: 48, k: 60 },
}

/* ------------------------------ Sensors ------------------------------ */
export const sensorBase = {
  moisture: 68,
  soilTemp: 28,
  ph: 6.5,
  humidity: 72,
  light: 72,
  rainfall: 0,
  ec: 1.2,
  waterLevel: -8, // cm relative to soil surface (AWD tube)
  airTemp: 31,
  pressure: 1006,
  n: 72,
  p: 48,
  k: 60,
}

export const sensorMeta = {
  moisture: { unit: '%', label: { bn: 'মাটির আর্দ্রতা', en: 'Soil Moisture' }, short: { bn: 'আর্দ্রতা', en: 'Moisture' }, optimal: [60, 80], color: 'sky' },
  soilTemp: { unit: '°C', label: { bn: 'মাটির তাপমাত্রা', en: 'Soil Temperature' }, short: { bn: 'তাপমাত্রা', en: 'Temp' }, optimal: [20, 32], color: 'red' },
  ph: { unit: '', label: { bn: 'পিএইচ মাত্রা', en: 'pH Level' }, short: { bn: 'pH', en: 'pH' }, optimal: [6.0, 7.0], color: 'green' },
  humidity: { unit: '%', label: { bn: 'বায়ুর আর্দ্রতা', en: 'Air Humidity' }, short: { bn: 'বায়ু আর্দ্রতা', en: 'Humidity' }, optimal: [50, 80], color: 'sky' },
  light: { unit: '%', label: { bn: 'আলোর মাত্রা', en: 'Light Level' }, short: { bn: 'আলো', en: 'Light' }, optimal: [50, 90], color: 'amber' },
  rainfall: { unit: 'mm', label: { bn: 'বৃষ্টিপাত', en: 'Rainfall' }, short: { bn: 'বৃষ্টি', en: 'Rain' }, optimal: [0, 50], color: 'sky' },
  ec: { unit: 'dS/m', label: { bn: 'মাটির লবণাক্ততা (EC)', en: 'Soil EC' }, short: { bn: 'EC', en: 'EC' }, optimal: [0, 2], color: 'violet' },
  waterLevel: { unit: 'cm', label: { bn: 'পানির স্তর (AWD)', en: 'Water Level (AWD)' }, short: { bn: 'পানির স্তর', en: 'Water' }, optimal: [-15, 5], color: 'sky' },
}

const seeded = (seed) => {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

export function makeSeries(points, base, spread, seed = 7, trend = 0) {
  const r = seeded(seed)
  return Array.from({ length: points }, (_, i) => +(base + (r() - 0.5) * spread + trend * (i - points / 2)).toFixed(1))
}

export const moistureWeek = ['Aug 9', 'Aug 10', 'Aug 11', 'Aug 12', 'Aug 13', 'Aug 14', 'Aug 15'].map((d, i) => ({
  day: d,
  dayBn: ['৯ আগ', '১০ আগ', '১১ আগ', '১২ আগ', '১৩ আগ', '১৪ আগ', '১৫ আগ'][i],
  moisture: [61, 63, 64, 62, 60, 66, 68][i],
}))

export const moisture24h = Array.from({ length: 25 }, (_, h) => ({
  hour: `${String(h).padStart(2, '0')}:00`,
  moisture: +(64 + Math.sin(h / 3.2) * 3 + (h > 18 ? 2 : 0)).toFixed(1),
  temp: +(26 + Math.sin((h - 8) / 3.8) * 3.5).toFixed(1),
}))

export const devices = [
  { id: 'MB-2026-001', type: 'soil', name: { bn: 'মাটি সেন্সর', en: 'Soil Sensor' }, field: 'f1', online: true, battery: 78, signal: 4, lastSync: 5 },
  { id: 'MB-2026-002', type: 'weather', name: { bn: 'আবহাওয়া স্টেশন', en: 'Weather Station' }, field: 'f1', online: true, battery: 92, signal: 5, lastSync: 2 },
  { id: 'MB-2026-003', type: 'camera', name: { bn: 'ক্যামেরা', en: 'Camera' }, field: 'f2', online: true, battery: 64, signal: 3, lastSync: 12 },
  { id: 'MB-2026-004', type: 'pump', name: { bn: 'পানির পাম্প', en: 'Water Pump' }, field: 'f2', online: false, battery: 0, signal: 0, lastSync: 340 },
]

/* ------------------------------ Weather ------------------------------ */
export const weatherNow = {
  temp: 32,
  feels: 36,
  cond: { bn: 'আংশিক মেঘলা', en: 'Partly Cloudy' },
  icon: 'partly',
  hi: 34,
  lo: 26,
  humidity: 72,
  wind: 11,
  rainNext6h: { bn: 'বৃষ্টির সম্ভাবনা', en: 'Rain likely' },
  place: { bn: 'নরসিংদী, বাংলাদেশ', en: 'Narsingdi, Bangladesh' },
}

export const forecast7 = [
  { d: { bn: 'আজ', en: 'Today' }, icon: 'sun', hi: 32, lo: 26, rain: 20 },
  { d: { bn: 'রবিবার', en: 'Sun' }, icon: 'rain', hi: 31, lo: 25, rain: 40 },
  { d: { bn: 'সোমবার', en: 'Mon' }, icon: 'storm', hi: 30, lo: 24, rain: 60 },
  { d: { bn: 'মঙ্গলবার', en: 'Tue' }, icon: 'rain', hi: 29, lo: 24, rain: 50 },
  { d: { bn: 'বুধবার', en: 'Wed' }, icon: 'partly', hi: 30, lo: 25, rain: 30 },
  { d: { bn: 'বৃহস্পতি', en: 'Thu' }, icon: 'sun', hi: 31, lo: 26, rain: 20 },
  { d: { bn: 'শুক্রবার', en: 'Fri' }, icon: 'partly', hi: 32, lo: 26, rain: 25 },
]

export const hourly = ['06', '09', '12', '15', '18', '21'].map((h, i) => ({
  h: `${h}:00`,
  temp: [26, 29, 32, 31, 29, 27][i],
  rain: [10, 15, 20, 45, 60, 35][i],
  wind: [6, 9, 12, 14, 11, 8][i],
}))

/* ------------------------------- Alerts ------------------------------ */
// level: watch | warning | danger (mirrors the proposal's three-level alert engine)
export const alerts = [
  {
    id: 'a1',
    type: 'flood',
    category: 'weather',
    level: 'danger',
    time: { bn: 'আজ, ১০:৩০ AM', en: 'Today, 10:30 AM' },
    title: { bn: 'বন্যা সতর্কবার্তা', en: 'Flood Alert' },
    body: { bn: 'আগামী ৪৮ ঘণ্টায় মেঘনা অববাহিকায় আকস্মিক বন্যার ঝুঁকি। নিম্নাঞ্চলে পানি জমতে পারে।', en: 'Flash-flood risk in the Meghna basin in the next 48 hours. Low-lying fields may waterlog.' },
    action: { bn: 'আপনার আমন ধান ৮০% পাকলে কেটে নিন; কাটা ধান উঁচু জায়গায় রাখুন।', en: 'If your Aman rice is 80% ripe, harvest now; store cut paddy on high ground.' },
    source: { bn: 'বন্যা পূর্বাভাস কেন্দ্র (FFWC)', en: 'Flood Forecasting & Warning Centre (FFWC)' },
    sms: 'সতর্কতা: আগামী ৪৮ ঘণ্টায় নরসিংদীতে আকস্মিক বন্যার ঝুঁকি। ধান ৮০% পাকলে আজই কেটে নিন; কাটা ধান উঁচু জায়গায় রাখুন। সাহায্য: ১৬১২৩। উৎস: FFWC',
    read: false,
  },
  {
    id: 'a2',
    type: 'storm',
    category: 'weather',
    level: 'warning',
    time: { bn: 'আজ, ০৮:২০ AM', en: 'Today, 08:20 AM' },
    title: { bn: 'ঘূর্ণিঝড়ের সতর্কবার্তা', en: 'Cyclone Warning' },
    body: { bn: 'আজ রাত ১২টা থেকে আগামীকাল সকাল ৯টার মধ্যে আপনার এলাকায় ভারী বৃষ্টিপাত ও ঝড়ের সম্ভাবনা রয়েছে।', en: 'Heavy rain and storm likely in your area from 12 AM tonight to 9 AM tomorrow.' },
    action: { bn: 'গবাদিপশু নিরাপদ স্থানে সরান, বীজ ও সার উঁচু জায়গায় রাখুন।', en: 'Move livestock to safety and keep seed and fertiliser on raised ground.' },
    source: { bn: 'বাংলাদেশ আবহাওয়া অধিদপ্তর (BMD)', en: 'Bangladesh Meteorological Department (BMD)' },
    sms: 'ঝড় সতর্কতা: আজ রাত ১২টা-সকাল ৯টা ভারী বৃষ্টি ও ঝড়। গবাদিপশু নিরাপদে রাখুন, বীজ-সার উঁচুতে তুলুন। উৎস: BMD',
    read: false,
  },
  {
    id: 'a3',
    type: 'pest',
    category: 'crop',
    level: 'warning',
    time: { bn: 'গতকাল, ০৬:২০ PM', en: 'Yesterday, 06:20 PM' },
    title: { bn: 'পোকামাকড়ের আক্রমণ', en: 'Pest Outbreak' },
    body: { bn: 'আশেপাশের ধান ক্ষেতে বাদামি গাছফড়িং (BPH) দেখা গেছে।', en: 'Brown planthopper (BPH) reported in nearby paddy fields.' },
    action: { bn: 'গাছের গোড়া পরীক্ষা করুন; প্রতি গোছায় ১০টির বেশি হলে আমাদের কল করুন।', en: 'Check the base of plants; call us if you see more than 10 per hill.' },
    source: { bn: 'কৃষি সম্প্রসারণ অধিদপ্তর (DAE)', en: 'Department of Agricultural Extension (DAE)' },
    sms: 'পোকা সতর্কতা: আশেপাশে বাদামি গাছফড়িং দেখা গেছে। গোছার গোড়া দেখুন, ১০টির বেশি হলে ১৬১২৩ বা মাটিবন্ধুতে কল দিন।',
    read: true,
  },
  {
    id: 'a4',
    type: 'health',
    category: 'health',
    level: 'watch',
    time: { bn: 'গতকাল, ০৪:৪০ PM', en: 'Yesterday, 04:40 PM' },
    title: { bn: 'স্বাস্থ্য ঝুঁকি সতর্কতা', en: 'Health Risk Notice' },
    body: { bn: 'দীর্ঘদিন কীটনাশক ব্যবহারে স্বাস্থ্য ঝুঁকি বাড়ে। স্প্রে করার সময় মাস্ক ও গ্লাভস পরুন।', en: 'Long-term pesticide exposure raises health risk. Wear a mask and gloves when spraying.' },
    action: { bn: 'স্প্রের পর সাবান দিয়ে হাত-মুখ ধুয়ে পোশাক বদলান।', en: 'After spraying, wash with soap and change clothes.' },
    source: { bn: 'মাটিবন্ধু স্প্রে-সেফ', en: 'MatiBondhu Spray-Safe' },
    sms: 'স্প্রে সতর্কতা: স্প্রের সময় মাস্ক ও গ্লাভস পরুন, খাওয়া বা ধূমপান করবেন না। পরে সাবান দিয়ে ধুয়ে নিন।',
    read: true,
  },
  {
    id: 'a5',
    type: 'irrigation',
    category: 'crop',
    level: 'watch',
    time: { bn: '২ দিন আগে', en: '2 days ago' },
    title: { bn: 'সেচ দেওয়ার পরামর্শ', en: 'Irrigation Advice' },
    body: { bn: 'মাটির আর্দ্রতা কমে গেছে। এখন সেচ দিন।', en: 'Soil moisture has dropped. Irrigate now.' },
    action: { bn: 'কাল ভোরে হালকা সেচ দিন (প্রায় ৪০ মিনিট পাম্প)।', en: 'Light irrigation tomorrow at dawn (about 40 min of pumping).' },
    source: { bn: 'মাঠ সেন্সর নোড', en: 'Field sensor node' },
    sms: 'সেচ পরামর্শ: আপনার ধান ক্ষেতে মাটির আর্দ্রতা ২২% (প্রয়োজন ৩০%+)। আগামী ২ দিন বৃষ্টি নেই। কাল ভোরে হালকা সেচ দিন।',
    read: true,
  },
  {
    id: 'a6',
    type: 'lightning',
    category: 'weather',
    level: 'warning',
    time: { bn: '৩ দিন আগে', en: '3 days ago' },
    title: { bn: 'বজ্রপাত সতর্কতা', en: 'Lightning Warning' },
    body: { bn: 'আগামী ১ ঘণ্টায় আপনার এলাকায় বজ্রপাতের ঝুঁকি। খোলা মাঠে থাকবেন না।', en: 'Lightning risk in your area in the next hour. Do not stay in open fields.' },
    action: { bn: 'দ্রুত পাকা ঘরে আশ্রয় নিন; উঁচু গাছের নিচে দাঁড়াবেন না।', en: 'Take shelter in a concrete building; avoid tall trees.' },
    source: { bn: 'BMD + মাঠ বজ্রপাত সেন্সর', en: 'BMD + field lightning sensor' },
    sms: 'বজ্রপাত সতর্কতা: আগামী ১ ঘণ্টা খোলা মাঠে থাকবেন না। পাকা ঘরে আশ্রয় নিন। উৎস: BMD',
    read: true,
  },
]

/* ------------------------------ Insights ----------------------------- */
export const insights = [
  {
    id: 'i1',
    tone: 'good',
    title: { bn: 'সুখবর!', en: 'Good News!' },
    body: { bn: 'ধানের বৃদ্ধির জন্য মাটির আর্দ্রতা এখন আদর্শ। আগামী ২ দিন তাপমাত্রা একটু বাড়তে পারে, নজর রাখুন।', en: 'Your soil moisture is ideal for rice growth. Keep monitoring the temperature; it may increase in the next 2 days.' },
    time: '10:24 AM',
  },
  {
    id: 'i2',
    tone: 'alert',
    title: { bn: 'স্বাস্থ্য সতর্কতা', en: 'Health Alert' },
    subtitle: { bn: 'রোগের সম্ভাব্য ঝুঁকি', en: 'Potential Disease Risk Detected' },
    body: { bn: 'বাতাসে আর্দ্রতা বেশি থাকায় ধানে ছত্রাকজনিত রোগের ঝুঁকি। প্রথমে জৈব পদ্ধতি বা নিম তেল বিবেচনা করুন।', en: 'Higher humidity may increase the risk of fungal disease in rice. Consider organic methods or neem oil first.' },
    time: '08:42 AM',
  },
]

export const cropTasks = [
  { id: 't1', title: { bn: 'আগাছা নিয়ন্ত্রণ', en: 'Weed control' }, date: { bn: '১২ আগস্ট, ২০২৬', en: '12 Aug 2026' }, done: true, icon: 'sprout' },
  { id: 't2', title: { bn: 'ইউরিয়া সার প্রয়োগ (২য় কিস্তি)', en: 'Urea top-dress (2nd split)' }, date: { bn: '১৪ আগস্ট, ২০২৬', en: '14 Aug 2026' }, done: true, icon: 'flask' },
  { id: 't3', title: { bn: 'পোকা-মাকড় পর্যবেক্ষণ', en: 'Pest scouting' }, date: { bn: '১৬ সেপ্টেম্বর, ২০২৬', en: '16 Sep 2026' }, done: true, icon: 'bug' },
  { id: 't4', title: { bn: 'দ্বিতীয় সেচ (AWD)', en: 'Second irrigation (AWD)' }, date: { bn: '২৯ সেপ্টেম্বর, ২০২৬', en: '29 Sep 2026' }, done: false, icon: 'droplet' },
  { id: 't5', title: { bn: 'পটাশ সার প্রয়োগ', en: 'Potash application' }, date: { bn: '৩ অক্টোবর, ২০২৬', en: '3 Oct 2026' }, done: false, icon: 'flask' },
]

export const waterUsage = {
  '7': ['09/20', '09/21', '09/22', '09/23', '09/24', '09/25', '09/26'].map((d, i) => ({ d, liters: [6100, 4200, 3600, 4400, 3900, 3300, 3700][i] })),
  '30': Array.from({ length: 10 }, (_, i) => ({ d: `W${Math.floor(i / 2) + 1}.${(i % 2) + 1}`, liters: [5200, 4800, 6100, 3900, 4400, 5000, 3600, 4200, 3800, 4100][i] })),
  '90': ['Jul', 'Jul', 'Aug', 'Aug', 'Aug', 'Sep', 'Sep', 'Sep'].map((d, i) => ({ d: `${d} ${i + 1}`, liters: [7200, 6900, 6100, 5600, 5100, 4700, 4300, 3900][i] })),
}

/* ------------------------------ Reports ------------------------------ */
export const reportsByRange = {
  '7': { yield: 1.2, revenue: 61000, cost: 34000, profit: 27000, dY: 4, dR: 6, dC: -2, dP: 9 },
  '30': { yield: 4.8, revenue: 245000, cost: 132000, profit: 113000, dY: 12, dR: 18, dC: -5, dP: 21 },
  '90': { yield: 13.6, revenue: 690000, cost: 402000, profit: 288000, dY: 9, dR: 11, dC: 3, dP: 14 },
}

export const yieldComparison = [
  { crop: { bn: 'ধান', en: 'Rice' }, thisMonth: 4.2, lastMonth: 3.6 },
  { crop: { bn: 'টমেটো', en: 'Tomato' }, thisMonth: 3.1, lastMonth: 2.8 },
  { crop: { bn: 'বেগুন', en: 'Brinjal' }, thisMonth: 2.4, lastMonth: 2.0 },
  { crop: { bn: 'সবজি', en: 'Vegetables' }, thisMonth: 1.8, lastMonth: 1.5 },
  { crop: { bn: 'অন্যান্য', en: 'Others' }, thisMonth: 0.9, lastMonth: 0.7 },
]

export const soilHealth = [
  { name: { bn: 'খুব ভালো', en: 'Very Good' }, value: 40, color: '#17773F' },
  { name: { bn: 'ভালো', en: 'Good' }, value: 38, color: '#4FA968' },
  { name: { bn: 'মাঝারি', en: 'Moderate' }, value: 16, color: '#F5B640' },
  { name: { bn: 'দুর্বল', en: 'Poor' }, value: 6, color: '#E5484D' },
]

export const weatherImpact = ['Aug 9', 'Aug 10', 'Aug 11', 'Aug 12', 'Aug 13', 'Aug 14', 'Aug 15'].map((d, i) => ({
  d,
  temp: [31, 30, 31, 32, 31, 31, 32][i],
  humidity: [68, 60, 66, 72, 64, 70, 74][i],
}))

export const recentReports = [
  { id: 'r1', title: { bn: 'ফলন রিপোর্ট', en: 'Yield Report' }, date: { bn: '১৫ সেপ্টেম্বর ২০২৬', en: 'Sep 15, 2026' }, icon: 'file' },
  { id: 'r2', title: { bn: 'মাটির স্বাস্থ্য রিপোর্ট', en: 'Soil Health Report' }, date: { bn: '১২ সেপ্টেম্বর ২০২৬', en: 'Sep 12, 2026' }, icon: 'soil' },
  { id: 'r3', title: { bn: 'আবহাওয়া বিশ্লেষণ', en: 'Weather Analysis' }, date: { bn: '১০ সেপ্টেম্বর ২০২৬', en: 'Sep 10, 2026' }, icon: 'weather' },
  { id: 'r4', title: { bn: 'কীটনাশক ব্যবহার রিপোর্ট', en: 'Pesticide Usage Report' }, date: { bn: '০৮ সেপ্টেম্বর ২০২৬', en: 'Sep 08, 2026' }, icon: 'spray' },
  { id: 'r5', title: { bn: 'আর্থিক সারাংশ', en: 'Financial Summary' }, date: { bn: '০৫ সেপ্টেম্বর ২০২৬', en: 'Sep 05, 2026' }, icon: 'money' },
]

/* ------------------------------ Health ------------------------------- */
export const healthRisk = {
  level: { bn: 'কম ঝুঁকি', en: 'Low Risk' },
  score: 22,
  items: [
    { key: 'pesticide', label: { bn: 'কীটনাশক সংস্পর্শ', en: 'Pesticide Exposure' }, value: { bn: 'কম', en: 'Low' }, tone: 'good' },
    { key: 'air', label: { bn: 'বায়ুর মান', en: 'Air Quality' }, value: { bn: 'ভালো', en: 'Good' }, tone: 'good' },
    { key: 'water', label: { bn: 'পানির মান', en: 'Water Quality' }, value: { bn: 'নিরাপদ', en: 'Safe' }, tone: 'good' },
    { key: 'heat', label: { bn: 'তাপ ঝুঁকি', en: 'Heat Risk' }, value: { bn: 'কম', en: 'Low' }, tone: 'good' },
  ],
}

export const healthTopics = [
  {
    id: 'cancer',
    color: 'red',
    title: { bn: 'দীর্ঘমেয়াদি সংস্পর্শের ঝুঁকি', en: 'Long-term exposure risk' },
    body: { bn: 'দীর্ঘদিন কীটনাশকের সংস্পর্শ গবেষণায় একটি ঝুঁকির কারণ হিসেবে দেখা হয়। অপ্রয়োজনীয় স্প্রে এড়িয়ে চলুন।', en: 'Long-term pesticide exposure is a studied risk factor. Avoid unnecessary spraying.' },
    points: [
      { bn: 'প্রয়োজন না হলে স্প্রে করবেন না', en: 'Do not spray unless needed' },
      { bn: 'প্রতি ৬ মাসে স্বাস্থ্য পরীক্ষা করুন', en: 'Get a health check every 6 months' },
      { bn: 'স্প্রের সময় পূর্ণ সুরক্ষা পোশাক পরুন', en: 'Wear full protective gear while spraying' },
    ],
  },
  {
    id: 'lungs',
    color: 'rose',
    title: { bn: 'শ্বাসযন্ত্রের সমস্যা', en: 'Breathing problems' },
    body: { bn: 'রাসায়নিক ধোঁয়া ও ধুলিকণার প্রভাব থেকে বাঁচতে মাস্ক পরুন ও বাতাসের বিপরীতে স্প্রে করবেন না।', en: 'Wear a mask against chemical mist and dust; never spray against the wind.' },
    points: [
      { bn: 'N95 বা কাপড়ের দুই স্তরের মাস্ক', en: 'N95 or double-layer cloth mask' },
      { bn: 'বাতাসের দিকে পিঠ রেখে স্প্রে করুন', en: 'Keep the wind at your back' },
    ],
  },
  {
    id: 'skin',
    color: 'orange',
    title: { bn: 'ত্বক ও চোখের সমস্যা', en: 'Skin & eye problems' },
    body: { bn: 'কেমিক্যালের সংস্পর্শে ত্বক জ্বালা ও চোখের ক্ষতি হতে পারে। গ্লাভস ও চশমা ব্যবহার করুন।', en: 'Chemical contact can burn skin and harm eyes. Use gloves and goggles.' },
    points: [
      { bn: 'লম্বা হাতার জামা ও গ্লাভস', en: 'Long sleeves and gloves' },
      { bn: 'চোখে লাগলে ১৫ মিনিট পরিষ্কার পানিতে ধুন', en: 'If in eyes, rinse with clean water for 15 min' },
    ],
  },
  {
    id: 'safe',
    color: 'green',
    title: { bn: 'নিরাপদ কৃষি অনুশীলন', en: 'Safe farming practice' },
    body: { bn: 'কীটনাশক ব্যবহারের সঠিক পদ্ধতি এবং বিকল্প উপায়: ফাঁদ, প্রতিরোধী জাত, উপকারী পোকা।', en: 'Right way to use pesticides and alternatives: traps, resistant varieties, natural enemies.' },
    points: [
      { bn: 'প্রথমে অরাসায়নিক পদ্ধতি', en: 'Non-chemical options first' },
      { bn: 'খালি বোতল পানিতে ফেলবেন না', en: 'Never dump empty containers in water' },
    ],
  },
]

// Mini "verified knowledge base" row — doses come from an expert-reviewed table, never from the model.
export const pesticideTable = [
  {
    crop: { bn: 'ধান', en: 'Rice' },
    problem: { bn: 'বাদামি গাছফড়িং', en: 'Brown planthopper' },
    threshold: { bn: 'প্রতি গোছায় ১০টির বেশি', en: '>10 per hill' },
    nonChem: { bn: 'পানি সরিয়ে দিন (AWD), আলোর ফাঁদ, ইউরিয়া কম দিন', en: 'Drain field (AWD), light trap, reduce urea' },
    product: 'Pymetrozine 50 WG',
    dosePerLitre: { bn: '০.৬ গ্রাম / লিটার', en: '0.6 g / litre' },
    dosePerShotok: { bn: '৪ গ্রাম / শতক', en: '4 g / shotok' },
    reentry: { bn: '২৪ ঘণ্টা', en: '24 hours' },
    phi: { bn: '১৪ দিন', en: '14 days' },
    source: 'BRRI Rice Knowledge Bank',
    reviewer: 'Agronomist (demo)',
  },
  {
    crop: { bn: 'টমেটো', en: 'Tomato' },
    problem: { bn: 'পাতা কোঁকড়ানো ভাইরাস (সাদা মাছি)', en: 'Leaf curl virus (whitefly)' },
    threshold: { bn: 'প্রথম লক্ষণেই', en: 'At first symptoms' },
    nonChem: { bn: 'হলুদ আঠালো ফাঁদ, আক্রান্ত গাছ তুলে ফেলা', en: 'Yellow sticky traps, rogue infected plants' },
    product: 'Imidacloprid 20 SL',
    dosePerLitre: { bn: '০.৫ মিলি / লিটার', en: '0.5 ml / litre' },
    dosePerShotok: { bn: '৩ মিলি / শতক', en: '3 ml / shotok' },
    reentry: { bn: '১২ ঘণ্টা', en: '12 hours' },
    phi: { bn: '৭ দিন', en: '7 days' },
    source: 'BARI Tomato handbook',
    reviewer: 'Agronomist (demo)',
  },
]

export const quickQuestions = [
  { icon: 'leaf', q: { bn: 'আমার জমির মাটির অবস্থা কেমন?', en: 'How is my soil condition?' } },
  { icon: 'sprout', q: { bn: 'কোন ফসলের জন্য কোন সময় উপযুক্ত?', en: 'Which crop suits which season?' } },
  { icon: 'flood', q: { bn: 'বন্যা বা ঝড়ের আগে কী প্রস্তুতি নেবো?', en: 'How do I prepare before a flood or storm?' } },
  { icon: 'bug', q: { bn: 'পোকামাকড় দূর করার প্রাকৃতিক উপায় কী?', en: 'Natural ways to control pests?' } },
  { icon: 'heart', q: { bn: 'কৃষকের জন্য স্বাস্থ্য পরামর্শ কি?', en: 'Health advice for farmers?' } },
]

export const cropRecommendations = [
  {
    crop: { bn: 'বোরো ধান — BRRI dhan89', en: 'Boro rice — BRRI dhan89' },
    score: 92,
    reasons: [
      { bn: 'মাটির pH ৬.৫ — আদর্শ', en: 'Soil pH 6.5 — ideal' },
      { bn: 'সেচের পানি সহজলভ্য', en: 'Irrigation water available' },
      { bn: 'গত ৫ বছরে ভালো বাজারদর', en: 'Good market price over 5 years' },
    ],
  },
  {
    crop: { bn: 'সরিষা — BARI Sarisha-14', en: 'Mustard — BARI Sarisha-14' },
    score: 84,
    reasons: [
      { bn: 'আমনের পর স্বল্পমেয়াদি ফসল', en: 'Short-duration crop after Aman' },
      { bn: 'কম সেচ লাগে', en: 'Low irrigation need' },
    ],
  },
  {
    crop: { bn: 'আলু — BARI Alu-25', en: 'Potato — BARI Alu-25' },
    score: 76,
    reasons: [
      { bn: 'দোআঁশ মাটি উপযুক্ত', en: 'Loam soil suitable' },
      { bn: 'শ্রম ও মূলধন বেশি লাগে', en: 'Needs more labour and capital' },
    ],
  },
]

export const fertilizerPlan = [
  { name: { bn: 'ইউরিয়া', en: 'Urea' }, perBigha: 22, split: { bn: '৩ কিস্তিতে', en: 'in 3 splits' }, done: 2 },
  { name: { bn: 'টিএসপি', en: 'TSP' }, perBigha: 8, split: { bn: 'শেষ চাষে', en: 'at final tillage' }, done: 1 },
  { name: { bn: 'এমওপি (পটাশ)', en: 'MoP (Potash)' }, perBigha: 10, split: { bn: '২ কিস্তিতে', en: 'in 2 splits' }, done: 1 },
  { name: { bn: 'জিপসাম', en: 'Gypsum' }, perBigha: 6, split: { bn: 'শেষ চাষে', en: 'at final tillage' }, done: 1 },
]

export const notificationPrefs = [
  { key: 'weather', label: { bn: 'আবহাওয়া সতর্কতা', en: 'Weather Alerts' }, hint: { bn: 'বৃষ্টি, ঝড়, তাপমাত্রা', en: 'Rain, storm, temperature alerts' }, on: true },
  { key: 'crop', label: { bn: 'ফসলের স্বাস্থ্য সতর্কতা', en: 'Crop Health Alerts' }, hint: { bn: 'রোগ ও পোকার আপডেট', en: 'Disease, pest and health updates' }, on: true },
  { key: 'sensor', label: { bn: 'মাটি ও সেন্সর আপডেট', en: 'Soil & Sensor Updates' }, hint: { bn: 'সেন্সর রিডিং পরিবর্তন', en: 'Sensor reading changes' }, on: true },
  { key: 'market', label: { bn: 'বাজারদর', en: 'Market Prices' }, hint: { bn: 'লাইভ বাজারদর', en: 'Live market price updates' }, on: false },
  { key: 'system', label: { bn: 'সিস্টেম আপডেট', en: 'System Updates' }, hint: { bn: 'নতুন ফিচার ও রক্ষণাবেক্ষণ', en: 'New features and maintenance' }, on: false },
]

export const healthPrefs = [
  { key: 'spray', label: { bn: 'কীটনাশক নিরাপত্তা রিমাইন্ডার', en: 'Pesticide Safety Reminders' }, on: true },
  { key: 'gear', label: { bn: 'সুরক্ষা সরঞ্জাম টিপস', en: 'Protective Gear Tips' }, on: true },
  { key: 'risk', label: { bn: 'স্বাস্থ্য ঝুঁকি সতর্কতা', en: 'Health Risk Alerts' }, on: true },
  { key: 'centres', label: { bn: 'নিকটবর্তী স্বাস্থ্যকেন্দ্র', en: 'Nearby Health Centres' }, on: false },
]

export const healthCentres = [
  { name: { bn: 'নরসিংদী সদর উপজেলা স্বাস্থ্য কমপ্লেক্স', en: 'Narsingdi Sadar Upazila Health Complex' }, dist: 4.2, phone: '+880 2 9462222' },
  { name: { bn: 'শিবপুর উপজেলা স্বাস্থ্য কমপ্লেক্স', en: 'Shibpur Upazila Health Complex' }, dist: 11.8, phone: '+880 2 9463333' },
]

export const emergencyContacts = [
  { name: { bn: 'কৃষি কল সেন্টার', en: 'Krishi Call Centre' }, number: '16123' },
  { name: { bn: 'জাতীয় জরুরি সেবা', en: 'National Emergency' }, number: '999' },
  { name: { bn: 'স্বাস্থ্য বাতায়ন', en: 'Health Helpline' }, number: '16263' },
  { name: { bn: 'দুর্যোগ তথ্য (আবহাওয়া)', en: 'Disaster Info (Weather)' }, number: '1090' },
]
