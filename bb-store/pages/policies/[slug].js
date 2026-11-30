import Link from "next/link";
import Layout from "../../components/Layout";
import { shippingConfig } from "../../lib/shipping";
import { POLICIES } from "../../lib/site";

// Store policies, written from how the site actually works (shipping rules in lib/shipping.js).
// Review the wording before launch; edit the text below to change it.
const UPDATED = "December 1, 2026";
const m = c => `$${(c / 100).toFixed(2)}`;

function content(slug, c, contact) {
  const email = contact.email ? <a href={`mailto:${contact.email}`}>{contact.email}</a> : "the email on our Contact section";
  switch (slug) {
    case "shipping": return [
      ["Where we ship", <>We ship within the United States. Shipping options and prices are shown in your cart and at checkout.</>],
      ["Shipping rates", <ul>
        {c.freeMinCents > 0 && <li><b>Free tracked shipping</b> on orders of {m(c.freeMinCents)} or more.</li>}
        <li><b>Tracked shipping:</b> {m(c.trackedCents)} for most orders, or {m(c.boxCents)} for orders with a booster box or other large sealed item.</li>
        <li><b>Bulk singles</b> (cards under {m(c.bulkMaxCents)}): orders need {m(c.minOrderCents)} to ship. Up to {c.envelopeMaxCards} bulk cards can ship in an untracked envelope for {m(c.envelopeCents)}; untracked envelopes can’t be traced if lost.</li>
        <li><b>Vault cards</b> from virtual packs ship for {m(c.vaultCents)} on their own, or free in the same package as a store order.</li>
      </ul>],
      ["When it ships", <>We pack orders on business days and email your tracking number when your order ships. Pre-orders ship on or after the release date (see the <Link href="/policies/preorders">pre-order policy</Link>).</>],
      ...(c.pickup ? [["Local pickup", <>Pickup is free with no minimum at <b>{c.pickupName}</b>, {c.pickupAddress}. Choose “Store pickup” at checkout and we’ll text you when your order is ready. Please bring your order confirmation.</>]] : []),
      ["Lost or damaged packages", <>Tracked packages are covered by the carrier’s tracking: if tracking shows a problem, email {email} and we’ll work with the carrier. If something arrives damaged, email us within 3 days of delivery with photos of the package and items.</>],
    ];
    case "preorders": return [
      ["Paying for pre-orders", <>Pre-orders are charged in full at checkout. Your price is locked when you order: it won’t go up if the market price rises, and it won’t be lowered if prices drop.</>],
      ["Release dates", <>Release dates are set by the publisher and can change. Your pre-order ships (or is ready for pickup) on or after the release date. If a date moves, your order moves with it.</>],
      ["Separate checkout", <>Pre-orders check out separately from items that are in stock, so in-stock items ship right away and each order has one ship date.</>],
      ["No cancellations", <>Pre-order sales are final and can’t be cancelled or changed after checkout.</>],
      ["Allocation", <>We order pre-order stock from distributors before release. If our allocation comes in short and we can’t fill your pre-order, we refund what we can’t fill in full, to your original payment method.</>],
      ["Limits", <>Some items have a limit per customer, shown on the product page. We may cancel and refund orders that get around limits (for example, several orders to one address).</>],
      ["Promos", <>Promo cards or bonuses are included only when the product page says so.</>],
    ];
    case "returns": return [
      ["All sales are final", <>Trading card prices change every day, so we don’t accept returns or exchanges on singles, sealed product or pre-orders.</>],
      ["If something’s wrong", <>If your order arrives damaged, or isn’t what you ordered, email {email} within 3 days of delivery with your order details and photos. We’ll fix it with a replacement or a refund.</>],
      ["Refunds", <>Approved refunds go back to your original payment method. Your bank may take 5–10 business days to show it.</>],
      ["Virtual packs and pack credit", <>Pack openings are final. Pack credit isn’t refundable as cash; cards in your vault can be sold back or shipped as described in the <Link href="/packs/rules">pack rules</Link>.</>],
    ];
    case "privacy": return [
      ["What we collect", <ul>
        <li><b>Orders:</b> your name, email, phone, and shipping address, collected at checkout.</li>
        <li><b>Payments:</b> processed by Stripe. We never see or store your full card number.</li>
        <li><b>Accounts:</b> your email (and password, stored encrypted) if you sign in for packs, your vault or selling cards.</li>
        <li><b>Selling to us:</b> the photos and card details you submit.</li>
        <li><b>Newsletter:</b> your email, if you sign up.</li>
        <li><b>Your cart</b> is saved in your own browser.</li>
      </ul>],
      ["How we use it", <>To fill and ship orders, run your account, pay you for cards you sell us, answer questions, and send the newsletter if you signed up. We don’t sell your information.</>],
      ["Who we share it with", <>Only the services that run the store: Stripe (payments), our hosting and database providers, and shipping carriers (your address, to deliver your order).</>],
      ["Your choices", <>You can unsubscribe from emails at any time, or email {email} to see, correct or delete your information.</>],
      ["Age", <>Virtual packs are for ages 18 and up.</>],
    ];
    case "terms": return [
      ["Using this site", <>By shopping at Bearded Bear TCG you agree to these terms and our policies for <Link href="/policies/shipping">shipping</Link>, <Link href="/policies/preorders">orders and pre-orders</Link>, <Link href="/policies/returns">refunds</Link> and <Link href="/policies/privacy">privacy</Link>.</>],
      ["Products and prices", <>We describe and photograph items as accurately as we can. Condition grades on singles are our honest assessment. Prices can change at any time; you pay the price shown at checkout. If an item is listed at an obvious pricing error, or sells out at the same moment, we may cancel and refund that item.</>],
      ["Orders", <>Your order is accepted when it ships or is ready for pickup. We may limit quantities or cancel orders that appear to be for resale bots or fraud, with a full refund.</>],
      ["Virtual packs", <>Virtual packs are for ages 18 and up. Each pack pulls one real card at random from the pool shown, with odds listed on the pack page. Pack credit has no cash value. See the <Link href="/packs/rules">pack rules &amp; odds</Link>.</>],
      ["Selling cards to us", <>Offers are based on the photos you send. We may revise or cancel an offer if the card arrives in different condition or isn’t authentic.</>],
      ["Contact", <>Questions about these terms: {email}.</>],
    ];
    default: return null;
  }
}

export default function Policy({ slug, cfg, contact }) {
  const page = POLICIES.find(p => p.slug === slug);
  const sections = content(slug, cfg, contact);
  return (
    <Layout title={page.label} description={`${page.label} for Bearded Bear TCG.`}>
      <section className="wrap section policy-page">
        <nav className="crumbs"><Link href="/">Home</Link> / Policies</nav>
        <div className="policy-layout">
          <aside className="policy-nav">
            {POLICIES.map(p => <Link key={p.slug} href={`/policies/${p.slug}`} className={p.slug === slug ? "on" : ""}>{p.label}</Link>)}
            <Link href="/packs/rules">Pack rules &amp; odds</Link>
          </aside>
          <article className="policy-body">
            <h1 className="page-title">{page.label}</h1>
            <p className="muted small">Last updated {UPDATED}</p>
            {sections.map(([h, body]) => (
              <section key={h}>
                <h2>{h}</h2>
                {typeof body === "string" ? <p>{body}</p> : body.type === "ul" ? body : <p>{body}</p>}
              </section>
            ))}
          </article>
        </div>
      </section>
    </Layout>
  );
}

export async function getServerSideProps({ params, res }) {
  if (!POLICIES.some(p => p.slug === params.slug)) return { notFound: true };
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  return { props: { slug: params.slug, cfg: shippingConfig(), contact: { email: process.env.CONTACT_EMAIL || "" } } };
}
