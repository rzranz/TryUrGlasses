"use client";

import React, { useMemo, useState } from "react";
import { Camera, Box, Star } from "lucide-react";
import { formatIDR, type EyewearFrame } from "@/data/frames";
import { frameSvgToDataUrl } from "@/lib/frameSvg";

interface FrameCardProps {
  frame: EyewearFrame;
  onTryOn: (frame: EyewearFrame, mode: "camera" | "studio" | "3d") => void;
  onSelectDetail: (frame: EyewearFrame) => void;
}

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

  return (
    <article className="group flex flex-col justify-between rounded-[3px] border border-transparent bg-pure-white p-6 transition-colors hover:border-carbon-ink">
      {/* Top Badge & Image Area */}
      <div>
        <div className="mb-3 flex items-center justify-between gap-2 min-h-[24px]">
          <span className="font-label text-[11px] text-graphite-tag">
            {frame.sku} • {frame.packageLabel}
          </span>
          {frame.badge && (
            <span className="font-label rounded-[3px] bg-bone px-2.5 py-1 text-[10px] text-graphite-tag">
              {frame.badge}
            </span>
          )}
        </div>

        {/* Clickable Product Image */}
        <button
          type="button"
          onClick={() => onSelectDetail(frame)}
          className="relative flex aspect-[16/10] w-full items-center justify-center rounded-[3px] bg-bone p-5 transition-colors group-hover:bg-pure-white cursor-pointer"
          aria-label={`Lihat detail ${frame.name}`}
        >
          <img
            src={previewUrl}
            alt={frame.name}
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </button>

        {/* Color Swatches & Rating */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {frame.variants.map((v, idx) => (
              <button
                key={v.id}
                type="button"
                title={v.name}
                onClick={() => setVariantIdx(idx)}
                className={`h-4 w-4 rounded-[3px] border transition-transform cursor-pointer ${
                  idx === variantIdx
                    ? "scale-110 border-signal-teal ring-1 ring-signal-teal"
                    : "border-carbon-ink/25 hover:border-carbon-ink"
                }`}
                style={{ backgroundColor: v.frameHex }}
                aria-label={`Warna ${v.name}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-1 text-[12px] text-carbon-ink">
            <Star className="h-3.5 w-3.5 fill-signal-teal text-signal-teal" />
            <span>{frame.rating.toFixed(1)}</span>
          </div>
        </div>

        {/* Title & Price */}
        <button
          type="button"
          onClick={() => onSelectDetail(frame)}
          className="mt-3 block w-full text-left cursor-pointer"
        >
          <h3 className="text-[16px] font-medium leading-snug text-carbon-ink group-hover:text-onyx">
            {frame.name}
          </h3>
          <p className="mt-0.5 text-[14px] text-slate-veil">
            Mulai {formatIDR(frame.price)}{" "}
            <span className="text-[12px] text-graphite-tag">
              (incl. lensa)
            </span>
          </p>
        </button>

        {/* Face Shape Compatibility Tags */}
        <div className="mt-2.5 flex flex-wrap gap-1">
          {frame.faceShapes.map((fs) => (
            <span
              key={fs}
              className="font-label rounded-[3px] border border-silver-mist px-1.5 py-0.5 text-[10px] text-graphite-tag"
            >
              {fs}
            </span>
          ))}
        </div>
      </div>

      {/* Action Buttons Row */}
      <div className="mt-5 grid grid-cols-5 gap-2">
        <button
          type="button"
          onClick={() => onTryOn(frame, "camera")}
          className="col-span-3 flex items-center justify-center gap-1.5 rounded-[3px] border border-signal-teal bg-transparent px-3 py-2 text-[12px] font-medium text-carbon-ink transition-colors hover:bg-signal-teal cursor-pointer"
        >
          <Camera className="h-3.5 w-3.5" />
          <span>Coba AR</span>
        </button>
        <button
          type="button"
          onClick={() => onTryOn(frame, "3d")}
          className="col-span-2 flex items-center justify-center gap-1 rounded-[3px] border border-carbon-ink bg-pure-white px-2.5 py-2 text-[12px] font-medium text-carbon-ink transition-colors hover:bg-carbon-ink hover:text-pure-white cursor-pointer"
        >
          <Box className="h-3.5 w-3.5" />
          <span>3D</span>
        </button>
      </div>
    </article>
  );
}
