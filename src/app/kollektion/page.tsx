import type { Metadata } from "next";
import Link from "next/link";
import { CatalogGrid } from "@/components/catalog-grid";
import { getCatalog } from "@/lib/shop-server";
export const metadata: Metadata = { title: "Alle Fassmöbel", description: "Entdecken Sie alle Modelle der Fasswerk-Kollektion.", alternates: { canonical: "/kollektion" } };
export default async function CollectionPage() {
  const products = await getCatalog();
  return <><section className="border-b border-border bg-gradient-to-br from-card to-background"><div className="shell py-14 sm:py-20"><nav className="text-xs text-muted-foreground" aria-label="Brotkrumen"><Link href="/" className="hover:text-gold">Start</Link> / <span aria-current="page">Kollektion</span></nav><p className="eyebrow mt-7">Die Fasswerk-Kollektion</p><h1 className="display mt-3 max-w-3xl text-[clamp(3rem,7vw,5.5rem)]">Möbel mit Charakter.</h1><p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">Von der markanten Minibar bis zum kleinen Designobjekt — entdecken Sie die Kollektion und finden Sie Ihre passende Ausführung.</p></div></section><section className="shell py-10 sm:py-16"><CatalogGrid products={products} allCategories/></section></>;
}
