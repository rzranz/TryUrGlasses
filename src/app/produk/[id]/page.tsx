import { notFound } from "next/navigation";
import { FRAMES } from "@/data/frames";
import ProductDetailView from "@/components/catalog/ProductDetailView";

export function generateStaticParams() {
  return FRAMES.map((frame) => ({ id: frame.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const frame = FRAMES.find((f) => f.id === id);
  if (!frame) return { title: "Produk tidak ditemukan | Rann Optik" };
  return {
    title: `${frame.name} | Rann Optik`,
    description: `${frame.name} (${frame.totalWidthMm} mm, ${frame.fitLabel}) mulai Rp ${frame.price.toLocaleString("id-ID")} di Rann Optik.`,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const frame = FRAMES.find((f) => f.id === id);
  if (!frame) {
    notFound();
  }
  return <ProductDetailView frame={frame} />;
}
