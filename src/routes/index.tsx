import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "@/components/sections/Hero";
import { NewYearPromo } from "@/components/sections/NewYearPromo";
import { FeaturedProducts } from "@/components/sections/FeaturedProducts";
import { WhyUs } from "@/components/sections/WhyUs";
import { ShopByConcern } from "@/components/sections/ShopByConcern";
import { DailyAdvice } from "@/components/sections/DailyAdvice";
import { ArticlesGrid } from "@/components/sections/ArticlesGrid";
import { ProductsTabs } from "@/components/sections/ProductsTabs";
import { RecentlyViewed } from "@/components/sections/RecentlyViewed";
import { SectionErrorBoundary } from "@/components/SectionErrorBoundary";
import { CategoryTiles } from "@/components/sections/CategoryTiles";
import { HomeTopBar } from "@/components/sections/HomeTopBar";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "الإخلاص ميديكال | شركة مصرية متخصصة في منتجات الصحة والسعادة الزوجية" },
      {
        name: "description",
        content:
          "متجر الصحة الزوجية في مصر: مكوّن واستخدام وتحذير مكتوب لكل منتج، أسعار معلنة بالجنيه، دفع عند الاستلام، وشحن لكل المحافظات، واستشارة خاصة قبل الشراء.",
      },
      { name: "robots", content: "index, follow" },
      // Open Graph
      {
        property: "og:title",
        content: "الإخلاص ميديكال | شركة مصرية متخصصة في منتجات الصحة والسعادة الزوجية",
      },
      {
        property: "og:description",
        content:
          "متجر الصحة الزوجية في مصر: مكوّن واستخدام وتحذير مكتوب لكل منتج، أسعار معلنة بالجنيه، دفع عند الاستلام، وشحن لكل المحافظات، واستشارة خاصة قبل الشراء.",
      },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <>
      {/* 0. شريط إعلان رفيع (نص حقيقي، بلا عدّاد) */}
      <SectionErrorBoundary name="HomeTopBar">
        <HomeTopBar />
      </SectionErrorBoundary>

      {/* 1. Hero — لفت الانتباه */}
      <SectionErrorBoundary name="Hero">
        <Hero />
      </SectionErrorBoundary>

      {/* 2. الأقسام الرئيسية الثلاثة */}
      <SectionErrorBoundary name="CategoryTiles">
        <CategoryTiles />
      </SectionErrorBoundary>

      <div className="home-below-fold">
        {/* 3. الأكثر طلباً (منتجات مختارة بزر تفاصيل وزر سلة) */}
        <SectionErrorBoundary name="FeaturedProducts">
          <div className="home-band-mint">
            <FeaturedProducts />
          </div>
        </SectionErrorBoundary>

        {/* 4. شاهدتها مؤخراً */}
        <SectionErrorBoundary name="RecentlyViewed">
          <div className="bg-muted/30">
            <RecentlyViewed />
          </div>
        </SectionErrorBoundary>

        {/* 5. الثقة (شريط الشحن والدفع والمراجعة) */}
        <SectionErrorBoundary name="WhyUs">
          <WhyUs />
        </SectionErrorBoundary>

        {/* 6. تسوق حسب الاحتياج */}
        <SectionErrorBoundary name="ShopByConcern">
          <ShopByConcern />
        </SectionErrorBoundary>

        {/* 7. مكتبة التوعية (مقالات) */}
        <SectionErrorBoundary name="ArticlesGrid">
          <div className="home-band-cream">
            <ArticlesGrid />
          </div>
        </SectionErrorBoundary>

        {/* 8. عرض رأس السنة بالنسب الحقيقية وتاريخ ثابت */}
        <SectionErrorBoundary name="NewYearPromo">
          <NewYearPromo />
        </SectionErrorBoundary>

        {/* 9. أقسام المنتجات (تبويبات) */}
        <SectionErrorBoundary name="ProductsTabs">
          <div className="home-band-mint">
            <ProductsTabs />
          </div>
        </SectionErrorBoundary>

        {/* 10. نصيحة يومية */}
        <SectionErrorBoundary name="DailyAdvice">
          <DailyAdvice />
        </SectionErrorBoundary>
      </div>
    </>
  );
}
