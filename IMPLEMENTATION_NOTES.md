# Implementation notes

A short technical summary for teammates and the final report.

## Stack

- **Vite 5 + React 18**, plain CSS, no state library, no backend.
- Hash-based routing (`#/cart`, `#/product/pulse-headphones`, …), so it works from any static host.
- All prices are **integer cents**. One function (`computeTotals` in `src/state/StoreContext.jsx`) produces every total shown anywhere, including the numbers in AdsBeware's explanations.
- Store state and AdsBeware preferences are saved in `localStorage`, so they survive navigation and refresh. **Reset everything** clears them.
- Product visuals are original inline SVG drawings. Optional photos in `public/products/<id>.jpg` replace them automatically.

## How the scripted warnings work

AdsBeware does **not** detect anything. Each dark pattern is pre-defined:

1. **Registry**: `src/adsbeware/scenarios.js` lists the 7 scenarios (type, title, explanation, tip, extra details) and the 7 pattern categories (used for settings and the Learn guides). Text that includes amounts is generated from live app state.
2. **Evidence wrapper**: in the store code, the relevant element is wrapped in `<Evidence scenarioId="..." encounterId="..." active={...}>`. Examples: the flash-sale box, the protection-plan row, the service-fee row, the decline button.
3. **Visibility trigger**: `Evidence` uses an `IntersectionObserver`. A finding is registered only when the element is actually on screen (≥50% visible, or ≥120 px tall) **and** its `active` condition is true. Hidden or below-the-fold elements don't trigger early.
4. **Lifecycle**:
   - Leaving a page or closing a popup unmounts the element, which removes the finding (after a 250 ms grace period, so a multi-step flow such as cancellation can hand one finding to the next step).
   - Resolving the state (unticking the protection plan) removes it immediately.
5. **Encounter IDs** are deterministic: for example, `cart-r{resetCount}-o{orderCount}` and `cancel-r{resetCount}-v{membershipVersion}`. A dismissal applies to one encounter. After a reset or a new order, it's a new encounter.
6. **Extension state** (`AdsBewareContext.jsx`) keeps active findings separate from dismissals and preferences. The panel auto-opens **once** per new encounter, never on re-render or timer tick, and never moves keyboard focus.

### Adding a new scenario

1. Add an entry to `SCENARIOS` (and a category in `CATEGORIES` if it's a new type) in `scenarios.js`.
2. Wrap the store element: `<Evidence scenarioId="my-id" encounterId={`my-id-r${state.runId}`}>…</Evidence>`.

That's all. Settings, Learn, the badge, and the panel pick it up automatically.

## Implemented flows

| Area | Implemented |
| --- | --- |
| Store | Home, 4 categories, search, Deals page, 8 products with specs, product detail with quantity, cart (quantity ± / remove), 3-step checkout, order confirmation, CircuitPlus page, account with order history, cancellation flow |
| Scenario A | Flash sale banner, live countdown (silently restarts at 0, as fake timers do), "Only 2 left" |
| Scenario B | Newsletter popup 6 s into a product page (once per run); guilt-framed decline works |
| Scenario C | Protection plan preselected; untick → total updates and warning resolves; re-ticking by the user isn't flagged |
| Scenario D | $8.99 fee only at Review; added once; explanation shows earlier vs. current total from state |
| Scenario E | Trial panel with small-print renewal terms; joining only changes local state |
| Scenario F | Retention offer → second confirmation → "contact support" (with **Simulate contacting support**); one finding updates through the steps |
| Scenario G | Promo popup with a big fake ✕ (opens Deals) and a small real **Close**; Escape also closes it |
| AdsBeware | Shield launcher + badge; popup with Overview, Alert settings, Learn; auto warning panel with Prev/Next for multiple findings; Show me, Dismiss, Customize alerts, Turn off this type, Learn more, Minimize, move left/right; Pause/Resume; Highlights-only mode; restore dismissed |
| Demo | Demo controls drawer (footer link or Alt+Shift+D) with all required shortcuts and Reset everything |
| Responsive | Wide screens: store content makes room for the panel so it never covers store buttons. Phones: compact bottom sheet, popups move to the top, no horizontal scrolling |
| Accessibility | Keyboard-operable controls with visible focus; labeled buttons; warnings use text + icon, not just color; store popups take focus and return it on close, Escape closes; AdsBeware panel is non-modal and never steals focus; one polite screen-reader announcement per new warning; `prefers-reduced-motion` disables animation |

## Checks performed

`npm run verify` (`scripts/verify.mjs`) drives the real app in headless Chrome via `playwright-core` and saved the screenshots in `docs/screenshots/`. On the last run, **46 of 46 checks passed**:

- **Home:** footer disclaimer shown; 0 warnings on home; search ("hub") and category (Audio) work.
- **Urgency (A):** warning opens on the headphones page; offer outlined; countdown ticks; **Show me** emphasizes the offer; dismissed warning stays dismissed through timer ticks.
- **Confirmshaming (B):** warning opens with the newsletter; declining closes it and clears the finding.
- **Preselected add-on (C):** plan preselected, cart $91.99, warning shown; untick → $79.00 and resolved; re-tick → $91.99, no warning; qty 2 → $158.00.
- **Hidden costs (D):** no fee before Review; Review total $87.99 without protection; warning text cites $79.00 and $87.99; fee not added twice when going Back/forward; order confirmation; with protection, final $100.98; only 1 active finding at Review.
- **Navigation:** leaving checkout clears findings.
- **Misleading control (G):** promo appears on return home; warning opens; real **Close** works and clears it.
- **Trial (E):** warning opens; trial starts locally.
- **Hard to cancel (F):** a single finding updates through steps 1→2→3; cancellation completes and the finding clears.
- **Settings:** Highlights-only shows the outline without the panel; turning a category off removes its highlight; Pause shows an "Off" badge and removes highlights; Resume restores them; preferences persist across navigation.
- **Reset:** restores default preferences and an empty cart; the urgency warning reappears as a new encounter.
- **Mobile (390×844):** panel inside the viewport; no horizontal scroll; Add to cart reachable after minimizing.
- No JavaScript errors.

The screenshots were also inspected by eye. Fixed issues: the panel covered **Add to cart** / **Place order** on desktop (the store now makes room for the panel), the label overlapped neighboring text (added spacing), and the fake-✕ highlight was too wide.

## Limitations

- **Scripted, not detected.** AdsBeware only knows the 7 pre-placed examples and makes no claim about other pages or real websites. There are no precision/recall figures, and none should be reported.
- **Not a real extension.** It runs inside the web page. Verified mobile browser-extension support is out of scope; the responsive layout only shows how the UI could adapt to small screens.
- The fake countdown restarts when it reaches zero. "Only 2 left" is static text.
- The newsletter and promo popups appear once per run, after a short delay. Use Demo controls to open them on demand.
- Data lives in the browser's `localStorage`. Two different browsers won't share state.
- Optional brief items not built: cookie-banner example and the "fair design" comparison switch.
- Screen-reader testing with real assistive technology hasn't been done. Only keyboard/ARIA labeling was implemented and checked in code.
- No user-study results are included. `USER_TESTING.md` has a blank table for real data.
