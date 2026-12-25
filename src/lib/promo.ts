/**
 * ============================================================
 * عرض رأس السنة 2027 — توفير تلقائي على السلة (New Year 2027)
 * ============================================================
 * نفس الخصم المتدرّج باسم حملة موسمية جديدة (قرار المالك 2026-11-16):
 * بلا كود وبلا باب خلفي، والنسب والحدود لم تتغير:
 *
 *   من 1,000 ج.م  →  خصم 10%
 *   من 1,500 ج.م  →  خصم 15%
 *   من 2,000 ج.م  →  خصم 20%
 *
 * التوسيم موسمي والصدق دائم: الملاحظة المعلنة تقول صراحةً أن النسب
 * سارية دائمًا (حارس R26 في promo.test.ts يمنع أي صيغة إلحاح مصطنع
 * أو عدّاد زمني في الواجهة — قانون حماية المستهلك 181/2018).
 * ============================================================
 */

import {
  PROMO_TIERS as SHARED_PROMO_TIERS,
  PROMO_MIN_THRESHOLD as SHARED_MIN,
  type PromoTier,
} from "./site-config";
export type { PromoTier } from "./site-config";

export const PROMO_TITLE = "عرض رأس السنة 2027";
export const PROMO_TAGLINE = "سنة جديدة بتوفير أكبر، والخصم يزيد مع كل جنيه في سلتك";
export const PROMO_ORDER_LABEL = "عرض رأس السنة 2027: خصم تلقائي على السلة";
/** شارة سنة الحملة (بادج صغير بجوار اسم العرض في شريط الرئيسية). */
export const PROMO_CAMPAIGN_BADGE = "2027";

/**
 * (إلحاح مصطنع). الخصم حقيقي ومستمر، فنصّه يجب أن يقول ذلك صراحةً.
 */
export const PROMO_PERMANENCE_NOTE =
  "النسب سارية دائمًا على كل الطلبات، وتُطبَّق في السلة قبل الدفع";

/**
 * نظام التجديد التلقائي كل 3 أيام.
 * نقسم الزمن إلى دورات ثابتة من 3 أيام متتالية تبدأ من 1 يناير 2026.
 */
export const PROMO_CYCLE_DURATION_MS = 3 * 24 * 60 * 60 * 1000; // 3 أيام بالمللي ثانية
const PROMO_EPOCH_MS = new Date("2026-01-01T00:00:00Z").getTime(); // نقطة البداية الثابتة

export function getPromoEndIso(now: Date = new Date()): string {
  const nowMs = now.getTime();
  if (nowMs < PROMO_EPOCH_MS) {
    return new Date(PROMO_EPOCH_MS + PROMO_CYCLE_DURATION_MS).toISOString();
  }
  const elapsed = nowMs - PROMO_EPOCH_MS;
  const currentCycle = Math.floor(elapsed / PROMO_CYCLE_DURATION_MS);
  const nextExpiryMs = PROMO_EPOCH_MS + (currentCycle + 1) * PROMO_CYCLE_DURATION_MS;
  return new Date(nextExpiryMs).toISOString();
}

/**
 * الشرائح مصدرها الوحيد site-config.ts (الـ build يولّد منه نسخة JSON للسيرفر).
 * مرتّبة من الأعلى للأدنى — مهم لمنطق الحساب (find أول شريحة يساوي/يقل عنها المبلغ).
 */
export const PROMO_TIERS: PromoTier[] = SHARED_PROMO_TIERS;

export const PROMO_MIN_THRESHOLD: number = SHARED_MIN;

// حالة "انتهاء". ودوال الدورة (getPromoEndIso/getTimeLeft) أداة حسابية
// مُختبرة بلا مستخدم في الواجهة بعد R26، وليست مفتاح تفعيل.
export function isPromotionEnabled(_now: Date = new Date()): boolean {
  // البرنامج دائم (قرار المالك) — والدرجات سارية دائمًا في السلة
  return true;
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

export interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
  ended: boolean;
}

export function getTimeLeft(now: Date = new Date()): TimeLeft {
  const end = new Date(getPromoEndIso(now)).getTime();
  const diff = end - now.getTime();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0, ended: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, totalMs: diff, ended: false };
}
