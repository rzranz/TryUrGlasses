"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RotateCw, ZoomIn, ZoomOut, RefreshCw, Sun, Monitor } from "lucide-react";
import type { EyewearFrame, FrameShape, FrameVariant, LensTypeId } from "@/data/frames";
import { LENS_OPTIONS } from "@/data/frames";

interface Glasses3DViewerProps {
  frame: EyewearFrame;
  variant: FrameVariant;
  lensType?: LensTypeId;
  outdoorMode?: boolean;
  heightClass?: string;
  compact?: boolean;
  showControls?: boolean;
  darkBg?: boolean;
}

function createLensContour(shape: FrameShape, mirrorX = 1): THREE.Shape {
  const s = new THREE.Shape();
  const x = (val: number) => val * mirrorX;

  switch (shape) {
    case "round": {
      s.absellipse(0, 0, 0.72, 0.72, 0, Math.PI * 2, false, 0);
      break;
    }
    case "oval": {
      s.absellipse(0, 0, 0.76, 0.56, 0, Math.PI * 2, false, 0);
      break;
    }
    case "square":
    case "clip-on": {
      const w = 0.78;
      const h = 0.62;
      const r = 0.14;
      s.moveTo(x(-w + r), h);
      s.lineTo(x(w - r), h);
      s.quadraticCurveTo(x(w), h, x(w), h - r);
      s.lineTo(x(w - 0.04), -h + r);
      s.quadraticCurveTo(x(w - 0.05), -h, x(w - r - 0.05), -h);
      s.lineTo(x(-w + r + 0.05), -h);
      s.quadraticCurveTo(x(-w + 0.05), -h, x(-w + 0.04), -h + r);
      s.lineTo(x(-w), h - r);
      s.quadraticCurveTo(x(-w), h, x(-w + r), h);
      break;
    }
    case "cat-eye": {
      s.moveTo(x(-0.84), 0.54);
      s.quadraticCurveTo(x(-0.15), 0.62, x(0.72), 0.42);
      s.quadraticCurveTo(x(0.82), 0.36, x(0.78), -0.1);
      s.quadraticCurveTo(x(0.68), -0.64, x(0.1), -0.62);
      s.quadraticCurveTo(x(-0.56), -0.6, x(-0.78), -0.05);
      s.quadraticCurveTo(x(-0.88), 0.28, x(-0.84), 0.54);
      break;
    }
    case "aviator": {
      s.moveTo(x(-0.78), 0.52);
      s.quadraticCurveTo(x(0), 0.62, x(0.76), 0.48);
      s.quadraticCurveTo(x(0.84), 0.15, x(0.7), -0.34);
      s.quadraticCurveTo(x(0.5), -0.74, x(-0.08), -0.72);
      s.quadraticCurveTo(x(-0.68), -0.66, x(-0.82), -0.05);
      s.quadraticCurveTo(x(-0.86), 0.3, x(-0.78), 0.52);
      break;
    }
    case "geometric": {
      const pts: [number, number][] = [
        [-0.48, 0.6],
        [0.48, 0.6],
        [0.78, 0.14],
        [0.54, -0.58],
        [-0.46, -0.6],
        [-0.78, -0.06],
      ];
      s.moveTo(x(pts[0][0]), pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        s.lineTo(x(pts[i][0]), pts[i][1]);
      }
      s.closePath();
      break;
    }
    case "browline": {
      s.moveTo(x(-0.76), 0.5);
      s.lineTo(x(0.74), 0.5);
      s.quadraticCurveTo(x(0.78), -0.06, x(0.64), -0.46);
      s.quadraticCurveTo(x(0.45), -0.64, x(0), -0.64);
      s.quadraticCurveTo(x(-0.48), -0.64, x(-0.68), -0.42);
      s.quadraticCurveTo(x(-0.8), -0.04, x(-0.76), 0.5);
      break;
    }
  }

  return s;
}

function buildGlassesGroup(
  shape: FrameShape,
  variant: FrameVariant,
  lensType: LensTypeId,
  outdoorMode: boolean
): THREE.Group {
  const group = new THREE.Group();

  const lensOpt = LENS_OPTIONS.find((l) => l.id === lensType) ?? LENS_OPTIONS[0];
  const isMetallic = variant.materialType === "metallic";
  const isCrystal = variant.materialType === "crystal";
  const isGlossy = variant.materialType === "glossy";

  const frameMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(variant.frameHex),
    metalness: isMetallic ? 0.85 : 0.1,
    roughness: isMetallic ? 0.22 : isGlossy ? 0.18 : 0.52,
    clearcoat: isGlossy || isCrystal ? 0.9 : 0.15,
    transparent: isCrystal,
    opacity: isCrystal ? 0.72 : 1,
  });

  const accentMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(variant.accentHex),
    metalness: 0.75,
    roughness: 0.25,
  });

  const activeTintHex = outdoorMode
    ? lensOpt.outdoorTintColor
    : lensOpt.tintColor;
  const activeOpacity = outdoorMode
    ? Math.max(0.22, lensOpt.outdoorTintOpacity)
    : Math.max(0.18, lensOpt.tintOpacity + 0.12);

  const lensMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(activeTintHex),
    metalness: 0.08,
    roughness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    transparent: true,
    opacity: activeOpacity,
    side: THREE.DoubleSide,
  });

  const centerOffset = 0.98;
  const rimThickness =
    shape === "round" || shape === "aviator" || shape === "geometric"
      ? 0.048
      : 0.075;

  // Build Left (-1) and Right (+1) Rims + Lenses
  ([-1, 1] as const).forEach((side) => {
    const contour = createLensContour(shape, side === -1 ? 1 : -1);
    const points2D = contour.getSpacedPoints(72);

    // 3D Rim via closed CatmullRomCurve3 TubeGeometry
    const curvePts = points2D.map(
      (p) => new THREE.Vector3(p.x + side * centerOffset, p.y, 0)
    );
    const rimCurve = new THREE.CatmullRomCurve3(curvePts, true);
    const rimGeo = new THREE.TubeGeometry(rimCurve, 72, rimThickness, 14, true);
    const rimMesh = new THREE.Mesh(
      rimGeo,
      shape === "browline" ? accentMaterial : frameMaterial
    );
    group.add(rimMesh);

    // Browline heavy top bar
    if (shape === "browline") {
      const browCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * (centerOffset + 0.78), 0.46, 0.02),
        new THREE.Vector3(side * centerOffset, 0.56, 0.03),
        new THREE.Vector3(side * (centerOffset - 0.74), 0.48, 0.02),
      ]);
      const browGeo = new THREE.TubeGeometry(browCurve, 28, 0.085, 12, false);
      group.add(new THREE.Mesh(browGeo, frameMaterial));
    }

    // 3D Lens Plane
    const lensGeo = new THREE.ShapeGeometry(contour, 40);
    const lensMesh = new THREE.Mesh(lensGeo, lensMaterial);
    lensMesh.position.set(side * centerOffset, 0, -0.005);
    group.add(lensMesh);

    // Clip-on magnetic front overlay bar + polarized tint if clip-on
    if (shape === "clip-on") {
      const clipLensMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#0f1519"),
        metalness: 0.25,
        roughness: 0.08,
        clearcoat: 1,
        transparent: true,
        opacity: outdoorMode ? 0.78 : 0.35,
        side: THREE.DoubleSide,
      });
      const clipMesh = new THREE.Mesh(lensGeo, clipLensMat);
      clipMesh.position.set(side * centerOffset, 0, 0.065);
      group.add(clipMesh);
    }

    // Endpiece & Hinge
    const hingeX = side * (centerOffset + 0.78);
    const hingeGeo = new THREE.BoxGeometry(0.16, 0.12, 0.14);
    const hingeMesh = new THREE.Mesh(hingeGeo, accentMaterial);
    hingeMesh.position.set(hingeX, 0.22, -0.04);
    group.add(hingeMesh);

    // 3D Temple Arm (curving backward and downward over ear)
    const templeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(hingeX + side * 0.04, 0.22, -0.04),
      new THREE.Vector3(hingeX + side * 0.08, 0.22, -1.2),
      new THREE.Vector3(hingeX + side * 0.06, 0.2, -2.35),
      new THREE.Vector3(hingeX + side * 0.02, -0.1, -2.85),
      new THREE.Vector3(hingeX - side * 0.04, -0.42, -3.05),
    ]);
    const templeGeo = new THREE.TubeGeometry(
      templeCurve,
      40,
      rimThickness * 0.72,
      10,
      false
    );
    const templeMesh = new THREE.Mesh(templeGeo, frameMaterial);
    group.add(templeMesh);

    // Nose Pads
    const padGeo = new THREE.SphereGeometry(0.08, 12, 12);
    padGeo.scale(0.55, 1.35, 0.35);
    const padMat = new THREE.MeshStandardMaterial({
      color: 0xe5e7eb,
      transparent: true,
      opacity: 0.75,
      roughness: 0.2,
    });
    const padMesh = new THREE.Mesh(padGeo, padMat);
    padMesh.position.set(side * 0.26, -0.08, -0.14);
    padMesh.rotation.y = side * 0.4;
    group.add(padMesh);
  });

  // Primary Nose Bridge
  const bridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.24, 0.14, 0.02),
    new THREE.Vector3(0, 0.26, 0.08),
    new THREE.Vector3(0.24, 0.14, 0.02),
  ]);
  const bridgeGeo = new THREE.TubeGeometry(
    bridgeCurve,
    20,
    rimThickness * 0.88,
    10,
    false
  );
  group.add(
    new THREE.Mesh(
      bridgeGeo,
      shape === "browline" ? accentMaterial : frameMaterial
    )
  );

  // Double-bar for Aviator
  if (shape === "aviator") {
    const topBarCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 0.48, 0.01),
      new THREE.Vector3(0, 0.51, 0.03),
      new THREE.Vector3(0.34, 0.48, 0.01),
    ]);
    const topBarGeo = new THREE.TubeGeometry(topBarCurve, 16, 0.038, 10, false);
    group.add(new THREE.Mesh(topBarGeo, frameMaterial));
  }

  // Center the group nicely around origin (pull slightly forward so temples balance)
  group.position.set(0, 0, 1.15);
  return group;
}

export default function Glasses3DViewer({
  frame,
  variant,
  lensType = "bluecromic",
  outdoorMode: externalOutdoorMode,
  heightClass = "h-[380px]",
  compact = false,
  showControls = true,
  darkBg = false,
}: Glasses3DViewerProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [localOutdoor, setLocalOutdoor] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(3.75);

  const isOutdoor =
    externalOutdoorMode !== undefined ? externalOutdoorMode : localOutdoor;

  // Refs to share live interaction state with animation loop without recreating renderer
  const rotationRef = useRef({ x: 0.12, y: -0.42 });
  const targetRotationRef = useRef({ x: 0.12, y: -0.42 });
  const autoRotateRef = useRef(autoRotate);
  const zoomRef = useRef(zoomLevel);
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const glassesRootRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    zoomRef.current = zoomLevel;
  }, [zoomLevel]);

  // Initialize Three.js scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const width = container.clientWidth || 500;
    const height = container.clientHeight || 380;

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0.25, zoomRef.current);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Studio Swiss Lighting Setup
    const ambient = new THREE.AmbientLight(0xffffff, 1.1);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const rimTealLight = new THREE.DirectionalLight(0x1dd8e1, 1.25);
    rimTealLight.position.set(-5, 2, -4);
    scene.add(rimTealLight);

    const fillLight = new THREE.DirectionalLight(0xf7f7f7, 0.9);
    fillLight.position.set(0, -4, 3);
    scene.add(fillLight);

    const root = new THREE.Group();
    scene.add(root);
    glassesRootRef.current = root;

    // Initial mesh
    const initialModel = buildGlassesGroup(
      frame.shape,
      variant,
      lensType,
      isOutdoor
    );
    root.add(initialModel);

    // ResizeObserver for crisp responsiveness
    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);

      if (autoRotateRef.current && !isDraggingRef.current) {
        targetRotationRef.current.y += 0.0075;
      }

      rotationRef.current.x +=
        (targetRotationRef.current.x - rotationRef.current.x) * 0.1;
      rotationRef.current.y +=
        (targetRotationRef.current.y - rotationRef.current.y) * 0.1;

      root.rotation.x = rotationRef.current.x;
      root.rotation.y = rotationRef.current.y;

      const responsiveZoom =
        camera.aspect < 1
          ? zoomRef.current * (1 / Math.max(0.62, camera.aspect)) * 0.85
          : zoomRef.current;
      camera.position.z += (responsiveZoom - camera.position.z) * 0.12;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Hot-swap 3D glasses geometry whenever frame, variant, lens, or UV mode changes
  useEffect(() => {
    const root = glassesRootRef.current;
    if (!root) return;

    while (root.children.length > 0) {
      const child = root.children[0];
      root.remove(child);
    }

    const updated = buildGlassesGroup(
      frame.shape,
      variant,
      lensType,
      isOutdoor
    );
    root.add(updated);
  }, [frame.shape, variant, lensType, isOutdoor]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };

    targetRotationRef.current.y += dx * 0.011;
    targetRotationRef.current.x = Math.max(
      -0.8,
      Math.min(0.8, targetRotationRef.current.x + dy * 0.008)
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if pointer already released
    }
  };

  const resetView = () => {
    targetRotationRef.current = { x: 0.12, y: -0.42 };
    setZoomLevel(3.75);
    setAutoRotate(true);
  };

  return (
    <div
      className={`relative w-full overflow-hidden rounded-[3px] select-none ${heightClass} ${
        darkBg
          ? "bg-carbon-ink border border-slate-veil"
          : "bg-bone border border-silver-mist"
      }`}
    >
      {/* Subtle architectural grid lines */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage: `linear-gradient(to right, ${
            darkBg ? "#1dd8e1" : "#0a0d0f"
          } 1px, transparent 1px), linear-gradient(to bottom, ${
            darkBg ? "#1dd8e1" : "#0a0d0f"
          } 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
        }}
      />

      {/* Top Left Label */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 flex items-center gap-2">
        <span
          className={`font-label text-[11px] px-2.5 py-1 rounded-[3px] border ${
            darkBg
              ? "bg-carbon-ink/80 text-signal-teal border-signal-teal/40"
              : "bg-pure-white text-carbon-ink border-carbon-ink"
          }`}
        >
          3D INTERAKTIF • 360°
        </span>
        {!compact && (
          <span
            className={`font-label text-[11px] ${
              darkBg ? "text-silver-mist" : "text-graphite-tag"
            }`}
          >
            DRAG UNTUK PUTAR
          </span>
        )}
      </div>

      {/* Three.js Canvas Mount */}
      <div
        ref={mountRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="h-full w-full cursor-grab active:cursor-grabbing touch-none"
      />

      {/* Bottom Controls */}
      {showControls && (
        <div className="absolute right-3 bottom-3 left-3 z-10 flex flex-wrap items-center justify-between gap-2">
          {/* Indoor / Outdoor UV Toggle */}
          {externalOutdoorMode === undefined && (
            <button
              type="button"
              onClick={() => setLocalOutdoor((v) => !v)}
              className={`font-label flex items-center gap-1.5 rounded-[3px] border px-3 py-1.5 text-[11px] transition-colors cursor-pointer ${
                isOutdoor
                  ? "border-signal-teal bg-signal-teal text-carbon-ink"
                  : darkBg
                  ? "border-slate-veil bg-carbon-ink/90 text-pure-white hover:border-signal-teal"
                  : "border-carbon-ink bg-pure-white text-carbon-ink hover:border-signal-teal"
              }`}
            >
              {isOutdoor ? (
                <>
                  <Sun className="h-3.5 w-3.5" />
                  SIMULASI UV OUTDOOR
                </>
              ) : (
                <>
                  <Monitor className="h-3.5 w-3.5" />
                  MODE INDOOR
                </>
              )}
            </button>
          )}

          {/* Camera Controls */}
          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setAutoRotate((r) => !r)}
              title="Toggle Putar Otomatis"
              className={`flex h-8 w-8 items-center justify-center rounded-[3px] border transition-colors cursor-pointer ${
                autoRotate
                  ? "border-signal-teal bg-signal-teal text-carbon-ink"
                  : darkBg
                  ? "border-slate-veil bg-carbon-ink text-pure-white hover:border-signal-teal"
                  : "border-carbon-ink bg-pure-white text-carbon-ink hover:border-signal-teal"
              }`}
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.max(2.6, z - 0.45))}
              title="Perbesar"
              className={`flex h-8 w-8 items-center justify-center rounded-[3px] border transition-colors cursor-pointer ${
                darkBg
                  ? "border-slate-veil bg-carbon-ink text-pure-white hover:border-signal-teal"
                  : "border-carbon-ink bg-pure-white text-carbon-ink hover:border-signal-teal"
              }`}
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel((z) => Math.min(6.4, z + 0.5))}
              title="Perkecil"
              className={`flex h-8 w-8 items-center justify-center rounded-[3px] border transition-colors cursor-pointer ${
                darkBg
                  ? "border-slate-veil bg-carbon-ink text-pure-white hover:border-signal-teal"
                  : "border-carbon-ink bg-pure-white text-carbon-ink hover:border-signal-teal"
              }`}
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={resetView}
              title="Reset Sudut"
              className={`flex h-8 w-8 items-center justify-center rounded-[3px] border transition-colors cursor-pointer ${
                darkBg
                  ? "border-slate-veil bg-carbon-ink text-pure-white hover:border-signal-teal"
                  : "border-carbon-ink bg-pure-white text-carbon-ink hover:border-signal-teal"
              }`}
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
