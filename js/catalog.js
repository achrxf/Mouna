// The picture library. One line per product:
// id | name | shelf | unit | needed each month | pack size | usual use | pack word (empty = sold loose, by weight or piece) |
// other names for search | places it belongs to (empty = everywhere, see places.js)
const LINES = `
tomato|Tomatoes|Vegetables|kg|4|0.5|0.5||matecha tomate
potato|Potatoes|Vegetables|kg|4|1|0.5||batata pomme de terre
onion|Onions|Vegetables|kg|3|0.5|0.25||besla oignon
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
mint|Mint|Vegetables|bunches|2|1|1|bunch|menthe na3na3
coriander|Coriander|Vegetables|bunches|2|1|1|bunch|parsley persil kasbour ma3dnous
greenbeans|Green beans|Vegetables|kg|1|0.5|0.25||haricots verts loubia khadra
apple|Apples|Fruit|kg|4|0.5|0.5||pomme teffah
orange|Oranges|Fruit|kg|3|1|0.5||limoun mandarin clementine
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
milk|Milk|Fresh|L|12|1|0.5|bottle|lait hlib
eggs|Eggs|Fresh|pcs|30|10|2|box|oeufs bid
butter|Butter|Fresh|g|500|250|25|block|beurre zebda
cheese|Cheese|Fresh|g|500|250|50|piece|fromage formage
yogurt|Yogurt|Fresh|pcs|12|4|1|pack|yaourt danone raib
chicken|Chicken|Fresh|kg|3|0.5|0.5||poulet djaj
meat|Meat|Fresh|kg|2|0.5|0.5||viande lham beef
fish|Fish|Fresh|kg|2|0.5|0.5||poisson hout
juice|Juice|Fresh|L|4|1|0.5|bottle|jus 3asir
bread|Round bread|Fresh|pcs|30|1|2||khobz pain bread|MA
baguette|Baguette|Fresh|pcs|8|1|1||pain parisienne|FR MA
flour|Flour|Pantry|kg|2|1|0.25|bag|farine t7in
semolina|Semolina|Pantry|kg|1|1|0.5|bag|semoule smida|MA IN
couscous|Couscous|Pantry|kg|1|1|0.5|bag|seksou|MA FR ME
rice|Rice|Pantry|kg|3|1|0.25|bag|riz rouz
pasta|Pasta|Pantry|kg|2|0.5|0.25|bag|pates makarona
spaghetti|Spaghetti|Pantry|kg|1|0.5|0.25|pack|
lentils|Lentils|Pantry|kg|2|1|0.25|bag|lentilles 3dess
chickpeas|Chickpeas|Pantry|kg|1|0.5|0.25|bag|pois chiches hommes
whitebeans|White beans|Pantry|kg|1|0.5|0.25|bag|haricots loubia
sugar|Sugar cone|Pantry|cones|2|1|0.5|cone|sucre soukkar qaleb|MA
sugarjar|Sugar|Pantry|kg|1|1|0.1|bag|sucre sanida soukkar
salt|Salt|Pantry|kg|0.5|1|0.05|pack|sel melha
tableoil|Table oil|Pantry|L|2|1|0.1|bottle|huile zit
olive|Olive oil|Pantry|L|1|1|0.1|bottle|huile d olive zit l3oud
vinegar|Vinegar|Pantry|L|0.5|0.5|0.05|bottle|vinaigre khel
tea|Tea|Pantry|g|200|100|10|tin|the atay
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
water|Water|Pantry|L|12|1.5|1.5|bottle|eau lma
soda|Soda|Pantry|cans|12|1|1|can|coca monada
chocolate|Chocolate|Pantry|bars|4|1|0.5|bar|chocolat
cookies|Cookies|Pantry|packs|6|1|1|pack|biscuits
gas|Gas|Home|bottles|1|1|0.5|bottle|butane bouta gaz
dish|Dish soap|Home|L|1.5|0.75|0.05|bottle|liquide vaisselle
deterg|Laundry detergent|Home|L|1.5|1.5|0.1|bottle|lessive savon tide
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
rolls|Toilet paper|Bathroom|rolls|12|6|1|pack|papier hygienique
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
smen|Smen|Fresh|g|250|250|25|jar|aged butter ghee|MA
kefta|Minced meat|Fresh|kg|2|0.5|0.25||viande hachee kefta
cereal|Cereal|Pantry|boxes|2|1|0.25|box|cereales corn flakes
oats|Oats|Pantry|g|500|500|50|bag|avoine khertal
peanuts|Peanuts|Pantry|g|500|250|50|bag|cacahuete kawkaw
walnuts|Walnuts|Pantry|g|250|250|50|bag|noix guerga3
raisins|Raisins|Pantry|g|250|250|50|bag|raisins secs zbib
vermicelli|Vermicelli|Pantry|kg|1|0.5|0.25|bag|cheveux d ange cha3riya
harissa|Harissa|Pantry|tubes|1|1|0.25|tube|hrissa|MA FR
peanutbutter|Peanut butter|Pantry|g|350|350|25|jar|beurre de cacahuete amlou
mustard|Mustard|Pantry|jars|1|1|0.25|jar|moutarde
chips|Chips|Pantry|bags|4|1|1|bag|crisps
yeast|Yeast|Pantry|packs|4|1|1|pack|levure khmira
rashanout|Ras el hanout|Pantry|g|50|50|5|jar|spice epices|MA
louiza|Verbena|Pantry|g|50|50|5|bag|verveine louiza herbal tea|MA FR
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
slicedbread|Bread|Fresh|pcs|4|1|0.25|pack|loaf toast pan pain khobz
lime|Limes|Fruit|kg|0.5|0.25|0.1||citron vert limon lima
freshginger|Fresh ginger|Vegetables|g|200|100|25||gingembre skinjbir jengibre
springonion|Spring onions|Vegetables|bunches|2|1|0.5|bunch|scallion ciboule green onion
ham|Ham|Fresh|g|400|200|50|pack|jambon jamon schinken
bacon|Bacon|Fresh|g|300|150|50|pack|lardon speck
noodles|Noodles|Pantry|packs|6|1|1|pack|ramen nouilles instant
cocoa|Cocoa|Pantry|g|250|250|25|can|cacao hot chocolate
coconutmilk|Coconut milk|Pantry|cans|2|1|0.5|can|lait de coco
teabags|Tea bags|Pantry|pcs|40|20|1|box|the sachet
hotsauce|Hot sauce|Pantry|bottles|1|1|0.1|bottle|chili sauce piri piri sriracha
msemen|Msemen|Fresh|pcs|12|1|1||rghaif crepe|MA
amlou|Amlou|Pantry|g|250|250|25|jar|almond argan|MA
argan|Argan oil|Pantry|ml|250|250|10|bottle|zit argan|MA
preservedlemon|Preserved lemons|Pantry|jars|1|1|0.1|jar|citron confit hamed msyer|MA
blacksoap|Black soap|Bathroom|jars|1|1|0.1|jar|saboun beldi hammam|MA
tahini|Tahini|Pantry|g|300|300|25|jar|sesame tahina|ME
hummus|Hummus|Fresh|g|400|200|50|box|houmous chickpea|ME
zaatar|Za'atar|Pantry|g|100|100|10|jar|thyme sesame|ME
labneh|Labneh|Fresh|g|400|200|50|box|strained yogurt|ME
halloumi|Halloumi|Fresh|g|400|200|50|pack|grill cheese|ME
pita|Pita bread|Fresh|pcs|20|5|1|pack|flatbread|ME
fava|Fava beans|Pantry|kg|1|0.5|0.25|bag|foul ful feves|ME MA
datesyrup|Date syrup|Pantry|ml|350|350|25|bottle|dibs silan|ME
bulgur|Bulgur|Pantry|kg|1|0.5|0.1|bag|boulgour burghul|ME
croissant|Croissants|Fresh|pcs|8|1|1||viennoiserie|FR
camembert|Camembert|Fresh|pcs|2|1|0.25|piece|brie fromage|FR
gherkins|Gherkins|Pantry|jars|1|1|0.2|jar|cornichon pickles|FR US DE
shallot|Shallots|Vegetables|kg|0.5|0.25|0.1||echalote|FR
chorizo|Chorizo|Fresh|g|300|150|50|piece|sausage|ES MX PT
curedham|Cured ham|Fresh|g|200|100|25|pack|jamon serrano presunto|ES PT
manchego|Manchego|Fresh|g|300|150|25|piece|queso cheese|ES
gazpacho|Gazpacho|Fresh|L|2|1|0.25|box|cold soup|ES
codfish|Salt cod|Fresh|kg|1|0.5|0.25||bacalhau bacalao morue|PT ES BR
custardtart|Custard tarts|Fresh|pcs|6|1|1||pastel de nata|PT
sardines|Sardines|Pantry|cans|4|1|1|can|sardinhas|PT MA
blackbeans|Black beans|Pantry|kg|2|1|0.25|bag|feijao preto frijoles negros|BR MX
cassavaflour|Cassava flour|Pantry|kg|1|0.5|0.1|bag|farinha de mandioca farofa|BR
cheesebread|Cheese bread|Fresh|packs|2|1|0.25|pack|pao de queijo|BR
condensedmilk|Condensed milk|Pantry|cans|2|1|0.5|can|leite condensado|BR
cassava|Cassava|Vegetables|kg|2|1|0.5||mandioca aipim manioc yuca|BR
tortillas|Tortillas|Fresh|packs|4|1|0.25|pack|wrap|MX US
salsa|Salsa|Pantry|jars|2|1|0.25|jar|sauce|MX US
jalapeno|Jalapeños|Vegetables|g|250|100|25||chile|MX
masa|Corn flour|Pantry|kg|2|1|0.25|bag|masa harina maseca|MX
pretzel|Pretzels|Fresh|pcs|8|1|1||brezel|DE
ryebread|Rye bread|Fresh|pcs|4|1|0.25|piece|roggenbrot vollkornbrot|DE
sauerkraut|Sauerkraut|Pantry|jars|1|1|0.25|jar|choucroute|DE
bratwurst|Bratwurst|Fresh|pcs|10|5|1|pack|sausage|DE
spaetzle|Spaetzle|Pantry|g|500|500|125|pack|noodles|DE
soysauce|Soy sauce|Pantry|ml|500|500|25|bottle|sauce soja shoyu|CN
tofu|Tofu|Fresh|g|1000|250|125|pack|bean curd|CN
bokchoy|Pak choi|Vegetables|kg|1|0.5|0.25||bok choy cabbage|CN
dumplings|Dumplings|Fresh|pcs|40|20|5|pack|jiaozi gyoza baozi|CN
chilibeans|Chilli bean paste|Pantry|g|250|250|25|jar|doubanjiang|CN
sesameoil|Sesame oil|Pantry|ml|250|250|10|bottle|huile de sesame|CN
ricevinegar|Rice vinegar|Pantry|ml|500|500|25|bottle|black vinegar|CN
staranise|Star anise|Pantry|g|50|50|5|bag|badiane anis etoile|CN IN
sichuanpepper|Sichuan pepper|Pantry|g|50|50|5|jar|poivre huajiao|CN
ghee|Ghee|Pantry|g|500|500|25|jar|clarified butter|IN
paneer|Paneer|Fresh|g|800|200|100|pack|cheese|IN
atta|Atta flour|Pantry|kg|10|5|0.5|bag|whole wheat chapati|IN
chapati|Chapatis|Fresh|pcs|60|10|2|pack|roti phulka naan|IN
toordal|Toor dal|Pantry|kg|2|1|0.25|bag|arhar split peas lentils|IN
garammasala|Garam masala|Pantry|g|100|100|10|jar|spice|IN
mangopickle|Mango pickle|Pantry|g|400|400|25|jar|achar aam|IN
mustardoil|Mustard oil|Pantry|L|1|1|0.1|bottle|sarson|IN
cardamom|Cardamom|Pantry|g|50|50|5|jar|elaichi hel|IN ME
bagels|Bagels|Fresh|pcs|10|5|1|pack||US
maplesyrup|Maple syrup|Pantry|ml|350|350|25|bottle|pancake sirop erable|US
macncheese|Mac and cheese|Pantry|boxes|4|1|1|box|macaroni|US
ranch|Ranch dressing|Pantry|bottles|1|1|0.1|bottle|sauce|US
bakedbeans|Baked beans|Pantry|cans|6|1|0.5|can|beans on toast|GB US
marmalade|Marmalade|Pantry|jars|1|1|0.1|jar|orange jam|GB
crumpets|Crumpets|Fresh|pcs|12|6|1|pack||GB
celery|Celery|Vegetables|bunches|1|1|0.25|bunch|celeri branche
asparagus|Asparagus|Vegetables|bunches|1|1|0.5|bunch|asperge
leek|Leeks|Vegetables|pcs|3|1|1||poireau
kale|Kale|Vegetables|bunches|1|1|0.5|bunch|chou frise
artichoke|Artichokes|Vegetables|pcs|3|1|1||artichaut
redonion|Red onions|Vegetables|kg|1|0.5|0.25||oignon rouge purple onion
okra|Okra|Vegetables|kg|1|0.5|0.25||gombo bhindi lady finger
sprouts|Brussels sprouts|Vegetables|kg|1|0.5|0.25||choux de bruxelles
blueberry|Blueberries|Fruit|g|250|125|25||myrtille berries
raspberry|Raspberries|Fruit|g|250|125|25||framboise berries
coconut|Coconut|Fruit|pcs|1|1|1||noix de coco
papaya|Papaya|Fruit|pcs|1|1|0.5||papaye
grapefruit|Grapefruit|Fruit|pcs|3|1|1||pamplemousse pomelo
mandarin|Mandarins|Fruit|kg|2|1|0.25||clementine tangerine satsuma
shrimp|Shrimp|Fresh|g|500|250|50||prawns crevette seafood
salmon|Salmon|Fresh|g|500|250|50||saumon fish
mozzarella|Mozzarella|Fresh|g|250|125|25||cheese fromage
feta|Feta|Fresh|g|200|200|25|pack|cheese fromage
creamcheese|Cream cheese|Fresh|g|200|200|25|box|philadelphia fromage a tartiner
oatmilk|Oat milk|Fresh|L|4|1|0.25|pack|plant milk soy almond lait vegetal
fries|Frozen fries|Fresh|kg|1|1|0.25|bag|frites chips frozen
pizza|Pizza|Fresh|pcs|2|1|1||frozen surgelee
quinoa|Quinoa|Pantry|g|500|500|50|bag|
cashews|Cashews|Pantry|g|200|200|25|bag|cajou nuts
pistachios|Pistachios|Pantry|g|200|200|25|bag|pistache nuts
popcorn|Popcorn|Pantry|packs|2|1|0.5|pack|pop corn snack
crackers|Crackers|Pantry|packs|2|1|0.25|pack|biscuits sales snack
granola|Granola|Pantry|g|500|500|50|bag|muesli cereal
greentea|Green tea|Pantry|g|100|100|10|box|the vert herbal
stockcubes|Stock cubes|Pantry|pcs|12|12|1|box|bouillon broth knorr maggi
pesto|Pesto|Pantry|jars|1|1|0.25|jar|sauce
oregano|Oregano|Pantry|g|50|50|5|jar|origan herbs thyme basil
energydrink|Energy drink|Pantry|cans|4|1|1|can|red bull monster
bakingpowder|Baking powder|Pantry|g|100|100|10|box|levure chimique baking soda bicarbonate
proteinpowder|Protein powder|Pantry|kg|1|1|0.05|box|whey proteine
vanilla|Vanilla|Pantry|ml|50|50|5|bottle|extract vanille
pancakemix|Pancake mix|Pantry|packs|1|1|0.25|pack|crepes waffles
dogfood|Dog food|Home|kg|4|2|0.25|bag|croquettes chien pet
catlitter|Cat litter|Home|L|10|5|1|bag|litiere pet
dishtabs|Dishwasher tablets|Home|pcs|30|30|1|bag|pastilles lave vaisselle finish
napkins|Napkins|Home|packs|1|1|0.25|pack|serviettes paper
bakingpaper|Baking paper|Home|rolls|1|1|0.25|roll|papier cuisson parchment
gloves|Rubber gloves|Home|pcs|1|1|1||gants menage
laundrypods|Laundry pods|Home|pcs|30|30|1|box|capsules lessive detergent
lotion|Body lotion|Bathroom|bottles|1|1|0.25|bottle|creme lait corps moisturizer
sunscreen|Sunscreen|Bathroom|tubes|1|1|0.25|tube|creme solaire spf
floss|Dental floss|Bathroom|pcs|1|1|0.5||fil dentaire
cottonpads|Cotton pads|Bathroom|packs|1|1|0.25|pack|coton demaquillant
vitamins|Vitamins|Bathroom|pcs|30|30|1|box|supplements pills vitamine
shavingfoam|Shaving foam|Bathroom|cans|1|1|0.25|can|mousse a raser gel
`;

export const SHELVES = ['Vegetables', 'Fruit', 'Fresh', 'Pantry', 'Home', 'Bathroom'];

export const CATALOG = LINES.trim().split('\n').map((line) => {
  const [id, name, shelf, unit, need, pack, step, word, also, places] = line.split('|');
  return { id, name, shelf, unit, need: +need, pack: +pack, step: +step, word, also: also || '', places: places ? places.split(' ') : [] };
});

// names that products had before: what is on a shelf keeps following the language
export const ONCE = { bread: 'Bread' };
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

/** The pictures a profile can have, and the colour behind them. */
export const FACES = { avocado: '#DCE8CF', lemon: '#FBF0C4', strawberry: '#F9DADA', milk: '#D6E5F2', croissant: '#F5E3CB', pineapple: '#FBE9BE', mushroom: '#ECE4DC', watermelon: '#DDEFD8', honey: '#FAE3B8', coffee: '#E7DAD0', eggs: '#F3E6DA', cherry: '#F6D5DB' };
