# معمارية النشر والتشغيل — المرجع الحاسم

> هذه الوثيقة هي المرجع الوحيد المعتمد لسؤال «أين يعمل الموقع وكيف يُنشر؟».
> تاريخ التحقق: 2026-12-25 (بفحص ترويسات الموقع الحي مباشرة).

## 1) أين يعمل الإنتاج فعلًا؟

**الإنتاج = Vercel** — مؤكد بالدليل المباشر من ترويسات https://alikhlasmedical.store:

```
server: Vercel
x-vercel-id: pdx1::…
x-vercel-cache: HIT
content-security-policy: … (مطابقة حرفيًا لـ config/security-headers.mjs)
```

- `vercel.json` هو ملف النشر الفعلي: 13 ترويسة أمان، 3 redirects، rewrite واحد.
- دوال `api/*.js` تعمل كـ Vercel Serverless Functions (النقطة الحيّة: `/api/health` → `{"status":"ok"}`).
- النشر تلقائي: أي push على `main` يبني وينشر (بعد نجاح CI).

## 2) مسار الاستضافة الذاتية (بديل موثّق — ليس الإنتاج)

`Dockerfile` + `docker-compose.yml` + `server/index.js` (Express 5) تقدّم نفس `dist` المبني بنفس الترويسات
(يستورد CSP من نفس `config/security-headers.mjs` — مصدر واحد). يُستخدم للطوارئ أو النقل لاحقًا:
`npm run build && npm start` (المنفذ 8080، و`/health` للفحص).

## 3) خط البناء (ماذا يحدث في كل `npm run build`)

1. `generate-product-cards.mjs` — كروت المنتجات المولّدة.
2. `generate-sitemap.mjs` — sitemap.xml + sitemap-images.xml + **68 JSON للأدلة** + lastmod.
3. `vite build` — حزم الواجهة.
4. `prerender-seo.mjs` — **183 صفحة HTML ثابتة** ببيانات JSON-LD وmeta كاملة.
5. `inject-critical-css.mjs` — تضمين CSS الحرج (113KB/صفحة).
6. `check-whatsapp-number.mjs` — يتوقف إذا الرقم غير 201150754147.
7. `check-analytics.mjs` — يتوقف إذا GA4 مفقود من الصفحات المبنية.

## 4) الأسرار — أين تعيش وأين لا تعيش

| السر | مكانه | ملاحظة |
|---|---|---|
| GOOGLE_SHEETS_WEBHOOK_URL | Vercel env | استقبال الطلبات في الشيت |
| GOOGLE_SHEETS_WEBHOOK_SECRET | Vercel env + Script Properties في Apps Script | يجب أن يتطابقا |
| GOOGLE_SHEETS_REVIEWS_TOKEN | Vercel env + REVIEW_READ_TOKEN في Apps Script | قراءة المراجعات |
| CSP_REPORT_ENDPOINT / SITE_URL (اختياريان) | Vercel env | يبنيان Report-To |

- **ممنوع** وجود أي سر في الريبو — يفحصه CI (Security Audit) وفحص أنماط الأسرار دوريًا.
- `GEMINI_API_KEY` كان سرًّا قديمًا لنظام النشر التلقائي المحذوف — **يُحذف يدويًا** من
  GitHub Settings → Secrets (لا يمكن حذفه من الريبو نفسه).

## 5) تصميم CSP — لماذاhash وليس nonce؟ (تدقيق 2026-12-25)

- `script-src 'self' 'sha256-…'` — السكربت المضمّن الوحيد في index.html (علم first-paint)
  مُجاز ببصمة SHA-256 يحرس تطابقها `data-integrity.test.mjs` مع كل تغيير.
  الـnonce يحتاج توليدًا لكل طلب (SSR) — وهذا الموقع SSG ثابت، فالبصمة هي التصميم الصحيح.
- `style-src 'self' 'unsafe-inline'` — **مقصود**: الـCSS الحرج مُضمّن داخل كل صفحة وقت البناء
  (محتواه يختلف من صفحة لصفحة، فتعذّر بصمته في ترويسة واحدة ثابتة). هذا هو النمط القياسي
  لمواقع SSG ذات الـcritical CSS، ولا يشكل ثغرة عملية هنا (لا يُحقن أي HTML مستخدم في الصفحات).
- `report-uri /api/csp-report` + Report-To — أي مخالفة تصلنا.

## 6) المراقبة والتنبيه

- `/api/health` → `{"status":"ok"}` (يفحصه health-check في CI).
- تقارير CSP تصل إلى `/api/csp-report`.
- **ملاحظة أداء (2026-12-25):** Lighthouse Mobile Monitor في CI قد يُظهر تحذير LCP
  عابرًا (ظهر في تشغيل #110 لصفحتي كريفا والرجالي واختفى في #109 بلا تغيير كودي) —
  تذبذب عدّاءات CI على محاكاة 4G البطيئة. صور الموقع أصلًا محسّنة
  (WebP + مقاسات متعددة + `loading="eager"` و`fetchpriority="high"` لعناصر LCP).
  التحذير استشاري لا يُفشل CI؛ إن تكرر 3 تشغيلات متتالية يُفتح بند تحسين أداء.

## 7) Google Apps Script (طلبات الشيت)

- الملف: `google-apps-script.gs` في جذر الريبو (v2 — idempotency + أعمدة الخصم).
- النشر يدوي من Apps Script editor — الخطوات كاملة في `docs/sheets-setup-ar.md`.
- يحرسه `data-integrity.test.mjs` (وجود الملف + علامات idempotency).
- أي تعديل في الملف يستلزم: نسخ المحتوى إلى المحرر → Deploy → New version.
