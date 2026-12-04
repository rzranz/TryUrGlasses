"use client";

import React from "react";
import Link from "next/link";
import { Camera, Check, Plus } from "lucide-react";
import { formatIDR, type EyewearFrame } from "@/data/frames";

interface FrameCardProps {
  frame: EyewearFrame;
  isCompared?: boolean;
  onToggleCompare?: (frame: EyewearFrame) => void;
  onTryOn: (frame: EyewearFrame, mode: "camera" | "3d") => void;
}

export default function FrameCard({
  frame,
  isCompared = false,
  onToggleCompare,
  onTryOn,
}: FrameCardProps) {
  const colorCountLabel = `${frame.variants.length} warna`;

  return (
    <article className="group flex flex-col justify-between bg-paper">
      <div>
        {/* Direct Link to Dedicated Product Page (/produk/[id]) */}
        <div className="relative">
          <Link
            href={`/produk/${frame.id}`}
            className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-[10px] border border-hairline/70 bg-paper p-5 transition-colors group-hover:border-primary-ink"
            aria-label={`Buka halaman detail ${frame.name}`}
          >
            <img
              src={frame.imageUrl}
              alt={`Kacamata ${frame.name} tampak depan`}
              width={480}
              height={360}
              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <span className="absolute top-2.5 left-2.5 rounded-[4px] bg-canvas px-2 py-0.5 text-[11px] font-medium text-deep-gray">
              {frame.fitLabel} ({frame.totalWidthMm} mm)
            </span>
          </Link>

          {onToggleCompare && (
            <button
              type="button"
              onClick={() => onToggleCompare(frame)}
              aria-pressed={isCompared}
              className={`absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                isCompared
                  ? "bg-primary-ink text-paper"
                  : "bg-paper/90 text-deep-gray border border-hairline hover:border-primary-ink"
              }`}
            >
              {isCompared ? (
                <>
                  <Check className="h-3 w-3" aria-hidden="true" />
                  Dipilih
                </>
              ) : (
                <>
                  <Plus className="h-3 w-3" aria-hidden="true" />
                  Bandingkan
                </>
              )}
            </button>
          )}
        </div>

        {/* Minimal SATURDAYS Product Meta */}
        <div className="mt-3.5 flex items-start justify-between gap-2">
          <div>
            <Link href={`/produk/${frame.id}`} className="block">
              <h3 className="font-apple-display text-[16px] font-semibold tracking-[-0.01em] text-primary-ink group-hover:underline">
                {frame.name}
              </h3>
            </Link>
            <p className="mt-0.5 text-[12px] text-mid-gray">
              Tersedia {frame.fitLabel} • {colorCountLabel}
            </p>
          </div>
          <p className="text-right text-[14px] font-medium text-primary-ink">
            {formatIDR(frame.price)}
          </p>
        </div>

        {/* Finish Dots & Face Shape */}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5" aria-label="Pilihan warna">
            {frame.variants.map((v) => (
              <span
                key={v.id}
                title={v.name}
                className="h-3 w-3 rounded-full border border-hairline"
                style={{ backgroundColor: v.frameHex }}
              />
            ))}
          </div>
          <span className="text-[11px] text-mid-gray">
            {frame.faceShapes.slice(0, 2).join(", ")}
          </span>
        </div>
      </div>

      {/* Consistent Virtual Try-On + Direct PDP Link on 100% of cards */}
      <div className="mt-3.5 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onTryOn(frame, "camera")}
          className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-primary-ink px-3 py-2 text-[12px] font-medium text-paper transition-opacity hover:opacity-90"
        >
          <Camera className="h-3.5 w-3.5" aria-hidden="true" />
          Try Virtually
        </button>
        <Link
          href={`/produk/${frame.id}`}
          className="inline-flex min-h-[40px] items-center justify-center rounded-full border border-hairline bg-paper px-3 py-2 text-[12px] font-medium text-primary-ink transition-colors hover:border-primary-ink"
        >
          Lihat Produk
        </Link>
      </div>
    </article>
  );
}
