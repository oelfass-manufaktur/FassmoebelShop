import { db, paypal, sandboxReady, sameOrigin, uuid, money, sendTestReceipt, type Order } from "@/lib/shop-server";
type PayOrder = { id:string; status:string; purchase_units:{reference_id:string; payments?:{captures:{id:string;status:string;amount:{currency_code:string;value:string}}[]}}[] };
export async function POST(request: Request) {
  if (!sameOrigin(request) || !sandboxReady()) return Response.json({error:"Test-Checkout nicht verfügbar."},{status:403});
  try {
    const {orderId,token} = await request.json();
    if (!uuid(orderId) || typeof token !== "string" || !/^[A-Z0-9]+$/.test(token)) return Response.json({error:"Ungültige Bestellung."},{status:400});
    const [order] = await db<Order[]>("fass_orders?id=eq."+orderId);
    if (!order || order.paypal_id !== token) return Response.json({error:"Bestellung nicht gefunden."},{status:404});
    if (order.status === "paid" || order.status === "fulfilled") return Response.json({id:order.id,paid:true});
    if (!["pending_payment","capturing"].includes(order.status)) return Response.json({error:"Bestellung nicht aktiv."},{status:409});
    let payment = await paypal<PayOrder>("/v2/checkout/orders/"+token);
    if (!["APPROVED","COMPLETED"].includes(payment.status) || payment.id !== token || payment.purchase_units?.[0]?.reference_id !== order.id) return Response.json({error:"PayPal hat die Zahlung noch nicht freigegeben."},{status:409});
    if (order.status === "pending_payment") {
      const claimed = await db<Order[]>("fass_orders?id=eq."+orderId+"&status=eq.pending_payment","PATCH",{status:"capturing"});
      if (!claimed.length) return Response.json({error:"Bestellung wird bereits verarbeitet. Bitte erneut prüfen."},{status:409});
    }
    if (payment.status === "APPROVED") payment = await paypal<PayOrder>("/v2/checkout/orders/"+token+"/capture",{},order.id);
    const unit = payment.purchase_units?.[0];
    const capture = unit?.payments?.captures?.[0];
    if (payment.id !== token || payment.status !== "COMPLETED" || unit?.reference_id !== order.id || capture?.status !== "COMPLETED" || capture.amount.currency_code !== "EUR" || capture.amount.value !== money(order.total_cents)) throw new Error("capture_not_verified");
    await db("fass_orders?id=eq."+orderId+"&status=eq.capturing","PATCH",{status:"paid",capture_id:capture.id});
    await sendTestReceipt(order).catch(() => console.warn("Test receipt could not be sent"));
    return Response.json({id:order.id,paid:true});
  } catch {
    return Response.json({error:"Zahlung konnte noch nicht bestätigt werden. Bitte erneut prüfen; nicht erneut bezahlen."},{status:503});
  }
}
