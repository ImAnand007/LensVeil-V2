"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  frostedVeilFragmentShader,
  frostedVeilVertexShader,
} from "@/shaders/frostedVeilShader";

interface VeilPlaneProps {
  imageUrl: string;
  dissolveTarget: number;
  isDark: boolean;
  aspect?: number;
}

function buildFallbackCanvasTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 640);
    grad.addColorStop(0, "#17153b");
    grad.addColorStop(1, "#09090d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 640);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function VeilPlane({
  imageUrl,
  dissolveTarget,
  isDark,
  aspect = 0.8,
}: VeilPlaneProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const pointerRef = useRef(new THREE.Vector2(0, 0));
  const dissolveRef = useRef(dissolveTarget);
  const [texture, setTexture] = useState<THREE.CanvasTexture>(() =>
    buildFallbackCanvasTexture()
  );

  useEffect(() => {
    let active = true;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (!active) return;
      const canvas = document.createElement("canvas");
      const targetW = 720;
      const targetH = Math.max(
        320,
        Math.round((img.height / Math.max(1, img.width)) * targetW)
      );
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(img, 0, 0, targetW, targetH);
      }
      const nextTex = new THREE.CanvasTexture(canvas);
      nextTex.colorSpace = THREE.SRGBColorSpace;
      nextTex.needsUpdate = true;
      setTexture(nextTex);
    };
    img.src = imageUrl;

    return () => {
      active = false;
    };
  }, [imageUrl]);

  const uniforms = useMemo(
    () => ({
      uTexture: { value: texture },
      uTime: { value: 0 },
      uDissolve: { value: dissolveTarget },
      uDarkMode: { value: isDark ? 1.0 : 0.0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  useEffect(() => {
    if (materialRef.current) materialRef.current.uniforms.uTexture.value = texture;
    return () => texture.dispose();
  }, [texture, uniforms]);

  useEffect(() => {
    if (materialRef.current) materialRef.current.uniforms.uDarkMode.value = isDark ? 1.0 : 0.0;
  }, [isDark, uniforms]);

  useFrame((state, delta) => {
    const uniforms = materialRef.current?.uniforms;
    if (!uniforms) return;
    uniforms.uTime.value += delta;

    // Smooth spring-like interpolation toward target dissolve value
    dissolveRef.current = THREE.MathUtils.lerp(
      dissolveRef.current,
      dissolveTarget,
      Math.min(1, delta * 4.5)
    );
    uniforms.uDissolve.value = dissolveRef.current;

    pointerRef.current.lerp(state.pointer, Math.min(1, delta * 6));
    uniforms.uPointer.value.copy(pointerRef.current);

    if (meshRef.current) {
      meshRef.current.rotation.y = THREE.MathUtils.lerp(
        meshRef.current.rotation.y,
        pointerRef.current.x * 0.12,
        Math.min(1, delta * 5)
      );
      meshRef.current.rotation.x = THREE.MathUtils.lerp(
        meshRef.current.rotation.x,
        -pointerRef.current.y * 0.09,
        Math.min(1, delta * 5)
      );
    }
  });

  const planeHeight = 3.35;
  const planeWidth = planeHeight * aspect;

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[planeWidth, planeHeight, 32, 32]} />
      <shaderMaterial ref={materialRef}
        vertexShader={frostedVeilVertexShader}
        fragmentShader={frostedVeilFragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  );
}

interface BiometricVeilCanvasProps {
  imageUrl: string;
  isUnlocked: boolean;
  dissolveOverride?: number;
  isDark: boolean;
  aspect?: number;
  className?: string;
}

export function BiometricVeilCanvas({
  imageUrl,
  isUnlocked,
  dissolveOverride,
  isDark,
  aspect = 0.8,
  className = "",
}: BiometricVeilCanvasProps) {
  const dissolveTarget =
    typeof dissolveOverride === "number"
      ? dissolveOverride
      : isUnlocked
      ? 1.0
      : 0.0;

  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`}>
      <Canvas
        camera={{ position: [0, 0, 3.85], fov: 46 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.8} />
        <VeilPlane
          imageUrl={imageUrl}
          dissolveTarget={dissolveTarget}
          isDark={isDark}
          aspect={aspect}
        />
      </Canvas>
    </div>
  );
}
