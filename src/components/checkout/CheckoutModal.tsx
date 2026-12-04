"use client";

import React, { useEffect, useState } from "react";
import {
  X,
  Store,
  Truck,
  Copy,
  Check,
  MapPin,
  Clock,
  Package,
  Navigation,
  MessageCircle,
} from "lucide-react";
import {
  BRANCHES,
  LENS_OPTIONS,
  buildWhatsAppUrl,
  formatIDR,
  type EyewearFrame,
  type FrameVariant,
  type LensTypeId,
} from "@/data/frames";

export interface CheckoutOrder {
  id: string;
  fulfillment: "pickup" | "delivery";
  pickupCode?: string;
  trackingCode?: string;
  frameName: string;
  frameImage: string;
  variantName: string;
  lensName: string;
  totalPrice: number;
  customerName: string;
  customerPhone: string;
  branchId: string;
  address?: string;
  courierName?: string;
  deliveryStep: number; // 0: Diproses, 1: Diserahkan Kurir, 2: Dalam Perjalanan, 3: Diterima
  createdAt: string;
}

interface CheckoutModalProps {
  isOpen: boolean;
  frame: EyewearFrame | null;
  variant?: FrameVariant | null;
  lensType?: LensTypeId;
  existingOrder?: CheckoutOrder | null;
  onOrderCreated: (order: CheckoutOrder) => void;
  onOrderUpdated: (order: CheckoutOrder) => void;
  onClose: () => void;
}

const COURIERS = [
  {
    id: "rann-express",
    name: "Rann Express Same-Day (Area Kota Gerai)",
    eta: "Estimasi tiba 2 - 4 jam",
    fee: 15000,
  },
  {
    id: "gosend",
    name: "Instant Courier Delivery",
    eta: "Estimasi tiba 1 - 2 jam",
    fee: 25000,
  },
  {
    id: "dhl",
    name: "Standard / International Express",
    eta: "Estimasi tiba 1 - 3 hari kerja",
    fee: 35000,
  },
];

const DELIVERY_STEPS = [
  {
    title: "Pesanan Diproses & Pemasangan Lensa",
    location: "Lab Optik Rann Optik (Cabang Asal)",
    detail: "Frame sedang melalui proses quality control dan penyetelan engsel.",
  },
  {
    title: "Diserahkan ke Kurir Pengiriman",
    location: "Gerai Rann Optik — Pick-Up Point",
    detail: "Paket telah dikemas dengan hardcase dan kartu garansi resmi.",
  },
  {
    title: "Kurir Sedang Menuju Lokasi Anda",
    location: "Hub Distribusi -> Area Alamat Penerima (Live GPS)",
    detail: "Kurir aktif bergerak mendekati alamat tujuan (estimasi 25 menit).",
  },
  {
    title: "Pesanan Telah Diterima",
    location: "Alamat Penerima",
    detail: "Paket diserahkan langsung kepada penerima dalam kondisi baik.",
  },
];

function generatePickupCode(frameName: string, variantName: string): string {
  // Take initials of each word in frameName (e.g., "Kama Round" -> "KR")
  const initials = frameName
    .split(/[\s-]+/)
    .filter(Boolean)
    .map((word) => word[0].toUpperCase())
    .join("")
    .slice(0, 3);

  // Extract clean short color token (e.g., "Matte Black" -> "Black", "Brushed Silver" -> "Silver")
  const colorParts = variantName.trim().split(/\s+/);
  const shortColor = colorParts[colorParts.length - 1] || "Std";
  const cleanColor =
    shortColor.charAt(0).toUpperCase() + shortColor.slice(1).toLowerCase();

  // Random 3-digit queue number (001 - 299)
  const queueNum = String(Math.floor(Math.random() * 299) + 1).padStart(3, "0");

  return `${initials}-${cleanColor}-${queueNum}`;
}

export default function CheckoutModal({
  isOpen,
  frame,
  variant,
  lensType = "bluecromic",
  existingOrder,
  onOrderCreated,
  onOrderUpdated,
  onClose,
}: CheckoutModalProps) {
  const [fulfillment, setFulfillment] = useState<"pickup" | "delivery">(
    "pickup"
  );
  const [branchId, setBranchId] = useState<string>(BRANCHES[0].id);
  const [courierId, setCourierId] = useState("rann-express");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [address, setAddress] = useState("");
  const [formError, setFormError] = useState("");
  const [activeOrder, setActiveOrder] = useState<CheckoutOrder | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (existingOrder && !frame) {
      setActiveOrder(existingOrder);
    } else {
      setActiveOrder(null);
      setFormError("");
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, existingOrder, frame, onClose]);

  if (!isOpen) return null;

  const activeVariant = variant ?? frame?.variants[0] ?? null;
  const activeLens =
    LENS_OPTIONS.find((l) => l.id === lensType) ?? LENS_OPTIONS[0];
  const selectedCourier =
    COURIERS.find((c) => c.id === courierId) ?? COURIERS[0];

  const basePrice = (frame?.price ?? 0) + activeLens.extraPrice;
  const shippingFee = fulfillment === "delivery" ? selectedCourier.fee : 0;
  const grandTotal = basePrice + shippingFee;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!frame || !activeVariant) return;
    if (!customerName.trim()) {
      setFormError("Mohon isi nama lengkap Anda.");
      return;
    }
    if (fulfillment === "delivery" && !address.trim()) {
      setFormError("Mohon isi alamat lengkap pengiriman kurir.");
      return;
    }

    setFormError("");
    const nowStr = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });

    const newOrder: CheckoutOrder =
      fulfillment === "pickup"
        ? {
            id: `ORD-${Date.now()}`,
            fulfillment: "pickup",
            pickupCode: generatePickupCode(frame.name, activeVariant.name),
            frameName: frame.name,
            frameImage: frame.imageUrl,
            variantName: activeVariant.name,
            lensName: activeLens.shortName,
            totalPrice: grandTotal,
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim() || "-",
            branchId,
            deliveryStep: 0,
            createdAt: `${nowStr} WIB`,
          }
        : {
            id: `ORD-${Date.now()}`,
            fulfillment: "delivery",
            trackingCode: `RO-${Math.floor(100000 + Math.random() * 900000)}`,
            frameName: frame.name,
            frameImage: frame.imageUrl,
            variantName: activeVariant.name,
            lensName: activeLens.shortName,
            totalPrice: grandTotal,
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim() || "-",
            branchId,
            address: address.trim(),
            courierName: selectedCourier.name,
            deliveryStep: 2, // Start at "Kurir Dalam Perjalanan" so user immediately sees live tracking
            createdAt: `${nowStr} WIB`,
          };

    setActiveOrder(newOrder);
    onOrderCreated(newOrder);
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleAdvanceDeliveryStep = () => {
    if (!activeOrder || activeOrder.fulfillment !== "delivery") return;
    const nextStep = (activeOrder.deliveryStep + 1) % DELIVERY_STEPS.length;
    const updated = { ...activeOrder, deliveryStep: nextStep };
    setActiveOrder(updated);
    onOrderUpdated(updated);
  };

  const orderBranch =
    BRANCHES.find((b) => b.id === (activeOrder?.branchId ?? branchId)) ??
    BRANCHES[0];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary-ink/65 p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Checkout dan Pelacakan Pesanan Rann Optik"
    >
      <div className="relative h-[100dvh] w-full max-w-[780px] overflow-y-auto bg-paper sm:h-auto sm:max-h-[92vh] sm:rounded-[20px]">
        {/* Header */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-hairline bg-paper px-6 py-4">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo-rann-optik.png"
              alt="Rann Optik"
              width={30}
              height={30}
              className="h-7.5 w-7.5 object-contain mix-blend-multiply"
            />
            <span className="font-apple-display text-[17px] font-semibold text-primary-ink">
              {activeOrder
                ? activeOrder.fulfillment === "pickup"
                  ? "Kode Pengambilan Gerai"
                  : "Pelacakan Kurir Langsung"
                : "Checkout Rann Optik"}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal checkout"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-canvas text-primary-ink hover:bg-cool-wash"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* BODY: Active Order Result (Pickup Ticket OR Live Delivery Tracker) */}
        {activeOrder ? (
          <div className="p-6 sm:p-8 space-y-6">
            {/* Order Item Summary Strip */}
            <div className="flex items-center gap-4 rounded-[14px] bg-canvas p-4">
              <img
                src={activeOrder.frameImage}
                alt={activeOrder.frameName}
                width={96}
                height={56}
                className="h-14 w-24 rounded-[8px] bg-paper p-2 object-contain"
              />
              <div className="flex-1">
                <p className="font-apple-display text-[17px] font-semibold text-primary-ink">
                  {activeOrder.frameName} ({activeOrder.variantName})
                </p>
                <p className="text-[13px] text-mid-gray">
                  Lensa {activeOrder.lensName} • Pemesan:{" "}
                  {activeOrder.customerName}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[15px] font-semibold text-primary-ink">
                  {formatIDR(activeOrder.totalPrice)}
                </p>
                <p className="text-[11px] text-mid-gray">
                  {activeOrder.createdAt}
                </p>
              </div>
            </div>

            {activeOrder.fulfillment === "pickup" && activeOrder.pickupCode ? (
              /* PICK UP IN STORE TICKET */
              <div className="space-y-5">
                <div className="rounded-[16px] border-2 border-dashed border-primary-ink bg-canvas p-6 text-center">
                  <span className="text-[12px] font-medium tracking-[0.06em] text-mid-gray uppercase">
                    Kode Antrian &amp; Pengambilan di Gerai
                  </span>
                  <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
                    <span className="font-apple-display text-[32px] font-bold tracking-[0.04em] text-primary-ink sm:text-[40px]">
                      {activeOrder.pickupCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(activeOrder.pickupCode!)}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-paper px-3.5 py-1.5 text-[12px] font-medium text-primary-ink hover:bg-cool-wash"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Disalin
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          Salin Kode
                        </>
                      )}
                    </button>
                  </div>
                  <p className="mt-3 text-[13px] text-deep-gray">
                    Tunjukkan kode ini ke Refraksionis Optisien di{" "}
                    <strong>{orderBranch.name}</strong> untuk langsung fitting
                    frame dan cek mata gratis tanpa antre.
                  </p>
                </div>

                <div className="rounded-[14px] border border-hairline p-4 text-[14px] space-y-2">
                  <div className="flex items-start gap-2.5 text-deep-gray">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-ink" />
                    <span>{orderBranch.address}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-deep-gray">
                    <Clock className="h-4 w-4 shrink-0 text-primary-ink" />
                    <span>{orderBranch.hours}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <a
                    href={`https://wa.me/${orderBranch.whatsappNumber}?text=${encodeURIComponent(
                      `Halo Admin Rann Optik ${orderBranch.shortName}, saya sudah membuat kode Pick-Up *${activeOrder.pickupCode}* untuk frame ${activeOrder.frameName} (${activeOrder.variantName}) + Lensa ${activeOrder.lensName} atas nama ${activeOrder.customerName}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-primary-ink px-5 py-2.5 text-[14px] font-medium text-paper hover:opacity-90"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Kirim Kode ke WhatsApp Gerai
                  </a>
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[46px] rounded-full border border-hairline px-6 py-2.5 text-[14px] font-medium text-primary-ink hover:border-primary-ink"
                  >
                    Selesai
                  </button>
                </div>
              </div>
            ) : (
              /* COURIER DELIVERY LIVE TRACKING */
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-hairline p-4">
                  <div>
                    <span className="text-[11px] font-medium tracking-[0.04em] text-mid-gray uppercase">
                      Nomor Resi / Tracking Kurir
                    </span>
                    <p className="font-apple-display text-[20px] font-semibold text-primary-ink">
                      {activeOrder.trackingCode}
                    </p>
                    <p className="text-[12px] text-mid-gray">
                      {activeOrder.courierName}
                    </p>
                  </div>
                  <span className="rounded-full bg-primary-ink px-4 py-1.5 text-[12px] font-medium text-paper">
                    {activeOrder.deliveryStep === 3
                      ? "Terkirim"
                      : activeOrder.deliveryStep === 2
                      ? "Sedang Dikirim"
                      : activeOrder.deliveryStep === 1
                      ? "Diambil Kurir"
                      : "Sedang Diproses"}
                  </span>
                </div>

                {/* Visual Route Map Simulation */}
                <div className="rounded-[16px] bg-canvas p-5">
                  <div className="flex items-center justify-between text-[12px] font-medium text-primary-ink">
                    <span className="flex items-center gap-1.5">
                      <Navigation className="h-3.5 w-3.5 text-electric-blue" />
                      Lokasi Kurir Saat Ini
                    </span>
                    <span className="text-mid-gray">
                      {DELIVERY_STEPS[activeOrder.deliveryStep].location}
                    </span>
                  </div>

                  {/* Interactive Route Progress Track */}
                  <div className="relative mt-5 mb-3 px-2">
                    <div className="h-1.5 w-full rounded-full bg-hairline">
                      <div
                        className="h-1.5 rounded-full bg-electric-blue transition-all duration-500"
                        style={{
                          width: `${(activeOrder.deliveryStep / 3) * 100}%`,
                        }}
                      />
                    </div>
                    <div className="mt-2 flex justify-between text-[11px] text-mid-gray">
                      <span>Gerai {orderBranch.shortName}</span>
                      <span>Hub Kurir</span>
                      <span>On The Way</span>
                      <span>Alamat Anda</span>
                    </div>
                  </div>

                  <p className="mt-3 text-[13px] text-deep-gray">
                    <strong>Alamat Tujuan:</strong> {activeOrder.address}
                  </p>
                </div>

                {/* Step-by-Step Tracking Timeline */}
                <ol className="space-y-3 border-l-2 border-hairline pl-5">
                  {DELIVERY_STEPS.map((step, idx) => {
                    const completed = idx <= activeOrder.deliveryStep;
                    const current = idx === activeOrder.deliveryStep;
                    return (
                      <li key={step.title} className="relative">
                        <span
                          aria-hidden="true"
                          className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 ${
                            current
                              ? "border-electric-blue bg-electric-blue"
                              : completed
                              ? "border-primary-ink bg-primary-ink"
                              : "border-hairline bg-paper"
                          }`}
                        />
                        <p
                          className={`text-[14px] font-medium ${
                            completed ? "text-primary-ink" : "text-mid-gray"
                          }`}
                        >
                          {step.title}
                        </p>
                        <p className="text-[12px] text-mid-gray">
                          {step.detail}
                        </p>
                      </li>
                    );
                  })}
                </ol>

                {/* Demo Status Updater + Close */}
                <div className="flex flex-col gap-3 border-t border-hairline pt-4 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleAdvanceDeliveryStep}
                    className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full bg-electric-blue px-5 py-2.5 text-[14px] font-medium text-paper hover:opacity-90"
                  >
                    <Package className="h-4 w-4" aria-hidden="true" />
                    Simulasikan Update Status Kurir (Demo)
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[46px] rounded-full border border-hairline px-6 py-2.5 text-[14px] font-medium text-primary-ink hover:border-primary-ink"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* CHECKOUT FORM */
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
            {frame && activeVariant && (
              <div className="flex items-center gap-4 rounded-[14px] bg-canvas p-4">
                <img
                  src={frame.imageUrl}
                  alt={frame.name}
                  width={96}
                  height={56}
                  className="h-14 w-24 rounded-[8px] bg-paper p-2 object-contain"
                />
                <div className="flex-1">
                  <p className="font-apple-display text-[17px] font-semibold text-primary-ink">
                    {frame.name} ({activeVariant.name})
                  </p>
                  <p className="text-[13px] text-mid-gray">
                    Lensa {activeLens.shortName} • Lebar {frame.totalWidthMm} mm
                  </p>
                </div>
                <p className="text-[15px] font-semibold text-primary-ink">
                  {formatIDR(basePrice)}
                </p>
              </div>
            )}

            {/* Fulfillment Mode Toggle */}
            <div>
              <span className="mb-2.5 block text-[13px] font-medium text-primary-ink">
                Pilih Metode Pengambilan / Pengiriman
              </span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setFulfillment("pickup")}
                  className={`flex items-start gap-3 rounded-[14px] border p-4 text-left transition-colors ${
                    fulfillment === "pickup"
                      ? "border-primary-ink bg-canvas"
                      : "border-hairline bg-paper hover:border-primary-ink"
                  }`}
                >
                  <Store
                    className="mt-0.5 h-5 w-5 shrink-0 text-primary-ink"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[14px] font-semibold text-primary-ink">
                      Pick Up di Gerai (Gratis)
                    </p>
                    <p className="mt-0.5 text-[12px] text-mid-gray">
                      Dapatkan kode antrian (mis. KR-Grey-001) &amp; cek mata
                      gratis di gerai pilihan Anda.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setFulfillment("delivery")}
                  className={`flex items-start gap-3 rounded-[14px] border p-4 text-left transition-colors ${
                    fulfillment === "delivery"
                      ? "border-primary-ink bg-canvas"
                      : "border-hairline bg-paper hover:border-primary-ink"
                  }`}
                >
                  <Truck
                    className="mt-0.5 h-5 w-5 shrink-0 text-primary-ink"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[14px] font-semibold text-primary-ink">
                      Dikirim oleh Kurir
                    </p>
                    <p className="mt-0.5 text-[12px] text-mid-gray">
                      Lacak lokasi kurir &amp; update status pengiriman secara
                      langsung.
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* Branch Selection */}
            <div>
              <span className="mb-2 block text-[13px] font-medium text-primary-ink">
                {fulfillment === "pickup"
                  ? "Pilih Gerai Pengambilan"
                  : "Pilih Gerai Asal Pengiriman"}
              </span>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {BRANCHES.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setBranchId(b.id)}
                    className={`rounded-[12px] border px-3.5 py-2.5 text-left text-[12px] transition-colors ${
                      branchId === b.id
                        ? "border-primary-ink bg-primary-ink text-paper"
                        : "border-hairline bg-paper text-primary-ink hover:border-primary-ink"
                    }`}
                  >
                    <span className="block font-medium">{b.shortName}</span>
                    <span
                      className={`text-[11px] ${
                        branchId === b.id ? "text-cool-wash" : "text-mid-gray"
                      }`}
                    >
                      {b.country}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Customer Details */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="checkout-name"
                  className="mb-1.5 block text-[13px] font-medium text-primary-ink"
                >
                  Nama Lengkap *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Contoh: Raka Pratama"
                  className="w-full rounded-[10px] border border-hairline bg-paper px-3.5 py-2.5 text-[14px] text-primary-ink focus:border-primary-ink focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="checkout-phone"
                  className="mb-1.5 block text-[13px] font-medium text-primary-ink"
                >
                  Nomor WhatsApp
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="0812-xxxx-xxxx"
                  className="w-full rounded-[10px] border border-hairline bg-paper px-3.5 py-2.5 text-[14px] text-primary-ink focus:border-primary-ink focus:outline-none"
                />
              </div>
            </div>

            {/* Courier & Address fields for Delivery */}
            {fulfillment === "delivery" && (
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="checkout-address"
                    className="mb-1.5 block text-[13px] font-medium text-primary-ink"
                  >
                    Alamat Lengkap Pengiriman *
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Nama jalan, nomor rumah, kelurahan, kecamatan, kota..."
                    className="w-full rounded-[10px] border border-hairline bg-paper px-3.5 py-2.5 text-[14px] text-primary-ink focus:border-primary-ink focus:outline-none"
                  />
                </div>

                <div>
                  <span className="mb-2 block text-[13px] font-medium text-primary-ink">
                    Pilih Layanan Kurir
                  </span>
                  <div className="space-y-2">
                    {COURIERS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setCourierId(c.id)}
                        className={`flex w-full items-center justify-between rounded-[12px] border px-4 py-3 text-left text-[13px] ${
                          courierId === c.id
                            ? "border-primary-ink bg-canvas"
                            : "border-hairline bg-paper hover:border-primary-ink"
                        }`}
                      >
                        <div>
                          <span className="block font-medium text-primary-ink">
                            {c.name}
                          </span>
                          <span className="text-[11px] text-mid-gray">
                            {c.eta}
                          </span>
                        </div>
                        <span className="font-medium text-primary-ink">
                          {formatIDR(c.fee)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {formError && (
              <p className="text-[13px] font-medium text-ember">{formError}</p>
            )}

            {/* Total & Submit */}
            <div className="flex flex-col gap-3 border-t border-hairline pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="block text-[12px] text-mid-gray">
                  Total Pembayaran {shippingFee > 0 ? "(termasuk ongkir)" : ""}
                </span>
                <span className="font-apple-display text-[22px] font-semibold text-primary-ink">
                  {formatIDR(grandTotal)}
                </span>
              </div>

              <button
                type="submit"
                className="min-h-[48px] rounded-full bg-primary-ink px-7 py-3 text-[14px] font-medium text-paper hover:opacity-90"
              >
                {fulfillment === "pickup"
                  ? "Generate Kode Pick-Up Gerai"
                  : "Pesan & Lacak Kurir Sekarang"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
