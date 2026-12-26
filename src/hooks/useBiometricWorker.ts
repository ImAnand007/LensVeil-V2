"use client";

import { useEffect, useRef } from "react";
import { useGalleryStore } from "@/store/useGalleryStore";

export function useBiometricWorker() {
  const workerRef = useRef<Worker | null>(null);
  const requestId = useRef(0);
  const startTimeRef = useRef<number>(0);

  const queryEmbedding = useGalleryStore((s) => s.queryEmbedding);
  const portraits = useGalleryStore((s) => s.portraits);
  const threshold = useGalleryStore((s) => s.threshold);
  const setMatchedResults = useGalleryStore((s) => s.setMatchedResults);
  const setIsMatching = useGalleryStore((s) => s.setIsMatching);

  useEffect(() => {
    const worker = new Worker(
      new URL("../workers/biometric.worker.ts", import.meta.url)
    );
    workerRef.current = worker;
    worker.onerror = () => setMatchedResults([], 0);

    worker.onmessage = (e: MessageEvent<{ requestId: number; matchedIds: string[] }>) => {
      if (e.data.requestId !== requestId.current) return;
      const elapsed = Math.max(0.1, performance.now() - startTimeRef.current);
      setMatchedResults(e.data.matchedIds ?? [], Number(elapsed.toFixed(1)));
    };

    return () => {
      worker.terminate();
      workerRef.current = null;
    };
  }, [setMatchedResults]);

  useEffect(() => {
    const worker = workerRef.current;
    if (!worker) return;

    requestId.current++;
    if (!queryEmbedding) {
      setMatchedResults([], 0);
      return;
    }

    setIsMatching(true);
    startTimeRef.current = performance.now();

    worker.postMessage({
      requestId: requestId.current,
      queryEmbedding,
      threshold,
      photos: portraits.map((p) => ({
        id: p.id,
        embeddings: p.embeddings,
      })),
    });
  }, [queryEmbedding, portraits, threshold, setIsMatching, setMatchedResults]);
}
