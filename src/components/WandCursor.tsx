"use client";

import { useEffect, useRef } from "react";

export function WandCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!cursorRef.current) return;

    const cursor = cursorRef.current;

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      cursor.style.left = event.clientX + "px";
      cursor.style.top = event.clientY + "px";
      document.body.classList.add("wand-active");
    };
    const hide = () => document.body.classList.remove("wand-active");
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", hide);
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
      hide();
    };
  }, []);

  return (
    <div
      ref={cursorRef}
      className="wand-cursor"
      aria-hidden="true"
    >
      <div className="wand-inner" />
      <svg className="wand-tip" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <circle cx="12" cy="7" r="3" fill="white" />
      </svg>
    </div>
  );
}
