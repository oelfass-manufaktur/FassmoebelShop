import { getCatalog, sandboxReady } from "@/lib/shop-server";
export async function GET() {
  try { return Response.json({products:await getCatalog(),testCheckout:sandboxReady()},{headers:{"Cache-Control":"no-store"}}); }
  catch { return Response.json({error:"Katalog derzeit nicht verfügbar."},{status:503}); }
}
