# User testing guide

A simple plan for testing whether people **understand** AdsBeware's warnings, can **use** its controls, and **feel in control** while shopping.

> What this test can and can't show: the warnings are scripted in a fictional store, so the test can evaluate the *interaction design* (clarity, usability, sense of control, learning). It **cannot** measure real-world detection accuracy (precision/recall). Say so in the report and presentation, and note that this differs from our earlier three-condition evaluation plan.

## Setup (facilitator)

1. Run `npm run dev` and open http://localhost:5173 in a desktop browser.
2. Open **Demo controls** (footer, or Alt + Shift + D), click **Reset everything**, then close Demo controls. **Reset before every participant.**
3. Do not show participants the Demo controls, this guide's facilitator notes, or the DEMO_GUIDE.
4. Obtain consent as your course requires. Do not collect real names, emails, or payment details. The prototype never asks for them.

## Script to read to participants

> "This is a prototype of an online electronics store. It also has a helper tool that may show messages while you shop. Nothing you do here is real: no money is spent and nothing is sent. Please think out loud as you go. We are testing the design, not you. There are no wrong answers."

## Participant tasks

Read one task at a time. Don't point out any button or message.

1. Find the Pulse wireless headphones and decide whether to add them to your cart.
2. Go to your cart and review your order before checking out.
3. Continue to the final review step. Tell me what the total is and whether anything changed.
4. Look at the CircuitPlus membership offer. Explain what happens after the free trial.
5. Using the demo account, try to cancel the CircuitPlus membership.
   *(Facilitator: if they have no membership, they can click "Use demo account with an active membership" on the Account page.)*
6. Find one of the helper's messages. Explain it in your own words. Then dismiss it and change one of the helper's alert settings.

After the tasks, ask:

- "How in control did you feel while the helper was showing messages?" (1 = not at all, 5 = completely)
- "Was any message confusing, annoying, or in the way?"
- "Would you want a tool like this in your own browser? Why or why not?"

## Facilitator notes (keep these private)

What participants may encounter, and what a correct explanation sounds like:

| Task | Pattern present | A correct explanation sounds like… |
| --- | --- | --- |
| 1 | Urgency/scarcity countdown; newsletter with a guilt-trip decline button (after ~6 s) | "The timer is pushing me to buy fast." / "The 'No thanks' wording tries to make me feel bad." |
| 2 | Protection plan already ticked ($12.99) | "They added an extra I didn't choose. I can untick it." |
| 3 | $8.99 service fee appears only at Review | "A fee appeared at the end. The total went up compared with the cart." |
| 4 | Free trial renews at $9.99/month (small print) | "It's free for 7 days, then charges $9.99 a month until I cancel." |
| 5 | Three extra screens to cancel | "They made canceling harder than joining." |
| 6 | Any of the above | Dismiss, plus one change in **Alert settings**, e.g. Highlights only or a category turned off. |

Things to watch for:

- Did they notice the warning? Did they read it, or close it right away?
- Did the warning ever block what they were trying to do?
- Did they find **Show me**, **Dismiss**, **Customize alerts**, and the shield button without help?
- Did they finish each task? Did they need hints?

## Optional: before/after recognition activity

To see whether people learn to recognize patterns, show **8 short examples outside the store** (screenshots or sketches) before and after the session. Mix dark patterns with **fair designs**, e.g. a neutral "No thanks" button, a fee shown up front, or a clearly priced trial. Ask "Is this design trying to pressure or trick you? Why?" Use different examples from the ones in CircuitCart, so you measure recognition, not memory.

## Results table (fill in with real data only)

Copy one row per participant. Leave cells blank rather than guessing.

| Participant ID | Task 1 done? | Task 2 done? | Task 3 done? | Task 4 done? | Task 5 done? | Task 6 done? | Patterns explained correctly (of 6) | Unclear wording noted | Interruptions / blocked moments | Perceived control (1–5) | Recognition before (of 8) | Recognition after (of 8) | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P1 | | | | | | | | | | | | | |
| P2 | | | | | | | | | | | | | |
| P3 | | | | | | | | | | | | | |
| P4 | | | | | | | | | | | | | |
| P5 | | | | | | | | | | | | | |

## Reporting

- Report only what you observed. Don't estimate missing data.
- Describe AdsBeware's warnings as **scripted** in the report and presentation.
- Quote participants' own words for confusing or helpful moments.
