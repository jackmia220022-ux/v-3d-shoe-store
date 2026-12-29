import type { Metadata } from "next";
import { MODELS } from "@/lib/data";
import ProductClient from "@/components/ProductClient";

export function generateStaticParams() {
  return MODELS.map((m) => ({ slug: m.id }));
}
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const m = MODELS.find((x) => x.id === slug);
  return {
    title: m ? `${m.name} — V 3D Shoe Store` : "V — 3D Shoe Store",
    description: m ? `${m.name}. ${m.tagline} Drag it in real 3D, switch colourways, pick EU 39–46.` : undefined,
  };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProductClient slug={slug} />;
}
