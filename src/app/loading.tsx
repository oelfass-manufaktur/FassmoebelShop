export default function Loading() {
 return <section className="shell py-16" aria-busy="true"><p role="status" className="text-sm text-muted-foreground">Kollektion wird geladen…</p><div aria-hidden="true" className="mt-7 h-14 w-2/3 rounded-lg bg-card"/><div aria-hidden="true" className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">{[1,2,3,4].map(n=><div key={n} className="aspect-[3/4] animate-pulse rounded-xl border bg-card motion-reduce:animate-none"/>)}</div></section>;
}
