// CircuitCart header, footer, toast, and accessible modal shell.
import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, getProduct } from '../data/products.js';
import { navigate } from '../lib/router.js';
import { useStore } from '../state/StoreContext.jsx';

export function Logo() {
  return (
    <a href="#/" className="logo" aria-label="CircuitCart home">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="7" fill="#1d4ed8" />
        <path d="M8 10h16l-2.3 10H10.3z" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
        <circle cx="12" cy="24.5" r="1.9" fill="#fff" />
        <circle cx="20" cy="24.5" r="1.9" fill="#fff" />
      </svg>
      <span>
        Circuit<strong>Cart</strong>
      </span>
    </a>
  );
}

export function Header({ route }) {
  const { totals } = useStore();
  const [q, setQ] = useState(route.query.get('q') || '');
  useEffect(() => {
    if (route.path === '/search') setQ(route.query.get('q') || '');
  }, [route]);

  const active = (p) => (route.path === p || route.path.startsWith(`${p}/`) ? 'is-active' : '');

  return (
    <header className="site-header">
      <div className="topbar">Free shipping on every order · 30-day returns</div>
      <div className="header-main container">
        <Logo />
        <form
          className="search"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            navigate(`/search?q=${encodeURIComponent(q.trim())}`);
          }}
        >
          <label htmlFor="site-search" className="sr-only">
            Search products
          </label>
          <input id="site-search" type="search" placeholder="Search laptops, headphones, hubs…" value={q} onChange={(e) => setQ(e.target.value)} />
          <button type="submit" aria-label="Search">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2.4" />
              <path d="m16.5 16.5 4 4" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            </svg>
          </button>
        </form>
        <nav className="header-links" aria-label="Account and cart">
          <a href="#/plus" className={`hl ${active('/plus')}`}>
            <span className="plus-mark">+</span> CircuitPlus
          </a>
          <a href="#/account" className={`hl ${active('/account')}`}>
            Account
          </a>
          <a href="#/cart" className={`hl cart-link ${active('/cart')}`} aria-label={`Cart, ${totals.count} item${totals.count === 1 ? '' : 's'}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M3 4h2.5l2.2 11h10.6L20.5 7H7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
              <circle cx="9.5" cy="19.5" r="1.6" fill="currentColor" />
              <circle cx="17" cy="19.5" r="1.6" fill="currentColor" />
            </svg>
            Cart <span className="cart-count">{totals.count}</span>
          </a>
        </nav>
      </div>
      <nav className="catnav" aria-label="Categories">
        <div className="container catnav-inner">
          <a href="#/" className={route.path === '/' ? 'is-active' : ''}>
            All products
          </a>
          {CATEGORIES.map((c) => (
            <a key={c.id} href={`#/category/${c.id}`} className={route.path === `/category/${c.id}` ? 'is-active' : ''}>
              {c.label}
            </a>
          ))}
          <a href="#/deals" className={route.path === '/deals' ? 'is-active' : ''}>
            Deals
          </a>
        </div>
      </nav>
    </header>
  );
}

export function Footer({ onDemo }) {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div>
          <strong>CircuitCart</strong> is a fictional store built for CSCE 436 (Human-Computer Interaction), Texas A&amp;M University —
          Team Kids Next Door.
          <p className="footer-note">Interactive student prototype. Purchases and subscriptions are simulated.</p>
        </div>
        <div className="footer-links">
          <a href="#/account">Account</a>
          <a href="#/plus">CircuitPlus</a>
          <button type="button" className="linklike" onClick={onDemo}>
            Demo controls
          </button>
        </div>
      </div>
    </footer>
  );
}

export function Toast() {
  const { state, dispatch } = useStore();
  const t = state.toast;
  useEffect(() => {
    if (!t) return undefined;
    const id = setTimeout(() => dispatch({ type: 'CLEAR_TOAST' }), 4000);
    return () => clearTimeout(id);
  }, [t, dispatch]);
  const p = t && getProduct(t.productId);
  return (
    <div className="toast-region" aria-live="polite">
      {p && (
        <div className="toast" key={t.id}>
          <span aria-hidden="true">✓</span> Added <strong>{p.name}</strong> to your cart.
          <a href="#/cart" onClick={() => dispatch({ type: 'CLEAR_TOAST' })}>
            View cart
          </a>
        </div>
      )}
    </div>
  );
}

// Accessible store modal: focuses the dialog on open, Escape closes,
// restores focus to the previous element on close. Not a focus trap, so the
// AdsBeware panel stays reachable by keyboard.
export function Modal({ labelledBy, onEscape, children, className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const prev = document.activeElement;
    ref.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onEscape?.();
    };
    document.addEventListener('keydown', onKey);
    document.body.classList.add('modal-open');
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('modal-open');
      if (prev && typeof prev.focus === 'function' && document.contains(prev)) prev.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="modal-backdrop">
      <div ref={ref} className={`modal ${className}`} role="dialog" aria-labelledby={labelledBy} tabIndex={-1}>
        {children}
      </div>
    </div>
  );
}
