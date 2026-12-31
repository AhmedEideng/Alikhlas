import { Link } from "@tanstack/react-router";
import { PROMO_END_LABEL, PROMO_TIERS, isPromotionEnabled } from "@/lib/promo";

/**
 * شريط إعلان علوي رفيع. نص حقيقي فقط: أقل نسبة خصم متاحة وتاريخ الانتهاء الثابت.
 * لا عدّاد تنازلي ولا إلحاح. يختفي تلقائياً لو العرض متوقف.
 */
export function HomeTopBar() {
  if (!isPromotionEnabled()) return null;
  const lowest = PROMO_TIERS[PROMO_TIERS.length - 1];
  return (
    <div className="bg-[#0b193b] text-white">
      <div className="container mx-auto flex items-center justify-between gap-3 px-4 py-2 text-[12px] md:text-sm">
        <p className="min-w-0 leading-snug">
          عرض رأس السنة 2027: خصم يبدأ من {lowest.label} على سلتك، ساري حتى {PROMO_END_LABEL}
        </p>
        <Link
          to="/products/men"
          className="shrink-0 rounded-full border border-gold-soft/60 px-3 py-1 text-[11px] font-black text-gold-soft hover:bg-white/10 md:text-xs"
        >
          تسوّق الآن
        </Link>
      </div>
    </div>
  );
}
