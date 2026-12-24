// What is different from one place to another: pack sizes, British words, and the names people really type.
import { nice } from './units.js';

// packs, in kilos, litres or pieces
const PACKS = {
  US: { eggs: 12, milk: 4, water: 4, rice: 1, flour: 2 }, CA: { eggs: 12, milk: 4 }, GB: { eggs: 6, milk: 2 }, IE: { eggs: 6, milk: 2 }, AU: { eggs: 12, milk: 2 }, ES: { eggs: 12 }, PT: { eggs: 12 }, FR: { eggs: 12 }, BR: { eggs: 12, rice: 5 }, MX: { eggs: 12 },
  MA: { eggs: 30, tableoil: 5, flour: 10, semolina: 1 }, DZ: { eggs: 30, tableoil: 5 }, EG: { eggs: 30 }, SA: { eggs: 30 }, AE: { eggs: 30 }, IN: { rice: 5, sugarjar: 1, eggs: 6, salt: 1 }, PK: { eggs: 12, rice: 5 }, CN: { rice: 5, eggs: 15 },
};
// about how many days fresh things keep; people can change it
const KEEPS = { lettuce: 6, spinach: 4, bokchoy: 5, mushroom: 6, broccoli: 7, coriander: 6, mint: 6, springonion: 7, cucumber: 8, strawberry: 4, cherry: 6, grapes: 7, banana: 6, avocado: 6, fig: 4, fish: 2, chicken: 3, meat: 3, kefta: 2, sausage: 5, bratwurst: 5, milk: 7, cream: 7, bread: 4, slicedbread: 6, baguette: 2, croissant: 3, tofu: 7, hummus: 7 };
/** A product as it is sold in this country. The number of people only matters for the made-up homes. */
export function atHome(c, country, people = 2) {
  const pack = PACKS[country]?.[c.id] || c.pack, eaten = c.shelf !== 'Home', k = eaten ? people / 4 : Math.sqrt(people / 4);
  let need = c.need * k;
  need = ['pcs', 'bottles', 'packs', 'boxes', 'cans', 'jars', 'rolls', 'tubes', 'bars', 'bunches', 'heads', 'bags', 'cones'].includes(c.unit) ? Math.max(1, Math.round(need)) : nice(need);
  return { ...c, need, pack, ...(KEEPS[c.id] ? { keeps: KEEPS[c.id] } : {}) };
}

export const British = (c) => ['GB', 'IE', 'AU', 'NZ', 'ZA', 'IN', 'PK', 'KE', 'NG', 'SG', 'MY', 'LK', 'GH', 'UG', 'TZ'].includes(c);
export const GB = {
  names: { zucchini: 'Courgettes', eggplant: 'Aubergines', beet: 'Beetroot', corn: 'Sweetcorn', chili: 'Chillies', chips: 'Crisps', cookies: 'Biscuits', tomatopaste: 'Tomato purée', dish: 'Washing-up liquid', coriander: 'Coriander', springonion: 'Spring onions', kefta: 'Mince', trashbags: 'Bin bags', papertowel: 'Kitchen roll', diapers: 'Nappies', soda: 'Fizzy drinks', whitebeans: 'Haricot beans', tableoil: 'Vegetable oil', deterg: 'Laundry detergent', foil: 'Kitchen foil', oats: 'Porridge oats', shallot: 'Shallots', ranch: 'Ranch dressing' },
  words: { metric: 'Kilos, litres', colours: 'Colours', frame: 'Frame colour', add2: 'Not there? Pick a container and a colour, and its name is printed on it. A photo works too.', unit1: 'Kilos or pounds, litres or gallons. You can also change the unit of one product.' }, nouns: { can: ['tin', 'tins'] },
};

// words people search with that are not the name on the picture, in every language of the app
const ALSO = {
  rolls: 'toilet roll loo roll tp klopapier wc-papier papel de baño papel higienico papier wc 卫生纸 厕纸 مناديل حمام papiye', papertowel: 'kitchen roll küchenrolle essuie-tout papel de cocina servilletas', kefta: 'ground beef ground meat mince hackfleisch hack carne picada carne molida carne moida 肉末 لحمة مفرومة keema कीमा', coriander: 'cilantro culantro 香菜 كزبرة كسبرة धनिया पत्ता', springonion: 'green onions scallions cebolleta cebollin 葱 बसंती प्याज़', chips: 'crisps patatas fritas papas batatas fritas شيبسي', dish: 'washing up liquid dishwashing spüli lavavajillas detergente louça صابون مواعين فيري 洗洁精 विम', deterg: 'washing powder powder waschmittel waschpulver detergente en polvo sabão em pó tide ariel omo مسحوق غسيل 洗衣粉 सर्फ़', tableoil: 'vegetable oil sunflower oil cooking oil sonnenblumenöl aceite de girasol oleo de soja زيت نباتي زيت طعام 食用油 तेल refined',
  slicedbread: 'toast barra de pan pan de molde sandwich brot عيش توست 面包 डबल रोटी', bread: 'عيش خبز بلدي batbout matlou3', pita: 'عيش عيش بلدي خبز شامي', baguette: 'barra pan barra baguete عيش فينو', bokchoy: '上海青 青菜 小青菜 油菜', chicken: 'فراخ دجاج hähnchen pollo frango 鸡肉 مرغ', peas: 'بسلة بازلاء erbsen guisantes chicharos ervilha 豌豆', beet: 'بنجر شمندر rote bete remolacha beterraba betabel', cabbage: 'كرنب ملفوف kohl repollo col 包菜 卷心菜 पत्ता गोभी', toordal: 'तूर तुअर tur toor arhar', lentils: 'moong मूंग मसूर masoor urad उड़द chana', whitebeans: 'loubia فاصوليا alubias', tomato: 'maticha قوطة 番茄 jitomate', potato: 'بطاطس kartoffel erdäpfel papas batata 土豆 马铃薯 आलू', corn: 'sweetcorn elote choclo milho', chili: 'chilli chile guindilla ají pimenta', zucchini: 'courgette calabacín كوسة abobrinha', eggplant: 'aubergine berenjena باذنجان berinjela brinjal baingan बैंगन', soda: 'coke cola pop fizzy refresco cerveza beer', yogurt: 'quark joghurt زبادي dahi दही curd', milk: 'hafermilch oat milk لبن leche', cheese: 'gruyere cheddar gouda جبنة', eggs: 'بيض huevos', trashbags: 'bin bags müllbeutel bolsas de basura sacos de lixo', diapers: 'nappies windeln pañales fraldas حفاضات', bleach: 'clorox chlor lejía água sanitária 84消毒液 كلور', cookies: 'biscuits kekse galletas bolachas', tissues: 'taschentücher pañuelos lenços كلينكس', insect: 'raid mosquito', sparkling: '', oats: 'porridge haferflocken avena aveia', cream: 'sour cream sahne nata crema', sugarjar: 'sanida', gherkins: 'pickles', bakedbeans: 'heinz', flour: 'maida मैदा besan', tea: 'chai चाय',
};
export const alsoCalled = (id) => ALSO[id] || '';
