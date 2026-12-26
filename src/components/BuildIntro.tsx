"use client";
import { useEffect } from "react";
export function BuildIntro() {
    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        let stopped = false;
        let layer: HTMLDivElement | null = null;
        const animations: Animation[] = [];
        const events = ["pointerdown", "keydown", "wheel", "touchstart", "resize"] as const;
        const unlock = () => { const gate = document.getElementById("build-gate") as HTMLStyleElement | null; if (gate) gate.disabled = true; }; const finish = () => { unlock(); stopped = true; animations.forEach((animation) => animation.cancel()); layer?.remove(); };
        const gate = document.getElementById("build-gate") as HTMLStyleElement | null; if (gate) gate.disabled = false; events.forEach((event) => window.addEventListener(event, finish, { once: true, passive: true }));
        const start = async () => {
            if (document.readyState !== "complete") await new Promise<void>((resolve) => window.addEventListener("load", () => resolve(), { once: true }));
            await document.fonts.ready;
            await Promise.all(Array.from(document.images).filter((image) => image.loading !== "lazy").map((image) => image.decode().catch(() => {})));
            await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
            if (stopped || window.scrollY > 50) { finish(); return; }
            const grid = document.querySelector<HTMLElement>("[data-build-hero] .grid");
            const left = grid?.children[0];
            const right = grid?.children[1];
            if (!left || !right) { finish(); return; }
            const targets = [...Array.from(left.children), right].filter((element): element is HTMLElement => element instanceof HTMLElement && element.getBoundingClientRect().top < window.innerHeight);
            layer = document.createElement("div");
            layer.setAttribute("aria-hidden", "true");
            Object.assign(layer.style, { position: "fixed", inset: "0", pointerEvents: "none", zIndex: "9999", overflow: "hidden" });
            document.body.appendChild(layer);
            const colors = ["#818cf8", "#22d3ee", "#f59e0b"];
            const names = ["Design", "Copy", "Image"];
            targets.forEach((target, index) => {
                const rect = target.getBoundingClientRect();
                const x = Math.max(8, Math.min(window.innerWidth - 100, rect.left + rect.width * 0.55));
                const y = Math.max(8, Math.min(window.innerHeight - 40, rect.top + Math.min(rect.height * 0.4, 60)));
                const color = colors[index % colors.length];
                const cursor = document.createElement("div");
                Object.assign(cursor.style, { position: "absolute", left: "0", top: "0", display: "flex", alignItems: "flex-start", gap: "2px", filter: "drop-shadow(0 2px 3px #0006)" });
                cursor.innerHTML = `<svg width="21" height="26" viewBox="0 0 21 26" aria-hidden="true"><path d="M2 1 L2 19 L7 15 L11 24 L15 22 L11 14 L19 14 Z" fill="${color}" stroke="white" stroke-width="1.5" stroke-linejoin="round"/></svg><span style="background:${color};color:#111827;border-radius:6px;padding:3px 7px;font:600 11px system-ui;white-space:nowrap">${names[index % names.length]}</span>`;
                layer!.appendChild(cursor);
                const delay = index * 280;
                animations.push(cursor.animate([{ transform: `translate(${x - 90}px, ${y + 70}px)`, opacity: 0 }, { transform: `translate(${x}px, ${y}px)`, opacity: 1, offset: 0.45 }, { transform: `translate(${x + 8}px, ${y - 4}px)`, opacity: 1, offset: 0.75 }, { transform: `translate(${x + 22}px, ${y - 12}px)`, opacity: 0 }], { duration: 1450, delay, fill: "both", easing: "ease-in-out" }));
                animations.push(target.animate([{ opacity: 0, transform: "translateY(12px)", clipPath: "inset(0 100% 0 0)" }, { opacity: 1, transform: "translateY(0)", clipPath: "inset(0 0 0 0)" }], { duration: 700, delay: delay + 500, fill: "both", easing: "cubic-bezier(.22,1,.36,1)" }));
            });
            unlock(); window.setTimeout(finish, targets.length * 280 + 1600);
        };
        void start();
        return () => { finish(); events.forEach((event) => window.removeEventListener(event, finish)); };
    }, []);
    return <style id="build-gate">{`@media (prefers-reduced-motion: no-preference){[data-build-hero] > .grid > div:first-child > *,[data-build-hero] > .grid > div:nth-child(2){visibility:hidden;animation:build-fallback 0s 8s forwards}@keyframes build-fallback{to{visibility:visible}}}`}</style>;
}