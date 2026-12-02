// CircuitCart header, footer, toast, and accessible modal shell.
import { useEffect, useRef, useState } from 'react';
import { CATEGORIES, getProduct } from '../data/products.js';
import { navigate } from '../lib/router.js';
import { useStore } from '../state/StoreContext.jsx';

// Easter egg: clicking the logo makes the cart icon bounce and say "Yippee!".
// The link still navigates home as usual.
export function Logo() {
  const [yippee, setYippee] = useState(0);
  useEffect(() => {
    if (!yippee) return undefined;
    const id = setTimeout(() => setYippee(0), 1400);
    return () => clearTimeout(id);
  }, [yippee]);

  return (
    <a href="#/" className="logo" aria-label="CircuitCart home" onClick={() => setYippee(Date.now())}>
      {yippee > 0 && (
        <span className="logo-yippee" key={`balloon-${yippee}`} aria-hidden="true">
          Yippee!
        </span>
      )}
      <svg
        key={`icon-${yippee}`}
        className={yippee ? 'logo-bounce' : undefined}
        width="30"
        height="30"
        viewBox="0 0 32 32"
        aria-hidden="true"
      >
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

// Easter egg: pressing "y" 20 times in a row shows an angry face.
// Presses only count outside text fields; any other key resets the streak,
// and held-down auto-repeat doesn't count.
const Y_PRESSES_TO_ANGER = 20;
const ANGRY_SHOW_MS = 2500;

function isTypingTarget(el) {
  if (!el || !(el instanceof Element)) return false;
  if (el.isContentEditable) return true;
  const tag = el.tagName;
  if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (tag === 'INPUT') {
    const nonText = ['button', 'checkbox', 'radio', 'submit', 'reset', 'range', 'color', 'file', 'image'];
    return !nonText.includes((el.type || '').toLowerCase());
  }
  return false;
}

export function AngryFace() {
  const [angry, setAngry] = useState(false);
  const count = useRef(0);

  useEffect(() => {
    const onKey = (e) => {
      if (isTypingTarget(e.target) || isTypingTarget(document.activeElement)) {
        count.current = 0;
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'y' || e.key === 'Y') {
        if (e.repeat) return;
        count.current += 1;
        if (count.current >= Y_PRESSES_TO_ANGER) {
          count.current = 0;
          setAngry(Date.now());
        }
      } else if (e.key !== 'Shift') {
        count.current = 0;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!angry) return undefined;
    const id = setTimeout(() => setAngry(false), ANGRY_SHOW_MS);
    return () => clearTimeout(id);
  }, [angry]);

  if (!angry) return null;
  return (
    <div className="angry-egg" key={angry} role="status" aria-live="assertive" onClick={() => setAngry(false)}>
      <div className="angry-egg-card">
        <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="56" fill="#ef4444" stroke="#991b1b" strokeWidth="4" />
          <path d="M28 40 L52 50" stroke="#1f2937" strokeWidth="6" strokeLinecap="round" />
          <path d="M92 40 L68 50" stroke="#1f2937" strokeWidth="6" strokeLinecap="round" />
          <circle cx="44" cy="58" r="6" fill="#1f2937" />
          <circle cx="76" cy="58" r="6" fill="#1f2937" />
          <path d="M38 92 Q60 74 82 92" fill="none" stroke="#1f2937" strokeWidth="6" strokeLinecap="round" />
        </svg>
        <p>Stop it!</p>
      </div>
    </div>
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
