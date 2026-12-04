"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  RotateCw,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  Sun,
  Monitor,
} from "lucide-react";
import type {
  EyewearFrame,
  FrameShape,
  FrameVariant,
  LensTypeId,
} from "@/data/frames";
import { LENS_OPTIONS } from "@/data/frames";

interface RealPhoto3DShowcaseProps {
  frame: EyewearFrame;
  variant?: FrameVariant;
  lensType?: LensTypeId;
  heightClass?: string;
}

/**
 * Generates a realistic studio softbox PMREM environment texture so titanium,
 * polished acetate, and optical lenses exhibit genuine specular reflections.
 */
function createStudioEnvMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xeef0f3);

  // Overhead main softbox
  const topBox = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 10),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  topBox.position.set(0, 7, 1);
  topBox.rotation.x = Math.PI / 2;
  envScene.add(topBox);

  // Left cool fill panel
  const leftBox = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 8),
    new THREE.MeshBasicMaterial({ color: 0xf4f7fb, side: THREE.DoubleSide })
  );
  leftBox.position.set(-8, 2, 2);
  leftBox.rotation.y = Math.PI / 2;
  envScene.add(leftBox);

  // Right warm key strip
  const rightBox = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 8),
    new THREE.MeshBasicMaterial({ color: 0xfffaf2, side: THREE.DoubleSide })
  );
  rightBox.position.set(8, 2.5, 3);
  rightBox.rotation.y = -Math.PI / 2;
  envScene.add(rightBox);

  // Dark contrast floor strip for realistic dark reflections on metallic/gloss surfaces
  const floorPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshBasicMaterial({ color: 0x3a3f45, side: THREE.DoubleSide })
  );
  floorPanel.position.set(0, -6, 0);
  floorPanel.rotation.x = -Math.PI / 2;
  envScene.add(floorPanel);

  const renderTarget = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  return renderTarget.texture;
}

function getLensContourPoints(
  shape: FrameShape,
  scale = 1,
  mirrorX = 1
): THREE.Vector2[] {
  const s = new THREE.Shape();
  const x = (v: number) => v * scale * mirrorX;
  const y = (v: number) => v * scale;

  switch (shape) {
    case "round": {
      s.absellipse(0, 0, 0.72 * scale, 0.72 * scale, 0, Math.PI * 2, false, 0);
      break;
    }
    case "oval": {
      s.absellipse(0, 0, 0.76 * scale, 0.62 * scale, 0, Math.PI * 2, false, 0);
      break;
    }
    case "square":
    case "sunglasses": {
      const w = 0.78;
      const h = 0.63;
      const r = 0.14;
      s.moveTo(x(-w + r), y(h));
      s.lineTo(x(w - r), y(h));
      s.quadraticCurveTo(x(w), y(h), x(w), y(h - r));
      s.lineTo(x(w - 0.05), y(-h + r));
      s.quadraticCurveTo(x(w - 0.06), y(-h), x(w - r - 0.06), y(-h));
      s.lineTo(x(-w + r + 0.06), y(-h));
      s.quadraticCurveTo(x(-w + 0.06), y(-h), x(-w + 0.05), y(-h + r));
      s.lineTo(x(-w), y(h - r));
      s.quadraticCurveTo(x(-w), y(h), x(-w + r), y(h));
      break;
    }
    case "cat-eye": {
      s.moveTo(x(-0.85), y(0.56));
      s.quadraticCurveTo(x(-0.15), y(0.64), x(0.72), y(0.42));
      s.quadraticCurveTo(x(0.82), y(0.36), x(0.76), y(-0.12));
      s.quadraticCurveTo(x(0.66), y(-0.64), x(0.08), y(-0.62));
      s.quadraticCurveTo(x(-0.58), y(-0.6), x(-0.78), y(-0.04));
      s.quadraticCurveTo(x(-0.88), y(0.28), x(-0.85), y(0.56));
      break;
    }
    case "aviator": {
      s.moveTo(x(-0.78), y(0.52));
      s.quadraticCurveTo(x(0), y(0.62), x(0.76), y(0.48));
      s.quadraticCurveTo(x(0.84), y(0.14), x(0.68), y(-0.36));
      s.quadraticCurveTo(x(0.48), y(-0.75), x(-0.08), y(-0.72));
      s.quadraticCurveTo(x(-0.68), y(-0.66), x(-0.82), y(-0.04));
      s.quadraticCurveTo(x(-0.86), y(0.3), x(-0.78), y(0.52));
      break;
    }
    case "geometric": {
      const pts: [number, number][] = [
        [-0.48, 0.62],
        [0.48, 0.62],
        [0.78, 0.14],
        [0.54, -0.58],
        [-0.46, -0.6],
        [-0.78, -0.06],
      ];
      s.moveTo(x(pts[0][0]), y(pts[0][1]));
      for (let i = 1; i < pts.length; i++) {
        s.lineTo(x(pts[i][0]), y(pts[i][1]));
      }
      s.closePath();
      break;
    }
  }

  return s.getSpacedPoints(64);
}

function buildSculpted3DGlasses(
  frame: EyewearFrame,
  variant: FrameVariant,
  lensType: LensTypeId,
  outdoorMode: boolean
): THREE.Group {
  const group = new THREE.Group();
  const shape = frame.shape;
  const isAcetate =
    shape === "square" ||
    shape === "cat-eye" ||
    shape === "oval" ||
    shape === "sunglasses";
  const isMetallic = variant.materialType === "metallic" || !isAcetate;
  const isCrystal = variant.materialType === "crystal";
  const isGlossy = variant.materialType === "glossy";

  const frameMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(variant.frameHex),
    metalness: isMetallic ? 0.88 : 0.05,
    roughness: isMetallic ? 0.2 : isGlossy ? 0.12 : 0.45,
    clearcoat: isGlossy || isCrystal ? 1.0 : 0.2,
    clearcoatRoughness: 0.08,
    transparent: isCrystal,
    opacity: isCrystal ? 0.72 : 1.0,
    envMapIntensity: 1.25,
  });

  const accentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(variant.accentHex),
    metalness: 0.9,
    roughness: 0.18,
  });

  const earTipMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(
      variant.materialType === "metallic" ? "#1d1f23" : variant.frameHex
    ),
    roughness: 0.32,
    clearcoat: 0.5,
  });

  // Optical / Polarized Lens Material
  const lensOpt = LENS_OPTIONS.find((l) => l.id === lensType) ?? LENS_OPTIONS[0];
  const isSun = Boolean(frame.isSunglasses);
  const lensColor = isSun
    ? "#14181c"
    : outdoorMode
    ? lensOpt.outdoorTintColor
    : lensOpt.tintColor;
  const lensOpacity = isSun
    ? 0.86
    : outdoorMode
    ? Math.max(0.22, lensOpt.outdoorTintOpacity)
    : Math.max(0.16, lensOpt.tintOpacity + 0.1);

  const lensMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(lensColor),
    metalness: 0.06,
    roughness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    transparent: true,
    opacity: lensOpacity,
    side: THREE.DoubleSide,
    envMapIntensity: 1.5,
  });

  const centerOffset = 1.02;
  const outerScale = isAcetate ? 1.15 : 1.06;
  const innerScale = isAcetate ? 0.96 : 0.99;

  // Build Left (-1) and Right (+1) Rims, Lenses, Hinges, and Sculpted Temples
  ([-1, 1] as const).forEach((side) => {
    const mirror = side === -1 ? 1 : -1;
    const outerPts = getLensContourPoints(shape, outerScale, mirror);
    const innerPts = getLensContourPoints(shape, innerScale, mirror);

    if (isAcetate) {
      // Sculpted beveled acetate rim via ExtrudeGeometry with lens cutout hole
      const rimShape = new THREE.Shape(outerPts);
      const lensHole = new THREE.Path(innerPts);
      rimShape.holes.push(lensHole);

      const extrudeGeo = new THREE.ExtrudeGeometry(rimShape, {
        depth: 0.12,
        bevelEnabled: true,
        bevelThickness: 0.025,
        bevelSize: 0.02,
        bevelSegments: 4,
      });
      extrudeGeo.translate(side * centerOffset, 0, -0.06);
      group.add(new THREE.Mesh(extrudeGeo, frameMat));

      // Corner Acetate Lug & Dual Silver Rivets
      const lugX = side * (centerOffset + 0.88);
      const lugY = shape === "cat-eye" ? 0.48 : 0.44;
      const lugGeo = new THREE.BoxGeometry(0.24, 0.22, 0.14);
      const lugMesh = new THREE.Mesh(lugGeo, frameMat);
      lugMesh.position.set(lugX, lugY, 0);
      group.add(lugMesh);

      // Subtle metallic front rivets
      [-0.04, 0.04].forEach((rx) => {
        const rivetGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.02, 12);
        rivetGeo.rotateX(Math.PI / 2);
        const rivet = new THREE.Mesh(rivetGeo, accentMat);
        rivet.position.set(lugX + rx, lugY, 0.082);
        group.add(rivet);
      });
    } else {
      // Slim metallic titanium rim via closed CatmullRomCurve3 TubeGeometry
      const curvePts = outerPts.map(
        (p) => new THREE.Vector3(p.x + side * centerOffset, p.y, 0)
      );
      const rimCurve = new THREE.CatmullRomCurve3(curvePts, true);
      const rimGeo = new THREE.TubeGeometry(rimCurve, 72, 0.044, 16, true);
      group.add(new THREE.Mesh(rimGeo, frameMat));

      // Metallic Hinge Block
      const lugX = side * (centerOffset + 0.84);
      const lugY = 0.2;
      const hingeGeo = new THREE.BoxGeometry(0.2, 0.09, 0.11);
      const hingeMesh = new THREE.Mesh(hingeGeo, frameMat);
      hingeMesh.position.set(lugX, lugY, -0.02);
      group.add(hingeMesh);
    }

    // Optical Lens Mesh seated inside rim
    const lensShape = new THREE.Shape(innerPts);
    const lensGeo = new THREE.ShapeGeometry(lensShape, 48);
    const lensMesh = new THREE.Mesh(lensGeo, lensMat);
    lensMesh.position.set(side * centerOffset, 0, 0.01);
    group.add(lensMesh);

    // Metallic Hinge Barrel
    const templeStartX = side * (centerOffset + (isAcetate ? 0.96 : 0.9));
    const templeStartY = isAcetate ? (shape === "cat-eye" ? 0.44 : 0.4) : 0.2;
    const barrelGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.14, 14);
    const barrelMesh = new THREE.Mesh(barrelGeo, accentMat);
    barrelMesh.position.set(templeStartX, templeStartY, -0.09);
    group.add(barrelMesh);

    // Sculpted 3D Temple Arm curving cleanly behind the ear
    const templeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(templeStartX, templeStartY, -0.08),
      new THREE.Vector3(templeStartX + side * 0.04, templeStartY, -1.2),
      new THREE.Vector3(templeStartX + side * 0.02, templeStartY - 0.02, -2.35),
      new THREE.Vector3(templeStartX - side * 0.02, templeStartY - 0.24, -2.9),
      new THREE.Vector3(templeStartX - side * 0.06, templeStartY - 0.62, -3.22),
    ]);

    const templeRadius = isAcetate ? 0.058 : 0.034;
    const templeGeo = new THREE.TubeGeometry(
      templeCurve,
      44,
      templeRadius,
      12,
      false
    );
    // Flatten temple slightly horizontally so it looks like a sculpted side arm, not a wire
    templeGeo.scale(0.65, 1.35, 1);
    const templeMesh = new THREE.Mesh(templeGeo, frameMat);
    // Re-offset X after scaling around origin
    templeMesh.position.x = templeStartX * (1 - 0.65);
    templeMesh.position.y = templeStartY * (1 - 1.35);
    group.add(templeMesh);

    // Visible silver core wire inside crystal acetate temples
    if (isCrystal) {
      const wireGeo = new THREE.TubeGeometry(templeCurve, 32, 0.012, 8, false);
      group.add(new THREE.Mesh(wireGeo, accentMat));
    }

    // Ear-tip comfort sleeve for metal frames
    if (!isAcetate) {
      const tipCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(templeStartX + side * 0.02, templeStartY - 0.02, -2.35),
        new THREE.Vector3(templeStartX - side * 0.02, templeStartY - 0.24, -2.9),
        new THREE.Vector3(templeStartX - side * 0.06, templeStartY - 0.62, -3.22),
      ]);
      const tipGeo = new THREE.TubeGeometry(tipCurve, 20, 0.046, 10, false);
      group.add(new THREE.Mesh(tipGeo, earTipMat));
    }

    // Silicone Nose Pads + Wire Arms (on metal/titanium frames)
    if (!isAcetate) {
      const padArmCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.34, 0.05, -0.02),
        new THREE.Vector3(side * 0.28, -0.08, -0.18),
      ]);
      const padArmGeo = new THREE.TubeGeometry(padArmCurve, 8, 0.014, 8, false);
      group.add(new THREE.Mesh(padArmGeo, accentMat));

      const padGeo = new THREE.SphereGeometry(0.085, 14, 14);
      padGeo.scale(0.45, 1.35, 0.28);
      const padMat = new THREE.MeshPhysicalMaterial({
        color: 0xf0f4f8,
        transparent: true,
        opacity: 0.72,
        roughness: 0.15,
      });
      const padMesh = new THREE.Mesh(padGeo, padMat);
      padMesh.position.set(side * 0.26, -0.1, -0.2);
      padMesh.rotation.y = side * 0.45;
      group.add(padMesh);
    }
  });

  // Sculpted Nose Bridge
  if (isAcetate) {
    const bridgeGeo = new THREE.BoxGeometry(0.46, 0.18, 0.14);
    const bridgeMesh = new THREE.Mesh(bridgeGeo, frameMat);
    bridgeMesh.position.set(0, 0.3, 0);
    group.add(bridgeMesh);
  } else {
    const bridgeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.3, 0.18, 0.01),
      new THREE.Vector3(0, 0.28, 0.07),
      new THREE.Vector3(0.3, 0.18, 0.01),
    ]);
    const bridgeGeo = new THREE.TubeGeometry(bridgeCurve, 24, 0.04, 12, false);
    group.add(new THREE.Mesh(bridgeGeo, frameMat));
  }

  // Signature Aviator Double Top Bar
  if (shape === "aviator") {
    const topBarCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.4, 0.54, 0.01),
      new THREE.Vector3(0, 0.56, 0.03),
      new THREE.Vector3(0.4, 0.54, 0.01),
    ]);
    const topBarGeo = new THREE.TubeGeometry(topBarCurve, 20, 0.036, 12, false);
    group.add(new THREE.Mesh(topBarGeo, frameMat));
  }

  // Center pivot neatly between front rim and temples so 360° orbit feels balanced
  group.position.set(0, 0.05, 1.25);
  return group;
}

export default function RealPhoto3DShowcase({
  frame,
  variant,
  lensType = "bluecromic",
  heightClass = "h-[320px] sm:h-[380px] lg:h-[420px]",
}: RealPhoto3DShowcaseProps) {
  const activeVariant = variant ?? frame.variants[0];
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [autoRotate, setAutoRotate] = useState(true);
  const [outdoorMode, setOutdoorMode] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(4.15);
  const [activePreset, setActivePreset] = useState<"front" | "threeQuarter" | "side">("threeQuarter");

  const rotationRef = useRef({ x: 0.12, y: -0.46 });
  const targetRotationRef = useRef({ x: 0.12, y: -0.46 });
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

  // Initialize Studio Three.js Renderer & PMREM Environment once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const width = container.clientWidth || 560;
    const height = container.clientHeight || 400;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(0, 0.2, zoomRef.current);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    // High-key studio reflection environment
    const envTex = createStudioEnvMap(renderer);
    scene.environment = envTex;

    // Directional key & fill lights
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
    keyLight.position.set(4, 6, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf2f6ff, 0.8);
    fillLight.position.set(-5, 2, 4);
    scene.add(fillLight);

    // Soft studio contact shadow disc beneath the glasses
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = 256;
    shadowCanvas.height = 256;
    const sCtx = shadowCanvas.getContext("2d");
    if (sCtx) {
      const grad = sCtx.createRadialGradient(128, 128, 12, 128, 128, 120);
      grad.addColorStop(0, "rgba(15, 18, 22, 0.16)");
      grad.addColorStop(0.55, "rgba(15, 18, 22, 0.06)");
      grad.addColorStop(1, "rgba(15, 18, 22, 0)");
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(5.2, 3.6),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.set(0, -1.05, 0);
    scene.add(shadowPlane);

    const root = new THREE.Group();
    scene.add(root);
    glassesRootRef.current = root;

    const initialModel = buildSculpted3DGlasses(
      frame,
      activeVariant,
      lensType,
      outdoorMode
    );
    root.add(initialModel);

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
        targetRotationRef.current.y += 0.0065;
      }

      rotationRef.current.x +=
        (targetRotationRef.current.x - rotationRef.current.x) * 0.1;
      rotationRef.current.y +=
        (targetRotationRef.current.y - rotationRef.current.y) * 0.1;

      root.rotation.x = rotationRef.current.x;
      root.rotation.y = rotationRef.current.y;

      // Aspect-aware responsive camera distance so 3D glasses never look tiny on narrow screens
      const responsiveZoom =
        camera.aspect < 1
          ? zoomRef.current * (1 / Math.max(0.65, camera.aspect)) * 0.88
          : zoomRef.current;
      camera.position.z += (responsiveZoom - camera.position.z) * 0.12;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      envTex.dispose();
      shadowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Hot-swap 3D geometry live whenever frame, color variant, lens type, or UV mode changes
  useEffect(() => {
    const root = glassesRootRef.current;
    if (!root) return;
    while (root.children.length > 0) {
      root.remove(root.children[0]);
    }
    root.add(
      buildSculpted3DGlasses(frame, activeVariant, lensType, outdoorMode)
    );
  }, [frame, activeVariant, lensType, outdoorMode]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    setAutoRotate(false);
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
      -0.85,
      Math.min(0.85, targetRotationRef.current.x + dy * 0.008)
    );
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const setCameraPreset = (preset: "front" | "threeQuarter" | "side") => {
    setActivePreset(preset);
    setAutoRotate(false);
    if (preset === "front") {
      targetRotationRef.current = { x: 0.04, y: 0 };
    } else if (preset === "threeQuarter") {
      targetRotationRef.current = { x: 0.12, y: -0.52 };
    } else {
      targetRotationRef.current = { x: 0.06, y: -1.35 };
    }
  };

  const resetView = () => {
    setActivePreset("threeQuarter");
    targetRotationRef.current = { x: 0.12, y: -0.46 };
    setZoomLevel(4.15);
    setAutoRotate(true);
  };

  return (
    <div
      className={`relative w-full overflow-hidden rounded-[16px] bg-canvas select-none ${heightClass}`}
    >
      {/* Top Angle Presets & Info */}
      <div className="absolute top-3.5 right-3.5 left-3.5 z-10 flex flex-wrap items-center justify-between gap-2">
        <span className="pointer-events-none rounded-full bg-paper/90 px-3 py-1 text-[11px] font-medium text-primary-ink">
          3D WebGL 360° • {frame.name} ({activeVariant.name})
        </span>

        <div className="flex items-center gap-1 rounded-full bg-paper/90 p-1">
          {(
            [
              { id: "front", label: "Depan" },
              { id: "threeQuarter", label: "3/4" },
              { id: "side", label: "Samping" },
            ] as const
          ).map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setCameraPreset(p.id)}
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                activePreset === p.id && !autoRotate
                  ? "bg-primary-ink text-paper"
                  : "text-deep-gray hover:text-primary-ink"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Three.js WebGL Mount */}
      <div
        ref={mountRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="h-full w-full cursor-grab active:cursor-grabbing touch-none"
      />

      {/* Bottom Controls */}
      <div className="absolute right-3.5 bottom-3.5 left-3.5 z-10 flex flex-wrap items-center justify-between gap-2">
        {!frame.isSunglasses && (
          <button
            type="button"
            onClick={() => setOutdoorMode((v) => !v)}
            className={`flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
              outdoorMode
                ? "bg-primary-ink text-paper"
                : "bg-paper text-primary-ink hover:bg-cool-wash"
            }`}
          >
            {outdoorMode ? (
              <>
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                Simulasi UV Outdoor
              </>
            ) : (
              <>
                <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                Mode Indoor
              </>
            )}
          </button>
        )}

        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoRotate((r) => !r)}
            title="Putar 360° Otomatis"
            aria-label="Putar 360 derajat otomatis"
            className={`flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
              autoRotate
                ? "bg-primary-ink text-paper"
                : "bg-paper text-primary-ink hover:bg-cool-wash"
            }`}
          >
            <RotateCw className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.max(2.9, z - 0.45))}
            title="Perbesar"
            aria-label="Perbesar"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-paper text-primary-ink hover:bg-cool-wash"
          >
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setZoomLevel((z) => Math.min(6.0, z + 0.45))}
            title="Perkecil"
            aria-label="Perkecil"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-paper text-primary-ink hover:bg-cool-wash"
          >
            <ZoomOut className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={resetView}
            title="Reset Sudut"
            aria-label="Reset Sudut"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-paper text-primary-ink hover:bg-cool-wash"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
