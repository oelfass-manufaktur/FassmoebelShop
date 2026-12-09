"use client";
import Link from "next/link";
export default function ErrorPage({reset}:{error:Error & {digest?:string};reset:()=>void}) {
 return <section className="shell py-24 text-center"><p className="eyebrow">Fasswerk</p><h1 className="display mt-4 text-5xl">Ein kurzer Werkstattstopp.</h1><p className="mx-auto mt-4 max-w-md text-muted-foreground">Die Seite konnte gerade nicht geladen werden. Bitte versuchen Sie es erneut.</p><div className="mt-7 flex flex-wrap justify-center gap-3"><button onClick={reset} className="rounded-md bg-gold px-5 py-3 font-semibold text-primary-foreground">Erneut versuchen</button><Link href="/" className="rounded-md border px-5 py-3 text-gold">Zur Startseite</Link></div></section>;
}
