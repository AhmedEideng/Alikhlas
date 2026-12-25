import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// 🧹 (2026-11-16) مرجع الستايل الكامل صار الكتلة المُحقنة في dist/index.html:
// ملف dist/assets/index-*.css لم يعد يُبني — يُحذف بعد التحقيق في كل صفحة
// (scripts/inject-critical-css.mjs) لأن أي متصفح لم يعد يطلبه أبدًا.
// المرجع المضمون بنيويًا هو نفس البايتات التي كتبها سكربت التحقيق في كل
// صفحة. الاختبار يحفظ العهد: كل صفحة تحمل الكتلة كاملةً حرفيًا، بلا أي
// طلب CSS خارجي، وبلا أي وسم stylesheet، وبدون جافاسكربت أيضًا.
const inlineHtml = readFileSync(resolve(process.cwd(), "dist/index.html"), "utf8");
const css = inlineHtml.match(/<style id="entry-stylesheet">([\s\S]*?)<\/style>/)?.[1];
if (!css) throw new Error("Build the site before running the stylesheet test");
const paths = [
  "/",
  "/products/men",
  "/products/hammer-of-thor-men-capsules",
  "/education",
  "/about",
  "/cart",
];

for (const width of [390, 1440]) {
  test(`initial CSS matches the complete stylesheet at ${width}px`, async ({ browser }) => {
    test.setTimeout(120_000);
    const context = await browser.newContext({
      viewport: { width, height: 800 },
      javaScriptEnabled: true,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    let cssRequests = 0;
    page.on("request", (request) => {
      if (/\/assets\/index-[^/]*\.css/.test(request.url())) cssRequests++;
    });
    await page.route("**/*", async (route) => {
      // Avoid font-display: optional cache timing differences between navigations.
      if (route.request().url().includes("/fonts/")) {
        await route.abort();
      } else await route.continue();
    });
    for (const path of paths) {
      cssRequests = 0;
      await page.goto(`http://127.0.0.1:8080${path}`, { waitUntil: "networkidle" });
      expect(cssRequests, `entry CSS request on ${path}`).toBe(0);
      expect(await page.locator("#entry-stylesheet").textContent()).toBe(css);
      expect(await page.locator(`link[rel="stylesheet"]`).count()).toBe(0);
    }
    await context.close();
  });
}

test("inline stylesheet works without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const path of paths) {
    await page.goto(`http://127.0.0.1:8080${path}`, { waitUntil: "domcontentloaded" });
    expect(await page.locator("#entry-stylesheet").textContent()).toBe(css);
    expect(
      await page
        .locator("#entry-stylesheet")
        .evaluate((style) => Boolean((style as HTMLStyleElement).sheet)),
    ).toBe(true);
  }
  await context.close();
});
