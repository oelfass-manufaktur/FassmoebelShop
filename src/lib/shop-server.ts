import { products, type Product } from "@/lib/shop";
import { timingSafeEqual } from "node:crypto";

export type DbProduct = { slug: string; data: Product; price_cents: number; stock: number };
export type Order = { id: string; request_id: string; customer: Record<string,string>; lines: unknown[]; total_cents: number; subtotal_cents: number; shipping_cents: number; status: string; paypal_id: string | null; capture_id: string | null; created_at: string };

export function databaseReady() {
  return Boolean(process.env.FASS_SUPABASE_URL && process.env.FASS_SUPABASE_SERVICE_ROLE_KEY);
}
export async function db<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const url = process.env.FASS_SUPABASE_URL;
  const key = process.env.FASS_SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("database_not_configured");
  const response = await fetch(url.replace(/\/$/, "") + "/rest/v1/" + path, {
    method, cache: "no-store",
    headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json", Prefer: "return=representation" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    const code = typeof error.message === "string" && ["stock_changed","price_changed","invalid_variant","invalid_cart","request_conflict"].includes(error.message) ? error.message : "database_error";
    throw new Error(code);
  }
  return await response.json() as T;
}
export async function getCatalog(): Promise<Product[]> {
  const url = process.env.FASS_SUPABASE_URL;
  const key = process.env.FASS_SUPABASE_ANON_KEY;
  if (!url || !key) {
    if (!databaseReady()) return products;
    const rows = await db<DbProduct[]>("fass_products?select=slug,data,price_cents,stock&order=slug");
    return rows.map(r=>({...r.data,slug:r.slug,price:r.price_cents/100,stock:r.stock}));
  }
  const response = await fetch(url.replace(/\/$/, "")+"/rest/v1/fass_products?select=slug,data,price_cents,stock&order=slug",{
    cache:"no-store",headers:{apikey:key,Authorization:"Bearer "+key}
  });
  if (!response.ok) throw new Error("catalog_unavailable");
  const rows = await response.json() as DbProduct[];
  return rows.map(r => ({ ...r.data, slug: r.slug, price: r.price_cents / 100, stock: r.stock }));
}
export function adminAuthorized(request: Request) {
  const secret = process.env.FASS_ADMIN_TOKEN;
  const authorization = request.headers.get("authorization");
  if (!secret || secret.length < 32 || !authorization?.startsWith("Bearer ")) return false;
  const a = Buffer.from(secret), b = Buffer.from(authorization.slice(7));
  return a.length === b.length && timingSafeEqual(a,b);
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  return origin === new URL(request.url).origin;
}
export function sandboxReady() {
  return databaseReady() && process.env.FASS_TEST_CHECKOUT === "true" && Boolean(process.env.FASS_PAYPAL_CLIENT_ID && process.env.FASS_PAYPAL_SECRET);
}
export async function paypal<T>(path: string, body?: unknown, idempotency?: string): Promise<T> {
  if (!sandboxReady()) throw new Error("checkout_disabled");
  const base = "https://api-m.sandbox.paypal.com";
  const credentials = Buffer.from(process.env.FASS_PAYPAL_CLIENT_ID + ":" + process.env.FASS_PAYPAL_SECRET).toString("base64");
  const auth = await fetch(base + "/v1/oauth2/token", { method:"POST", headers:{ Authorization:"Basic " + credentials, "Content-Type":"application/x-www-form-urlencoded" }, body:"grant_type=client_credentials", cache:"no-store" });
  if (!auth.ok) throw new Error("payment_unavailable");
  const {access_token} = await auth.json();
  const response = await fetch(base + path, { method: body === undefined ? "GET" : "POST", cache:"no-store",
    headers: {Authorization:"Bearer " + access_token, "Content-Type":"application/json", ...(idempotency ? {"PayPal-Request-Id":idempotency} : {})},
    body: body === undefined ? undefined : JSON.stringify(body) });
  if (!response.ok) throw new Error("payment_unavailable");
  return response.json() as Promise<T>;
}
export const money = (cents: number) => (cents/100).toFixed(2);
export const uuid = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

/** Test notifications always go only to the explicitly configured test inbox. */
export async function sendTestReceipt(order: Order) {
  const key = process.env.FASS_RESEND_API_KEY;
  const from = process.env.FASS_RESEND_FROM;
  const to = process.env.FASS_TEST_EMAIL_TO;
  if (!key || !from || !to) return;
  const response = await fetch("https://api.resend.com/emails", {
    method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json","Idempotency-Key":"fasswerk-test/"+order.id},
    body:JSON.stringify({from,to:[to],subject:"Fasswerk Testbestellung "+order.id,text:"TEST – keine echte Zahlung oder Lieferung.\nBestellung: "+order.id+"\nGesamt: "+money(order.total_cents)+" EUR"})
  });
  if (!response.ok) throw new Error("test_receipt_failed");
}
