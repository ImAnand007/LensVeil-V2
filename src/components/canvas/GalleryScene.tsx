"use client";
import { Canvas } from "@react-three/fiber";
import type { PortraitItem } from "@/store/useGalleryStore";
import { PortraitTileMesh } from "./PortraitTileMesh";

export function GalleryScene({ portraits }: { portraits: PortraitItem[] }) {
  const cols = Math.max(1, Math.ceil(Math.sqrt(portraits.length)));
  const spacingX = 2.1;
  const spacingY = 2.45;
  const rows = Math.ceil(portraits.length / cols);

  return (
    <div className="h-[72vh] w-full rounded-xl border">
      <Canvas camera={{ position: [0, 0, Math.max(7.5, cols * 1.45)], fov: 45 }}>
        <ambientLight intensity={0.7} />
        {portraits.map((item, i) => {
          const col = i % cols;
          const row = Math.floor(i / cols);
          const x = (col - (cols - 1) / 2) * spacingX;
          const y = ((rows - 1) / 2 - row) * spacingY;
          return <PortraitTileMesh key={item.id} item={item} position={[x, y, 0]} />;
        })}
      </Canvas>
    </div>
  );
}