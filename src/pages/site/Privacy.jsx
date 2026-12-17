import { Ban, EyeOff, Lock, Mic, UserCheck, Users, Bug } from 'lucide-react'
import { useLang } from '../../context/AppContext'
import { IconBadge } from '../../components/ui'

export default function Privacy() {
  const { t } = useLang()
  const items = [
    [Mic, t('আগে সম্মতি', 'Consent first'), t('প্রতিটি কল শুরু হয় একটি ছোট বাংলা নোটিশ দিয়ে: "এই কথোপকথন উন্নতির জন্য রেকর্ড হতে পারে; না চাইলে ৯ চাপুন।"', 'Every call starts with a short Bangla notice: "This conversation may be recorded to improve service; press 9 to opt out."')],
    [EyeOff, t('ন্যূনতম ডাটা', 'Minimise data'), t('সতর্কতার জন্য প্রয়োজনীয় ইউনিয়ন ও প্লটের তথ্যই রাখা হয়; সঠিক বাড়ির ঠিকানা নয়।', 'We store the union and plot details needed for alerts and avoid exact home location.')],
    [Lock, t('এনক্রিপশন', 'Encryption'), t('সংরক্ষণ ও আদান-প্রদানে এনক্রিপ্ট করা; নির্দিষ্ট সময় পরে মুছে ফেলা হয়।', 'Encrypted at rest and in transit, with a set retention period.')],
    [Ban, t('টাকা দিয়ে সুপারিশ নয়', 'No pay-to-recommend'), t('কোনো কোম্পানির স্পনসরশিপ পরামর্শকে প্রভাবিত করে না। ডাটা বিক্রি করা হয় না।', 'Advice is never influenced by input-company sponsorship. Data is never sold.')],
    [UserCheck, t('মানুষের তত্ত্বাবধান', 'Human in the loop'), t('কম আত্মবিশ্বাস বা উচ্চ-ঝুঁকির বিষয় (বিষক্রিয়া, বড় ক্ষতি) মানুষের কাছে যায়।', 'Low confidence or high-risk topics (poisoning, large losses) go to a human.')],
    [Users, t('অন্তর্ভুক্তি', 'Inclusion'), t('নারী কণ্ঠ বিকল্প, পরিবারের যৌথ-ফোন মোড, ইউনিয়ন ডিজিটাল সেন্টার এজেন্ট।', 'A female voice option, shared-phone mode for households, and Union Digital Centre agents.')],
    [Bug, t('চালুর আগে রেড-টিম', 'Red-team before launch'), t('অনিরাপদ মাত্রা, নিষিদ্ধ পণ্য, মিথ্যা আশ্বাস ও প্রম্পট কৌশলের জন্য পরীক্ষা।', 'Tested for unsafe doses, banned products, false reassurance and prompt tricks.')],
  ]
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <p className="text-sm font-bold tracking-widest text-brand-600 uppercase">{t('গোপনীয়তা ও নিরাপত্তা', 'Privacy, ethics & safety')}</p>
      <h1 className="mt-2 text-4xl font-extrabold text-brand-900 dark:text-white">{t('আপনার তথ্য, আপনার নিয়ন্ত্রণে', 'Your data, under your control')}</h1>
      <div className="mt-8 grid sm:grid-cols-2 gap-4">
        {items.map(([Icon, title, body]) => (
          <div key={title} className="card p-5 flex gap-4">
            <IconBadge icon={Icon} tone="green" variant="soft" size="md" />
            <div>
              <h2 className="font-bold text-ink">{title}</h2>
              <p className="text-sm text-ink-2 mt-1 leading-relaxed">{body}</p>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-6 text-xs text-ink-3">{t('চালুর আগে বাংলাদেশের বর্তমান ডাটা সুরক্ষা আইন যাচাই করা হবে।', "Bangladesh's current data-protection requirements will be checked before launch.")}</p>
    </div>
  )
}
