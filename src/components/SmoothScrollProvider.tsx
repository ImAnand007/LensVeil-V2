"use client";

import { useEffect } from "react";
import Lenis from "lenis";

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 2,
      autoRaf: true,
    });

    lenis.on("scroll", () => {
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("lenis:scroll"));
      }
    });

    return () => {
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}