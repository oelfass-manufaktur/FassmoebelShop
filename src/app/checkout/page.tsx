"use client";
import { useState, useRef, type FormEvent } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart/cart-provider";
import { formatPrice } from "@/lib/shop";
const fields = [
 ["firstName","Vorname","given-name"],["lastName","Nachname","family-name"],["email","E-Mail","email"],["street","Straße und Hausnummer","street-address"],["zip","Postleitzahl","postal-code"],["city","Ort","address-level2"]
];
export default function Checkout() {
 const cart = useCart();
 const requestId = useRef("");
 const [busy,setBusy] = useState(false);
 const [error,setError] = useState("");
 async function submit(e:FormEvent<HTMLFormElement>) {
  e.preventDefault();
  if (busy) return;
  setBusy(true); setError("");
  if (!requestId.current) requestId.current=crypto.randomUUID();
  const customer=Object.fromEntries(new FormData(e.currentTarget));
  try {
   const response=await fetch("/api/shop/checkout",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({requestId:requestId.current,customer,lines:cart.lines.map(({slug,finish,qty})=>({slug,finish,qty})),expectedCents:Math.round(cart.total*100)})});
   const result=await response.json();
   if (!response.ok) throw new Error(result.error);
   window.location.assign(result.approvalUrl);
  } catch(e) {setError(e instanceof Error ? e.message : "Verbindung fehlgeschlagen.");setBusy(false);}
 }
 return <section className="shell py-16">
 <p className="eyebrow">Fasswerk · Testumgebung</p><h1 className="display mt-3 text-5xl">Zur Kasse</h1>
 <div className="mt-5 rounded-lg border border-gold/40 bg-card p-4 text-sm">Nur PayPal-Sandbox, keine echte Zahlung oder Lieferung. Bitte ausschließlich fiktive Testdaten verwenden.</div>
 {!cart.ready ? <p className="mt-8">Warenkorb wird geladen…</p> : !cart.lines.length ? <p className="mt-8">Ihr Warenkorb ist leer. <Link className="text-gold underline" href="/">Zur Kollektion</Link></p> :
 <form onSubmit={submit} className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
 <div className="rounded-lg border bg-card p-6"><h2 className="display text-3xl">Lieferadresse</h2>
 <div className="mt-6 grid gap-4 sm:grid-cols-2">{fields.map(([name,label,auto])=><label key={name} className="grid gap-2 text-sm">{label}<input className="min-w-0 rounded-md border bg-background p-3" name={name} autoComplete={auto} required maxLength={180} type={name==="email"?"email":"text"} pattern={name==="zip"?"[0-9]{5}":undefined} /></label>)}</div><p className="mt-4 text-sm text-muted-foreground">Lieferland: Deutschland</p></div>
 <aside className="self-start rounded-lg border bg-card p-6"><h2 className="display text-3xl">Bestellübersicht</h2>
 <ul className="mt-5 divide-y">{cart.lines.map(l=><li key={l.slug+l.finish} className="flex justify-between gap-3 py-3 text-sm"><span>{l.qty} × {l.product.name}<br/><span className="text-muted-foreground">{l.finish}</span></span><span>{formatPrice(l.qty*l.product.price)}</span></li>)}</ul>
 <div className="flex justify-between border-t py-3 text-sm"><span>Versand</span><span>{formatPrice(cart.shipping)}</span></div>
 <div className="flex justify-between border-t py-4 text-lg font-semibold"><span>Gesamt</span><span>{formatPrice(cart.total)}</span></div>
 <button disabled={busy} className="w-full rounded-md bg-gold p-4 font-semibold text-primary-foreground disabled:opacity-50">{busy?"Weiterleitung…":"Mit PayPal Sandbox testen"}</button>
 {error&&<p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}</aside></form>}
 </section>
}
