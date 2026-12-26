"use client";

import { useSyncExternalStore } from "react";

let available: boolean | undefined;
function supportsWebGL() {
  if (available === undefined) {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      available = !!gl;
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      available = false;
    }
  }
  return available;
}

const subscribe = () => () => {};
export const useWebGL = () => useSyncExternalStore(subscribe, supportsWebGL, () => false);
