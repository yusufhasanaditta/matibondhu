import { Mic, TriangleAlert, Sprout, ShieldCheck } from 'lucide-react'
import { IMG } from './mock'

export const pillars = [
  {
    key: 'listen',
    icon: Mic,
    tone: 'green',
    title: { bn: 'শোনে', en: 'Listen' },
    tag: { bn: 'শোনে · ভয়েস, এসএমএস, চ্যাট', en: 'শোনে · voice, SMS, chat' },
    desc: {
      bn: 'কল, মিসড কল বা এসএমএস — মাটিবন্ধু বাংলায় শোনে, একজন কৃষিবিদের মতো প্রশ্ন করে, তারপর সঠিক পরামর্শ দেয়।',
      en: 'Call, missed call, or SMS — MatiBondhu listens in Bangla, asks follow-up questions like an agronomist, and gives you the right advice.',
    },
    bullets: [
      { bn: 'ভয়েস কল ও মিসড কল কলব্যাক', en: 'Voice call & missed call callback' },
      { bn: 'বাংলা এসএমএস ও চ্যাট', en: 'Bangla SMS & chat' },
      { bn: 'এআই ফলো-আপ প্রশ্ন', en: 'AI follow-up questions' },
    ],
    image: IMG.farmerClose,
    imagePos: '70% 40%',
  },
  {
    key: 'warn',
    icon: TriangleAlert,
    tone: 'red',
    title: { bn: 'সতর্ক করে', en: 'Warn' },
    tag: { bn: 'সতর্ক করে · বন্যা, ঝড়', en: 'সতর্ক করে · floods, storms' },
    desc: {
      bn: 'ইউনিয়ন-পর্যায়ের বন্যা, ঝড়, তাপ ও বজ্রপাত সতর্কতা বাংলায় — শুধু "বিপদ" নয়, বরং "এখনই ধান কাটুন" এর মতো কাজের নির্দেশ।',
      en: 'Get union-level alerts for floods, storms, heat and lightning in Bangla, tailored to your crop stage — not just "danger", but real actions like "harvest now".',
    },
    bullets: [
      { bn: 'বন্যা ও ঝড় সতর্কতা', en: 'Flood & storm alerts' },
      { bn: 'তাপ ও বজ্রপাত সতর্কতা', en: 'Heat & lightning warnings' },
      { bn: 'ফসলের পর্যায়ভিত্তিক পরামর্শ', en: 'Crop-stage specific advice' },
    ],
    image: IMG.flood,
    imagePos: '50% 50%',
  },
  {
    key: 'sense',
    icon: Sprout,
    tone: 'brown',
    title: { bn: 'মাটি পড়ে', en: 'Sense' },
    tag: { bn: 'মাটি পড়ে · মাটি, বায়ু, পানি', en: 'মাটি পড়ে · soil, air, water' },
    desc: {
      bn: 'মাঠের সেন্সর মাটি, বাতাস, বৃষ্টি ও পানির তথ্য সংগ্রহ করে। এআই বলে দেয় কখন সেচ দেবেন ও কী লাগাবেন। নোড ছাড়াও কাজ করে (কম নির্ভুলতায়)।',
      en: 'Field sensors collect soil, air, rain and water data. The AI analyzes it to tell you when to irrigate and what to plant. Works even without a node (lower accuracy).',
    },
    bullets: [
      { bn: 'মাটি, বৃষ্টি ও পানির সেন্সর', en: 'Soil, air, rain & water sensors' },
      { bn: 'সেচের সঠিক সময়', en: 'Irrigation timing' },
      { bn: 'সেরা ফসল পরামর্শ', en: 'Best crop suggestion' },
    ],
    image: IMG.station,
    imagePos: '50% 45%',
  },
  {
    key: 'protect',
    icon: ShieldCheck,
    tone: 'blue',
    title: { bn: 'সুরক্ষা দেয়', en: 'Protect' },
    tag: { bn: 'সুরক্ষা · নিরাপদ স্প্রে', en: 'সুরক্ষা · safer spraying' },
    desc: {
      bn: 'স্প্রে-সেফ গার্ড কীটনাশক কমাতে সাহায্য করে: অরাসায়নিক উপায় আগে, সঠিক সময় ও মাত্রা, সুরক্ষা সরঞ্জাম ও অপেক্ষার সময়।',
      en: 'The Spray-Safe guard helps you reduce pesticide use: non-chemical options first, spray at the right time and dose, stay safe with proper gear and waiting periods.',
    },
    bullets: [
      { bn: 'পোকার সীমা ও সমাধান', en: 'Pest thresholds & solutions' },
      { bn: 'নিরাপদ আবহাওয়ার সময়', en: 'Safe weather window' },
      { bn: 'স্থানীয় এককে মাত্রা', en: 'Dose in local units' },
      { bn: 'সুরক্ষা সরঞ্জাম ও অপেক্ষার সময়', en: 'Protective gear & waiting period' },
    ],
    image: IMG.spraying,
    imagePos: '75% 60%',
  },
]
