import React from "react";

export interface NousLogoProps {
  /** Esquema visual según el fondo: "light" para fondos claros y "dark" para fondos oscuros. */
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: "h-7 w-7", text: "text-base", underline: "h-0.5" },
  md: { icon: "h-8 w-8", text: "text-lg", underline: "h-[2.5px]" },
  lg: { icon: "h-11 w-11", text: "text-2xl", underline: "h-[3px]" },
};

/**
 * Logotipo oficial de Nous con isotipo geométrico en N y acentos en menta.
 */
export function NousLogo({
  variant = "light",
  size = "md",
  className = "",
}: NousLogoProps) {
  const styles = SIZE_MAP[size];
  const primaryColor = variant === "dark" ? "#FFFFFF" : "#16263D";

  return (
    <span
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
    >
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={styles.icon}
        aria-hidden="true"
      >
        {/* Barra izquierda */}
        <path d="M4 4H12V36H4V4Z" fill={primaryColor} />
        {/* Barra derecha */}
        <path d="M28 4H36V36H28V4Z" fill={primaryColor} />
        {/* Diagonal */}
        <path d="M4 4H12L36 36H28L4 4Z" fill={primaryColor} />
        {/* Acento inferior izquierdo en menta */}
        <path d="M4 27L12 36H4V27Z" fill="#5EA394" />
        {/* Acento superior derecho en menta */}
        <path d="M28 4H36V13L28 4Z" fill="#5EA394" />
      </svg>

      <span className="inline-flex flex-col leading-none">
        <span
          className={`font-bold tracking-[0.2em] ${styles.text} ${
            variant === "dark" ? "text-white" : "text-navy-900"
          }`}
        >
          NOUS
        </span>
        <span
          className={`mt-1 w-full rounded-full bg-mint-500 ${styles.underline}`}
        />
      </span>
    </span>
  );
}
