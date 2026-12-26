import type { PortraitItem } from "@/store/useGalleryStore";
import { renderSampleTile } from "../lib/sampleTile.ts";

// The server-free build has no tile route, so the browser draws the sample frames itself.
const tileUrl = (id: string) =>
  process.env.NEXT_PUBLIC_LENSVEIL_STATIC === "1"
    ? `data:image/svg+xml,${encodeURIComponent(renderSampleTile(id) ?? "")}`
    : `/api/tile?id=${id}`;

export interface AttendeeProfile {
  id: string;
  label: string;
  vec: number[];
}

// Separate seeded samples keep demo profiles distinct at all slider presets.
export function makeVec(seed: number, jitter = 0): number[] {
  let state = seed;
  return Array.from({ length: 128 }, (_, i) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2147483648 - 1 + Math.cos(seed + i * 1.91) * jitter;
  });
}

export function createDataset(totalPeople = 50, largeGroupSize = 25) {
  const people: AttendeeProfile[] = Array.from({ length: totalPeople }, (_, idx) => ({
    id: `p${idx + 1}`,
    label: idx === 0 ? "Person 1 (You)" : `Person ${idx + 1}`,
    vec: makeVec(idx + 1, 0),
  }));

  const portraits: PortraitItem[] = people.map((person) => {
    const seed = Number(person.id.slice(1));
    return {
      id: `solo-${person.id}`,
      title: `Solo - ${person.label}`,
      url: tileUrl(`solo-${person.id}`),
      isGroup: false,
      faceIds: [person.id],
      embeddings: [makeVec(seed, 0.01)],
      exif: { camera: "FX3", lens: "50mm f/1.4", iso: 400, shutter: "1/250s" },
    };
  });

  const groupDefs = [
    people.slice(0, 2),
    people.slice(0, Math.min(5, totalPeople)),
    people.slice(0, Math.min(largeGroupSize, totalPeople)),
    people.slice(1, Math.min(1 + largeGroupSize, totalPeople)),
  ];

  groupDefs.forEach((members, gIdx) => {
    if (members.length < 2) return;
    portraits.push({
      id: `grp-${gIdx + 1}`,
      title: `Group (${members.length} people)`,
      url: tileUrl(`grp-${gIdx + 1}`),
      isGroup: true,
      faceIds: members.map((m) => m.id),
      embeddings: members.map((m) => makeVec(Number(m.id.slice(1)), 0.02)),
      exif: { camera: "A7IV", lens: "24-70mm", iso: 1600, shutter: "1/125s" },
    });
  });

  return { people, portraits };
}
