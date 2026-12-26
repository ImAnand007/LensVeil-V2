"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  Download,
  Lock,
  Share2,
  Users,
  X,
} from "lucide-react";
import { useGalleryStore } from "@/store/useGalleryStore";

interface ShareGalleryModalProps {
  open: boolean;
  onClose: () => void;
}

export function ShareGalleryModal({ open, onClose }: ShareGalleryModalProps) {
  const people = useGalleryStore((s) => s.people);
  const portraits = useGalleryStore((s) => s.portraits);
  const activePersonId = useGalleryStore((s) => s.activePersonId);
  const datasetConfig = useGalleryStore((s) => s.datasetConfig);

  const [sharePersonId, setSharePersonId] = useState<string>("guest");
  const [requireVeil, setRequireVeil] = useState<boolean>(true);
  const [copied, setCopied] = useState(false);
  const [shareError, setShareError] = useState(false);

  if (!open) return null;

  const page =
    typeof window !== "undefined" ? window.location.origin + window.location.pathname : "http://127.0.0.1:3100/";
  const params = new URLSearchParams();
  params.set("veil", requireVeil ? "1" : "0");
  params.set("people", String(datasetConfig.totalPeople));
  params.set("group", String(datasetConfig.largeGroupSize));
  const samples = people.filter(p => !p.id.startsWith("custom-"));
  const recipient = samples.some(p => p.id === sharePersonId) ? sharePersonId : "guest";
  params.set("person", recipient);
  const shareUrl = `${page}?${params.toString()}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareError(false);
    } catch {
      setShareError(true);
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "LensVeil", text: "Open the sample gallery.", url: shareUrl });
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) setShareError(true);
      }
    } else {
      await copyLink();
    }
  };

  const exportManifest = () => {
    const manifest = {
      exportedAt: new Date().toISOString(),
      totalPeople: people.length,
      totalPortraits: portraits.length,
      people: people.map((p) => ({ id: p.id, label: p.label })),
      portraits: portraits.map((p) => ({
        id: p.id,
        title: p.title,
        isGroup: p.isGroup,
        faceIds: p.faceIds,
        exif: p.exif,
        isPublic: Boolean(p.isPublic),
      })),
    };
    const blob = new Blob([JSON.stringify(manifest, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lensveil-gallery-manifest.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
          <div>
            <h2 className="font-serif text-xl font-semibold">
              Share Sample Gallery
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Local links work only on this computer. Uploads, personal profiles and edits stay in this tab.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share modal"
            className="rounded-full p-2 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          {/* Recipient Mode */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium">
              <Users className="h-3.5 w-3.5 text-indigo-500" />
              Link Target Mode
            </label>
            <select
              value={recipient}
              onChange={(e) => setSharePersonId(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3.5 py-2.5 text-xs outline-none"
            >
              <option value="guest">
                Guest preview
              </option>
              {activePersonId && samples.slice(25).some(p => p.id === activePersonId) && (
                <option value={activePersonId}>
                  Direct Preview as Current Active Profile ({activePersonId})
                </option>
              )}
              {samples.slice(0, 25).map((p) => (
                <option key={p.id} value={p.id}>
                  Direct Link for {p.label}
                </option>
              ))}
            </select>
          </div>

          {/* Privacy Mode */}
          <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3.5">
            <div className="flex items-center gap-3">
              <Lock className="h-4 w-4 text-amber-500" />
              <div className="text-xs">
                <p className="font-medium">Show the veil on open</p>
                <p className="text-[var(--text-muted)]">
                  Viewers can change this preview setting.
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={requireVeil}
              onChange={(e) => setRequireVeil(e.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
          </label>

          {/* Copyable Link */}
          <div className="space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Shareable URL
            </p>
            <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="w-full bg-transparent px-2 font-mono text-xs outline-none"
              />
              <button
                type="button"
                onClick={copyLink}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </>
                )}
              </button>
            </div>
          </div>

          {shareError && <p role="alert">Select the link and copy it manually.</p>}
          {/* Actions */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={nativeShare}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md hover:brightness-110"
            >
              <Share2 className="h-3.5 w-3.5" /> Send / Share Link
            </button>
            <button
              type="button"
              onClick={exportManifest}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-xs font-medium hover:border-indigo-500/40"
            >
              <Download className="h-3.5 w-3.5" /> Export JSON Manifest
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
