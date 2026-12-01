// Home, category, search, and deals listings.
import { CATEGORIES, PRODUCTS, getProduct } from '../data/products.js';
import { formatCents } from '../lib/money.js';
import { useStore } from '../state/StoreContext.jsx';
import ProductArt from '../store/ProductArt.jsx';

export function ProductCard({ product }) {
  const { dispatch } = useStore();
  return (
    <article className="card">
      <a href={`#/product/${product.id}`} className="card-link">
        <ProductArt product={product} />
        <h3>{product.name}</h3>
      </a>
      <p className="card-tag">{product.tagline}</p>
      <div className="card-foot">
        <span className="price">
          {formatCents(product.priceCents)}
          {product.wasCents && <s className="was">{formatCents(product.wasCents)}</s>}
        </span>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={() => dispatch({ type: 'ADD', id: product.id, qty: 1 })}
          aria-label={`Add ${product.name} to cart`}
        >
          Add to cart
        </button>
      </div>
    </article>
  );
}

function Grid({ products }) {
  return (
    <div className="grid">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

export function Home() {
  const featured = getProduct('pulse-headphones');
  return (
    <div className="container page">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">New semester essentials</p>
          <h1>Tech that keeps up with your schedule.</h1>
          <p>Laptops, audio, and desk upgrades with free shipping and 30-day returns.</p>
          <div className="hero-actions">
            <a href={`#/product/${featured.id}`} className="btn btn-primary">
              Shop Pulse headphones
            </a>
            <a href="#/category/accessories" className="btn btn-ghost">
              Browse accessories
            </a>
          </div>
        </div>
        <div className="hero-art">
          <ProductArt product={featured} size="lg" />
        </div>
      </section>

      <section aria-labelledby="cats-h">
        <h2 id="cats-h" className="section-h">
          Shop by category
        </h2>
        <div className="cat-tiles">
          {CATEGORIES.map((c) => {
            const n = PRODUCTS.filter((p) => p.category === c.id).length;
            return (
              <a key={c.id} href={`#/category/${c.id}`} className="cat-tile">
                <strong>{c.label}</strong>
                <span>
                  {n} product{n === 1 ? '' : 's'}
                </span>
              </a>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="pop-h">
        <h2 id="pop-h" className="section-h">
          Popular right now
        </h2>
        <Grid products={PRODUCTS} />
      </section>
    </div>
  );
}

export function Listing({ categoryId, query }) {
  let products = PRODUCTS;
  let title = 'All products';
  if (categoryId) {
    const cat = CATEGORIES.find((c) => c.id === categoryId);
    title = cat ? cat.label : 'Category';
    products = PRODUCTS.filter((p) => p.category === categoryId);
  }
  if (query !== undefined) {
    const q = query.trim().toLowerCase();
    title = q ? `Results for “${query.trim()}”` : 'All products';
    products = q
      ? PRODUCTS.filter((p) => [p.name, p.category, p.tagline, p.description, ...p.specs].join(' ').toLowerCase().includes(q))
      : PRODUCTS;
  }
  return (
    <div className="container page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="#/">Home</a> / <span>{title}</span>
      </nav>
      <h1 className="page-h">{title}</h1>
      <p className="muted">
        {products.length} product{products.length === 1 ? '' : 's'}
      </p>
      {products.length ? (
        <Grid products={products} />
      ) : (
        <div className="empty">
          <p>No products match that search.</p>
          <a href="#/" className="btn btn-primary">
            Browse all products
          </a>
        </div>
      )}
    </div>
  );
}

export function Deals({ fromPromo }) {
  const picks = ['vector-mouse', 'linkdock-hub', 'volt-charger', 'orbit-webcam', 'pulse-headphones'].map(getProduct);
  return (
    <div className="container page">
      <nav className="crumbs" aria-label="Breadcrumb">
        <a href="#/">Home</a> / <span>Deals</span>
      </nav>
      {fromPromo && (
        <p className="notice" role="status">
          You were taken to this page from the Weekend Setup Sale popup.
        </p>
      )}
      <h1 className="page-h">Weekend Setup Sale</h1>
      <p className="muted">Desk and gaming accessories picked for students. Prices shown are the prices you pay before checkout fees.</p>
      <div className="grid">
        {picks.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}
