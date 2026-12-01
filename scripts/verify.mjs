// Automated browser walkthrough of the main prototype flows + screenshots.
//
//   npm run verify
//
// Starts the Vite dev server, opens your installed Chrome or Edge (headless)
// through playwright-core, runs the checks below, and saves screenshots to
// docs/screenshots/. No browser download is needed.
import { existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const shots = path.join(root, 'docs', 'screenshots');
mkdirSync(shots, { recursive: true });

const browserPaths = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean);
const executablePath = browserPaths.find((p) => existsSync(p));
if (!executablePath) {
  console.error('Could not find Chrome/Edge. Set CHROME_PATH=/path/to/chrome and run again.');
  process.exit(1);
}

const results = [];
function check(name, ok, info = '') {
  results.push({ name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? `  (${info})` : ''}`);
}

const server = await createServer({ root, logLevel: 'error', server: { port: 5199, strictPort: false } });
await server.listen();
const base = server.resolvedUrls.local[0];
const browser = await chromium.launch({ executablePath, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1360, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

const go = async (hash) => {
  await page.goto(`${base}#${hash}`);
  await page.waitForTimeout(700);
};
const fresh = async (hash = '/') => {
  await page.goto(base);
  await page.evaluate(() => localStorage.clear());
  await page.goto(`${base}#${hash}`);
  await page.reload();
  await page.waitForTimeout(500);
};
const panelTitle = () => page.locator('.ab-panel .ab-title').textContent({ timeout: 3000 }).catch(() => null);
const badge = async () => ((await page.locator('.ab-launcher .ab-badge').count()) ? page.locator('.ab-launcher .ab-badge').textContent() : '0');
const text = (sel) => page.locator(sel).first().textContent();

try {
  // 1. Home
  await fresh('/');
  check('Home shows prototype footer', (await page.content()).includes('Interactive student prototype. Purchases and subscriptions are simulated.'));
  check('Home has no active warnings', (await badge()) === '0');
  await page.screenshot({ path: path.join(shots, '01-store-home.png') });

  // Search + category
  await page.fill('#site-search', 'hub');
  await page.press('#site-search', 'Enter');
  await page.waitForTimeout(300);
  check('Search finds LinkDock hub', (await page.locator('.card h3').allTextContents()).some((t) => t.includes('LinkDock')));
  await go('/category/audio');
  check('Audio category lists headphones', (await page.locator('.card h3').allTextContents()).join().includes('Pulse'));

  // 2. Urgency on product page
  await go('/product/pulse-headphones');
  await page.waitForTimeout(800);
  check('Urgency warning opens on headphones page', (await panelTitle()) === 'Possible urgency pressure');
  check('Offer block is highlighted', (await page.locator('#pulse-offer').getAttribute('data-ab-shown')) === 'true');
  const t1 = await text('.timer');
  await page.waitForTimeout(1500);
  check('Countdown ticks', t1 !== (await text('.timer')), `${t1} -> ${await text('.timer')}`);
  await page.click('.ab-panel >> text=Show me');
  await page.waitForTimeout(200);
  check('Show me emphasizes the offer', (await page.locator('#pulse-offer.ab-emph').count()) === 1);
  await page.screenshot({ path: path.join(shots, '02-product-urgency-warning.png') });
  await page.click('.ab-panel >> text=Dismiss');
  await page.waitForTimeout(2500); // several timer ticks (the newsletter popup may also appear now)
  const urgencyBack = await page.evaluate(() => [...document.querySelectorAll('.ab-panel .ab-title, .ab-findings .ab-finding-title')].some((n) => n.textContent.includes('urgency')));
  check('Dismissed warning stays dismissed through timer ticks', !urgencyBack && (await page.locator('#pulse-offer').getAttribute('data-ab-shown')) === 'false');

  // 3. Newsletter (confirmshaming) appears after browsing
  await page.waitForSelector('#nl-title', { timeout: 8000 });
  await page.waitForTimeout(600);
  check('Confirmshaming warning opens with newsletter', (await panelTitle()) === 'Guilt-framed choice');
  await page.screenshot({ path: path.join(shots, '03-newsletter-confirmshaming.png') });
  await page.click('text=No thanks, I prefer paying full price.');
  await page.waitForTimeout(700);
  check('Decline closes newsletter and clears its finding', (await page.locator('#nl-title').count()) === 0 && (await badge()) === '0');

  // 4. Cart preselected protection
  await page.click('.buy-row >> text=Add to cart');
  await go('/cart');
  await page.waitForTimeout(600);
  check('Protection plan preselected', await page.locator('#cart-protection input').isChecked());
  check('Cart total with protection = $91.99', (await text('[data-testid=cart-total]')) === '$91.99');
  check('Preselected add-on warning opens', (await panelTitle()) === 'Optional charge selected for you');
  await page.screenshot({ path: path.join(shots, '04-cart-preselected-protection.png') });
  await page.locator('#cart-protection input').uncheck();
  await page.waitForTimeout(300);
  check('Unchecking -> $79.00 and warning resolves', (await text('[data-testid=cart-total]')) === '$79.00' && (await badge()) === '0');
  await page.locator('#cart-protection input').check();
  await page.waitForTimeout(300);
  check('Re-checking by user does not re-trigger warning', (await text('[data-testid=cart-total]')) === '$91.99' && (await badge()) === '0');
  await page.locator('#cart-protection input').uncheck();
  // quantity
  await page.click('[aria-label="Increase quantity"]');
  check('Quantity 2 -> $158.00', (await text('[data-testid=cart-total]')) === '$158.00');
  await page.click('[aria-label="Decrease quantity"]');

  // 5. Checkout late fee (without protection)
  await page.click('text=Continue to checkout');
  await page.waitForTimeout(300);
  check('Shipping step total has no fee ($79.00)', (await text('[data-testid=checkout-total]')) === '$79.00' && (await page.locator('#checkout-service-fee').count()) === 0);
  await page.click('text=Continue to payment');
  await page.click('text=Review order');
  await page.waitForTimeout(600);
  check('Final total without protection = $87.99', (await text('[data-testid=checkout-total]')) === '$87.99');
  check('Late fee warning opens', (await panelTitle()) === 'New fee added at checkout');
  check('Fee explanation uses real totals', (await text('.ab-panel .ab-explain')).includes('$79.00') && (await text('.ab-panel .ab-explain')).includes('$87.99'));
  await page.click('text=Back');
  await page.waitForTimeout(200);
  await page.click('text=Review order');
  check('Fee is not added twice when moving between steps', (await text('[data-testid=checkout-total]')) === '$87.99');
  await page.click('text=Place order');
  await page.waitForTimeout(300);
  check('Order confirmation shown', (await page.locator('h1').textContent()).includes('Order placed'));

  // With protection (demo shortcut path)
  await fresh('/cart');
  await page.evaluate(() => {
    localStorage.clear();
  });
  await go('/product/pulse-headphones');
  await page.click('.buy-row >> text=Add to cart');
  await go('/checkout');
  await page.click('text=Continue to payment');
  await page.click('text=Review order');
  await page.waitForTimeout(600);
  check('Final total with protection = $100.98', (await text('[data-testid=checkout-total]')) === '$100.98');
  await page.click('.ab-panel >> text=Show me');
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(shots, '05-checkout-late-fee.png') });
  check('Only checkout findings active on review', Number(await badge()) === 1);

  // 6. Navigation clears findings
  await go('/');
  check('Leaving checkout clears findings', (await badge()) === '0');

  // 7. Misleading close promo on returning home
  await page.waitForSelector('#promo-title', { timeout: 4000 });
  await page.waitForTimeout(500);
  check('Misleading-close warning opens', (await panelTitle()) === 'Misleading close control');
  await page.screenshot({ path: path.join(shots, '06-promo-misleading-close.png') });
  await page.click('.promo-real-close');
  await page.waitForTimeout(700);
  check('Genuine Close dismisses promo', (await page.locator('#promo-title').count()) === 0 && (await badge()) === '0');

  // 8. Trial
  await go('/plus');
  await page.click('text=Start my 7-day free trial');
  await page.waitForTimeout(600);
  check('Trial warning opens', (await panelTitle()) === 'Trial becomes a paid membership');
  await page.screenshot({ path: path.join(shots, '07-trial-terms.png') });
  await page.click('.trial-panel >> text=Start free trial');
  await page.waitForTimeout(300);
  check('Trial starts locally', (await page.content()).includes('Trial started (simulated)'));

  // 9. Cancellation
  await go('/account');
  await page.click('text=Cancel membership');
  await page.waitForTimeout(600);
  check('Cancellation warning at step 1', (await panelTitle()) === 'Cancellation requires extra steps' && (await text('.ab-panel .ab-explain')).includes('1 of 3'));
  await page.click('text=Continue to cancel');
  await page.waitForTimeout(600);
  check('Same single finding updates at step 2', Number(await badge()) === 1 && (await text('.ab-panel .ab-explain')).includes('2 of 3'));
  await page.click('text=Yes, continue canceling');
  await page.waitForTimeout(600);
  check('Step 3 support requirement', (await text('.ab-panel .ab-explain')).includes('3 of 3'));
  await page.screenshot({ path: path.join(shots, '08-cancellation-support-step.png') });
  await page.click('text=Simulate contacting support');
  await page.waitForTimeout(700);
  check('Cancellation completes', (await page.locator('h1').textContent()).includes('Membership canceled') && (await badge()) === '0');

  // 10. Settings: highlights-only, category off, pause/resume
  await fresh('/product/pulse-headphones');
  await page.waitForTimeout(500);
  await page.click('.ab-panel >> text=Customize alerts');
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(shots, '09-alert-settings.png') });
  await page.check('text=Highlights only');
  await page.keyboard.press('Escape');
  await go('/');
  await go('/product/pulse-headphones');
  await page.waitForTimeout(700);
  check('Highlights-only: no panel, highlight shown', (await page.locator('.ab-panel').count()) === 0 && (await page.locator('#pulse-offer').getAttribute('data-ab-shown')) === 'true');
  await page.click('.ab-launcher');
  await page.click('text=Alert settings');
  await page.uncheck('.ab-check:has-text("Urgency & scarcity") input');
  check('Category off removes highlight', (await page.locator('#pulse-offer').getAttribute('data-ab-shown')) === 'false');
  await page.check('.ab-check:has-text("Urgency & scarcity") input');
  await page.click('text=Pause AdsBeware');
  check('Pause removes highlights and shows Off badge', (await page.locator('#pulse-offer').getAttribute('data-ab-shown')) === 'false' && (await badge()) === 'Off');
  await page.click('text=Resume AdsBeware');
  check('Resume restores highlight', (await page.locator('#pulse-offer').getAttribute('data-ab-shown')) === 'true');
  await go('/');
  check('Preferences persist across navigation', (await page.evaluate(() => localStorage.getItem('adsbeware.prefs.v1'))).includes('highlights'));

  // 11. Reset via demo controls
  await page.click('footer >> text=Demo controls');
  await page.click('text=Reset everything');
  await page.waitForTimeout(300);
  const prefs = await page.evaluate(() => localStorage.getItem('adsbeware.prefs.v1'));
  check('Reset restores default preferences', prefs.includes('"alertStyle":"panel"'));
  check('Reset empties cart', (await text('.cart-count')) === '0');
  await page.click('.demo-drawer >> text=Main product (headphones)');
  await page.waitForTimeout(800);
  check('After reset the urgency warning is a new encounter', (await panelTitle()) === 'Possible urgency pressure');
  await page.click('.demo-drawer [aria-label="Close demo controls"]');

  // 12. Mobile layout
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(shots, '10-mobile-product-warning.png') });
  const panelBox = await page.locator('.ab-panel').boundingBox();
  check('Mobile panel fits within viewport', panelBox && panelBox.x >= 0 && panelBox.x + panelBox.width <= 390 && panelBox.y >= 0);
  const scrollW = await page.evaluate(() => document.documentElement.scrollWidth);
  check('No horizontal scroll on mobile', scrollW <= 390, `scrollWidth=${scrollW}`);
  await page.click('.ab-panel >> text=Minimize');
  await page.locator('.buy-row .btn').scrollIntoViewIfNeeded();
  await page.locator('.buy-row .btn').click();
  check('Add to cart reachable on mobile', (await text('.cart-count')) === '1');

  check('No JavaScript errors', errors.length === 0, errors.join(' | '));
} catch (e) {
  check('Walkthrough completed without exceptions', false, e.message.split('\n')[0]);
} finally {
  await browser.close();
  await server.close();
}

const failed = results.filter((r) => !r.ok).length;
console.log(`\n${results.length - failed}/${results.length} checks passed. Screenshots in docs/screenshots/`);
process.exit(failed ? 1 : 0);
