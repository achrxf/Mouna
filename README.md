# Mouna

A phone app for what the house uses each month: what is left, what to buy, and what was used.

- **Offline**: one home, kept on the phone. No account, and nothing is sent anywhere.
- **Starting**: pick products from the pictures, then say how much of each there is now.
- **Shelf**: every product and how much is left. Tap one for minus and plus, or "Update amounts" for many at once. The pictures empty and fill up with what is left. Closing keeps the change, with an undo.
- **Buy**: one list. A product is on it once it has reached its minimum, with enough to be full again. The minimum is a quarter of full, and can be changed on the product. Type anything else straight into the list. Tap an amount to change it. Tick what you bought, then one tap puts it on the shelf. The list can be sent as a message.
- **Prices**: on from the start, and can be turned off in Settings. Set on the product, or after buying, for any amount (1 kg, 0.5 L, 6 pieces); each past price can be put right. Spending adds up a month from the written ones only.
- **Smart shelf**: off until it is turned on. It learns how long a product lasts from two finished rounds, then lowers the amount day by day. It can be turned off for one product.
- **History**: everything logged in this month and the last one, each with its own undo. In Settings.
- **Products**: 277 drawn products. Everyday ones are always there, with those of the country in the profile; the others are found by searching. Anything else gets a photo, or a container and a name.
- **Photos**: a product in a photo is cut out of its background by the phone itself and stands on the shelf like the drawn ones, or the whole photo is used. The photo is never sent anywhere. Profiles can have one too.
- **Country**: never guessed. It can be chosen in the profile, and only changes which products come first.
- **Units**: kilos and litres, or pounds and gallons, and each product can have its own (Settings > Units).

The website also has demos, a reset button and a guided tour, which the installed app does not.

On a phone it fills the screen. On a computer it sits inside a device you choose from 11 phones and 6 tablets.

Languages: Bahasa Indonesia, Darija (in Latin and in Arabic letters), Deutsch, English (US and UK words), Español, Français, Italiano, Nederlands, Português, Türkçe, Русский, العربية (right to left), हिन्दी, 中文, 日本語. In the six newest (id, it, ja, nl, ru, tr) the words of the parts that are switched off are still in English. It opens in the language of the phone; Settings can change it.

Plain HTML, CSS and JavaScript. No build step, no account, no server of its own.

## Run it

```
python3 -m http.server 8000
```

Open http://localhost:8000. Opening `index.html` by double click does not work, because browsers block modules on `file://`.

## Put it on GitHub Pages

Push this folder, then Settings > Pages > Deploy from a branch > `main` / root. Open the address on the phone and choose "Add to Home Screen". It then works without internet.

After changing files, raise the version in `sw.js` (`mouna-28`, `mouna-29`...) so phones fetch the new ones.

## Android app

`android/build.sh` makes an installable `android/mouna.apk` with every file inside, for Android 8 and later. The steps are at the top of that file. The app has no permission to use the internet. Turning on sharing in `js/edition.js` needs that permission back in `AndroidManifest.xml`, and a new `legal/privacy.html` first. Updates must be signed with the same key, which is not in this repository.

Links `mouna://` open the app. For the ordinary `https://` links to open it too, `android/assetlinks.json` has to be served at `https://achrxf.github.io/.well-known/assetlinks.json`, which needs a repository named `achrxf.github.io`.

## Files

| Where | What |
| --- | --- |
| `js/catalog.js` | The products: name, shelf, unit, monthly amount, pack size, search words |
| `js/plan.js` | Months, usual pace, what to buy, what to ask before shopping, what it cost |
| `js/store.js` | Saving, profiles, backup, photos |
| `js/site.js` | Only on the website: the demos and Reset, beside the phone or in a bar above the app. `#demo-two` and the like open a demo directly |
| `js/bounds.js` | Where each picture begins and ends, so it can fill up |
| `js/edition.js` | What this edition has. The Log tab, the list as a picture or a PDF, and more homes are made but switched off here |
| `js/units.js` | Kilos and pounds, litres and gallons |
| `js/places.js` | Countries: currency, units, products |
| `js/local.js` | Pack sizes by country, British words, other names people search with |
| `js/card.js` | The shopping list as a picture or a PDF |
| `js/devices.js` | The phones and tablets shown on a computer |
| `js/demo.js` | The made-up house |
| `js/hints.js` | The small bubbles of the first time. A hint is one line here and its words in `lang/` |
| `js/tour.js` | The tutorial. A new feature gets a line here and its words in `lang/` |
| `js/share.js` | Sharing |
| `js/lib/` | Two small libraries: noble-secp256k1 (signatures) and qrcode-generator, both MIT |
| `js/app.js` | Screens |
| `js/photo.js` | Turning a photo into a picture for the shelf |
| `js/cutout.js`, `js/cutworker.js`, `ml/` | Finding the product in a photo: a small program (`cut.c`, compiled to `cut.wasm`) that runs U²-Net |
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

The cut-out uses the small model of [U²-Net](https://github.com/xuebinqin/U-2-Net) by Xuebin Qin and others, Apache 2.0 (`ml/LICENSE-U2Net.txt`), stored here in half precision for 288 × 288 pictures.

The photos in the demo are staged with made-up brands.

## Legal

`legal/privacy.html` and `legal/terms.html` are shown in the app under Settings, Privacy. The source is public to read, not to reuse: see `LICENSE`.
