"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import { useWebGL } from "@/hooks/useWebGL";

const ShaderCanvas = dynamic(
  () => import("./canvas/ShaderCanvas").then(m => m.BiometricVeilCanvas),
  { ssr: false }
);

export function BiometricVeilCanvas(props: ComponentProps<typeof ShaderCanvas>) {
  if (useWebGL()) return <ShaderCanvas {...props} />;

  const reveal = props.dissolveOverride ?? (props.isUnlocked ? 1 : 0);
  return (
    <img src={props.imageUrl} alt="Portrait preview" className="h-full w-full object-contain"
      style={{ filter: "blur(" + (1 - reveal) * 32 + "px)" }} />
  );
}
