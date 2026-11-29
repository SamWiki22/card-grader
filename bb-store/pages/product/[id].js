import Link from "next/link";
import { useState } from "react";
import Layout from "../../components/Layout";
import ProductImage from "../../components/ProductImage";
import OfferForm from "../../components/OfferForm";
import { useCart } from "../../lib/cart";
import { getProduct, shopInfo } from "../../lib/catalog";
import { money, GAME_LABEL, CONDITION_LABEL, CATEGORIES, KIND_LABEL, releaseLabel } from "../../lib/shared";

export default function ProductPage({ product, info }) {
  const { add, lines } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const inCart = lines.find(l => l.id === product.id)?.qty || 0;
  const cap = product.cap ?? product.stock;
  const room = Math.max(0, cap - inCart);
  const soldOut = product.stock <= 0;
  const sealed = product.type !== "single";
  const pre = sealed && product.preorder;
  const release = releaseLabel(product.releaseDate, { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  const releaseShort = releaseLabel(product.releaseDate);
  const kind = KIND_LABEL[product.kind] || "Sealed";

  function onAdd() {
    add(product, Math.min(qty, room));
    setAdded(true);
    setQty(1);
  }

  return (
    <Layout title={pre ? `Pre-order: ${product.name}` : product.name} description={`${pre ? "Pre-order " : ""}${product.name}${product.set ? ` — ${product.set}` : ""} for ${money(product.price)} at Bearded Bear TCG.${pre && releaseShort ? ` Releases ${releaseShort}.` : ""}`}>
      <section className="wrap section">
        <nav className="crumbs">
          <Link href="/shop">Shop</Link> / <Link href={`/shop?category=${product.category}`}>{CATEGORIES[product.category].label}</Link>
          {pre && <> / <Link href="/shop?category=sealed&avail=preorder">Pre-orders</Link></>}
          {" "}/ <Link href={`/shop?game=${product.game}${sealed ? "&category=sealed" : ""}`}>{GAME_LABEL[product.game]}</Link>
        </nav>
        <div className="product">
          <div className="product-media">
            <ProductImage product={product} className="product-hero" />
            {pre && <span className="ribbon ribbon-lg">Pre-order</span>}
          </div>
          <div className="product-info">
            <div className="card-tags">
              <span className="tag">{GAME_LABEL[product.game]}</span>
              {sealed ? <span className="tag tag-sealed">{kind}</span> : product.condition && <span className="tag tag-cond">{product.condition}</span>}
              {pre && <span className="tag tag-pre">Pre-order</span>}
            </div>
            <h1>{product.name}</h1>
            {product.set && <p className="product-set">{product.set}</p>}
            {pre && (
              <div className="release-banner">
                <span className="release-icon" aria-hidden="true">◆</span>
                <div>
                  <b>{release ? `Releases ${release}` : "Release date to be announced"}</b>
                  <span>Ships on release day. Pre-orders are checked out separately from in-stock items.</span>
                </div>
              </div>
            )}
            <div className="product-price">{money(product.price)}</div>
            <dl className="specs">
              {sealed && <><dt>Product</dt><dd>{kind}</dd></>}
              {product.set && <><dt>Set</dt><dd>{product.set}</dd></>}
              <dt>Game</dt><dd>{GAME_LABEL[product.game]}</dd>
              {!sealed && product.condition && <><dt>Condition</dt><dd>{CONDITION_LABEL[product.condition] || product.condition}</dd></>}
              {sealed && <><dt>Condition</dt><dd>Factory sealed</dd></>}
              {sealed && releaseShort && <><dt>{pre ? "Release date" : "Released"}</dt><dd>{releaseShort}</dd></>}
              <dt>Availability</dt>
              <dd className={soldOut ? "" : pre ? "avail-pre" : "avail-in"}>{soldOut ? "Sold out" : pre ? (product.stock <= 3 ? `Pre-order · only ${product.stock} left` : "Pre-order open") : product.stock <= 3 ? `Only ${product.stock} left` : "In stock"}</dd>
              {product.limit > 0 && <><dt>Limit</dt><dd>{product.limit} per customer</dd></>}
            </dl>
            {soldOut ? (
              <p className="notice">This one’s gone — check the <Link href={`/shop?game=${product.game}`}>{GAME_LABEL[product.game]} shelf</Link> for more.</p>
            ) : (
              <div className="buy-row">
                <div className="qty">
                  <button type="button" onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="Decrease quantity">−</button>
                  <span aria-live="polite">{qty}</span>
                  <button type="button" onClick={() => setQty(q => Math.min(room || 1, q + 1))} aria-label="Increase quantity">+</button>
                </div>
                <button className="btn" onClick={onAdd} disabled={room === 0}>{room === 0 ? (product.limit > 0 && inCart >= product.limit ? `Limit ${product.limit} — in your cart` : "All in your cart") : pre ? "Pre-order now" : "Add to cart"}</button>
              </div>
            )}
            {added && <p className="added">Added! <Link href="/cart">View cart →</Link></p>}
            {pre && !soldOut && <p className="muted small pre-terms">You’re charged when you check out. If our allocation comes in short, we refund you in full.</p>}
            {sealed && (
              <ul className="trust">
                <li><span aria-hidden="true">✓</span>Factory sealed</li>
                {info.checkoutEnabled && <li><span aria-hidden="true">✓</span>Secure checkout</li>}
                {info.freeShippingMin > 0 && <li><span aria-hidden="true">✓</span>Free shipping over {money(info.freeShippingMin)}</li>}
                {info.shipping?.pickup && <li><span aria-hidden="true">✓</span>Free local pickup</li>}
              </ul>
            )}
            {!soldOut && !pre && <OfferForm product={product} />}
          </div>
        </div>
        {product.description && (
          <section className="product-desc">
            <h2>{sealed ? "What’s inside" : "Details"}</h2>
            <p>{product.description}</p>
          </section>
        )}
      </section>
    </Layout>
  );
}

export async function getServerSideProps({ params, res }) {
  let product = null;
  try { product = await getProduct(params.id); } catch (e) { console.error(e); }
  if (!product || product.price <= 0) return { notFound: true };
  res.setHeader("Cache-Control", "public, s-maxage=30, stale-while-revalidate=300");
  return { props: { product, info: shopInfo() } };
}
