/**
 * قائمة محافظات مصر + مصاريف الشحن.
 * (عميل إرسال الطلبات للـAPI انتقل إلى `@/lib/order-submit` — فصل المسؤوليات.)
 * قيم الشحن هنا تُستورد منه، والـ build يولّد من نفس المصدر
 * api/lib/config-db.json للسيرفر (artifact). لا يُعدَّل أي رقم يدويًا
 * في الـ JSON — بيتسحب عند أول build.
 */
import {
  GOVERNORATE_SHIPPING,
  FREE_SHIPPING_THRESHOLD,
  getShippingCost as sharedGetShippingCost,
} from "@/lib/site-config";

// إعادة تصدير للتوافق الخلفي — المصدر الفعلي هو site-config.
export { GOVERNORATE_SHIPPING, FREE_SHIPPING_THRESHOLD } from "@/lib/site-config";

export const EGYPT_GOVERNORATES = GOVERNORATE_SHIPPING.map((g) => g.name);

export function qualifiesForFreeShipping(subtotal: number): boolean {
  return subtotal >= FREE_SHIPPING_THRESHOLD;
}

/** 🚚 حساب مصاريف الشحن حسب المحافظة مع دعم الشحن المجاني */
export function getShippingCost(governorate: string, subtotal = 0): number {
  return sharedGetShippingCost(governorate, subtotal);
}

/** 🏷️ وصف منطقة الشحن */
export function getShippingLabel(governorate: string): string {
  const normalized = governorate.trim().replace(/\s+/g, " ");
  return GOVERNORATE_SHIPPING.find((g) => g.name === normalized)?.region ?? "وجه بحري";
}
