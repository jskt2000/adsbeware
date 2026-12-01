// <Evidence> marks a store element as the "evidence" for a scripted scenario.
//
// - It registers the finding only when `active` is true AND the element has
//   actually been visible on screen (IntersectionObserver), so hidden or
//   below-the-fold elements do not trigger warnings early.
// - It unregisters when unmounted (route change, modal closed) or inactive.
// - When the finding is shown, it adds an outline + a small text label.
//   The outline never blocks clicks on the underlying store control.
import { useEffect, useId, useRef, useState } from 'react';
import { useAdsBeware } from './AdsBewareContext.jsx';
import { CATEGORIES, SCENARIOS } from './scenarios.js';

export default function Evidence({
  scenarioId,
  encounterId,
  vars,
  active = true,
  as: Tag = 'div',
  className = '',
  markerAlign = 'left',
  markerPos = 'above',
  children,
  ...rest
}) {
  const ab = useAdsBeware();
  const { register, unregister, resolve } = ab;
  const ref = useRef(null);
  const token = useId();
  const [seen, setSeen] = useState(false);
  const key = `${scenarioId}::${encounterId}`;
  const varsJson = JSON.stringify(vars || {});

  // Wait until the element is genuinely on screen.
  useEffect(() => {
    if (!active) return undefined;
    const el = ref.current;
    if (!el) return undefined;
    if (typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        const e = entries[0];
        if (e.isIntersecting && (e.intersectionRatio >= 0.5 || e.intersectionRect.height >= 120)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [active]);

  useEffect(() => {
    if (!active || !seen) return undefined;
    register(
      key,
      { scenarioId, encounterId, vars: JSON.parse(varsJson), varsJson, targetId: rest.id || key },
      token,
      ref.current,
    );
    return () => unregister(key, token);
  }, [active, seen, key, varsJson, scenarioId, encounterId, register, unregister, token, rest.id]);

  // The shopper resolved the triggering state: remove the finding immediately.
  useEffect(() => {
    if (!active) resolve(key, token);
  }, [active, key, token, resolve]);

  const shown = active && ab.shownKeys.has(key);
  const emph = shown && ab.emphasized === key;
  const label = CATEGORIES[SCENARIOS[scenarioId].type].label;

  return (
    <Tag
      ref={ref}
      className={`ab-evidence-host ${shown ? 'ab-evidence' : ''} ${emph ? 'ab-emph' : ''} ${className}`.trim()}
      data-ab-scenario={scenarioId}
      data-ab-shown={shown ? 'true' : 'false'}
      {...rest}
    >
      {children}
      {shown && (
        <span className={`ab-marker ab-marker-${markerAlign} ab-marker-${markerPos}`} aria-hidden="true">
          <ShieldGlyph /> AdsBeware: {label}
        </span>
      )}
    </Tag>
  );
}

export function ShieldGlyph({ size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M12 2 4 5v6c0 5 3.4 9.5 8 11 4.6-1.5 8-6 8-11V5z" fill="currentColor" />
      <path d="M12 7v6M12 16.2v.1" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
