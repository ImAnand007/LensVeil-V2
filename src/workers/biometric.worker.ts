interface WorkerPhoto {
  id: string;
  embeddings: number[][];
}

interface MatchRequest {
  requestId: number;
  queryEmbedding: number[];
  photos: WorkerPhoto[];
  threshold?: number;
}

function normalize(vec: number[]): Float32Array {
  const out = new Float32Array(vec.length);
  let normSq = 0;
  for (let i = 0; i < vec.length; i++) normSq += vec[i] * vec[i];
  const invNorm = 1 / (Math.sqrt(normSq) + 1e-8);
  for (let i = 0; i < vec.length; i++) out[i] = vec[i] * invNorm;
  return out;
}

function dot(a: Float32Array, b: Float32Array): number {
  const len = Math.min(a.length, b.length);
  let sum = 0;
  for (let i = 0; i < len; i++) sum += a[i] * b[i];
  return sum;
}

self.onmessage = (e: MessageEvent<MatchRequest>) => {
  const { queryEmbedding, photos, threshold = 0.65 } = e.data;
  const q = normalize(queryEmbedding);
  const matchedIds: string[] = [];

  for (let i = 0; i < photos.length; i++) {
    const faces = photos[i].embeddings;
    for (let j = 0; j < faces.length; j++) {
      if (dot(q, normalize(faces[j])) >= threshold) {
        matchedIds.push(photos[i].id);
        break;
      }
    }
  }

  self.postMessage({ requestId: e.data.requestId, matchedIds });
};
