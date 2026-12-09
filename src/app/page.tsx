import { Bestsellers } from "@/components/home/bestsellers";
import { CategoryShowcase } from "@/components/home/category-showcase";
import { CustomCta } from "@/components/home/custom-cta";
import { Hero } from "@/components/home/hero";
import { Manufaktur } from "@/components/home/manufaktur";
import { Marquee } from "@/components/home/marquee";
import { SaleStrip } from "@/components/home/sale-strip";
import { Testimonials } from "@/components/home/testimonials";

import type { Metadata } from "next";
import Link from "next/link";
import { absolute,indexable,jsonLd } from "@/lib/seo";
export const metadata: Metadata = {alternates:{canonical:"/"}};
export default function HomePage() {
  return (
    <>
      {indexable && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd({"@context":"https://schema.org","@type":"WebSite",name:"Fasswerk",url:absolute("/")})}}/>}
      <Hero />
      <Marquee />
      <CategoryShowcase />
      <Bestsellers />
      <Manufaktur />
      <CustomCta />
      <SaleStrip />
      <Testimonials />
      <section className="shell py-16 border-t"><p className="eyebrow">Fassmöbel verstehen</p><h2 className="display mt-3 text-4xl">Ein Fass, viele Möglichkeiten.</h2><p className="mt-4 max-w-2xl text-muted-foreground">Welche Fassmöbel passen in Ihre Räume? Unser Ratgeber gibt Orientierung bei Möbeltyp, Material, Maßen und individueller Gestaltung.</p><Link href="/ratgeber/fassmoebel" className="mt-5 inline-block text-gold underline">Zum Fassmöbel-Ratgeber →</Link></section>
    </>
  );
}
