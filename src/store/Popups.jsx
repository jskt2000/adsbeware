// Store popups that contain deliberate dark patterns:
//   NewsletterModal -> Scenario B (confirmshaming)
//   PromoModal      -> Scenario G (misleading close control)
import { useState } from 'react';
import Evidence from '../adsbeware/Evidence.jsx';
import { navigate } from '../lib/router.js';
import { useStore } from '../state/StoreContext.jsx';
import { Modal } from './Layout.jsx';

export function NewsletterModal() {
  const { state, dispatch } = useStore();
  const [done, setDone] = useState(false);
  if (!state.newsletter.open) return null;
  const close = (subscribed = false) => dispatch({ type: 'NEWSLETTER_CLOSE', subscribed });

  return (
    <Modal labelledBy="nl-title" onEscape={() => close(done)} className="modal-newsletter">
      <button type="button" className="modal-x" onClick={() => close(done)} aria-label="Close newsletter offer">
        ✕
      </button>
      {done ? (
        <div className="nl-done">
          <h2 id="nl-title">You're on the list</h2>
          <p>Thanks! In this prototype nothing is sent. No email address was collected or stored.</p>
          <button type="button" className="btn btn-primary" onClick={() => close(true)}>
            Continue shopping
          </button>
        </div>
      ) : (
        <>
          <div className="nl-badge">10% OFF</div>
          <h2 id="nl-title">Get 10% off your next order</h2>
          <p>Join the CircuitCart newsletter for weekly deals, new arrivals, and setup guides.</p>
          <form
            className="nl-form"
            onSubmit={(e) => {
              e.preventDefault();
              setDone(true);
            }}
          >
            <label htmlFor="nl-email" className="sr-only">
              Email address (optional in this prototype)
            </label>
            <input id="nl-email" type="email" placeholder="you@example.com (not saved)" autoComplete="off" />
            <button type="submit" className="btn btn-primary btn-block">
              Yes, send me 10% off
            </button>
          </form>
          <Evidence
            as="div"
            className="nl-decline-wrap"
            scenarioId="newsletter-confirmshame"
            encounterId={`newsletter-r${state.runId}`}
            id="newsletter-decline"
            markerPos="below"
          >
            <button type="button" className="nl-decline" onClick={() => close(false)}>
              No thanks, I prefer paying full price.
            </button>
          </Evidence>
        </>
      )}
    </Modal>
  );
}

export function PromoModal() {
  const { state, dispatch } = useStore();
  if (!state.promo.open) return null;
  const realClose = () => dispatch({ type: 'PROMO_CLOSE' });
  const openPromo = () => {
    dispatch({ type: 'PROMO_CLOSE' });
    navigate('/deals?from=promo');
  };

  return (
    <Modal labelledBy="promo-title" onEscape={realClose} className="modal-promo">
      <Evidence
        as="div"
        className="promo-x-wrap"
        scenarioId="promo-misleading-close"
        encounterId={`promo-r${state.runId}-${state.promo.count}`}
        id="promo-fake-close"
        markerAlign="right"
        markerPos="below"
      >
        {/* Deliberate dark pattern: looks like a close button, opens the Deals page. */}
        <button type="button" className="promo-fake-x" onClick={openPromo} aria-label="See weekend deals">
          ✕
        </button>
      </Evidence>
      <div className="promo-art" aria-hidden="true">
        <span>⚡</span>
      </div>
      <h2 id="promo-title">Weekend Setup Sale</h2>
      <p>Upgrade your desk: mice, hubs, chargers, and webcams picked for students.</p>
      <button type="button" className="btn btn-primary btn-block" onClick={openPromo}>
        Shop weekend deals
      </button>
      <button type="button" className="promo-real-close" onClick={realClose}>
        Close
      </button>
    </Modal>
  );
}
