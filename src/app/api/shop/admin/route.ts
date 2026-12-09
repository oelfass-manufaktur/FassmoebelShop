import { adminAuthorized, databaseReady, db, sameOrigin, type DbProduct, type Order } from "@/lib/shop-server";
import { products } from "@/lib/shop";
export async function GET(request: Request) {
  if (!adminAuthorized(request)) return Response.json({error:"Nicht autorisiert."},{status:401});
  if (!databaseReady()) return Response.json({error:"Datenbank nicht eingerichtet."},{status:503});
  try {
    const [catalog,orders] = await Promise.all([db<DbProduct[]>("fass_products?order=slug"),db<Order[]>("fass_orders?order=created_at.desc&limit=100")]);
    return Response.json({catalog,orders},{headers:{"Cache-Control":"no-store"}});
  } catch { return Response.json({error:"Datenbank nicht erreichbar."},{status:503}); }
}
export async function POST(request: Request) {
  if (!sameOrigin(request) || !adminAuthorized(request)) return Response.json({error:"Nicht autorisiert."},{status:401});
  try {
    const body = await request.json();
    if (body.action === "seed") {
      const current = await db<DbProduct[]>("fass_products?select=slug&limit=1");
      if (current.length) return Response.json({error:"Katalog bereits vorhanden."},{status:409});
      await db("fass_products","POST",products.map(p=>({slug:p.slug,data:p,price_cents:Math.round(p.price*100),stock:p.stock})));
    } else if (body.action === "update" && typeof body.slug === "string" && /^[a-z0-9-]+$/.test(body.slug) && Number.isInteger(body.price_cents) && body.price_cents > 0 && body.price_cents <= 10000000 && Number.isInteger(body.stock) && body.stock >= 0 && body.stock <= 100000) {
      await db("fass_products?slug=eq."+body.slug,"PATCH",{price_cents:body.price_cents,stock:body.stock});
    } else if (body.action === "cancel" && typeof body.id === "string" && /^[0-9a-f-]{36}$/.test(body.id)) {
      const released = await db<boolean>("rpc/fass_cancel_order","POST",{p_order:body.id});
      if (!released) return Response.json({error:"Nur offene Testbestellungen ab 30 Minuten können storniert werden."},{status:409});
    } else if (body.action === "fulfill" && typeof body.id === "string" && /^[0-9a-f-]{36}$/.test(body.id)) {
      await db("fass_orders?id=eq."+body.id+"&status=eq.paid","PATCH",{status:"fulfilled"});
    } else return Response.json({error:"Ungültige Eingabe."},{status:400});
    return Response.json({ok:true});
  } catch { return Response.json({error:"Änderung fehlgeschlagen."},{status:503}); }
}
