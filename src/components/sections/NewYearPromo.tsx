import { Sparkles, Check } from "lucide-react";
import {
  PROMO_TITLE,
  PROMO_TAGLINE,
  PROMO_TIERS,
  PROMO_END_NOTE,
  PROMO_CAMPAIGN_BADGE,
  isPromotionEnabled,
} from "@/lib/promo";

/**
 * «عرض رأس السنة 2027» — شريط الخصم المتدرّج أسفل الهيرو مباشرة.
 * (سابقًا «توفير تلقائي» — نفس البنية والأرقام، توسيم موسمي جديد.)
 *
 * ثيم الليل والذهب: خلفية pine داكنة تحاكي ليلة رأس السنة، والدرجات
 * الثلاث بشرائح فاتحة تبرز عليها كهدايا. ثلاثة أعمدة ولكل عمود وظيفة:
 *   1. ماذا يحدث: اسم العرض + البادج السنوي + جملة التدرّج.
 *   2. كم: النسبة أولًا بحجم كبير (10% / 15% / 20%) وحدّها المالي تحتها،
 *      فوق خط ذهبي يربط الثلاث كتدرّج واحد لا كثلاث حبّات.
 *   3. الاطمئنان: تاريخ انتهاء العرض الحقيقي (حارس R26 — بلا عدّاد ولا إلحاح).
 *
 * لا زرّ ثالث هنا: زرّا الهيرو فوقه مباشرة، وتكرار الدعوة في نفس الشاشة
 * يشتّت بدل أن يحوّل. الشريط ثابت بلا state ولا مؤقّت ولا عدّاد زمني.
 */
/** لون كل درجة: كلما زاد الخصم زاد دفء الخلفية وحدّة الإطار (تدرّج بصري لا زينة). */
const STEP_SKIN = [
  "border-gold-pale-deep bg-white/90",
  "border-gold-bronze bg-ivory-pearl",
  "border-bronze-gold bg-ivory-chip",
];

/** 1000 ← 1,000: فاصلة الآلاف تجعل الفرق بين 1000 و10000 مقروءًا من نظرة. */
const formatThreshold = (value: number): string => `${value.toLocaleString("en-US")} ج.م`;

export function NewYearPromo() {
  // بعد لحظة الانتهاء يختفي الشريط كليًا (نفس قاعدة السيرفر).
  if (!isPromotionEnabled()) return null;
  const steps = [...PROMO_TIERS].reverse(); // 1000 ← 1500 ← 2000

  return (
    <section
      id="savings-ladder"
      aria-label={PROMO_TITLE}
      className="relative isolate w-full overflow-hidden border-y border-gold-frame text-ivory-soft"
      style={{
        backgroundImage: "linear-gradient(180deg, var(--pine-950) 0%, var(--pine-900) 100%)",
        backgroundColor: "var(--pine-950)",
      }}
    >
      {/* شرارات موسمية زخرفية — داخل overflow-hidden ولا تؤثر على التخطيط */}
      <Sparkles
        aria-hidden="true"
        className="pointer-events-none absolute left-6 -top-2 size-10 text-gold-pale/15"
      />
      <Sparkles
        aria-hidden="true"
        className="pointer-events-none absolute right-10 bottom-2 size-14 text-gold-pale/10"
      />
      <div className="container relative mx-auto px-4 py-3 md:py-3.5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-8">
          {/* 1. ماذا يحدث */}
          <div className="flex items-center justify-center gap-2.5 md:justify-start">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-white/10 text-gold-pale"
            >
              <Sparkles className="size-4" />
            </span>
            <div className="min-w-0 text-center md:text-start">
              <p className="flex flex-wrap items-center justify-center gap-1.5 text-[13.5px] font-extrabold leading-tight text-gold-pale md:justify-start md:text-sm">
                {PROMO_TITLE}
                <span className="rounded-full border border-gold/50 bg-gold/15 px-1.5 py-px text-[10px] font-black leading-none tabular-nums text-gold-pale">
                  {PROMO_CAMPAIGN_BADGE}
                </span>
              </p>
              <p className="mt-0.5 text-[10.5px] font-bold leading-tight text-ivory-soft/75">
                {PROMO_TAGLINE}
              </p>
            </div>
          </div>

          {/* 2. كم: النسبة أولًا، والحدّ المالي تحتها */}
          <ol className="relative grid grid-cols-3 gap-1.5 md:flex md:items-center md:gap-2">
            {/* الخط الذهبي الذي يربط الدرجات كتدرّج واحد */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 top-1/2 hidden h-px -translate-y-1/2 hairline-champagne md:block"
            />
            {steps.map((tier, index) => (
              <li
                key={tier.threshold}
                className={`relative flex flex-col items-center justify-center rounded-[3px] border px-2 py-1.5 text-center md:min-w-[7.5rem] md:px-4 md:py-2 ${STEP_SKIN[index]}`}
              >
                <span className="text-[16px] font-extrabold leading-none tabular-nums text-pine-800 md:text-[18px]">
                  {tier.label}
                </span>
                <span className="mt-1 text-[10px] font-bold leading-none tabular-nums text-gold-ink md:text-[10.5px]">
                  من {formatThreshold(tier.threshold)}
                </span>
              </li>
            ))}
          </ol>

          {/* 3. الاطمئنان */}
          <p className="flex items-start justify-center gap-1.5 text-center text-[10px] font-bold leading-4 text-ivory-soft/80 md:items-center md:justify-start md:text-start">
            <Check aria-hidden="true" className="mt-px size-3 shrink-0 text-gold-pale md:mt-0" />
            <span className="max-w-[19rem]">{PROMO_END_NOTE}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
