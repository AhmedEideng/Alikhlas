import type { ComponentPropsWithoutRef, ReactNode } from "react";

/**
 * زر الموقع الموحد — المصدر الوحيد لألوان وأشكال الأزرار.
 *
 * نظام التصميم (docs/design-system-ar.md):
 * - primary: زمردية صلبة (bg-primary) للإجراء الرئيسي.
 * - gold: تدرج ذهبي للدعوة التجارية (واتساب/السلة) بنص pine-950.
 * - duo: تدرج ذهبي→زمردي للإجراءات المزدوجة.
 * - outline: حدود زمردية على خلفية فاتحة للإجراء الثانوي.
 *
 * الأشكال: pill (الكبسولة — اللغة الأساسية للموقع) و card (rounded-2xl
 * لدعوات الصفحات الواسعة). الأحجام sm/md/lg، و"none" للترحيل التدريجي:
 * المواقع القديمة تحتفظ بمسافاتها الحرفية إلى أن تُوحَّد بالكامل.
 *
 * focus-visible ring مضاف عمدًا (تحسين وصولية — لا يظهر إلا بلوحة المفاتيح).
 */

const BASE =
  "inline-flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2";

const VARIANTS = {
  primary: "bg-primary text-primary-foreground",
  gold: "bg-cta-gold text-pine-950",
  duo: "bg-cta-duo text-white",
  outline: "border border-primary/30 bg-white/60 text-primary hover:border-primary/60",
  brand: "bg-gradient-brand text-primary-foreground",
  bare: "",
} as const;

const SIZES = {
  none: "",
  sm: "px-4 py-2 text-[11.5px] font-black",
  md: "px-6 py-3 text-sm font-black",
  lg: "px-6 py-4 text-lg font-bold",
} as const;

const SHAPES = {
  pill: "rounded-full",
  card: "rounded-2xl",
  none: "",
} as const;

type ButtonBaseProps = {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  shape?: keyof typeof SHAPES;
  className?: string;
  children: ReactNode;
};

type AnchorProps = ButtonBaseProps &
  Omit<ComponentPropsWithoutRef<"a">, "className" | "children"> & { href: string };

type ButtonProps = ButtonBaseProps &
  Omit<ComponentPropsWithoutRef<"button">, "className" | "children">;

export function Button(props: ButtonProps | AnchorProps) {
  const {
    variant = "primary",
    size = "md",
    shape = "pill",
    className = "",
    children,
  } = props as ButtonBaseProps;
  const classes = [BASE, VARIANTS[variant], SIZES[size], SHAPES[shape], className]
    .filter(Boolean)
    .join(" ");

  if ("href" in props && typeof props.href === "string") {
    // اسمح للرابط بالوراثة من متغيرات الموقع — ولا تمرَّر className مرتين
    const { href, className: _passed, ...rest } = props as AnchorProps & { className?: string };
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    );
  }

  const {
    type,
    className: _passed,
    ...rest
  } = props as ComponentPropsWithoutRef<"button"> & {
    className?: string;
  };
  return (
    <button type={type ?? "button"} className={classes} {...rest}>
      {children}
    </button>
  );
}
