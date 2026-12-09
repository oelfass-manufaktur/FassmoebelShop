import { db, paypal, sandboxReady, sameOrigin, uuid, money, type Order } from "@/lib/shop-server";
export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({error:"Nicht erlaubt."},{status:403});
  if (!sandboxReady()) return Response.json({error:"Test-Checkout noch nicht eingerichtet."},{status:503});
  try {
    const raw = await request.text();
    if (raw.length > 20000) return Response.json({error:"Anfrage zu groß."},{status:413});
    const {requestId, customer, lines, expectedCents} = JSON.parse(raw);
    if (!uuid(requestId) || !Number.isSafeInteger(expectedCents) || expectedCents < 1 || !customer || !Array.isArray(lines) || lines.length < 1 || lines.length > 30) throw new Error("invalid_cart");
    const fields = ["firstName","lastName","email","street","zip","city"];
    const address: Record<string,string> = {};
    for (const field of fields) {
      const val = customer[field];
      if (typeof val !== "string" || !val.trim() || val.length > 180) throw new Error("invalid_address");
      address[field] = val.trim();
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.email) || !/^\d{5}$/.test(address.zip)) throw new Error("invalid_address");
    address.country = "DE";
    const items = lines.map((line: {slug: unknown; finish: unknown; qty: unknown}) => {
      if (!line || typeof line.slug !== "string" || line.slug.length > 120 || typeof line.finish !== "string" || line.finish.length > 120 || typeof line.qty !== "number" || !Number.isInteger(line.qty) || line.qty < 1 || line.qty > 100) throw new Error("invalid_cart");
      return {slug:line.slug,finish:line.finish,qty:line.qty};
    });
    const result = await db<Order | Order[]>("rpc/fass_create_order","POST",{p_request:requestId,p_customer:address,p_lines:items,p_expected:expectedCents});
    const order = Array.isArray(result) ? result[0] : result;
    if (!order) throw new Error("database_error");
    if (order.status !== "pending_payment") return Response.json({error:"Bestellung wurde bereits verarbeitet."},{status:409});
    const origin = new URL(request.url).origin;
    type PayOrder = {id:string; links:{rel:string;href:string}[]};
    const payment = order.paypal_id ? await paypal<PayOrder>("/v2/checkout/orders/"+encodeURIComponent(order.paypal_id)) :
      await paypal<PayOrder>("/v2/checkout/orders",{
        intent:"CAPTURE",
        purchase_units:[{reference_id:order.id,custom_id:order.id,amount:{currency_code:"EUR",value:money(order.total_cents)}}],
        payment_source:{paypal:{experience_context:{shipping_preference:"NO_SHIPPING",user_action:"PAY_NOW",return_url:origin+"/checkout/return?order="+order.id,cancel_url:origin+"/checkout?cancelled=1"}}}
      },order.id);
    if (!order.paypal_id) await db("fass_orders?id=eq."+order.id,"PATCH",{paypal_id:payment.id});
    const link = payment.links.find(l => l.rel === "payer-action" || l.rel === "approve");
    if (!link || new URL(link.href).hostname !== "www.sandbox.paypal.com") throw new Error("payment_unavailable");
    return Response.json({approvalUrl:link.href});
  } catch (e) {
    const reason = e instanceof Error ? e.message : "";
    const messages:Record<string,string> = {stock_changed:"Bestand hat sich geändert. Bitte Warenkorb aktualisieren.",price_changed:"Preis hat sich geändert. Bitte Seite neu laden.",invalid_address:"Bitte gültige deutsche Lieferadresse angeben.",invalid_cart:"Warenkorb ungültig.",invalid_variant:"Ausführung nicht verfügbar.",request_conflict:"Bitte Checkout neu laden."};
    return Response.json({error:messages[reason] ?? "Testzahlung derzeit nicht verfügbar. Bitte erneut versuchen."},{status:messages[reason] ? 400 : 503});
  }
}
