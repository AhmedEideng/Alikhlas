import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { getFeaturedCards } from "@/data/product-cards";
import { thumbUrl } from "@/lib/cache";
import { waLink } from "@/lib/whatsapp";

/**
 * الهيرو، اتجاه «المعرض الفاتح»: عاجي/سكري بزخرفة عمودية ذهبية.
 *
 * الفكرة: الفخامة هنا من الورق والحبر لا من الظلام. لذلك:
 *   - خلفية عاجية بنسيج حريري وعروق عمودية رقيقة (WebP: 3KB للجوال و8KB
 *     للديسكتوب) فوق لون سكري ثابت يظهر قبل تحميلها، وأخف من أي صورة سابقة.
 *   - النص بالزمردي الغامق، والسطر الثاني بذهب داكن (لا الذهب الفاتح) لأن
 *     الذهب الفاتح على العاجي يفقد التباين ويصير غير مقروء.
 *   - إطار ذهبي شعري داخل الشريط، وزوايا 2px: نفس لغة الهوية، بلا حبّات.
 *   - منتجات حقيقية بخلفية مقصوصة بلا سعر تحتها، بنفس الترتيب على الجوال
 *     والديسكتوب وبأحجام متدرّجة.
 *   - الترتيب ثلاثي فقط: عنوان، ثم الفترينة، ثم الزرّان (زر زمردي صريح
 *     وزر ثانوي بإطار زمردي).
 */

const SHELF_COUNT = 3;

/** صور منتجات مقصوصة الخلفية، مخصصة للهيرو فقط (الأصل أبيض 800×800). */
const HERO_CUTOUTS: Record<string, string> = {
  "m-11": "/images/hero-vitamax.webp",
  "m-01": "/images/hero-thor.webp",
  "m-44": "/images/hero-dooz.webp",
};

export function Hero() {
  const shelf = getFeaturedCards().slice(0, SHELF_COUNT);

  return (
    <section
      dir="rtl"
      className="relative isolate overflow-hidden bg-[#f7f1e3] bg-[url('/images/hero-ivory-900.webp')] bg-cover bg-center text-[#0b3320] lg:bg-[url('/images/hero-ivory-1800.webp')]"
    >
      {/* توهّج دافئ من أعلى الوسط يمنع النسيج من الظهور كخلفية مسطّحة */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(760px_320px_at_50%_-8%,rgba(255,255,255,0.72),transparent_70%),linear-gradient(180deg,rgba(255,252,244,0.35)_0%,transparent_38%,rgba(222,206,176,0.22)_100%)]"
      />
      {/* الإطار الذهبي الشعري */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-2 border border-[#b49248]/35 md:inset-3 lg:inset-4"
      />

      <div className="relative z-10 container mx-auto px-4 pt-7 pb-5 sm:pt-8 sm:pb-6 md:pt-8 lg:pb-8">
        <h1 className="text-center text-[1.55rem] font-extrabold leading-[1.24] tracking-[-0.02em] text-[#0b3320] sm:text-[2.2rem] sm:leading-[1.2] md:text-[2.6rem] lg:text-[2.85rem]">
          <span className="block">الصحة والسعادة الزوجية</span>
          <span className="mt-2 block whitespace-nowrap bg-[linear-gradient(180deg,#b58f3d_0%,#96742c_58%,#7d5f22_100%)] bg-clip-text pb-1 font-normal text-transparent sm:mt-2.5">
            بخصوصية كاملة
          </span>
        </h1>

        {/* الفترينة: ثلاثة منتجات حقيقية على الجوال والديسكتوب */}
        <div className="relative mt-5 sm:mt-7 lg:mt-8">
          <div className="flex items-end justify-center gap-3 sm:gap-8 lg:gap-16">
            {shelf.map((product) => {
              const cutout = HERO_CUTOUTS[product.id];
              return (
                <Link
                  key={product.id}
                  to="/products/$slug"
                  params={{ slug: product.slug }}
                  aria-label={`عرض تفاصيل ${product.name}`}
                  className="group flex w-[84px] flex-col items-center rounded-[2px] sm:w-[128px] lg:w-[168px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b3320] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f1e3]"
                >
                  {cutout ? (
                    <img
                      src={cutout}
                      alt={product.name}
                      width={168}
                      height={200}
                      loading="lazy"
                      decoding="async"
                      className="h-[84px] w-full object-contain drop-shadow-[0_10px_14px_rgba(120,100,58,0.3)] transition-transform duration-300 group-hover:-translate-y-1 min-[360px]:h-[96px] sm:h-[124px] lg:h-[155px]"
                    />
                  ) : product.image ? (
                    <span className="flex w-full items-center justify-center rounded-[2px] border border-[#b49248]/25 bg-white/70 p-2 sm:p-3">
                      <img
                        src={thumbUrl(product.image, "thumbs-180")}
                        alt={product.name}
                        width={150}
                        height={150}
                        loading="lazy"
                        decoding="async"
                        className="h-[66px] w-full object-contain min-[360px]:h-[78px] sm:h-[98px] lg:h-[126px]"
                      />
                    </span>
                  ) : (
                    <span className="flex h-[84px] w-full items-center justify-center rounded-[2px] border border-[#b49248]/25 bg-white/70 text-2xl min-[360px]:h-[96px] sm:h-[124px] sm:text-3xl">
                      {product.emoji}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="mx-auto mt-6 flex w-full max-w-[22rem] flex-col items-stretch gap-2.5 sm:mt-7 sm:w-auto sm:max-w-none sm:flex-row sm:items-center sm:justify-center sm:gap-4">
          <Link
            to="/products/men"
            className="inline-flex items-center justify-center gap-2 rounded-[2px] bg-[linear-gradient(180deg,#12543a_0%,#0b3b26_100%)] px-7 py-3 text-[13.5px] font-extrabold text-[#f7f1e3] shadow-[0_18px_34px_-22px_rgba(11,59,38,0.85)] transition-[filter,transform] duration-200 hover:brightness-[1.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b3320] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f1e3] sm:py-3.5 sm:text-[14.5px]"
          >
            اختار من الأقسام
            <ArrowLeft aria-hidden="true" className="size-4" />
          </Link>
          <a
            href={waLink("مرحبًا، عايز أستشير قبل الشراء.")}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-[2px] border border-[#0b3320]/30 bg-white/55 px-6 py-3 text-[13.5px] font-bold text-[#0b3320] transition-colors duration-200 hover:border-[#0b3320]/60 hover:bg-white/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0b3320] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f1e3] sm:py-3.5 sm:text-[14.5px]"
          >
            استشارة على واتساب
          </a>
        </div>
      </div>
    </section>
  );
}
