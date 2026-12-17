// Editable site content (CMS). Every text is bilingual { bn, en }.
// The admin "Site content" editor writes over these defaults; anything missing
// in the saved copy falls back to the values here (see mergeContent).

export const defaultContent = {
  announcement: {
    enabled: true,
    text: { bn: 'নতুন: মাটিবন্ধু অ্যাপ ইনস্টল করুন ও আপনার ESP32 সেন্সর যুক্ত করুন', en: 'New: install the MatiBondhu app and connect your ESP32 sensor node' },
    link: '/download',
  },
  hero: {
    eyebrow: { bn: 'প্রযুক্তির সহায়তায় সমৃদ্ধ কৃষি', en: 'Prosperous farming, powered by technology' },
    description: {
      bn: 'বাংলাদেশের কৃষকদের জন্য একটি ভয়েস-ভিত্তিক এআই সঙ্গী। এটি বাংলায় শোনে, বন্যা ও ঝড়ের আগে সতর্ক করে, কম খরচের সেন্সরে মাটি পড়ে, আর কৃষককে কম স্প্রে করে নিরাপদ থাকতে সাহায্য করে।',
      en: 'A voice-first AI companion for Bangladeshi farmers. It listens in Bangla, warns before floods and storms, reads the soil through low-cost sensors, and helps farmers spray less and stay safer.',
    },
    primaryCta: { bn: 'মিসড কল দিয়ে শুরু করুন', en: 'Start with a Missed Call' },
    secondaryCta: { bn: 'অ্যাপ ডাউনলোড করুন', en: 'Download the app' },
  },
  stats: [
    { value: '~250', label: { bn: 'দিনে কল — কৃষি কল সেন্টার, লাখো কৃষকের জন্য', en: 'calls/day at the Krishi Call Centre, for millions of farmers' } },
    { value: '45,000+', label: { bn: 'টন কীটনাশক ব্যবহার (২০২১), ১৯৯০-এ ছিল ~৩,০০০', en: 'tonnes of pesticide used (2021), up from ~3,000 in 1990' } },
    { value: '~40%', label: { bn: 'বাংলাদেশের কর্মসংস্থান কৃষিতে', en: "of Bangladesh's employment is in agriculture" } },
    { value: '14%', label: { bn: 'কৃষক পূর্ণ সুরক্ষা সরঞ্জাম ব্যবহার করেন (এক জরিপে)', en: 'of farmers used full protective gear (one survey)' } },
    { value: '~50%', label: { bn: 'জাতীয় ক্যান্সার হাসপাতালে পুরুষ রোগীর প্রায় অর্ধেক কৃষিজীবী', en: 'of male patients at the national cancer hospital recorded as farm workers' } },
    { value: '0', label: { bn: 'হাওর-নির্দিষ্ট পূর্বাভাস সরাসরি কৃষকের কাছে পৌঁছায়', en: 'haor-specific forecasts reach farming communities directly' } },
  ],
  faq: [
    {
      q: { bn: 'মাটিবন্ধু ব্যবহার করতে কি স্মার্টফোন লাগবে?', en: 'Do I need a smartphone to use MatiBondhu?' },
      a: { bn: 'না। যেকোনো ফোন থেকে মিসড কল দিলেই এআই কল ব্যাক করে, আর সতর্কবার্তা আসে বাংলা এসএমএসে। স্মার্টফোনে অ্যাপ বাড়তি সুবিধা দেয়।', en: 'No. Give a missed call from any phone and the AI calls you back; alerts arrive by Bangla SMS. The smartphone app adds extra features.' },
    },
    {
      q: { bn: 'কল বা এসএমএসে কি খরচ আছে?', en: 'Do calls or SMS cost me anything?' },
      a: { bn: 'না। মূল সেবা টোল-ফ্রি — অপারেটর/সিএসআর স্পনসরড। কৃষকের কোনো খরচ নেই।', en: 'No. The core service is toll-free — sponsored by the operator/CSR. The farmer pays nothing.' },
    },
    {
      q: { bn: 'সেন্সর ছাড়া কি কাজ করবে?', en: 'Does it work without a sensor?' },
      a: { bn: 'হ্যাঁ। আবহাওয়া পূর্বাভাস, স্যাটেলাইট ও মাটির মানচিত্র এবং আপনার দেওয়া তথ্য দিয়েই পরামর্শ দেয়। সেন্সর নোড শুধু নির্ভুলতা বাড়ায়।', en: 'Yes. Advice uses forecasts, satellite and soil maps, and what you tell the AI. A sensor node only sharpens accuracy.' },
    },
    {
      q: { bn: 'কীটনাশকের মাত্রা কি এআই নিজে বানায়?', en: 'Does the AI invent pesticide doses?' },
      a: { bn: 'কখনো না। মাত্রা, অপেক্ষার সময় ও পণ্য আসে বিশেষজ্ঞ-যাচাইকৃত টেবিল থেকে। এআই শুধু ব্যাখ্যা করে।', en: 'Never. Doses, waiting periods and products come from an expert-verified table. The AI only explains them.' },
    },
    {
      q: { bn: 'নিজের ESP32 বা Arduino দিয়ে সেন্সর বানাতে পারব?', en: 'Can I build a sensor with my own ESP32 or Arduino?' },
      a: { bn: 'হ্যাঁ। ডাউনলোড পেজ থেকে ফার্মওয়্যার নিন, তারের সংযোগ দেখুন, তারপর USB বা Wi-Fi দিয়ে ওয়েবসাইটের সাথে যুক্ত করুন।', en: 'Yes. Get the firmware from the Download page, follow the wiring guide, then connect it to the website over USB or Wi-Fi.' },
    },
    {
      q: { bn: 'আমার তথ্য কি নিরাপদ?', en: 'Is my data safe?' },
      a: { bn: 'আমরা শুধু সতর্কতার জন্য প্রয়োজনীয় ইউনিয়ন ও প্লটের তথ্য রাখি, তথ্য বিক্রি করি না, এবং কোনো কোম্পানির স্পনসরশিপ পরামর্শে প্রভাব ফেলে না।', en: 'We keep only the union and plot details needed for alerts, never sell data, and no company sponsorship influences advice.' },
    },
  ],
  contact: {
    phone: '16123',
    email: '',
    address: { bn: 'নরসিংদী ও সুনামগঞ্জ হাওর', en: 'Narsingdi & Sunamganj haor' },
    hours: { bn: 'প্রতিদিন সকাল ৮টা – রাত ৮টা', en: 'Every day, 8 AM – 8 PM' },
  },
  team: [
    { role: { bn: 'লিড ও প্রোডাক্ট', en: 'Lead & product' }, body: { bn: 'গল্প, পিচ, কৃষক গবেষণা ও অংশীদারিত্ব।', en: 'Story, pitch, farmer research and partnerships.' }, name: 'Yusuf Hasan Aditta · CSE, EWU' },
    { role: { bn: 'এআই ও ব্যাকএন্ড', en: 'AI & backend' }, body: { bn: 'ভয়েস পাইপলাইন, এজেন্ট, জ্ঞানভাণ্ডার, সতর্কতা।', en: 'Voice pipeline, agent, knowledge base, alerts.' }, name: '[add member]' },
    { role: { bn: 'হার্ডওয়্যার ও IoT', en: 'Hardware & IoT' }, body: { bn: 'মাঠ নোড, ফার্মওয়্যার, ক্যালিব্রেশন।', en: 'Field node, firmware, calibration.' }, name: '[add member]' },
    { role: { bn: 'উপদেষ্টা', en: 'Advisor' }, body: { bn: 'BAU, BRRI/BARI বা DAE-এর কৃষিবিদ — উত্তর পর্যালোচনার জন্য।', en: 'An agronomist from BAU, BRRI/BARI or DAE, for answer review.' }, name: '[recruiting]' },
  ],
  footer: {
    line: { bn: 'প্রস্তুতকারী: ইউসুফ হাসান আদিত্য, সিএসই, ইস্ট ওয়েস্ট ইউনিভার্সিটি', en: 'Prepared by Yusuf Hasan Aditta, CSE, East West University' },
  },
}

const isPlainObject = (v) => v && typeof v === 'object' && !Array.isArray(v)

/** Deep-merge saved content over defaults. Arrays are taken whole from the saved copy. */
export function mergeContent(base, saved) {
  if (!isPlainObject(saved)) return base
  const out = { ...base }
  for (const [k, v] of Object.entries(saved)) {
    out[k] = isPlainObject(v) && isPlainObject(base[k]) ? mergeContent(base[k], v) : v
  }
  return out
}
