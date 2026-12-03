"use client";

import React, { useMemo, useState } from "react";
import { Camera, ChevronRight, Star } from "lucide-react";
import { formatIDR, type EyewearFrame } from "@/data/frames";
import { frameSvgToDataUrl } from "@/lib/frameSvg";

interface FrameCardProps {
  frame: EyewearFrame;
  onTryOn: (frame: EyewearFrame, mode: "camera" | "studio" | "3d") => void;
  onSelectDetail: (frame: EyewearFrame) => void;
}

const FINISH_BACKGROUNDS: Record<string, string> = {
  round: "bg-starlight/45",
  square: "bg-sky/45",
  "cat-eye": "bg-blush/45",
  aviator: "bg-silver/60",
  geometric: "bg-citrus/35",
  "clip-on": "bg-sky/35",
  browline: "bg-starlight/40",
  oval: "bg-blush/35",
};

export default function FrameCard({
  frame,
  onTryOn,
  onSelectDetail,
}: FrameCardProps) {
  const [variantIdx, setVariantIdx] = useState(0);
  const activeVariant = frame.variants[variantIdx] ?? frame.variants[0];

  const previewUrl = useMemo(
    () =>
      frameSvgToDataUrl({
        shape: frame.shape,
        frameHex: activeVariant.frameHex,
        accentHex: activeVariant.accentHex,
        lensType: "standar",
        materialType: activeVariant.materialType,
      }),
    [frame.shape, activeVariant]
  );

  const stageBg = FINISH_BACKGROUNDS[frame.shape] ?? "bg-canvas";

  return (
    <article className="group flex flex-col justify-between rounded-[28px] bg-paper p-6 transition-colors">
      <div>
        {/* Subtle Apple "Baru"/Badge Row */}
        <div className="mb-3 flex min-h-[20px] items-center justify-between gap-2">
          <span className="text-[12px] font-medium text-ember">
            {frame.badge ?? frame.packageLabel}
          </span>
          <span className="flex items-center gap-1 text-[12px] text-mid-gray">
            <Star className="h-3.5 w-3.5 fill-primary-ink text-primary-ink" />
            {frame.rating.toFixed(1)}
          </span>
        </div>

        {/* Product Visual on Soft Apple Finish Stage */}
        <button
          type="button"
          onClick={() => onSelectDetail(frame)}
          className={`relative flex aspect-[16/10] w-full items-center justify-center rounded-[22px] p-5 transition-transform duration-300 group-hover:scale-[1.01] cursor-pointer ${stageBg}`}
          aria-label={`Lihat detail ${frame.name}`}
        >
          <img
            src={previewUrl}
            alt={frame.name}
            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
          />
        </button>

        {/* Color Swatch Dots (Apple Finish Style) */}
        <div className="mt-4 flex items-center justify-center gap-2">
          {frame.variants.map((v, idx) => (
            <button
              key={v.id}
              type="button"
              title={v.name}
              onClick={() => setVariantIdx(idx)}
              className={`h-3.5 w-3.5 rounded-full transition-all cursor-pointer ${
                idx === variantIdx
                  ? "ring-2 ring-electric-blue ring-offset-2 ring-offset-paper"
                  : "opacity-75 hover:opacity-100"
              }`}
              style={{ backgroundColor: v.frameHex }}
              aria-label={`Warna ${v.name}`}
            />
          ))}
        </div>

        {/* Title & Transparent Price */}
        <button
          type="button"
          onClick={() => onSelectDetail(frame)}
          className="mt-4 block w-full text-center cursor-pointer"
        >
          <h3 className="font-apple-display text-[19px] font-semibold tracking-[-0.015em] text-primary-ink">
            {frame.name}
          </h3>
          <p className="mt-1 text-[14px] text-mid-gray">
            Mulai {formatIDR(frame.price)}
          </p>
        </button>

        {/* Quiet Face Shape Caption */}
        <p className="mt-2 text-center text-[12px] text-mid-gray">
          Cocok: {frame.faceShapes.join(" • ")}
        </p>
      </div>

      {/* Apple Pill Action + Arrow Text Link */}
      <div className="mt-5 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => onTryOn(frame, "camera")}
          className="inline-flex items-center gap-1.5 rounded-full bg-electric-blue px-4 py-2 text-[13px] font-medium text-paper transition-opacity hover:opacity-90 cursor-pointer"
        >
          <Camera className="h-3.5 w-3.5" />
          Coba AR
        </button>
        <button
          type="button"
          onClick={() => onTryOn(frame, "3d")}
          className="inline-flex items-center gap-0.5 text-[14px] text-link-blue hover:underline cursor-pointer"
        >
          Lihat 3D
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
}
