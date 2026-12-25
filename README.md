# الإخلاص ميديكال — Al Ikhlas Medical

متجر إلكتروني ومنصة توعية صحية مصربية متخصصة في منتجات الصحة والسعادة الزوجية للرجال والنساء والأجهزة المنزلية — عربي بالكامل (RTL)، دفع عند الاستلام، والطلب يُرسَل عبر واتساب مع تسجيله في Google Sheets.

**الموقع الحي:** https://alikhlasmedical.store

## البنية التقنية

| الطبقة | التقنية |
|---|---|
| الواجهة | React 19 + TanStack Router (file-based) + Tailwind CSS 4 + TypeScript strict |
| البناء | Vite 8 + SSG prerender (**183 صفحة HTML ثابتة**) + CSS حرج مضمّن (113KB/صفحة) |
| الخادم | Express 5 (استضافة ذاتية/Docker) + دوال `api/` serverless على Vercel |
| الطلبات | واتساب (201150754147) + Google Sheets webhook عبر `google-apps-script.gs` |
| البيانات | مصدر واحد للحقيقة في `src/data` — يُولَّد منه وقت البناء: products-db / config-db / bundles-db / الكروت / السitemap |
| الأمان | CSP صارمة (script-src ببصمة SHA-256 لا unsafe-inline) + rate limiting + تحقق أسعار على الخادم + Report-To |

## خريطة المشروع

```
src/data        مصدر الحقيقة: 85 منتج + 68 دليل + 8 مقالات + سياسات + FAQs
src/lib         المنطق: SEO/JSON-LD + روابط داخلية + شحن + عروض + تحليلات + واتساب
src/routes      26 ملف路由 = كل صفحات الموقع (منتجات، أدلة، تعليمي، إنجليزي، سياسات)
src/components  مكوّنات الواجهة (ProductCard, SearchBar, FloatingActions…)
src/features    صور المنتجات ومراجعات العملاء
server/         Express: ضغط + CSP + /health + تقديم dist + fallback
api/            submit-order, submit-review, reviews, csp-report, errors, ga-pageview, health
scripts/        خط البناء والجودة: prerender-seo, generate-sitemap, تدقيقات SEO/منتجات, data-integrity
config/         CSP + Report-To + حدود الطلبات + تواريخ المحتوى
e2e/            10 مواصفات Playwright (56 اختبار متصفح)
public/         صور WebP + خط Cairo ذاتي + robots/sitemaps/feeds + PWA
docs/           التوثيق العربي الكامل (الفهرس أدناه)
```

## الأوامر الأساسية

```bash
npm install && npm run dev      # تشغيل محلي
npm run build                   # بناء الإنتاج الكامل (كروت + sitemap + prerender + CSS حرج + حراس)
npm test                        # سلامة البيانات + ترويسات الأمان + تطابق JSON الأدلة + vercel routes
npm run test:unit               # 1148 اختبار وحدة (vitest)
npm run test:e2e                # 56 اختبار متصفح (playwright)
npm run ci                      # lint + typecheck + test:all (حزمة CI كاملة)
npm run seo:audit:strict        # تدقيق SEO (صفر أخطاء)
npm run product:audit:strict    # تدقيق كتالوج المنتجات
npm run health-check            # فحص المخرجات المبنية
npm run check:budget            # ميزانية حجم JS
npm run check:unused            # تقرير الكود غير المستخدم (knip)
```

## بوابات الجودة (CI — 7 وظائف على كل push)

1. 🔗 فحص حياة مصادر المقالات
2. 🔍 Lint + Typecheck + 1148 وحدة + سلامة البيانات (+ تقرير knip غير معطّل)
3. 🛡 تدقيق الثغرات (يتوقف عند high/critical)
4. 🏗 بناء + prerender + sitemap + JSON-LD schemas + health-check + seo/product audits
5. 🚦 Lighthouse Budget + Mobile Monitor
6. 🧪 متصفح حقيقي: تدفق الشراء كامل (56 اختبار)

## النشر

- **الإنتاج الفعلي: Vercel** (مؤكد من ترويسات `server: Vercel` و`x-vercel-id`) — التفاصيل في `docs/deployment-architecture-ar.md`.
- مسار بديل ذاتي الاستضافة: `Dockerfile` + `docker-compose.yml` + `npm start` (Express).
- الأسرار كلها في لوحة Vercel فقط؛ لا أسرار في الريبو (يفحصه CI).

## فهرس التوثيق (`docs/`)

| الملف | المحتوى |
|---|---|
| `deployment-architecture-ar.md` | معمارية النشر: Vercel/Docker/Dockerfile، خط البناء، الأسرار، CSP، المراقبة |
| `domain-vercel-ar.md` | ربط الدومين وإعداد Vercel |
| `secrets-setup-ar.md` | إعداد الأسرار في Vercel وGoogle |
| `sheets-setup-ar.md` | نشر google-apps-script.gs وربط الشيت |
| `seo-egypt-plan-ar.md` | خطة SEO للسوق المصري |
| `indexing-launch-ar.md` | خطة الفهرسة والإطلاق |
| `landing-pages-system.md` | مواصفة نظام الأدلة (1300+ كلمة لكل دليل + حارس تطابق JSON) |
| `content-dates.md` | نظام تواريخ المحتوى وlastmod |
| `analytics-gtm-ar.md` | إعداد GA4/GTM |
| `ai-crawler-policy-ar.md` | سياسة زواحف الذكاء الاصطناعي في robots.txt |

## مبادئ ثابتة

- لهجة مصرية راقية في كل النسخ، بلا مبالغات وعود علاجية، وبلا مصطلحات تخدير.
- الرقم الرسمي الوحيد: **01150754147** — يحرسه البناء (`check-whatsapp-number`).
- ممنوع كتابة أي سعر يدويًا في النسخ — الأسعار تُقرأ من `src/data/products` فقط (حارس في اختبارات العمق والسياسات).
- المنتجات غير المتاحة تبقى صفحاتها حية بوسم «غير متاح حاليًا» بلا أزرار شراء.
