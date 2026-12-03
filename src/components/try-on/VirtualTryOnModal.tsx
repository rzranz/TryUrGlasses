"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  Upload,
  UserCheck,
  Box,
  X,
  Download,
  Sun,
  Monitor,
  MessageCircle,
  SlidersHorizontal,
  Sparkles,
  AlertCircle,
  Loader2,
} from "lucide-react";
import {
  BRANCHES,
  FRAMES,
  LENS_OPTIONS,
  buildWhatsAppUrl,
  formatIDR,
  type EyewearFrame,
  type FaceShape,
  type LensTypeId,
} from "@/data/frames";
import { frameSvgToDataUrl } from "@/lib/frameSvg";
import Glasses3DViewer from "@/components/viewer/Glasses3DViewer";

type TryOnMode = "camera" | "upload" | "studio" | "3d";

interface VirtualTryOnModalProps {
  isOpen: boolean;
  initialFrame: EyewearFrame;
  initialMode?: TryOnMode;
  onClose: () => void;
}

interface FaceMetrics {
  x: number;
  y: number;
  width: number;
  angle: number;
  estimatedPdMm: number;
  detectedFaceShape: FaceShape;
}

const MEDIAPIPE_WASM_URL =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm";
const FACE_LANDMARKER_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

function classifyFaceShape(landmarks: { x: number; y: number }[]): FaceShape {
  const top = landmarks[10];
  const chin = landmarks[152];
  const cheekL = landmarks[234];
  const cheekR = landmarks[454];
  const jawL = landmarks[172];
  const jawR = landmarks[397];
  const foreheadL = landmarks[54];
  const foreheadR = landmarks[284];

  if (
    !top ||
    !chin ||
    !cheekL ||
    !cheekR ||
    !jawL ||
    !jawR ||
    !foreheadL ||
    !foreheadR
  ) {
    return "Oval";
  }

  const faceHeight = Math.hypot(chin.x - top.x, chin.y - top.y);
  const cheekWidth = Math.hypot(cheekR.x - cheekL.x, cheekR.y - cheekL.y);
  const jawWidth = Math.hypot(jawR.x - jawL.x, jawR.y - jawL.y);
  const foreheadWidth = Math.hypot(
    foreheadR.x - foreheadL.x,
    foreheadR.y - foreheadL.y
  );

  const heightToWidth = faceHeight / (cheekWidth || 0.001);
  const jawToCheek = jawWidth / (cheekWidth || 0.001);
  const foreheadToCheek = foreheadWidth / (cheekWidth || 0.001);

  if (heightToWidth < 1.24) {
    return jawToCheek > 0.82 ? "Kotak" : "Bulat";
  }
  if (foreheadToCheek < 0.82 && jawToCheek < 0.78) {
    return "Diamond";
  }
  return "Oval";
}

function drawStudioPortrait(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number
) {
  // Architectural Swiss Studio backdrop
  ctx.fillStyle = "#f2f4f5";
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural grid
  ctx.strokeStyle = "rgba(10, 13, 15, 0.045)";
  ctx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 40) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, h);
    ctx.stroke();
  }
  for (let gy = 0; gy < h; gy += 40) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Soft studio vignette circle
  const cx = w * 0.5;
  const cy = h * 0.46;
  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, w * 0.55);
  grad.addColorStop(0, "rgba(255,255,255,0.95)");
  grad.addColorStop(1, "rgba(229,234,237,0.35)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Shoulders & Minimalist Crewneck
  ctx.fillStyle = "#0a0d0f";
  ctx.beginPath();
  ctx.ellipse(cx, h * 0.99, w * 0.32, h * 0.22, 0, Math.PI, Math.PI * 2);
  ctx.fill();

  // Neck
  ctx.fillStyle = "#e3c0a5";
  ctx.beginPath();
  ctx.roundRect(cx - w * 0.065, cy + h * 0.16, w * 0.13, h * 0.18, 12);
  ctx.fill();

  // Neck shadow
  ctx.fillStyle = "rgba(130, 86, 62, 0.18)";
  ctx.beginPath();
  ctx.ellipse(cx, cy + h * 0.21, w * 0.062, h * 0.032, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ears
  ctx.fillStyle = "#e8c6ac";
  ctx.beginPath();
  ctx.ellipse(cx - w * 0.155, cy + h * 0.02, w * 0.024, h * 0.058, -0.1, 0, Math.PI * 2);
  ctx.ellipse(cx + w * 0.155, cy + h * 0.02, w * 0.024, h * 0.058, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Head silhouette (editorial oval proportion)
  ctx.fillStyle = "#efd0b8";
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.152, h * 0.245, 0, 0, Math.PI * 2);
  ctx.fill();

  // Clean Hair Silhouette
  ctx.fillStyle = "#14181c";
  ctx.beginPath();
  ctx.arc(cx, cy - h * 0.06, w * 0.16, Math.PI * 0.96, Math.PI * 2.04);
  ctx.quadraticCurveTo(cx + w * 0.17, cy - h * 0.22, cx, cy - h * 0.255);
  ctx.quadraticCurveTo(cx - w * 0.17, cy - h * 0.22, cx - w * 0.16, cy - h * 0.06);
  ctx.fill();

  // Subtle side hair fringe
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.145, cy - h * 0.12);
  ctx.quadraticCurveTo(cx - w * 0.04, cy - h * 0.18, cx + w * 0.12, cy - h * 0.13);
  ctx.quadraticCurveTo(cx + w * 0.02, cy - h * 0.22, cx - w * 0.145, cy - h * 0.12);
  ctx.fill();

  // Eyebrows
  ctx.strokeStyle = "#1c2024";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.095, cy - h * 0.055);
  ctx.quadraticCurveTo(cx - w * 0.06, cy - h * 0.07, cx - w * 0.025, cy - h * 0.055);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + w * 0.025, cy - h * 0.055);
  ctx.quadraticCurveTo(cx + w * 0.06, cy - h * 0.07, cx + w * 0.095, cy - h * 0.055);
  ctx.stroke();

  // Eyes (exact horizontal alignment for glasses anchor)
  const eyeY = cy - h * 0.015;
  [-1, 1].forEach((side) => {
    const ex = cx + side * w * 0.06;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.ellipse(ex, eyeY, w * 0.024, h * 0.014, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1c2024";
    ctx.beginPath();
    ctx.arc(ex, eyeY, w * 0.011, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ex + 2, eyeY - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Minimal Nose Line
  ctx.strokeStyle = "rgba(155, 110, 82, 0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx, cy - h * 0.01);
  ctx.lineTo(cx - w * 0.008, cy + h * 0.068);
  ctx.quadraticCurveTo(cx, cy + h * 0.078, cx + w * 0.012, cy + h * 0.068);
  ctx.stroke();

  // Subtle Mouth
  ctx.strokeStyle = "#b37360";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx - w * 0.036, cy + h * 0.13);
  ctx.quadraticCurveTo(cx, cy + h * 0.146, cx + w * 0.036, cy + h * 0.13);
  ctx.stroke();
}

export default function VirtualTryOnModal({
  isOpen,
  initialFrame,
  initialMode = "camera",
  onClose,
}: VirtualTryOnModalProps) {
  const [mode, setMode] = useState<TryOnMode>(initialMode);
  const [activeFrame, setActiveFrame] = useState<EyewearFrame>(initialFrame);
  const [variantIdx, setVariantIdx] = useState(0);
  const [lensType, setLensType] = useState<LensTypeId>("bluecromic");
  const [outdoorMode, setOutdoorMode] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<"mim" | "jatos">("mim");

  // Fine-tune adjustments
  const [scaleAdjust, setScaleAdjust] = useState(1.0);
  const [yOffsetAdjust, setYOffsetAdjust] = useState(0);
  const [showFineTune, setShowFineTune] = useState(false);

  // Camera & MediaPipe state
  const [cameraStatus, setCameraStatus] = useState<
    "idle" | "loading" | "active" | "error"
  >("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [faceMetrics, setFaceMetrics] = useState<FaceMetrics | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [snapshotFlash, setSnapshotFlash] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayImgRef = useRef<HTMLImageElement | null>(null);
  const uploadedImgElRef = useRef<HTMLImageElement | null>(null);
  const smoothedMetricsRef = useRef<{
    x: number;
    y: number;
    width: number;
    angle: number;
  } | null>(null);

  // Keep refs for live adjustments inside rAF loop
  const scaleAdjustRef = useRef(scaleAdjust);
  const yOffsetAdjustRef = useRef(yOffsetAdjust);
  useEffect(() => {
    scaleAdjustRef.current = scaleAdjust;
  }, [scaleAdjust]);
  useEffect(() => {
    yOffsetAdjustRef.current = yOffsetAdjust;
  }, [yOffsetAdjust]);

  // Sync initial frame/mode when modal opens
  useEffect(() => {
    if (isOpen) {
      setActiveFrame(initialFrame);
      setVariantIdx(0);
      setMode(initialMode);
    }
  }, [isOpen, initialFrame, initialMode]);

  const activeVariant =
    activeFrame.variants[variantIdx] ?? activeFrame.variants[0];

  // Preload crisp SVG overlay image whenever frame / variant / lens / UV changes
  const overlayDataUrl = useMemo(
    () =>
      frameSvgToDataUrl({
        shape: activeFrame.shape,
        frameHex: activeVariant.frameHex,
        accentHex: activeVariant.accentHex,
        lensType,
        outdoorMode,
        materialType: activeVariant.materialType,
      }),
    [activeFrame.shape, activeVariant, lensType, outdoorMode]
  );

  const renderStaticCanvas = useCallback(
    (img: HTMLImageElement | null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      if (mode === "studio") {
        drawStudioPortrait(ctx, w, h);
        const anchorX = w * 0.5;
        const anchorY = h * 0.445 + yOffsetAdjustRef.current;
        const glassesWidth = w * 0.425 * scaleAdjustRef.current;
        const glassesHeight = glassesWidth * (200 / 500);

        if (img && img.complete) {
          ctx.drawImage(
            img,
            anchorX - glassesWidth / 2,
            anchorY - glassesHeight * 0.46,
            glassesWidth,
            glassesHeight
          );
        }
      } else if (mode === "upload" && uploadedImgElRef.current) {
        const photo = uploadedImgElRef.current;
        // Cover-fit uploaded image into canvas
        const scale = Math.min(w / photo.width, h / photo.height);
        const drawW = photo.width * scale;
        const drawH = photo.height * scale;
        const ox = (w - drawW) / 2;
        const oy = (h - drawH) / 2;

        ctx.fillStyle = "#0a0d0f";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(photo, ox, oy, drawW, drawH);

        const m = smoothedMetricsRef.current ?? {
          x: w * 0.5,
          y: h * 0.44,
          width: drawW * 0.62,
          angle: 0,
        };

        const gWidth = m.width * scaleAdjustRef.current;
        const gHeight = gWidth * (200 / 500);

        if (img && img.complete) {
          ctx.save();
          ctx.translate(m.x, m.y + yOffsetAdjustRef.current);
          ctx.rotate(m.angle);
          ctx.drawImage(
            img,
            -gWidth / 2,
            -gHeight * 0.46,
            gWidth,
            gHeight
          );
          ctx.restore();
        }
      }
    },
    [mode]
  );

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      overlayImgRef.current = img;
      if (mode === "studio" || mode === "upload") {
        renderStaticCanvas(img);
      }
    };
    img.src = overlayDataUrl;
  }, [overlayDataUrl, mode, renderStaticCanvas]);

  // Re-render studio / upload when sliders move
  useEffect(() => {
    if (mode === "studio" || mode === "upload") {
      renderStaticCanvas(overlayImgRef.current);
    }
  }, [scaleAdjust, yOffsetAdjust, mode, renderStaticCanvas]);

  // Suppress benign MediaPipe WASM C++ INFO logs emitted via console.error
  // so Next.js dev overlay does not treat TFLite XNNPACK INFO messages as runtime errors.
  useEffect(() => {
    if (!isOpen) return;
    const originalError = console.error;
    console.error = (...args: unknown[]) => {
      const first = typeof args[0] === "string" ? args[0] : "";
      if (
        first.includes("INFO: Created TensorFlow Lite") ||
        first.includes("WARNING: All log messages before absl::InitializeLog")
      ) {
        return;
      }
      originalError(...args);
    };
    return () => {
      console.error = originalError;
    };
  }, [isOpen]);

  // Live Camera + Lazy MediaPipe Face Landmarker Effect
  useEffect(() => {
    if (!isOpen || mode !== "camera") return;

    let cancelled = false;
    let stream: MediaStream | null = null;
    let rafId = 0;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let faceLandmarker: any = null;
    let lastVideoTime = -1;

    async function initCameraAndTracking() {
      setCameraStatus("loading");
      setStatusMessage("Meminta izin kamera & memuat AI Face Tracking...");
      smoothedMetricsRef.current = null;
      setFaceMetrics(null);

      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error(
            "Browser tidak mendukung akses kamera. Gunakan Mode Studio atau Upload Selfie."
          );
        }

        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 960 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        const video = videoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();

        setCameraStatus("active");
        setStatusMessage("Memuat model deteksi titik wajah MediaPipe...");

        // Lazy load @mediapipe/tasks-vision only when camera opens
        try {
          const vision = await import("@mediapipe/tasks-vision");
          const filesetResolver = await vision.FilesetResolver.forVisionTasks(
            MEDIAPIPE_WASM_URL
          );
          faceLandmarker = await vision.FaceLandmarker.createFromOptions(
            filesetResolver,
            {
              baseOptions: {
                modelAssetPath: FACE_LANDMARKER_MODEL_URL,
                delegate: "CPU",
              },
              runningMode: "VIDEO",
              numFaces: 1,
            }
          );
          if (!cancelled) {
            setStatusMessage("AR Face Tracking Aktif");
          }
        } catch {
          if (!cancelled) {
            setStatusMessage(
              "Kamera aktif (Mode Panduan Manual — AI model offline)"
            );
          }
        }

        const renderFrame = () => {
          if (cancelled) return;
          const canvas = canvasRef.current;
          const vid = videoRef.current;
          if (!canvas || !vid || vid.readyState < 2) {
            rafId = requestAnimationFrame(renderFrame);
            return;
          }

          const ctx = canvas.getContext("2d");
          if (!ctx) return;

          const cw = canvas.width;
          const ch = canvas.height;

          // Draw mirrored selfie video
          ctx.save();
          ctx.translate(cw, 0);
          ctx.scale(-1, 1);
          const vRatio = vid.videoWidth / (vid.videoHeight || 1);
          const cRatio = cw / ch;
          let drawW = cw;
          let drawH = ch;
          let ox = 0;
          let oy = 0;
          if (vRatio > cRatio) {
            drawH = ch;
            drawW = ch * vRatio;
            ox = (cw - drawW) / 2;
          } else {
            drawW = cw;
            drawH = cw / vRatio;
            oy = (ch - drawH) / 2;
          }
          ctx.drawImage(vid, ox, oy, drawW, drawH);
          ctx.restore();

          // Run MediaPipe detection
          let targetX = cw * 0.5;
          let targetY = ch * 0.45;
          let targetW = cw * 0.56;
          let targetAngle = 0;
          let detected = false;

          if (faceLandmarker && vid.currentTime !== lastVideoTime) {
            lastVideoTime = vid.currentTime;
            try {
              const result = faceLandmarker.detectForVideo(
                vid,
                performance.now()
              );
              const lm = result?.faceLandmarks?.[0];
              if (lm && lm.length > 356) {
                detected = true;
                // Mirror X coordinates because video is mirrored
                const mapX = (nx: number) => cw - (ox + nx * drawW);
                const mapY = (ny: number) => oy + ny * drawH;

                const bridge = lm[168];
                const leftOuter = lm[33];
                const rightOuter = lm[263];
                const leftTemple = lm[127];
                const rightTemple = lm[356];

                const bx = mapX(bridge.x);
                const by = mapY(bridge.y);
                const lx = mapX(leftOuter.x);
                const ly = mapY(leftOuter.y);
                const rx = mapX(rightOuter.x);
                const ry = mapY(rightOuter.y);
                const tlx = mapX(leftTemple.x);
                const tly = mapY(leftTemple.y);
                const trx = mapX(rightTemple.x);
                const tryY = mapY(rightTemple.y);

                const dx = rx - lx;
                const dy = ry - ly;
                const eyeSpan = Math.hypot(dx, dy);
                const templeSpan = Math.hypot(trx - tlx, tryY - tly);

                // SVG rims+endpieces occupy ~80% of the 500px viewBox
                targetX = bx;
                targetY = by * 0.35 + ((ly + ry) / 2) * 0.65;
                targetW = Math.max(templeSpan * 1.32, eyeSpan * 2.28);
                targetAngle = Math.atan2(dy, dx);
                // Normalize angle when mirrored
                if (targetAngle > Math.PI / 2) targetAngle -= Math.PI;
                if (targetAngle < -Math.PI / 2) targetAngle += Math.PI;

                const faceShape = classifyFaceShape(lm);
                const pdEstimate = Math.round(
                  Math.max(56, Math.min(70, 58 + (eyeSpan / cw) * 26))
                );

                setFaceMetrics({
                  x: targetX,
                  y: targetY,
                  width: targetW,
                  angle: targetAngle,
                  estimatedPdMm: pdEstimate,
                  detectedFaceShape: faceShape,
                });
              }
            } catch {
              // skip frame errors
            }
          }

          // Smooth EMA interpolation to eliminate jitter
          if (detected) {
            const prev = smoothedMetricsRef.current;
            if (!prev) {
              smoothedMetricsRef.current = {
                x: targetX,
                y: targetY,
                width: targetW,
                angle: targetAngle,
              };
            } else {
              const alpha = 0.35;
              smoothedMetricsRef.current = {
                x: prev.x + (targetX - prev.x) * alpha,
                y: prev.y + (targetY - prev.y) * alpha,
                width: prev.width + (targetW - prev.width) * alpha,
                angle: prev.angle + (targetAngle - prev.angle) * alpha,
              };
            }
          }

          const activePose = smoothedMetricsRef.current ?? {
            x: cw * 0.5,
            y: ch * 0.45,
            width: cw * 0.56,
            angle: 0,
          };

          const overlayImg = overlayImgRef.current;
          if (overlayImg && overlayImg.complete) {
            const gWidth = activePose.width * scaleAdjustRef.current;
            const gHeight = gWidth * (200 / 500);
            ctx.save();
            ctx.translate(
              activePose.x,
              activePose.y + yOffsetAdjustRef.current
            );
            ctx.rotate(activePose.angle);
            ctx.drawImage(
              overlayImg,
              -gWidth / 2,
              -gHeight * 0.46,
              gWidth,
              gHeight
            );
            ctx.restore();
          }

          rafId = requestAnimationFrame(renderFrame);
        };

        rafId = requestAnimationFrame(renderFrame);
      } catch (err) {
        if (!cancelled) {
          setCameraStatus("error");
          setStatusMessage(
            err instanceof Error
              ? err.message
              : "Akses kamera ditolak. Silakan gunakan Mode Studio atau Upload Foto."
          );
        }
      }
    }

    initCameraAndTracking();

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      if (faceLandmarker && typeof faceLandmarker.close === "function") {
        try {
          faceLandmarker.close();
        } catch {
          // ignore
        }
      }
    };
  }, [isOpen, mode]);

  // Handle Photo Selfie Upload + MediaPipe IMAGE mode detection
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setUploadedImageUrl(url);
    setStatusMessage("Mendeteksi posisi wajah pada foto...");

    const img = new Image();
    img.onload = async () => {
      uploadedImgElRef.current = img;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const w = canvas.width;
      const h = canvas.height;
      const scale = Math.min(w / img.width, h / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const ox = (w - drawW) / 2;
      const oy = (h - drawH) / 2;

      smoothedMetricsRef.current = {
        x: w * 0.5,
        y: h * 0.44,
        width: drawW * 0.46,
        angle: 0,
      };

      try {
        const vision = await import("@mediapipe/tasks-vision");
        const filesetResolver = await vision.FilesetResolver.forVisionTasks(
          MEDIAPIPE_WASM_URL
        );
        const landmarker = await vision.FaceLandmarker.createFromOptions(
          filesetResolver,
          {
            baseOptions: {
              modelAssetPath: FACE_LANDMARKER_MODEL_URL,
              delegate: "CPU",
            },
            runningMode: "IMAGE",
            numFaces: 1,
          }
        );
        const res = landmarker.detect(img);
        const lm = res?.faceLandmarks?.[0];
        if (lm && lm.length > 356) {
          const bx = ox + lm[168].x * drawW;
          const by = oy + lm[168].y * drawH;
          const lx = ox + lm[33].x * drawW;
          const ly = oy + lm[33].y * drawH;
          const rx = ox + lm[263].x * drawW;
          const ry = oy + lm[263].y * drawH;
          const tlx = ox + lm[127].x * drawW;
          const tly = oy + lm[127].y * drawH;
          const trx = ox + lm[356].x * drawW;
          const tryY = oy + lm[356].y * drawH;
          const dx = rx - lx;
          const dy = ry - ly;
          const eyeSpan = Math.hypot(dx, dy);
          const templeSpan = Math.hypot(trx - tlx, tryY - tly);
          const computedW = Math.max(templeSpan * 1.32, eyeSpan * 2.28);
          const computedY = by * 0.35 + ((ly + ry) / 2) * 0.65;

          smoothedMetricsRef.current = {
            x: bx,
            y: computedY,
            width: computedW,
            angle: Math.atan2(dy, dx),
          };
          setFaceMetrics({
            x: bx,
            y: computedY,
            width: computedW,
            angle: Math.atan2(dy, dx),
            estimatedPdMm: 62,
            detectedFaceShape: classifyFaceShape(lm),
          });
          setStatusMessage("Wajah terdeteksi otomatis");
        } else {
          setStatusMessage("Gunakan slider Atur Posisi untuk penyesuaian");
        }
        landmarker.close();
      } catch {
        setStatusMessage("Foto dimuat — sesuaikan posisi dengan slider");
      }

      renderStaticCanvas(overlayImgRef.current);
    };
    img.src = url;
  };

  const handleDownloadSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setSnapshotFlash(true);
    setTimeout(() => setSnapshotFlash(false), 260);
    const link = document.createElement("a");
    link.download = `jh-optik-tryon-${activeFrame.sku.toLowerCase()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  if (!isOpen) return null;

  const activeLens =
    LENS_OPTIONS.find((l) => l.id === lensType) ?? LENS_OPTIONS[0];
  const totalPrice = activeFrame.price + activeLens.extraPrice;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary-ink/60 backdrop-blur-md p-0 sm:p-4 lg:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="JH Optik Virtual Try-On Studio"
    >
      <div className="relative flex h-[100dvh] w-full max-w-[1160px] flex-col overflow-hidden rounded-none bg-paper sm:h-auto sm:max-h-[94vh] sm:rounded-[28px]">
        {/* Top Modal Header */}
        <div className="flex flex-col gap-2.5 border-b border-hairline/70 bg-faded-surface/95 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo-jh-optik.png"
                alt="JH Optik"
                className="h-7 w-7 rounded-lg object-contain"
              />
              <span className="font-apple-display text-[17px] font-semibold tracking-[-0.02em] text-primary-ink">
                JH Optik Studio
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Studio Try-On"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-cool-wash text-primary-ink hover:bg-hairline transition-colors cursor-pointer sm:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Mode Tabs (Apple Segmented Pills) */}
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5 sm:pb-0">
            {(
              [
                { id: "camera", label: "Live Kamera", icon: Camera },
                { id: "upload", label: "Upload Selfie", icon: Upload },
                { id: "studio", label: "Model Demo", icon: UserCheck },
                { id: "3d", label: "3D 360°", icon: Box },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-primary-ink text-paper"
                      : "bg-cool-wash/80 text-deep-gray hover:bg-cool-wash"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Studio Try-On"
            className="hidden h-9 w-9 items-center justify-center rounded-full bg-cool-wash text-primary-ink hover:bg-hairline transition-colors cursor-pointer sm:flex"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Main Content Grid */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
          {/* Left Stage: Camera / Upload / Studio / 3D Viewer */}
          <div className="relative flex flex-col bg-canvas p-4 sm:p-5 lg:col-span-7">
            {mode === "3d" ? (
              <Glasses3DViewer
                frame={activeFrame}
                variant={activeVariant}
                lensType={lensType}
                outdoorMode={outdoorMode}
                heightClass="h-[310px] sm:h-[420px] lg:h-[470px]"
              />
            ) : (
              <div className="relative flex h-[310px] sm:h-[420px] lg:h-[470px] w-full items-center justify-center overflow-hidden rounded-[28px] bg-primary-ink">
                {/* Hidden video element for MediaPipe stream */}
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className="hidden"
                />

                {/* Main Composite Canvas */}
                <canvas
                  ref={canvasRef}
                  width={800}
                  height={600}
                  className={`h-full w-full ${
                    mode === "camera" ? "object-cover" : "object-contain"
                  }`}
                />

                {/* Snapshot flash effect */}
                {snapshotFlash && (
                  <div className="pointer-events-none absolute inset-0 bg-paper/80" />
                )}

                {/* Upload Empty State */}
                {mode === "upload" && !uploadedImageUrl && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-canvas p-6 text-center">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-paper">
                      <Upload className="h-6 w-6 text-primary-ink" />
                    </div>
                    <p className="font-apple-display text-[22px] font-semibold text-primary-ink">
                      Unggah Foto Selfie Anda
                    </p>
                    <p className="mt-2 max-w-sm text-[14px] text-mid-gray">
                      Diproses 100% di browser Anda untuk privasi penuh. Cocok
                      digunakan saat ruangan minim cahaya.
                    </p>
                    <label className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-electric-blue px-6 py-2.5 text-[15px] font-medium text-paper transition-opacity hover:opacity-90">
                      <Upload className="h-4 w-4" />
                      Pilih Foto
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}

                {/* Camera Loading Overlay */}
                {mode === "camera" && cameraStatus === "loading" && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-primary-ink/90 p-6 text-center text-paper">
                    <Loader2 className="mb-3 h-7 w-7 animate-spin text-electric-blue" />
                    <p className="text-[14px] font-medium text-paper">
                      Mengaktifkan Kamera AR
                    </p>
                    <p className="mt-1.5 text-[13px] text-cool-wash/80">
                      {statusMessage}
                    </p>
                  </div>
                )}

                {/* Camera Error Fallback Overlay */}
                {mode === "camera" && cameraStatus === "error" && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-primary-ink p-6 text-center text-paper">
                    <AlertCircle className="mb-3 h-8 w-8 text-electric-blue" />
                    <p className="font-apple-display text-[20px] font-semibold text-paper">
                      Kamera Tidak Tersedia
                    </p>
                    <p className="mt-2 max-w-md text-[14px] text-cool-wash/80">
                      {statusMessage}
                    </p>
                    <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setMode("studio")}
                        className="rounded-full bg-electric-blue px-5 py-2.5 text-[14px] font-medium text-paper cursor-pointer"
                      >
                        Gunakan Model Demo
                      </button>
                      <button
                        type="button"
                        onClick={() => setMode("upload")}
                        className="rounded-full border border-paper/40 px-5 py-2.5 text-[14px] text-paper hover:bg-paper/10 cursor-pointer"
                      >
                        Upload Foto Selfie
                      </button>
                    </div>
                  </div>
                )}

                {/* Top Status Pill & Face Analysis Badge */}
                {(mode === "camera" && cameraStatus === "active") ||
                mode === "studio" ||
                (mode === "upload" && uploadedImageUrl) ? (
                  <div className="pointer-events-none absolute top-3.5 right-3.5 left-3.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-primary-ink/70 px-3 py-1 text-[11px] font-medium text-paper backdrop-blur-md">
                      {mode === "studio"
                        ? "Mode Studio Demo"
                        : statusMessage || "AR Tracking Aktif"}
                    </span>

                    {faceMetrics && mode !== "studio" && (
                      <div className="flex items-center gap-1.5 rounded-full bg-primary-ink/70 px-3 py-1 text-[11px] font-medium text-paper backdrop-blur-md">
                        <Sparkles className="h-3.5 w-3.5 text-electric-blue" />
                        <span>
                          Wajah {faceMetrics.detectedFaceShape} • PD ~
                          {faceMetrics.estimatedPdMm}mm
                        </span>
                      </div>
                    )}
                  </div>
                ) : null}

                {/* Bottom Action Strip on Canvas */}
                <div className="absolute right-3.5 bottom-3.5 left-3.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setOutdoorMode((v) => !v)}
                      className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium backdrop-blur-md cursor-pointer ${
                        outdoorMode
                          ? "bg-electric-blue text-paper"
                          : "bg-primary-ink/70 text-paper hover:bg-primary-ink/85"
                      }`}
                    >
                      {outdoorMode ? (
                        <>
                          <Sun className="h-3.5 w-3.5" />
                          UV Outdoor
                        </>
                      ) : (
                        <>
                          <Monitor className="h-3.5 w-3.5" />
                          Indoor
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowFineTune((v) => !v)}
                      className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium backdrop-blur-md cursor-pointer ${
                        showFineTune
                          ? "bg-electric-blue text-paper"
                          : "bg-primary-ink/70 text-paper hover:bg-primary-ink/85"
                      }`}
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      Atur Posisi
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {mode === "upload" && uploadedImageUrl && (
                      <label className="cursor-pointer rounded-full bg-primary-ink/70 px-3.5 py-1.5 text-[12px] font-medium text-paper backdrop-blur-md hover:bg-primary-ink/85">
                        Ganti Foto
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                    )}

                    <button
                      type="button"
                      onClick={handleDownloadSnapshot}
                      className="flex items-center gap-1.5 rounded-full bg-paper/90 px-3.5 py-1.5 text-[12px] font-medium text-primary-ink backdrop-blur-md hover:bg-paper cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Simpan
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Fine-Tune Sliders Drawer */}
            {showFineTune && mode !== "3d" && (
              <div className="mt-3 grid grid-cols-1 gap-3 rounded-[20px] bg-paper p-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1.5 flex justify-between text-[12px]">
                    <span className="font-medium text-primary-ink">
                      Ukuran Frame
                    </span>
                    <span className="text-mid-gray">
                      {Math.round(scaleAdjust * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.7}
                    max={1.6}
                    step={0.02}
                    value={scaleAdjust}
                    onChange={(e) => setScaleAdjust(parseFloat(e.target.value))}
                    className="apple-range w-full"
                  />
                </div>
                <div>
                  <div className="mb-1.5 flex justify-between text-[12px]">
                    <span className="font-medium text-primary-ink">
                      Posisi Vertikal
                    </span>
                    <span className="text-mid-gray">
                      {yOffsetAdjust > 0 ? `+${yOffsetAdjust}` : yOffsetAdjust}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={-40}
                    max={40}
                    step={1}
                    value={yOffsetAdjust}
                    onChange={(e) =>
                      setYOffsetAdjust(parseInt(e.target.value, 10))
                    }
                    className="apple-range w-full"
                  />
                </div>
              </div>
            )}

            {/* Live Frame Switcher Carousel */}
            <div className="mt-3.5">
              <p className="mb-2 text-[12px] font-medium text-mid-gray">
                Ganti model frame langsung ({FRAMES.length} model)
              </p>
              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                {FRAMES.map((item) => {
                  const selected = item.id === activeFrame.id;
                  const thumbUrl = frameSvgToDataUrl({
                    shape: item.shape,
                    frameHex: item.variants[0].frameHex,
                    accentHex: item.variants[0].accentHex,
                    lensType: "standar",
                  });
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveFrame(item);
                        setVariantIdx(0);
                      }}
                      className={`flex min-w-[112px] flex-col items-center rounded-[18px] p-2.5 text-center transition-colors cursor-pointer ${
                        selected
                          ? "bg-paper ring-2 ring-electric-blue"
                          : "bg-paper/70 hover:bg-paper"
                      }`}
                    >
                      <img
                        src={thumbUrl}
                        alt={item.name}
                        className="h-9 w-22 object-contain"
                      />
                      <span className="mt-1 max-w-[96px] truncate text-[11px] font-medium text-primary-ink">
                        {item.shapeLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Configuration & Conversion Panel */}
          <div className="flex flex-col justify-between bg-paper p-5 sm:p-6 lg:col-span-5">
            <div className="space-y-5">
              {/* Frame Header */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-medium text-ember">
                    {activeFrame.packageLabel}
                  </span>
                  <span className="rounded-full bg-canvas px-3 py-1 text-[11px] font-medium text-mid-gray">
                    {activeFrame.dimensions.lensWidth}-
                    {activeFrame.dimensions.bridge}-
                    {activeFrame.dimensions.temple} mm
                  </span>
                </div>
                <h3 className="font-apple-display mt-1 text-[24px] font-semibold tracking-[-0.015em] text-primary-ink">
                  {activeFrame.name}
                </h3>
                <p className="mt-1 text-[14px] text-mid-gray">
                  {activeFrame.tagline}
                </p>
              </div>

              {/* Face Shape Fit Check */}
              <div className="rounded-[20px] bg-canvas p-3.5">
                <span className="text-[12px] font-medium text-mid-gray">
                  Cocok untuk bentuk wajah
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {activeFrame.faceShapes.map((fs) => {
                    const isMatch = faceMetrics?.detectedFaceShape === fs;
                    return (
                      <span
                        key={fs}
                        className={`rounded-full px-3 py-1 text-[12px] font-medium ${
                          isMatch
                            ? "bg-electric-blue text-paper"
                            : "bg-paper text-primary-ink"
                        }`}
                      >
                        {fs} {isMatch ? "✓ Cocok" : ""}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Color Variant Picker */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-[12px] font-medium text-mid-gray">
                    Warna Frame
                  </span>
                  <span className="text-[13px] font-medium text-primary-ink">
                    {activeVariant.name}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {activeFrame.variants.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setVariantIdx(idx)}
                      className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
                        idx === variantIdx
                          ? "bg-primary-ink text-paper"
                          : "bg-canvas text-primary-ink hover:bg-cool-wash"
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-paper/50"
                        style={{ backgroundColor: v.frameHex }}
                      />
                      <span>{v.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Lens Upgrade Selector */}
              <div>
                <span className="mb-2 block text-[12px] font-medium text-mid-gray">
                  Simulasi & Paket Lensa
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {LENS_OPTIONS.slice(0, 4).map((lens) => {
                    const selected = lens.id === lensType;
                    return (
                      <button
                        key={lens.id}
                        type="button"
                        onClick={() => setLensType(lens.id)}
                        className={`flex flex-col items-start rounded-[18px] p-3 text-left transition-colors cursor-pointer ${
                          selected
                            ? "bg-canvas ring-2 ring-electric-blue"
                            : "bg-canvas/60 hover:bg-canvas"
                        }`}
                      >
                        <span className="text-[13px] font-medium text-primary-ink">
                          {lens.shortName}
                        </span>
                        <span className="text-[11px] text-mid-gray">
                          {lens.extraPrice === 0
                            ? "Termasuk paket"
                            : `+${formatIDR(lens.extraPrice)}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Branch Selector for WhatsApp */}
              <div>
                <span className="mb-2 block text-[12px] font-medium text-mid-gray">
                  Cabang Cek Mata Gratis
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {BRANCHES.map((branch) => (
                    <button
                      key={branch.id}
                      type="button"
                      onClick={() => setSelectedBranch(branch.id)}
                      className={`rounded-full px-3.5 py-2 text-center text-[12px] font-medium transition-colors cursor-pointer ${
                        selectedBranch === branch.id
                          ? "bg-primary-ink text-paper"
                          : "bg-canvas text-primary-ink hover:bg-cool-wash"
                      }`}
                    >
                      {branch.shortName}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Price & Conversion CTA */}
            <div className="mt-6 border-t border-hairline/70 pt-4">
              <div className="mb-3 flex items-baseline justify-between">
                <div>
                  <span className="block text-[12px] text-mid-gray">
                    Estimasi Paket Lengkap
                  </span>
                  <span className="text-[13px] font-medium text-primary-ink">
                    Frame + {activeLens.shortName}
                  </span>
                </div>
                <span className="font-apple-display text-[24px] font-semibold tracking-[-0.02em] text-primary-ink">
                  {formatIDR(totalPrice)}
                </span>
              </div>

              <a
                href={buildWhatsAppUrl({
                  branchId: selectedBranch,
                  frameName: activeFrame.name,
                  sku: activeFrame.sku,
                  variantName: activeVariant.name,
                  lensName: activeLens.name,
                  intent: "tryon",
                })}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-electric-blue px-6 py-3.5 text-[15px] font-medium text-paper transition-opacity hover:opacity-90"
              >
                <MessageCircle className="h-4 w-4" />
                Tanya Stok & Booking via WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
