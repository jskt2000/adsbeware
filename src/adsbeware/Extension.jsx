// The simulated AdsBeware browser extension UI:
//   - Launcher (shield button + badge), like a pinned extension icon
//   - Popup (Overview / Alert settings / Learn), like an extension toolbar popup
//   - Warning panel that opens automatically for new findings
// It is rendered inside the CircuitCart app; nothing is installed in the browser.
import { useEffect, useRef } from 'react';
import { useAdsBeware } from './AdsBewareContext.jsx';
import { CATEGORIES, SCENARIOS, resolveText } from './scenarios.js';

function Shield({ size = 22, paused = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 1.8 3.6 5v6.1c0 5.3 3.6 10 8.4 11.3 4.8-1.3 8.4-6 8.4-11.3V5z" fill={paused ? '#94a3b8' : '#d92d20'} />
      <path d="M12 6.6v7" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="12" cy="16.9" r="1.4" fill="#fff" />
    </svg>
  );
}

function Chip({ type }) {
  return (
    <span className="ab-chip">
      <span aria-hidden="true">⚠</span> {CATEGORIES[type].label}
    </span>
  );
}

export default function Extension() {
  const ab = useAdsBeware();

  useEffect(() => {
    document.body.classList.toggle('ab-panel-open', ab.panelOpen);
    document.body.classList.toggle('ab-panel-left', ab.prefs.side === 'left');
  }, [ab.panelOpen, ab.prefs.side]);

  return (
    <>
      <Launcher />
      {ab.popup && <Popup />}
      {ab.panelOpen && !ab.popup && <WarningPanel />}
      <div className="sr-only" aria-live="polite">
        {ab.announcement}
      </div>
    </>
  );
}

function Launcher() {
  const ab = useAdsBeware();
  const count = ab.visible.length;
  const label = ab.prefs.paused
    ? 'AdsBeware is paused. Open AdsBeware.'
    : `AdsBeware: ${count} active warning${count === 1 ? '' : 's'}. Open AdsBeware.`;
  return (
    <button
      type="button"
      className={`ab-launcher ${ab.prefs.paused ? 'is-paused' : ''}`}
      aria-label={label}
      aria-expanded={!!ab.popup}
      title="AdsBeware (simulated extension)"
      onClick={() => (ab.popup ? ab.closePopup() : ab.openPopup('overview'))}
    >
      <Shield size={24} paused={ab.prefs.paused} />
      {ab.prefs.paused ? (
        <span className="ab-badge is-paused">Off</span>
      ) : (
        count > 0 && <span className="ab-badge">{count}</span>
      )}
    </button>
  );
}

function Popup() {
  const ab = useAdsBeware();
  const ref = useRef(null);

  // Close on Escape or outside click; this is a non-modal popup (no focus trap).
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && ab.closePopup();
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target) && !e.target.closest('.ab-launcher')) ab.closePopup();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [ab]);

  return (
    <section ref={ref} className="ab-popup" aria-label="AdsBeware extension popup">
      <header className="ab-popup-head">
        <Shield size={26} paused={ab.prefs.paused} />
        <div>
          <div className="ab-brand">AdsBeware</div>
          <div className={`ab-status ${ab.prefs.paused ? 'is-paused' : ''}`}>
            <span className="ab-dot" aria-hidden="true" /> {ab.prefs.paused ? 'Paused' : 'Enabled'}
          </div>
        </div>
        <button type="button" className="ab-icon-btn" onClick={ab.closePopup} aria-label="Close AdsBeware popup">
          ✕
        </button>
      </header>
      <div className="ab-popup-body">
        {ab.popup === 'overview' && <Overview />}
        {ab.popup === 'settings' && <Settings />}
        {ab.popup === 'learn' && <Learn />}
      </div>
      <footer className="ab-popup-foot">Prototype: AdsBeware explains scripted examples in this demo store only.</footer>
    </section>
  );
}

function Overview() {
  const ab = useAdsBeware();
  const count = ab.visible.length;
  return (
    <>
      {ab.prefs.paused ? (
        <p className="ab-empty">Alerts are paused. Your shopping is not affected. Resume to see warnings for this view.</p>
      ) : count === 0 ? (
        <p className="ab-empty">
          <strong>No active warnings in this view.</strong>
          <br />
          AdsBeware only knows about the scripted examples in this prototype. It has not scanned or certified this page.
        </p>
      ) : (
        <>
          <p className="ab-count">
            {count} active warning{count === 1 ? '' : 's'} in this view
          </p>
          <ul className="ab-findings">
            {ab.visible.map((f) => {
              const s = SCENARIOS[f.scenarioId];
              return (
                <li key={f.key}>
                  <Chip type={s.type} />
                  <div className="ab-finding-title">{s.title}</div>
                  <div className="ab-row">
                    <button
                      type="button"
                      className="ab-btn ab-btn-primary ab-btn-sm"
                      onClick={() => {
                        ab.closePopup();
                        ab.showMe(f.key);
                      }}
                    >
                      Show me
                    </button>
                    <button type="button" className="ab-btn ab-btn-sm" onClick={() => ab.openPanel(f.key)}>
                      Explain
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
      {!ab.prefs.paused && ab.dismissedInView.length > 0 && (
        <p className="ab-small">
          {ab.dismissedInView.length} dismissed in this view.{' '}
          <button type="button" className="ab-link" onClick={ab.restoreDismissed}>
            Show again
          </button>
        </p>
      )}
      <div className="ab-actions-grid">
        <button type="button" className="ab-btn" onClick={() => ab.setPaused(!ab.prefs.paused)}>
          {ab.prefs.paused ? 'Resume alerts' : 'Pause alerts'}
        </button>
        <button type="button" className="ab-btn" onClick={() => ab.openPopup('settings')}>
          Alert settings
        </button>
        <button type="button" className="ab-btn" onClick={() => ab.openPopup('learn')}>
          Learn more
        </button>
      </div>
    </>
  );
}

function Settings() {
  const ab = useAdsBeware();
  return (
    <>
      <BackLink />
      <h2 className="ab-h2">Alert settings</h2>
      <fieldset className="ab-fieldset">
        <legend>How should warnings appear?</legend>
        <label className="ab-radio">
          <input
            type="radio"
            name="ab-style"
            checked={ab.prefs.alertStyle === 'panel'}
            onChange={() => ab.setAlertStyle('panel')}
          />
          <span>
            <strong>Automatic warning panel</strong>
            <small>Highlight the item and open a short explanation.</small>
          </span>
        </label>
        <label className="ab-radio">
          <input
            type="radio"
            name="ab-style"
            checked={ab.prefs.alertStyle === 'highlights'}
            onChange={() => ab.setAlertStyle('highlights')}
          />
          <span>
            <strong>Highlights only</strong>
            <small>Only outline the item. Open AdsBeware for details.</small>
          </span>
        </label>
      </fieldset>
      <fieldset className="ab-fieldset">
        <legend>Pattern types to warn about</legend>
        {ab.categoryOrder.map((type) => (
          <label key={type} className="ab-check">
            <input type="checkbox" checked={!ab.prefs.disabled[type]} onChange={(e) => ab.setCategory(type, e.target.checked)} />
            <span>{CATEGORIES[type].label}</span>
          </label>
        ))}
      </fieldset>
      <fieldset className="ab-fieldset">
        <legend>Warning panel position</legend>
        <div className="ab-row">
          {['right', 'left'].map((side) => (
            <label key={side} className="ab-check">
              <input type="radio" name="ab-side" checked={ab.prefs.side === side} onChange={() => ab.setSide(side)} />
              <span>{side === 'right' ? 'Right' : 'Left'}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="ab-row">
        <button type="button" className="ab-btn" onClick={() => ab.setPaused(!ab.prefs.paused)}>
          {ab.prefs.paused ? 'Resume AdsBeware' : 'Pause AdsBeware'}
        </button>
        {ab.dismissedInView.length > 0 && (
          <button type="button" className="ab-btn" onClick={ab.restoreDismissed}>
            Restore dismissed ({ab.dismissedInView.length})
          </button>
        )}
      </div>
      <p className="ab-small">Settings are saved in this browser and apply on every page of the store.</p>
    </>
  );
}

function Learn() {
  const ab = useAdsBeware();
  return (
    <>
      <BackLink />
      <h2 className="ab-h2">Learn the patterns</h2>
      <p className="ab-small">Short guides to the design tricks this prototype demonstrates.</p>
      <div className="ab-learn">
        {ab.categoryOrder.map((type) => {
          const c = CATEGORIES[type];
          return (
            <details key={type} open={ab.learnFocus === type}>
              <summary>{c.label}</summary>
              <dl>
                <dt>What it is</dt>
                <dd>{c.definition}</dd>
                <dt>Example</dt>
                <dd>{c.example}</dd>
                <dt>What you can do</dt>
                <dd>{c.tip}</dd>
                <dt>A fairer design</dt>
                <dd>{c.fair}</dd>
                {c.note && (
                  <>
                    <dt>Note</dt>
                    <dd>{c.note}</dd>
                  </>
                )}
              </dl>
            </details>
          );
        })}
      </div>
    </>
  );
}

function BackLink() {
  const ab = useAdsBeware();
  return (
    <button type="button" className="ab-link ab-back" onClick={() => ab.openPopup('overview')}>
      ← Back to overview
    </button>
  );
}

function WarningPanel() {
  const ab = useAdsBeware();
  const list = ab.visible;
  const idx = Math.max(0, list.findIndex((f) => f.key === ab.currentKey));
  const f = list[idx];
  if (!f) return null;
  const s = SCENARIOS[f.scenarioId];
  const details = (s.details?.(f.vars) || []).filter(Boolean);
  const otherSide = ab.prefs.side === 'right' ? 'left' : 'right';

  return (
    <aside className={`ab-panel ab-side-${ab.prefs.side}`} aria-label="AdsBeware warning" aria-live="off">
      <header className="ab-panel-head">
        <Shield size={22} />
        <span className="ab-brand">AdsBeware</span>
        <span className="ab-panel-tools">
          <button
            type="button"
            className="ab-icon-btn"
            onClick={() => ab.setSide(otherSide)}
            aria-label={`Move panel to the ${otherSide}`}
            title={`Move panel to the ${otherSide}`}
          >
            {ab.prefs.side === 'right' ? '⇤' : '⇥'}
          </button>
          <button type="button" className="ab-text-btn" onClick={ab.minimize} aria-label="Minimize AdsBeware panel">
            — Minimize
          </button>
        </span>
      </header>

      {list.length > 1 && (
        <div className="ab-pager">
          <button type="button" className="ab-icon-btn" disabled={idx === 0} onClick={() => ab.setCurrentKey(list[idx - 1].key)} aria-label="Previous warning">
            ‹
          </button>
          <span>
            Warning {idx + 1} of {list.length}
          </span>
          <button
            type="button"
            className="ab-icon-btn"
            disabled={idx === list.length - 1}
            onClick={() => ab.setCurrentKey(list[idx + 1].key)}
            aria-label="Next warning"
          >
            ›
          </button>
        </div>
      )}

      <div className="ab-panel-body">
        <Chip type={s.type} />
        <h2 className="ab-title">{s.title}</h2>
        <div className="ab-explain">
          <p>{resolveText(s.explanation, f.vars)}</p>
          {details.length > 0 && (
            <ul>
              {details.map((d) => (
                <li key={d}>{d}</li>
              ))}
            </ul>
          )}
        </div>
        <p className="ab-tip">
          <span aria-hidden="true">💡</span> <strong>Tip:</strong> {s.tip}
        </p>
        <div className="ab-row">
          <button type="button" className="ab-btn ab-btn-primary" onClick={() => ab.showMe(f.key)}>
            Show me
          </button>
          <button type="button" className="ab-btn" onClick={() => ab.dismiss(f.key)}>
            Dismiss
          </button>
          <button type="button" className="ab-btn" onClick={() => ab.openPopup('settings')}>
            Customize alerts
          </button>
        </div>
        <div className="ab-row ab-row-links">
          <button type="button" className="ab-link" onClick={() => ab.setCategory(s.type, false)}>
            Turn off “{CATEGORIES[s.type].label}” alerts
          </button>
          <button type="button" className="ab-link" onClick={() => ab.openPopup('learn', s.type)}>
            Learn more
          </button>
        </div>
      </div>
    </aside>
  );
}
