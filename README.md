# Mouna

A phone app for what the house uses each month: what is left, what to buy, what was used, and what prices did.

- **Home**: the shelf. "What did you use?" logs the whole day by tapping pictures. Hold a picture to log one at once, or tap it to set the exact amount.
- **Buy**: what runs out before the month ends, and what next month needs. Tick it when bought. Ticks are kept, and the screen stays on while shopping. Things can be added by hand, and the total is always at the bottom. Prices are optional.
- **Log**: what was used or bought each month, what it cost in total, and each price next to the last one. One bar per month, and a budget if you want one.
- **Items** can go down by themselves (soap, salt), and can say how many days they keep, so the shelf warns in time.
- **Share**: others can follow your Mouna, or keep it with you, and every change arrives by itself. You can follow several.
- **Settings**: day or night colours, language, text and picture size, device, prices on or off, order of the shelf, month start, money, budget, backup, and the tutorial: every feature, step by step, in a made-up house that never touches your own shelf.

On a phone it fills the screen. On a computer it sits inside a device you choose from 11 phones and 6 tablets.

Languages: English, 中文, हिन्दी, Español, العربية (right to left), Darija in Arabic and in Latin letters, Français, Português, Deutsch. It opens in the language of the phone; Settings can change it.

Plain HTML, CSS and JavaScript. No build step, no account, no server of its own.

## Run it

```
python3 -m http.server 8000
```

Open http://localhost:8000. Opening `index.html` by double click does not work, because browsers block modules on `file://`.

## Put it on GitHub Pages

Push this folder, then Settings > Pages > Deploy from a branch > `main` / root. Open the address on the phone and choose "Add to Home Screen". It then works without internet.

After changing files, raise the version in `sw.js` (`mouna-9`, `mouna-10`...) so phones fetch the new ones.

## Android app

`android/build.sh` makes an installable `android/mouna.apk` with every file inside, for Android 8 and later. The steps are at the top of that file. Updates must be signed with the same key, which is not in this repository.

## Files

| Where | What |
| --- | --- |
| `js/catalog.js` | The products: name, shelf, unit, monthly amount, pack size, search words |
| `js/plan.js` | Months, usual pace, what to buy, price comparison |
| `js/store.js` | Saving, backup, photos |
| `js/devices.js` | The phones and tablets shown on a computer |
| `js/demo.js` | The made-up house |
| `js/tour.js` | The tutorial. A new feature gets a line here and its words in `lang/` |
| `js/share.js` | Sharing |
| `js/lib/` | Two small libraries: noble-secp256k1 (signatures) and qrcode-generator, both MIT |
| `js/app.js` | Screens |
| `js/i18n.js` | Choosing the language, units, dates and numbers |
| `lang/` | One file of words per language |
| `css/app.css` | Look, light and dark |
| `img/` | One picture per product id. `img/own/` has the blank containers |

To add a product, add a line in `js/catalog.js`, put `img/<id>.webp` next to the others, add its path to `img/list.json`, and add its name in each file of `lang/`.

To add a language, copy `lang/en.json`, translate it, then add its code in `js/i18n.js` and in `sw.js`.

## Data

Saved in the browser of that phone only (`localStorage`). Settings has a backup file to save, or to move to another phone.

## Sharing

A shared Mouna is locked on the phone (AES-GCM) and kept, scrambled, on public Nostr relays. The keys are only in the link: `#see-` links can read, `#join-` links can also write. Anyone who has a link can use it. "Stop sharing" empties the online copy.

The relays are free public servers that nobody here controls. The list is at the top of `js/share.js`. Every phone keeps its own full copy, and sends it again if a relay lost it. The last 6 months of the log are shared.

It does not work inside claude.ai, which blocks these connections.

The font is Readex Pro, under the licence in `fonts/OFL.txt`.
