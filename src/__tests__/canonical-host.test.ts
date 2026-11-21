import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

import { canonicalHost, canonicalHostRedirect } from "../../server/canonical-host.js";

/**
 *
 * العيب الأصلي: لا يوجد أي تحويل من `www.alikhlasmedical.store` إلى النطاق
 * الأساسي (0 من 175 قاعدة), فالموقع يُخدَم كاملًا على النطاقين، والـ canonical
 * وحده يحمل عبء منع التكرار. التحويل 301 هو الإشارة القياسية الأقوى.
 *
 * القاعدة موجودة الآن في مكانين ويجب أن يبقيا متطابقين:
 *   • vercel.json — قاعدة `has: host` (تُختبر هنا).
 *   • server/canonical-host.js — للنشر الذاتي (Express).
 */

const ROOT = resolve(__dirname, "../..");

describe("www → apex redirect (self-hosted helper)", () => {
  it("derives the canonical host from SITE_URL with a production fallback", () => {
    expect(canonicalHost(undefined)).toBe("alikhlasmedical.store");
    expect(canonicalHost("https://alikhlasmedical.store")).toBe("alikhlasmedical.store");
    expect(canonicalHost("https://shop.example.com:8443/")).toBe("shop.example.com:8443");
    expect(canonicalHost("not a url")).toBe("alikhlasmedical.store");
  });

  it("redirects www to the apex, preserving path and query", () => {
    expect(
      canonicalHostRedirect({
        hostHeader: "www.alikhlasmedical.store",
        siteUrl: "https://alikhlasmedical.store",
        protocol: "https",
        originalUrl: "/products/men?page=2",
      }),
    ).toBe("https://alikhlasmedical.store/products/men?page=2");
  });

  it("does nothing for the apex host", () => {
    expect(
      canonicalHostRedirect({
        hostHeader: "alikhlasmedical.store",
        siteUrl: "https://alikhlasmedical.store",
        protocol: "https",
        originalUrl: "/",
      }),
    ).toBeNull();
  });

  it("does not hijack unrelated hosts that merely start with www.", () => {
    expect(
      canonicalHostRedirect({
        hostHeader: "www.somebody-else.com",
        siteUrl: "https://alikhlasmedical.store",
        protocol: "https",
        originalUrl: "/",
      }),
    ).toBeNull();
  });

  it("honours a custom SITE_URL (staging/self-hosted domain)", () => {
    expect(
      canonicalHostRedirect({
        hostHeader: "www.staging.example.com",
        siteUrl: "https://staging.example.com",
        protocol: "https",
        originalUrl: "/cart",
      }),
    ).toBe("https://staging.example.com/cart");
  });
});

describe("www → apex redirect (vercel.json parity)", () => {
  interface Redirect {
    source: string;
    destination: string;
    permanent?: boolean;
    has?: Array<{ type: string; value: string }>;
  }
  const vercel = JSON.parse(readFileSync(resolve(ROOT, "vercel.json"), "utf-8")) as {
    redirects: Redirect[];
  };

  it("declares a host-scoped permanent redirect to the apex domain", () => {
    const rule = vercel.redirects.find((r) =>
      r.has?.some((h) => h.type === "host" && h.value === "www.alikhlasmedical.store"),
    );
    expect(rule, "missing www → apex redirect in vercel.json").toBeDefined();
    expect(rule!.destination).toBe("https://alikhlasmedical.store/$1");
    expect(rule!.permanent).toBe(true);
  });

  it("never redirects the apex back to www (that would be an infinite loop)", () => {
    // 🚨 العيب الفعلي (2026-11-23): لوحة Vercel كانت بتحوّل apex → www،
    // وvercel.json بتحوّل www → apex، فالنتيجة ERR_TOO_MANY_REDIRECTS على
    // النطاقين. التحويل مسموح في اتجاه واحد فقط: www → apex.
    const backToWww = vercel.redirects.filter(
      (rule) =>
        rule.destination.includes("//www.") ||
        rule.has?.some((h) => h.type === "host" && h.value === "alikhlasmedical.store"),
    );
    expect(backToWww).toEqual([]);
  });

  it("evaluates the host-scoped rule before path rules", () => {
    // Vercel يقيّم القواعد من الأعلى للأسفل؛ قاعدة www يجب أن تكون أولًا
    // وإلا حُوّل المستخدم إلى مسار على www قبل التقاط المضيف.
    expect(Boolean(vercel.redirects[0].has?.length)).toBe(true);
  });
});

describe("noindex على أي نطاق غير النطاق الرسمي", () => {
  interface HeaderRule {
    source: string;
    has?: Array<{ type: string; value: string }>;
    headers?: Array<{ key: string; value: string }>;
  }
  const vercel = JSON.parse(readFileSync(resolve(ROOT, "vercel.json"), "utf-8")) as {
    headers: HeaderRule[];
  };
  const robotsOf = (rule: HeaderRule) =>
    rule.headers?.find((h) => h.key.toLowerCase() === "x-robots-tag")?.value ?? "";

  it("يحجب الفهرسة على نسخ المعاينة *.vercel.app", () => {
    // نسخ المعاينة بتنشر نفس الموقع على نطاق فرعي عام، وجوجل بيفهرسها،
    // فتظهر نسخ قديمة من الموقع في نتائج البحث. الوسم هنا يمنع الفهرسة
    // من غير ما نلمس النطاق الرسمي.
    const rule = vercel.headers.find(
      (r) => robotsOf(r).includes("noindex") && r.has?.some((h) => h.type === "host"),
    );
    expect(rule, "missing noindex header for preview hosts").toBeDefined();
    expect(
      rule!.has!.some((h) => h.value.includes("vercel(?:\\\\.app)?")) ||
        rule!.has!.some((h) => h.value.includes("vercel") && h.value.includes("app")),
    ).toBe(true);
    expect(rule!.source).toBe("/(.*)");
  });

  it("لا يضع noindex على النطاق الرسمي", () => {
    const apexRule = vercel.headers.find((r) =>
      r.has?.some((h) => h.type === "host" && h.value === "alikhlasmedical.store"),
    );
    expect(apexRule).toBeUndefined();
    const catchAll = vercel.headers.find((r) => r.source === "/(.*)" && !r.has?.length);
    expect(robotsOf(catchAll!)).not.toContain("noindex");
  });
});
