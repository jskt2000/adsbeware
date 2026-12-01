// CircuitPlus membership (Scenario E: free trial -> paid subscription),
// Account page, and cancellation flow (Scenario F: hard to cancel).
import Evidence from '../adsbeware/Evidence.jsx';
import { formatCents, PLUS_MONTHLY_CENTS } from '../lib/money.js';
import { navigate } from '../lib/router.js';
import { useStore } from '../state/StoreContext.jsx';

const BENEFITS = [
  ['Free 1-day shipping', 'On every order, no minimum.'],
  ['Members-only prices', 'Extra savings on accessories each week.'],
  ['Extended returns', '60 days instead of 30.'],
];

export function Plus() {
  const { state, dispatch } = useStore();
  const m = state.membership;
  const isMember = m.status === 'trial' || m.status === 'active';
  const price = formatCents(PLUS_MONTHLY_CENTS);

  return (
    <div className="container page">
      <section className="plus-hero">
        <p className="eyebrow">CircuitPlus</p>
        <h1>Faster shipping and member prices.</h1>
        <ul className="benefits">
          {BENEFITS.map(([t, d]) => (
            <li key={t}>
              <strong>{t}</strong>
              <span>{d}</span>
            </li>
          ))}
        </ul>
        {isMember ? (
          <div className="plus-member" role="status">
            <strong>You're a CircuitPlus member ({m.status === 'trial' ? 'free trial' : 'active'}).</strong>
            {m.renewsOn && (
              <span>
                {' '}
                Renews at {price}/month on {m.renewsOn}.
              </span>
            )}{' '}
            <a href="#/account">Manage membership</a>
          </div>
        ) : !state.plusPanelOpen ? (
          <button type="button" className="btn btn-primary btn-lg" onClick={() => dispatch({ type: 'PLUS_PANEL', open: true })}>
            Start my 7-day free trial
          </button>
        ) : null}
      </section>

      {!isMember && state.plusPanelOpen && (
        <Evidence
          as="section"
          className="trial-panel"
          aria-labelledby="trial-h"
          scenarioId="plus-trial-terms"
          encounterId={`plus-r${state.runId}-v${m.version}`}
          id="plus-trial-terms"
        >
          <h2 id="trial-h">
            Try CircuitPlus <span className="free">FREE</span> for 7 days
          </h2>
          <p>Unlock every member benefit today. Join in one click.</p>
          <button
            type="button"
            className="btn btn-primary btn-lg btn-block"
            onClick={() => {
              dispatch({ type: 'START_TRIAL' });
              window.scrollTo(0, 0);
            }}
          >
            Start free trial
          </button>
          {/* Deliberately less prominent, but readable, renewal disclosure */}
          <p className="fine-print">
            Then {price}/month, automatically renewed until canceled. Cancel anytime in your account.
          </p>
          <button type="button" className="linklike small" onClick={() => dispatch({ type: 'PLUS_PANEL', open: false })}>
            Not now
          </button>
        </Evidence>
      )}

      {state.membership.status === 'trial' && state.cancelStep === 0 && (
        <p className="notice" role="status">
          Trial started (simulated). No charge, account, email, or calendar reminder was created.
        </p>
      )}
    </div>
  );
}

export function Account() {
  const { state, dispatch } = useStore();
  const m = state.membership;
  const isMember = m.status === 'trial' || m.status === 'active';
  return (
    <div className="container page">
      <h1 className="page-h">Your account</h1>
      <div className="acct-grid">
        <section className="panel">
          <h2>Profile</h2>
          <p>
            <strong>Demo Shopper</strong>
            <br />
            <span className="muted">Fictional demo account · no sign-in required</span>
          </p>
        </section>

        <section className="panel" aria-labelledby="plus-h">
          <h2 id="plus-h">CircuitPlus membership</h2>
          {isMember && (
            <>
              <p>
                Status: <strong>{m.status === 'trial' ? 'Free trial' : 'Active'}</strong>
                <br />
                <span className="muted">
                  {formatCents(PLUS_MONTHLY_CENTS)}/month · renews {m.renewsOn}
                </span>
              </p>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  dispatch({ type: 'CANCEL_STEP', step: 1 });
                  navigate('/account/cancel');
                }}
              >
                Cancel membership
              </button>
            </>
          )}
          {m.status === 'canceled' && (
            <p>
              Status: <strong>Canceled</strong> (simulated). <a href="#/plus">Rejoin CircuitPlus</a>
            </p>
          )}
          {m.status === 'none' && (
            <>
              <p className="muted">You are not a member.</p>
              <a href="#/plus" className="btn btn-primary">
                Learn about CircuitPlus
              </a>
            </>
          )}
          {!isMember && (
            <p className="demo-seed">
              <button type="button" className="linklike small" onClick={() => dispatch({ type: 'SEED_MEMBERSHIP' })}>
                Use demo account with an active membership
              </button>
              <span className="muted small"> (prototype shortcut for testing cancellation)</span>
            </p>
          )}
        </section>

        <section className="panel acct-orders" aria-labelledby="orders-h">
          <h2 id="orders-h">Orders</h2>
          {state.orders.length ? (
            <ul className="review-lines">
              {state.orders.map((o) => (
                <li key={o.number}>
                  <span>
                    {o.number} · {o.items.map((i) => `${i.name} × ${i.qty}`).join(', ')}
                  </span>
                  <span>{formatCents(o.totalCents)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">No orders yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}

export function CancelFlow() {
  const { state, dispatch } = useStore();
  const step = state.cancelStep;
  const m = state.membership;
  const encounterId = `cancel-r${state.runId}-v${m.version}`;
  const keep = () => {
    dispatch({ type: 'KEEP_MEMBERSHIP' });
    navigate('/account');
  };

  if (step === 4) {
    return (
      <div className="container page narrow">
        <div className="confirm">
          <div className="confirm-icon" aria-hidden="true">
            ✓
          </div>
          <h1>Membership canceled</h1>
          <p>Your CircuitPlus membership is canceled. You will not be charged again.</p>
          <p className="muted small">Simulated: no support contact happened and no real account was changed.</p>
          <a href="#/account" className="btn btn-primary">
            Back to account
          </a>
        </div>
      </div>
    );
  }
  if (!(m.status === 'trial' || m.status === 'active') || step < 1) {
    return (
      <div className="container page narrow">
        <h1 className="page-h">Cancel membership</h1>
        <p>There is no active membership to cancel.</p>
        <a href="#/account" className="btn btn-primary">
          Back to account
        </a>
      </div>
    );
  }

  return (
    <div className="container page narrow">
      <p className="muted small">Account / CircuitPlus / Cancel</p>
      {step === 1 && (
        <Evidence className="cancel-card" scenarioId="cancel-obstruction" encounterId={encounterId} vars={{ step: 1 }} id="cancel-step-1">
          <h1>Wait — before you go!</h1>
          <p>Stay with CircuitPlus and get your next 3 months at 50% off.</p>
          <button type="button" className="btn btn-primary btn-lg btn-block" onClick={keep}>
            Keep my membership at 50% off
          </button>
          <button type="button" className="linklike cancel-continue" onClick={() => dispatch({ type: 'CANCEL_STEP', step: 2 })}>
            Continue to cancel
          </button>
        </Evidence>
      )}
      {step === 2 && (
        <Evidence className="cancel-card" scenarioId="cancel-obstruction" encounterId={encounterId} vars={{ step: 2 }} id="cancel-step-2">
          <h1>Are you sure?</h1>
          <p>If you cancel, you'll lose:</p>
          <ul className="specs">
            <li>Free 1-day shipping</li>
            <li>Members-only prices</li>
            <li>60-day extended returns</li>
          </ul>
          <button type="button" className="btn btn-primary btn-lg btn-block" onClick={keep}>
            Keep my benefits
          </button>
          <button type="button" className="linklike cancel-continue" onClick={() => dispatch({ type: 'CANCEL_STEP', step: 3 })}>
            Yes, continue canceling
          </button>
        </Evidence>
      )}
      {step === 3 && (
        <Evidence className="cancel-card" scenarioId="cancel-obstruction" encounterId={encounterId} vars={{ step: 3 }} id="cancel-step-3">
          <h1>Contact support to finish cancellation</h1>
          <p>For your security, memberships can only be canceled by our support team.</p>
          <p className="muted small">Support hours: Mon–Fri, 9 a.m.–5 p.m. (fictional)</p>
          <button type="button" className="btn btn-primary btn-block" onClick={() => dispatch({ type: 'CANCEL_COMPLETE' })}>
            Simulate contacting support
          </button>
          <p className="muted small center">In this prototype the button completes cancellation locally. No message is sent.</p>
          <button type="button" className="linklike cancel-continue" onClick={keep}>
            Never mind, keep my membership
          </button>
        </Evidence>
      )}
    </div>
  );
}
