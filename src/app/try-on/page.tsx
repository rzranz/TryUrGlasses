"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Camera, Eye, ShieldCheck, MessageCircle } from "lucide-react";
import { BRANCHES, FRAMES, buildWhatsAppUrl, type EyewearFrame } from "@/data/frames";
import SiteHeader from "@/components/layout/SiteHeader";
import VirtualTryOnModal from "@/components/try-on/VirtualTryOnModal";

export default function TryOnPage() {
  const [tryOnFrame, setTryOnFrame] = useState<EyewearFrame | null>(null);

  return (
    <div className="min-h-screen bg-paper text-primary-ink">
      <SiteHeader onOpenTryOn={(f) => setTryOnFrame(f ?? FRAMES[0])} />

      <main>
        {/* 1. 50/50 Split Hero ("SEE IT YOUR WAY" — SATURDAYS Try-On Page) */}
        <section className="grid w-full grid-cols-1 border-b border-hairline lg:grid-cols-2">
          <div className="flex flex-col justify-center px-6 py-16 sm:px-14 lg:px-20">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-mid-gray uppercase">
              JH Optik Try-On Experience
            </p>
            <h1 className="font-apple-display mt-3 text-[34px] font-bold leading-[1.08] tracking-[0.02em] text-primary-ink uppercase sm:text-[48px]">
              See It Your Way
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-[1.65] text-deep-gray">
              Coba seluruh 7 model kacamata asli JH Optik langsung dari layar
              Anda dengan kalibrasi ukuran milimeter tetap, atau jadwalkan
              pemeriksaan mata gratis bersama optisien kami di MIM Bandung &amp;
              JATOS.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setTryOnFrame(FRAMES[0])}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-primary-ink px-7 py-3 text-[13px] font-semibold tracking-[0.06em] text-paper uppercase hover:opacity-90"
              >
                <Camera className="h-4 w-4" aria-hidden="true" />
                Mulai Virtual Try-On AR
              </button>
              <Link
                href="/katalog"
                className="inline-flex min-h-[48px] items-center rounded-full border border-primary-ink px-6 py-3 text-[13px] font-semibold tracking-[0.06em] text-primary-ink uppercase hover:bg-canvas"
              >
                Pilih Frame Dulu
              </Link>
            </div>
          </div>

          <div className="relative min-h-[360px] w-full bg-canvas lg:min-h-[520px]">
            <img
              src="/images/boutique-editorial.jpg"
              alt="Ruang pemeriksaan mata dan fitting kacamata JH Optik"
              width={960}
              height={720}
              fetchPriority="high"
              className="h-full w-full object-cover"
            />
          </div>
        </section>

        {/* 2. THE TOTAL PACKAGE */}
        <section className="mx-auto max-w-[1160px] px-6 py-16 text-center sm:py-20">
          <h2 className="font-apple-display text-[24px] font-bold tracking-[0.06em] text-primary-ink uppercase sm:text-[30px]">
            The Total Package
          </h2>

          <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3">
            <div className="flex flex-col items-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-canvas">
                <Camera className="h-6 w-6 text-primary-ink" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-[16px] font-semibold text-primary-ink">
                Koleksi Frame Kalibrasi Asli
              </h3>
              <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-mid-gray">
                Setiap ukuran milimeter (132 mm – 144 mm) dikalibrasi otomatis
                agar proporsi frame di layar sesuai dengan ukuran fisiknya.
              </p>
            </div>

            <div className="flex flex-col items-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-canvas">
                <Eye className="h-6 w-6 text-primary-ink" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-[16px] font-semibold text-primary-ink">
                Pemeriksaan Mata Gratis
              </h3>
              <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-mid-gray">
                Cek refraksi komputerisasi dan konsultasi ukuran minus/silinder
                gratis oleh Refraksionis Optisien JH Optik.
              </p>
            </div>

            <div className="flex flex-col items-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-canvas">
                <ShieldCheck
                  className="h-6 w-6 text-primary-ink"
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-4 text-[16px] font-semibold text-primary-ink">
                Garansi Penyetelan Seumur Hidup
              </h3>
              <p className="mt-2 max-w-xs text-[13px] leading-relaxed text-mid-gray">
                Gratis penyetelan frame miring, ganti nosepad standar, dan cuci
                ultrasonic di cabang MIM Bandung &amp; JATOS.
              </p>
            </div>
          </div>
        </section>

        {/* 3. CHOOSE BETWEEN THESE TWO SERVICES */}
        <section className="border-t border-hairline bg-canvas/50 py-16 sm:py-20">
          <div className="mx-auto max-w-[1280px] px-6 sm:px-10">
            <h2 className="font-apple-display text-center text-[24px] font-bold tracking-[0.06em] text-primary-ink uppercase sm:text-[30px]">
              Pilih Layanan Try-On Anda
            </h2>

            <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
              {/* Service 1: Instant Virtual Try-On AR */}
              <div className="flex flex-col justify-between bg-paper">
                <div className="aspect-[16/11] w-full overflow-hidden bg-primary-ink">
                  <img
                    src="/images/model-style-1.jpg"
                    alt="Virtual Try-On Online JH Optik"
                    width={800}
                    height={550}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
                <div className="p-7">
                  <h3 className="font-apple-display text-[20px] font-bold tracking-[0.04em] text-primary-ink uppercase">
                    Virtual Try-On AR (Online)
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-mid-gray">
                    Coba langsung lewat kamera HP/laptop atau upload foto selfie
                    Anda. Bandingkan 7 model frame asli dan simpan foto hasil
                    fitting secara instan.
                  </p>
                  <button
                    type="button"
                    onClick={() => setTryOnFrame(FRAMES[0])}
                    className="mt-5 min-h-[42px] rounded-full bg-primary-ink px-6 py-2 text-[12px] font-semibold tracking-[0.06em] text-paper uppercase hover:opacity-90"
                  >
                    Buka Kamera AR Sekarang
                  </button>
                </div>
              </div>

              {/* Service 2: In-Store & Corporate Try-On */}
              <div className="flex flex-col justify-between bg-paper">
                <div className="aspect-[16/11] w-full overflow-hidden bg-primary-ink">
                  <img
                    src="/images/hero-editorial.jpg"
                    alt="In-Store dan Corporate Try-On JH Optik"
                    width={800}
                    height={550}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-7">
                  <h3 className="font-apple-display text-[20px] font-bold tracking-[0.04em] text-primary-ink uppercase">
                    In-Store &amp; Corporate Try-On
                  </h3>
                  <p className="mt-2 text-[14px] leading-relaxed text-mid-gray">
                    Jadwalkan sesi fitting fisik di MIM Bandung / JATOS, atau
                    undang tim optisien JH Optik untuk pemeriksaan mata dan
                    konsultasi frame di kantor maupun kampus Anda.
                  </p>
                  <a
                    href={buildWhatsAppUrl({
                      branchId: BRANCHES[0].id,
                      intent: "booking",
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-full bg-primary-ink px-6 py-2 text-[12px] font-semibold tracking-[0.06em] text-paper uppercase hover:opacity-90"
                  >
                    <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    Booking via WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-hairline bg-paper py-8 text-[12px] text-mid-gray">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-6 sm:flex-row sm:px-10">
          <span>© 2026 JH Optik (JH Moriska). All rights reserved.</span>
          <span className="font-semibold tracking-[0.06em] text-primary-ink uppercase">
            COPYRIGHT BY RANNN
          </span>
        </div>
      </footer>

      {tryOnFrame && (
        <VirtualTryOnModal
          isOpen={Boolean(tryOnFrame)}
          initialFrame={tryOnFrame}
          initialMode="camera"
          onClose={() => setTryOnFrame(null)}
        />
      )}
    </div>
  );
}
