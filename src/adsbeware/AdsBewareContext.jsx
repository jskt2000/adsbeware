// Simulated extension state: active findings, dismissals, preferences, panel UI.
//
// Findings are registered by <Evidence> components when their element is visible,
// and removed when the element leaves the view (route change, modal closed,
// state resolved). Dismissals and preferences are stored separately so they
// survive re-renders, timer ticks, and navigation.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORY_ORDER, SCENARIOS } from './scenarios.js';
import { load, save, remove } from '../lib/storage.js';

const PREFS_KEY = 'adsbeware.prefs.v1';
const DISMISSED_KEY = 'adsbeware.dismissed.v1';

export const DEFAULT_PREFS = {
  paused: false,
  alertStyle: 'panel', // 'panel' = Automatic warning panel, 'highlights' = Highlights only
  disabled: {}, // { [categoryType]: true } when a pattern type is turned off
  side: 'right', // warning panel position
};

const Ctx = createContext(null);

export function AdsBewareProvider({ children }) {
  const [prefs, setPrefs] = useState(() => load(PREFS_KEY, DEFAULT_PREFS));
  const [dismissed, setDismissed] = useState(() => load(DISMISSED_KEY, { keys: [] }).keys);
  const [findings, setFindings] = useState({}); // key -> finding
  const [panelOpen, setPanelOpen] = useState(false);
  const [popup, setPopup] = useState(null); // null | 'overview' | 'settings' | 'learn'
  const [learnFocus, setLearnFocus] = useState(null);
  const [currentKey, setCurrentKey] = useState(null);
  const [emphasized, setEmphasized] = useState(null);
  const [announcement, setAnnouncement] = useState('');

  const elements = useRef(new Map()); // key -> DOM element (for "Show me")
  const owners = useRef(new Map()); // key -> registering component token
  const announced = useRef(new Set()); // keys already auto-opened for this encounter
  const orderCounter = useRef(0);
  const emphTimer = useRef(null);

  useEffect(() => save(PREFS_KEY, prefs), [prefs]);
  useEffect(() => save(DISMISSED_KEY, { keys: dismissed }), [dismissed]);

  const pendingRemoval = useRef(new Map()); // key -> timeout id

  const register = useCallback((key, data, token, el) => {
    clearTimeout(pendingRemoval.current.get(key));
    pendingRemoval.current.delete(key);
    owners.current.set(key, token);
    elements.current.set(key, el);
    setFindings((prev) => {
      const existing = prev[key];
      const order = existing ? existing.order : ++orderCounter.current;
      if (existing && existing.varsJson === data.varsJson && existing.targetId === data.targetId) return prev;
      return { ...prev, [key]: { ...data, key, order } };
    });
  }, []);

  const removeNow = (key) => {
    clearTimeout(pendingRemoval.current.get(key));
    pendingRemoval.current.delete(key);
    elements.current.delete(key);
    setFindings((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  // Called when the triggering state is resolved (e.g. protection plan unchecked).
  const resolve = useCallback((key, token) => {
    const owner = owners.current.get(key);
    if (owner && owner !== token) return;
    owners.current.delete(key);
    removeNow(key);
  }, []);

  const unregister = useCallback((key, token) => {
    if (owners.current.get(key) !== token) return; // another component took over this finding
    owners.current.delete(key);
    // Short grace period: when one step of a flow (e.g. cancellation step 1 -> 2)
    // hands the same finding to the next step, it updates in place instead of
    // disappearing and closing the panel.
    clearTimeout(pendingRemoval.current.get(key));
    pendingRemoval.current.set(
      key,
      setTimeout(() => {
        pendingRemoval.current.delete(key);
        if (owners.current.has(key)) return;
        elements.current.delete(key);
        setFindings((prev) => {
          if (!prev[key]) return prev;
          const next = { ...prev };
          delete next[key];
          return next;
        });
      }, 250),
    );
  }, []);

  const dismissedSet = useMemo(() => new Set(dismissed), [dismissed]);

  // All findings in the current view, oldest first.
  const allFindings = useMemo(() => Object.values(findings).sort((a, b) => a.order - b.order), [findings]);

  // Findings the user should currently see (enabled, not paused, not dismissed).
  const visible = useMemo(
    () =>
      prefs.paused
        ? []
        : allFindings.filter((f) => !dismissedSet.has(f.key) && !prefs.disabled[SCENARIOS[f.scenarioId].type]),
    [allFindings, dismissedSet, prefs.paused, prefs.disabled],
  );
  const dismissedInView = useMemo(() => allFindings.filter((f) => dismissedSet.has(f.key)), [allFindings, dismissedSet]);
  const shownKeys = useMemo(() => new Set(visible.map((f) => f.key)), [visible]);

  // Auto-open the panel once per new encounter (never on re-render or timer tick).
  useEffect(() => {
    const fresh = visible.filter((f) => !announced.current.has(f.key));
    if (!fresh.length) return;
    fresh.forEach((f) => announced.current.add(f.key));
    const newest = fresh[fresh.length - 1];
    setAnnouncement(`AdsBeware: ${SCENARIOS[newest.scenarioId].title}.`);
    if (prefs.alertStyle === 'panel' && !popup) {
      setCurrentKey(newest.key);
      setPanelOpen(true);
    }
  }, [visible, prefs.alertStyle, popup]);

  // Keep the panel pointing at a finding that still exists; close it when nothing is left.
  useEffect(() => {
    if (!visible.length) {
      if (panelOpen) setPanelOpen(false);
      return;
    }
    if (!currentKey || !shownKeys.has(currentKey)) setCurrentKey(visible[visible.length - 1].key);
  }, [visible, shownKeys, currentKey, panelOpen]);

  // Highlights-only mode never shows the automatic panel.
  useEffect(() => {
    if (prefs.alertStyle === 'highlights') setPanelOpen(false);
  }, [prefs.alertStyle]);

  const showMe = useCallback((key) => {
    const el = elements.current.get(key);
    if (!el) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    setCurrentKey(key);
    setEmphasized(key);
    clearTimeout(emphTimer.current);
    emphTimer.current = setTimeout(() => setEmphasized(null), 2200);
  }, []);

  const api = useMemo(
    () => ({
      prefs,
      visible,
      allFindings,
      dismissedInView,
      shownKeys,
      emphasized,
      panelOpen,
      popup,
      learnFocus,
      currentKey,
      announcement,
      register,
      unregister,
      resolve,
      showMe,
      setCurrentKey,
      openPanel: (key) => {
        if (key) setCurrentKey(key);
        setPopup(null);
        setPanelOpen(true);
      },
      minimize: () => setPanelOpen(false),
      openPopup: (view = 'overview', focus = null) => {
        setLearnFocus(focus);
        setPopup(view);
      },
      closePopup: () => setPopup(null),
      dismiss: (key) => setDismissed((d) => (d.includes(key) ? d : [...d, key])),
      restoreDismissed: () => {
        const inView = new Set(allFindings.map((f) => f.key));
        setDismissed((d) => d.filter((k) => !inView.has(k)));
      },
      setCategory: (type, enabled) =>
        setPrefs((p) => {
          const disabled = { ...p.disabled };
          if (enabled) delete disabled[type];
          else disabled[type] = true;
          return { ...p, disabled };
        }),
      setAlertStyle: (alertStyle) => setPrefs((p) => ({ ...p, alertStyle })),
      setSide: (side) => setPrefs((p) => ({ ...p, side })),
      setPaused: (paused) => {
        setPrefs((p) => ({ ...p, paused }));
        if (paused) setPanelOpen(false);
        else {
          // Resuming re-announces current, non-dismissed findings once.
          announced.current.clear();
        }
      },
      reset: () => {
        remove(PREFS_KEY);
        remove(DISMISSED_KEY);
        announced.current.clear();
        setPrefs(DEFAULT_PREFS);
        setDismissed([]);
        setPanelOpen(false);
        setPopup(null);
        setEmphasized(null);
        setCurrentKey(null);
      },
      categoryOrder: CATEGORY_ORDER,
    }),
    [prefs, visible, allFindings, dismissedInView, shownKeys, emphasized, panelOpen, popup, learnFocus, currentKey, announcement, register, unregister, resolve, showMe],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useAdsBeware() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAdsBeware must be used inside AdsBewareProvider');
  return ctx;
}
