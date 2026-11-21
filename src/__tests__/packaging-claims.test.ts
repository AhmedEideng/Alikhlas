import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * حزمة الشحن: لا وعد لا نصدقه.
 *
 * الشحنة تخرج في كيس بولي، والاسم مطبوع عليها. لذلك كل صيغة تقول إن العبوة
 * «محايدة» أو «بلا اسم منتج» أو أنها «كرتونة» صيغة غير صحيحة، وهي أيضًا وعد
 * يمكن فحصه عند الباب فيسقط الثقة كلها.
 *
 * الاختبار يمنع رجوع العبارة إلى أي سطح يُقرأ: المكوّنات، صفحات البيانات،
 * المولّد (prerender)، ووسوم الموقع. لا يفحص ملفات الاختبار نفسها لأن بعضها
 * يحتوي الجمل المحظورة كقائمة حجب.
 */

const ROOT = resolve(__dirname, "../..");

/** مجلدات النصوص التي تُقرأ فعلًا، بلا اختبارات ولا ملفات مولَّدة. */
const SCAN_DIRS = ["src/components", "src/routes", "src/data", "src/lib", "src/features"];
const SCAN_FILES = ["index.html", "scripts/prerender-seo.mjs"];
const SKIP = [/(^|\/)__tests__(\/|$)/, /\.generated\.ts$/, /landing-pages-meta\.generated/];

/** لا يُسمح بها إطلاقًا: تنفي التغليف المحايد أو تكتب «كرتونة». */
const FORBIDDEN = [
  "تغليف محايد",
  "عبوة محايدة",
  "عبوات محايدة",
  "بلا اسم منتج",
  "بدون اسم منتج",
  "بلا اسم المنتج",
  "بدون اسم المنتج",
  "لا اسم منتج",
  "كرتونة",
  "صناديق كرتونية",
];

const readTree = (dir: string): Array<[string, string]> => {
  const out: Array<[string, string]> = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      if (SKIP.some((re) => re.test(full))) continue;
      out.push(...readTree(full));
      continue;
    }
    if (!/\.(ts|tsx)$/.test(entry)) continue;
    if (SKIP.some((re) => re.test(full))) continue;
    out.push([relative(ROOT, full), readFileSync(full, "utf-8")]);
  }
  return out;
};

const sources: Array<[string, string]> = [
  ...SCAN_DIRS.flatMap((dir) => readTree(resolve(ROOT, dir))),
  ...SCAN_FILES.map(
    (file) => [file, readFileSync(resolve(ROOT, file), "utf-8")] as [string, string],
  ),
];

describe("ادعاءات التغليف في كل سطح مقروء", () => {
  it.each(FORBIDDEN)("لا توجد عبارة «%s»", (phrase) => {
    const hits = sources.filter(([, text]) => text.includes(phrase)).map(([file]) => file);
    expect(hits, `«${phrase}» في: ${hits.join(", ")}`).toEqual([]);
  });

  it("الملفات المفحوصة تغطي كل أسطح النصوص", () => {
    const files = sources.map(([file]) => file);
    for (const expected of [
      "index.html",
      "scripts/prerender-seo.mjs",
      "src/components/sections/Hero.tsx",
      "src/data/landing-pages-extra.ts",
      "src/data/policy-pages.ts",
    ]) {
      expect(files, expected).toContain(expected);
    }
  });
});

describe("الادعاء البديل موجود ومتسق", () => {
  it("صفحة الشحن تشرح كيس الشحن وبيانات التسليم بدل الادعاء القديم", () => {
    const shipping = readFileSync(resolve(ROOT, "src/data/policy-pages.ts"), "utf-8");
    expect(shipping).toContain("كيس شحن مقفول");
    expect(shipping).toContain("بيانات التسليم");
  });

  it("الهيرو لا يعد بشيء عن التغليف", () => {
    const hero = readFileSync(resolve(ROOT, "src/components/sections/Hero.tsx"), "utf-8");
    expect(hero).not.toMatch(/تغليف|عبوة|كيس/);
  });
});
