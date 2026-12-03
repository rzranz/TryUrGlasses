import type { Metadata } from "next";
import { Jost, Poppins, Cabin } from "next/font/google";
import "./globals.css";

const jost = Jost({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-jost-google",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-poppins-google",
  display: "swap",
});

const cabin = Cabin({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-cabin-google",
  display: "swap",
});

export const metadata: Metadata = {
  title: "JH OPTIK — Virtual Try-On & 3D Interactive Eyewear Showroom",
  description:
    "Solusi penglihatan akurat dengan pilihan frame stylish, harga jujur, fitur Virtual Try-On AR, 3D interaktif, dan pemeriksaan mata profesional di MIM Bandung & JATOS.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${jost.variable} ${poppins.variable} ${cabin.variable}`}
    >
      <body className="bg-pure-white text-carbon-ink antialiased selection:bg-signal-teal selection:text-carbon-ink">
        {children}
      </body>
    </html>
  );
}
