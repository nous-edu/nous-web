import React from "react";

export type BadgeVariant = "neutral" | "mint" | "navy" | "warning" | "success";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "bg-slate-100 text-ink-secondary border-transparent",
  mint: "bg-mint-50 text-mint-600 border-mint-100",
  navy: "bg-navy-900 text-white border-transparent",
  warning: "bg-amber-50 text-amber-700 border-amber-200/70",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
};

const DOT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "bg-slate-400",
  mint: "bg-mint-500",
  navy: "bg-white",
  warning: "bg-amber-500",
  success: "bg-emerald-500",
};

/**
 * Etiqueta compacta para atributos de programas, estados e insignias.
 */
export function Badge({
  variant = "neutral",
  dot = false,
  className = "",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {dot ? (
        <span
          className={`h-1.5 w-1.5 rounded-full ${DOT_CLASSES[variant]}`}
          aria-hidden="true"
        />
      ) : null}
      {children}
    </span>
  );
}
