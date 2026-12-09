"use client";
import { useState, type FormEvent } from "react";
import type { DbProduct,Order } from "@/lib/shop-server";
import { formatPrice, categories, products } from "@/lib/shop";
export default function Admin() {
 const [token,setToken]=useState("");
 const [catalog,setCatalog]=useState<DbProduct[]>([]);
 const [orders,setOrders]=useState<Order[]>([]);
 const [ready,setReady]=useState(false);
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 const [editing,setEditing]=useState<DbProduct | "new" | null>(null);
 const [search,setSearch]=useState("");
 const [orderFilter,setOrderFilter]=useState("");
 async function api(body?:unknown){
  const response=await fetch("/api/shop/admin",{method:body?"POST":"GET",headers:{"Authorization":"Bearer "+token,"Content-Type":"application/json"},body:body?JSON.stringify(body):undefined,cache:"no-store"});
  const result=await response.json();
  if(!response.ok) throw new Error(result.error);
  return result;
 }
 async function load(body?:unknown) {
  setBusy(true);setMessage("");
  try {if(body) await api(body);const result=await api();setCatalog(result.catalog);setOrders(result.orders);setReady(true);setEditing(null);if(body)setMessage("Gespeichert.");}
  catch(e){setMessage(e instanceof Error?e.message:"Anfrage fehlgeschlagen.");}finally{setBusy(false);}
 }
 function save(e:FormEvent<HTMLFormElement>,slug:string){e.preventDefault();const data=new FormData(e.currentTarget);void load({action:"update",slug,price_cents:Math.round(Number(data.get("price"))*100),stock:Number(data.get("stock"))});}
 return <section className="shell py-16"><p className="eyebrow">Fasswerk · Verwaltung</p><h1 className="display mt-3 text-5xl">Shop-Administration</h1>
 <form onSubmit={e=>{e.preventDefault();void load();}} className="mt-8 flex flex-wrap items-end gap-3"><label className="grid flex-1 gap-2 text-sm">Admin-Zugangsschlüssel<input type="password" autoComplete="off" required value={token} onChange={e=>{setToken(e.target.value);setReady(false);setCatalog([]);setOrders([]);}} className="rounded-md border bg-card p-3"/></label><button disabled={busy} className="rounded-md bg-gold px-5 py-3 font-semibold text-primary-foreground">Anmelden / Aktualisieren</button></form>
 {message&&<p role="status" className="mt-4 text-gold">{message}</p>}
 {ready&&<><div className="mt-10 grid gap-4 sm:grid-cols-3">{[["Produkte",catalog.length],["Bestellungen",orders.length],["Bezahlt / versendet",orders.filter(o=>["paid","fulfilled"].includes(o.status)).length]].map(([label,value])=><div key={label} className="rounded-lg border bg-card p-5"><p className="text-sm text-muted-foreground">{label}</p><p className="display mt-2 text-4xl">{value}</p></div>)}</div>
 <div className="mt-12 flex flex-wrap items-center justify-between gap-3"><h2 className="display text-3xl">Produkte und Bestand</h2><button disabled={busy} onClick={()=>setEditing("new")} className="rounded bg-gold px-4 py-2 text-primary-foreground">+ Produkt anlegen</button></div>
 <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Produkte suchen…" aria-label="Produkte suchen" type="search" className="mt-4 w-full rounded border bg-card p-3"/>
 {editing&&<ProductEditor key={editing==="new"?"new":editing.slug} item={editing==="new"?undefined:editing} busy={busy} close={()=>setEditing(null)} save={product=>void load({action:"save_product",product,create:editing==="new"})}/>}
 {!catalog.length&&<button disabled={busy} onClick={()=>void load({action:"seed"})} className="mt-4 rounded-md border border-gold p-3 text-gold">Demokatalog als Testdaten importieren</button>}
 <div className="mt-5 grid gap-3">{catalog.filter(p=>(p.slug+" "+p.data.name).toLowerCase().includes(search.toLowerCase())).map(p=><form key={p.slug} onSubmit={e=>save(e,p.slug)} className="grid items-end gap-3 rounded-lg border bg-card p-4 sm:grid-cols-[1fr_120px_100px_auto]"><div><p className="font-medium">{p.data.name}</p><p className="text-xs text-muted-foreground">{p.slug}</p><button type="button" onClick={()=>setEditing(p)} className="mt-1 text-xs text-gold underline">Artikeldaten bearbeiten</button></div><label className="grid gap-1 text-xs">Preis EUR<input name="price" type="number" min="0.01" max="100000" step="0.01" required key={p.price_cents} defaultValue={p.price_cents/100} className="min-w-0 rounded border bg-background p-2"/></label><label className="grid gap-1 text-xs">Bestand<input name="stock" type="number" min="0" max="100000" required key={p.stock} defaultValue={p.stock} className="min-w-0 rounded border bg-background p-2"/></label><button disabled={busy} className="rounded bg-gold px-4 py-2 text-primary-foreground">Speichern</button></form>)}</div>
 <h2 className="display mt-12 text-3xl">Bestellungen</h2><p className="mt-2 text-sm text-muted-foreground">Bezahlter Testumsatz (angezeigte Bestellungen): <strong className="text-gold">{formatPrice(orders.filter(o=>["paid","fulfilled"].includes(o.status)).reduce((a,o)=>a+o.total_cents,0)/100)}</strong></p><select aria-label="Bestellstatus filtern" value={orderFilter} onChange={e=>setOrderFilter(e.target.value)} className="mt-4 rounded border bg-card p-3">{["","pending_payment","capturing","paid","fulfilled","cancelled"].map(x=><option key={x} value={x}>{x||"Alle Status"}</option>)}</select><div className="mt-5 grid gap-3">{orders.length===0&&<p className="text-muted-foreground">Noch keine Testbestellungen.</p>}{orders.filter(o=>!orderFilter||o.status===orderFilter).map(o=><article key={o.id} className="rounded-lg border bg-card p-5"><div className="flex flex-wrap justify-between gap-2"><strong>{formatPrice(o.total_cents/100)} · {o.status}</strong><span className="text-xs text-muted-foreground">{new Date(o.created_at).toLocaleString("de-DE")}</span></div><p className="mt-2 break-all text-xs">{o.id}</p><p className="mt-3 text-sm">{o.customer.firstName} {o.customer.lastName} · {o.customer.email}</p><p className="text-sm">{o.customer.street}, {o.customer.zip} {o.customer.city}</p><details className="mt-3"><summary>Positionen</summary><pre className="mt-2 whitespace-pre-wrap break-all text-xs">{JSON.stringify(o.lines,null,2)}</pre></details>{o.status==="pending_payment"&&<button disabled={busy} onClick={()=>void load({action:"cancel",id:o.id})} className="mt-4 rounded border border-gold px-3 py-2 text-sm text-gold">Testbestellung stornieren / Bestand freigeben (ab 30 Min.)</button>}{o.status==="paid"&&<button disabled={busy} onClick={()=>void load({action:"fulfill",id:o.id})} className="mt-4 rounded border border-gold px-3 py-2 text-sm text-gold">Als versendet markieren</button>}</article>)}</div></>}
 </section>
}

function ProductEditor({item,busy,close,save}:{item?:DbProduct;busy:boolean;close:()=>void;save:(p:unknown)=>void}) {
 const data=item?.data;
 const field="w-full rounded border bg-background p-3 text-sm";
 return <form onSubmit={e=>{
 e.preventDefault();const x=new FormData(e.currentTarget);
 const finishes=String(x.get("finishes")).split("\n").filter(Boolean).map(line=>{const [name,hex]=line.split("|").map(v=>v.trim());return {name,hex};});
 save({...Object.fromEntries(x),slug:item?.slug??String(x.get("slug")).trim(),price_cents:Math.round(Number(x.get("price"))*100),stock:item?.stock??Number(x.get("stock")),finishes});
 }} className="mt-5 grid gap-4 rounded-xl border border-gold/30 bg-card p-5 sm:grid-cols-2">
 <h3 className="display text-3xl sm:col-span-2">{item?"Produkt bearbeiten":"Neues Produkt"}</h3>
 {!item&&<label className="grid gap-1 text-sm">Artikel-Slug<input name="slug" required pattern="[a-z0-9-]{2,100}" placeholder="minibar-individuell" className={field}/></label>}
 {[[ "name","Produktname"],["subtitle","Untertitel"],["leadTime","Lieferzeit"],["shortDescription","Kurzbeschreibung"]].map(([name,label])=><label key={name} className="grid gap-1 text-sm">{label}<input name={name} required defaultValue={data?.[name as "name"|"subtitle"|"leadTime"|"shortDescription"]} className={field}/></label>)}
 <label className="grid gap-1 text-sm">Kategorie<select name="category" defaultValue={data?.category} className={field}>{categories.filter(c=>c.slug!=="ausverkauf").map(c=><option key={c.slug} value={c.slug}>{c.name}</option>)}</select></label>
 <label className="grid gap-1 text-sm">Preis EUR<input name="price" type="number" step=".01" min=".01" required defaultValue={item?item.price_cents/100:undefined} className={field}/></label>
 {!item&&<label className="grid gap-1 text-sm">Bestand<input name="stock" type="number" min="0" required defaultValue="0" className={field}/></label>}
 <label className="grid gap-1 text-sm">Vorhandenes Demobild<select name="image" defaultValue={data?.image} className={field}>{products.map(p=><option key={p.slug} value={p.image}>{p.name}</option>)}</select></label>
 <label className="grid gap-1 text-sm sm:col-span-2">Beschreibung<textarea name="description" required rows={4} defaultValue={data?.description} className={field}/></label>
 <label className="grid gap-1 text-sm sm:col-span-2">Ausführungen (je Zeile Name | Hex-Farbe)<textarea name="finishes" required rows={3} defaultValue={data?.finishes.map(f=>f.name+" | "+f.hex).join("\n")??"Anthrazit | #383e42"} className={field}/></label>
 <div className="flex gap-3 sm:col-span-2"><button disabled={busy} className="rounded bg-gold px-5 py-3 font-semibold text-primary-foreground">Artikeldaten speichern</button><button type="button" onClick={close} className="rounded border px-5 py-3">Abbrechen</button></div>
 </form>;
}
