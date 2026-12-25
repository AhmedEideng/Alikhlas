/**
 * أدلة تظهر أسفل كل قسم في صفحات التصنيف — يجب أن تكون كلها slugs حقيقية في `seoLandingPages`.
 * (روابط قديمة مثل men-products-prices-egypt كانت تشير لصفحات 404 وظهرت
 * في تقرير «غير موجود» في Search Console — يحرسها اختبار catalog-guide-links.)
 * (ملف بيانات منفصل عن مكوّن ProductCatalog حتى يبقى Fast refresh نقيًا —
 * تحذير react-refresh/only-export-components.)
 */
export const CATEGORY_GUIDE_LINKS: Record<
  "men" | "women" | "devices",
  ReadonlyArray<readonly [string, string]>
> = {
  men: [
    ["men-capsules-guide", "دليل كبسولات الرجال"],
    ["delay-product-forms-guide", "مقارنة منتجات التأخير"],
  ],
  women: [
    ["women-arousal-drops-guide", "دليل قطرات النساء"],
    ["women-honey-guide", "دليل عسل النساء للرغبة"],
  ],
  devices: [
    ["vacuum-pump-buying-guide", "مقارنة اليدوية والكهربائية"],
    ["traction-device-guide", "دليل أجهزة الشد والإطالة"],
  ],
};
