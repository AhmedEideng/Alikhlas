import { describe, it, expect } from "vitest";
import { computeCartSummary } from "@/lib/cart-summary";
import { GOVERNORATE_SHIPPING, FREE_SHIPPING_THRESHOLD, getShippingCost } from "@/lib/site-config";

const GOV = GOVERNORATE_SHIPPING[0].name;

describe("computeCartSummary", () => {
  it("بدون محافظة: الشحن صفر والإجمالي النهائي = الإجمالي بعد الخصم", () => {
    const s = computeCartSummary({
      subtotalBeforeDiscount: 500,
      total: 450,
      governorate: "",
      appliedBundle: false,
    });
    expect(s.shipping).toBe(0);
    expect(s.grandTotal).toBe(450);
  });

  it("مع محافظة: الشحن يساوي تكلفة المحافظة للسلة والإجمالي يضيفه", () => {
    const s = computeCartSummary({
      subtotalBeforeDiscount: 500,
      total: 450,
      governorate: GOV,
      appliedBundle: false,
    });
    expect(s.shipping).toBe(getShippingCost(GOV, 500));
    expect(s.grandTotal).toBe(450 + s.shipping);
  });

  it("تحت حد الشحن المجاني: المسافة إليه موجبة والشحن غير مجاني", () => {
    const subtotal = FREE_SHIPPING_THRESHOLD - 100;
    const s = computeCartSummary({
      subtotalBeforeDiscount: subtotal,
      total: subtotal,
      governorate: GOV,
      appliedBundle: false,
    });
    expect(s.freeShippingApplied).toBe(false);
    expect(s.amountToFreeShipping).toBe(100);
  });

  it("عند حد الشحن المجاني أو فوقه: مجاني والمسافة صفر", () => {
    const s = computeCartSummary({
      subtotalBeforeDiscount: FREE_SHIPPING_THRESHOLD,
      total: FREE_SHIPPING_THRESHOLD,
      governorate: GOV,
      appliedBundle: false,
    });
    expect(s.freeShippingApplied).toBe(true);
    expect(s.amountToFreeShipping).toBe(0);
    expect(s.shipping).toBe(0);
  });

  it("عند اكتمال باقة: لا شريحة تالية", () => {
    const s = computeCartSummary({
      subtotalBeforeDiscount: 300,
      total: 300,
      governorate: "",
      appliedBundle: true,
    });
    expect(s.nextTier).toBeNull();
    expect(s.amountToNext).toBe(0);
  });

  it("إذا وُجدت شريحة تالية فالمسافة إليها = حدها - الإجمالي", () => {
    const s = computeCartSummary({
      subtotalBeforeDiscount: 300,
      total: 300,
      governorate: "",
      appliedBundle: false,
    });
    if (s.nextTier) {
      expect(s.amountToNext).toBe(s.nextTier.threshold - 300);
    } else {
      expect(s.amountToNext).toBe(0);
    }
  });
});
