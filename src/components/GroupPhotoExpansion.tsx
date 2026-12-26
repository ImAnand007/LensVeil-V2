"use client";

import { useEffect } from "react";
import { Users } from "lucide-react";
import { useGalleryStore } from "@/store/useGalleryStore";

export function GroupPhotoExpansion({
  open,
  groupId,
  onClose,
}: {
  open: boolean;
  groupId: string;
  onClose: () => void;
}) {
  const portraits = useGalleryStore((s) => s.portraits);
  const veilEnabled = useGalleryStore(s => s.veilEnabled);
  const matched = useGalleryStore(s => s.matchedIds.includes(groupId));
  const people = useGalleryStore((s) => s.people);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const groupPortrait = portraits.find((p) => p.id === groupId);
  if (!groupPortrait || (veilEnabled && !matched && !groupPortrait.isPublic)) return null;

  const peopleInGroup = groupPortrait.faceIds.map((faceId) => ({
    id: faceId,
    label: people.find((p) => p.id === faceId)?.label ?? faceId,
  }));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-lg"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close group expansion"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/90 text-[var(--text-primary)] backdrop-blur-md transition hover:border-indigo-500/40"
        >
          <span className="text-lg leading-none">×</span>
        </button>

        <div className="flex items-center gap-2 pb-4">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 font-mono text-[11px] font-medium text-cyan-300 dark:text-cyan-400">
            <Users className="h-3.5 w-3.5" />
            Group Expansion
          </span>
          <span className="truncate font-mono text-[11px] text-[var(--text-muted)]">
            {groupPortrait.title}
          </span>
        </div>

        <div className="relative flex h-[46vh] w-full items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-black">
          <img
            src={groupPortrait.url}
            alt={groupPortrait.title}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="pt-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-indigo-500 dark:text-cyan-400">
            People in Frame ({peopleInGroup.length})
          </p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Profiles tagged in this group.
          </p>
          <div className="mt-3 flex max-h-36 flex-wrap gap-1.5 overflow-y-auto">
            {peopleInGroup.map((person) => (
              <span
                key={person.id}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-1 text-[11px] font-medium text-[var(--text-primary)]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                {person.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
