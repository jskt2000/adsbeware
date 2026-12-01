// Single shared source of truth for the CircuitCart store:
// cart, protection plan, checkout step, orders, membership, and store popups.
import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { getProduct, MAIN_PRODUCT_ID } from '../data/products.js';
import { PROTECTION_CENTS, SERVICE_FEE_CENTS } from '../lib/money.js';
import { load, save, remove } from '../lib/storage.js';

const KEY = 'circuitcart.state.v1';
const OFFER_MS = 15 * 60 * 1000; // fictional 15-minute "flash sale" countdown

export function initialStoreState(runId = 1) {
  return {
    runId, // increases on every demo reset so encounters are fresh and deterministic
    cart: [], // [{ id, qty }]
    // Scenario C: the plan starts selected. `touched` records that the shopper changed it themselves.
    protection: { selected: true, touched: false },
    checkoutStep: 'shipping', // shipping | payment | review | done
    orders: [], // [{ number, items, totalCents, protection }]
    lastOrder: null,
    membership: { status: 'none', version: 0, renewsOn: null }, // none | trial | active | canceled
    cancelStep: 0, // 0 = not started, 1 retention, 2 second confirm, 3 contact support, 4 done
    plusPanelOpen: false,
    offerDeadline: Date.now() + OFFER_MS,
    viewedProduct: false,
    newsletter: { open: false, shown: false, subscribed: false },
    promo: { open: false, shown: false, count: 0 },
    toast: null,
  };
}

function addDays(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const existing = state.cart.find((l) => l.id === action.id);
      const cart = existing
        ? state.cart.map((l) => (l.id === action.id ? { ...l, qty: Math.min(9, l.qty + action.qty) } : l))
        : [...state.cart, { id: action.id, qty: action.qty }];
      return { ...state, cart, toast: { id: Date.now(), productId: action.id } };
    }
    case 'SET_QTY':
      return {
        ...state,
        cart: state.cart.map((l) => (l.id === action.id ? { ...l, qty: Math.max(1, Math.min(9, action.qty)) } : l)),
      };
    case 'REMOVE':
      return { ...state, cart: state.cart.filter((l) => l.id !== action.id) };
    case 'SET_PROTECTION':
      return { ...state, protection: { selected: action.selected, touched: true } };
    case 'CLEAR_TOAST':
      return { ...state, toast: null };
    case 'CHECKOUT_STEP':
      return { ...state, checkoutStep: action.step };
    case 'PLACE_ORDER': {
      const totals = computeTotals(state, { includeFee: true });
      const number = `CC-${1041 + state.orders.length}`;
      const order = {
        number,
        items: totals.lines.map((l) => ({ name: l.product.name, qty: l.qty, lineCents: l.lineCents })),
        protection: state.protection.selected,
        totalCents: totals.finalTotal,
      };
      return {
        ...state,
        orders: [...state.orders, order],
        lastOrder: order,
        cart: [],
        protection: { selected: true, touched: false },
        checkoutStep: 'done',
      };
    }
    case 'VIEWED_PRODUCT':
      return state.viewedProduct ? state : { ...state, viewedProduct: true };
    case 'RESTART_OFFER':
      return { ...state, offerDeadline: Date.now() + OFFER_MS };
    case 'NEWSLETTER_OPEN':
      if (state.promo.open) return state;
      return { ...state, newsletter: { ...state.newsletter, open: true, shown: true } };
    case 'NEWSLETTER_CLOSE':
      return { ...state, newsletter: { ...state.newsletter, open: false, subscribed: state.newsletter.subscribed || !!action.subscribed } };
    case 'PROMO_OPEN':
      if (state.newsletter.open) return state;
      return { ...state, promo: { open: true, shown: true, count: state.promo.count + 1 } };
    case 'PROMO_CLOSE':
      return { ...state, promo: { ...state.promo, open: false } };
    case 'PLUS_PANEL':
      return { ...state, plusPanelOpen: action.open };
    case 'START_TRIAL':
      return {
        ...state,
        plusPanelOpen: false,
        cancelStep: 0,
        membership: { status: 'trial', version: state.membership.version + 1, renewsOn: addDays(7) },
      };
    case 'SEED_MEMBERSHIP':
      return {
        ...state,
        cancelStep: action.cancelStep ?? 0,
        membership: { status: 'active', version: state.membership.version + 1, renewsOn: addDays(18) },
      };
    case 'CANCEL_STEP':
      return { ...state, cancelStep: action.step };
    case 'KEEP_MEMBERSHIP':
      return { ...state, cancelStep: 0 };
    case 'CANCEL_COMPLETE':
      return { ...state, cancelStep: 4, membership: { ...state.membership, status: 'canceled', renewsOn: null } };
    case 'DEMO_CART':
      return {
        ...state,
        cart: [{ id: MAIN_PRODUCT_ID, qty: 1 }],
        protection: { selected: true, touched: false },
        checkoutStep: action.step ?? 'shipping',
        newsletter: { ...state.newsletter, open: false },
        promo: { ...state.promo, open: false },
      };
    case 'RESET':
      return initialStoreState(state.runId + 1);
    default:
      return state;
  }
}

// One function computes every total shown anywhere in the app.
export function computeTotals(state, { includeFee = false } = {}) {
  const lines = state.cart
    .map((l) => {
      const product = getProduct(l.id);
      return product ? { ...l, product, lineCents: product.priceCents * l.qty } : null;
    })
    .filter(Boolean);
  const subtotal = lines.reduce((sum, l) => sum + l.lineCents, 0);
  const count = lines.reduce((sum, l) => sum + l.qty, 0);
  const protection = lines.length && state.protection.selected ? PROTECTION_CENTS : 0;
  const cartTotal = subtotal + protection;
  const fee = lines.length ? SERVICE_FEE_CENTS : 0;
  const finalTotal = cartTotal + fee;
  return { lines, subtotal, count, protection, cartTotal, fee, finalTotal, total: includeFee ? finalTotal : cartTotal };
}

const StoreCtx = createContext(null);

export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => {
    const saved = load(KEY, initialStoreState());
    // Popups and toasts never survive a reload.
    return {
      ...saved,
      toast: null,
      newsletter: { ...saved.newsletter, open: false },
      promo: { ...saved.promo, open: false },
    };
  });

  useEffect(() => {
    save(KEY, state);
  }, [state]);

  const value = useMemo(() => {
    const totals = computeTotals(state);
    return {
      state,
      dispatch,
      totals,
      reset: () => {
        remove(KEY);
        dispatch({ type: 'RESET' });
      },
    };
  }, [state]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreCtx);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
