"use client";

import { create } from "zustand";
import { createDataset, makeVec, type AttendeeProfile } from "@/data/sampleGallery";

export interface ExifData {
  camera: string;
  lens: string;
  iso: number;
  shutter: string;
}

export interface RetouchSettings {
  exposure: number; // -30 to +30
  contrast: number; // 80 to 130 (%)
  warmth: number; // -20 to +20
  grain: number; // 0 to 40 (%)
}

export interface PortraitItem {
  id: string;
  title: string;
  url: string;
  isGroup: boolean;
  faceIds: string[];
  embeddings: number[][];
  exif: ExifData;
  isPublic?: boolean;
  isLocalUpload?: boolean;
  capturedAt?: string;
}

export type GalleryFilter = "all" | "unlocked" | "solo" | "group" | "locked";

export const DEFAULT_RETOUCH: RetouchSettings = {
  exposure: 0,
  contrast: 100,
  warmth: 0,
  grain: 12,
};

interface GalleryState {
  people: AttendeeProfile[];
  portraits: PortraitItem[];
  activePersonId: string | null;
  queryEmbedding: number[] | null;
  querySourceLabel: string;
  threshold: number;
  matchedIds: string[];
  workerTimeMs: number;
  isMatching: boolean;
  filter: GalleryFilter;
  searchQuery: string;
  veilEnabled: boolean;
  datasetConfig: {
    totalPeople: number;
    largeGroupSize: number;
  };
  selectedPhotoId: string | null;
  retouchById: Record<string, RetouchSettings>;
  themeMode: "dark" | "light";
  unlockProgress: number;

  initDataset: (totalPeople?: number, largeGroupSize?: number) => void;
  setActivePerson: (personId: string | null) => void;
  setCustomQueryEmbedding: (vec: number[], label: string) => void;
  setThreshold: (threshold: number) => void;
  setMatchedResults: (matchedIds: string[], workerTimeMs: number) => void;
  setIsMatching: (isMatching: boolean) => void;
  setFilter: (filter: GalleryFilter) => void;
  setSearchQuery: (q: string) => void;
  setVeilEnabled: (enabled: boolean) => void;
  setSelectedPhotoId: (id: string | null) => void;
  setSelectedPortraitId: (id: string | null) => void;
  setThemeMode: (mode: "dark" | "light") => void;
  toggleTheme: () => void;
  addPerson: (label: string, vec?: number[]) => AttendeeProfile;
  addLocalPhotos: (
    items: Array<{
      title: string;
      url: string;
      isGroup: boolean;
      faceIds: string[];
      embeddings: number[][];
      exif?: Partial<ExifData>;
    }>
  ) => void;
  togglePhotoPublic: (photoId: string) => void;
  updateRetouch: (photoId: string, patch: Partial<RetouchSettings>) => void;
  applyNaturalAutoRetouch: (photoId: string) => void;
  resetRetouch: (photoId: string) => void;
}

const initialData = createDataset(50, 25);

export const useGalleryStore = create<GalleryState>((set, get) => ({
  people: initialData.people,
  portraits: initialData.portraits,
  activePersonId: initialData.people[0]?.id ?? null,
  queryEmbedding: initialData.people[0]?.vec ?? null,
  querySourceLabel: initialData.people[0]?.label ?? "Unverified Guest",
  threshold: 0.65,
  matchedIds: [],
  workerTimeMs: 0,
  isMatching: false,
  filter: "all",
  searchQuery: "",
  veilEnabled: true,
  datasetConfig: { totalPeople: 50, largeGroupSize: 25 },
  selectedPhotoId: null,
  retouchById: {},
  themeMode: "dark",
  unlockProgress: 1,

  initDataset: (totalPeople = 50, largeGroupSize = 25) => {
    const safePeople = Math.max(2, Math.min(2000, Math.floor(totalPeople)));
    const safeGroup = Math.max(2, Math.min(safePeople, Math.floor(largeGroupSize)));
    const { people, portraits } = createDataset(safePeople, safeGroup);
    const localUploads = get().portraits.filter((p) => p.isLocalUpload);
    const customPeople = get().people.filter((p) => p.id.startsWith("custom-"));
    const mergedPeople = [...people, ...customPeople];
    const selected = mergedPeople.find(p => p.id === get().activePersonId) ?? null;

    set({
      people: mergedPeople,
      matchedIds: [],
      portraits: [...localUploads, ...portraits],
      activePersonId: selected?.id ?? null,
      queryEmbedding: selected?.vec ?? null,
      querySourceLabel: selected?.label ?? "Unverified Guest",
      datasetConfig: { totalPeople: safePeople, largeGroupSize: safeGroup },
      selectedPhotoId: null,
    });
  },

  setActivePerson: (personId) => {
    if (!personId) {
      set({
        activePersonId: null,
        queryEmbedding: null,
        querySourceLabel: "Unverified Guest",
        matchedIds: [],
      });
      return;
    }
    const person = get().people.find((p) => p.id === personId);
    if (!person) return get().setActivePerson(null);
    if (person.id === get().activePersonId && person.vec === get().queryEmbedding) return;
    set({
      matchedIds: [],
      activePersonId: person.id,
      queryEmbedding: person.vec,
      querySourceLabel: person.label,
    });
  },

  setCustomQueryEmbedding: (vec, label) => {
    set({
      activePersonId: null,
      matchedIds: [],
      queryEmbedding: vec,
      querySourceLabel: label,
    });
  },

  setThreshold: (threshold) => {
    if (threshold !== get().threshold) set({ threshold, matchedIds: [] });
  },
  setMatchedResults: (matchedIds, workerTimeMs) =>
    set({ matchedIds, workerTimeMs, isMatching: false }),
  setIsMatching: (isMatching) => set({ isMatching }),
  setFilter: (filter) => set({ filter }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setVeilEnabled: (veilEnabled) =>
    set({ veilEnabled }),
  setSelectedPhotoId: (selectedPhotoId) => set({ selectedPhotoId }),
  setSelectedPortraitId: (selectedPhotoId) => set({ selectedPhotoId }),
  setThemeMode: (themeMode) => set({ themeMode }),
  toggleTheme: () =>
    set((state) => ({
      themeMode: state.themeMode === "dark" ? "light" : "dark",
    })),

  addPerson: (label, customVec) => {
    const existing = get().people;
    const numericSeed = 10000 + existing.filter(p => p.id.startsWith("custom-")).length;
    const newPerson: AttendeeProfile = {
      id: `custom-${Date.now()}-${existing.length + 1}`,
      label: label.trim() || `Person ${existing.length + 1}`,
      vec: customVec ?? makeVec(numericSeed),
    };
    set({
      people: [newPerson, ...existing],
      matchedIds: [],
      activePersonId: newPerson.id,
      queryEmbedding: newPerson.vec,
      querySourceLabel: newPerson.label,
    });
    return newPerson;
  },

  addLocalPhotos: (items) => {
    const now = Date.now();
    const created: PortraitItem[] = items.map((item, idx) => ({
      id: `local-${now}-${idx}`,
      title: item.title,
      url: item.url,
      isGroup: item.isGroup,
      faceIds: item.faceIds,
      embeddings: item.embeddings,
      exif: {
        camera: item.exif?.camera ?? "Sony FX3",
        lens: item.exif?.lens ?? "35mm f/1.4 GM",
        iso: item.exif?.iso ?? 400,
        shutter: item.exif?.shutter ?? "1/250s",
      },
      isLocalUpload: true,
      capturedAt: new Date().toLocaleDateString(),
    }));
    set((state) => ({
      portraits: [...created, ...state.portraits],
    }));
  },

  togglePhotoPublic: (photoId) =>
    set((state) => ({
      portraits: state.portraits.map((p) =>
        p.id === photoId ? { ...p, isPublic: !p.isPublic } : p
      ),
    })),

  updateRetouch: (photoId, patch) =>
    set((state) => ({
      retouchById: {
        ...state.retouchById,
        [photoId]: {
          ...(state.retouchById[photoId] ?? DEFAULT_RETOUCH),
          ...patch,
        },
      },
    })),

  applyNaturalAutoRetouch: (photoId) =>
    set((state) => ({
      retouchById: {
        ...state.retouchById,
        [photoId]: {
          exposure: 6,
          contrast: 108,
          warmth: 5,
          grain: 16,
        },
      },
    })),

  resetRetouch: (photoId) =>
    set((state) => ({
      retouchById: {
        ...state.retouchById,
        [photoId]: { ...DEFAULT_RETOUCH },
      },
    })),
}));
