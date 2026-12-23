# Mouna

A phone app for what the house uses each month: what is left, what to buy, what was used, and what prices did.

- **Home**: the shelf. Tap an item to log what you used.
- **Buy**: what runs out before the month ends, and what next month needs. Tick it when bought. Prices are optional.
- **Log**: what was used each month, and each price next to the last one.
- **Settings**: day or night colours, language, text and picture size, device, prices on or off, order of the shelf, month start, money, backup, and a demo house to try without touching your own shelf.

On a phone it fills the screen. On a computer it sits inside a device you choose from 11 phones and 6 tablets, with its other pages on the phones beside it.

Languages: English, 中文, हिन्दी, Español, العربية (right to left), Français, Português, Deutsch. It opens in the language of the phone; Settings can change it.

Plain HTML, CSS and JavaScript. No build step, no account, no server.

## Run it

```
python3 -m http.server 8000
```

Open http://localhost:8000. Opening `index.html` by double click does not work, because browsers block modules on `file://`.

## Put it on GitHub Pages

Push this folder, then Settings > Pages > Deploy from a branch > `main` / root. Open the address on the phone and choose "Add to Home Screen". It then works without internet.

After changing files, raise the version in `sw.js` (`mouna-3`, `mouna-4`...) so phones fetch the new ones.

## Files

| Where | What |
| --- | --- |
| `js/catalog.js` | The products: name, shelf, unit, monthly amount, pack size, search words |
| `js/plan.js` | Months, usual pace, what to buy, price comparison |
| `js/store.js` | Saving, backup, photos |
| `js/devices.js` | The phones and tablets shown on a computer |
| `js/demo.js` | The demo house |
| `js/app.js` | Screens |
| `js/i18n.js` | Choosing the language, units, dates and numbers |
| `lang/` | One file of words per language |
| `css/app.css` | Look, light and dark |
| `img/` | One picture per product id. `img/own/` has the blank containers |

To add a product, add a line in `js/catalog.js`, put `img/<id>.webp` next to the others add its path to `img/list.json`, and add its name in each file of `lang/`.

To add a language, copy `lang/en.json`, translate it, then add its code in `js/i18n.js` and in `sw.js`.

## Data

Saved in the browser of that phone only (`localStorage`). Settings has a backup file to save, or to move to another phone.

The font is Readex Pro, under the licence in `fonts/OFL.txt`.
