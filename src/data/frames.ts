export type FrameShape =
  | "round"
  | "square"
  | "cat-eye"
  | "aviator"
  | "geometric"
  | "clip-on"
  | "browline"
  | "oval";

export type FaceShape = "Bulat" | "Oval" | "Kotak" | "Diamond";

export type PackageTier = "pelajar" | "daily" | "executive";

export type LensTypeId =
  | "standar"
  | "blueray"
  | "photochromic"
  | "bluecromic"
  | "progressive";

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
  shape: FrameShape;
  shapeLabel: string;
  price: number;
  packageTier: PackageTier;
  packageLabel: string;
  rating: number;
  reviewCount: number;
  faceShapes: FaceShape[];
  dimensions: {
    lensWidth: number;
    bridge: number;
    temple: number;
    weightGrams: number;
  };
  material: string;
  variants: FrameVariant[];
  inStock: boolean;
  badge?: string;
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
  id: "mim" | "jatos";
  name: string;
  shortName: string;
  address: string;
  hours: string;
  phone: string;
  whatsappNumber: string;
  mapsUrl: string;
  highlights: string[];
}

export const LENS_OPTIONS: LensOption[] = [
  {
    id: "standar",
    name: "Lensa Standar Anti-Refleksi",
    shortName: "Standar",
    extraPrice: 0,
    tagline: "Jernih & ringan untuk aktivitas harian",
    description:
      "Lensa Single Vision dengan lapisan multi-coating anti-silau standar. Sudah termasuk dalam paket dasar frame JH Optik.",
    bestFor: "Pemakaian santai & membaca buku",
    uvProtection: "UV 380",
    blueLightBlock: "15%",
    tintColor: "#e8f8fa",
    tintOpacity: 0.08,
    outdoorTintColor: "#e8f8fa",
    outdoorTintOpacity: 0.08,
  },
  {
    id: "blueray",
    name: "Lensa Blueray (Anti-Radiasi Layar)",
    shortName: "Blueray",
    extraPrice: 120000,
    tagline: "Redam sinar biru laptop & smartphone",
    description:
      "Menyaring sinar biru berenergi tinggi dari layar monitor dan HP agar mata tidak cepat lelah, kering, atau perih saat lembur.",
    bestFor: "Mahasiswa, programmer, & pekerja kantoran",
    uvProtection: "UV 400",
    blueLightBlock: "90%",
    tintColor: "#1dd8e1",
    tintOpacity: 0.12,
    outdoorTintColor: "#1dd8e1",
    outdoorTintOpacity: 0.14,
  },
  {
    id: "photochromic",
    name: "Lensa Photochromic (Adaptif UV)",
    shortName: "Photochromic",
    extraPrice: 175000,
    tagline: "Bening di dalam ruangan, gelap otomatis di bawah matahari",
    description:
      "Berubah warna menjadi gelap seketika saat terkena sinar UV matahari di luar ruangan, melindungi mata dari silau tanpa perlu ganti sunglasses.",
    bestFor: "Pengendara motor & aktivitas outdoor",
    uvProtection: "UV 400 (100%)",
    blueLightBlock: "35%",
    tintColor: "#d9e2e5",
    tintOpacity: 0.1,
    outdoorTintColor: "#161c20",
    outdoorTintOpacity: 0.62,
  },
  {
    id: "bluecromic",
    name: "Lensa Bluecromic (2-in-1 Terbaik)",
    shortName: "Bluecromic",
    extraPrice: 245000,
    tagline: "Perlindungan ganda: Anti-Radiasi Layar + Adaptif UV",
    description:
      "Pilihan paling favorit pelanggan JH Optik. Menggabungkan filter anti-radiasi sinar biru di depan layar dan transisi gelap otomatis saat di luar ruangan.",
    bestFor: "Mobilitas tinggi: kuliah, kerja layar, & berkendara",
    uvProtection: "UV 400 (100%)",
    blueLightBlock: "95%",
    tintColor: "#1dd8e1",
    tintOpacity: 0.13,
    outdoorTintColor: "#121a1e",
    outdoorTintOpacity: 0.68,
  },
  {
    id: "progressive",
    name: "Lensa Progressive (Jauh & Dekat)",
    shortName: "Progressive",
    extraPrice: 450000,
    tagline: "Fokus mulus jarak jauh, menengah, hingga baca tanpa garis batas",
    description:
      "Dirancang presisi untuk usia 40+ agar dapat melihat jelas di segala jarak tanpa perlu lepas-pasang kacamata baca.",
    bestFor: "Usia 40+ & eksekutif aktif",
    uvProtection: "UV 400",
    blueLightBlock: "70%",
    tintColor: "#e6f5f7",
    tintOpacity: 0.1,
    outdoorTintColor: "#253136",
    outdoorTintOpacity: 0.22,
  },
];

export const FRAMES: EyewearFrame[] = [
  {
    id: "jh-01-kama-round",
    sku: "JH-01",
    name: "Kama Round — Titanium",
    tagline: "Siluet bulat minimalis ultra-ringan 11 gram",
    shape: "round",
    shapeLabel: "Round",
    price: 295000,
    packageTier: "pelajar",
    packageLabel: "Paket Pelajar",
    rating: 5.0,
    reviewCount: 148,
    faceShapes: ["Kotak", "Diamond", "Oval"],
    dimensions: {
      lensWidth: 49,
      bridge: 20,
      temple: 145,
      weightGrams: 11,
    },
    material: "Beta-Titanium Ringan + Nosepad Silikon Medis",
    variants: [
      {
        id: "carbon",
        name: "Carbon Matte",
        frameHex: "#15191d",
        accentHex: "#4d565e",
        materialType: "matte",
      },
      {
        id: "silver",
        name: "Brushed Silver",
        frameHex: "#a8b2ba",
        accentHex: "#dce3e8",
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
    badge: "Best Seller",
    description:
      "Frame bulat klasik dengan gagang beta-titanium lentur yang tidak menekan pelipis. Ideal untuk melembutkan garis rahang tegas pada wajah kotak maupun diamond.",
  },
  {
    id: "jh-02-arka-square",
    sku: "JH-02",
    name: "Arka Square — Acetate",
    tagline: "Garis tegas arsitektural untuk struktur wajah seimbang",
    shape: "square",
    shapeLabel: "Square",
    price: 365000,
    packageTier: "daily",
    packageLabel: "Daily Work",
    rating: 4.9,
    reviewCount: 112,
    faceShapes: ["Bulat", "Oval"],
    dimensions: {
      lensWidth: 52,
      bridge: 19,
      temple: 145,
      weightGrams: 19,
    },
    material: "Premium Cellulose Acetate + Engsel Pegas",
    variants: [
      {
        id: "onyx",
        name: "Onyx Gloss",
        frameHex: "#0f1215",
        accentHex: "#2e3438",
        materialType: "glossy",
      },
      {
        id: "tortoise",
        name: "Espresso Tortoise",
        frameHex: "#4a2c18",
        accentHex: "#8c5730",
        materialType: "glossy",
      },
      {
        id: "crystal",
        name: "Clear Smoke",
        frameHex: "#8d9aa3",
        accentHex: "#c9d4db",
        materialType: "crystal",
      },
    ],
    inStock: true,
    badge: "Favorit Kantor",
    description:
      "Sudut geometris presisi yang memberi definisi proporsional pada wajah bulat dan oval. Dilengkapi engsel pegas ergonomis untuk kenyamanan kerja 8+ jam.",
  },
  {
    id: "jh-03-vela-cateye",
    sku: "JH-03",
    name: "Vela Cat-Eye — Studio",
    tagline: "Aksen sudut naik modern yang mengangkat ekspresi wajah",
    shape: "cat-eye",
    shapeLabel: "Cat-Eye",
    price: 395000,
    packageTier: "daily",
    packageLabel: "Daily Work",
    rating: 4.9,
    reviewCount: 89,
    faceShapes: ["Bulat", "Diamond", "Kotak"],
    dimensions: {
      lensWidth: 51,
      bridge: 18,
      temple: 142,
      weightGrams: 17,
    },
    material: "Japanese Bio-Acetate Ringan",
    variants: [
      {
        id: "ink",
        name: "Carbon Ink",
        frameHex: "#14181c",
        accentHex: "#1dd8e1",
        materialType: "glossy",
      },
      {
        id: "burgundy",
        name: "Deep Wine",
        frameHex: "#541b28",
        accentHex: "#8e3549",
        materialType: "glossy",
      },
      {
        id: "sand",
        name: "Warm Crystal",
        frameHex: "#b8a898",
        accentHex: "#dfd5c9",
        materialType: "crystal",
      },
    ],
    inStock: true,
    description:
      "Siluet cat-eye halus yang tetap profesional untuk ruang rapat maupun kuliah. Menyeimbangkan pipi chubby dan menonjolkan tulang pipi secara natural.",
  },
  {
    id: "jh-04-aero-aviator",
    sku: "JH-04",
    name: "Aero Aviator — Double Bar",
    tagline: "Double-bridge ikonik berbahan stainless medis anti-karat",
    shape: "aviator",
    shapeLabel: "Aviator",
    price: 485000,
    packageTier: "executive",
    packageLabel: "Executive",
    rating: 5.0,
    reviewCount: 64,
    faceShapes: ["Oval", "Kotak", "Diamond"],
    dimensions: {
      lensWidth: 54,
      bridge: 17,
      temple: 148,
      weightGrams: 15,
    },
    material: "Surgical Stainless Steel + Titanium Bridge",
    variants: [
      {
        id: "gunmetal",
        name: "Gunmetal Gray",
        frameHex: "#3b4248",
        accentHex: "#717c85",
        materialType: "metallic",
      },
      {
        id: "gold",
        name: "Satin Gold",
        frameHex: "#bfa065",
        accentHex: "#e6cf9b",
        materialType: "metallic",
      },
      {
        id: "black",
        name: "Stealth Black",
        frameHex: "#111417",
        accentHex: "#3a4147",
        materialType: "matte",
      },
    ],
    inStock: true,
    badge: "Cocok Progressive",
    description:
      "Bidang lensa luas yang sangat nyaman dipadukan dengan lensa Bluecromic maupun Progressive. Ringan, kokoh, dan memberikan kesan karismatik.",
  },
  {
    id: "jh-05-hexa-geometric",
    sku: "JH-05",
    name: "Hexa Geometric — Slim",
    tagline: "Segi enam tipis berkarakter untuk gaya editorial",
    shape: "geometric",
    shapeLabel: "Geometric",
    price: 315000,
    packageTier: "pelajar",
    packageLabel: "Paket Pelajar",
    rating: 4.8,
    reviewCount: 97,
    faceShapes: ["Bulat", "Oval"],
    dimensions: {
      lensWidth: 50,
      bridge: 19,
      temple: 145,
      weightGrams: 12,
    },
    material: "Ultra-Slim Alloy Anti-Alergi",
    variants: [
      {
        id: "silver-teal",
        name: "Silver Slate",
        frameHex: "#8c969e",
        accentHex: "#1dd8e1",
        materialType: "metallic",
      },
      {
        id: "matte-black",
        name: "Matte Carbon",
        frameHex: "#161a1e",
        accentHex: "#464f57",
        materialType: "matte",
      },
      {
        id: "rose",
        name: "Muted Bronze",
        frameHex: "#9b725e",
        accentHex: "#c9a08c",
        materialType: "metallic",
      },
    ],
    inStock: true,
    description:
      "Bingkai poligonal tipis yang unik tanpa terlihat berlebihan. Sangat populer di kalangan mahasiswa Jatinangor karena ringan dan pas untuk lensa minus tinggi.",
  },
  {
    id: "jh-06-solis-clipon",
    sku: "JH-06",
    name: "Solis Clip-On — 2-in-1",
    tagline: "Frame harian + klip magnetik Polarized dalam 1 detik",
    shape: "clip-on",
    shapeLabel: "Clip-On",
    price: 445000,
    packageTier: "daily",
    packageLabel: "Daily Work",
    rating: 5.0,
    reviewCount: 134,
    faceShapes: ["Bulat", "Oval", "Kotak"],
    dimensions: {
      lensWidth: 53,
      bridge: 18,
      temple: 146,
      weightGrams: 16,
    },
    material: "TR90 Fleksibel + Klip Magnetik UV400 Polarized",
    variants: [
      {
        id: "matte-ink",
        name: "Carbon + Smoke Clip",
        frameHex: "#111519",
        accentHex: "#1dd8e1",
        materialType: "matte",
      },
      {
        id: "navy",
        name: "Deep Navy + Polarized",
        frameHex: "#162a3d",
        accentHex: "#3c5f7d",
        materialType: "matte",
      },
    ],
    inStock: true,
    badge: "Gratis Klip Polarized",
    description:
      "Solusi praktis bagi pengendara: cukup tempelkan klip magnetik saat terik matahari dan lepaskan kembali saat masuk ruangan. Bahan TR90 anti-patah.",
  },
  {
    id: "jh-07-nara-browline",
    sku: "JH-07",
    name: "Nara Browline — Classic",
    tagline: "Kombinasi alis acetate tegas dan rim logam bawah elegan",
    shape: "browline",
    shapeLabel: "Browline",
    price: 520000,
    packageTier: "executive",
    packageLabel: "Executive",
    rating: 4.9,
    reviewCount: 73,
    faceShapes: ["Oval", "Diamond", "Bulat"],
    dimensions: {
      lensWidth: 51,
      bridge: 20,
      temple: 145,
      weightGrams: 18,
    },
    material: "Hybrid Acetate + Titanium Lower Rim",
    variants: [
      {
        id: "black-silver",
        name: "Carbon & Silver",
        frameHex: "#121619",
        accentHex: "#b8c2ca",
        materialType: "glossy",
      },
      {
        id: "black-gold",
        name: "Carbon & Gold",
        frameHex: "#121619",
        accentHex: "#cca968",
        materialType: "glossy",
      },
    ],
    inStock: true,
    description:
      "Desain half-rim berwibawa yang membingkai area alis dengan rapi. Cocok untuk tampilan profesional sekaligus nyaman untuk lensa minus maupun progressive.",
  },
  {
    id: "jh-08-luma-oval",
    sku: "JH-08",
    name: "Luma Oval — Crystal",
    tagline: "Ringan, bersih, dan pas untuk wajah kecil hingga sedang",
    shape: "oval",
    shapeLabel: "Oval",
    price: 275000,
    packageTier: "pelajar",
    packageLabel: "Paket Pelajar",
    rating: 4.8,
    reviewCount: 105,
    faceShapes: ["Kotak", "Diamond"],
    dimensions: {
      lensWidth: 48,
      bridge: 19,
      temple: 142,
      weightGrams: 13,
    },
    material: "TR90 Transparan Grade Optik",
    variants: [
      {
        id: "frost",
        name: "Crystal Clear",
        frameHex: "#adb7bf",
        accentHex: "#e3eaef",
        materialType: "crystal",
      },
      {
        id: "graphite",
        name: "Graphite Matte",
        frameHex: "#2e3438",
        accentHex: "#656565",
        materialType: "matte",
      },
      {
        id: "teal-tint",
        name: "Mist Teal",
        frameHex: "#3a7d84",
        accentHex: "#1dd8e1",
        materialType: "crystal",
      },
    ],
    inStock: true,
    description:
      "Frame oval proporsional dengan jembatan hidung ramah profil wajah Asia (tidak mudah melorot). Harga jujur sudah termasuk lensa anti-refleksi.",
  },
];

export const BRANCHES: StoreBranch[] = [
  {
    id: "mim",
    name: "JH OPTIK — Metro Indah Mall (MIM) Bandung",
    shortName: "Cabang MIM Bandung",
    address:
      "Metro Indah Mall (MIM), Lantai GF Blok A-18, Jl. Soekarno Hatta No. 590, Sekejati, Buahbatu, Bandung",
    hours: "Setiap Hari, 10.00 – 21.00 WIB",
    phone: "0812-2345-8810",
    whatsappNumber: "6281223458810",
    mapsUrl: "https://maps.google.com/?q=Metro+Indah+Mall+Bandung",
    highlights: [
      "Cek Mata Komputerisasi Gratis",
      "Garansi Penyetelan & Cuci Ultrasonic",
      "Lensa Single Vision Selesai 30 Menit",
    ],
  },
  {
    id: "jatos",
    name: "JH OPTIK — Jatinangor Town Square (JATOS)",
    shortName: "Cabang JATOS Sumedang",
    address:
      "Jatinangor Town Square (JATOS), Lantai LG Blok B-09, Jl. Raya Jatinangor No. 150, Cikeruh, Sumedang",
    hours: "Setiap Hari, 10.00 – 21.00 WIB",
    phone: "0812-2345-8820",
    whatsappNumber: "6281223458820",
    mapsUrl: "https://maps.google.com/?q=Jatinangor+Town+Square",
    highlights: [
      "Promo Khusus Kartu Pelajar & Mahasiswa",
      "Konsultasi Refraksionis Berlisensi",
      "Stok Lengkap Paket Bluecromic & Clip-On",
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
  branchId: "mim" | "jatos";
  frameName?: string;
  sku?: string;
  variantName?: string;
  lensName?: string;
  intent?: "tryon" | "booking" | "stock";
}): string {
  const branch =
    BRANCHES.find((b) => b.id === params.branchId) ?? BRANCHES[0];

  let text = `Halo Admin JH Optik ${branch.shortName}, `;
  if (params.intent === "booking") {
    text += `saya ingin booking jadwal cek mata gratis dan konsultasi frame hari ini.`;
  } else if (params.frameName) {
    text += `saya baru mencoba frame *${params.sku ? `[${params.sku}] ` : ""}${params.frameName}*`;
    if (params.variantName) text += ` warna *${params.variantName}*`;
    if (params.lensName) text += ` dengan opsi *${params.lensName}*`;
    text += ` di website JH Optik. Apakah stoknya tersedia untuk cek mata hari ini?`;
  } else {
    text += `saya ingin bertanya mengenai rekomendasi frame dan paket lensa JH Optik.`;
  }

  return `https://wa.me/${branch.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
