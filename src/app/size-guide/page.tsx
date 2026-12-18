import type { Metadata } from "next";
import Link from "next/link";
import { storeInfo } from "@/lib/build-data";
import { waLink } from "@/lib/format";

export const metadata: Metadata = {
  title: "Kids' size guide",
  description:
    "Which children's shoe size fits which age, and how we help you pick the right size. N.D. Footwear, Gurugram.",
};

// The owner's age table. Keep in step with AGE_GROUPS in the backend
// (utils/website_config.js): `id` is the shop's age filter value.
const AGES = [
  { id: "0-8m", stage: "Babies", age: "0 – 8 months", sizes: ["Baby booties"] },
  { id: "10m-2y", stage: "Toddlers", age: "10 months – 2 years", sizes: ["14 – 20 (some 21)", "3 – 6"] },
  { id: "2-5y", stage: "Little kids", age: "2.5 – 5.5 years", sizes: ["6 – 11"] },
  { id: "6-14y", stage: "Big kids", age: "6 – 14 years", sizes: ["11", "12", "13", "1 – 5"] },
];

const STEPS = [
  { title: "Take a pair that fits", text: "Use your child's current footwear that fits well today." },
  { title: "Measure heel to toe", text: "Lay an inch tape inside or along the sole, from the back of the heel to the tip." },
  { title: "Send it on WhatsApp", text: "Tell us the measurement and the product you like. We'll tell you the size." },
];

/** A footprint that grows with each stage, so the cards read as a growth chart. */
function Foot({ scale }: { scale: number }) {
  return (
    <svg className="foot" viewBox="0 0 24 32" width={20 * scale} height={27 * scale} aria-hidden="true">
      <ellipse cx="12" cy="20" rx="7" ry="10" />
      <circle cx="6.5" cy="7" r="2.4" />
      <circle cx="11" cy="4.6" r="2.2" />
      <circle cx="15.2" cy="5.4" r="1.9" />
      <circle cx="18.4" cy="8" r="1.6" />
    </svg>
  );
}

export default async function SizeGuidePage() {
  const store = await storeInfo().catch(() => null);
  const ask = store ? waLink(store.whatsapp, "Hi N.D. Footwear, can you help me pick a size? My child's shoe measures ") : null;
  return (
    <div className="wrap section guide">
      <header className="stores-hero">
        <div className="eyebrow">Kids&apos; footwear</div>
        <h1 className="doc-title">Find the right size</h1>
        <p className="muted">
          Children&apos;s sizes go up quickly, and the numbers start again after 13. Find your child&apos;s age below, then
          message us if you&apos;re unsure.
        </p>
      </header>

      <section aria-labelledby="age-title">
        <h2 id="age-title">Size by age</h2>
        <ol className="age-cards">
          {AGES.map((a, i) => (
            <li key={a.id} className="age-card">
              <Foot scale={0.8 + i * 0.25} />
              <div className="age-stage">{a.stage}</div>
              <div className="age-years">{a.age}</div>
              <div className="age-sizes" aria-label={`Sizes: ${a.sizes.join(", ")}`}>
                {a.sizes.map((s) => (
                  <span key={s} className="age-size">
                    {s}
                  </span>
                ))}
              </div>
              <Link href={`/shop/?age=${encodeURIComponent(a.id)}`} className="age-shop">
                Shop this age<span className="sr-only">: {a.age}</span> <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ol>
        <p className="muted age-note">Ages are a guide. Every child grows differently, and sizes vary a little between brands.</p>
      </section>

      <section className="section" aria-labelledby="measure-title">
        <h2 id="measure-title">Not sure? Measure in a minute</h2>
        <ol className="how-steps">
          {STEPS.map((step, i) => (
            <li key={step.title} className="how-step">
              <span className="how-num" aria-hidden="true">
                {i + 1}
              </span>
              <h3>{step.title}</h3>
              <p className="muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="store-help" aria-labelledby="guide-help">
        <div>
          <h2 id="guide-help">We&apos;ll pick the size with you</h2>
          <p className="muted">
            Send the measurement on WhatsApp, or try them on at <Link href="/stores/">our stores</Link>.
          </p>
        </div>
        <div className="guide-actions">
          {ask && (
            <a className="btn btn-primary" href={ask} target="_blank" rel="noopener noreferrer">
              Ask on WhatsApp
            </a>
          )}
          <Link href="/child-sports-shoes/" className="btn">
            Shop kids&apos; shoes
          </Link>
        </div>
      </section>
    </div>
  );
}
