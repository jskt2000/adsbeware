// Presenter shortcuts for rehearsals. Collapsed by default; opened from the footer
// (or with the URL #/?demo or the keyboard shortcut Alt+Shift+D).
import { useAdsBeware } from '../adsbeware/AdsBewareContext.jsx';
import { MAIN_PRODUCT_ID } from '../data/products.js';
import { navigate } from '../lib/router.js';
import { useStore } from '../state/StoreContext.jsx';

export default function DemoControls({ open, onClose }) {
  const store = useStore();
  const ab = useAdsBeware();
  const { dispatch } = store;
  if (!open) return null;

  const closeModals = () => {
    dispatch({ type: 'NEWSLETTER_CLOSE' });
    dispatch({ type: 'PROMO_CLOSE' });
  };

  const actions = [
    {
      label: 'Reset everything',
      run: () => {
        store.reset();
        ab.reset();
        navigate('/');
      },
    },
    { label: 'Main product (headphones)', run: () => (closeModals(), navigate(`/product/${MAIN_PRODUCT_ID}`)) },
    {
      label: 'Newsletter popup (confirmshaming)',
      run: () => {
        dispatch({ type: 'PROMO_CLOSE' });
        dispatch({ type: 'NEWSLETTER_OPEN' });
      },
    },
    { label: 'Cart with 1 headphones', run: () => (dispatch({ type: 'DEMO_CART' }), navigate('/cart')) },
    { label: 'Checkout final review', run: () => (dispatch({ type: 'DEMO_CART', step: 'review' }), navigate('/checkout')) },
    { label: 'Trial offer', run: () => (closeModals(), dispatch({ type: 'PLUS_PANEL', open: true }), navigate('/plus')) },
    {
      label: 'Cancellation (seeded membership)',
      run: () => {
        closeModals();
        dispatch({ type: 'SEED_MEMBERSHIP', cancelStep: 1 });
        navigate('/account/cancel');
      },
    },
    {
      label: 'Misleading-close popup',
      run: () => {
        dispatch({ type: 'NEWSLETTER_CLOSE' });
        dispatch({ type: 'PROMO_OPEN' });
      },
    },
    { label: ab.prefs.paused ? 'Enable AdsBeware' : 'Disable AdsBeware', run: () => ab.setPaused(!ab.prefs.paused) },
  ];

  return (
    <section className="demo-drawer" aria-label="Demo controls">
      <header>
        <strong>Demo controls</strong>
        <span className="muted small">for presenters</span>
        <button type="button" className="ab-icon-btn" onClick={onClose} aria-label="Close demo controls">
          ✕
        </button>
      </header>
      <div className="demo-grid">
        {actions.map((a) => (
          <button key={a.label} type="button" onClick={a.run} className={a.label === 'Reset everything' ? 'is-reset' : ''}>
            {a.label}
          </button>
        ))}
      </div>
    </section>
  );
}
