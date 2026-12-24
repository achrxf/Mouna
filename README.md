# Mouna

A phone app for what the house uses each month: what is left, what to buy, and what was used.

- **Profiles**: a home is a profile with a name, a face and a country. It is the first thing the app asks for. Two people can change it, its owner included; anyone with the looking link can follow it. The home of someone else can be added too.
- **Home**: the shelf. "What did you use?" logs a day, a week or a month at once by tapping pictures, or you only say what is left. Hold a picture for everything you can do with it. Removing a thing keeps its past months.
- **Buy**: what is needed for the next 7 days, for the rest of the month, or with the next month too, with how much and why. Tap what is in the basket. The list can be sent as a message.
- **History**: everything logged in this month and the last one, each with its own undo. From the logging page or Settings.
- **Products**: 227 drawn products. Everyday ones are always there; those of 12 countries are switched on and off in Settings. Anything else gets a container and a name, or a photo.
- **Units**: kilos and litres, or pounds and gallons, and each product can have its own.
- **Items** can go down by themselves (soap, salt), and can say how many days they keep, so the shelf warns in time.
- **Tutorial**: a short one, a full one by chapters, and one that plays by itself, in a made-up house with a year in it that never touches your own.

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

After changing files, raise the version in `sw.js` (`mouna-12`, `mouna-13`...) so phones fetch the new ones.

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

Saved in the browser of that phone only (`localStorage`). Settings has a backup file to save, or to move to another phone.

## Sharing

A shared Mouna is locked on the phone (AES-GCM) and kept, scrambled, on public Nostr relays. The keys are only in the link: `#see-` links can read, `#join-` links can also write. Anyone who has a link can use it. "Stop sharing" empties the online copy.

The relays are free public servers that nobody here controls. The list is at the top of `js/share.js`. Every phone keeps its own full copy, and sends it again if a relay lost it. The last 6 months of the log are shared.

It does not work inside claude.ai, which blocks these connections.

The font is Readex Pro, under the licence in `fonts/OFL.txt`.
