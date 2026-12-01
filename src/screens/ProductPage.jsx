// Product detail. The Pulse headphones page contains Scenario A (urgency/scarcity).
import { useEffect, useState } from 'react';
import Evidence from '../adsbeware/Evidence.jsx';
import { getProduct, PRODUCTS } from '../data/products.js';
import { formatCents } from '../lib/money.js';
import { useStore } from '../state/StoreContext.jsx';
import ProductArt from '../store/ProductArt.jsx';
import { ProductCard } from './Catalog.jsx';

const NEWSLETTER_DELAY_MS = 6000; // Scenario B appears after browsing a product, not on page load

export default function ProductPage({ id }) {
  const product = getProduct(id);
  const { state, dispatch } = useStore();
  const [qty, setQty] = useState(1);

  useEffect(() => setQty(1), [id]);
  useEffect(() => {
    dispatch({ type: 'VIEWED_PRODUCT' });
  }, [dispatch]);

  // Newsletter popup (confirmshaming) once per demo run, after browsing a product.
  useEffect(() => {
    if (state.newsletter.shown) return undefined;
    const t = setTimeout(() => dispatch({ type: 'NEWSLETTER_OPEN' }), NEWSLETTER_DELAY_MS);
    return () => clearTimeout(t);
  }, [id, state.newsletter.shown, dispatch]);

  if (!product) {
    return (
      <div className="container page empty">
        <h1>Product not found</h1>
        <a href="#/" className="btn btn-primary">
          Back to the store
        </a>
      </div>
    );
  }

  const related = PRODUCTS.filter((p) => p.id !== id && p.category === product.category).slice(0, 3);
  const more = related.length ? related : PRODUCTS.filter((p) => p.id !== id).slice(0, 3);

  return (
    <div className="container page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="#/">Home</a> / <a href={`#/category/${product.category}`}>{product.category[0].toUpperCase() + product.category.slice(1)}</a> /{' '}
        <span>{product.name}</span>
      </nav>
      <div className="pdp">
        <div className="pdp-art">
          <ProductArt product={product} size="xl" />
        </div>
        <div className="pdp-info">
          <h1>{product.name}</h1>
          <p className="pdp-tag">{product.tagline}</p>

          {product.wasCents ? (
            <FlashOffer product={product} />
          ) : (
            <p className="pdp-price">{formatCents(product.priceCents)}</p>
          )}

          <div className="buy-row">
            <label htmlFor="qty" className="sr-only">
              Quantity
            </label>
            <select id="qty" value={qty} onChange={(e) => setQty(Number(e.target.value))}>
              {[1, 2, 3, 4, 5].map((n) => (
                <option key={n} value={n}>
                  Qty {n}
                </option>
              ))}
            </select>
            <button type="button" className="btn btn-primary btn-lg" onClick={() => dispatch({ type: 'ADD', id: product.id, qty })}>
              Add to cart
            </button>
          </div>
          <p className="muted small">Free shipping · 30-day returns · Ships in 1–2 business days</p>

          <h2 className="sub-h">About this item</h2>
          <p>{product.description}</p>
          <h2 className="sub-h">Specifications</h2>
          <ul className="specs">
            {product.specs.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </div>

      <section aria-labelledby="more-h">
        <h2 id="more-h" className="section-h">
          You might also like
        </h2>
        <div className="grid grid-3">
          {more.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}

// Scenario A: sale banner + live countdown + "Only 2 left" stock message.
function FlashOffer({ product }) {
  const { state, dispatch } = useStore();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const remaining = Math.max(0, state.offerDeadline - now);
  useEffect(() => {
    if (remaining <= 0) dispatch({ type: 'RESTART_OFFER' }); // fictional timer quietly restarts
  }, [remaining, dispatch]);
  const mm = String(Math.floor(remaining / 60000)).padStart(2, '0');
  const ss = String(Math.floor((remaining % 60000) / 1000)).padStart(2, '0');
  const pct = Math.round((1 - product.priceCents / product.wasCents) * 100);

  return (
    <Evidence
      className="flash"
      scenarioId="product-urgency"
      encounterId={`${product.id}-r${state.runId}`}
      id="pulse-offer"
    >
      <div className="flash-banner">⚡ FLASH SALE · {pct}% OFF</div>
      <div className="flash-body">
        <p className="pdp-price">
          {formatCents(product.priceCents)} <s className="was">{formatCents(product.wasCents)}</s>
        </p>
        <p className="flash-timer">
          Sale ends in{' '}
          <span className="timer" aria-label={`${Number(mm)} minutes ${Number(ss)} seconds`} role="timer">
            {mm}:{ss}
          </span>
        </p>
        <p className="flash-stock">
          <span className="dot-red" aria-hidden="true" /> Only 2 left at this price!
        </p>
      </div>
    </Evidence>
  );
}
