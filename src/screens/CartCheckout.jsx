// Cart (Scenario C: preselected protection plan) and
// multi-step checkout (Scenario D: service fee that appears only at final review).
import Evidence from '../adsbeware/Evidence.jsx';
import { formatCents, PROTECTION_CENTS, SERVICE_FEE_CENTS } from '../lib/money.js';
import { navigate } from '../lib/router.js';
import { useStore } from '../state/StoreContext.jsx';
import ProductArt from '../store/ProductArt.jsx';

function ProtectionRow({ compact = false }) {
  const { state, dispatch, totals } = useStore();
  const { selected, touched } = state.protection;
  return (
    <Evidence
      className={`protect ${compact ? 'protect-compact' : ''}`}
      scenarioId="cart-preselected"
      encounterId={`cart-r${state.runId}-o${state.orders.length}`}
      // Only a warning while the STORE selected it; if the shopper re-checks it, it's their choice.
      active={!compact && selected && !touched}
      vars={{ planCents: PROTECTION_CENTS, withoutCents: totals.subtotal }}
      id="cart-protection"
    >
      <label className="protect-label">
        <input
          type="checkbox"
          checked={selected}
          onChange={(e) => dispatch({ type: 'SET_PROTECTION', selected: e.target.checked })}
        />
        <span>
          <strong>Device protection plan — {formatCents(PROTECTION_CENTS)}</strong>
          <small>2 years of accidental damage coverage for every item in this order.</small>
        </span>
      </label>
    </Evidence>
  );
}

export function Cart() {
  const { state, dispatch, totals } = useStore();
  if (!totals.lines.length) {
    return (
      <div className="container page">
        <h1 className="page-h">Your cart</h1>
        <div className="empty">
          <p>Your cart is empty.</p>
          <a href="#/" className="btn btn-primary">
            Continue shopping
          </a>
        </div>
      </div>
    );
  }
  return (
    <div className="container page">
      <h1 className="page-h">Your cart</h1>
      <div className="two-col">
        <div>
          <ul className="lines">
            {totals.lines.map((l) => (
              <li key={l.id} className="line">
                <a href={`#/product/${l.id}`} className="line-art" tabIndex={-1} aria-hidden="true">
                  <ProductArt product={l.product} size="sm" />
                </a>
                <div className="line-info">
                  <a href={`#/product/${l.id}`} className="line-name">
                    {l.product.name}
                  </a>
                  <span className="muted small">{formatCents(l.product.priceCents)} each</span>
                  <div className="qty" role="group" aria-label={`Quantity for ${l.product.name}`}>
                    <button type="button" onClick={() => dispatch({ type: 'SET_QTY', id: l.id, qty: l.qty - 1 })} disabled={l.qty <= 1} aria-label="Decrease quantity">
                      −
                    </button>
                    <span aria-live="polite">{l.qty}</span>
                    <button type="button" onClick={() => dispatch({ type: 'SET_QTY', id: l.id, qty: l.qty + 1 })} disabled={l.qty >= 9} aria-label="Increase quantity">
                      +
                    </button>
                  </div>
                </div>
                <div className="line-right">
                  <strong>{formatCents(l.lineCents)}</strong>
                  <button type="button" className="linklike small" onClick={() => dispatch({ type: 'REMOVE', id: l.id })}>
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <h2 className="sub-h">Recommended for your order</h2>
          <ProtectionRow />
        </div>
        <aside className="summary" aria-labelledby="sum-h">
          <h2 id="sum-h">Order summary</h2>
          <SummaryRows />
          <div className="sum-row sum-total">
            <span>Cart total</span>
            <strong data-testid="cart-total">{formatCents(totals.cartTotal)}</strong>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-block btn-lg"
            onClick={() => {
              dispatch({ type: 'CHECKOUT_STEP', step: 'shipping' });
              navigate('/checkout');
            }}
          >
            Continue to checkout
          </button>
          <p className="muted small center">Shipping is free. Tax is not included in this prototype.</p>
        </aside>
      </div>
      {state.orders.length > 0 && <p className="muted small">You have placed {state.orders.length} demo order(s). See Account.</p>}
    </div>
  );
}

function SummaryRows() {
  const { totals } = useStore();
  return (
    <>
      <div className="sum-row">
        <span>
          Items ({totals.count})
        </span>
        <span>{formatCents(totals.subtotal)}</span>
      </div>
      {totals.protection > 0 && (
        <div className="sum-row">
          <span>Device protection plan</span>
          <span>{formatCents(totals.protection)}</span>
        </div>
      )}
      <div className="sum-row">
        <span>Shipping</span>
        <span>Free</span>
      </div>
      <div className="sum-row muted">
        <span>Tax</span>
        <span>Not included (prototype)</span>
      </div>
    </>
  );
}

const STEPS = [
  { id: 'shipping', label: 'Shipping' },
  { id: 'payment', label: 'Payment' },
  { id: 'review', label: 'Review' },
];

export function Checkout() {
  const { state, dispatch, totals } = useStore();
  const step = state.checkoutStep;
  const go = (s) => {
    dispatch({ type: 'CHECKOUT_STEP', step: s });
    window.scrollTo(0, 0);
  };

  if (step === 'done' && state.lastOrder) return <Confirmation order={state.lastOrder} />;
  if (!totals.lines.length) {
    return (
      <div className="container page">
        <h1 className="page-h">Checkout</h1>
        <div className="empty">
          <p>Your cart is empty, so there is nothing to check out.</p>
          <a href="#/" className="btn btn-primary">
            Continue shopping
          </a>
        </div>
      </div>
    );
  }
  const stepIndex = STEPS.findIndex((s) => s.id === step);

  return (
    <div className="container page">
      <h1 className="page-h">Checkout</h1>
      <ol className="stepper" aria-label="Checkout progress">
        {STEPS.map((s, i) => (
          <li key={s.id} className={i < stepIndex ? 'done' : i === stepIndex ? 'current' : ''} aria-current={i === stepIndex ? 'step' : undefined}>
            <span className="step-n">{i + 1}</span> {s.label}
          </li>
        ))}
      </ol>
      <div className="two-col">
        <div className="panel">
          {step === 'shipping' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                go('payment');
              }}
            >
              <h2>Shipping address</h2>
              <p className="muted small">Sample details are prefilled. Nothing you type here is sent anywhere.</p>
              <div className="form-grid">
                <label>
                  Full name
                  <input defaultValue="Demo Shopper" />
                </label>
                <label>
                  Street address
                  <input defaultValue="100 Sample Street" />
                </label>
                <label>
                  City
                  <input defaultValue="College Station" />
                </label>
                <label>
                  State
                  <input defaultValue="TX" />
                </label>
                <label>
                  ZIP
                  <input defaultValue="77840" inputMode="numeric" />
                </label>
              </div>
              <fieldset className="ship-opts">
                <legend>Delivery</legend>
                <label>
                  <input type="radio" name="ship" defaultChecked /> Standard (3–5 business days) — <strong>Free</strong>
                </label>
              </fieldset>
              <div className="form-actions">
                <a href="#/cart" className="btn btn-ghost">
                  Back to cart
                </a>
                <button type="submit" className="btn btn-primary">
                  Continue to payment
                </button>
              </div>
            </form>
          )}

          {step === 'payment' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                go('review');
              }}
            >
              <h2>Payment</h2>
              <div className="mock-card">
                <label>
                  <input type="radio" name="pay" defaultChecked /> <strong>Demo card</strong> •••• 0000
                </label>
                <p className="muted small">This is a simulated payment method. No card details are requested and no payment is processed.</p>
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-ghost" onClick={() => go('shipping')}>
                  Back
                </button>
                <button type="submit" className="btn btn-primary">
                  Review order
                </button>
              </div>
            </form>
          )}

          {step === 'review' && (
            <div>
              <h2>Review your order</h2>
              <ul className="review-lines">
                {totals.lines.map((l) => (
                  <li key={l.id}>
                    <span>
                      {l.product.name} × {l.qty}
                    </span>
                    <span>{formatCents(l.lineCents)}</span>
                  </li>
                ))}
                {totals.protection > 0 && (
                  <li>
                    <span>Device protection plan</span>
                    <span>{formatCents(totals.protection)}</span>
                  </li>
                )}
              </ul>
              <p className="muted small">
                Ship to Demo Shopper, 100 Sample Street, College Station, TX 77840 · Demo card •••• 0000
              </p>
              <div className="form-actions">
                <button type="button" className="btn btn-ghost" onClick={() => go('payment')}>
                  Back
                </button>
                <a href="#/cart" className="btn btn-ghost">
                  Edit cart
                </a>
              </div>
            </div>
          )}
        </div>

        <aside className="summary" aria-labelledby="co-sum-h">
          <h2 id="co-sum-h">Order summary</h2>
          <SummaryRows />
          {step === 'review' && (
            <Evidence
              className="sum-row fee-row"
              scenarioId="checkout-late-fee"
              encounterId={`fee-r${state.runId}-o${state.orders.length}`}
              vars={{ feeCents: SERVICE_FEE_CENTS, beforeCents: totals.cartTotal, afterCents: totals.finalTotal }}
              id="checkout-service-fee"
            >
              <span>Service fee</span>
              <span>{formatCents(totals.fee)}</span>
            </Evidence>
          )}
          <div className="sum-row sum-total">
            <span>{step === 'review' ? 'Total to pay' : 'Total'}</span>
            <strong data-testid="checkout-total">{formatCents(step === 'review' ? totals.finalTotal : totals.cartTotal)}</strong>
          </div>
          {step === 'review' && (
            <button type="button" className="btn btn-primary btn-block btn-lg" onClick={() => dispatch({ type: 'PLACE_ORDER' })}>
              Place order
            </button>
          )}
          <p className="muted small center">Simulated checkout. No real purchase is made.</p>
        </aside>
      </div>
    </div>
  );
}

function Confirmation({ order }) {
  return (
    <div className="container page narrow">
      <div className="confirm">
        <div className="confirm-icon" aria-hidden="true">
          ✓
        </div>
        <h1>Order placed (simulated)</h1>
        <p>
          Order <strong>{order.number}</strong> · Total {formatCents(order.totalCents)}
        </p>
        <ul className="review-lines">
          {order.items.map((i) => (
            <li key={i.name}>
              <span>
                {i.name} × {i.qty}
              </span>
              <span>{formatCents(i.lineCents)}</span>
            </li>
          ))}
        </ul>
        <p className="muted">This is a prototype. No payment was taken, no email was sent, and nothing will ship.</p>
        <div className="form-actions center">
          <a href="#/" className="btn btn-primary">
            Continue shopping
          </a>
          <a href="#/account" className="btn btn-ghost">
            View account
          </a>
        </div>
      </div>
    </div>
  );
}
