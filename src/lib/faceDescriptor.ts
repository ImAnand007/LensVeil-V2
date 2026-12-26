/**
 * Computes a local, client-side 128-dimensional L2-normalized visual descriptor
 * from an image file or video element on an offscreen canvas.
 * Runs 100% locally in the browser with zero external API calls.
 */
export async function extractLocalImageDescriptor(
  source: File | HTMLVideoElement
): Promise<{ vec: number[]; previewUrl: string }> {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = 16;
  canvas.height = 8;

  let previewUrl = "";

  if (source instanceof File) {
    previewUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(source);
    });

    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = previewUrl;
    });

    ctx?.drawImage(img, 0, 0, 16, 8);
  } else {
    ctx?.drawImage(source, 0, 0, 16, 8);
    const snap = document.createElement("canvas");
    snap.width = source.videoWidth || 640;
    snap.height = source.videoHeight || 480;
    snap.getContext("2d")?.drawImage(source, 0, 0, snap.width, snap.height);
    previewUrl = snap.toDataURL("image/jpeg", 0.9);
  }

  const data = ctx?.getImageData(0, 0, 16, 8).data;
  if (!data) throw new Error("Canvas is unavailable");

  // 16 x 8 = 128 spatial cells -> luma-centered 128-dim vector
  const raw: number[] = [];
  for (let i = 0; i < 128; i++) {
    const r = data[i * 4] / 255;
    const g = data[i * 4 + 1] / 255;
    const b = data[i * 4 + 2] / 255;
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    const chroma = (r - b) * 0.35;
    raw.push(luma - 0.5 + chroma);
  }

  let normSq = 0;
  for (const v of raw) normSq += v * v;
  const inv = 1 / (Math.sqrt(normSq) + 1e-8);

  return {
    vec: raw.map((v) => v * inv),
    previewUrl,
  };
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) + 1e-8);
}
