import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Plus, ShoppingCart, Check, PackagePlus } from "lucide-react";
import type { Product } from "@/data/product-types";
import { formatPrice } from "@/data/product-types";
import { useCart } from "@/hooks/use-cart";
import { toast } from "sonner";
import { thumbUrl, assetUrl } from "@/lib/cache";
import { BUNDLE_DISCOUNT_RATE, BUNDLE_DISCOUNT_PERCENT } from "@/lib/site-config";
import { productPageCopy } from "@/data/product-page-copy";
import { Button } from "@/components/ui/Button";

export function CrossSellBundle({
  mainProduct,
  suggestedProducts,
}: {
  mainProduct: Product;
  suggestedProducts: Product[];
}) {
  const { add, items: cartItems } = useCart();
  const navigate = useNavigate();
  const [isAdding, setIsAdding] = useState(false);
  const [added, setAdded] = useState(false);

  // كل باقة معروضة يجب أن تكون: المنتج الحالي + منتجين إضافيين بالضبط.
  if (!suggestedProducts || suggestedProducts.length !== 2) return null;

  const bundleItems = [mainProduct, ...suggestedProducts];
  const totalPrice = bundleItems.reduce((sum, item) => sum + item.price, 0);

  // 🎁 خصم الباقة الحقيقي — يُطبق فعلاً في السلة عندما تحتوي على
  // كل أعضاء الباقة (نفس القاعدة يتحقق منها السيرفر عبر bundles-db.json).
  // ملاحظة: عند اكتمال الباقة هو الخصم الوحيد المطبق (يتوقف خصم الشرائح
  // لهذا الطلب — الخصمان متبادلا الاستبعاد).
  const bundleDiscount = Math.round(totalPrice * BUNDLE_DISCOUNT_RATE);
  const finalPrice = totalPrice - bundleDiscount;

  // 🔁 الزر يعمل مرة واحدة فقط: بعد الإضافة (أو لو الباقة موجودة بالفعل
  // في السلة من قبل — حتى لو رجع المستخدم للصفحة)، أي ضغط ثانٍ ينقله
  // مباشرة للسلة بدل إضافة نسخة ثانية.
  const bundleAlreadyInCart = bundleItems.every((item) =>
    cartItems.some((ci) => ci.id === item.id && ci.qty >= 1),
  );
  const alreadyAdded = added || bundleAlreadyInCart;

  const handleAddBundle = () => {
    if (alreadyAdded) {
      navigate({ to: "/cart" });
      return;
    }
    setIsAdding(true);
    bundleItems.forEach((item) => {
      add(item, 1);
    });

    setTimeout(() => {
      setIsAdding(false);
      // حالة "مضاف" دائمة — ما ترجعش لـ"أضف" تاني
      setAdded(true);
      toast.success(
        `تم إضافة الباقة للسلة بنجاح! تم تطبيق خصم الباقة (${BUNDLE_DISCOUNT_PERCENT}%) تلقائياً.`,
        { duration: 1500 },
      );
    }, 600);
  };

  return (
    <div className="mt-8 mb-10 overflow-hidden rounded-[2rem] border border-gold-soft bg-[linear-gradient(180deg,#fffaef,#ffffff)] shadow-lg">
      <div className="bg-primary/5 px-5 py-4 border-b border-primary/10 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
          <PackagePlus className="h-5 w-5" />
        </div>
        <div>
          <h3 className="text-lg font-black text-foreground">{productPageCopy.bundleTitle}</h3>
          <p className="text-xs font-bold text-muted-foreground">
            {productPageCopy.bundleLead(BUNDLE_DISCOUNT_PERCENT)}
          </p>
        </div>
      </div>

      <div className="p-5 md:p-6">
        <div className="flex flex-col md:flex-row items-center gap-4 justify-center mb-6">
          {bundleItems.map((item, index) => (
            <div key={item.id} className="flex items-center gap-4 w-full md:w-auto">
              <Link
                to="/products/$slug"
                params={{ slug: item.slug }}
                className="group flex flex-col items-center text-center w-28 md:w-32"
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-gold-soft bg-white p-2 shadow-sm transition-transform group-hover:scale-105 group-hover:border-gold group-hover:shadow-md">
                  {item.image ? (
                    <img
                      src={thumbUrl(item.image, "thumbs")}
                      srcSet={`${thumbUrl(item.image, "thumbs-180")} 360w, ${thumbUrl(item.image, "thumbs")} 480w, ${assetUrl(item.image)} 800w`}
                      sizes="(max-width: 640px) 180px, 240px"
                      alt={item.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                      width={480}
                      height={480}
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-4xl">
                      {item.emoji}
                    </div>
                  )}
                  {index === 0 && (
                    <span className="absolute top-1 right-1 rounded-md bg-primary px-1.5 py-0.5 text-[9px] font-bold text-white shadow-sm">
                      الحالي
                    </span>
                  )}
                </div>
                <h4 className="mt-2 text-[11px] font-bold leading-tight text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                  {item.name}
                </h4>
                <div className="mt-1 text-xs font-black text-muted-foreground">
                  {formatPrice(item.price)}
                </div>
              </Link>

              {index < bundleItems.length - 1 && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground md:rotate-0 rotate-90">
                  <Plus className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl bg-muted/30 p-4 border border-border">
          <div className="text-center sm:text-right">
            <div className="text-xs font-bold text-muted-foreground line-through">
              الإجمالي العادي: {formatPrice(totalPrice)}
            </div>
            <div className="text-lg font-black text-primary flex items-center gap-2 justify-center sm:justify-start">
              <span>سعر الباقة:</span>
              <span className="text-2xl">{formatPrice(finalPrice)}</span>
            </div>
          </div>

          <Button
            variant="bare"
            size="none"
            className={`relative gap-2 px-8 py-3.5 text-sm font-black text-white shadow-lg transition-all active:scale-95 w-full sm:w-auto ${alreadyAdded ? "bg-emerald-500 hover:bg-emerald-600" : "bg-gradient-brand hover:scale-[1.02]"}`}
            onClick={handleAddBundle}
            disabled={isAdding}
          >
            {isAdding ? (
              <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : alreadyAdded ? (
              <>
                <Check className="h-5 w-5" />
                تمت الإضافة، اطلع على السلة
              </>
            ) : (
              <>
                <ShoppingCart className="h-5 w-5" />
                أضف الباقة للسلة
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
