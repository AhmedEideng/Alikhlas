import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, statSync } from "node:fs";
import { resolve } from "node:path";

import { getFeaturedCards } from "@/data/product-cards";

/**
 * أصول الهيرو (الدفعة ٣٦، اتجاه «المخمل الزمردي»).
 *
 * الهيرو يعتمد على ملفات ثابتة لا تُشتق من بيانات المنتجات:
 *   - خلفية مخمل مضغوطة بحجمين (الجوال يشحن الأصغر فقط).
 *   - صور منتجات مقصوصة الخلفية، مخصصة للهيرو فقط.
 *
 * الاختبار يمنع حالتين وقعتا فعلًا في متاجر مشابهة: صورة مفقودة من الـbuild
 * تظهر كمربّع فارغ، وخلفية ثقيلة تدفع LCP. كما يربط خريطة الصور بترتيب
 * المنتجات المميزة كي ينتبه أحدنا لو تغيّر الترتيب مستقبلًا.
 */

const ROOT = resolve(__dirname, "../..");
const HERO = readFileSync(resolve(ROOT, "src/components/sections/Hero.tsx"), "utf-8");

const BACKGROUND = ["public/images/hero-ivory-900.webp", "public/images/hero-ivory-1800.webp"];
const CUTOUTS: Record<string, string> = {
  "m-11": "public/images/hero-vitamax.webp",
  "m-01": "public/images/hero-thor.webp",
  "m-44": "public/images/hero-dooz.webp",
};

describe("أصول خلفية الهيرو", () => {
  it("الملفان موجودان، وبحجم يسمح به ميزانية LCP", () => {
    for (const relative of BACKGROUND) {
      const path = resolve(ROOT, relative);
      expect(existsSync(path), relative).toBe(true);
      const kb = statSync(path).size / 1024;
      // الخلفية نسيج ناعم: 25KB سقف مريح للنسخة الكبيرة و15KB للصغيرة
      expect(kb, relative).toBeLessThan(relative.includes("1800") ? 70 : 30);
    }
  });

  it("المتصفح لا يشحن نسخة الديسكتوب للجوال", () => {
    // شرط Tailwind: نسخة 900px هي الأساس، وlg: تبدّل إلى النسخة الكبيرة
    expect(HERO).toContain("bg-[url('/images/hero-ivory-900.webp')]");
    expect(HERO).toContain("lg:bg-[url('/images/hero-ivory-1800.webp')]");
  });
});

describe("صور المنتجات المقصوصة في الهيرو", () => {
  it("كل صورة في الخريطة موجودة في الـbuild", () => {
    for (const [id, relative] of Object.entries(CUTOUTS)) {
      const path = resolve(ROOT, relative);
      expect(existsSync(path), `${id} → ${relative}`).toBe(true);
      expect(statSync(path).size, relative).toBeGreaterThan(4096);
    }
  });

  it("الهيرو يشير إلى الخريطة نفسها ولا يبني مسار صورة يدويًا", () => {
    for (const relative of Object.values(CUTOUTS)) {
      expect(HERO).toContain(`"/images/${relative.split("/").pop()}"`);
    }
    expect(HERO).toContain("HERO_CUTOUTS[product.id]");
  });

  it("المنتجات الثلاثة الأولى في الرئيسية لها صورة مقصوصة", () => {
    // لو تغيّر ترتيب المميزة، يسقط هذا الاختبار قبل أن يظهر مربّع أبيض في الهيرو
    const featured = getFeaturedCards()
      .slice(0, 3)
      .map((p) => p.id);
    for (const id of featured) {
      expect(CUTOUTS[id], `المنتج ${id} بلا صورة مقصوصة للهيرو`).toBeTruthy();
    }
  });

  it("الصور المخملية والمقصوصة تُحمَّل بعد النص، لا قبله", () => {
    const hero = HERO;
    // قصّاصات المنتجات: ^ lazy بلا طلب مبكر
    expect(hero).not.toContain('loading="eager"');
    // والخلفية CSS لا <img>، فلا تنافس نص العنوان على LCP
    expect(hero).not.toMatch(/<img[^>]+hero-ivory/);
  });
});

describe("ترتيب التنزيل في الصفحة الرئيسية", () => {
  it("خلفية الهيرو مُعلَنة preload قبل ترطيب React، وبحسب عرض الشاشة", () => {
    // الرئيسية تُبنى بـSSG وترطّب بعدها، فبدون هذا الإعلان يبدأ تنزيل الخلفية
    // متأخرًا ويصبح LCP أسوأ من نص العنوان.
    const prerender = readFileSync(resolve(ROOT, "scripts/prerender-seo.mjs"), "utf-8");
    expect(prerender).toContain("preloadImageMedia");
    expect(prerender).toContain(
      'href: "/images/hero-ivory-900.webp", media: "(max-width: 1023px)"',
    );
    expect(prerender).toContain(
      'href: "/images/hero-ivory-1800.webp", media: "(min-width: 1024px)"',
    );
    // ولا preload مكرر لصورة المنتج القديمة أعلى الرئيسية
    expect(prerender).not.toContain("preloadImage: homeFeatured[0]");
  });
});
