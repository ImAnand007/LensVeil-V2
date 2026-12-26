"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import {
  Moon,
  Share2,
  ShieldCheck,
  Sun,
  Upload,
} from "lucide-react";
import { Logo } from "@/components/Logo";
import { useGalleryStore } from "@/store/useGalleryStore";

interface NavbarProps {
  onOpenUpload: () => void;
  onOpenShare: () => void;
}

export function Navbar({ onOpenUpload, onOpenShare }: NavbarProps) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const peopleCount = useGalleryStore((s) => s.people.length);
  const portraitCount = useGalleryStore((s) => s.portraits.length);
  const matchedCount = useGalleryStore((s) => {
    const matches = new Set(s.matchedIds);
    return s.portraits.filter(p => p.isPublic || matches.has(p.id)).length;
  });
  const querySourceLabel = useGalleryStore((s) => s.querySourceLabel);
  const workerTimeMs = useGalleryStore((s) => s.workerTimeMs);
  const veilEnabled = useGalleryStore((s) => s.veilEnabled);
  const setStoreThemeMode = useGalleryStore((s) => s.setThemeMode);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && (theme === "dark" || theme === "light")) {
      setStoreThemeMode(theme);
    }
  }, [mounted, theme, setStoreThemeMode]);

  const isDark = !mounted || theme === "dark";

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-1 px-2 sm:gap-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-lg shadow-indigo-500/20">
            <Logo size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif text-xl font-semibold tracking-tight">
                LensVeil
              </span>
              <span className="hidden rounded-full border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-widest text-indigo-600 dark:text-indigo-300 sm:inline-block">
                Frames &amp; Vault
              </span>
            </div>
            <p className="hidden sm:block text-[11px] text-[var(--text-muted)]">
              Demo Gallery · {peopleCount} People · {portraitCount} Frames
            </p>
          </div>
        </div>

        {/* Center Live Status */}
        <div className="hidden items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-1.5 text-xs shadow-sm lg:flex">
          <span className="flex items-center gap-1.5 font-medium">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {querySourceLabel}
          </span>
          <span className="text-[var(--text-muted)]">·</span>
          <span className="font-mono text-[11px] text-indigo-600 dark:text-cyan-300">
            {veilEnabled ? `${matchedCount} unlocked` : "Studio unmasked"}
          </span>
          <span className="text-[var(--text-muted)]">·</span>
          <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-muted)]">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            {workerTimeMs}ms worker
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <div role="group" aria-label="Color theme" className="relative flex h-9 w-[76px] items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 sm:w-[166px]">
            <span aria-hidden="true" className={`pointer-events-none absolute inset-y-1 left-1 w-[calc(50%_-_4px)] rounded-full border border-white/25 bg-indigo-500/20 shadow-sm backdrop-blur-md transition-transform duration-500 ease-out motion-reduce:transition-none ${isDark ? "translate-x-0" : "translate-x-full"}`} />
            <button type="button" onClick={() => setTheme("dark")} aria-pressed={isDark} title="Darkroom" className="relative z-10 flex h-full flex-1 items-center justify-center gap-1.5 rounded-full text-xs font-medium"><Moon className="h-3.5 w-3.5" /><span className="hidden sm:inline">Darkroom</span></button>
            <button type="button" onClick={() => setTheme("light")} aria-pressed={!isDark} title="Daylight" className="relative z-10 flex h-full flex-1 items-center justify-center gap-1.5 rounded-full text-xs font-medium"><Sun className="h-3.5 w-3.5" /><span className="hidden sm:inline">Daylight</span></button>
            </div>

          <button
            type="button"
            aria-label="Upload & Enroll"
            onClick={onOpenUpload}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium transition hover:border-indigo-500/40 hover:bg-[var(--bg-elevated)]"
          >
            <Upload className="h-3.5 w-3.5 text-indigo-500 dark:text-cyan-400" />
            <span className="hidden sm:inline">Upload &amp; Enroll</span>
          </button>

          <button
            type="button"
            onClick={onOpenShare}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-3.5 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-500/20 transition hover:brightness-110"
          >
            <Share2 className="h-3.5 w-3.5" />
            <span>Share</span>
          </button>
        </div>
      </div>
    </header>
  );
}
