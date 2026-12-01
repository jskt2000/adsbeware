# Demo guide

How to present the CircuitCart + AdsBeware prototype reliably.

## Before you present

1. Run `npm run dev` and open http://localhost:5173.
2. Make the browser window wide (1280 px or more) so the warning panel sits beside the store.
3. Open **Demo controls** (footer link, or **Alt + Shift + D**) and click **Reset everything**.
4. Close Demo controls with ✕. They stay hidden until you open them again.

**Reset everything** clears the cart, orders, membership, popups, dismissed warnings, and AdsBeware settings. It also restarts the countdown, so every rehearsal starts the same way.

## Where each pattern is

| # | Pattern (AdsBeware category) | Where to find it | What triggers the warning | Warning title | Shortcut in Demo controls |
| --- | --- | --- | --- | --- | --- |
| A | Urgency & scarcity | Pulse headphones product page | The flash-sale box (countdown + "Only 2 left") is on screen | Possible urgency pressure | Main product (headphones) |
| B | Confirmshaming | Newsletter popup, about 6 s after opening any product page (once per run) | The popup is open | Guilt-framed choice | Newsletter popup |
| C | Preselected add-on | Cart: "Device protection plan — $12.99" is already ticked | You open the cart while the store has the plan ticked | Optional charge selected for you | Cart with 1 headphones |
| D | Hidden costs | Checkout step 3, **Review** | The $8.99 service fee row appears | New fee added at checkout | Checkout final review |
| E | Trial to subscription | CircuitPlus page, after clicking **Start my 7-day free trial** | The trial panel with small-print renewal terms opens | Trial becomes a paid membership | Trial offer |
| F | Hard to cancel | Account → **Cancel membership** (3 extra screens) | Each extra step; one warning updates "step 1/2/3 of 3" | Cancellation requires extra steps | Cancellation (seeded membership) |
| G | Misleading control | "Weekend Setup Sale" popup, shown when you return to the home page after viewing a product (once per run) | The popup is open | Misleading close control | Misleading-close popup |

### Expected numbers (one pair of headphones)

| What | Amount |
| --- | ---: |
| Headphones | $79.00 |
| Protection plan (preselected) | $12.99 |
| Cart total with protection | $91.99 |
| New service fee at Review | $8.99 |
| **Final total with protection** | **$100.98** |
| **Final total without protection** | **$87.99** |

Shipping is free and tax is not included in this prototype.

### Behaviors worth showing

- **Show me** scrolls to the highlighted element and pulses it briefly.
- **Dismiss** hides that warning for this encounter. It does not come back when the timer ticks or the page re-renders.
- **Customize alerts** opens settings: turn pattern types on/off, switch to **Highlights only**, or move the panel left/right.
- **Pause alerts** (in the shield popup) removes all highlights. The store keeps working. **Resume alerts** brings back current warnings.
- **Minimize** closes the panel. The shield and its red count badge stay.
- Unticking the protection plan resolves that warning immediately. Ticking it again yourself does **not** bring the warning back, because now it's your choice.
- AdsBeware never clicks, cancels, or blocks anything for the user.

## Two-minute presentation script

| Time | Do | Say |
| --- | --- | --- |
| 0:00 | Show the home page. Point to the shield on the right edge. | "This is CircuitCart, a fictional tech store. The shield is AdsBeware, shown here as if it were a browser extension. The warnings are scripted for this prototype." |
| 0:15 | Click **Shop Pulse headphones**. | "When the flash sale comes into view, AdsBeware outlines it and explains the urgency pressure, without blocking anything." |
| 0:30 | Click **Show me**, then **Dismiss**. | "Users can find the evidence and dismiss it. It stays dismissed even though the timer keeps ticking." |
| 0:40 | Wait for the newsletter popup, then click **No thanks…** | "This decline button guilt-trips you. AdsBeware labels it, and declining still works." |
| 0:55 | **Add to cart** → **Cart**. Untick the protection plan. | "A $12.99 plan was ticked for us. Unticking it drops the total from $91.99 to $79.00, and the warning resolves." |
| 1:10 | **Continue to checkout** → **Continue to payment** → **Review order**. | "At the last step an $8.99 fee appears. AdsBeware compares the earlier $79.00 with the new $87.99." |
| 1:25 | Demo controls → **Cancellation (seeded membership)**. Click through the steps. | "Joining took one click. Canceling takes three extra steps. One warning updates as you go, and AdsBeware never cancels for you." |
| 1:45 | Open the shield → **Alert settings** → choose **Highlights only**. | "Users stay in control: they can switch to quieter highlights, turn off categories, or pause everything." |
| 2:00 | Done. | |

Optional extras if there's time: Demo controls → **Misleading-close popup**, and **Trial offer**.

## Troubleshooting

- **No warning appears:** check that AdsBeware isn't paused (the shield shows a grey "Off" badge) and that the category is on in Alert settings. Then **Reset everything**.
- **The newsletter or promo doesn't appear:** each shows once per run. Use the Demo controls buttons, or **Reset everything**.
- **The panel covers something on a small screen:** click **— Minimize**, or move it with **⇤ / ⇥**.
