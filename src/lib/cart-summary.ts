import { getNextTier } from "@/lib/promo";
import {
  FREE_SHIPPING_THRESHOLD,
  getShippingCost,
  qualifiesForFreeShipping,
} from "@/lib/governorates";

export interface CartSummaryInput {
  /** الإجمالي قبل الخصم (مجموع أسعار العناصر). */
  subtotalBeforeDiscount: number;
  /** الإجمالي بعد الخصم وقبل الشحن. */
  total: number;
  /** المحافظة المختارة، فارغة إذا لم تُختر بعد. */
  governorate: string;
  /** هل اكتملت باقة؛ وقتها لا تُعرض شريحة الخصم التالية. */
  appliedBundle: boolean;
}

export interface CartSummary {
  freeShippingApplied: boolean;
  shipping: number;
  grandTotal: number;
  nextTier: ReturnType<typeof getNextTier>;
  /** المبلغ الناقص للوصول للشريحة التالية (0 إذا لا توجد شريحة). */
  amountToNext: number;
  /** المبلغ الناقص للشحن المجاني (0 إذا تحقق). */
  amountToFreeShipping: number;
}

/**
 * حساب ملخص السلة المعروض في صفحة السلة: الشحن حسب المحافظة،
 * والإجمالي النهائي، والمسافة للشريحة التالية وللشحن المجاني.
 * دالة نقية بلا حالة واجهة، فتُختبر بدون تشغيل الصفحة.
 */
export function computeCartSummary(input: CartSummaryInput): CartSummary {
  const { subtotalBeforeDiscount, total, governorate, appliedBundle } = input;

  const freeShippingApplied = qualifiesForFreeShipping(subtotalBeforeDiscount);
  const shipping = governorate ? getShippingCost(governorate, subtotalBeforeDiscount) : 0;

  const nextTier = appliedBundle ? null : getNextTier(subtotalBeforeDiscount);
  const amountToNext = nextTier ? nextTier.threshold - subtotalBeforeDiscount : 0;
  const amountToFreeShipping = Math.max(FREE_SHIPPING_THRESHOLD - subtotalBeforeDiscount, 0);

  return {
    freeShippingApplied,
    shipping,
    grandTotal: total + shipping,
    nextTier,
    amountToNext,
    amountToFreeShipping,
  };
}
