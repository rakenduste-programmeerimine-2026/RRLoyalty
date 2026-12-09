# Gustavi rada program rules

The agreed rules for the prototype. When the code or an issue disagrees with this file, this file wins. Change it through a PR.

## Points

- A member earns 1 point per euro paid, rounded down per purchase. €18.99 earns 18.
- Points are earned on the amount paid after discounts.
- Points are lifetime progress on the current lap: redeeming a perk never reduces them.
- Points expire 6 months after the member's last purchase, and each purchase restarts the 6 months.
- Expiry sets the current lap to 0 and returns Gustav to Start.

## The rail and laps

| Stop | Reward | Type |
| --- | --- | --- |
| 50 | Tasuta kuum jook, shown as a QR code at the till | Direct perk |
| 100 | 5 € kinkekaart või 5 € annetus | Prize choice |
| 150 | Rahva Raamatu äpp: 1 kuu 5 € eest | Code only, once per member |
| 200 | 5 € kinkekaart või 5 € annetus | Prize choice |
| 250 | Topeltpunktide päev | Direct perk, activated by the member |
| 300 | 5 € kinkekaart või 5 € annetus | Prize choice |
| 350 | Tasuta kohaletoimetamine pakiautomaati, on an e-shop order from 15 € | Direct perk |
| 400 | 5 € kinkekaart või 5 € annetus | Prize choice |

- The stops follow the client's final prototype (2026-12-04). The texts the member sees for each stop are in `src/lib/rail.ts`.
- If a purchase passes several stops, every stop passed opens its perk.
- Reaching 400 opens that stop's prize and starts the next lap. Extra points carry over: 390 + 25 gives 15.
- Laps repeat the same stops and earn the perks again, except the one-time 150 stop.
- After point expiry Gustav starts again from Start on the same lap, and the stops he reaches again open their perks again, except the one-time 150 stop (the owner's decision, 2026-11-13).
- Perks, gift cards, completed laps and the lifetime total survive a lap reset and point expiry.

## Perks

- Perks last 60 days, with two exceptions from the client's final prototype:
  - The 150 app month lasts 30 days.
  - The 250 double-points day must be activated within 30 days. It then lasts 24 h, and every euro paid in that time earns 2 points.
- Prize choice: the member has 3 days to choose a 5 € gift card or a donation. With no choice, they get the gift card automatically.
- A gift card from a prize stop can still be given to a donation place while it is unused and valid: "Anneta 5 €" on the card turns it into a donation, spends the perk and removes the card (the owner's decision, 2026-12-09). Birthday cards have no such option.
- Gift cards are shown with a QR code, and the wireframe condition is a purchase from 20 €.
- A donation goes to one of 3 donation places that the member picks. They are placeholders (`[ANNETUSKOHT 1–3]`) until the client names them.
- App perks and the birthday card are shown as a code only. Nothing happens in a real app.
- The demo-only "Märgi kasutatuks" button spends a perk. There is no till or staff scanner.
- Gift cards cannot be applied in our cart.

## Name day and birthday

- Name day: 10% off books by namesake authors, only on the member's name day itself (the client's decision, 2026-11-12). The author's first name must match exactly.
  - A name day on 6 November gives the discount on 6 November only, not the day before or after. A name with several name days gets it on each of them.
  - "Exactly" means the same text, so case, spacing and accents all count: "mari" and "Marie" do not match "Mari".
  - Every format by a namesake author gets the discount, e-books included.
- Name days come from a small table of the seeded names.
- Birthday: a 5 € reward card, code only, once a year.
  - It is given on the birthday itself, to members with a birthday on file. On any other day nothing is given.
  - Someone born on 29 February gets it on 28 February in a year without a 29 February.
  - "Once a year" means once per calendar year of the birthday. Triggering it again the same year gives nothing.
  - It is a perk like the others: it lasts 60 days from the birthday.

## Simulated for the prototype

- Every sales channel. Keep the channel on each purchase so a real feed could replace the simulation.
- Payment. Checkout has no payment provider.
- Emails. Messages appear in the in-app Postkast, and no email is sent.
- `/demo`, hidden from navigation, adds purchases from any channel, triggers name days and birthdays, and skips ahead 3 days or 6 months.
  - It keeps a demo date per browser, and every page uses it as "today". It only moves ahead, until "Tagasi tänasesse" returns it to the real date.
  - Triggering a name day or birthday moves the demo date to the member's next one. On the birthday the card is given as usual, once a year.
- "Lisa walletisse" on the club card, and "Jaga sõpradega" on the donation screen. They only show a message ("Kaart lisatud walletisse", "Link kopeeritud"); nothing is added to a wallet or shared.
- "Lisa walletisse" on a gift card makes no real wallet pass, but the card is saved as added and then shows in Wallet-kaart for as long as it can be used (the owner's decision, 2026-12-09).

## Demo

- Sign-in is email and password through a hosted Supabase project, with a seeded demo account.
- The demo member starts on 34 points, so the name-day purchase of €18 takes them to 52.
- The seed's dates follow the day it runs: the demo member's purchases fall 60 to 41 days before it, and their name day a week after it. Run `npm run seed` on the hosted project in the week before presenting, so the name day is still ahead.
- The Supabase free plan pauses after about a week without activity, so open the project before presenting.

## Open with the client

- How long the 350 parcel-machine perk lasts (`[KEHTIVUS]` in the prototype).
- The names of the 3 donation places.
