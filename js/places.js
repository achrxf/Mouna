// Countries: which local products to offer, and what money and measures people use there.
export const PLACES = ['US', 'GB', 'FR', 'ES', 'PT', 'DE', 'BR', 'MX', 'MA', 'ME', 'IN', 'CN'];
const EURO = 'FR ES PT DE IT NL BE AT IE FI GR LU SK SI EE LV LT MT CY HR';
const MONEY = { US: '$', CA: '$', AU: '$', NZ: '$', MX: '$', AR: '$', CL: '$', CO: '$', SG: '$', GB: '£', MA: 'DH', AE: 'AED', SA: 'SAR', EG: 'EGP', QA: 'QAR', KW: 'KWD', JO: 'JOD', DZ: 'DA', TN: 'DT', BR: 'R$', IN: '₹', PK: 'Rs', CN: '¥', JP: '¥', KR: '₩', TW: 'NT$', HK: 'HK$', CH: 'CHF', NO: 'kr', SE: 'kr', DK: 'kr', PL: 'zł', CZ: 'Kč', TR: '₺', RU: '₽', UA: '₴', NG: '₦', ZA: 'R', KE: 'KSh', PH: '₱', ID: 'Rp', TH: '฿', VN: '₫', IL: '₪', PE: 'S/' };
for (const c of EURO.split(' ')) MONEY[c] = '€';
const NEAR = { ME: 'AE SA EG QA KW JO LB SY IQ PS YE OM BH LY SD TR', MX: 'GT HN SV NI', DE: 'AT CH', PT: 'AO MZ', IN: 'PK BD NP LK', CN: 'TW HK SG', US: 'CA', GB: 'IE AU NZ', FR: 'BE LU', MA: 'DZ TN' };
export const COUNTRIES = [...Object.keys(MONEY), 'LB', 'IQ', 'SY', 'OM', 'BH', 'YE', 'LY', 'SD', 'BD', 'NP', 'LK', 'AO', 'MZ', 'GT', 'HN', 'SV', 'NI', 'CR', 'PA', 'DO', 'EC', 'BO', 'PY', 'UY', 'VE', 'IS', 'HU', 'RO', 'BG', 'RS', 'SN', 'CI', 'CM', 'GH', 'ET', 'TZ', 'UG', 'MY'];
export const placeOf = (c) => (PLACES.includes(c) ? c : Object.keys(NEAR).find((k) => NEAR[k].split(' ').includes(c)) || '');
export const moneyOf = (c) => MONEY[c] || '$';
export const measureOf = (c) => (c === 'US' ? 'us' : 'metric');
const BY_ZONE = { Casablanca: 'MA', El_Aaiun: 'MA', Paris: 'FR', Madrid: 'ES', Lisbon: 'PT', Berlin: 'DE', London: 'GB', Kolkata: 'IN', Calcutta: 'IN', Shanghai: 'CN', Sao_Paulo: 'BR', Mexico_City: 'MX', Cairo: 'EG', Dubai: 'AE', Riyadh: 'SA', Algiers: 'DZ', Tunis: 'TN', Oslo: 'NO', New_York: 'US', Chicago: 'US', Los_Angeles: 'US', Denver: 'US', Toronto: 'CA', Brussels: 'BE', Zurich: 'CH', Vienna: 'AT', Rome: 'IT', Amsterdam: 'NL', Stockholm: 'SE', Copenhagen: 'DK' };
/** Where this phone probably is: its clock says it best, then its language. Only a first guess that people can change. */
export function guessCountry() {
  try { const z = BY_ZONE[Intl.DateTimeFormat().resolvedOptions().timeZone.split('/').pop()]; if (z) return z; } catch { /* next */ }
  for (const l of navigator.languages || []) { const r = l.split('-').find((x, i) => i && /^[A-Z]{2}$/.test(x)); if (COUNTRIES.includes(r)) return r; }
  return 'US';
}
/** The money to choose from, and how it is written. */
const S0 = 'USD:$ EUR:€ GBP:£ CAD:CA$ AUD:A$ NZD:NZ$ MXN:MX$ ARS:AR$ CLP:CL$ COP:CO$ SGD:S$ HKD:HK$ TWD:NT$ BRL:R$ MAD:DH AED:AED SAR:SAR EGP:EGP QAR:QAR KWD:KWD JOD:JOD BHD:BHD OMR:OMR DZD:DA TND:DT LBP:LBP IQD:IQD LYD:LYD INR:₹ PKR:PKR BDT:৳ LKR:LKR NPR:NPR CNY:CN¥ JPY:¥ KRW:₩ IDR:Rp MYR:RM PHP:₱ THB:฿ VND:₫ CHF:CHF NOK:NOK SEK:SEK DKK:DKK ISK:ISK PLN:zł CZK:Kč HUF:Ft RON:RON BGN:BGN RSD:RSD TRY:₺ UAH:₴ RUB:₽ ILS:₪ ZAR:R NGN:₦ GHS:GH₵ KES:KES TZS:TZS UGX:UGX ETB:ETB XOF:CFA XAF:FCFA PEN:PEN BOB:BOB UYU:UYU PYG:₲ CRC:₡ DOP:RD$ GTQ:GTQ HNL:HNL AOA:AOA MZN:MZN';
export const CASH = Object.fromEntries(S0.split(' ').map((x) => x.split(':')));
