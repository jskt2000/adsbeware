// AdsBeware scenario registry.
//
// IMPORTANT: AdsBeware in this prototype does NOT detect anything on its own.
// Each scenario below is a pre-scripted example. A store component wraps the
// relevant element in <Evidence scenarioId="..."> and the warning activates
// when that element is actually visible on screen.
//
// To add a new example: add a category (if needed), add a scenario here,
// then wrap the store element in <Evidence scenarioId="your-id" ...>.
import { formatCents, PLUS_MONTHLY_CENTS } from '../lib/money.js';

// Pattern types. Users can switch each one on/off in Alert settings.
export const CATEGORIES = {
  urgency: {
    label: 'Urgency & scarcity',
    definition: 'Countdowns, “only a few left” messages, or limited-time claims that push you to decide quickly.',
    example: 'A product page shows a ticking 15-minute timer and “Only 2 left at this price.”',
    tip: 'Pause and compare. A real deal is usually still a good deal after a few minutes of thought.',
    fair: 'A fair version states the sale end date plainly, without a ticking timer or stock pressure.',
  },
  confirmshaming: {
    label: 'Confirmshaming',
    definition: 'Wording that makes saying “no” feel embarrassing or foolish, so you are more likely to say “yes.”',
    example: 'A decline button that says “No thanks, I prefer paying full price.”',
    tip: 'Ignore the guilt. Decide based on whether you actually want what is offered.',
    fair: 'A fair version offers two neutral choices, such as “Sign up” and “No thanks.”',
  },
  preselection: {
    label: 'Preselected add-on',
    definition: 'An optional extra that is already selected for you, so you pay for it unless you notice and remove it.',
    example: 'A protection plan checkbox that is already ticked in your cart.',
    tip: 'Scan every checkbox in a cart or checkout. Keep only extras you chose.',
    fair: 'A fair version leaves optional extras unchecked and lets you add them if you want them.',
  },
  'hidden-costs': {
    label: 'Hidden costs',
    definition: 'Fees that appear late in checkout, after you have already decided based on a lower price.',
    example: 'A “service fee” that shows up only on the final review screen.',
    tip: 'Compare the final total with the price you expected before you confirm.',
    fair: 'A fair version shows every required fee from the first price you see.',
  },
  'forced-continuity': {
    label: 'Trial to subscription',
    definition: 'A free trial that turns into a paid, auto-renewing subscription, with the renewal terms less noticeable than the offer.',
    example: '“7 days free!” in large text, with “then $9.99/month” in small gray text.',
    tip: 'Read the renewal terms and note the date the trial ends.',
    fair: 'A fair version shows the price after the trial as clearly as the word “free.”',
    note: 'Auto-renewal is not always deceptive. It becomes a concern when the terms are easy to miss.',
  },
  obstruction: {
    label: 'Hard to cancel',
    definition: 'Leaving is much harder than joining: extra screens, repeated questions, or a required phone call or chat.',
    example: 'Joining takes one click, but canceling needs an offer screen, a second confirmation, and contacting support.',
    tip: 'Keep going, and look for a clear cancellation confirmation before you stop.',
    fair: 'A fair version lets you cancel in about as many steps as it took to join.',
  },
  'disguised-ui': {
    label: 'Misleading control',
    definition: 'A button or link that looks like it does one thing (like closing a popup) but does something else.',
    example: 'A large “✕” that opens another promotion instead of closing the popup.',
    tip: 'Before clicking, check the label or look for a second, plainer close option.',
    fair: 'A fair version has one clear close button that simply closes the popup.',
  },
};

export const CATEGORY_ORDER = Object.keys(CATEGORIES);

const CANCEL_STEP_TEXT = {
  1: 'Extra step 1 of 3: a retention offer before you can continue.',
  2: 'Extra step 2 of 3: a second “Are you sure?” confirmation.',
  3: 'Extra step 3 of 3: you must contact support to finish.',
};

// Scenarios. `details(vars)` uses live app state so amounts always match the store.
export const SCENARIOS = {
  'product-urgency': {
    type: 'urgency',
    title: 'Possible urgency pressure',
    explanation:
      'The countdown and stock message encourage you to decide quickly. Take a moment to compare the price and review the offer.',
    tip: 'Check the details before rushing to buy.',
    details: () => ['AdsBeware has not checked whether the timer or stock level is real. It is pointing out the pressure, not proving a deadline is fake.'],
  },
  'newsletter-confirmshame': {
    type: 'confirmshaming',
    title: 'Guilt-framed choice',
    explanation:
      'This option makes declining sound like a bad decision. You can refuse an offer without accepting that framing.',
    tip: 'Choose based on whether you want the emails.',
    details: () => ['Both buttons work. Declining simply closes the offer.'],
  },
  'cart-preselected': {
    type: 'preselection',
    title: 'Optional charge selected for you',
    explanation: 'This protection plan was added by default. You may pay for it unless you remove it.',
    tip: 'Review optional extras and keep only the ones you want.',
    details: (v) => [`Plan price: ${formatCents(v.planCents)}. Unchecking it lowers your cart total to ${formatCents(v.withoutCents)}.`],
  },
  'checkout-late-fee': {
    type: 'hidden-costs',
    title: 'New fee added at checkout',
    explanation: (v) =>
      `An ${formatCents(v.feeCents)} service fee appeared after the earlier cart quote. The amount you pay is higher than the price shown before.`,
    tip: 'Review the full total before confirming.',
    details: (v) => [`Cart total shown earlier: ${formatCents(v.beforeCents)}`, `Total to pay now: ${formatCents(v.afterCents)}`],
  },
  'plus-trial-terms': {
    type: 'forced-continuity',
    title: 'Trial becomes a paid membership',
    explanation: `This free trial changes to a ${formatCents(PLUS_MONTHLY_CENTS)} monthly subscription after seven days unless you cancel.`,
    tip: 'Check the renewal terms before starting the trial.',
    details: () => ['The renewal terms are shown in smaller, lighter text than the “free” offer.'],
  },
  'cancel-obstruction': {
    type: 'obstruction',
    title: 'Cancellation requires extra steps',
    explanation:
      'Joining took one step, but canceling adds retention screens and a support requirement. Extra friction can discourage you from leaving.',
    tip: 'Keep following the cancellation path and look for confirmation.',
    details: (v) => [CANCEL_STEP_TEXT[v.step] || '', 'AdsBeware will not cancel or skip steps for you. You stay in control.'],
  },
  'promo-misleading-close': {
    type: 'disguised-ui',
    title: 'Misleading close control',
    explanation: 'This control looks like it closes the offer, but it opens another promotion instead.',
    tip: 'Check which control actually dismisses the popup.',
    details: () => ['The smaller “Close” text button at the bottom of the popup is the real close option.'],
  },
};

export function resolveText(value, vars) {
  return typeof value === 'function' ? value(vars || {}) : value;
}
