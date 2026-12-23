// The picture library. One line per product:
// id | name | shelf | unit | needed each month | pack size | usual use | pack word (empty = sold loose, by weight or piece) | other names for search
const LINES = `
tomato|Tomatoes|Vegetables|kg|6|0.5|0.5||matecha tomate
potato|Potatoes|Vegetables|kg|8|1|0.5||batata pomme de terre
onion|Onions|Vegetables|kg|5|0.5|0.25||besla oignon
carrot|Carrots|Vegetables|kg|3|0.5|0.25||khizou carotte
zucchini|Zucchini|Vegetables|kg|2|0.5|0.5||courgette gar3a
cucumber|Cucumbers|Vegetables|kg|2|0.5|0.25||khyar concombre
eggplant|Eggplant|Vegetables|kg|2|0.5|0.5||aubergine denjal
pepper|Peppers|Vegetables|kg|2|0.5|0.25||poivron felfla
chili|Chili|Vegetables|g|200|100|20||piment soudaniya hot
garlic|Garlic|Vegetables|heads|4|1|1||ail touma
cabbage|Cabbage|Vegetables|pcs|2|1|0.5||chou krombe
lettuce|Lettuce|Vegetables|pcs|4|1|1||laitue khess salade
cauliflower|Cauliflower|Vegetables|pcs|2|1|1||chou fleur
pumpkin|Pumpkin|Vegetables|kg|2|0.5|0.5||citrouille gar3a hamra
beet|Beets|Vegetables|kg|1|0.5|0.5||betterave barba
mint|Mint|Vegetables|bunches|12|1|1|bunch|menthe na3na3
coriander|Coriander|Vegetables|bunches|8|1|1|bunch|parsley persil kasbour ma3dnous
greenbeans|Green beans|Vegetables|kg|1|0.5|0.25||haricots verts loubia khadra
apple|Apples|Fruit|kg|4|0.5|0.5||pomme teffah
orange|Oranges|Fruit|kg|6|1|0.5||limoun mandarin clementine
lemon|Lemons|Fruit|kg|1|0.5|0.1||citron hamed
banana|Bananas|Fruit|kg|4|0.5|0.5||banane
strawberry|Strawberries|Fruit|kg|2|0.5|0.25||fraise freez
grapes|Grapes|Fruit|kg|2|0.5|0.5||raisin 3neb
watermelon|Watermelon|Fruit|pcs|2|1|0.5||pasteque dellah
pear|Pears|Fruit|kg|2|0.5|0.5||poire bou3wid
peach|Peaches|Fruit|kg|2|0.5|0.5||peche khoukh
pomegranate|Pomegranates|Fruit|kg|2|0.5|0.5||grenade romman
avocado|Avocados|Fruit|kg|2|0.5|0.25||avocat
dates|Dates|Fruit|kg|1|0.5|0.1||tmer dattes
melon|Melon|Fruit|pcs|2|1|0.5||bettikh
milk|Milk|Fresh|L|24|1|1|bottle|lait hlib
eggs|Eggs|Fresh|pcs|60|30|2|tray|oeufs bid
butter|Butter|Fresh|g|500|250|25|block|beurre zebda
cheese|Cheese|Fresh|g|500|250|50|piece|fromage formage
yogurt|Yogurt|Fresh|pcs|24|4|1|pack|yaourt danone raib
chicken|Chicken|Fresh|kg|6|0.5|0.5||poulet djaj
meat|Meat|Fresh|kg|4|0.5|0.5||viande lham beef
fish|Fish|Fresh|kg|3|0.5|0.5||poisson hout
juice|Juice|Fresh|L|4|1|0.5|bottle|jus 3asir
bread|Bread|Fresh|pcs|60|1|2||khobz pain
baguette|Baguette|Fresh|pcs|20|1|1||pain parisienne
flour|Flour|Pantry|kg|20|10|1|sack|farine t7in
semolina|Semolina|Pantry|kg|3|1|0.5|bag|semoule smida
couscous|Couscous|Pantry|kg|4|1|0.5|bag|seksou
rice|Rice|Pantry|kg|3|1|0.25|bag|riz rouz
pasta|Pasta|Pantry|kg|2|0.5|0.25|bag|pates makarona
spaghetti|Spaghetti|Pantry|kg|1|0.5|0.25|pack|
lentils|Lentils|Pantry|kg|2|1|0.25|bag|lentilles 3dess
chickpeas|Chickpeas|Pantry|kg|1|0.5|0.25|bag|pois chiches hommes
whitebeans|White beans|Pantry|kg|1|0.5|0.25|bag|haricots loubia
sugar|Sugar cone|Pantry|cones|4|1|0.5|cone|sucre soukkar qaleb
sugarjar|Sugar|Pantry|kg|2|1|0.1|bag|sucre sanida soukkar
salt|Salt|Pantry|kg|0.5|1|0.05|pack|sel melha
tableoil|Table oil|Pantry|L|5|5|0.25|jug|huile zit
olive|Olive oil|Pantry|L|4|1|0.25|bottle|huile d olive zit l3oud
vinegar|Vinegar|Pantry|L|0.5|0.5|0.05|bottle|vinaigre khel
tea|Tea|Pantry|g|400|200|25|tin|the atay
coffee|Coffee|Pantry|g|500|250|25|bag|cafe qehwa
honey|Honey|Pantry|g|500|500|25|jar|miel 3sel
jam|Jam|Pantry|g|400|400|25|jar|confiture
spread|Chocolate spread|Pantry|g|400|400|25|jar|nutella pate a tartiner
olives|Olives|Pantry|g|500|500|50|jar|zitoun
almonds|Almonds|Pantry|g|500|250|50|bag|amandes louz nuts
tomatopaste|Tomato paste|Pantry|cans|4|1|1|can|concentre tomate maticha
tuna|Tuna|Pantry|cans|8|1|1|can|thon ton sardines
mayo|Mayonnaise|Pantry|jars|1|1|0.25|jar|
ketchup|Ketchup|Pantry|bottles|1|1|0.25|bottle|
paprika|Paprika|Pantry|g|100|100|10|jar|tahmira spice
cumin|Cumin|Pantry|g|100|100|10|jar|kamoun spice
turmeric|Turmeric|Pantry|g|100|100|10|jar|curcuma kharkoum spice
ginger|Ginger|Pantry|g|100|100|10|jar|gingembre skinjbir spice
blackpepper|Black pepper|Pantry|g|50|50|5|jar|poivre ibzar spice
cinnamon|Cinnamon|Pantry|g|50|50|5|pack|cannelle qarfa spice
water|Water|Pantry|L|30|5|1.5|bottle|eau lma
soda|Soda|Pantry|cans|12|1|1|can|coca monada
chocolate|Chocolate|Pantry|bars|4|1|0.5|bar|chocolat
cookies|Cookies|Pantry|packs|6|1|1|pack|biscuits
gas|Gas|Home|bottles|2|1|0.5|bottle|butane bouta gaz
dish|Dish soap|Home|L|1.5|0.75|0.05|bottle|liquide vaisselle
deterg|Laundry detergent|Home|L|3|3|0.1|bottle|lessive savon tide
softener|Fabric softener|Home|L|1|1|0.1|bottle|adoucissant
bleach|Bleach|Home|L|2|2|0.25|bottle|javel
floor|Floor cleaner|Home|L|1|1|0.1|bottle|sanicroix nettoyant sol
spray|Glass cleaner|Home|bottles|1|1|0.25|bottle|vitre
sponge|Sponges|Home|pcs|4|1|1||eponge
trashbags|Trash bags|Home|rolls|2|1|0.25|roll|sac poubelle
papertowel|Paper towels|Home|rolls|4|1|1|roll|essuie tout
foil|Aluminium foil|Home|rolls|1|1|0.25|roll|papier alu
aerosol|Air freshener|Home|cans|1|1|0.25|can|desodorisant
batteries|Batteries|Home|pcs|4|4|2|pack|piles
bulb|Light bulbs|Home|pcs|1|1|1||ampoule bola
rolls|Toilet paper|Bathroom|rolls|24|12|1|pack|papier hygienique
tissues|Tissues|Bathroom|boxes|3|1|1|box|mouchoirs kleenex
shampoo|Shampoo|Bathroom|bottles|1|1|0.25|bottle|shampoing
showergel|Shower gel|Bathroom|bottles|1|1|0.25|bottle|gel douche
soap|Soap|Bathroom|bars|4|1|1|bar|savon saboun
toothpaste|Toothpaste|Bathroom|tubes|2|1|0.25|tube|dentifrice
toothbrush|Toothbrushes|Bathroom|pcs|1|1|1||brosse a dents
razor|Razors|Bathroom|pcs|4|1|1||rasoir
deodorant|Deodorant|Bathroom|pcs|1|1|0.5||deo
mushroom|Mushrooms|Vegetables|g|500|250|100||champignon fgi3
broccoli|Broccoli|Vegetables|pcs|2|1|0.5||brocoli
corn|Corn|Vegetables|pcs|4|1|1||mais dra maize
peas|Peas|Vegetables|kg|1|0.5|0.25||petits pois jelbana
radish|Radishes|Vegetables|bunches|2|1|0.5|bunch|radis fjel
turnip|Turnips|Vegetables|kg|1|0.5|0.25||navet left
sweetpotato|Sweet potatoes|Vegetables|kg|1|0.5|0.5||patate douce btata hlouwa
spinach|Spinach|Vegetables|bunches|2|1|1|bunch|epinard
kiwi|Kiwis|Fruit|kg|1|0.5|0.25||
pineapple|Pineapple|Fruit|pcs|1|1|0.5||ananas
mango|Mangoes|Fruit|kg|1|0.5|0.5||mangue
cherry|Cherries|Fruit|kg|1|0.5|0.25||cerise hab lmlouk
apricot|Apricots|Fruit|kg|1|0.5|0.25||abricot mechmach
plum|Plums|Fruit|kg|1|0.5|0.25||prune berqouq
fig|Figs|Fruit|kg|1|0.5|0.25||figue kermous
cream|Cream|Fresh|pcs|2|1|0.5|piece|creme fraiche
sausage|Sausages|Fresh|kg|0.5|0.5|0.25||saucisse merguez sosis
icecream|Ice cream|Fresh|L|1|1|0.25|box|glace
smen|Smen|Fresh|g|250|250|25|jar|aged butter ghee
kefta|Minced meat|Fresh|kg|2|0.5|0.25||viande hachee kefta
cereal|Cereal|Pantry|boxes|2|1|0.25|box|cereales corn flakes
oats|Oats|Pantry|g|500|500|50|bag|avoine khertal
peanuts|Peanuts|Pantry|g|500|250|50|bag|cacahuete kawkaw
walnuts|Walnuts|Pantry|g|250|250|50|bag|noix guerga3
raisins|Raisins|Pantry|g|250|250|50|bag|raisins secs zbib
vermicelli|Vermicelli|Pantry|kg|1|0.5|0.25|bag|cheveux d ange cha3riya
harissa|Harissa|Pantry|tubes|1|1|0.25|tube|hrissa
peanutbutter|Peanut butter|Pantry|g|350|350|25|jar|beurre de cacahuete amlou
mustard|Mustard|Pantry|jars|1|1|0.25|jar|moutarde
chips|Chips|Pantry|bags|4|1|1|bag|crisps
yeast|Yeast|Pantry|packs|4|1|1|pack|levure khmira
rashanout|Ras el hanout|Pantry|g|50|50|5|jar|spice epices
louiza|Verbena|Pantry|g|50|50|5|bag|verveine louiza herbal tea
sesame|Sesame|Pantry|g|250|250|25|bag|zenjlan janjlan
toiletcleaner|Toilet cleaner|Home|bottles|1|1|0.25|bottle|gel wc
steelwool|Steel wool|Home|pcs|4|1|1||jex paille de fer
matches|Matches|Home|boxes|2|1|0.25|box|allumettes wqid
candle|Candles|Home|pcs|2|1|1||bougie chme3
clingfilm|Cling film|Home|rolls|1|1|0.25|roll|film alimentaire
insect|Insect spray|Home|cans|1|1|0.25|can|raid insecticide namous
broom|Broom|Home|pcs|1|1|1||balai chettaba
catfood|Cat food|Home|kg|2|1|0.25|bag|croquettes chat qtat
diapers|Diapers|Bathroom|pcs|120|40|5|pack|couches pampers
wipes|Wet wipes|Bathroom|packs|2|1|0.25|pack|lingettes
pads|Pads|Bathroom|packs|2|1|0.25|pack|serviettes always
cottonbuds|Cotton buds|Bathroom|boxes|1|1|0.25|box|coton tige
conditioner|Conditioner|Bathroom|bottles|1|1|0.25|bottle|apres shampoing
mouthwash|Mouthwash|Bathroom|bottles|1|1|0.25|bottle|bain de bouche
handsoap|Hand soap|Bathroom|bottles|1|1|0.25|bottle|savon liquide
facecream|Cream|Bathroom|jars|1|1|0.1|jar|creme nivea
plasters|Plasters|Bathroom|boxes|1|1|0.25|box|pansement sparadrap
`;

export const SHELVES = ['Vegetables', 'Fruit', 'Fresh', 'Pantry', 'Home', 'Bathroom'];

export const CATALOG = LINES.trim().split('\n').map((line) => {
  const [id, name, shelf, unit, need, pack, step, word, also] = line.split('|');
  return { id, name, shelf, unit, need: +need, pack: +pack, step: +step, word, also: also || '' };
});

export const BY_ID = Object.fromEntries(CATALOG.map((c) => [c.id, c]));

// Plain containers for anything that has no picture. `top` and `wide` say where the name is printed.
export const SHAPES = {
  jar: { top: 61.3, wide: 0.62 },
  bottle: { top: 56.6, wide: 0.5 },
  box: { top: 46.1, wide: 0.64 },
  bag: { top: 51.2, wide: 0.62 },
  can: { top: 58.1, wide: 0.55 },
  tube: { top: 41.7, wide: 0.44 },
};
export const COLOURS = {
  D9A441: '#3A2606', C4473A: '#FFFFFF', '6F9A6A': '#FFFFFF', '4F86AC': '#FFFFFF', DADBDC: '#2A2E2D',
};
