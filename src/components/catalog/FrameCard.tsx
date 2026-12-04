"use client";

import React from "react";
import { Camera } from "lucide-react";
import { formatIDR, type EyewearFrame } from "@/data/frames";

interface FrameCardProps {
  frame: EyewearFrame;
  onTryOn: (frame: EyewearFrame, mode: "camera" | "3d") => void;
  onSelectDetail: (frame: EyewearFrame) => void;
}

export default function FrameCard({
  frame,
  onTryOn,
  onSelectDetail,
}: FrameCardProps) {
  return (
    <article className="group flex flex-col justify-between bg-paper">
      <div>
        {/* Real Studio Eyewear Packshot */}
        <button
          type="button"
          onClick={() => onSelectDetail(frame)}
          className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-[12px] bg-paper border border-hairline/70 p-6 transition-colors group-hover:border-primary-ink"
          aria-label={`Lihat detail dan 3D ${frame.name}`}
        >
          <img
            src={frame.imageUrl}
            alt={`Kacamata ${frame.name} tampak depan`}
            width={480}
            height={360}
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
          />
          <span className="absolute top-3 left-3 rounded-[6px] bg-canvas px-2.5 py-1 text-[11px] font-medium text-deep-gray">
            {frame.totalWidthMm} mm • {frame.fitLabel}
          </span>
        </button>

        {/* Title, Millimeter Specs & Price */}
        <div className="mt-4 flex items-start justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={() => onSelectDetail(frame)}
              className="text-left"
            >
              <h3 className="font-apple-display text-[18px] font-semibold tracking-[-0.01em] text-primary-ink group-hover:underline">
                {frame.name}
              </h3>
            </button>
            <p className="mt-0.5 text-[13px] text-mid-gray">
              {frame.packageLabel} • {frame.dimensions.lensWidth}-
              {frame.dimensions.bridge}-{frame.dimensions.temple}
            </p>
          </div>
          <p className="text-right text-[15px] font-medium text-primary-ink">
            {formatIDR(frame.price)}
          </p>
        </div>

        {/* Finish Swatches & Face Shape */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5" aria-label="Pilihan warna">
            {frame.variants.map((v) => (
              <span
                key={v.id}
                title={v.name}
                className="h-3.5 w-3.5 rounded-full border border-hairline"
                style={{ backgroundColor: v.frameHex }}
              />
            ))}
          </div>
          <span className="text-[12px] text-mid-gray">
            Wajah: {frame.faceShapes.join(", ")}
          </span>
        </div>
      </div>

      {/* Clear, Functional Actions */}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onTryOn(frame, "camera")}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-primary-ink px-4 py-2 text-[13px] font-medium text-paper transition-opacity hover:opacity-90"
        >
          <Camera className="h-3.5 w-3.5" aria-hidden="true" />
          Coba Virtual
        </button>
        <button
          type="button"
          onClick={() => onSelectDetail(frame)}
          className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-hairline bg-paper px-4 py-2 text-[13px] font-medium text-primary-ink transition-colors hover:border-primary-ink"
        >
          Detail &amp; 3D
        </button>
      </div>
    </article>
  );
}
