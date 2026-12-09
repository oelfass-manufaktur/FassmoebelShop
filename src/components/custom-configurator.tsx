"use client";

import { useMemo, useState } from "react";
import { Check, Mail, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const usageOptions = ["Privat", "Gastronomie", "Empfang / Büro", "Messe / Event"];
const productOptions = ["Minibar", "Stehtisch", "Sitzmöbel", "Deko / Geschenk"];
const finishOptions = ["RAL-Wunschfarbe", "Originalpatina", "Hochglanz", "Roher Stahl"];
const colors = [{name:"RAL 9005 Tiefschwarz",hex:"#151515"},{name:"RAL 7016 Anthrazit",hex:"#383e42"},{name:"RAL 6005 Moosgrün",hex:"#204638"},{name:"RAL 3005 Weinrot",hex:"#59191f"},{name:"RAL 1019 Graubeige",hex:"#a48f7a"},{name:"RAL 9010 Reinweiß",hex:"#f0eee5"}];
const extraOptions = ["Logo / Gravur", "Sondermaß", "LED-Beleuchtung", "Rollen / Mobilität"];

function ChoiceGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {options.map((option) => {
          const active = option === value;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option)}
              className={cn(
                "focus-ring inline-flex min-h-10 items-center gap-2 rounded-sm border px-3.5 py-2 text-xs transition-colors",
                active
                  ? "border-gold/70 bg-gold/10 text-foreground"
                  : "border-border text-muted-foreground hover:border-steel hover:text-foreground",
              )}
            >
              {active && <Check className="size-3.5 text-gold" aria-hidden="true" />}
              {option}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function CustomConfigurator() {
  const [usage, setUsage] = useState(usageOptions[0]);
  const [product, setProduct] = useState(productOptions[0]);
  const [finish, setFinish] = useState(finishOptions[0]);
  const [color,setColor]=useState(colors[0]);
  const [extras, setExtras] = useState<string[]>(["Sondermaß"]);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");

  const toggleExtra = (extra: string) => {
    setExtras((current) =>
      current.includes(extra)
        ? current.filter((item) => item !== extra)
        : [...current, extra],
    );
  };

  const mailHref = useMemo(() => {
    const subject = `Sonderanfertigung: ${product} (${quantity}×)`;
    const body = [
      "Hallo Fasswerk-Team,",
      "",
      "ich interessiere mich für eine Sonderanfertigung mit folgendem Briefing:",
      `• Einsatz: ${usage}`,
      `• Möbeltyp: ${product}`,
      `• Oberfläche: ${finish}${finish==="RAL-Wunschfarbe" ? " – "+color.name : ""}`,
      `• Extras: ${extras.length ? extras.join(", ") : "keine ausgewählt"}`,
      `• Stückzahl: ${quantity}`,
      notes.trim() ? `• Notizen: ${notes.trim()}` : "",
      "",
      "Bitte melden Sie sich mit einer Einschätzung zu Machbarkeit, Lieferzeit und Preisrahmen.",
    ]
      .filter(Boolean)
      .join("\n");

    return `mailto:werkstatt@fasswerk.de?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }, [usage, product, finish, color, extras, quantity, notes]);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.25fr_0.75fr] lg:gap-8">
      <div className="steel-surface rounded-sm border border-border p-6 sm:p-8">
        <div className="space-y-8">
          <ChoiceGroup label="01 · Einsatz" options={usageOptions} value={usage} onChange={setUsage} />
          <ChoiceGroup label="02 · Möbeltyp" options={productOptions} value={product} onChange={setProduct} />
          <ChoiceGroup label="03 · Oberfläche" options={finishOptions} value={finish} onChange={setFinish} />
          {finish==="RAL-Wunschfarbe" && <fieldset><legend className="text-xs text-muted-foreground">Farbvorschau · {color.name}</legend><div className="mt-3 flex flex-wrap gap-3">{colors.map(c=><button key={c.name} type="button" aria-label={c.name} aria-pressed={color.name===c.name} title={c.name} onClick={()=>setColor(c)} className={cn("focus-ring size-11 rounded-full border-2",color.name===c.name?"border-gold ring-2 ring-gold/40":"border-border")} style={{background:c.hex}}>{color.name===c.name&&<Check className="mx-auto size-4 text-white drop-shadow-[0_1px_2px_black]"/>}</button>)}</div><p className="mt-3 text-xs text-muted-foreground">Bildschirmfarben sind nur eine Annäherung.</p></fieldset>}

          <fieldset>
            <legend className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              04 · Extras
            </legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {extraOptions.map((extra) => {
                const active = extras.includes(extra);
                return (
                  <button
                    key={extra}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleExtra(extra)}
                    className={cn(
                      "focus-ring inline-flex min-h-10 items-center gap-2 rounded-sm border px-3.5 py-2 text-xs transition-colors",
                      active
                        ? "border-gold/70 bg-gold/10 text-foreground"
                        : "border-border text-muted-foreground hover:border-steel hover:text-foreground",
                    )}
                  >
                    {active && <Check className="size-3.5 text-gold" aria-hidden="true" />}
                    {extra}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="grid gap-6 sm:grid-cols-[10rem_1fr]">
            <div>
              <label className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                05 · Stückzahl
              </label>
              <div className="mt-3 flex h-11 items-center rounded-sm border border-border">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  disabled={quantity <= 1}
                  aria-label="Stückzahl verringern"
                  className="focus-ring flex size-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-35"
                >
                  <Minus className="size-3.5" aria-hidden="true" />
                </button>
                <span className="tnum flex-1 text-center text-sm text-foreground" aria-live="polite">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.min(99, value + 1))}
                  disabled={quantity >= 99}
                  aria-label="Stückzahl erhöhen"
                  className="focus-ring flex size-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground disabled:opacity-35"
                >
                  <Plus className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="custom-notes"
                className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground"
              >
                06 · Notiz / Wunschmaß
              </label>
              <textarea
                id="custom-notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows={3}
                placeholder="z. B. RAL 6005, 105 cm Gesamthöhe, Logo auf der Front …"
                className="focus-ring mt-3 w-full resize-none rounded-sm border border-border bg-card px-4 py-3 text-sm leading-relaxed text-foreground placeholder:text-steel"
              />
            </div>
          </div>
        </div>
      </div>

      <aside className="rounded-sm border border-border bg-card p-6 sm:p-8 lg:sticky lg:top-28 lg:self-start">
        <p className="eyebrow">Ihr Briefing</p>
        <h3 className="display mt-3 text-3xl text-foreground">Ein Fass, nur für Sie.</h3>
        <div className="mt-5 rounded-xl border bg-background p-3"><BarrelPreview product={product} color={finish==="RAL-Wunschfarbe"?color.hex:finish==="Roher Stahl"?"#8b8c87":finish==="Originalpatina"?"#755543":"#252525"} led={extras.includes("LED-Beleuchtung")}/><p className="text-center text-xs text-muted-foreground">Schematische Vorschau · kein verbindliches Produktbild</p></div>
        <dl className="mt-7 divide-y divide-border border-y border-border text-sm">
          {[
            ["Einsatz", usage],
            ["Möbeltyp", product],
            ["Oberfläche", finish==="RAL-Wunschfarbe" ? color.name : finish],
            ["Extras", extras.length ? extras.join(", ") : "—"],
            ["Stückzahl", String(quantity)],
          ].map(([label, value]) => (
            <div key={label} className="grid grid-cols-[7rem_1fr] gap-4 py-3.5">
              <dt className="text-steel">{label}</dt>
              <dd className="text-right text-muted-foreground">{value}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-6 text-xs leading-relaxed text-muted-foreground">
          Das Briefing öffnet sich fertig formuliert in Ihrem E-Mail-Programm. Eine endgültige Machbarkeits- und Preisprüfung erfolgt erst in der Werkstatt.
        </p>

        <a
          href={mailHref}
          className="focus-ring mt-6 flex h-13 w-full items-center justify-center gap-2.5 rounded-sm bg-primary px-5 text-xs font-semibold uppercase tracking-[0.15em] text-primary-foreground transition-colors hover:bg-gold-soft"
        >
          <Mail className="size-4" aria-hidden="true" />
          Briefing senden
        </a>

        <p className="mt-3 text-center text-[0.6875rem] text-steel">
          Demo-Anfrage · keine Daten werden auf der Website gespeichert
        </p>
      </aside>
    </div>
  );
}

function BarrelPreview({product,color,led}:{product:string;color:string;led:boolean}) {
 return <svg viewBox="0 0 320 260" role="img" aria-label={"Schematische Vorschau: "+product} className="mx-auto w-full max-w-sm">
 <defs><linearGradient id="barrel-light" x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".45"/><stop offset=".34" stopColor="#fff" stopOpacity=".12"/><stop offset=".68" stopColor="#fff" stopOpacity=".02"/><stop offset="1" stopColor="#000" stopOpacity=".5"/></linearGradient></defs>
 <ellipse cx="160" cy="235" rx="95" ry="12" fill="#000" opacity=".3"/>
 {product==="Stehtisch"?<><path d="M110 86 Q100 150 111 220 Q160 239 209 220 Q220 150 210 86Z" fill={color} stroke="#777"/><path d="M110 86 Q100 150 111 220 Q160 239 209 220 Q220 150 210 86Z" fill="url(#barrel-light)"/><ellipse cx="160" cy="82" rx="109" ry="21" fill="#92724e" stroke="#c49a65" strokeWidth="2"/><path d="M52 82v10q108 40 216 0V82" fill="#725737"/></>:product==="Sitzmöbel"?<><path d="M85 88 Q70 160 86 220 Q160 242 234 220 Q250 150 235 88 L209 105 V152 H111 V105Z" fill={color} stroke="#777"/><path d="M85 88 Q70 160 86 220 Q160 242 234 220 Q250 150 235 88 L209 105 V152 H111 V105Z" fill="url(#barrel-light)"/><rect x="110" y="123" width="100" height="70" rx="14" fill="#514337"/><rect x="110" y="177" width="100" height="35" rx="12" fill="#80694f"/></>:product==="Deko / Geschenk"?<><path d="M109 77 Q90 130 109 210 Q160 231 211 210 Q230 130 211 77Z" fill={color} stroke="#777"/><path d="M109 77 Q90 130 109 210 Q160 231 211 210 Q230 130 211 77Z" fill="url(#barrel-light)"/><ellipse cx="160" cy="77" rx="51" ry="13" fill="#977855"/></>:<><path d="M93 45 Q78 133 93 219 Q160 243 227 219 Q242 133 227 45Z" fill={color} stroke="#777"/><path d="M93 45 Q78 133 93 219 Q160 243 227 219 Q242 133 227 45Z" fill="url(#barrel-light)"/><ellipse cx="160" cy="45" rx="67" ry="16" fill={color} stroke="#777"/><rect x="116" y="83" width="88" height="111" rx="5" fill="#12100f" stroke="#a88b5b"/><rect x="124" y="90" width="72" height="96" fill={led?"#796039":"#40352a"}/><path d="M124 139h72" stroke="#c49a65" strokeWidth="3"/><path d="M160 83v111" stroke={color} strokeWidth="3"/></>}
 {product!=="Sitzmöbel"&&<path d="M95 106 Q160 125 225 106 M94 205 Q160 225 226 205" stroke="#999" strokeOpacity=".5" strokeWidth="2" fill="none"/>}
 </svg>;
}
