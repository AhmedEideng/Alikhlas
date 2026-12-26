/**
 * ============================================================
 * عرض رأس السنة 2027 — توفير تلقائي على السلة (New Year 2027)
 * ============================================================
 * نفس الخصم المتدرّج باسم حملة موسمية (بلا كود وبلا باب خلفي):
 *
 *   من 1,000 ج.م  →  خصم 10%
 *   من 1,500 ج.م  →  خصم 15%
 *   من 2,000 ج.م  →  خصم 20%
 *
 * قرار المالك (2026-12-26): العرض ساري حتى نهاية 31 يناير 2027 بتوقيت
 * القاهرة، ثم يتوقف. التاريخ حقيقي ومعلن، ولا يوجد عدّاد زمني ولا تجديد
 * تلقائي (قانون حماية المستهلك 181/2018: لا إلحاح مصطنع).
 * ============================================================
 */

import {
  PROMO_TIERS as SHARED_PROMO_TIERS,
  PROMO_MIN_THRESHOLD as SHARED_MIN,
  PROMO_ENDS_AT_ISO,
  PROMO_END_LABEL,
  type PromoTier,
} from "./site-config";
export type { PromoTier } from "./site-config";
export { PROMO_ENDS_AT_ISO, PROMO_END_LABEL };

export const PROMO_TITLE = "عرض رأس السنة 2027";
export const PROMO_TAGLINE = "سنة جديدة بتوفير أكبر، والخصم يزيد مع كل جنيه في سلتك";
export const PROMO_ORDER_LABEL = "عرض رأس السنة 2027: خصم تلقائي على السلة";
/** شارة سنة الحملة (بادج صغير بجوار اسم العرض في شريط الرئيسية). */
export const PROMO_CAMPAIGN_BADGE = "2027";

/**
 * نص سريان العرض للزائر. تاريخ حقيقي فقط، بلا صيغ مثل «ينتهي خلال» أو
 * «الوقت المتبقي» (يمنعها حارس R26 في promo.test.ts).
 */
export const PROMO_END_NOTE = `العرض ساري حتى نهاية ${PROMO_END_LABEL}، والنسب تُطبَّق في السلة قبل الدفع`;

/**
 * الشرائح مصدرها الوحيد site-config.ts (الـ build يولّد منه نسخة JSON للسيرفر).
 * مرتّبة من الأعلى للأدنى — مهم لمنطق الحساب (find أول شريحة يساوي/يقل عنها المبلغ).
 */
export const PROMO_TIERS: PromoTier[] = SHARED_PROMO_TIERS;

export const PROMO_MIN_THRESHOLD: number = SHARED_MIN;

/** الخصم يُطبَّق قبل لحظة الانتهاء فقط. نفس المقارنة يستخدمها السيرفر. */
export function isPromotionEnabled(now: Date = new Date()): boolean {
  return now.getTime() < Date.parse(PROMO_ENDS_AT_ISO);
}

export function getPromoTier(subtotal: number, now: Date = new Date()): PromoTier | null {
  if (!isPromotionEnabled(now)) return null;
  return PROMO_TIERS.find((tier) => subtotal >= tier.threshold) ?? null;
}

export function getNextTier(subtotal: number, now: Date = new Date()): PromoTier | null {
  if (!isPromotionEnabled(now)) return null;
  const ascending = [...PROMO_TIERS].sort((a, b) => a.threshold - b.threshold);
  return ascending.find((tier) => subtotal < tier.threshold) ?? null;
}

export function calcDiscount(subtotal: number, now: Date = new Date()): number {
  const tier = getPromoTier(subtotal, now);
  if (!tier) return 0;
  return Math.round(subtotal * tier.discount);
}

export function applyPromoToSubtotal(subtotal: number, now: Date = new Date()): number {
  return subtotal - calcDiscount(subtotal, now);
}
