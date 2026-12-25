/**
 * أنواع صفحات الهبوط — وحدة أنواع مستقلة تكسر التبعية الدائرية بين
 * landing-pages.ts وlanding-pages-new/-extra (madge كان يرصدها).
 */

export interface SeoLandingSection {
  heading: string;
  /** فقرة الافتتاح: تجيب على سؤال العنوان في أول سطرين قبل أي خلفية */
  body: string;
  /** فقرات التوسّع: تفصيل بشري طويل بعد فقرة الافتتاح */
  paragraphs?: string[];
  /** نقاط عملية سريعة (تُقرأ كقائمة في الصفحة وفي HTML الثابت) */
  bullets?: string[];
}

export interface SeoLandingFaq {
  question: string;
  answer: string;
}

export interface SeoLandingLink {
  label: string;
  href: string;
  description: string;
}

export interface SeoLandingComparison {
  caption: string;
  columns: string[];
  /** كل صف: الخلية الأولى اسم البند، ثم خلية لكل عمود بعد الأول */
  rows: string[][];
}

export interface SeoLandingPage {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  eyebrow: string;
  heroDescription: string;
  intro: string;
  /** 3-5 نقاط تُقرأ في أعلى الصفحة (قيمة القارئ السريع) */
  keyTakeaways?: string[];
  sections: SeoLandingSection[];
  /** جدول مقارنة واحد (اختياري لكنه إلزامي لصفحات «أيهما أختار») */
  comparison?: SeoLandingComparison;
  productIds: string[];
  links: SeoLandingLink[];
  faqs: SeoLandingFaq[];
  primaryKeyword: string;
  relatedKeywords: string[];
  /** true = إخفاء الصفحة من محركات البحث (noindex) + استبعادها من sitemap */
  noindex?: boolean;
  sources?: { title: string; url: string; publisher: string }[];
  updatedAt?: string;
}

/**
 * صفحات الهبوط والأدلة الشرائية (SEO Guides) — **نظام موحّد لكل صفحة هبوط**.
 *
 * كل صفحة هنا تُكتب بنفس القالب، لأن القالب نفسه هو ما يحرسه
 * `src/__tests__/landing-page-depth.test.ts`:
 *   • عمق حقيقي: 1300 كلمة على الأقل في المتن، 7 أقسام أو أكثر، وكل قسم
 *     فقرة افتتاح + فقرتين توسّع + نقاط عملية (محتوى بشري طويل لا بطاقة قصيرة).
 *   • نية بحث واحدة: كلمة أساسية واحدة في العنوان والافتتاح والمتن، وكلمات
 *     مرتبطة تظهر طبيعيًا في العناوين والفقرات.
 *   • لا تكرار: ممنوع تكرار أي جملة أو أي مقطع من 10 كلمات بين صفحتين،
 *     وممنوع تكرار سؤال بين صفحتين — كل صفحة تكتب من الصفر.
 *   • إجابة أولًا: فقرة الافتتاح ترد على سؤال العنوان قبل أي مقدمة.
 *   • صفر أرقام مالية: لا سعر مكتوب باليد (السعر يُقرأ من صفحة المنتج).
 *   • صفر وعود: لا ادعاء علاجي ولا صيغة تفوّق، والتحذيرات ومتى تُستبعد
 *     ومتى تراجع مختصًا موجودة في كل صفحة.
 *   • مصدران موثوقان على الأقل، وتاريخ تحديث ظاهر.
 */
