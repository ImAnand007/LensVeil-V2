"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import {
  Camera,
  Download,
  Globe,
  Lock,
  RotateCcw,
  Sliders,
  Sparkles,
  Unlock,
  Users,
  X,
} from "lucide-react";
import { BiometricVeilCanvas } from "@/components/BiometricVeilCanvas";
import {
  type RetouchSettings,
  DEFAULT_RETOUCH,
  useGalleryStore,
} from "@/store/useGalleryStore";

function drawStudioPrint(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  settings: RetouchSettings,
  maxSide = Infinity,
) {
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  // Grain reads pixels back. Staying on the CPU keeps every redraw identical.
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;
  ctx.filter = `brightness(${100 + settings.exposure}%) contrast(${settings.contrast}%) sepia(${Math.max(0, settings.warmth)}%)`;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  if (!settings.grain) return;

  // The same print always gets the same noise. Process strips to bound memory use.
  let seed = 42;
  for (let y = 0; y < canvas.height; y += 128) {
    const strip = ctx.getImageData(0, y, canvas.width, Math.min(128, canvas.height - y));
    const pixels = strip.data;
    for (let i = 0; i < pixels.length; i += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = (seed / 4294967296 - 0.5) * settings.grain;
      pixels[i] += noise;
      pixels[i + 1] += noise;
      pixels[i + 2] += noise;
    }
    ctx.putImageData(strip, 0, y);
  }
}

function StudioPrint({ url, title, settings }: {
  url: string;
  title: string;
  settings: RetouchSettings;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const image = new Image();
    image.onload = () => {
      if (canvas.current) drawStudioPrint(canvas.current, image, settings, 1440);
    };
    image.src = url;
    return () => { image.onload = null; };
  }, [url, settings]);

  return <canvas ref={canvas} role="img" aria-label={title} className="h-full w-full object-contain" />;
}

export function StudioLightbox() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme !== "dark" ? false : true;

  const selectedPhotoId = useGalleryStore((s) => s.selectedPhotoId);
  const portraits = useGalleryStore((s) => s.portraits);
  const people = useGalleryStore((s) => s.people);
  const matchedIds = useGalleryStore((s) => s.matchedIds);
  const veilEnabled = useGalleryStore((s) => s.veilEnabled);
  const activePersonId = useGalleryStore((s) => s.activePersonId);
  const retouchById = useGalleryStore((s) => s.retouchById);

  const setSelectedPhotoId = useGalleryStore((s) => s.setSelectedPhotoId);
  const setActivePerson = useGalleryStore((s) => s.setActivePerson);
  const togglePhotoPublic = useGalleryStore((s) => s.togglePhotoPublic);
  const updateRetouch = useGalleryStore((s) => s.updateRetouch);
  const applyNaturalAutoRetouch = useGalleryStore(
    (s) => s.applyNaturalAutoRetouch
  );
  const resetRetouch = useGalleryStore((s) => s.resetRetouch);

  const [useShaderView, setUseShaderView] = useState(true);
  const [shaderScrub, setShaderScrub] = useState<number | null>(null);

  const photo = portraits.find((p) => p.id === selectedPhotoId) ?? null;

  useEffect(() => {
    setShaderScrub(null);
  }, [selectedPhotoId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedPhotoId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSelectedPhotoId]);

  if (!photo) return null;

  const isMatched = matchedIds.includes(photo.id);
  const isUnlocked = !veilEnabled || isMatched || Boolean(photo.isPublic);
  const retouch = retouchById[photo.id] ?? DEFAULT_RETOUCH;
  const effectiveDissolve =
    isUnlocked ? shaderScrub ?? 1 : 0;

  const peopleInFrame = photo.faceIds.map((fid) => ({
    id: fid,
    label: people.find((p) => p.id === fid)?.label ?? fid,
  }));

  const handleDownload = async () => {
    if (!isUnlocked) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement("canvas");
      drawStudioPrint(canvas, img, retouch);

      const link = document.createElement("a");
      link.download = `${photo.id}-lensveil.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
    img.src = photo.url;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-lg sm:p-6"
      onClick={() => setSelectedPhotoId(null)}
    >
      <div
        className="relative grid max-h-[92vh] w-full max-w-6xl overflow-y-auto lg:overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl lg:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={() => setSelectedPhotoId(null)}
          aria-label="Close studio viewer"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 text-[var(--text-primary)] backdrop-blur-md transition hover:bg-[var(--bg-elevated)]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Visual Viewport */}
        <div className="relative flex flex-col justify-between bg-zinc-950 p-4 lg:col-span-8 lg:p-6">
          <div className="flex items-center justify-between gap-2 pb-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setUseShaderView(true)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  useShaderView
                    ? "bg-indigo-600 text-white"
                    : "bg-white/10 text-zinc-300 hover:bg-white/15"
                }`}
              >
                3D GLSL Veil Shader
              </button>
              <button
                type="button"
                onClick={() => setUseShaderView(false)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  !useShaderView
                    ? "bg-indigo-600 text-white"
                    : "bg-white/10 text-zinc-300 hover:bg-white/15"
                }`}
              >
                2D Studio Loupe
              </button>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] ${
                isUnlocked
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-amber-500/20 text-amber-200"
              }`}
            >
              {isUnlocked ? (
                <>
                  <Unlock className="h-3 w-3" /> Unveiled for Viewer
                </>
              ) : (
                <>
                  <Lock className="h-3 w-3" /> Biometric Veil Locked
                </>
              )}
            </span>
          </div>

          {/* Canvas / Image */}
          <div className="relative flex h-[46vh] w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-black lg:h-[62vh]">
            {useShaderView ? (
              <BiometricVeilCanvas
                imageUrl={photo.url}
                isUnlocked={isUnlocked}
                dissolveOverride={effectiveDissolve}
                isDark={isDark}
                aspect={photo.isGroup ? 1.25 : 0.8}
              />
            ) : isUnlocked ? (
              <StudioPrint key={photo.id} url={photo.url} title={photo.title} settings={retouch} />
            ) : (
              <img src={photo.url} alt={photo.title} className="h-full w-full object-contain blur-2xl brightness-50" />
            )}
          </div>

          {/* Shader Scrub Footer */}
          {useShaderView && (
            <div className="mt-3 flex items-center gap-4 rounded-xl bg-white/5 px-4 py-2.5 text-xs text-zinc-300">
              <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                Shader Dissolve Preview
              </span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                aria-label="Preview dissolve"
                disabled={!isUnlocked}
                value={effectiveDissolve}
                onChange={(e) => setShaderScrub(Number(e.target.value))}
                className="h-1.5 flex-1 cursor-pointer accent-cyan-400"
              />
              <span className="w-10 text-right font-mono text-cyan-300">
                {Math.round(effectiveDissolve * 100)}%
              </span>
              {shaderScrub !== null && (
                <button
                  type="button"
                  onClick={() => setShaderScrub(null)}
                  className="text-[11px] underline hover:text-white"
                >
                  Reset
                </button>
              )}
            </div>
          )}
        </div>

        {/* Right: Studio Metadata & Natural Auto-Retouch */}
        <div className="flex lg:max-h-[92vh] flex-col justify-between lg:overflow-y-auto p-6 lg:col-span-4">
          <div className="space-y-6">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-indigo-500 dark:text-cyan-400">
                {photo.isGroup ? "Group Frame" : "Solo Portrait"} · {photo.id}
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold">
                {photo.title}
              </h2>
            </div>

            {/* EXIF Grid */}
            <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5 text-xs">
              <div>
                <p className="text-[10px] uppercase text-[var(--text-muted)]">
                  Camera
                </p>
                <p className="mt-0.5 flex items-center gap-1 font-mono font-medium">
                  <Camera className="h-3 w-3 text-indigo-500" />
                  {photo.exif.camera}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-[var(--text-muted)]">
                  Optics
                </p>
                <p className="mt-0.5 font-mono font-medium">
                  {photo.exif.lens}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-[var(--text-muted)]">
                  ISO
                </p>
                <p className="mt-0.5 font-mono font-medium">
                  {photo.exif.iso}
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase text-[var(--text-muted)]">
                  Shutter
                </p>
                <p className="mt-0.5 font-mono font-medium">
                  {photo.exif.shutter}
                </p>
              </div>
            </div>

            {/* Natural Auto-Retouch Controls */}
            <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  <Sliders className="h-3.5 w-3.5 text-indigo-500 dark:text-cyan-400" />
                  <span>Natural Film Retouch</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => applyNaturalAutoRetouch(photo.id)}
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-500/15 px-2.5 py-1 text-[11px] font-medium text-indigo-600 transition hover:bg-indigo-500/25 disabled:opacity-40 dark:text-cyan-300"
                  >
                    <Sparkles className="h-3 w-3" /> Auto
                  </button>
                  <button
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => resetRetouch(photo.id)}
                    aria-label="Reset retouch"
                    className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface)] disabled:opacity-40"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">
                Use 2D Studio Loupe to preview the color adjustments and grain in your download.
              </p>

              <div className="space-y-2.5 pt-1 text-xs">
                {[
                  {
                    label: "Exposure",
                    key: "exposure" as const,
                    min: -30,
                    max: 30,
                    val: retouch.exposure,
                  },
                  {
                    label: "Contrast",
                    key: "contrast" as const,
                    min: 80,
                    max: 130,
                    val: retouch.contrast,
                  },
                  {
                    label: "Warmth",
                    key: "warmth" as const,
                    min: 0,
                    max: 25,
                    val: retouch.warmth,
                  },
                  {
                    label: "Film Grain",
                    key: "grain" as const,
                    min: 0,
                    max: 40,
                    val: retouch.grain,
                  },
                ].map((ctrl) => (
                  <label key={ctrl.key} className="block space-y-1">
                    <div className="flex justify-between font-mono text-[11px]">
                      <span className="text-[var(--text-muted)]">
                        {ctrl.label}
                      </span>
                      <span>{ctrl.val}</span>
                    </div>
                    <input
                      type="range"
                      disabled={!isUnlocked}
                      min={ctrl.min}
                      max={ctrl.max}
                      value={ctrl.val}
                      onChange={(e) =>
                        updateRetouch(photo.id, {
                          [ctrl.key]: Number(e.target.value),
                        })
                      }
                      className="h-1.5 w-full cursor-pointer accent-indigo-500 disabled:opacity-40"
                    />
                  </label>
                ))}
              </div>
            </div>

            {/* People in Frame */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1.5 font-semibold">
                  <Users className="h-3.5 w-3.5 text-cyan-500" />
                  People in Frame ({peopleInFrame.length})
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Preview profile
                </span>
              </div>
              <div className="flex max-h-36 flex-wrap gap-1.5 overflow-y-auto pr-1">
                {peopleInFrame.map((person) => {
                  const isCurrent = activePersonId === person.id;
                  return (
                    <button
                      key={person.id}
                      type="button"
                      onClick={() => setActivePerson(person.id)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                        isCurrent
                          ? "bg-indigo-600 text-white"
                          : "border border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-indigo-500/40"
                      }`}
                    >
                      {person.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="mt-6 flex flex-col gap-2.5 border-t border-[var(--border-subtle)] pt-4">
            <button
              type="button"
              disabled={!isUnlocked}
              onClick={() => togglePhotoPublic(photo.id)}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-medium transition hover:border-indigo-500/40"
            >
              <Globe className="h-3.5 w-3.5 text-cyan-500" />
              {photo.isPublic
                ? "Revert to Biometric Veil"
                : "Mark Frame as Public Showcase"}
            </button>

            <button
              type="button"
              disabled={!isUnlocked}
              onClick={handleDownload}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-3 text-xs font-semibold text-white shadow-md transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Download className="h-4 w-4" />
              {isUnlocked
                ? "Download Unveiled Frame"
                : "Frame Veiled"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
