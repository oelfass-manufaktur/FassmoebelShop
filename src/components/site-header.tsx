"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { Menu, ShoppingBag, X } from "lucide-react";
import { Wordmark } from "@/components/brand-mark";
import { SearchDialog } from "@/components/search-dialog";
import { useCart } from "@/components/cart/cart-provider";
import { categories } from "@/lib/shop";
import { cn } from "@/lib/utils";

const categoryNav = categories.map((c) => ({
  href: `/kategorie/${c.slug}`,
  label: c.name,
  slug: c.slug,
  tagline: c.tagline,
  image: c.image,

}));

export function SiteHeader() {
  const pathname = usePathname();
  const cart = useCart();
  const navItems = categoryNav.map(item=>({...item,count:cart.products.filter(p=>item.slug==="ausverkauf" ? Boolean(p.compareAtPrice && p.compareAtPrice>p.price) : p.category===item.slug).length}));
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  // Welches Mega-Menü offen ist. Bewusst State statt reinem CSS-:hover: so wird
  // das Vorschaubild erst beim Öffnen geladen und nicht auf jeder Seite mit.
  const [openNav, setOpenNav] = useState<string | null>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const firstPulse = useRef(true);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const close = (e: KeyboardEvent) => { if(e.key === "Escape") { setOpenNav(null); setMobileOpen(false); } };
    window.addEventListener("keydown",close);
    return () => window.removeEventListener("keydown",close);
  },[]);

  // Sperrt den Body-Scroll, solange das Mobile-Menü offen ist.
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Warenkorb-Badge pulsiert beim Hinzufügen.
  useEffect(() => {
    if (firstPulse.current) {
      firstPulse.current = false;
      return;
    }
    if (!badgeRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      badgeRef.current,
      { scale: 1 },
      { scale: 1.45, duration: 0.16, yoyo: true, repeat: 1, ease: "power2.out" },
    );
  }, [cart.addPulse]);

  return (
    <>
      {/* Ankündigungsleiste */}
      <div className="relative z-50 border-b border-border/60 bg-[#080706]">
        <div className="shell flex h-9 items-center justify-center overflow-hidden">
          {/* Mobil nur die konversionsrelevanteste Aussage, sonst bricht die Zeile ab. */}
          <p className="text-[0.6875rem] uppercase tracking-[0.2em] text-muted-foreground sm:hidden">
            Versandkostenfrei ab 500&nbsp;€
          </p>
          <p className="hidden text-[0.6875rem] uppercase tracking-[0.2em] text-muted-foreground sm:block">
            Handgefertigt in Deutschland
            <span className="mx-3 text-gold/40">/</span>
            Versandkostenfrei ab 500&nbsp;€
            <span className="mx-3 hidden text-gold/40 md:inline">/</span>
            <span className="hidden md:inline">Jedes Fass ein Unikat</span>
          </p>
        </div>
      </div>

      <a
        href="#main"
        className="focus-ring sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-sm focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
      >
        Zum Inhalt springen
      </a>

      <header
        className={cn(
          "sticky top-0 z-50 w-full transition-[background-color,border-color,backdrop-filter] duration-300",
          // Bei offenem Mobile-Menü deckend, sonst schimmert das Hero-Bild durch.
          mobileOpen
            ? "border-b border-border bg-[#0a0908]"
            : scrolled
              ? "border-b border-border bg-background/85 backdrop-blur-xl"
              : "border-b border-transparent bg-transparent",
        )}
      >
        <div className="shell flex h-[4.5rem] items-center justify-between gap-6">
          <Link href="/" className="focus-ring shrink-0 rounded-sm">
            <Wordmark />
            <span className="sr-only">Fasswerk Manufaktur — zur Startseite</span>
          </Link>

          <nav aria-label="Hauptnavigation" className="hidden lg:block">
            <ul className="flex items-center gap-0">
              <li><Link href="/kollektion" aria-current={pathname==="/kollektion"?"page":undefined} className="focus-ring flex h-[4.5rem] items-center px-2 text-[0.8125rem] font-semibold text-gold">Alle Möbel</Link></li>
              {navItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <li
                    key={item.href}
                    className="group/nav static"
                    onMouseEnter={() => setOpenNav(item.slug)}
                    onMouseLeave={() => setOpenNav(null)}
                    onFocus={() => setOpenNav(item.slug)}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                        setOpenNav(null);
                      }
                    }}
                  >
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "focus-ring relative flex h-[4.5rem] items-center px-2.5 text-[0.8125rem] font-medium tracking-wide transition-colors",
                        item.slug === "ausverkauf"
                          ? "text-rust hover:text-[#e07b45]"
                          : active
                            ? "text-gold"
                            : "text-muted-foreground hover:text-foreground",
                      )}
                    >
                      {item.label}
                      <span
                        className={cn(
                          "absolute inset-x-3 bottom-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/nav:scale-x-100",
                          active && "scale-x-100",
                        )}
                      />
                    </Link>

                    {/* Mega-Menü-Vorschau */}
                    <div
                      className={cn(
                        "absolute inset-x-0 top-full z-40 border-y border-border bg-[#0c0a08]/97 backdrop-blur-xl transition-[opacity,visibility] duration-200",
                        openNav === item.slug
                          ? "visible opacity-100"
                          : "invisible opacity-0",
                      )}
                    >
                      <div className="shell grid grid-cols-[minmax(0,1fr)_20rem] items-center gap-10 py-8">
                        <div>
                          <p className="eyebrow">{item.label}</p>
                          <p className="mt-3 max-w-xl font-display text-3xl text-foreground">
                            {item.tagline}
                          </p>
                          <p className="mt-4 text-sm text-muted-foreground">
                            {item.count}{" "}
                            {item.count === 1 ? "Modell" : "Modelle"} verfügbar
                            — jedes Stück in Handarbeit gefertigt.
                          </p>
                          <span className="mt-5 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-gold">
                            Kategorie ansehen
                            <span aria-hidden="true">→</span>
                          </span>
                        </div>
                        <div className="relative aspect-4/3 overflow-hidden rounded-sm border border-border bg-card">
                          {/* PLACEHOLDER IMAGE — KI-generiert, vor Livegang ersetzen.
                              Erst rendern, wenn das Menü offen ist. */}
                          {openNav === item.slug && (
                            <Image
                              src={item.image}
                              alt=""
                              fill
                              sizes="320px"
                              className="object-cover"
                            />
                          )}
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
              <li>
                <Link
                  href="/sonderanfertigung"
                  aria-current={pathname === "/sonderanfertigung" ? "page" : undefined}
                  className={cn(
                    "focus-ring relative flex h-[4.5rem] items-center px-2.5 text-[0.8125rem] font-medium tracking-wide transition-colors",
                    pathname === "/sonderanfertigung"
                      ? "text-gold"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  Maßanfertigung
                  <span
                    className={cn(
                      "absolute inset-x-3 bottom-0 h-px origin-left scale-x-0 bg-gold transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
                      pathname === "/sonderanfertigung" && "scale-x-100",
                    )}
                  />
                </Link>
              </li>
            </ul>
          </nav>

          <div className="flex items-center gap-1">
            <SearchDialog />

            <button
              type="button"
              onClick={cart.open}
              aria-label={`Warenkorb öffnen, ${cart.count} ${cart.count === 1 ? "Artikel" : "Artikel"}`}
              className="focus-ring relative flex size-10 cursor-pointer items-center justify-center rounded-sm text-foreground transition-colors hover:bg-secondary"
            >
              <ShoppingBag className="size-[1.15rem]" aria-hidden="true" />
              {cart.ready && cart.count > 0 && (
                <span
                  ref={badgeRef}
                  className="tnum absolute -right-0.5 -top-0.5 flex min-w-[1.15rem] items-center justify-center rounded-full bg-gold px-1 text-[0.625rem] font-bold leading-[1.15rem] text-primary-foreground"
                >
                  {cart.count}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? "Menü schließen" : "Menü öffnen"}
              aria-expanded={mobileOpen}
              className="focus-ring flex size-10 cursor-pointer items-center justify-center rounded-sm text-foreground transition-colors hover:bg-secondary lg:hidden"
            >
              {mobileOpen ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <Menu className="size-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile-Navigation */}
      <div
        className={cn(
          "fixed inset-x-0 bottom-0 top-[calc(4.5rem+2.25rem)] z-40 bg-[#0a0908] transition-[opacity,visibility] duration-200 lg:hidden",
          mobileOpen ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <nav aria-label="Mobile Navigation" className="shell py-6">
          <ul className="divide-y divide-border">
            <li><Link href="/kollektion" onClick={()=>setMobileOpen(false)} className="focus-ring block py-5 font-display text-2xl text-gold">Alle Möbel entdecken</Link></li>
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="focus-ring flex items-center justify-between gap-4 py-5"
                >
                  <span>
                    <span
                      className={cn(
                        "block font-display text-2xl",
                        item.slug === "ausverkauf" ? "text-rust" : "text-foreground",
                      )}
                    >
                      {item.label}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {item.tagline}
                    </span>
                  </span>
                  <span className="tnum text-xs text-steel">{item.count}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8 grid grid-cols-2 gap-3">
            <Link
              href="/#manufaktur"
              onClick={() => setMobileOpen(false)}
              className="focus-ring flex h-12 items-center justify-center rounded-sm border border-border text-center text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-foreground"
            >
              Die Manufaktur
            </Link>
            <Link
              href="/sonderanfertigung"
              onClick={() => setMobileOpen(false)}
              className="focus-ring flex h-12 items-center justify-center rounded-sm border border-gold/40 bg-gold/5 text-center text-[0.6875rem] font-semibold uppercase tracking-[0.14em] text-gold"
            >
              Maßanfertigung
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
}
