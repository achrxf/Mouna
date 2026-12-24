# Mouna

A phone app for what the house uses each month: what is left, what to buy, and what was used.

- **Offline**: one home, kept on the phone. No account, and nothing is sent anywhere.
- **Starting**: pick products from the pictures, then say for each how much there is, what a month takes, and when to buy. Everything but the first is filled in already and can be changed.
- **Shelf**: every product and how much is left. Tap one for minus and plus, or "Update amounts" for many at once. What runs out fades. Closing keeps the change, with an undo.
- **Buy**: "Running out" is what has reached its minimum. "For the month" is what is missing to have a month of it, once each month, for the products planned by the month (a switch, on at first; without it a product only waits for its minimum, and is bought up to what is usually there). Type anything else straight into the list. Tick what you bought, then put it on the shelf with one tap. The list can be sent as a message.
- **History**: everything logged in this month and the last one, each with its own undo. In Settings.
- **Products**: 227 drawn products. Everyday ones are always there, with those of the country in the profile; the others are found by searching. Anything else gets a container and a name, or a photo.
- **Units**: kilos and litres, or pounds and gallons, and each product can have its own (Settings > Units).

The website also has demos, a reset button and a guided tour, which the installed app does not.

On a phone it fills the screen. On a computer it sits inside a device you choose from 11 phones and 6 tablets.

Languages: English (US and UK words), 中文, हिन्दी, Español, العربية (right to left), Darija in Arabic and in Latin letters, Français, Português, Deutsch. It opens in the language of the phone; Settings can change it.

Plain HTML, CSS and JavaScript. No build step, no account, no server of its own.

## Run it

```
python3 -m http.server 8000
```

Open http://localhost:8000. Opening `index.html` by double click does not work, because browsers block modules on `file://`.

## Put it on GitHub Pages

Push this folder, then Settings > Pages > Deploy from a branch > `main` / root. Open the address on the phone and choose "Add to Home Screen". It then works without internet.

After changing files, raise the version in `sw.js` (`mouna-18`, `mouna-19`...) so phones fetch the new ones.

## Android app

`android/build.sh` makes an installable `android/mouna.apk` with every file inside, for Android 8 and later. The steps are at the top of that file. Updates must be signed with the same key, which is not in this repository.

Links `mouna://` open the app. For the ordinary `https://` links to open it too, `android/assetlinks.json` has to be served at `https://achrxf.github.io/.well-known/assetlinks.json`, which needs a repository named `achrxf.github.io`.

## Files

| Where | What |
| --- | --- |
| `js/catalog.js` | The products: name, shelf, unit, monthly amount, pack size, search words |
| `js/plan.js` | Months, usual pace, what to buy, price comparison |
| `js/store.js` | Saving, profiles, backup, photos |
| `js/site.js` | Only on the website: the demos and Reset, beside the phone or in a bar above the app. `#demo-two` and the like open a demo directly |
| `js/bounds.js` | Where each picture begins and ends, so it can fill up |
| `js/edition.js` | What this edition has. Prices, the Log tab, the list as a picture or a PDF, and more homes are made but switched off here |
| `js/units.js` | Kilos and pounds, litres and gallons |
| `js/places.js` | Countries: currency, units, products |
| `js/local.js` | Pack sizes by country, British words, other names people search with |
| `js/card.js` | The shopping list as a picture or a PDF |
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

Saved in the browser of that phone only (`localStorage`). Clearing the site data erases it.

## Sharing

Switched off for now (`share` in `js/edition.js`): Mouna is offline, for one person. This is how it works when it is on.

A shared Mouna is locked on the phone (AES-GCM) and kept, scrambled, on public Nostr relays. The keys are only in the link: `#see-` links can read, `#join-` links can also write. Anyone who has a link can use it. "Stop sharing" empties the online copy.

The relays are free public servers that nobody here controls. The list is at the top of `js/share.js`. Every phone keeps its own full copy, and sends it again if a relay lost it. The last 6 months of the log are shared.

It does not work inside claude.ai, which blocks these connections.

The font is Readex Pro, under the licence in `fonts/OFL.txt`.
