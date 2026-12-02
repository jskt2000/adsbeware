import { useEffect, useState } from 'react';
import { AdsBewareProvider } from './adsbeware/AdsBewareContext.jsx';
import Extension from './adsbeware/Extension.jsx';
import DemoControls from './demo/DemoControls.jsx';
import { useRoute } from './lib/router.js';
import { StoreProvider, useStore } from './state/StoreContext.jsx';
import { AngryFace, Footer, Header, Toast } from './store/Layout.jsx';
import { NewsletterModal, PromoModal } from './store/Popups.jsx';
import { Deals, Home, Listing } from './screens/Catalog.jsx';
import { Cart, Checkout } from './screens/CartCheckout.jsx';
import { Account, CancelFlow, Plus } from './screens/Membership.jsx';
import ProductPage from './screens/ProductPage.jsx';

const PROMO_DELAY_MS = 1500;

function View({ route }) {
  const p = route.path;
  if (p === '/') return <Home />;
  if (p.startsWith('/product/')) return <ProductPage id={p.slice('/product/'.length)} />;
  if (p.startsWith('/category/')) return <Listing categoryId={p.slice('/category/'.length)} />;
  if (p === '/search') return <Listing query={route.query.get('q') || ''} />;
  if (p === '/deals') return <Deals fromPromo={route.query.get('from') === 'promo'} />;
  if (p === '/cart') return <Cart />;
  if (p === '/checkout') return <Checkout />;
  if (p === '/plus') return <Plus />;
  if (p === '/account') return <Account />;
  if (p === '/account/cancel') return <CancelFlow />;
  return (
    <div className="container page empty">
      <h1>Page not found</h1>
      <a href="#/" className="btn btn-primary">
        Back to the store
      </a>
    </div>
  );
}

function Shell() {
  const route = useRoute();
  const { state, dispatch } = useStore();
  const [demoOpen, setDemoOpen] = useState(() => window.location.hash.includes('demo'));

  // Scenario G: the "Weekend Setup Sale" popup appears once per demo run,
  // when the shopper comes back to the home page after viewing a product.
  useEffect(() => {
    if (route.path !== '/' || !state.viewedProduct || state.promo.shown || state.newsletter.open) return undefined;
    const t = setTimeout(() => dispatch({ type: 'PROMO_OPEN' }), PROMO_DELAY_MS);
    return () => clearTimeout(t);
  }, [route.path, state.viewedProduct, state.promo.shown, state.newsletter.open, dispatch]);

  // Presenter shortcut: Alt+Shift+D toggles demo controls.
  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey && e.shiftKey && (e.key === 'D' || e.key === 'd')) setDemoOpen((o) => !o);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <a href="#main" className="skip-link" onClick={(e) => (e.preventDefault(), document.getElementById('main')?.focus())}>
        Skip to content
      </a>
      <Header route={route} />
      <main id="main" tabIndex={-1}>
        <View route={route} key={route.path} />
      </main>
      <Footer onDemo={() => setDemoOpen((o) => !o)} />
      <Toast />
      <NewsletterModal />
      <PromoModal />
      <DemoControls open={demoOpen} onClose={() => setDemoOpen(false)} />
      <Extension />
      <AngryFace />
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AdsBewareProvider>
        <Shell />
      </AdsBewareProvider>
    </StoreProvider>
  );
}
