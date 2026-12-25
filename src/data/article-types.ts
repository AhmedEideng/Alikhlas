/**
 * أنواع المقالات — وحدة أنواع مستقلة حتى لا تنشأ تبعية دائرية بين
 * articles.ts وarticles-content.ts (madge كان يرصدها).
 */

export interface ArticleSource {
  title: string;
  url: string;
  publisher: string;
}

export interface ArticleExpert {
  name: string;
  role: string;
  credentials: string;
}

export interface Article {
  image?: string;
  /**
   * يُستخدم في <img alt> وفي image:caption داخل خريطة الصور (شرط جوجل للصور).
   */
  imageAlt?: string;
  slug: string;
  title: string;
  /**
   * عنوان لعرض نتائج البحث فقط — يُستخدم في <title> وog:title حين يتجاوز
   * العنوان الأصلي 62 حرفًا. H1 والـ JSON-LD headline يبقيان على العنوان الكامل.
   */
  seoTitle?: string;
  excerpt: string;
  category: string;
  readMin: number;
  emoji: string;
  content: string;
  keyTakeaways?: string[];
  author: ArticleExpert;
  reviewer: ArticleExpert;
  /** المحتوى المولّد آليًا: الـ JSON-LD لا يعرض reviewedBy (لا مراجعة بشرية). */
  autoReviewed?: boolean;
  publishedAt: string;
  updatedAt: string;
  sources: ArticleSource[];
}
