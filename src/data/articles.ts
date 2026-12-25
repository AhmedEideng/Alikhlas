import { articleLibrary } from "./articles-content";
import type { Article } from "./article-types";

export type { Article, ArticleSource, ArticleExpert } from "./article-types";

/**
 * قائمة المقالات التوعوية.
 *
 * يفضل قابل للقراءة والتحرير بعيدًا عن التعريفات، وهذا الملف يبقى العقد
 * (الأنواع + الهوية التحريرية + المصدر الوحيد `articles` الذي تقرأه
 * السكربتات عبر `/src/data/articles.ts`).
 *
 * إضافة مقالة: عدّل `articles-content.ts` ثم `npm run build` (يعيد توليد
 * الميتا والبطاقات والخريطة تلقائيًا).
 */
export const articles: Article[] = articleLibrary;

/** عنوان الـ <title> لمقالة — يمنع تكرار منطق `seoTitle ?? title` في كل مستهلك. */
export const serpTitleOf = (article: Pick<Article, "title" | "seoTitle">): string =>
  article.seoTitle ?? article.title;
