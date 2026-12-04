"use client";

import React, { useState } from "react";
import { RotateCw, ZoomIn, ZoomOut, RefreshCw, Sun, Monitor } from "lucide-react";
import type { EyewearFrame, LensTypeId } from "@/data/frames";
import { LENS_OPTIONS } from "@/data/frames";

interface RealPhoto3DShowcaseProps {
  frame: EyewearFrame;
  lensType?: LensTypeId;
  heightClass?: string;
}

/**
 * Interactive 3D perspective showcase using the EXACT real studio photograph of the frame
 * (so the product shown in 3D inspection is 100% identical to the catalog & Try-On model).
 */
export default function RealPhoto3DShowcase({
  frame,
  lensType = "bluecromic",
  heightClass = "h-[320px] sm:h-[380px] lg:h-[420px]",
}: RealPhoto3DShowcaseProps) {
  const [tilt, setTilt] = useState({ x: 4, y: -8 });
  const [zoom, setZoom] = useState(1);
  const [outdoorMode, setOutdoorMode] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [lastPos, setLastPos] = useState({ x: 0, y: 0 });

  const activeLens =
    LENS_OPTIONS.find((l) => l.id === lensType) ?? LENS_OPTIONS[0];
  const isAdaptive =
    lensType === "photochromic" || lensType === "bluecromic";

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(true);
    setLastPos({ x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = e.clientX - lastPos.x;
    const dy = e.clientY - lastPos.y;
    setLastPos({ x: e.clientX, y: e.clientY });
    setTilt((prev) => ({
      x: Math.max(-24, Math.min(24, prev.x - dy * 0.25)),
      y: Math.max(-36, Math.min(36, prev.y + dx * 0.35)),
    }));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const resetView = () => {
    setTilt({ x: 4, y: -8 });
    setZoom(1);
  };

  return (
    <div
      className={`relative w-full overflow-hidden rounded-[16px] bg-paper select-none ${heightClass}`}
      style={{ perspective: "1000px" }}
    >
      {/* Top Info Pill */}
      <div className="pointer-events-none absolute top-3.5 left-3.5 z-10 flex items-center gap-2">
        <span className="rounded-full bg-canvas px-3 py-1 text-[11px] font-medium text-primary-ink">
          Showcase 3D Foto Asli
        </span>
        <span className="hidden text-[11px] text-mid-gray sm:inline">
          Geser untuk melihat sudut &amp; detail
        </span>
      </div>

      {/* Interactive 3D Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="flex h-full w-full cursor-grab items-center justify-center p-8 active:cursor-grabbing touch-none"
      >
        <div
          className="relative flex items-center justify-center transition-transform duration-100 ease-out"
          style={{
            transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(${zoom})`,
            transformStyle: "preserve-3d",
          }}
        >
          <img
            src={frame.imageUrl}
            alt={`Showcase 3D ${frame.name}`}
            width={560}
            height={360}
            draggable={false}
            className="max-h-[220px] sm:max-h-[260px] w-auto object-contain transition-all duration-300"
            style={{
              filter:
                outdoorMode && isAdaptive
                  ? "contrast(1.06) brightness(0.84)"
                  : "none",
            }}
          />

          {/* Subtle moving light reflection sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[12px] opacity-30 mix-blend-overlay"
            style={{
              background: `linear-gradient(${
                120 + tilt.y * 2
              }deg, transparent 30%, rgba(255,255,255,0.85) 50%, transparent 70%)`,
            }}
          />
        </div>
      </div>

      {/* Bottom Controls */}
      <div className="absolute right-3.5 bottom-3.5 left-3.5 z-10 flex flex-wrap items-center justify-between gap-2">
        {!frame.isSunglasses && (
          <button
            type="button"
            onClick={() => setOutdoorMode((v) => !v)}
            className={`flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
              outdoorMode
                ? "bg-primary-ink text-paper"
                : "bg-canvas text-primary-ink hover:bg-cool-wash"
            }`}
          >
            {outdoorMode ? (
              <>
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                UV Outdoor ({activeLens.shortName})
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
            onClick={() => setTilt((t) => ({ ...t, y: t.y === 0 ? -18 : 0 }))}
            title="Ubah Sudut"
            aria-label="Ubah Sudut"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-canvas text-primary-ink hover:bg-cool-wash"
          >
            <RotateCw className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.5, z + 0.15))}
            title="Perbesar"
            aria-label="Perbesar"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-canvas text-primary-ink hover:bg-cool-wash"
          >
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.85, z - 0.15))}
            title="Perkecil"
            aria-label="Perkecil"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-canvas text-primary-ink hover:bg-cool-wash"
          >
            <ZoomOut className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={resetView}
            title="Reset Sudut"
            aria-label="Reset Sudut"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-canvas text-primary-ink hover:bg-cool-wash"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
