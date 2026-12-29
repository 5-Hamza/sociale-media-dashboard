"use client";

import { useEffect, useState } from "react";

/**
 * Anime une valeur numérique vers sa cible.
 * Respecte prefers-reduced-motion pour l'accessibilité.
 */
export function useCountUp(target: number, duration = 720): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    const start = performance.now();

    const tick = (now: number) => {
      if (media.matches) {
        setValue(target);
        return;
      }

      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setValue(target * eased);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}
