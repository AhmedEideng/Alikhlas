/**
 * توحيد نية المقارنات (تقرير السيو، القسم 4). كل صفحة هنا تُشير canonical
 * إلى صفحة المرجع الأشمل لنفس النية، ولا تُدرج في sitemap.
 * الصفحات الأصلية تبقى منشورة كما هي، ولا يُحذف شيء ولا يُحوَّل بـ301.
 * المفتاح: مسار الصفحة، القيمة: مسار المرجع.
 */
export const CANONICAL_OVERRIDES = {
  "/education/cialis-vs-viagra-vs-levitra": "/products/guides/viagra-vs-cialis-guide",
  "/education/delay-sprays-safe-use": "/products/guides/delay-product-forms-guide",
  "/products/guides/men-delay-gels-guide": "/products/guides/delay-product-forms-guide",
};

export function canonicalPathFor(path) {
  return CANONICAL_OVERRIDES[path] ?? path;
}
