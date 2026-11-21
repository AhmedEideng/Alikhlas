import { Link } from "@tanstack/react-router";
import { ProductCard } from "@/components/ProductCard";
import { SectionHeading } from "@/components/sections/SectionHeading";
import { getFeaturedCards } from "@/data/product-cards";
import { useEffect, useMemo } from "react";
import { trackViewItemList } from "@/lib/analytics";

/**
 * «أبرز فئات العناية» و«تسوّق حسب الفئة» تحتها مباشرة.
 *
 * ستة منتجات لا أربعة: صفّان متوازنان على الديسكتوب (3×2) وثلاثة صفوف على
 * الجوال (2×3)، والرابط إلى الكتالوج الكامل تحت الشبكة لا فوقها، كي يقع بعد
 * أن يرى الزائر ما عنده ثم يقرر إن كان يريد المزيد.
 */
const HOME_FEATURED_VISIBLE = 6;

export function FeaturedProducts() {
  // البيانات محلية ثابتة — نحسبها مرة واحدة عبر useMemo.
  // لا حاجة لـ lazy loading أو effects هنا، فالحساب فوري ورخيص.
  const featured = useMemo(() => getFeaturedCards().slice(0, HOME_FEATURED_VISIBLE), []);

  useEffect(() => {
    if (featured.length > 0) {
      trackViewItemList(
        "featured_home",
        featured.map((p) => ({ id: p.id, name: p.name, price: p.price, qty: 1 })),
      );
    }
  }, [featured]);

  return (
    <section
      id="featured-products"
      className="scroll-mt-24 bg-[linear-gradient(180deg,#fbfdfb,#ffffff)] py-7 md:py-9 lg:scroll-mt-32"
    >
      <div className="container mx-auto px-4">
        <SectionHeading eyebrow="اخترنا لك" title="أكثر ما يُطلب هذا الشهر" />
        <div className="grid grid-cols-2 gap-5 md:grid-cols-3">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} listName="featured_home" />
          ))}
        </div>

        {/* الرابط بعد الشبكة: الزائر يرى المنتجات أولًا ثم يقرر إن كان يريد المزيد */}
        <div className="mt-6 flex justify-center">
          <Link
            to="/products/men"
            className="inline-flex items-center gap-1 rounded-full border border-primary/15 bg-white px-4 py-2 text-xs font-black text-primary shadow-sm transition-colors hover:border-[#e3ac21]/45 hover:text-[#8f6508] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            كل المنتجات
            <span aria-hidden="true">←</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
