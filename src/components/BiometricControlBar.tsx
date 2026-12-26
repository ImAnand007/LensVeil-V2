"use client";

import { useMemo, useState } from "react";
import {
  ChevronDown,
  Lock,
  ScanFace,
  Search,
  SlidersHorizontal,
  Unlock,
  UserPlus,
  Users,
} from "lucide-react";
import { type GalleryFilter, useGalleryStore } from "@/store/useGalleryStore";

interface BiometricControlBarProps {
  onOpenEnroll: () => void;
  onOpenScan: () => void;
}

export function BiometricControlBar({
  onOpenEnroll,
  onOpenScan,
}: BiometricControlBarProps) {
  const people = useGalleryStore((s) => s.people);
  const portraits = useGalleryStore((s) => s.portraits);
  const activePersonId = useGalleryStore((s) => s.activePersonId);
  const querySourceLabel = useGalleryStore((s) => s.querySourceLabel);
  const threshold = useGalleryStore((s) => s.threshold);
  const matchedIds = useGalleryStore((s) => s.matchedIds);
  const workerTimeMs = useGalleryStore((s) => s.workerTimeMs);
  const filter = useGalleryStore((s) => s.filter);
  const searchQuery = useGalleryStore((s) => s.searchQuery);
  const datasetConfig = useGalleryStore((s) => s.datasetConfig);

  const setActivePerson = useGalleryStore((s) => s.setActivePerson);
  const setThreshold = useGalleryStore((s) => s.setThreshold);
  const setFilter = useGalleryStore((s) => s.setFilter);
  const setSearchQuery = useGalleryStore((s) => s.setSearchQuery);
  const initDataset = useGalleryStore((s) => s.initDataset);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [personSearch, setPersonSearch] = useState("");

  const filteredPeople = useMemo(() => {
    const q = personSearch.trim().toLowerCase();
    if (!q) return people.slice(0, 60);
    return people
      .filter((p) => p.label.toLowerCase().includes(q))
      .slice(0, 60);
  }, [people, personSearch]);

  const veilEnabled = useGalleryStore(s => s.veilEnabled);
  const unlocked = new Set(matchedIds);
  const unlockedCount = portraits.filter(p => !veilEnabled || p.isPublic || unlocked.has(p.id)).length;

  const filterTabs: { id: GalleryFilter; label: string }[] = [
    { id: "all", label: `All (${portraits.length})` },
    { id: "unlocked", label: `Unlocked (${unlockedCount})` },
    {
      id: "solo",
      label: `Solo (${portraits.filter((p) => !p.isGroup).length})`,
    },
    {
      id: "group",
      label: `Groups (${portraits.filter((p) => p.isGroup).length})`,
    },
    {
      id: "locked",
      label: `Veiled (${portraits.length - unlockedCount})`,
    },
  ];

  return (
    <section className="lg:sticky lg:top-[70px] z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/90 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl space-y-3 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Top Row: Identity Switcher, Threshold, Scale */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Attendee / Identity Dropdown */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => setPickerOpen((o) => !o)}
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium shadow-sm transition hover:border-indigo-500/40"
              >
                {activePersonId ? (
                  <Unlock className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Lock className="h-3.5 w-3.5 text-amber-500" />
                )}
                <span className="max-w-[170px] truncate">{querySourceLabel}</span>
                <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              </button>

              {pickerOpen && (
                <div className="absolute left-0 top-full z-50 mt-2 w-72 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5 shadow-2xl">
                  <div className="mb-2 flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-2.5 py-1.5">
                    <Search className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    <input
                      type="text"
                      value={personSearch}
                      onChange={(e) => setPersonSearch(e.target.value)}
                      placeholder={`Search ${people.length} people...`}
                      className="w-full bg-transparent text-xs outline-none"
                    />
                  </div>

                  <div className="max-h-60 space-y-1 overflow-y-auto pr-1">
                    <button
                      type="button"
                      onClick={() => {
                        setActivePerson(null);
                        setPickerOpen(false);
                      }}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                        activePersonId === null
                          ? "bg-amber-500/15 font-medium text-amber-600 dark:text-amber-300"
                          : "hover:bg-[var(--bg-elevated)]"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Lock className="h-3.5 w-3.5" />
                        Unverified Guest (Lock All)
                      </span>
                    </button>

                    {filteredPeople.map((person) => (
                      <button
                        key={person.id}
                        type="button"
                        onClick={() => {
                          setActivePerson(person.id);
                          setPickerOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                          activePersonId === person.id
                            ? "bg-indigo-500/15 font-medium text-indigo-600 dark:text-cyan-300"
                            : "hover:bg-[var(--bg-elevated)]"
                        }`}
                      >
                        <span className="truncate">{person.label}</span>
                        <span className="font-mono text-[10px] text-[var(--text-muted)]">
                          {person.id.startsWith("custom-") ? "custom" : person.id}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenScan}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-xs font-medium text-indigo-600 transition hover:bg-indigo-500/20 dark:text-cyan-300"
            >
              <ScanFace className="h-3.5 w-3.5" />
              <span>Compare photo</span>
            </button>

            <button
              type="button"
              onClick={onOpenEnroll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium transition hover:border-indigo-500/40 hover:bg-[var(--bg-elevated)]"
            >
              <UserPlus className="h-3.5 w-3.5 text-emerald-500" />
              <span>+ Add Person</span>
            </button>
          </div>

          {/* Threshold + Scale Presets */}
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <span className="text-xs text-[var(--text-muted)]">
                Match ≥
              </span>
              <input
                type="range"
                min={0.45}
                max={0.95}
                step={0.01}
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                aria-label="Cosine similarity threshold"
                className="h-1.5 w-24 cursor-pointer accent-indigo-500"
              />
              <span className="w-9 font-mono text-xs font-semibold text-indigo-600 dark:text-cyan-300">
                {threshold.toFixed(2)}
              </span>
            </div>

            <div className="flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 text-xs">
              <span className="hidden items-center gap-1 px-2 text-[var(--text-muted)] sm:inline-flex">
                <Users className="h-3.5 w-3.5" /> Scale:
              </span>
              {[
                { people: 50, group: 25 },
                { people: 200, group: 60 },
                { people: 500, group: 120 },
              ].map((preset) => {
                const active = datasetConfig.totalPeople === preset.people;
                return (
                  <button
                    key={preset.people}
                    type="button"
                    onClick={() => initDataset(preset.people, preset.group)}
                    className={`rounded-lg px-2.5 py-1 font-mono text-[11px] transition ${
                      active
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {preset.people}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Row: Filter Pills & Search */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  filter === tab.id
                    ? "bg-[var(--text-primary)] text-[var(--bg-canvas)]"
                    : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-[11px] text-[var(--text-muted)] sm:inline">
              Worker matched {matchedIds.length} in {workerTimeMs}ms
            </span>
            <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5">
              <Search className="h-3.5 w-3.5 text-[var(--text-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search title, camera, lens..."
                className="w-44 bg-transparent text-xs outline-none sm:w-56"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
