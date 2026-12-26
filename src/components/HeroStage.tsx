"use client";
import { BuildIntro } from "@/components/BuildIntro";

import { useState } from "react";
import { useTheme } from "next-themes";
import {
  Camera,
  Eye,
  EyeOff,
  Lock,
  ScanFace,
  Sparkles,
  Unlock,
  Users,
} from "lucide-react";
import { BiometricVeilCanvas } from "@/components/BiometricVeilCanvas";
import { useGalleryStore } from "@/store/useGalleryStore";

interface HeroStageProps {
  onOpenScan: () => void;
}

export function HeroStage({ onOpenScan }: HeroStageProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme !== "light";

  const portraits = useGalleryStore((s) => s.portraits);
  const matchedIds = useGalleryStore((s) => s.matchedIds);
  const veilEnabled = useGalleryStore((s) => s.veilEnabled);
  const setVeilEnabled = useGalleryStore((s) => s.setVeilEnabled);
  const initDataset = useGalleryStore((s) => s.initDataset);
  const totalPeople = useGalleryStore((s) => s.datasetConfig.totalPeople);

  const [heroDissolve, setHeroDissolve] = useState<number | null>(null);

  const heroPortrait =
    portraits.find((p) => p.id === "solo-p1") ?? portraits[0];
  const isHeroMatched = heroPortrait
    ? matchedIds.includes(heroPortrait.id)
    : false;
  const effectiveUnlocked = !veilEnabled || isHeroMatched || Boolean(heroPortrait?.isPublic);
  const displayDissolve =
    heroDissolve !== null ? heroDissolve : effectiveUnlocked ? 1 : 0.08;

  return (
    <section data-build-hero className="relative overflow-hidden border-b border-[var(--border-subtle)]">
      <BuildIntro />
      {/* Subtle studio ambient glow */}
      <div className="pointer-events-none absolute -top-36 left-1/4 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-500/15" />
      <div className="pointer-events-none absolute -bottom-32 right-1/4 h-96 w-96 rounded-full bg-cyan-500/10 blur-3xl dark:bg-cyan-500/15" />

      <div className="mx-auto grid grid-cols-1 max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-16">
        {/* Left Editorial Copy */}
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-700 dark:text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Local gallery demo &middot; No photo uploads to a server</span>
          </div>

          <h1 className="font-serif text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            Every Event Frame,
            <span className="block bg-gradient-to-r from-indigo-700 via-cyan-700 to-blue-700 bg-clip-text text-transparent dark:from-indigo-400 dark:via-cyan-300 dark:to-sky-300">
              Behind a Frosted Veil.
            </span>
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[var(--text-muted)] sm:text-lg">
            Try sample profiles or compare images in your browser. The veil is a visual effect anyone can switch off. Use test photos only. This demo cannot verify identity or secure private images.
          </p>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onOpenScan}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:brightness-110"
            >
              <ScanFace className="h-4 w-4" />
              <span>Compare photo</span>
            </button>
            <a href="#gallery" className="inline-flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-3 text-sm font-semibold transition hover:border-indigo-400 focus-visible:outline-2 focus-visible:outline-indigo-400">Browse gallery</a>

            <button
              type="button"
              onClick={() => setVeilEnabled(!veilEnabled)}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-sm font-medium transition hover:border-indigo-500/40 hover:bg-[var(--bg-elevated)]"
            >
              {veilEnabled ? (
                <>
                  <Eye className="h-4 w-4 text-cyan-500" />
                  <span>Preview Unmasked</span>
                </>
              ) : (
                <>
                  <EyeOff className="h-4 w-4 text-amber-500" />
                  <span>Turn veil back on</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() =>
                initDataset(totalPeople >= 250 ? 50 : 250, totalPeople >= 250 ? 25 : 80)
              }
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-sm font-medium transition hover:border-indigo-500/40 hover:bg-[var(--bg-elevated)]"
            >
              <Users className="h-4 w-4 text-indigo-500" />
              <span>
                {totalPeople >= 250 ? "Reset to 50 People" : "Stress-Test 250 People"}
              </span>
            </button>
          </div>

          {/* Feature Highlights */}
          <div className="grid grid-cols-3 gap-4 border-t border-[var(--border-subtle)] pt-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                Capacity
              </p>
              <p className="mt-1 text-lg font-semibold">Up to 2,000 profiles</p>
              <p className="text-xs text-[var(--text-muted)]">
                Solo &amp; 25–100+ group shots
              </p>
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                Matching
              </p>
              <p className="mt-1 text-lg font-semibold">Local Web Worker</p>
              <p className="text-xs text-[var(--text-muted)]">
                128-D cosine similarity
              </p>
            </div>
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                Shader
              </p>
              <p className="mt-1 text-lg font-semibold">GLSL Frost Veil</p>
              <p className="text-xs text-[var(--text-muted)]">
                Refractive glass dissolve
              </p>
            </div>
          </div>
        </div>

        {/* Right Interactive 3D GLSL Frosted-Glass Print Stage */}
        <div className="lg:col-span-5">
          <div className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 shadow-2xl shadow-black/15 dark:shadow-black/50">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-zinc-950">
              {heroPortrait && (
                <BiometricVeilCanvas
                  imageUrl={heroPortrait.url}
                  isUnlocked={effectiveUnlocked}
                  dissolveOverride={heroDissolve ?? undefined}
                  isDark={isDark}
                  aspect={0.8}
                />
              )}

              {/* Top Overlay Pill */}
              <div className="pointer-events-none absolute left-3 right-3 top-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1 font-mono text-[11px] text-white backdrop-blur-md">
                  <Camera className="h-3 w-3 text-cyan-400" />
                  {heroPortrait?.exif.camera} · {heroPortrait?.exif.lens}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[11px] font-medium backdrop-blur-md ${
                    displayDissolve > 0.6
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                      : "bg-amber-500/20 text-amber-200 border border-amber-400/30"
                  }`}
                >
                  {displayDissolve > 0.6 ? (
                    <>
                      <Unlock className="h-3 w-3" /> UNVEILED
                    </>
                  ) : (
                    <>
                      <Lock className="h-3 w-3" /> FROSTED VEIL
                    </>
                  )}
                </span>
              </div>
            </div>

            {/* Interactive Shader Scrub Bar */}
            <div className="mt-3 flex flex-col gap-2 rounded-xl bg-[var(--bg-elevated)] px-3.5 py-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Interactive GLSL Dissolve
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-indigo-500 dark:text-cyan-300">
                    {Math.round(displayDissolve * 100)}%
                  </span>
                  {heroDissolve !== null && (
                    <button
                      type="button"
                      onClick={() => setHeroDissolve(null)}
                      className="text-[11px] underline text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      Auto
                    </button>
                  )}
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={displayDissolve}
                onChange={(e) => setHeroDissolve(Number(e.target.value))}
                aria-label="Scrub GLSL frosted glass dissolve"
                className="h-1.5 w-full cursor-pointer accent-indigo-500"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
