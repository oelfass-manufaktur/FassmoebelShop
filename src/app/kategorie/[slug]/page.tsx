import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { CatalogGrid } from "@/components/catalog-grid";
import {
  categories,
  getCategory,
} from "@/lib/shop";

import { getCatalog } from "@/lib/shop-server";
import { absolute,breadcrumbs,indexable,jsonLd } from "@/lib/seo";

export function generateStaticParams() {
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategory(slug);
  if (!cat) return {};
  const items=(await getCatalog()).filter(p=>cat.slug==="ausverkauf"?Boolean(p.compareAtPrice&&p.compareAtPrice>p.price):p.category===cat.slug);
  return {
    title: `${cat.name} aus Ölfässern`,
    robots: {index:indexable&&items.length>0,follow:indexable},
    twitter:{card:"summary_large_image",images:[cat.image]},
    description: cat.description,
    alternates: { canonical: `/kategorie/${cat.slug}` },
    openGraph: {
      type: "website",
      title: `${cat.name} — Fasswerk`,
      description: cat.description,
      images: [{ url: cat.image, alt: cat.name }],
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = getCategory(slug);
  if (!category) notFound();

  const items = (await getCatalog()).filter(p => slug === "ausverkauf" ? typeof p.compareAtPrice === "number" : p.category === slug);
  const isSale = category.slug === "ausverkauf";

  return (
    <>
      {indexable && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd([breadcrumbs([{name:"Start",path:"/"},{name:category.name,path:`/kategorie/${slug}`}]),{"@context":"https://schema.org","@type":"ItemList",itemListElement:items.map((p,i)=>({"@type":"ListItem",position:i+1,url:absolute(`/produkt/${p.slug}`)}))}])}}/>}
      {/* Kategorie-Kopf */}
      <section className="relative isolate overflow-hidden border-b border-border">
        {/* PLACEHOLDER IMAGE — KI-generiert, vor Livegang ersetzen.
            Rechts angeschnitten, damit links Platz für die Typografie bleibt. */}
        <Image
          src={category.image}
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover object-[75%_35%] opacity-70 lg:object-[70%_30%]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[linear-gradient(95deg,rgba(9,8,7,0.97)_0%,rgba(9,8,7,0.9)_42%,rgba(9,8,7,0.55)_72%,rgba(9,8,7,0.75)_100%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-background to-transparent"
        />

        <div className="shell pb-14 pt-12 sm:pb-16 sm:pt-16">
          <nav aria-label="Brotkrumen">
            <ol className="flex items-center gap-1.5 text-xs text-steel">
              <li>
                <Link
                  href="/"
                  className="focus-ring rounded-sm transition-colors hover:text-foreground"
                >
                  Start
                </Link>
              </li>
              <ChevronRight className="size-3.5" aria-hidden="true" />
              <li aria-current="page" className="text-muted-foreground">
                {category.name}
              </li>
            </ol>
          </nav>

          <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p
                className={
                  isSale
                    ? "text-[0.6875rem] font-medium uppercase tracking-[0.22em] text-rust"
                    : "eyebrow"
                }
              >
                {category.tagline}
              </p>
              <h1 className="display mt-4 text-[clamp(2.5rem,7vw,5rem)] text-foreground">
                {category.name}
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                {category.description}
              </p>
            </div>

            <p className="tnum shrink-0 text-xs uppercase tracking-[0.18em] text-steel">
              {items.length} {items.length === 1 ? "Modell" : "Modelle"}
            </p>
          </div>
        </div>
      </section>

      {/* Raster */}
      <section className="shell py-14 sm:py-20">
        <CatalogGrid products={items} />
      </section>

      {/* Weitere Kategorien */}
      <section className="border-t border-border py-14 sm:py-20">
        <div className="shell">
          <h2 className="eyebrow">Weiter stöbern</h2>
          <div className="mt-6 flex flex-wrap gap-3">
            {categories
              .filter((c) => c.slug !== category.slug)
              .map((c) => (
                <Link
                  key={c.slug}
                  href={`/kategorie/${c.slug}`}
                  data-reveal
                  className="focus-ring rounded-sm border border-border px-5 py-3 text-sm text-muted-foreground transition-colors hover:border-gold/50 hover:text-foreground"
                >
                  {c.name}
                </Link>
              ))}
          </div>
        </div>
      </section>
    </>
  );
}

