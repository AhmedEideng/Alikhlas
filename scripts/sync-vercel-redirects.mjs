/**
 * يضبط `vercel.json` على قواعد المنصة فقط (توجيه النطاق www → النطاق الأساسي).
 *
 * يحافظ على تحويلات الروابط القديمة من `scripts/product-redirects.json` (301).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const vercelPath = resolve(ROOT, "vercel.json");

const vercel = JSON.parse(readFileSync(vercelPath, "utf-8"));

const isHostScoped = (rule) => Array.isArray(rule.has) && rule.has.length > 0;
const platformRules = (vercel.redirects || []).filter(isHostScoped);

// قائمة التحويلات الدائمة للروابط القديمة (من GSC): مصدر واحد في JSON
const productRedirects = JSON.parse(
  readFileSync(resolve(ROOT, "scripts/product-redirects.json"), "utf-8"),
);

const coreAliases = [
  { source: "/index.html", destination: "/", permanent: true },
  { source: "/index", destination: "/", permanent: true },
];

vercel.redirects = [...platformRules, ...coreAliases, ...productRedirects];
writeFileSync(vercelPath, `${JSON.stringify(vercel, null, 2)}\n`, "utf-8");

console.log(
  `✓ vercel.json: ${vercel.redirects.length} rule(s), ${productRedirects.length} product redirect(s)`,
);
