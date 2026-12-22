export type ProductCategory = "men" | "women" | "devices";

export interface Product {
  /** Internal stable ID (e.g. "m-57") — used for cart, images, sheets. Never shown in URLs. */
  id: string;
  /** Pretty slug used in URLs (e.g. "hammer-of-thor-men-capsules"). Derived from nameEn. */
  slug: string;
  name: string;
  nameEn: string;
  /** Verified manufacturer brand only; omit when the package/supplier does not confirm it. */
  brand?: string;
  /** Official manufacturer part number only; never use the internal product ID here. */
  mpn?: string;
  /** Verified product barcode (GTIN/EAN/UPC), when available. */
  gtin?: string;
  category: ProductCategory;
  price: number; // EGP

  description: string;
  benefits: string[];
  ingredients?: string;
  usage?: string;
  badge?: string;
  emoji: string; // visual placeholder (fallback)
  image?: string; // مسار الصورة الحقيقية (اختياري) — مثال: "/images/1.webp"
  /** Historical customer-review summary imported from the store archive. */
  rating?: number;
  reviews?: number;
  /**
   * مؤشر توفّر: أي رقم > 0 يعني «متوفر» في السكيما والفيد والواجهة.
   * 🔄 (2026-12-13) بقرار المالك: `stock = 0` صار حالة بيع صالحة = «غير متاح
   * حاليًا» (م-06 جل تريند، م-31 سوتارا، م-48 تيتان الأحمر): الصفحة تبقى حية
   * ومفهرسة (OutOfStock في السكيما، شراء مقفول)، والمنتج يختفي من أسطح
   * التسوق (الأقسام/الأسعار/الباقات/المقالات). يحرس الانحراف اختبار
   * «سياسة التوفّر» في product-catalog-invariants — والخطأ هو صفر غير مقصود.
   */
  stock: number;
  featured?: boolean;
  /** مصفوفة بمعرفات المنتجات المقترحة للبيع المتقاطع (Cross-Sell) - اختياري */
  crossSell?: string[];
  /**
   * ألقاب بحثية بديلة (عامية/شعبية) — تدخل في:
   * meta description، Product JSON-LD (alternativeName)، سطر ظاهر أسفل
   * عنوان المنتج، وبحث الموقع. مثال: منتجات "قطرات" لها "نقط" المصري.
   */
  searchAliases?: string[];
  /**
   * عندما يخلو الاسم العربي من أي حروف لاتينية — لاستهداف استعلامات البراند
   * اللاتينية الأعلى طلباً (kreva gel ~7.4k ظهور/شهر، dooz ~1.7k). لا تمس
   * H1 ولا السكيما ولا الفيدز — العنوان وحده.
   */
  titleLatin?: string;
}

/**
 * والترتيب فقط — بلا `description`/`ingredients`/`usage`/`benefits`.
 *
 * عبر `CartProvider` والرئيسية (~47KB مضغوط). البطاقة تُولَّد في
 * `src/data/product-cards.generated.ts` (~5KB مضغوط) وتكفي للعرض والسلة،
 * بينما يُحمَّل الكتالوج الكامل عند الحاجة فقط (صفحة المنتج/البحث).
 */
export type ProductCardView = Pick<
  Product,
  "id" | "slug" | "name" | "nameEn" | "price" | "emoji" | "stock" | "category"
> &
  Partial<Pick<Product, "image" | "badge" | "featured" | "rating" | "reviews">> & {
    /** شارة الاستخدام محسوبة مسبقًا وقت التوليد (تقرأ نص الوصف الكامل). */
    badgeLabel?: string;
    badgeClass?: string;
  };

export const formatPrice = (price?: number) => (price ? `${price} ج.م` : "");
