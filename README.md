# AdsBeware: CircuitCart prototype

Demo for **CSCE 436: Human-Computer Interaction**, Texas A&M University, by Team **Kids Next Door**.

This is a clickable website prototype with two parts:

- **CircuitCart** is a fictional online electronics store. You can browse, search, add to cart, check out, join a membership, and cancel it.
- **AdsBeware** is our dark-pattern awareness tool. It looks and behaves like a browser extension, but it runs inside the website. When you reach a manipulative design in the store, AdsBeware highlights it, explains it in plain language, and gives a tip. You can always dismiss it, change settings, or keep shopping.

> **Important:** The warnings are **scripted**. We placed seven dark patterns in the store on purpose, and AdsBeware knows exactly where they are. It does **not** scan or detect dark patterns on real websites. Nothing is installed in your browser, no real payment is taken, and nothing is sent anywhere.

---

## 1. Run it (about 2 minutes)

You need **Node.js 18 or newer**. Check with `node -v`. Download it from https://nodejs.org if needed.

Open a terminal **in this folder** (`adsbeware`) and run:

```bash
npm install      # first time only: downloads the libraries
npm run dev      # starts the website
```

Then open **http://localhost:5173** in your browser. The terminal prints the exact address; if port 5173 is busy, Vite picks the next free one.

To stop the website, press `Ctrl + C` in the terminal.

### Other commands

| Command | What it does |
| --- | --- |
| `npm run build` | Makes a production copy of the site in the `dist/` folder. |
| `npm run preview` | Serves that production copy at http://localhost:4173 (run `npm run build` first). |
| `npm run verify` | Automatically clicks through the main flows in a hidden Chrome/Edge window, prints PASS/FAIL for each check, and saves screenshots to `docs/screenshots/`. It needs Google Chrome or Microsoft Edge installed. |

---

## 2. Try it yourself (5-minute tour)

1. Click **Shop Pulse headphones**. A red-outlined **flash sale** appears, and the AdsBeware panel opens at the bottom right (**urgency pressure**).
2. Stay on the page for about 6 seconds. A **newsletter popup** with a guilt-trip "No thanks" button appears (**confirmshaming**).
3. Click **Add to cart**, then open **Cart**. A **protection plan** is already checked for you (**preselected add-on**). Untick it and watch the total change.
4. Click **Continue to checkout**, then **Continue to payment**, then **Review order**. An **$8.99 service fee** suddenly appears (**hidden cost**).
5. Go back to the home page. A **Weekend Sale popup** appears whose big ✕ is not a real close button (**misleading control**).
6. Open **CircuitPlus** and start the free trial. The small print says it becomes **$9.99/month** (**trial to subscription**).
7. Go to **Account**, then **Cancel membership**. It takes three extra screens to cancel (**hard to cancel**).

At any time, click the **red shield** on the right edge of the screen to open AdsBeware. From there you can see current warnings, pause alerts, change settings, or read the **Learn** guides.

**Start over:** scroll to the footer, click **Demo controls**, then **Reset everything**. You can also press **Alt + Shift + D** to open Demo controls.

---

## 3. Adding product photos (optional)

Each product already has its own built-in drawing. To use real photos instead, put `.jpg` files in `public/products/` named after the product ID, for example `public/products/pulse-headphones.jpg`. See [`public/products/README.md`](public/products/README.md) for the full list of file names. Refresh the page after adding them.

---

## 4. Where things are

```
adsbeware/
├─ src/
│  ├─ data/products.js          Product list and prices (edit products here)
│  ├─ state/StoreContext.jsx    Cart, totals, checkout, membership (all prices in cents)
│  ├─ lib/money.js              Protection plan, service fee, and membership prices
│  ├─ screens/                  Store pages: Catalog, ProductPage, CartCheckout, Membership
│  ├─ store/                    Header/footer, product drawings, store popups
│  ├─ adsbeware/
│  │  ├─ scenarios.js           All warning text: titles, explanations, tips, Learn content
│  │  ├─ Evidence.jsx           Wraps a store element so it can trigger and highlight a warning
│  │  ├─ AdsBewareContext.jsx   Extension state: findings, dismissals, settings, pause
│  │  └─ Extension.jsx          Shield button, popup, settings, Learn, warning panel
│  ├─ demo/DemoControls.jsx     Presenter shortcuts and reset
│  └─ styles.css                All styling
├─ public/products/             Optional product photos
├─ scripts/verify.mjs           Automated browser checks and screenshots
└─ docs/screenshots/            Screenshots from the running app
```

**To change what a warning says**, edit `src/adsbeware/scenarios.js`.
**To change a price**, edit `src/data/products.js` or `src/lib/money.js`.

---

## 5. Other documents

| File | Read it if you want to… |
| --- | --- |
| [`DEMO_GUIDE.md`](DEMO_GUIDE.md) | Present the prototype: where each pattern is, what should happen, and a 2-minute script. |
| [`USER_TESTING.md`](USER_TESTING.md) | Run a user test: participant tasks, facilitator notes, and a blank results table. |
| [`IMPLEMENTATION_NOTES.md`](IMPLEMENTATION_NOTES.md) | Understand how it works, what was tested, and the known limitations. |

---

## 6. Scope (what this is and isn't)

**It is:** a high-fidelity interactive prototype for studying whether people understand the warnings, can use the controls, feel in control, and learn to recognize these patterns.

**It is not:** a real Chrome extension, a dark-pattern detector, or a measure of detection accuracy. There is no backend, no account, no real payment, and no internet connection needed (after `npm install`). Settings and cart are saved only in your own browser (`localStorage`). They are cleared by **Reset everything**.
