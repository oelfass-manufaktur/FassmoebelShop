/** Canonicals are controlled by a trusted deployment variable, never a request Host header. */
const configured = process.env.FASS_SITE_URL || "https://fassmoebel-shop.vercel.app";
const parsed = new URL(configured);
if(parsed.protocol !== "https:") throw new Error("FASS_SITE_URL must use HTTPS");
export const siteUrl = parsed.origin;
export const indexable = process.env.FASS_PUBLIC_INDEX === "true" && process.env.VERCEL_ENV !== "preview" && Boolean(process.env.FASS_SITE_URL) && !parsed.hostname.endsWith(".vercel.app");
export const absolute = (path: string) => new URL(path,siteUrl).href;
export function breadcrumbs(items:{name:string;path:string}[]) {
 return {"@context":"https://schema.org","@type":"BreadcrumbList",itemListElement:items.map((item,i)=>({"@type":"ListItem",position:i+1,name:item.name,item:absolute(item.path)}))};
}
export const jsonLd = (value: unknown) => JSON.stringify(value).replace(/</g,"\\u003c");
