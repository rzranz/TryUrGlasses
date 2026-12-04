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
  title: "Rann Optik: Modern Eyewear & Virtual Try-On Studio",
  description:
    "Rann Optik: Solusi penglihatan modern dengan pilihan frame Asian Fit, harga paket transparan, Virtual Try-On kalibrasi milimeter, 3D WebGL 360°, dan gerai di berbagai kota & negara.",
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
