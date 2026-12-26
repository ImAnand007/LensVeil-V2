"use client";

import { useMemo, useState, useRef } from "react";
import {
  Box,
  Camera,
  Globe,
  LayoutGrid,
  Lock,
  Sparkles,
  Unlock,
  Users,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useWebGL } from "@/hooks/useWebGL";
import { GroupPhotoExpansion } from "@/components/GroupPhotoExpansion";
import {
  DEFAULT_RETOUCH,
  useGalleryStore,
} from "@/store/useGalleryStore";
import { useGalleryReveal } from "@/components/ScrollAnimations";

const GalleryScene = dynamic(() => import("./canvas/GalleryScene").then(m => m.GalleryScene), { ssr: false });

export function GalleryGrid() {
  const webgl = useWebGL();
  const portraits = useGalleryStore((s) => s.portraits);
  const matchedIds = useGalleryStore((s) => s.matchedIds);
  const filter = useGalleryStore((s) => s.filter);
  const searchQuery = useGalleryStore((s) => s.searchQuery);
  const veilEnabled = useGalleryStore((s) => s.veilEnabled);
  const retouchById = useGalleryStore((s) => s.retouchById);
  const setSelectedPhotoId = useGalleryStore((s) => s.setSelectedPhotoId);

  const [visibleLimit, setVisibleLimit] = useState(24);
  const [viewMode, setViewMode] = useState<"grid" | "spatial3d">("grid");
  const [expandedGroupId, setExpandedGroupId] = useState<string | null>(null);

  const matchedSet = useMemo(() => new Set(matchedIds), [matchedIds]);

  const filteredPortraits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return portraits.filter((item) => {
      const isUnlocked =
        !veilEnabled || matchedSet.has(item.id) || Boolean(item.isPublic);

      if (filter === "unlocked" && !isUnlocked) return false;
      if (filter === "locked" && isUnlocked) return false;
      if (filter === "solo" && item.isGroup) return false;
      if (filter === "group" && !item.isGroup) return false;

      if (q) {
        const haystack = `${item.title} ${item.exif.camera} ${item.exif.lens} ${item.faceIds.join(" ")}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [portraits, matchedSet, filter, searchQuery, veilEnabled]);

  const visiblePortraits = filteredPortraits.slice(0, visibleLimit);

  const gridRef = useRef<HTMLDivElement>(null);
  useGalleryReveal(gridRef);

  if (filteredPortraits.length === 0) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8">
          <Lock className="mx-auto h-8 w-8 text-[var(--text-muted)]" />
          <h3 className="mt-4 font-serif text-xl font-semibold">
            No frames match this view
          </h3>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Try switching filters, lowering the similarity threshold, or enrolling
            a new person profile.
          </p>
        </div>
      </div>
    );
  }

  return (
    <section
      className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8"
      style={{ overflowX: "hidden" }}
    >
      <div
        className="mb-6 flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Curated Contact Sheet
          </p>
          <h2 className="mt-1 font-serif text-2xl font-semibold tracking-tight sm:text-3xl">
            Gallery Collection
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition ${
                viewMode === "grid"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Contact Sheet</span>
            </button>
            <button
              type="button"
              disabled={!webgl}
              title={webgl ? "View sample wall" : "3D needs WebGL 2. Use the contact sheet on this device."}
              onClick={() => setViewMode("spatial3d")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition ${
                viewMode === "spatial3d"
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Box className="h-3.5 w-3.5" />
              <span>3D Spatial Wall</span>
            </button>
          </div>
          <p className="font-mono text-xs text-[var(--text-muted)]">
            Showing {visiblePortraits.length} of {filteredPortraits.length}
          </p>
        </div>
      </div>

      {viewMode === "spatial3d" ? (
        <GalleryScene portraits={visiblePortraits.slice(0, 16)} />
      ) : (
        /* Editorial Contact Sheet Grid */
        <div ref={gridRef} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visiblePortraits.map((item) => {
            const isMatched = matchedSet.has(item.id);
            const isUnlocked =
              !veilEnabled || isMatched || Boolean(item.isPublic);
            const isLargeGroup = item.isGroup && item.faceIds.length >= 10;
            const retouch = retouchById[item.id] ?? DEFAULT_RETOUCH;

            const filterCss = isUnlocked
              ? `brightness(${100 + retouch.exposure}%) contrast(${retouch.contrast}%) sepia(${Math.max(0, retouch.warmth)}%)`
              : "blur(40px) brightness(0.65)";

            return (
              <article
                key={item.id}
                tabIndex={0}
                role="button"
                aria-label={"Inspect " + item.title}
                onKeyDown={event => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    event.currentTarget.click();
                  }
                }}
                className={`group relative cursor-pointer overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500/40 hover:shadow-xl ${
                  isLargeGroup ? "sm:col-span-2" : ""
                }`}
                onClick={() => {
                  if (item.isGroup && isUnlocked) {
                    setExpandedGroupId(item.id);
                  } else {
                    setSelectedPhotoId(item.id);
                  }
                }}
              >
                {/* Frame Viewport */}
                <div
                  className={`relative w-full overflow-hidden bg-zinc-950 ${
                    isLargeGroup
                      ? "aspect-[16/10]"
                      : item.isGroup
                      ? "aspect-[4/3]"
                      : "aspect-[4/5]"
                  }`}
                >
                  <img
                    src={item.url}
                    alt={item.title}
                    loading="lazy"
                    style={{ filter: filterCss }}
                    className={`h-full w-full object-cover transition-all duration-700 ${
                      isUnlocked
                        ? "scale-100 blur-0 group-hover:scale-[1.03]"
                        : "scale-110 blur-2xl brightness-75 saturate-50"
                    }`}
                  />

                  {/* Optical Frosted-Glass Veil Overlay when Locked */}
                  {!isUnlocked && (
                    <div className="veil-shimmer absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-indigo-950/60 via-zinc-900/55 to-cyan-950/60 p-5 text-center backdrop-blur-2xl">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white shadow-lg backdrop-blur-md">
                        <Lock className="h-5 w-5 text-amber-300" />
                      </div>
                      <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.18em] text-white/90">
                        Visual veil Active
                      </p>
                      <p className="mt-1 text-xs text-white/65">
                        Click to preview this visual effect
                      </p>
                    </div>
                  )}

                  {/* Top Badges */}
                  <div className="pointer-events-none absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 font-mono text-[10px] text-white/90 backdrop-blur-md">
                      {item.isGroup ? (
                        <>
                          <Users className="h-3 w-3 text-cyan-300" />
                          {item.faceIds.length} profiles
                        </>
                      ) : (
                        <>
                          <Camera className="h-3 w-3 text-indigo-300" />
                          Solo
                        </>
                      )}
                    </span>

                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[10px] font-medium backdrop-blur-md ${
                        item.isPublic
                          ? "border border-cyan-400/30 bg-cyan-500/20 text-cyan-200"
                        : isUnlocked
                          ? "border border-emerald-400/30 bg-emerald-500/20 text-emerald-200"
                          : "border border-amber-400/30 bg-amber-500/20 text-amber-200"
                      }`}
                    >
                      {item.isPublic ? (
                        <>
                          <Globe className="h-3 w-3" /> Public
                        </>
                      ) : isUnlocked ? (
                        <>
                          <Unlock className="h-3 w-3" /> Unveiled
                        </>
                      ) : (
                        <>
                          <Lock className="h-3 w-3" /> Veiled
                        </>
                      )}
                    </span>
                  </div>
                </div>

                {/* Card Metadata Strip */}
                <div className="flex items-center justify-between gap-2 px-4 py-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-medium">
                      {item.title}
                    </h3>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-[var(--text-muted)]">
                      {item.exif.camera} · {item.exif.lens} · ISO {item.exif.iso}
                    </p>
                  </div>
                  {item.isLocalUpload && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-indigo-500/10 px-2 py-0.5 font-mono text-[10px] text-indigo-500 dark:text-cyan-300">
                      <Sparkles className="h-2.5 w-2.5" /> Local
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Group Photo Expansion Modal */}
      <GroupPhotoExpansion
        open={expandedGroupId !== null}
        groupId={expandedGroupId ?? ""}
        onClose={() => setExpandedGroupId(null)}
      />

      {/* Pagination Controls */}
      {visibleLimit < filteredPortraits.length && (
        <div className="mt-10 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setVisibleLimit((v) => v + 24)}
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-2.5 text-xs font-semibold transition hover:border-indigo-500/40 hover:bg-[var(--bg-elevated)]"
          >
            Load 24 More Frames ({filteredPortraits.length - visibleLimit}{" "}
            remaining)
          </button>
          <button
            type="button"
            onClick={() => setVisibleLimit(filteredPortraits.length)}
            className="rounded-xl px-4 py-2.5 text-xs font-medium text-[var(--text-muted)] underline hover:text-[var(--text-primary)]"
          >
            Show All
          </button>
        </div>
      )}
    </section>
  );
}
