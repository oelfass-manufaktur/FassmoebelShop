"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, PackageSearch, X } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { categories, formatPrice, type Product } from "@/lib/shop";

type Sort = "featured" | "price-asc" | "price-desc" | "name";
const sorts: { value: Sort; label: string }[] = [
  { value: "featured", label: "Empfohlen" },
  { value: "price-asc", label: "Preis aufsteigend" },
  { value: "price-desc", label: "Preis absteigend" },
  { value: "name", label: "Name A–Z" },
];
const normalize = (s: string) => s.toLocaleLowerCase("de-DE").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g,"ss");

export function CatalogGrid({ products, allCategories = false }: { products: Product[]; allCategories?: boolean }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<Sort>("featured");
  const [inStock, setInStock] = useState(false);
  const [maxPrice, setMaxPrice] = useState("");
  const [finish, setFinish] = useState("");
  const finishes = useMemo(() => [...new Set(products.flatMap(p => p.finishes.map(f => f.name)))].sort((a,b)=>a.localeCompare(b,"de")), [products]);
  const results = useMemo(() => {
    const terms = normalize(query.trim()).split(/\s+/).filter(Boolean);
    const filtered = products.filter(p => {
      const categoryName = categories.find(c => c.slug === p.category)?.name ?? "";
      const haystack = normalize([p.name,p.subtitle,p.shortDescription,categoryName,...p.finishes.map(f => f.name)].join(" "));
      return terms.every(t => haystack.includes(t))
        && (!category || (category === "ausverkauf" ? Boolean(p.compareAtPrice && p.compareAtPrice > p.price) : p.category === category))
        && (!inStock || p.stock > 0)
        && (!maxPrice || p.price <= Number(maxPrice))
        && (!finish || p.finishes.some(f => f.name === finish));
    });
    return [...filtered].sort((a,b) => sort === "price-asc" ? a.price-b.price : sort === "price-desc" ? b.price-a.price : sort === "name" ? a.name.localeCompare(b.name,"de") : Number(b.bestseller ?? false)-Number(a.bestseller ?? false));
  }, [products,query,category,sort,inStock,maxPrice,finish]);
  const active = Boolean(query || category || inStock || maxPrice || finish || sort !== "featured");
  function reset() { setQuery("");setCategory("");setSort("featured");setInStock(false);setMaxPrice("");setFinish(""); }
  return <div className="space-y-7">
    <div className="catalog-toolbar rounded-xl border bg-card p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold"><SlidersHorizontal className="size-4 text-gold" aria-hidden="true"/>Kollektion filtern</div>
        {active && <button onClick={reset} className="focus-ring flex items-center gap-1.5 rounded-md text-xs text-gold hover:underline"><X className="size-3.5" aria-hidden="true"/>Filter zurücksetzen</button>}
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="grid gap-1.5 text-xs text-muted-foreground lg:col-span-2">Suche<div className="flex items-center gap-2 rounded-md border bg-background px-3"><Search className="size-4 shrink-0 text-steel" aria-hidden="true"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Modell, Material oder Farbe…" type="search" className="min-w-0 w-full bg-transparent py-3 text-sm text-foreground outline-none"/></div></label>
        {allCategories && <label className="grid gap-1.5 text-xs text-muted-foreground">Kategorie<select value={category} onChange={e=>setCategory(e.target.value)} className="rounded-md border bg-background p-3 text-sm text-foreground"><option value="">Alle Kategorien</option>{categories.map(c=><option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>}
        <label className="grid gap-1.5 text-xs text-muted-foreground">Sortierung<select value={sort} onChange={e=>setSort(e.target.value as Sort)} className="rounded-md border bg-background p-3 text-sm text-foreground">{sorts.map(s=><option key={s.value} value={s.value}>{s.label}</option>)}</select></label>
        <label className="grid gap-1.5 text-xs text-muted-foreground">Preis bis<select value={maxPrice} onChange={e=>setMaxPrice(e.target.value)} className="rounded-md border bg-background p-3 text-sm text-foreground"><option value="">Alle Preise</option>{[150,300,500,1000,1500,2500].map(n=><option key={n} value={n}>{formatPrice(n)}</option>)}</select></label>
        <label className="grid gap-1.5 text-xs text-muted-foreground">Ausführung<select value={finish} onChange={e=>setFinish(e.target.value)} className="min-w-0 rounded-md border bg-background p-3 text-sm text-foreground"><option value="">Alle Ausführungen</option>{finishes.map(f=><option key={f}>{f}</option>)}</select></label>
        <label className="flex items-center gap-2 self-end rounded-md border bg-background p-3 text-sm"><input type="checkbox" checked={inStock} onChange={e=>setInStock(e.target.checked)} className="size-4 accent-[#d3aa61]"/>Nur verfügbare Modelle</label>
      </div>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2"><p aria-live="polite" className="text-sm text-muted-foreground"><strong className="text-foreground">{results.length}</strong> {results.length === 1 ? "Modell" : "Modelle"} gefunden</p>{!allCategories&&<Link href="/kollektion" className="focus-ring rounded text-sm text-gold hover:underline">Gesamte Kollektion ansehen →</Link>}</div>
    {results.length ? <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">{results.map((p,i)=><ProductCard key={p.slug} product={p} ratio="portrait" priority={i<2}/>)}</div> : <div className="rounded-xl border border-dashed py-16 text-center"><PackageSearch className="mx-auto size-9 text-gold" aria-hidden="true"/><h2 className="display mt-4 text-3xl">Keine passenden Möbel gefunden</h2><p className="mt-2 text-sm text-muted-foreground">Versuchen Sie einen anderen Suchbegriff oder entfernen Sie Filter.</p><button onClick={reset} className="mt-5 rounded-md bg-gold px-5 py-3 text-sm font-semibold text-primary-foreground">Alle Modelle anzeigen</button></div>}
  </div>;
}
