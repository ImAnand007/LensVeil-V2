// Draws a sample portrait as SVG. Used by the tile route and by the server-free build.
interface FilmPalette {
  name: string;
  bgTop: string;
  bgBottom: string;
  accent: string;
  rim: string;
  skinTone: string;
  garment: string;
  bokeh: string;
}

const FILM_PALETTES: FilmPalette[] = [
  {
    name: "PORTRA 400",
    bgTop: "#1a1726",
    bgBottom: "#0c0d14",
    accent: "#f59e0b",
    rim: "#fde68a",
    skinTone: "#d6a485",
    garment: "#1e293b",
    bokeh: "#fb923c",
  },
  {
    name: "CINESTILL 800T",
    bgTop: "#091926",
    bgBottom: "#060911",
    accent: "#22d3ee",
    rim: "#67e8f9",
    skinTone: "#c8967d",
    garment: "#0f172a",
    bokeh: "#38bdf8",
  },
  {
    name: "KODAK TRI-X",
    bgTop: "#1f2024",
    bgBottom: "#0a0a0c",
    accent: "#e4e4e7",
    rim: "#fafafa",
    skinTone: "#a1a1aa",
    garment: "#18181b",
    bokeh: "#d4d4d8",
  },
  {
    name: "INDIGO DARKROOM",
    bgTop: "#17153b",
    bgBottom: "#090814",
    accent: "#818cf8",
    rim: "#c7d2fe",
    skinTone: "#cfa086",
    garment: "#1e1b4b",
    bokeh: "#6366f1",
  },
  {
    name: "FUJI PRO 400H",
    bgTop: "#0f2422",
    bgBottom: "#07100f",
    accent: "#2dd4bf",
    rim: "#99f6e4",
    skinTone: "#d39f82",
    garment: "#134e4a",
    bokeh: "#14b8a6",
  },
  {
    name: "AMBER STUDIO",
    bgTop: "#271713",
    bgBottom: "#0d0908",
    accent: "#fb7185",
    rim: "#fecdd3",
    skinTone: "#c98f73",
    garment: "#2e1018",
    bokeh: "#f43f5e",
  },
];

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Returns the SVG for a sample frame, or null when the id is not a sample. */
export function renderSampleTile(id: string): string | null {
  if (!/^(?:solo-p[1-9]\d{0,3}|grp-[1-4])$/.test(id) || Number(id.slice(6)) > 2000) return null;
  const isGroup = id.startsWith("grp-");
  const seed = hashString(id);
  const rand = seededRand(seed);
  const palette = FILM_PALETTES[seed % FILM_PALETTES.length];

  const width = isGroup ? 1000 : 720;
  const height = isGroup ? 680 : 900;

  // Generate studio bokeh orbs
  const bokehCount = isGroup ? 14 : 9;
  const bokehCircles = Array.from({ length: bokehCount }, () => {
    const cx = Math.round(rand() * width);
    const cy = Math.round(rand() * (height * 0.72));
    const r = Math.round(28 + rand() * 88);
    const op = (0.06 + rand() * 0.14).toFixed(2);
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${palette.bokeh}" opacity="${op}" />`;
  }).join("\n");

  let subjectsMarkup = "";

  if (isGroup) {
    const grpNum = Number(id.replace("grp-", "")) || 1;
    const count = grpNum === 1 ? 2 : grpNum === 2 ? 5 : 15;
    const spacing = (width - 180) / Math.max(1, count - 1);

    subjectsMarkup = Array.from({ length: count }, (_, idx) => {
      const cx = count === 2 ? (idx === 0 ? 370 : 630) : 90 + idx * spacing;
      const rowOffset = count > 6 ? (idx % 2 === 0 ? 22 : -18) : 0;
      const scale = count > 6 ? 0.62 + rand() * 0.08 : count > 2 ? 0.85 : 1.05;
      const headY = 335 + rowOffset + (rand() - 0.5) * 14;
      const headR = 38 * scale;
      const shoulderW = 112 * scale;
      const shade = idx % 2 === 0 ? palette.skinTone : palette.rim;

      return `
        <g opacity="${count > 6 ? 0.92 : 0.97}">
          <ellipse cx="${cx.toFixed(1)}" cy="${(headY + 135 * scale).toFixed(1)}" rx="${(shoulderW * 0.62).toFixed(1)}" ry="${(115 * scale).toFixed(1)}" fill="${palette.garment}" stroke="${palette.rim}" stroke-opacity="0.22" stroke-width="1.5" />
          <rect x="${(cx - 14 * scale).toFixed(1)}" y="${(headY + headR * 0.7).toFixed(1)}" width="${(28 * scale).toFixed(1)}" height="${(34 * scale).toFixed(1)}" rx="8" fill="${palette.skinTone}" opacity="0.88" />
          <circle cx="${cx.toFixed(1)}" cy="${headY.toFixed(1)}" r="${headR.toFixed(1)}" fill="url(#skinGrad)" stroke="${shade}" stroke-opacity="0.38" stroke-width="1.8" />
          <path d="M ${(cx - headR * 0.95).toFixed(1)} ${(headY - headR * 0.1).toFixed(1)} Q ${cx.toFixed(1)} ${(headY - headR * 1.45).toFixed(1)} ${(cx + headR * 0.95).toFixed(1)} ${(headY - headR * 0.1).toFixed(1)}" fill="#0b0c10" opacity="0.72" />
        </g>`;
    }).join("\n");
  } else {
    const tilt = ((rand() - 0.5) * 8).toFixed(1);
    const keySide = seed % 2 === 0 ? 1 : -1;
    const cx = 360 + keySide * 14;
    const headY = 355;

    subjectsMarkup = `
      <g transform="rotate(${tilt} 360 480)">
        <!-- Rim light halo -->
        <ellipse cx="${cx + keySide * 18}" cy="${headY + 12}" rx="135" ry="155" fill="${palette.accent}" opacity="0.16" />
        <!-- Shoulders & Collar -->
        <path d="M 110 900 C 125 660 220 570 360 570 C 500 570 595 660 610 900 Z" fill="${palette.garment}" stroke="${palette.rim}" stroke-opacity="0.28" stroke-width="2" />
        <path d="M 295 575 L 360 675 L 425 575" fill="none" stroke="${palette.accent}" stroke-opacity="0.45" stroke-width="2.5" />
        <!-- Neck -->
        <rect x="318" y="460" width="84" height="125" rx="28" fill="url(#skinGrad)" />
        <!-- Portrait Head -->
        <ellipse cx="${cx}" cy="${headY}" rx="108" ry="128" fill="url(#skinGrad)" stroke="${palette.rim}" stroke-opacity="0.45" stroke-width="2" />
        <!-- Hair / Editorial Silhouette -->
        <path d="M ${cx - 110} ${headY - 12} C ${cx - 118} ${headY - 160}, ${cx + 118} ${headY - 165}, ${cx + 110} ${headY - 8} C ${cx + 72} ${headY - 88}, ${cx - 72} ${headY - 88}, ${cx - 110} ${headY - 12} Z" fill="#0d0e14" opacity="0.86" />
        <!-- Subtle keylight specular on cheekbone -->
        <ellipse cx="${cx + keySide * 44}" cy="${headY + 14}" rx="28" ry="44" fill="${palette.rim}" opacity="0.14" />
      </g>
    `;
  }

  const frameCode = id.toUpperCase();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.bgTop}" />
      <stop offset="100%" stop-color="${palette.bgBottom}" />
    </linearGradient>
    <radialGradient id="studioSpot" cx="50%" cy="38%" r="58%">
      <stop offset="0%" stop-color="${palette.accent}" stop-opacity="0.34" />
      <stop offset="65%" stop-color="${palette.bgTop}" stop-opacity="0.08" />
      <stop offset="100%" stop-color="#000000" stop-opacity="0.55" />
    </radialGradient>
    <linearGradient id="skinGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${palette.rim}" stop-opacity="0.92" />
      <stop offset="45%" stop-color="${palette.skinTone}" />
      <stop offset="100%" stop-color="#4b3228" />
    </linearGradient>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="2" stitchTiles="stitch" />
      <feColorMatrix type="saturate" values="0" />
      <feComponentTransfer>
        <feFuncA type="table" tableValues="0 0.065" />
      </feComponentTransfer>
    </filter>
  </defs>

  <rect width="${width}" height="${height}" fill="url(#bgGrad)" />
  <rect width="${width}" height="${height}" fill="url(#studioSpot)" />
  ${bokehCircles}

  <!-- Studio Floor / Horizon Glow -->
  <ellipse cx="${width / 2}" cy="${height * 0.88}" rx="${width * 0.45}" ry="${height * 0.14}" fill="${palette.accent}" opacity="0.08" />

  ${subjectsMarkup}

  <!-- Fine 35mm Film Grain -->
  <rect width="${width}" height="${height}" filter="url(#grain)" opacity="0.85" />

  <!-- Subtle Contact Sheet Markings -->
  <rect x="18" y="18" width="${width - 36}" height="${height - 36}" fill="none" stroke="${palette.rim}" stroke-opacity="0.16" stroke-width="1" />
  <text x="34" y="46" fill="${palette.rim}" opacity="0.55" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="13" letter-spacing="2.5">${palette.name} // ${frameCode}</text>
  <text x="${width - 34}" y="${height - 30}" text-anchor="end" fill="${palette.accent}" opacity="0.65" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="12" letter-spacing="2">LENSVEIL ARCHIVE</text>
</svg>`;
}
