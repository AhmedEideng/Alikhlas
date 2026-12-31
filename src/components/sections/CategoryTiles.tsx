import { Link } from "@tanstack/react-router";
import { Activity, Dumbbell, Flower2, ArrowLeft } from "lucide-react";

/**
 * ثلاث بلاطات أقسام رئيسية تحت الهيرو مباشرة (الرجال، النساء، الأجهزة الطبية).
 * بدون صور ستوك: كل بلاطة أيقونة + اسم القسم + رابط القسم الحقيقي.
 */
const tiles = [
  {
    to: "/products/men",
    title: "منتجات الرجال",
    hint: "الانتصاب والتأخير والطاقة",
    icon: Dumbbell,
    bg: "bg-gradient-to-br from-[#122654] to-[#0b193b]",
  },
  {
    to: "/products/women",
    title: "منتجات النساء",
    hint: "الرغبة والعناية الخاصة",
    icon: Flower2,
    bg: "bg-gradient-to-br from-[#5a2a4a] to-[#3a1a30]",
  },
  {
    to: "/products/devices",
    title: "الأجهزة الطبية",
    hint: "أجهزة منزلية بتعليمات واضحة",
    icon: Activity,
    bg: "bg-gradient-to-br from-[#1d3f7a] to-[#122654]",
  },
] as const;

export function CategoryTiles() {
  return (
    <section className="container mx-auto px-4 pt-4 md:pt-6" aria-label="الأقسام الرئيسية">
      <ul className="grid grid-cols-3 gap-2.5 md:gap-4">
        {tiles.map((t) => (
          <li key={t.to}>
            <Link
              to={t.to}
              className={`group flex h-full flex-col justify-between gap-3 rounded-2xl p-3 text-white shadow-sm transition-transform duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold md:p-5 ${t.bg}`}
            >
              <t.icon
                className="h-7 w-7 text-gold-soft md:h-9 md:w-9"
                aria-hidden
                strokeWidth={1.8}
              />
              <div>
                <div className="text-[13px] font-black leading-tight md:text-lg">{t.title}</div>
                <div className="mt-1 hidden text-[11px] leading-snug text-white/75 sm:block">
                  {t.hint}
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-gold-soft">
                اكتشف المنتجات
                <ArrowLeft
                  aria-hidden
                  className="h-3 w-3 transition-transform group-hover:-translate-x-0.5"
                />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
