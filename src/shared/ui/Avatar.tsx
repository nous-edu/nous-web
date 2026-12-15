import React from "react";

export interface AvatarProps {
  initials: string;
  size?: "sm" | "md" | "lg";
  shape?: "circle" | "square";
  tone?: "navy" | "mint" | "emerald" | "amber" | "blue";
  className?: string;
}

const SIZE_CLASSES = {
  sm: "h-9 w-9 text-xs",
  md: "h-12 w-12 text-sm",
  lg: "h-16 w-16 text-lg",
};

const SHAPE_CLASSES = {
  circle: "rounded-full",
  square: "rounded-xl",
};

const TONE_CLASSES = {
  navy: "bg-navy-900 text-white",
  mint: "bg-mint-50 text-mint-600 border border-mint-100",
  emerald: "bg-emerald-700 text-white",
  amber: "bg-amber-700 text-white",
  blue: "bg-blue-700 text-white",
};

/**
 * Avatar de iniciales para estudiantes y siglas de universidades.
 */
export function Avatar({
  initials,
  size = "md",
  shape = "circle",
  tone = "navy",
  className = "",
}: AvatarProps) {
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center font-semibold select-none ${SIZE_CLASSES[size]} ${SHAPE_CLASSES[shape]} ${TONE_CLASSES[tone]} ${className}`}
      aria-label={initials}
    >
      {initials.slice(0, 2).toUpperCase()}
    </span>
  );
}
