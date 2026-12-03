import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter-google",
  display: "swap",
});

export const metadata: Metadata = {
  title: "JH OPTIK — Kacamata dan Softlens Center | Virtual Try-On & 3D Studio",
  description:
    "JH Optik (JH Moriska) — Solusi penglihatan akurat dengan pilihan frame stylish, harga jujur, Virtual Try-On AR, 3D interaktif, dan pemeriksaan mata profesional di MIM Bandung & JATOS.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="bg-paper text-primary-ink antialiased selection:bg-electric-blue selection:text-paper">
        {children}
      </body>
    </html>
  );
}
