"use client";
import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/components/cart/cart-provider";
export default function PaymentReturn() {
 const cart=useCart();
 const [state,setState]=useState("idle");
 const [message,setMessage]=useState("");
 async function verify() {
  setState("busy");
  const q=new URLSearchParams(window.location.search);
  try {
   const response=await fetch("/api/shop/capture",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({orderId:q.get("order"),token:q.get("token")})});
   const data=await response.json();
   if (!response.ok || !data.paid) throw new Error(data.error || "Nicht bestätigt");
   cart.clear();setState("paid");setMessage(data.id);
  } catch(e){setState("error");setMessage(e instanceof Error ? e.message:"Verbindung fehlgeschlagen.");}
 }
 return <section className="shell py-20"><p className="eyebrow">PayPal Sandbox</p><h1 className="display mt-4 text-5xl">{state==="paid"?"Testbestellung bestätigt":"Testzahlung abschließen"}</h1>
 <p className="mt-6 text-muted-foreground">{state==="paid"?"Bestellnummer: "+message:"Die Testzahlung wird serverseitig mit PayPal abgeglichen. Es erfolgt keine echte Lieferung."}</p>
 {state!=="paid"&&<button disabled={state==="busy"} onClick={verify} className="mt-8 rounded-md bg-gold px-6 py-3 font-semibold text-primary-foreground">{state==="busy"?"Prüfe…":"Testzahlung bestätigen"}</button>}
 {state==="error"&&<p role="alert" className="mt-5 text-destructive">{message}</p>}
 <Link href="/" className="mt-8 block text-gold underline">Zur Kollektion</Link></section>
}
