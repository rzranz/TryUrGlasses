"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  Upload,
  Box,
  X,
  Download,
  Sun,
  Monitor,
  MessageCircle,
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
import { loadRealGlassesOverlay } from "@/lib/realGlassesProcessor";
import RealPhoto3DShowcase from "@/components/viewer/RealPhoto3DShowcase";

type TryOnMode = "camera" | "upload" | "3d";

interface VirtualTryOnModalProps {
  isOpen: boolean;
  initialFrame: EyewearFrame;
  initialMode?: TryOnMode;
  onCheckout?: (
    frame: EyewearFrame,
    variantIdx: number,
    lensType: LensTypeId
  ) => void;
  onClose: () => void;
}

interface FacePose {
  x: number;
  y: number;
  pxPerMm: number;
  outerEyeSpanPx: number;
  roll: number;
  yaw: number;
  leftEarX: number;
  leftEarY: number;
  rightEarX: number;
  rightEarY: number;
  faceWidthMm: number;
  detectedFaceShape: FaceShape;
}

const MEDIAPIPE_WASM_URL =
  "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm";
const FACE_LANDMARKER_MODEL_URL =
  "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

// Anatomical reference averages for multi-landmark millimeter calibration
const AVERAGE_OUTER_EYE_MM = 94;
const AVERAGE_TEMPLE_WIDTH_MM = 138;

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

function getFitEvaluation(frameWidthMm: number, faceWidthMm: number): string {
  const diff = frameWidthMm - faceWidthMm;
  if (diff < -6) return "Sedikit sempit";
  if (diff > 10) return "Cenderung lebar";
  return "Proporsional di wajah Anda";
}

export default function VirtualTryOnModal({
  isOpen,
  initialFrame,
  initialMode = "camera",
  onCheckout,
  onClose,
}: VirtualTryOnModalProps) {
  const [mode, setMode] = useState<TryOnMode>(initialMode);
  const [activeFrame, setActiveFrame] = useState<EyewearFrame>(initialFrame);
  const [variantIdx, setVariantIdx] = useState(0);
  const [lensType, setLensType] = useState<LensTypeId>("bluecromic");
  const [outdoorMode, setOutdoorMode] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<string>(BRANCHES[0].id);

  // Camera & MediaPipe state
  const [cameraStatus, setCameraStatus] = useState<
    "idle" | "loading" | "active" | "error"
  >("idle");
  const [statusMessage, setStatusMessage] = useState("");
  const [facePose, setFacePose] = useState<FacePose | null>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [snapshotFlash, setSnapshotFlash] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const uploadedImgElRef = useRef<HTMLImageElement | null>(null);
  const activeFrameRef = useRef<EyewearFrame>(activeFrame);
  const smoothedPoseRef = useRef<{
    x: number;
    y: number;
    pxPerMm: number;
    outerEyeSpanPx: number;
    roll: number;
    yaw: number;
    leftEarX: number;
    leftEarY: number;
    rightEarX: number;
    rightEarY: number;
  } | null>(null);

  useEffect(() => {
    activeFrameRef.current = activeFrame;
  }, [activeFrame]);

  // Close modal on Escape key (keyboard accessibility)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  // Sync initial frame & mode when modal opens
  useEffect(() => {
    if (isOpen) {
      setActiveFrame(initialFrame);
      setVariantIdx(0);
      setMode(initialMode);
    }
  }, [isOpen, initialFrame, initialMode]);

  const activeVariant =
    activeFrame.variants[variantIdx] ?? activeFrame.variants[0];
  const activeLens =
    LENS_OPTIONS.find((l) => l.id === lensType) ?? LENS_OPTIONS[0];

  // Draw realistic 3D perspective side temples + intact photorealistic front frame
  const drawRealGlassesOnFace = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      pose: {
        x: number;
        y: number;
        pxPerMm: number;
        outerEyeSpanPx: number;
        roll: number;
        yaw: number;
        leftEarX: number;
        leftEarY: number;
        rightEarX: number;
        rightEarY: number;
      },
      frame: EyewearFrame
    ) => {
      const overlay = overlayCanvasRef.current;
      if (!overlay) return;

      const calibratedWidth = frame.totalWidthMm * pose.pxPerMm;
      const minClearanceWidth = pose.outerEyeSpanPx * 1.42;
      const gWidth = Math.max(calibratedWidth, minClearanceWidth);
      const aspect = overlay.height / (overlay.width || 1);
      const gHeight = gWidth * aspect;
      const yawScaleX = Math.max(0.86, Math.cos(pose.yaw * 0.65));

      const centerX = pose.x;
      const centerY = pose.y + gHeight * 0.03;
      const halfFrontW = (gWidth * yawScaleX) * 0.47;
      const hingeOffsetY = -gHeight * 0.14;

      // Compute world coordinates of left & right hinges after rotation
      const cosR = Math.cos(pose.roll);
      const sinR = Math.sin(pose.roll);
      const leftHingeX = centerX + (-halfFrontW * cosR - hingeOffsetY * sinR);
      const leftHingeY = centerY + (-halfFrontW * sinR + hingeOffsetY * cosR);
      const rightHingeX = centerX + (halfFrontW * cosR - hingeOffsetY * sinR);
      const rightHingeY = centerY + (halfFrontW * sinR + hingeOffsetY * cosR);

      // Draw perspective side temples connecting hinges back toward top of left & right ears
      const templeColor = frame.variants[0]?.frameHex ?? "#181a1d";
      const templeThickness = Math.max(3.5, gHeight * 0.082);
      const earLiftY = gHeight * 0.07;
      ctx.save();
      ctx.strokeStyle = templeColor;
      ctx.lineWidth = templeThickness;
      ctx.lineCap = "round";
      ctx.globalAlpha = 0.92;

      if (pose.leftEarX < leftHingeX + gWidth * 0.06) {
        const targetLY = pose.leftEarY - earLiftY;
        ctx.beginPath();
        ctx.moveTo(leftHingeX, leftHingeY);
        ctx.quadraticCurveTo(
          (leftHingeX + pose.leftEarX) / 2,
          (leftHingeY + targetLY) / 2 - gHeight * 0.03,
          pose.leftEarX,
          targetLY
        );
        ctx.stroke();
      }

      if (pose.rightEarX > rightHingeX - gWidth * 0.06) {
        const targetRY = pose.rightEarY - earLiftY;
        ctx.beginPath();
        ctx.moveTo(rightHingeX, rightHingeY);
        ctx.quadraticCurveTo(
          (rightHingeX + pose.rightEarX) / 2,
          (rightHingeY + targetRY) / 2 - gHeight * 0.03,
          pose.rightEarX,
          targetRY
        );
        ctx.stroke();
      }
      ctx.restore();

      // Draw intact photorealistic front frame over the nose bridge & eyes
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(pose.roll);
      ctx.scale(yawScaleX, 1);

      ctx.shadowColor = "rgba(18, 20, 24, 0.24)";
      ctx.shadowBlur = Math.max(6, gWidth * 0.03);
      ctx.shadowOffsetX = pose.yaw * 5;
      ctx.shadowOffsetY = Math.max(3, gHeight * 0.05);

      ctx.drawImage(overlay, -gWidth / 2, -gHeight * 0.48, gWidth, gHeight);
      ctx.restore();
    },
    []
  );

  const renderUploadedCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const photo = uploadedImgElRef.current;
    if (!canvas || !photo) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const scale = Math.min(w / photo.width, h / photo.height);
    const drawW = photo.width * scale;
    const drawH = photo.height * scale;
    const ox = (w - drawW) / 2;
    const oy = (h - drawH) / 2;

    ctx.fillStyle = "#1d1d1f";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(photo, ox, oy, drawW, drawH);

    if (smoothedPoseRef.current) {
      drawRealGlassesOnFace(ctx, smoothedPoseRef.current, activeFrameRef.current);
    }
  }, [drawRealGlassesOnFace]);

  // Process real studio photograph into transparent auto-cropped canvas
  useEffect(() => {
    let cancelled = false;
    const tintHex = outdoorMode
      ? activeLens.outdoorTintColor
      : activeLens.tintColor;
    const tintOpacity = outdoorMode
      ? activeLens.outdoorTintOpacity
      : activeLens.tintOpacity;

    loadRealGlassesOverlay(activeFrame.imageUrl, activeFrame.shape, {
      tintHex,
      tintOpacity,
      isSunglasses: activeFrame.isSunglasses,
    })
      .then((processed) => {
        if (cancelled) return;
        overlayCanvasRef.current = processed;
        if (mode === "upload" && uploadedImgElRef.current) {
          renderUploadedCanvas();
        }
      })
      .catch(() => {
        // ignore load failure
      });

    return () => {
      cancelled = true;
    };
  }, [activeFrame.imageUrl, activeLens, outdoorMode, mode, renderUploadedCanvas]);

  // Suppress benign MediaPipe WASM C++ INFO logs emitted via console.error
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
      setStatusMessage("Meminta izin kamera dan memuat face tracking...");
      smoothedPoseRef.current = null;
      setFacePose(null);

      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error(
            "Browser tidak mendukung akses kamera. Gunakan tab Upload Selfie."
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
        setStatusMessage("Mendeteksi struktur wajah...");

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
            setStatusMessage("Kalibrasi milimeter aktif");
          }
        } catch {
          if (!cancelled) {
            setStatusMessage("Model tracking tidak dapat dimuat (cek koneksi)");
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

          // Draw mirrored selfie video filling canvas cleanly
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

          if (faceLandmarker && vid.currentTime !== lastVideoTime) {
            lastVideoTime = vid.currentTime;
            try {
              const result = faceLandmarker.detectForVideo(
                vid,
                performance.now()
              );
              const lm = result?.faceLandmarks?.[0];
              if (lm && lm.length > 362) {
                const mapX = (nx: number) => cw - (ox + nx * drawW);
                const mapY = (ny: number) => oy + ny * drawH;

                // Multi-landmark optical calibration:
                // Fuse outer eye corner span (#33-#263) + temple span (#127-#356)
                // so glasses always align cleanly around the eyes and temples.
                const leftOuterX = mapX(lm[33].x);
                const leftOuterY = mapY(lm[33].y);
                const rightOuterX = mapX(lm[263].x);
                const rightOuterY = mapY(lm[263].y);

                const leftEyeX =
                  lm.length > 473
                    ? mapX(lm[468].x)
                    : (leftOuterX + mapX(lm[133].x)) / 2;
                const leftEyeY =
                  lm.length > 473
                    ? mapY(lm[468].y)
                    : (leftOuterY + mapY(lm[133].y)) / 2;
                const rightEyeX =
                  lm.length > 473
                    ? mapX(lm[473].x)
                    : (mapX(lm[362].x) + rightOuterX) / 2;
                const rightEyeY =
                  lm.length > 473
                    ? mapY(lm[473].y)
                    : (mapY(lm[362].y) + rightOuterY) / 2;

                const outerEyeSpanPx = Math.hypot(
                  rightOuterX - leftOuterX,
                  rightOuterY - leftOuterY
                );

                const templeLX = mapX(lm[127].x);
                const templeLY = mapY(lm[127].y);
                const templeRX = mapX(lm[356].x);
                const templeRY = mapY(lm[356].y);
                const templeSpanPx = Math.hypot(
                  templeRX - templeLX,
                  templeRY - templeLY
                );

                const pxPerMmFromTemples =
                  templeSpanPx / AVERAGE_TEMPLE_WIDTH_MM;
                const pxPerMmFromEyes = outerEyeSpanPx / AVERAGE_OUTER_EYE_MM;
                const pxPerMm =
                  pxPerMmFromTemples * 0.55 + pxPerMmFromEyes * 0.45;

                // Optical center anchor: midpoint between both pupils blended with nose bridge #168
                const bridgeX = mapX(lm[168].x);
                const bridgeY = mapY(lm[168].y);
                const eyeMidX = (leftEyeX + rightEyeX) / 2;
                const eyeMidY = (leftEyeY + rightEyeY) / 2;
                const anchorX = eyeMidX * 0.65 + bridgeX * 0.35;
                const anchorY = eyeMidY * 0.75 + bridgeY * 0.25;

                // Head roll angle
                let roll = Math.atan2(
                  rightEyeY - leftEyeY,
                  rightEyeX - leftEyeX
                );
                if (roll > Math.PI / 2) roll -= Math.PI;
                if (roll < -Math.PI / 2) roll += Math.PI;

                const faceWidthMm = Math.round(templeSpanPx / (pxPerMm || 1));

                const zDiff = (lm[454]?.z ?? 0) - (lm[234]?.z ?? 0);
                const yaw = Math.max(-0.5, Math.min(0.5, zDiff * 2.8));

                // Mirrored ear/temple anchors (left on screen = lm[356] since video is mirrored)
                const leftEarX = Math.min(templeLX, templeRX);
                const leftEarY = templeLX < templeRX ? templeLY : templeRY;
                const rightEarX = Math.max(templeLX, templeRX);
                const rightEarY = templeLX < templeRX ? templeRY : templeLY;

                // Smooth exponential moving average
                const prev = smoothedPoseRef.current;
                if (!prev) {
                  smoothedPoseRef.current = {
                    x: anchorX,
                    y: anchorY,
                    pxPerMm,
                    outerEyeSpanPx,
                    roll,
                    yaw,
                    leftEarX,
                    leftEarY,
                    rightEarX,
                    rightEarY,
                  };
                } else {
                  const alpha = 0.32;
                  smoothedPoseRef.current = {
                    x: prev.x + (anchorX - prev.x) * alpha,
                    y: prev.y + (anchorY - prev.y) * alpha,
                    pxPerMm: prev.pxPerMm + (pxPerMm - prev.pxPerMm) * alpha,
                    outerEyeSpanPx:
                      prev.outerEyeSpanPx +
                      (outerEyeSpanPx - prev.outerEyeSpanPx) * alpha,
                    roll: prev.roll + (roll - prev.roll) * alpha,
                    yaw: prev.yaw + (yaw - prev.yaw) * alpha,
                    leftEarX: prev.leftEarX + (leftEarX - prev.leftEarX) * alpha,
                    leftEarY: prev.leftEarY + (leftEarY - prev.leftEarY) * alpha,
                    rightEarX:
                      prev.rightEarX + (rightEarX - prev.rightEarX) * alpha,
                    rightEarY:
                      prev.rightEarY + (rightEarY - prev.rightEarY) * alpha,
                  };
                }

                setFacePose({
                  ...smoothedPoseRef.current,
                  faceWidthMm,
                  detectedFaceShape: classifyFaceShape(lm),
                });
              }
            } catch {
              // ignore single-frame error
            }
          }

          if (smoothedPoseRef.current) {
            drawRealGlassesOnFace(
              ctx,
              smoothedPoseRef.current,
              activeFrameRef.current
            );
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
              : "Akses kamera ditolak. Silakan gunakan tab Upload Selfie."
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
  }, [isOpen, mode, drawRealGlassesOnFace]);

  // Handle Photo Selfie Upload + Fixed Millimeter Calibration in IMAGE mode
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setUploadedImageUrl(url);
    setStatusMessage("Mendeteksi struktur wajah dan kalibrasi ukuran...");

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

      smoothedPoseRef.current = null;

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
        if (lm && lm.length > 362) {
          const leftOuterX = ox + lm[33].x * drawW;
          const leftOuterY = oy + lm[33].y * drawH;
          const rightOuterX = ox + lm[263].x * drawW;
          const rightOuterY = oy + lm[263].y * drawH;
          const outerEyeSpanPx = Math.hypot(
            rightOuterX - leftOuterX,
            rightOuterY - leftOuterY
          );

          const lx = (leftOuterX + (ox + lm[133].x * drawW)) / 2;
          const ly = (leftOuterY + (oy + lm[133].y * drawH)) / 2;
          const rx = (ox + lm[362].x * drawW + rightOuterX) / 2;
          const ry = (oy + lm[362].y * drawH + rightOuterY) / 2;

          const templeSpanPx = Math.hypot(
            (lm[356].x - lm[127].x) * drawW,
            (lm[356].y - lm[127].y) * drawH
          );

          const pxPerMm =
            (templeSpanPx / AVERAGE_TEMPLE_WIDTH_MM) * 0.55 +
            (outerEyeSpanPx / AVERAGE_OUTER_EYE_MM) * 0.45;

          const bx = ox + lm[168].x * drawW;
          const by = oy + lm[168].y * drawH;
          const anchorX = ((lx + rx) / 2) * 0.65 + bx * 0.35;
          const anchorY = ((ly + ry) / 2) * 0.75 + by * 0.25;
          const roll = Math.atan2(ry - ly, rx - lx);
          const faceWidthMm = Math.round(templeSpanPx / (pxPerMm || 1));

          const leftEarX = ox + lm[127].x * drawW;
          const leftEarY = oy + lm[127].y * drawH;
          const rightEarX = ox + lm[356].x * drawW;
          const rightEarY = oy + lm[356].y * drawH;

          smoothedPoseRef.current = {
            x: anchorX,
            y: anchorY,
            pxPerMm,
            outerEyeSpanPx,
            roll,
            yaw: 0,
            leftEarX: Math.min(leftEarX, rightEarX),
            leftEarY: leftEarX < rightEarX ? leftEarY : rightEarY,
            rightEarX: Math.max(leftEarX, rightEarX),
            rightEarY: leftEarX < rightEarX ? rightEarY : leftEarY,
          };
          setFacePose({
            ...smoothedPoseRef.current,
            faceWidthMm,
            detectedFaceShape: classifyFaceShape(lm),
          });
          setStatusMessage("Ukuran frame terkalibrasi otomatis");
        } else {
          setStatusMessage("Wajah tidak terdeteksi. Gunakan foto tampak depan.");
        }
        landmarker.close();
      } catch {
        setStatusMessage("Gagal mendeteksi wajah pada foto.");
      }

      renderUploadedCanvas();
    };
    img.src = url;
  };

  const handleDownloadSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setSnapshotFlash(true);
    setTimeout(() => setSnapshotFlash(false), 260);
    const link = document.createElement("a");
    link.download = `rann-optik-tryon-${activeFrame.sku.toLowerCase()}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  if (!isOpen) return null;

  const totalPrice = activeFrame.price + activeLens.extraPrice;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary-ink/65 p-0 sm:p-4 lg:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Rann Optik Virtual Try-On"
    >
      <div className="relative flex h-[100dvh] w-full max-w-[1120px] flex-col overflow-hidden bg-paper sm:h-auto sm:max-h-[94vh] sm:rounded-[20px]">
        {/* Header */}
        <div className="flex flex-col gap-2.5 border-b border-hairline bg-paper px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo-rann-optik.png"
                alt="Rann Optik"
                width={30}
                height={30}
                className="h-7.5 w-7.5 object-contain mix-blend-multiply"
              />
              <span className="font-apple-display text-[16px] font-semibold text-primary-ink">
                Virtual Try-On Rann Optik
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Virtual Try-On"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-canvas text-primary-ink hover:bg-cool-wash cursor-pointer sm:hidden"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto">
            {(
              [
                { id: "camera", label: "Live Kamera", icon: Camera },
                { id: "upload", label: "Upload Selfie", icon: Upload },
                { id: "3d", label: "Inspeksi 3D", icon: Box },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-primary-ink text-paper"
                      : "bg-canvas text-deep-gray hover:bg-cool-wash"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Virtual Try-On"
            className="hidden h-10 w-10 items-center justify-center rounded-full bg-canvas text-primary-ink hover:bg-cool-wash cursor-pointer sm:flex"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Main Content */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
          {/* Left Viewport */}
          <div className="flex flex-col bg-canvas p-4 sm:p-5 lg:col-span-7">
            {mode === "3d" ? (
              <RealPhoto3DShowcase
                frame={activeFrame}
                variant={activeVariant}
                lensType={lensType}
                heightClass="h-[320px] sm:h-[430px] lg:h-[480px]"
              />
            ) : (
              <div className="relative flex h-[320px] sm:h-[430px] lg:h-[480px] w-full items-center justify-center overflow-hidden rounded-[16px] bg-primary-ink">
                <video ref={videoRef} playsInline muted className="hidden" />

                <canvas
                  ref={canvasRef}
                  width={800}
                  height={600}
                  className={`h-full w-full ${
                    mode === "camera" ? "object-cover" : "object-contain"
                  }`}
                />

                {snapshotFlash && (
                  <div className="pointer-events-none absolute inset-0 bg-paper/80" />
                )}

                {/* Upload Empty State */}
                {mode === "upload" && !uploadedImageUrl && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-canvas p-6 text-center">
                    <p className="font-apple-display text-[20px] font-semibold text-primary-ink">
                      Unggah foto tampak depan
                    </p>
                    <p className="mt-2 max-w-sm text-[14px] text-mid-gray">
                      Ukuran frame ({activeFrame.totalWidthMm} mm) akan
                      dikalibrasi otomatis mengikuti proporsi wajah pada foto
                      Anda. Foto diproses langsung di browser.
                    </p>
                    <label className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-primary-ink px-6 py-2.5 text-[14px] font-medium text-paper hover:opacity-90">
                      <Upload className="h-4 w-4" aria-hidden="true" />
                      Pilih Foto Selfie
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}

                {/* Camera Loading State */}
                {mode === "camera" && cameraStatus === "loading" && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-primary-ink/90 p-6 text-center text-paper">
                    <Loader2
                      className="mb-3 h-7 w-7 animate-spin text-paper"
                      aria-hidden="true"
                    />
                    <p className="text-[14px] font-medium">
                      Menyiapkan Kamera Try-On
                    </p>
                    <p className="mt-1 text-[13px] text-cool-wash/80">
                      {statusMessage}
                    </p>
                  </div>
                )}

                {/* Camera Error State */}
                {mode === "camera" && cameraStatus === "error" && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-primary-ink p-6 text-center text-paper">
                    <AlertCircle
                      className="mb-3 h-8 w-8 text-paper"
                      aria-hidden="true"
                    />
                    <p className="font-apple-display text-[19px] font-semibold">
                      Akses kamera tidak tersedia
                    </p>
                    <p className="mt-2 max-w-md text-[14px] text-cool-wash/80">
                      {statusMessage}
                    </p>
                    <button
                      type="button"
                      onClick={() => setMode("upload")}
                      className="mt-5 min-h-[44px] rounded-full bg-paper px-6 py-2.5 text-[14px] font-medium text-primary-ink cursor-pointer"
                    >
                      Upload Foto Selfie
                    </button>
                  </div>
                )}

                {/* Top Calibration Readout (Fixed mm Fit Indicator) */}
                {((mode === "camera" && cameraStatus === "active") ||
                  (mode === "upload" && uploadedImageUrl)) && (
                  <div className="pointer-events-none absolute top-3.5 right-3.5 left-3.5 flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-primary-ink/75 px-3 py-1 text-[12px] font-medium text-paper">
                      {facePose
                        ? `Lebar frame ${activeFrame.totalWidthMm} mm (${getFitEvaluation(
                            activeFrame.totalWidthMm,
                            facePose.faceWidthMm
                          )})`
                        : statusMessage || "Arahkan wajah ke kamera"}
                    </span>
                    {facePose && (
                      <span className="rounded-full bg-primary-ink/75 px-3 py-1 text-[12px] text-paper">
                        Wajah {facePose.detectedFaceShape}
                      </span>
                    )}
                  </div>
                )}

                {/* Bottom Controls (No manual resize sliders — size is fixed to real mm!) */}
                <div className="absolute right-3.5 bottom-3.5 left-3.5 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setOutdoorMode((v) => !v)}
                    className={`flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-1.5 text-[12px] font-medium cursor-pointer ${
                      outdoorMode
                        ? "bg-paper text-primary-ink"
                        : "bg-primary-ink/75 text-paper hover:bg-primary-ink"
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

                  <div className="flex items-center gap-2">
                    {mode === "upload" && uploadedImageUrl && (
                      <label className="flex min-h-[40px] cursor-pointer items-center rounded-full bg-primary-ink/75 px-4 py-1.5 text-[12px] font-medium text-paper hover:bg-primary-ink">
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
                      className="flex min-h-[40px] items-center gap-1.5 rounded-full bg-paper px-4 py-1.5 text-[12px] font-medium text-primary-ink hover:bg-cool-wash cursor-pointer"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Simpan Foto
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Real Photo Frame Switcher Bar */}
            <div className="mt-4">
              <p className="mb-2 text-[12px] font-medium text-mid-gray">
                Bandingkan {FRAMES.length} model frame asli (ukuran otomatis
                sesuai spesifikasi mm)
              </p>
              <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
                {FRAMES.map((item) => {
                  const selected = item.id === activeFrame.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveFrame(item);
                        setVariantIdx(0);
                      }}
                      className={`flex min-w-[116px] shrink-0 flex-col items-center rounded-[14px] bg-paper p-2.5 text-center transition-colors cursor-pointer ${
                        selected
                          ? "ring-2 ring-primary-ink"
                          : "hover:bg-paper/80"
                      }`}
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        width={100}
                        height={44}
                        className="h-10 w-full object-contain"
                      />
                      <span className="mt-1 text-[12px] font-medium text-primary-ink">
                        {item.name}
                      </span>
                      <span className="text-[11px] text-mid-gray">
                        {item.totalWidthMm} mm
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Configuration Panel */}
          <div className="flex flex-col justify-between bg-paper p-5 sm:p-6 lg:col-span-5">
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-medium text-mid-gray">
                    {activeFrame.sku} • {activeFrame.packageLabel}
                  </span>
                  <span className="rounded-full bg-canvas px-3 py-1 text-[11px] font-medium text-primary-ink">
                    {activeFrame.totalWidthMm} mm ({activeFrame.fitLabel})
                  </span>
                </div>
                <h3 className="font-apple-display mt-1 text-[24px] font-semibold text-primary-ink">
                  {activeFrame.name}
                </h3>
                <p className="mt-1 text-[14px] text-mid-gray">
                  Dimensi {activeFrame.dimensions.lensWidth}-
                  {activeFrame.dimensions.bridge}-
                  {activeFrame.dimensions.temple} mm •{" "}
                  {activeFrame.dimensions.weightGrams} gram
                </p>
              </div>

              <div className="rounded-[14px] bg-canvas p-3.5 text-[13px] text-mid-gray">
                Ukuran frame pada preview dikunci sesuai dimensi fisik{" "}
                <strong className="font-medium text-primary-ink">
                  {activeFrame.totalWidthMm} mm
                </strong>{" "}
                agar Anda melihat proporsi asli saat dipakai di wajah.
              </div>

              {/* Face Shape Compatibility */}
              <div>
                <span className="text-[12px] font-medium text-mid-gray">
                  Rekomendasi bentuk wajah
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {activeFrame.faceShapes.map((fs) => {
                    const isMatch = facePose?.detectedFaceShape === fs;
                    return (
                      <span
                        key={fs}
                        className={`rounded-full px-3 py-1 text-[12px] font-medium ${
                          isMatch
                            ? "bg-primary-ink text-paper"
                            : "bg-canvas text-primary-ink"
                        }`}
                      >
                        {fs} {isMatch ? "(Cocok)" : ""}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Lens Upgrade */}
              <div>
                <span className="mb-2 block text-[12px] font-medium text-mid-gray">
                  Opsi Lensa
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {LENS_OPTIONS.slice(0, 4).map((lens) => {
                    const selected = lens.id === lensType;
                    return (
                      <button
                        key={lens.id}
                        type="button"
                        onClick={() => setLensType(lens.id)}
                        className={`flex flex-col items-start rounded-[14px] p-3 text-left transition-colors cursor-pointer ${
                          selected
                            ? "bg-canvas ring-2 ring-primary-ink"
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

              {/* Branch Selection */}
              <div>
                <span className="mb-2 block text-[12px] font-medium text-mid-gray">
                  Cabang cek mata gratis
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {BRANCHES.slice(0, 4).map((branch) => (
                    <button
                      key={branch.id}
                      type="button"
                      onClick={() => setSelectedBranch(branch.id)}
                      className={`min-h-[38px] rounded-full px-3 py-1.5 text-center text-[12px] font-medium transition-colors cursor-pointer ${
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

            {/* Bottom CTA */}
            <div className="mt-6 border-t border-hairline pt-4">
              <div className="mb-3 flex items-baseline justify-between">
                <div>
                  <span className="block text-[12px] text-mid-gray">
                    Estimasi Paket Lengkap
                  </span>
                  <span className="text-[13px] font-medium text-primary-ink">
                    {activeFrame.name} + Lensa {activeLens.shortName}
                  </span>
                </div>
                <span className="font-apple-display text-[22px] font-semibold text-primary-ink">
                  {formatIDR(totalPrice)}
                </span>
              </div>

              <div className="space-y-2">
                {onCheckout && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onCheckout(activeFrame, variantIdx, lensType);
                    }}
                    className="flex min-h-[46px] w-full items-center justify-center rounded-full bg-primary-ink px-6 py-3 text-[14px] font-medium text-paper transition-opacity hover:opacity-90"
                  >
                    Checkout (Pick-Up Gerai / Kurir)
                  </button>
                )}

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
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-hairline bg-paper px-6 py-2.5 text-[14px] font-medium text-primary-ink transition-colors hover:border-primary-ink"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Tanya Stok via WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
