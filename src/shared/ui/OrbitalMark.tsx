import React from "react";

export interface NousOrbitalMarkProps {
  /** "sm" para cabecera de tarjetas; "lg" para la animación de bienvenida. */
  size?: "sm" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  sm: {
    container: "h-11 w-11",
    inner: "h-6 w-6",
    letter: "h-3.5 w-3.5",
  },
  lg: {
    container: "h-28 w-28",
    inner: "h-14 w-14",
    letter: "h-8 w-8",
  },
};

/**
 * Emblema circular de Nous con órbita animada de 4 puntos y la N central.
 */
export function NousOrbitalMark({
  size = "sm",
  className = "",
}: NousOrbitalMarkProps) {
  const styles = SIZE_CLASSES[size];

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center rounded-full bg-navy-900 shadow-lg ${styles.container} ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        className="animate-nous-orbit absolute inset-0 h-full w-full"
      >
        <circle
          cx="50"
          cy="50"
          r="37"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1.4"
          strokeDasharray="3.2 4"
        />
        {/* Punto azul superior */}
        <circle cx="38" cy="15" r="4.5" fill="#60A5FA" />
        {/* Punto menta derecho */}
        <circle cx="84" cy="40" r="4.2" fill="#5EA394" />
        {/* Punto ámbar inferior */}
        <circle cx="66" cy="84" r="4.2" fill="#F59E0B" />
        {/* Punto blanco izquierdo */}
        <circle cx="15" cy="61" r="3.8" fill="#FFFFFF" />
      </svg>

      <span
        className={`relative flex items-center justify-center rounded-full bg-white shadow-xs ${styles.inner}`}
      >
        <svg
          viewBox="0 0 40 40"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={styles.letter}
        >
          <path d="M5 5H12.5V35H5V5Z" fill="#16263D" />
          <path d="M27.5 5H35V35H27.5V5Z" fill="#16263D" />
          <path d="M5 5H12.5L35 35H27.5L5 5Z" fill="#16263D" />
        </svg>
      </span>
    </div>
  );
}
