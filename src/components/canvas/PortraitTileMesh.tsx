"use client";
import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { biometricFrostFragment, biometricFrostVertex } from "@/shaders/biometricFrostShader";
import { useGalleryStore, type PortraitItem } from "@/store/useGalleryStore";

export function PortraitTileMesh({
  item,
  position,
}: {
  item: PortraitItem;
  position: [number, number, number];
}) {
  const { themeMode, veilEnabled, unlockProgress, matchedIds, setSelectedPortraitId } = useGalleryStore();
  const isMatched = !veilEnabled || item.isPublic || matchedIds.includes(item.id) ? 1 : 0;

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: biometricFrostVertex,
        fragmentShader: biometricFrostFragment,
        uniforms: {
          uTexture: { value: new THREE.Texture() },
          uTime: { value: 0 },
          uThemeMix: { value: 0 },
          uUnlockProgress: { value: 0 },
          uIsMatched: { value: 0 },
        },
      }),
    []
  );

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    let active = true;
    loader.load(item.url, (tex) => {
      if (!active) {
        tex.dispose();
        return;
      }
      material.uniforms.uTexture.value.dispose();
      material.uniforms.uTexture.value = tex;
    });
    return () => {
      active = false;
      material.uniforms.uTexture.value.dispose();
      material.dispose();
    };
  }, [item.url, material]);

  useFrame((_, delta) => {
    const targetMix = themeMode === "light" ? 1 : 0;
    material.uniforms.uTime.value += delta;
    material.uniforms.uThemeMix.value = THREE.MathUtils.damp(
      material.uniforms.uThemeMix.value,
      targetMix,
      6,
      delta
    );
    material.uniforms.uUnlockProgress.value = THREE.MathUtils.damp(
      material.uniforms.uUnlockProgress.value,
      unlockProgress,
      5,
      delta
    );
    material.uniforms.uIsMatched.value = THREE.MathUtils.damp(
      material.uniforms.uIsMatched.value,
      isMatched,
      6,
      delta
    );
  });

  return (
    <mesh position={position} material={material} onClick={() => setSelectedPortraitId(item.id)}>
      <planeGeometry args={[1.6, 2.0, 1, 1]} />
    </mesh>
  );
}