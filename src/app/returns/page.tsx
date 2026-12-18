import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Delivery, returns & exchange",
  description:
    "Delivery charges, returns and exchanges at N.D. Footwear, Gurugram: returns only for unused products with a manufacturing defect, one exchange within 7 days.",
};

// The owner's policy (2026-12-09). Keep the short checkout line in CartView in step with it.
export default function ReturnsPage() {
  return (
    <div className="wrap section guide">
      <div className="eyebrow">Before you order</div>
      <h1 className="doc-title">Delivery, returns &amp; exchange</h1>
      <p className="lead muted">Please read this before placing your order.</p>

      <h2>Delivery charges</h2>
      <p>
        Delivery costs at least <b>₹30</b>. The final charge depends on your distance from our store, and we tell you
        the amount when we call to confirm your order.
      </p>

      <h2>Returns</h2>
      <ul className="guide-steps">
        <li>
          We do <b>not</b> accept returns, except for a <b>manufacturing defect</b>.
        </li>
        <li>
          A product with a manufacturing defect can be returned only if it is <b>unused</b>. Please check your footwear
          before wearing it.
        </li>
        <li>
          If a product has a manufacturing defect and you use it anyway, it <b>cannot be returned</b>.
        </li>
        <li>
          Report the defect within <b>7 days</b> of receiving the product. Send us a <b>photo or video of the defect</b> on WhatsApp first.
        </li>
        <li>
          Return it in its <b>original box</b>.
        </li>
        <li>
          We <b>replace</b> it with the same product if we have it. If not, you can choose another product or a{" "}
          <b>refund</b> by UPI or cash.
        </li>
      </ul>

      <h2>Exchange</h2>
      <ul className="guide-steps">
        <li>You can exchange a product for a smaller or bigger size, or for any other product.</li>
        <li>If the new product costs more or less, the price difference applies.</li>
        <li>
          Exchange within <b>7 days</b> of receiving the product.
        </li>
        <li>
          A product can be exchanged <b>only once</b>.
        </li>
        <li>
          The product must be <b>unused and undamaged</b>, in its <b>original box</b>.
        </li>
      </ul>

      <div className="panel" style={{ maxWidth: 640 }}>
        <p className="muted" style={{ margin: 0 }}>
          For a return or exchange, message us on WhatsApp (the green button in the corner) or visit{" "}
          <Link href="/stores/">our stores</Link>.
        </p>
      </div>
    </div>
  );
}
