// Mock MatiBondhu agent.
// Design rules from the proposal (§6.1): ask follow-up questions before advising,
// never invent doses (they come from the verified table), show the source,
// and hand off to a human (16123) when confidence is low.
import { IMG, pesticideTable, forecast7 } from '../data/mock'

const has = (text, words) => words.some((w) => text.includes(w))

const KB_BPH = pesticideTable[0]
const KB_TLCV = pesticideTable[1]

/**
 * @param {string} input   farmer message
 * @param {object} ctx     conversation state ({ flow, step })
 * @param {object} sensors live sensor snapshot
 * @returns {{ reply: object, ctx: object }}
 */
export function respond(input, ctx = {}, sensors = {}) {
  const text = input.toLowerCase().trim()
  const rainSoon = forecast7[1].rain >= 40

  /* ---------- Follow-up flow: tomato leaf curl (curious diagnosis) ---------- */
  if (ctx.flow === 'leafcurl') {
    if (ctx.step === 1) {
      return {
        ctx: { flow: 'leafcurl', step: 2 },
        reply: {
          text: {
            bn: 'ধন্যবাদ। পাতার নিচে ছোট সাদা পোকা উড়তে দেখছেন কি?',
            en: 'Thank you. Do you see tiny white insects flying under the leaves?',
          },
          chips: [
            { bn: 'হ্যাঁ, অনেক আছে', en: 'Yes, many' },
            { bn: 'না, দেখিনি', en: 'No, none' },
          ],
        },
      }
    }
    if (ctx.step === 2) {
      const yes = has(text, ['হ্যাঁ', 'হা', 'আছে', 'yes', 'many', 'অনেক'])
      if (!yes) {
        return {
          ctx: {},
          reply: {
            text: {
              bn: 'তাহলে এটি পুষ্টির অভাব বা পানির চাপ হতে পারে। নিশ্চিত হতে পাতার একটি ছবি পাঠান, অথবা আমি আপনাকে কৃষি কর্মকর্তার সাথে যুক্ত করতে পারি।',
              en: 'Then it may be a nutrient deficiency or water stress. Send a leaf photo to confirm, or I can connect you to an agriculture officer.',
            },
            handoff: true,
            chips: [{ bn: 'ছবি পাঠাব', en: 'I will send a photo' }],
          },
        }
      }
      return {
        ctx: {},
        reply: {
          text: {
            bn: 'তাহলে সাদা মাছি থেকে ছড়ানো পাতা-কোঁকড়ানো ভাইরাসের সম্ভাবনা বেশি।',
            en: 'Then whitefly-spread leaf curl virus is most likely.',
          },
          bullets: [
            { bn: `প্রথমে: ${KB_TLCV.nonChem.bn}`, en: `First: ${KB_TLCV.nonChem.en}` },
            { bn: `প্রয়োজন হলে: ${KB_TLCV.product}, ${KB_TLCV.dosePerLitre.bn} (${KB_TLCV.dosePerShotok.bn})`, en: `If needed: ${KB_TLCV.product}, ${KB_TLCV.dosePerLitre.en} (${KB_TLCV.dosePerShotok.en})` },
            { bn: `ফসল তোলার আগে অপেক্ষা: ${KB_TLCV.phi.bn}`, en: `Pre-harvest interval: ${KB_TLCV.phi.en}` },
            rainSoon
              ? { bn: 'আজ বিকেলে বৃষ্টির সম্ভাবনা আছে, তাই আজ স্প্রে করবেন না।', en: 'Rain is likely this afternoon, so do not spray today.' }
              : { bn: 'ভোরে বা বিকেলে বাতাস কম থাকলে স্প্রে করুন।', en: 'Spray early morning or late afternoon when wind is low.' },
          ],
          source: KB_TLCV.source,
          sms: true,
          chips: [
            { bn: 'স্প্রে-সেফ নির্দেশিকা', en: 'Spray-Safe guide' },
            { bn: 'ছবি পাঠাব', en: 'I will send a photo' },
          ],
        },
      }
    }
  }

  /* ------------------------------ Intents ------------------------------ */
  if (has(text, ['কুঁকড়', 'কোঁকড়', 'কুকড়', 'curl', 'টমেটো', 'tomato'])) {
    return {
      ctx: { flow: 'leafcurl', step: 1 },
      reply: {
        text: {
          bn: 'চিন্তা করবেন না, আমি সাহায্য করছি। গাছ লাগিয়েছেন কতদিন হলো?',
          en: "Don't worry, I'm here to help. How many days ago did you plant?",
        },
        chips: [
          { bn: 'প্রায় ৩০ দিন', en: 'About 30 days' },
          { bn: '২ মাসের বেশি', en: 'More than 2 months' },
        ],
      },
    }
  }

  if (has(text, ['পোকা', 'ফড়িং', 'insect', 'pest', 'bug', 'planthopper', 'ছবি দেখান', 'show photo', 'রোগের ছবি', 'disease photo'])) {
    if (has(text, ['ছবি', 'photo'])) {
      return {
        ctx: {},
        reply: {
          image: IMG.planthopper,
          text: { bn: 'বাদামি গাছফড়িং (Brown Planthopper)', en: 'Brown Planthopper (BPH)' },
          bullets: [{ bn: 'লক্ষণ: পাতার রস শোষণ করে, গাছ দুর্বল ও হলুদ হয়ে যায় ("হপার বার্ন")।', en: 'Symptoms: sucks sap, plants weaken and yellow ("hopper burn").' }],
          source: KB_BPH.source,
        },
      }
    }
    return {
      ctx: {},
      reply: {
        text: {
          bn: 'আপনার জমিতে সম্ভবত বাদামি গাছফড়িং (Brown Planthopper)-এর আক্রমণ হচ্ছে।',
          en: 'Your field is probably affected by Brown Planthopper (BPH).',
        },
        bullets: [
          { bn: `প্রথমে প্রয়োজন হলে: ${KB_BPH.nonChem.bn}`, en: `First, if needed: ${KB_BPH.nonChem.en}` },
          { bn: `প্রতি গোছায় ${KB_BPH.threshold.bn.replace('প্রতি গোছায় ', '')} হলে: ${KB_BPH.product}, ${KB_BPH.dosePerLitre.bn}`, en: `If ${KB_BPH.threshold.en}: ${KB_BPH.product}, ${KB_BPH.dosePerLitre.en}` },
          rainSoon
            ? { bn: 'আগামী ২৪ ঘণ্টায় বৃষ্টির সম্ভাবনা, তাই এখন স্প্রে করবেন না।', en: 'Rain expected in 24 hours, so do not spray now.' }
            : { bn: 'আগামী ২ দিন বৃষ্টি নেই, তাই এখনই স্প্রে করা নিরাপদ।', en: 'No rain for the next 2 days, so spraying now is safe.' },
        ],
        follow: { bn: 'আরো জানতে চান?', en: 'Want to know more?' },
        chips: [
          { bn: 'রোগের ছবি দেখুন', en: 'See disease photo' },
          { bn: 'প্রতিরোধ উপায়', en: 'Prevention' },
          { bn: 'কৃষি পরামর্শ', en: 'Farming advice' },
        ],
        source: KB_BPH.source,
      },
    }
  }

  if (has(text, ['সেচ', 'পানি দে', 'irrigat', 'water my', 'সেচ দেওয়া'])) {
    const m = Math.round(sensors.moisture ?? 68)
    const need = m < 60
    return {
      ctx: {},
      reply: {
        text: need
          ? { bn: `আপনার জমির মাটির আর্দ্রতা এখন ${m}% — কম। আগামী ২ দিন বৃষ্টি নেই। কাল ভোরে হালকা সেচ দিন (প্রায় ৪০ মিনিট পাম্প)।`, en: `Your soil moisture is ${m}% — low. No rain for 2 days. Give light irrigation tomorrow at dawn (about 40 min of pumping).` }
          : { bn: `আপনার জমির মাটির আর্দ্রতা বর্তমানে ${m}% (স্বাভাবিক)। এখনই সেচ দেওয়ার প্রয়োজন নেই। আরও ২-৩ দিন অপেক্ষা করুন।`, en: `Your soil moisture is currently ${m}% (normal). No irrigation needed now. Wait another 2–3 days.` },
        bullets: [
          { bn: 'AWD নিয়ম: পাইপে পানি মাটির ১৫ সেমি নিচে নামলে আবার সেচ দিন।', en: 'AWD rule: re-flood when water in the tube drops 15 cm below the surface.' },
          rainSoon
            ? { bn: 'এছাড়া, আগামী ২ দিনে বৃষ্টির সম্ভাবনা আছে। তাই সেচ দেওয়া ঠিক হবে না।', en: 'Also, rain is likely in the next 2 days, so irrigation is not advised.' }
            : { bn: 'আগামী ২ দিন বৃষ্টি নেই।', en: 'No rain in the next 2 days.' },
        ],
        source: { bn: 'মাঠ সেন্সর নোড + BMD পূর্বাভাস', en: 'Field sensor node + BMD forecast' },
      },
    }
  }

  if (has(text, ['বন্যা', 'ঝড়', 'flood', 'storm', 'cyclone', 'ঘূর্ণিঝড়'])) {
    return {
      ctx: {},
      reply: {
        text: { bn: 'বন্যা বা ঝড়ের আগে এই প্রস্তুতিগুলো নিন:', en: 'Take these steps before a flood or storm:' },
        bullets: [
          { bn: 'ধান ৮০% পাকলে আগেই কেটে উঁচু জায়গায় রাখুন', en: 'Harvest paddy at 80% ripeness and store it on high ground' },
          { bn: 'বীজ, সার ও কীটনাশক পলিথিনে মুড়ে উঁচুতে রাখুন', en: 'Wrap seed, fertiliser and pesticide in plastic and store high' },
          { bn: 'গবাদিপশু আশ্রয়কেন্দ্রে বা উঁচু স্থানে সরান', en: 'Move livestock to a shelter or raised ground' },
          { bn: 'সতর্কবার্তা পেলে "১" চেপে নিশ্চিত করুন, সাহায্য লাগলে "২"', en: 'On an alert, press "1" to confirm receipt, "2" if you need help' },
        ],
        source: { bn: 'FFWC ও BMD সতর্কবার্তা', en: 'FFWC & BMD warnings' },
      },
    }
  }

  if (has(text, ['মাটি', 'soil', 'ph', 'এনপিকে', 'npk'])) {
    return {
      ctx: {},
      reply: {
        text: { bn: 'আপনার প্লট ১-এর মাটির সর্বশেষ অবস্থা:', en: 'Latest soil status for Field 1:' },
        bullets: [
          { bn: `আর্দ্রতা ${Math.round(sensors.moisture ?? 68)}% — স্বাভাবিক`, en: `Moisture ${Math.round(sensors.moisture ?? 68)}% — optimal` },
          { bn: 'pH ৬.৫ — ধানের জন্য আদর্শ', en: 'pH 6.5 — ideal for rice' },
          { bn: 'N ৭২ | P ৪৮ | K ৬০ — পটাশ একটু কম, পরের কিস্তিতে MoP দিন', en: 'N 72 | P 48 | K 60 — potash slightly low; apply MoP in the next split' },
          { bn: 'দ্রষ্টব্য: সেন্সরের NPK আনুমানিক; সঠিক মাত্রার জন্য SRDI মাটি পরীক্ষা করুন', en: 'Note: sensor NPK is indicative; confirm with an SRDI soil test' },
        ],
        source: { bn: 'মাঠ সেন্সর + SRDI নির্দেশিকা', en: 'Field sensor + SRDI guide' },
      },
    }
  }

  if (has(text, ['ফলন', 'yield', 'bigger', 'বেশি ফসল'])) {
    return {
      ctx: {},
      reply: {
        text: { bn: 'ভালো ফলনের জন্য কয়েকটি পরামর্শ:', en: 'Here are some suggestions:' },
        bullets: [
          { bn: 'জৈব সার ব্যবহার করুন (বিঘা প্রতি ২-৩ কেজি ভার্মি কম্পোস্ট)', en: 'Use organic compost (2–3 kg per bigha)' },
          { bn: 'মাটির আর্দ্রতা ৬০–৮০% এর মধ্যে রাখুন', en: 'Maintain soil moisture between 60–80%' },
          { bn: 'সুপারিশকৃত মাত্রায় NPK সার দিন', en: 'Apply recommended NPK fertiliser' },
          { bn: '৩ দিন পর পর পোকা পরীক্ষা করুন', en: 'Check for pests every 3 days' },
        ],
      },
    }
  }

  if (has(text, ['ফসল', 'season', 'crop', 'মৌসুম', 'কোন সময়', 'which crop'])) {
    return {
      ctx: {},
      reply: {
        text: { bn: 'আপনার জমি (দোআঁশ, pH ৬.৫, সেচ সুবিধা) অনুযায়ী আগামী রবি মৌসুমের জন্য সেরা ৩টি:', en: 'Based on your land (loam, pH 6.5, irrigated), the top 3 for the coming Rabi season:' },
        bullets: [
          { bn: '১. বোরো ধান — BRRI dhan89 (৯২% উপযুক্ত)', en: '1. Boro rice — BRRI dhan89 (92% fit)' },
          { bn: '২. সরিষা — BARI Sarisha-14 (৮৪%)', en: '2. Mustard — BARI Sarisha-14 (84%)' },
          { bn: '৩. আলু — BARI Alu-25 (৭৬%)', en: '3. Potato — BARI Alu-25 (76%)' },
        ],
        source: { bn: 'AEZ মানচিত্র + SRDI মাটি নির্দেশিকা + DAM বাজারদর', en: 'AEZ map + SRDI soil guide + DAM prices' },
      },
    }
  }

  if (has(text, ['স্বাস্থ্য', 'health', 'স্প্রে', 'spray', 'কীটনাশক', 'pesticide', 'প্রতিরোধ', 'prevention'])) {
    return {
      ctx: {},
      reply: {
        text: { bn: 'স্প্রে-সেফ: কীটনাশক ব্যবহারে এই নিয়মগুলো মানুন —', en: 'Spray-Safe: follow these rules when using pesticide —' },
        bullets: [
          { bn: 'আগে দেখুন স্প্রে সত্যিই প্রয়োজন কিনা; অরাসায়নিক উপায় আগে', en: 'Check if spraying is really needed; non-chemical options first' },
          { bn: 'মাস্ক, গ্লাভস, লম্বা হাতার জামা পরুন', en: 'Wear mask, gloves and long sleeves' },
          { bn: 'স্প্রের সময় খাওয়া, পান বা ধূমপান করবেন না', en: 'No eating, betel or smoking while spraying' },
          { bn: 'মাথা ঘোরা বা বমি ভাব হলে থামুন, ধুয়ে নিকটস্থ স্বাস্থ্য কমপ্লেক্সে যান', en: 'If dizzy or nauseous: stop, wash, go to the nearest health complex' },
        ],
        source: { bn: 'মাটিবন্ধু স্প্রে-সেফ (নির্দেশনা মাত্র, রোগনির্ণয় নয়)', en: 'MatiBondhu Spray-Safe (guidance only, not diagnosis)' },
      },
    }
  }

  if (has(text, ['হ্যালো', 'হাই', 'সালাম', 'hello', 'hi', 'assalam', 'নমস্কার'])) {
    return {
      ctx: {},
      reply: {
        text: { bn: 'আসসালামু আলাইকুম! আমি মাটিবন্ধু। আপনার ফসল, আবহাওয়া বা স্বাস্থ্য নিয়ে যেকোনো প্রশ্ন করুন।', en: "Assalamu alaikum! I'm MatiBondhu. Ask me anything about your crops, weather or health." },
      },
    }
  }

  // Low confidence → graceful human hand-off (proposal §6.1 rule 4).
  return {
    ctx: {},
    reply: {
      text: {
        bn: 'দুঃখিত, আমি নিশ্চিত নই। ভুল পরামর্শ না দিতে আমি আপনাকে কৃষি কল সেন্টার (১৬১২৩) বা আপনার ব্লকের উপ-সহকারী কৃষি কর্মকর্তার সাথে যুক্ত করতে পারি।',
        en: "Sorry, I'm not sure. Rather than guess, I can connect you to the Krishi Call Centre (16123) or your block agriculture officer (SAAO).",
      },
      handoff: true,
    },
  }
}

export const greeting = {
  text: {
    bn: 'আসসালামু আলাইকুম, রহিম ভাই! 👋 আপনার ফসল ভালো অবস্থায় আছে। মাটির আর্দ্রতা স্বাভাবিক এবং কোনো রোগের ঝুঁকি পাওয়া যায়নি। কীভাবে সাহায্য করতে পারি?',
    en: 'Hello Rahim! 👋 Your crop is in good condition. Soil moisture is optimal and there is no disease risk detected. How can I help?',
  },
}

/** Scripted AI phone call (demo moment 1 from the proposal). */
const diagnosisScript = [
  { who: 'ai', text: { bn: 'আসসালামু আলাইকুম। আমি মাটিবন্ধু। এই কথোপকথন উন্নতির জন্য রেকর্ড হতে পারে; না চাইলে ৯ চাপুন।', en: "Assalamu alaikum. I'm MatiBondhu. This call may be recorded to improve service; press 9 to opt out." } },
  { who: 'farmer', text: { bn: 'ভাই, আমার টমেটো গাছের পাতা কুঁকড়ে যাচ্ছে। কী করব?', en: 'Brother, my tomato leaves are curling. What should I do?' } },
  { who: 'ai', text: { bn: 'চিন্তা করবেন না। গাছ লাগিয়েছেন কতদিন হলো?', en: "Don't worry. How many days since you planted?" } },
  { who: 'farmer', text: { bn: 'প্রায় ত্রিশ দিন।', en: 'About thirty days.' } },
  { who: 'ai', text: { bn: 'পাতার নিচে ছোট সাদা পোকা উড়তে দেখছেন কি?', en: 'Do you see tiny white insects under the leaves?' } },
  { who: 'farmer', text: { bn: 'হ্যাঁ, অনেক আছে।', en: 'Yes, many.' } },
  { who: 'ai', text: { bn: 'তাহলে সাদা মাছি থেকে ছড়ানো পাতা-কোঁকড়ানো ভাইরাসের সম্ভাবনা বেশি। হলুদ আঠালো ফাঁদ লাগান আর আক্রান্ত গাছ তুলে ফেলুন। কীটনাশক লাগলে কোনটা, কতটুকু, কখন — সব এসএমএসে পাঠাচ্ছি। আজ বিকেলে বৃষ্টির সম্ভাবনা আছে, তাই আজ স্প্রে করবেন না।', en: "Then whitefly-spread leaf curl virus is likely. Put up yellow sticky traps and remove infected plants. If pesticide is needed, I'm sending which one, how much and when by SMS. Rain is likely this afternoon, so don't spray today." } },
]

/** Proactive call when the field node sees dry soil (demo moment 3). */
const irrigationScript = [
  { who: 'ai', text: { bn: 'আসসালামু আলাইকুম, রহিম ভাই। আমি মাটিবন্ধু। আপনার প্লট ১-এর সেন্সর বলছে মাটি শুকিয়ে গেছে।', en: "Assalamu alaikum, Rahim. I'm MatiBondhu. Your Field 1 sensor shows the soil has dried out." } },
  { who: 'ai', text: { bn: 'মাটির আর্দ্রতা এখন ২২%, ধানের জন্য দরকার ৩০%-এর বেশি। AWD পাইপে পানি ১৬ সেমি নিচে নেমেছে।', en: 'Soil moisture is now 22%; rice needs over 30%. The AWD tube water has dropped 16 cm below the surface.' } },
  { who: 'farmer', text: { bn: 'কখন সেচ দেব?', en: 'When should I irrigate?' } },
  { who: 'ai', text: { bn: 'আগামী ২ দিন বৃষ্টির সম্ভাবনা নেই। কাল ভোর ৬টায় প্রায় ৪০ মিনিট পাম্প চালান, ৫ সেমি পানি দাঁড়ালে থামুন।', en: 'No rain is expected for 2 days. Run the pump for about 40 minutes at 6 AM tomorrow; stop when 5 cm of water stands.' } },
  { who: 'farmer', text: { bn: 'ঠিক আছে, ধন্যবাদ।', en: 'Okay, thank you.' } },
  { who: 'ai', text: { bn: 'আপনাকে একটি এসএমএসে সময় ও পরিমাণ পাঠাচ্ছি। ভালো থাকবেন।', en: "I'm sending the time and amount by SMS. Take care." } },
]

export const callScripts = { diagnosis: diagnosisScript, irrigation: irrigationScript }
