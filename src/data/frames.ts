export type FrameShape =
  | "round"
  | "square"
  | "cat-eye"
  | "aviator"
  | "oval"
  | "geometric"
  | "sunglasses";

export type FaceShape = "Bulat" | "Oval" | "Kotak" | "Diamond";

export type PackageTier = "pelajar" | "daily" | "executive";

export type LensTypeId =
  | "standar"
  | "blueray"
  | "photochromic"
  | "bluecromic"
  | "progressive";

export type BranchCountry = "Indonesia" | "Singapore" | "Malaysia" | "Japan";

export interface FrameVariant {
  id: string;
  name: string;
  frameHex: string;
  accentHex: string;
  materialType: "matte" | "glossy" | "metallic" | "crystal";
}

export interface EyewearFrame {
  id: string;
  sku: string;
  name: string;
  tagline: string;
  category: "eyeglasses" | "sunglasses";
  isSunglasses?: boolean;
  shape: FrameShape;
  shapeLabel: string;
  imageUrl: string;
  price: number;
  packageTier: PackageTier;
  packageLabel: string;
  faceShapes: FaceShape[];
  totalWidthMm: number;
  fitLabel: "Ramping" | "Medium" | "Lebar";
  dimensions: {
    lensWidth: number;
    bridge: number;
    temple: number;
    weightGrams: number;
  };
  material: string;
  variants: FrameVariant[];
  inStock: boolean;
  description: string;
}

export interface LensOption {
  id: LensTypeId;
  name: string;
  shortName: string;
  extraPrice: number;
  tagline: string;
  description: string;
  bestFor: string;
  uvProtection: string;
  blueLightBlock: string;
  tintColor: string;
  tintOpacity: number;
  outdoorTintColor: string;
  outdoorTintOpacity: number;
}

export interface StoreBranch {
  id: string;
  country: BranchCountry;
  city: string;
  name: string;
  shortName: string;
  address: string;
  hours: string;
  phone: string;
  whatsappNumber: string;
  mapsUrl: string;
  mapEmbedQuery: string;
  lat: number;
  lng: number;
  highlights: string[];
}

export const LENS_OPTIONS: LensOption[] = [
  {
    id: "standar",
    name: "Lensa Standar Anti-Refleksi",
    shortName: "Standar",
    extraPrice: 0,
    tagline: "Jernih dan ringan untuk pemakaian harian",
    description:
      "Lensa Single Vision dengan lapisan multi-coating anti-silau standar. Sudah termasuk dalam paket dasar frame Rann Optik.",
    bestFor: "Aktivitas santai dan membaca buku",
    uvProtection: "UV 380",
    blueLightBlock: "15%",
    tintColor: "#eef6fa",
    tintOpacity: 0.06,
    outdoorTintColor: "#eef6fa",
    outdoorTintOpacity: 0.06,
  },
  {
    id: "blueray",
    name: "Lensa Blueray (Anti-Radiasi Layar)",
    shortName: "Blueray",
    extraPrice: 120000,
    tagline: "Menyaring sinar biru dari laptop dan ponsel",
    description:
      "Membantu mengurangi kelelahan mata, rasa perih, dan silau saat bekerja lama di depan monitor maupun layar ponsel.",
    bestFor: "Mahasiswa, desainer, dan pekerja kantoran",
    uvProtection: "UV 400",
    blueLightBlock: "90%",
    tintColor: "#b8d8f8",
    tintOpacity: 0.14,
    outdoorTintColor: "#b8d8f8",
    outdoorTintOpacity: 0.16,
  },
  {
    id: "photochromic",
    name: "Lensa Photochromic (Adaptif UV)",
    shortName: "Photochromic",
    extraPrice: 175000,
    tagline: "Bening di dalam ruangan, gelap otomatis saat terkena matahari",
    description:
      "Beradaptasi otomatis terhadap paparan sinar UV di luar ruangan sehingga mata tetap nyaman tanpa perlu berganti sunglasses.",
    bestFor: "Pengendara motor dan aktivitas luar ruangan",
    uvProtection: "UV 400",
    blueLightBlock: "35%",
    tintColor: "#d9e2e5",
    tintOpacity: 0.08,
    outdoorTintColor: "#1a1d21",
    outdoorTintOpacity: 0.58,
  },
  {
    id: "bluecromic",
    name: "Lensa Bluecromic (Anti-Radiasi + Adaptif UV)",
    shortName: "Bluecromic",
    extraPrice: 245000,
    tagline: "Perlindungan ganda untuk layar dan sinar matahari",
    description:
      "Menggabungkan filter sinar biru untuk penggunaan layar di dalam ruangan sekaligus transisi gelap otomatis saat berada di bawah sinar matahari.",
    bestFor: "Mobilitas tinggi: kuliah, kerja layar, dan berkendara",
    uvProtection: "UV 400",
    blueLightBlock: "95%",
    tintColor: "#b8d8f8",
    tintOpacity: 0.12,
    outdoorTintColor: "#14181d",
    outdoorTintOpacity: 0.64,
  },
  {
    id: "progressive",
    name: "Lensa Progressive (Jauh dan Dekat)",
    shortName: "Progressive",
    extraPrice: 450000,
    tagline: "Transisi fokus mulus jarak jauh, menengah, hingga baca",
    description:
      "Dirancang tanpa garis batas untuk usia 40 tahun ke atas agar penglihatan tetap tajam di semua jarak tanpa perlu lepas-pasang kacamata baca.",
    bestFor: "Usia 40+ dan eksekutif aktif",
    uvProtection: "UV 400",
    blueLightBlock: "70%",
    tintColor: "#e6eff5",
    tintOpacity: 0.08,
    outdoorTintColor: "#252c34",
    outdoorTintOpacity: 0.2,
  },
];

export const FRAMES: EyewearFrame[] = [
  {
    id: "ro-01-kama-round",
    sku: "RO-01",
    name: "Kama Round",
    tagline: "Siluet bulat beta-titanium 11 gram dengan Asian Fit nosepad",
    category: "eyeglasses",
    shape: "round",
    shapeLabel: "Round",
    imageUrl: "/images/frame-round.jpg",
    price: 295000,
    packageTier: "pelajar",
    packageLabel: "Paket Pelajar",
    faceShapes: ["Kotak", "Diamond", "Oval"],
    totalWidthMm: 132,
    fitLabel: "Ramping",
    dimensions: {
      lensWidth: 49,
      bridge: 20,
      temple: 145,
      weightGrams: 11,
    },
    material: "Beta-Titanium Ringan, Nosepad Silikon Medis",
    variants: [
      {
        id: "black",
        name: "Matte Black",
        frameHex: "#181a1d",
        accentHex: "#4d565e",
        materialType: "matte",
      },
      {
        id: "grey",
        name: "Graphite Grey",
        frameHex: "#5b6268",
        accentHex: "#9aa3ab",
        materialType: "metallic",
      },
      {
        id: "gold",
        name: "Champagne Gold",
        frameHex: "#c6a76c",
        accentHex: "#e8d3a2",
        materialType: "metallic",
      },
    ],
    inStock: true,
    description:
      "Frame bulat tipis dari beta-titanium yang lentur dan tidak menekan pelipis. Dirancang dengan bantalan hidung ergonomis untuk profil wajah Asia serta melembutkan garis rahang tegas.",
  },
  {
    id: "ro-02-arka-square",
    sku: "RO-02",
    name: "Arka Square",
    tagline: "Acetate tegas dengan engsel pegas untuk pemakaian seharian",
    category: "eyeglasses",
    shape: "square",
    shapeLabel: "Square",
    imageUrl: "/images/frame-square.jpg",
    price: 365000,
    packageTier: "daily",
    packageLabel: "Daily Work",
    faceShapes: ["Bulat", "Oval"],
    totalWidthMm: 140,
    fitLabel: "Medium",
    dimensions: {
      lensWidth: 52,
      bridge: 19,
      temple: 145,
      weightGrams: 19,
    },
    material: "Cellulose Acetate, Engsel Pegas Stainless",
    variants: [
      {
        id: "black",
        name: "Glossy Black",
        frameHex: "#111316",
        accentHex: "#c8ced4",
        materialType: "glossy",
      },
      {
        id: "espresso",
        name: "Dark Espresso",
        frameHex: "#4a2c18",
        accentHex: "#8c5730",
        materialType: "glossy",
      },
      {
        id: "smoke",
        name: "Clear Smoke",
        frameHex: "#8d9aa3",
        accentHex: "#c9d4db",
        materialType: "crystal",
      },
    ],
    inStock: true,
    description:
      "Garis persegi proporsional yang memberi struktur seimbang pada wajah bulat dan oval. Dilengkapi engsel pegas ergonomis agar tetap nyaman dipakai bekerja lebih dari 8 jam.",
  },
  {
    id: "ro-03-vela-cateye",
    sku: "RO-03",
    name: "Vela Cat-Eye",
    tagline: "Acetate tortoise beraksen sudut naik halus yang elegan",
    category: "eyeglasses",
    shape: "cat-eye",
    shapeLabel: "Cat-Eye",
    imageUrl: "/images/frame-cateye.jpg",
    price: 395000,
    packageTier: "daily",
    packageLabel: "Daily Work",
    faceShapes: ["Bulat", "Diamond", "Kotak"],
    totalWidthMm: 136,
    fitLabel: "Medium",
    dimensions: {
      lensWidth: 51,
      bridge: 18,
      temple: 142,
      weightGrams: 17,
    },
    material: "Japanese Bio-Acetate Ringan",
    variants: [
      {
        id: "tortoise",
        name: "Espresso Tortoise",
        frameHex: "#4b2c1a",
        accentHex: "#9c6640",
        materialType: "glossy",
      },
      {
        id: "black",
        name: "Carbon Black",
        frameHex: "#16181b",
        accentHex: "#6e767d",
        materialType: "glossy",
      },
      {
        id: "sand",
        name: "Warm Sand",
        frameHex: "#b8a898",
        accentHex: "#dfd5c9",
        materialType: "crystal",
      },
    ],
    inStock: true,
    description:
      "Siluet cat-eye modern yang tetap rapi untuk lingkungan kantor maupun kuliah. Membantu menyeimbangkan area pipi dan menonjolkan tulang pipi secara natural.",
  },
  {
    id: "ro-04-aero-aviator",
    sku: "RO-04",
    name: "Aero Aviator",
    tagline: "Double-bridge satin gold berbidang lensa luas untuk Progressive",
    category: "eyeglasses",
    shape: "aviator",
    shapeLabel: "Aviator",
    imageUrl: "/images/frame-aviator.jpg",
    price: 485000,
    packageTier: "executive",
    packageLabel: "Executive",
    faceShapes: ["Oval", "Kotak", "Diamond"],
    totalWidthMm: 144,
    fitLabel: "Lebar",
    dimensions: {
      lensWidth: 54,
      bridge: 17,
      temple: 148,
      weightGrams: 15,
    },
    material: "Surgical Stainless Steel, Titanium Bridge",
    variants: [
      {
        id: "gold",
        name: "Satin Gold",
        frameHex: "#bfa065",
        accentHex: "#e6cf9b",
        materialType: "metallic",
      },
      {
        id: "gunmetal",
        name: "Gunmetal Grey",
        frameHex: "#3b4248",
        accentHex: "#717c85",
        materialType: "metallic",
      },
      {
        id: "black",
        name: "Matte Black",
        frameHex: "#141619",
        accentHex: "#3a4147",
        materialType: "matte",
      },
    ],
    inStock: true,
    description:
      "Bidang lensa yang lega membuat Aero Aviator sangat nyaman dipadukan dengan lensa Bluecromic maupun Progressive. Bobot ringan dengan rangka logam anti-karat.",
  },
  {
    id: "ro-05-luma-crystal",
    sku: "RO-05",
    name: "Luma Crystal",
    tagline: "Acetate transparan grey-clear ringan untuk tampilan bersih",
    category: "eyeglasses",
    shape: "oval",
    shapeLabel: "Crystal",
    imageUrl: "/images/frame-crystal.jpg",
    price: 315000,
    packageTier: "pelajar",
    packageLabel: "Paket Pelajar",
    faceShapes: ["Kotak", "Diamond", "Oval"],
    totalWidthMm: 135,
    fitLabel: "Medium",
    dimensions: {
      lensWidth: 50,
      bridge: 19,
      temple: 144,
      weightGrams: 15,
    },
    material: "Crystal Cellulose Acetate, Silver Core Wire",
    variants: [
      {
        id: "grey",
        name: "Crystal Grey",
        frameHex: "#8d969e",
        accentHex: "#d5dce2",
        materialType: "crystal",
      },
      {
        id: "clear",
        name: "Frost Clear",
        frameHex: "#c6ced4",
        accentHex: "#eef2f5",
        materialType: "crystal",
      },
    ],
    inStock: true,
    description:
      "Bingkai acetate transparan abu-abu jernih yang tidak menutupi ekspresi wajah. Sangat ringan dan cocok untuk pemakaian kuliah maupun kerja harian.",
  },
  {
    id: "ro-06-hexa-silver",
    sku: "RO-06",
    name: "Hexa Silver",
    tagline: "Poligonal titanium tipis berkarakter modern",
    category: "eyeglasses",
    shape: "geometric",
    shapeLabel: "Geometric",
    imageUrl: "/images/frame-geometric.jpg",
    price: 375000,
    packageTier: "daily",
    packageLabel: "Daily Work",
    faceShapes: ["Bulat", "Oval"],
    totalWidthMm: 134,
    fitLabel: "Ramping",
    dimensions: {
      lensWidth: 50,
      bridge: 19,
      temple: 145,
      weightGrams: 12,
    },
    material: "Brushed Titanium Alloy Anti-Alergi",
    variants: [
      {
        id: "silver",
        name: "Brushed Silver",
        frameHex: "#9aa3ab",
        accentHex: "#dce3e8",
        materialType: "metallic",
      },
      {
        id: "black",
        name: "Matte Black",
        frameHex: "#1c1f24",
        accentHex: "#525a62",
        materialType: "matte",
      },
    ],
    inStock: true,
    description:
      "Siluet heksagonal tipis berbahan titanium yang tahan korosi dan ramah kulit sensitif. Memberi definisi sudut tegas tanpa bobot berlebih.",
  },
  {
    id: "ro-07-solis-polarized",
    sku: "RO-07",
    name: "Solis Polarized",
    tagline: "Sunglasses matte black UV400 Polarized untuk berkendara dan outdoor",
    category: "sunglasses",
    isSunglasses: true,
    shape: "sunglasses",
    shapeLabel: "Sunglasses",
    imageUrl: "/images/frame-sun-wayfarer.jpg",
    price: 445000,
    packageTier: "executive",
    packageLabel: "Polarized UV400",
    faceShapes: ["Bulat", "Oval", "Kotak", "Diamond"],
    totalWidthMm: 142,
    fitLabel: "Lebar",
    dimensions: {
      lensWidth: 53,
      bridge: 19,
      temple: 146,
      weightGrams: 22,
    },
    material: "Matte Acetate, Lensa Polarized UV400 (Bisa Resep Minus)",
    variants: [
      {
        id: "black",
        name: "Matte Black",
        frameHex: "#15171a",
        accentHex: "#8d959e",
        materialType: "matte",
      },
      {
        id: "grey",
        name: "Smoke Grey",
        frameHex: "#3e444b",
        accentHex: "#9aa2ab",
        materialType: "matte",
      },
    ],
    inStock: true,
    description:
      "Kacamata hitam polarized yang meredam silau pantulan aspal dan sinar matahari terik. Dapat dipesan dengan lensa polarized minus sesuai resep mata Anda.",
  },
];

export const BRANCHES: StoreBranch[] = [
  {
    id: "jkt",
    country: "Indonesia",
    city: "Jakarta Selatan",
    name: "Rann Optik Senayan Gallery",
    shortName: "Jakarta Senayan",
    address: "Senayan District Lt. GF Unit 12, Jl. Asia Afrika, Jakarta Selatan",
    hours: "Setiap Hari, 10.00 - 22.00 WIB",
    phone: "+62 812-0000-1001",
    whatsappNumber: "6281200001001",
    mapsUrl: "https://maps.google.com/?q=Senayan+Jakarta",
    mapEmbedQuery: "Senayan+Jakarta",
    lat: -6.2255,
    lng: 106.7995,
    highlights: [
      "Cek mata komputerisasi gratis",
      "Optical Bar & Express Fitting 30 menit",
      "Garansi penyetelan & cuci ultrasonic",
    ],
  },
  {
    id: "bdg",
    country: "Indonesia",
    city: "Bandung",
    name: "Rann Optik Braga Flagship",
    shortName: "Bandung Braga",
    address: "Jl. Braga No. 88, Sumur Bandung, Kota Bandung, Jawa Barat",
    hours: "Setiap Hari, 10.00 - 21.00 WIB",
    phone: "+62 812-0000-1002",
    whatsappNumber: "6281200001002",
    mapsUrl: "https://maps.google.com/?q=Jalan+Braga+Bandung",
    mapEmbedQuery: "Jalan+Braga+Bandung",
    lat: -6.9175,
    lng: 107.6092,
    highlights: [
      "Paket khusus pelajar & mahasiswa",
      "Konsultasi Refraksionis Optisien",
      "Pick-Up antrian cepat via kode",
    ],
  },
  {
    id: "sby",
    country: "Indonesia",
    city: "Surabaya",
    name: "Rann Optik Tunjungan Studio",
    shortName: "Surabaya Tunjungan",
    address: "Tunjungan Boulevard Lt. 1 Blok C-04, Genteng, Surabaya",
    hours: "Setiap Hari, 10.00 - 22.00 WIB",
    phone: "+62 812-0000-1003",
    whatsappNumber: "6281200001003",
    mapsUrl: "https://maps.google.com/?q=Tunjungan+Surabaya",
    mapEmbedQuery: "Tunjungan+Surabaya",
    lat: -7.2622,
    lng: 112.7383,
    highlights: [
      "Koleksi lengkap Titanium & Acetate",
      "Cek mata komputerisasi gratis",
      "Layanan servis frame seumur hidup",
    ],
  },
  {
    id: "sg",
    country: "Singapore",
    city: "Orchard",
    name: "Rann Optik Orchard Atelier",
    shortName: "Singapore Orchard",
    address: "313 Orchard Road, #02-14, Singapore 238895",
    hours: "Daily, 10.00 - 21.30 SGT",
    phone: "+65 6000 1004",
    whatsappNumber: "6560001004",
    mapsUrl: "https://maps.google.com/?q=Orchard+Road+Singapore",
    mapEmbedQuery: "Orchard+Road+Singapore",
    lat: 1.301,
    lng: 103.8384,
    highlights: [
      "Complimentary digital eye exam",
      "Same-day single vision lens lab",
      "Asian Fit titanium specialist",
    ],
  },
  {
    id: "my",
    country: "Malaysia",
    city: "Kuala Lumpur",
    name: "Rann Optik Bukit Bintang Lounge",
    shortName: "KL Bukit Bintang",
    address: "168 Jalan Bukit Bintang, Level 2 Lot 2.18, 55100 Kuala Lumpur",
    hours: "Daily, 10.00 - 22.00 MYT",
    phone: "+60 3-0000 1005",
    whatsappNumber: "60300001005",
    mapsUrl: "https://maps.google.com/?q=Bukit+Bintang+Kuala+Lumpur",
    mapEmbedQuery: "Bukit+Bintang+Kuala+Lumpur",
    lat: 3.1466,
    lng: 101.7116,
    highlights: [
      "Walk-in refraction check",
      "Bluecromic & Progressive fitting",
      "Lifetime ultrasonic cleaning",
    ],
  },
  {
    id: "jp",
    country: "Japan",
    city: "Tokyo",
    name: "Rann Optik Shibuya Lab",
    shortName: "Tokyo Shibuya",
    address: "1-23-10 Jinnan, Shibuya-ku, Tokyo 150-0041, Japan",
    hours: "Daily, 11.00 - 20.30 JST",
    phone: "+81 3-0000-1006",
    whatsappNumber: "81300001006",
    mapsUrl: "https://maps.google.com/?q=Shibuya+Tokyo",
    mapEmbedQuery: "Shibuya+Tokyo",
    lat: 35.6619,
    lng: 139.7005,
    highlights: [
      "Japanese Beta-Titanium craftsmanship",
      "Precision optometry & lens lab",
      "Global warranty support",
    ],
  },
];

export function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function buildWhatsAppUrl(params: {
  branchId: string;
  frameName?: string;
  sku?: string;
  variantName?: string;
  lensName?: string;
  intent?: "tryon" | "booking" | "stock";
}): string {
  const branch =
    BRANCHES.find((b) => b.id === params.branchId) ?? BRANCHES[0];

  let text = `Halo Admin Rann Optik ${branch.shortName}, `;
  if (params.intent === "booking") {
    text += `saya ingin booking jadwal cek mata gratis dan konsultasi frame hari ini.`;
  } else if (params.frameName) {
    text += `saya baru mencoba frame ${params.sku ? `[${params.sku}] ` : ""}${params.frameName}`;
    if (params.variantName) text += ` warna ${params.variantName}`;
    if (params.lensName) text += ` dengan opsi ${params.lensName}`;
    text += ` di website Rann Optik. Apakah stoknya tersedia untuk cek mata hari ini?`;
  } else {
    text += `saya ingin bertanya mengenai rekomendasi frame dan paket lensa Rann Optik.`;
  }

  return `https://wa.me/${branch.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
