import Link from "next/link";
import ProductImage from "./ProductImage";
import { useCart } from "../lib/cart";
import { money, GAME_LABEL, KIND_LABEL, releaseLabel } from "../lib/shared";

export default function ProductCard({ product }) {
  const { add, lines } = useCart();
  const inCart = lines.find(l => l.id === product.id)?.qty || 0;
  const cap = product.cap ?? product.stock;
  const maxed = inCart >= cap;
  const sealed = product.type !== "single";
  const pre = sealed && product.preorder;

  return (
    <article className={`card${pre ? " card-pre" : ""}`}>
      <Link href={`/product/${encodeURIComponent(product.id)}`} className="card-link">
        <div className="card-media">
          <ProductImage product={product} />
          {pre && <span className="ribbon">Pre-order</span>}
        </div>
        <div className="card-body">
          <div className="card-tags">
            <span className="tag">{GAME_LABEL[product.game]}</span>
            {!sealed
              ? product.condition && <span className="tag tag-cond">{product.condition}</span>
              : <span className="tag tag-sealed">{KIND_LABEL[product.kind] || "Sealed"}</span>}
          </div>
          <h3 className="card-title">{product.name}</h3>
          {product.set && <p className="card-set">{product.set}</p>}
          {pre && <p className="card-release">{product.releaseDate ? `Releases ${releaseLabel(product.releaseDate, { month: "short", day: "numeric", year: "numeric" })}` : "Release date TBA"}</p>}
        </div>
      </Link>
      <div className="card-foot">
        <div>
          <div className="price">{money(product.price)}</div>
          {product.market > 0 && <div className="price-market"><s>{money(product.market)}</s> <span className="save">Save {Math.round((1 - product.price / product.market) * 100)}%</span></div>}
          {product.limit > 0
            ? <div className="stock-limit">Limit {product.limit} per order</div>
            : product.stock <= 3 && <div className="stock-low">Only {product.stock} left</div>}
        </div>
        <button className="btn btn-small" onClick={() => add(product)} disabled={maxed}>
          {maxed ? (product.limit > 0 && inCart >= product.limit ? "Limit reached" : "In cart") : inCart ? `${pre ? "Pre-order" : "Add"} (${inCart})` : pre ? "Pre-order" : "Add"}
        </button>
      </div>
    </article>
  );
}
