/**
 * ============================================================
 * Unit Tests — نظام الخصم المتدرج (Promo System) - سلّم التوفير
 * ============================================================
 * يختبر:
 *   - حساب الشرائح الصحيحة
 *   - انتهاء العرض في لحظة ثابتة (نهاية 31 يناير 2027 بتوقيت القاهرة)
 *   - حالات الحدود (edge cases)
 * ============================================================
 */

import { describe, it, expect } from "vitest";
import {
  getPromoTier,
  getNextTier,
  calcDiscount,
  applyPromoToSubtotal,
  isPromotionEnabled,
  PROMO_TIERS,
  PROMO_MIN_THRESHOLD,
  PROMO_END_NOTE,
  PROMO_ENDS_AT_ISO,
  PROMO_END_LABEL,
} from "@/lib/promo";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// تاريخ ثابت أثناء فترة العرض
const ACTIVE_DATE = new Date("2026-06-15T12:00:00Z");
// تاريخ بعد فترة طويلة
const EXPIRED_DATE = new Date("2027-02-02T00:00:00Z");

describe("isPromotionEnabled", () => {
  it("ساري قبل لحظة الانتهاء وينطفئ بعدها", () => {
    expect(isPromotionEnabled(ACTIVE_DATE)).toBe(true);
    expect(isPromotionEnabled(EXPIRED_DATE)).toBe(false);
  });

  it("لحظة الانتهاء هي بداية 1 فبراير 2027 بتوقيت القاهرة، أي نهاية 31 يناير (UTC+2 شتاءً)", () => {
    expect(PROMO_ENDS_AT_ISO).toBe("2027-01-31T22:00:00.000Z");
    expect(PROMO_END_LABEL).toBe("31 يناير 2027");
    const justBefore = new Date(Date.parse(PROMO_ENDS_AT_ISO) - 1);
    const atEnd = new Date(Date.parse(PROMO_ENDS_AT_ISO));
    expect(isPromotionEnabled(justBefore)).toBe(true);
    expect(isPromotionEnabled(atEnd)).toBe(false);
  });
});

describe("getPromoTier", () => {
  it("لا يوجد شريحة تحت 1000 ج.م", () => {
    expect(getPromoTier(0, ACTIVE_DATE)).toBeNull();
    expect(getPromoTier(100, ACTIVE_DATE)).toBeNull();
    expect(getPromoTier(999, ACTIVE_DATE)).toBeNull();
  });

  it("شريحة 10% من 1000 ج.م", () => {
    const tier = getPromoTier(1000, ACTIVE_DATE);
    expect(tier).not.toBeNull();
    expect(tier!.discount).toBe(0.1);
    expect(tier!.label).toBe("10%");
  });

  it("شريحة 10% عند 1499 ج.م (حدود عليا)", () => {
    const tier = getPromoTier(1499, ACTIVE_DATE);
    expect(tier!.discount).toBe(0.1);
  });

  it("شريحة 15% من 1500 ج.م", () => {
    const tier = getPromoTier(1500, ACTIVE_DATE);
    expect(tier!.discount).toBe(0.15);
    expect(tier!.label).toBe("15%");
  });

  it("شريحة 20% من 2000 ج.م", () => {
    const tier = getPromoTier(2000, ACTIVE_DATE);
    expect(tier!.discount).toBe(0.2);
    expect(tier!.label).toBe("20%");
  });

  it("شريحة 20% لمبالغ كبيرة جداً", () => {
    const tier = getPromoTier(50000, ACTIVE_DATE);
    expect(tier!.discount).toBe(0.2);
  });

  it("بعد لحظة الانتهاء لا توجد شريحة ولا خصم", () => {
    expect(getPromoTier(5000, EXPIRED_DATE)).toBeNull();
    expect(calcDiscount(5000, EXPIRED_DATE)).toBe(0);
  });
});

describe("getNextTier", () => {
  it("الشريحة التالية من 0 هي 1000", () => {
    const next = getNextTier(0, ACTIVE_DATE);
    expect(next!.threshold).toBe(1000);
  });

  it("الشريحة التالية من 1100 هي 1500", () => {
    const next = getNextTier(1100, ACTIVE_DATE);
    expect(next!.threshold).toBe(1500);
  });

  it("الشريحة التالية من 1600 هي 2000", () => {
    const next = getNextTier(1600, ACTIVE_DATE);
    expect(next!.threshold).toBe(2000);
  });

  it("لا شريحة تالية فوق 2000", () => {
    expect(getNextTier(2000, ACTIVE_DATE)).toBeNull();
    expect(getNextTier(5000, ACTIVE_DATE)).toBeNull();
  });
});

describe("calcDiscount", () => {
  it("0 خصم تحت الحد الأدنى", () => {
    expect(calcDiscount(500, ACTIVE_DATE)).toBe(0);
  });

  it("خصم 10% على 1000 = 100 ج.م", () => {
    expect(calcDiscount(1000, ACTIVE_DATE)).toBe(100);
  });

  it("خصم 15% على 1500 = 225 ج.م", () => {
    expect(calcDiscount(1500, ACTIVE_DATE)).toBe(225);
  });

  it("خصم 20% على 2000 = 400 ج.م", () => {
    expect(calcDiscount(2000, ACTIVE_DATE)).toBe(400);
  });

  it("يُقرّب لأقرب عدد صحيح", () => {
    // 1101 * 0.10 = 110.1 → 110
    expect(calcDiscount(1101, ACTIVE_DATE)).toBe(110);
    // 1501 * 0.15 = 225.15 → 225
    expect(calcDiscount(1501, ACTIVE_DATE)).toBe(225);
  });
});

describe("applyPromoToSubtotal", () => {
  it("1000 - 10% = 900", () => {
    expect(applyPromoToSubtotal(1000, ACTIVE_DATE)).toBe(900);
  });

  it("بدون خصم تحت الحد", () => {
    expect(applyPromoToSubtotal(200, ACTIVE_DATE)).toBe(200);
  });
});

describe("PROMO_TIERS consistency", () => {
  it("الشرائح مرتبة من الأعلى للأدنى", () => {
    for (let i = 0; i < PROMO_TIERS.length - 1; i++) {
      expect(PROMO_TIERS[i].threshold).toBeGreaterThan(PROMO_TIERS[i + 1].threshold);
      expect(PROMO_TIERS[i].discount).toBeGreaterThan(PROMO_TIERS[i + 1].discount);
    }
  });

  it("PROMO_MIN_THRESHOLD = أقل شريحة", () => {
    expect(PROMO_MIN_THRESHOLD).toBe(PROMO_TIERS[PROMO_TIERS.length - 1].threshold);
  });
});

/**
 * (R26) حارس ضد الإلحاح المصطنع: شريط «عرض رأس السنة» (سابقًا سلّم
 * التوفير) يجب أن يبقى بانتهاء عرض لا ينتهي — وهو إيحاء مضلل
 * (قانون حماية المستهلك 181/2018). التوسيم الموسمي لا يفتح باب الإلحاح.
 */
describe("NewYearPromo، بلا عدّاد زمني", () => {
  const SOURCE = readFileSync(
    resolve(process.cwd(), "src/components/sections/NewYearPromo.tsx"),
    "utf-8",
  );

  it("لا يستخدم دوال العدّاد ولا مؤقّتًا", () => {
    expect(SOURCE).not.toContain("getTimeLeft");
    expect(SOURCE).not.toContain("getPromoEndIso");
    expect(SOURCE).not.toContain("setInterval");
    expect(SOURCE).not.toContain("useEffect");
  });

  it("لا يحتوي أي صيغة توحي بانتهاء قريب", () => {
    for (const banned of ["تتجدد الدورة", "ينتهي خلال", "باقي على انتهاء", "الوقت المتبقي"]) {
      expect(SOURCE).not.toContain(banned);
    }
  });

  it("يعرض تاريخ انتهاء العرض الحقيقي", () => {
    expect(SOURCE).toContain("PROMO_END_NOTE");
    expect(PROMO_END_NOTE).toContain("31 يناير 2027");
  });

  it("يخفي الشريط كليًا بعد الانتهاء", () => {
    expect(SOURCE).toContain("isPromotionEnabled()");
  });
});
