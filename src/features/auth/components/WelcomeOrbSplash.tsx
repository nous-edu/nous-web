"use client";

import { useEffect, useState } from "react";
import { NousOrbitalMark } from "@/shared/ui";

const WELCOME_STORAGE_KEY = "nous_welcome_orb_seen";

/**
 * Animación breve de bienvenida con la N orbital de Nous al ingresar al portal.
 */
export function WelcomeOrbSplash() {
  const [visible, setVisible] = useState(false);
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem(WELCOME_STORAGE_KEY) === "1") {
        return;
      }
      window.sessionStorage.setItem(WELCOME_STORAGE_KEY, "1");
    } catch {
      // Si sessionStorage no está disponible, mostramos la animación una vez al montar.
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) {
      return;
    }

    const showTimer = setTimeout(() => {
      setVisible(true);
    }, 0);
    const fadeTimer = setTimeout(() => {
      setFadingOut(true);
    }, 1050);
    const hideTimer = setTimeout(() => {
      setVisible(false);
    }, 1450);

    return () => {
      clearTimeout(showTimer);
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-label="Bienvenido a Nous"
      onClick={() => setVisible(false)}
      className={`fixed inset-0 z-50 flex cursor-pointer items-center justify-center bg-surface-page/75 backdrop-blur-xs transition-opacity duration-400 ${
        fadingOut ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="animate-nous-orb-enter flex flex-col items-center gap-3">
        <NousOrbitalMark size="lg" className="ring-8 ring-white/80" />
        <span className="rounded-full bg-navy-900/90 px-3.5 py-1 text-xs font-semibold tracking-[0.18em] text-white uppercase shadow-sm">
          Bienvenido a Nous
        </span>
      </div>
    </div>
  );
}
