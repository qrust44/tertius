// What else there is to see at every place: small, ordinary things. None of them decides anything, but whoever looks closely will find that they fit. Data only.
// Each belongs to a case (js/cases/index.js adds them to its documents). at: where it lies in the picture, like every other trace.
const t = (en, cs) => ({ en, cs });
const o = (id, at, spot, title, ...rows) => ({ id, at, spot, title, rows, small: true });
export const AROUND = {
  coat: [
    o('view', [70, 66], t('The table by the window', 'Stůl u okna'), t('The table by the window', 'Stůl u okna'), t('Whoever sits here sees the whole street. They have the coats behind their back.', 'Kdo tu sedí, vidí celou ulici. Kabáty má za zády.')),
    o('cups', [372, 44], t('The shelf behind the bar', 'Police za pultem'), t('Two cups', 'Dva hrnky'), t('They still have to be washed. One smells of tea, the other of coffee.', 'Ještě neumyté. Jeden voní po čaji, druhý po kávě.')),
    o('menu', [308, 38], t('The price list', 'Ceník'), t('The price list', 'Ceník'), t('Right at the bottom, in small letters: we do not look after coats.', 'Úplně dole malým písmem: za kabáty neručíme.'))],
  parking: [
    o('line', [152, 74], t('The line behind number 15', 'Čára za patnáctkou'), t('The line on the ground', 'Čára na zemi'), t('There was mud on it, but it’s there: white, straight and as wide as a hand.', 'Bylo na ní bláto, ale je tam: bílá, rovná a široká jako dlaň.')),
    o('hooks', [304, 34], t('The board with the keys', 'Tabule s klíči'), t('The board with the keys', 'Tabule s klíči'), t('Every place has its hook. Number 14 has Iris’s spare key on it. Number 15 has none, nobody is renting it.', 'Každé stání má svůj háček. Na čtrnáctce visí Irisin náhradní klíč. Na patnáctce nic, nikdo ji nemá pronajatou.')),
    o('post', [181, 56], t('The post', 'Sloupek'), t('The post between the places', 'Sloupek mezi stáními'), t('Scratches in five different colours. Theo was not the first.', 'Škrábance v pěti barvách. Theo nebyl první.')),
    o('booth', [368, 40], t('The small window', 'Okénko'), t('The window of the booth', 'Okénko budky'), t('Inside a small screen shows the whole car park. Next to it stands a row of tapes, one for each day of the week.', 'Uvnitř svítí malá obrazovka s celým parkovištěm. Vedle stojí řada kazet, na každý den v týdnu jedna.'))],
  kitchen: [
    o('glass', [170, 50], t('The window', 'Okno'), t('The kitchen window', 'Okno v kuchyni'), t('The glass is wet from the inside. When you wipe it, it mists up again.', 'Sklo je mokré zevnitř. Když ho setřeš, zamlží se znovu.')),
    o('row', [372, 66], t('The last cupboard', 'Poslední skříňka'), t('The first door and the last one', 'První dvířka a poslední'), t('The door nearest to the sink is bent the most. The one furthest away is bent too.', 'Dvířka nejblíž u dřezu jsou zkroucená nejvíc. Ta nejdál od něj taky.')),
    o('note', [25, 20], t('Notes by the door', 'Lístky u dveří'), t('Notes by the door', 'Lístky u dveří'), t('Rufus, his number, underlined three times. Below it: landlord, dripping, again.', 'Rufus, jeho číslo, třikrát podtržené. Pod tím: domácí, kape, zase.'))],
  television: [
    o('bracket', [938, 246], t('Through the café window', 'Výlohou kavárny'), t('Through the café window', 'Výlohou kavárny'), t('On the wall there’s an empty bracket. Four screws lie in a saucer below it. Whoever took them out was in no hurry.', 'Na zdi je prázdný držák. Pod ním leží na talířku čtyři šroubky. Kdo je vyndával, nespěchal.')),
    o('step', [1010, 266], t('The pavement', 'Chodník'), t('The kerb outside the café', 'Obrubník před kavárnou'), t('A deep scratch in the stone. Something heavy was put down here.', 'Hluboký škrábanec v kameni. Někdo tu položil něco těžkého.')),
    o('booth', [1093, 250], t('The telephone box', 'Telefonní budka'), t('The telephone box', 'Telefonní budka'), t('From here you can see the door of the café. Whoever walks out of it has their back to you.', 'Je odsud vidět na dveře kavárny. Kdo z nich vyjde, jde k tobě zády.'))],
  web: [
    o('bed', [345, 112], t('The mattress', 'Matrace'), t('The mattress', 'Matrace'), t('An alarm clock on the floor. It’s set to four in the morning.', 'Na zemi budík. Je nařízený na čtyři ráno.')),
    o('one-pc', [112, 80], t('Under the desk', 'Pod stolem'), t('Around the computer', 'Kolem počítače'), t('One chair, one cup, one socket. All of it taken.', 'Jedna židle, jeden hrnek, jedna zásuvka. Všechno obsazené.')),
    o('chart', [240, 32], t('A drawing on the wall', 'Nákres na zdi'), t('Orders, week by week', 'Objednávky po týdnech'), t('Five, ten, twenty, forty. All of it in pencil and none of it crossed off.', 'Pět, deset, dvacet, čtyřicet. Všechno jen tužkou a nic odškrtnuté.'))],
  tables: [
    o('piano', [335, 88], t('The piano', 'Klavír'), t('The piano', 'Klavír'), t('There are crumbs between the keys.', 'Mezi klávesami jsou drobky.')),
    o('floor', [194, 122], t('The dance floor', 'Parket'), t('The dance floor', 'Parket'), t('Fifty crosses in chalk, one for every table. Thirty of them are empty.', 'Padesát křížků křídou, pro každý stůl jeden. Třicet je prázdných.')),
    o('leg', [248, 98], t('A table leg', 'Noha stolu'), t('A table leg', 'Noha stolu'), t('Not one nail. You lean on it and nothing moves.', 'Ani jeden hřebík. Opřeš se a nic se nehne.'))],
  nose: [
    o('darts', [66, 45], t('The dartboard', 'Terč'), t('The dartboard', 'Terč'), t('One dart is in the middle, eleven are in the wall.', 'Jedna šipka je uprostřed, jedenáct ve zdi.')),
    o('score', [120, 45], t('The slate', 'Tabulka'), t('Friday’s slate', 'Páteční tabulka'), t('Rufus: seven lines. Abel: two lines and next to them “on the house, crates”.', 'Rufus: sedm čárek. Abel: dvě a vedle nich „na účet podniku, za bedny“.')),
    o('steps', [190, 104], t('The floor by the counter', 'Podlaha u pultu'), t('From the table to the counter', 'Od stolu k pultu'), t('You walk it: nine steps. That is long enough to change your mind.', 'Zkusíš to projít: devět kroků. To už se dá cestou rozmyslet.')),
    o('mirror', [262, 34], t('Behind the bottles', 'Za lahvemi'), t('Behind the bottles', 'Za lahvemi'), t('There’s a mirror. Whoever stands at the counter can see everybody who is coming.', 'Je tam zrcadlo. Kdo stojí u pultu, vidí každého, kdo jde k němu.'))],
  courts: [
    o('scales', [149, 78], t('The scales', 'Váhy'), t('The scales', 'Váhy'), t('Both pans are empty and one of them still hangs a little lower. It’s the draught, they say here.', 'Obě misky jsou prázdné, a přesto jedna visí o kousek níž. Prý průvan.')),
    o('glasses', [66, 60], t('The window on the left', 'Levé okno'), t('The view to the left', 'Výhled vlevo'), t('You can see Libra. There’s a flag with a small red tower above the back entrance.', 'Je vidět Libra. Nad zadním vchodem visí vlajka s malou červenou věží.')),
    o('queue', [232, 60], t('The window in the middle', 'Prostřední okno'), t('The view in the middle', 'Výhled uprostřed'), t('You can see Candor. There’s a queue outside, and somebody in a good coat is walking past it.', 'Je vidět Candor. Stojí před ním fronta a někdo v dobrém kabátě ji právě obchází.')),
    o('bench', [330, 104], t('The bench', 'Lavice'), t('The bench for witnesses', 'Lavice pro svědky'), t('There’s dust on it. Nobody has sat here for a long time.', 'Je na ní prach. Dlouho tu nikdo neseděl.'))],
  dog: [
    o('paws', [74, 268], t('The mud', 'Bláto'), t('Tracks in the mud', 'Stopy v blátě'), t('Paws. The ones that lead back to the railing are much further apart.', 'Tlapky. Ty, co vedou zpátky k zábradlí, jsou od sebe mnohem dál.')),
    o('bowl', [17, 264], t('By the water', 'U vody'), t('A tin bowl', 'Plechová miska'), t('It’s empty and lies upside down.', 'Je prázdná a leží dnem vzhůru.'))],
  jaw: [
    o('bars', [152, 22], t('The window', 'Okno'), t('The window with bars', 'Okno s mřížemi'), t('You can see the roof of the depot and the gate below it.', 'Je vidět střecha depa a pod ní vrata.')),
    o('handle', [292, 76], t('The door', 'Dveře'), t('The door from the inside', 'Dveře zevnitř'), t('Where a handle would be there’s a smooth plate. The paint around it has been worn off by hands.', 'Kde by byla klika, je hladký plech. Barva kolem něj je ohmataná.')),
    o('spoon', [378, 98], t('The washbasin', 'Umyvadlo'), t('The washbasin', 'Umyvadlo'), t('Two little chains. A spoon hangs on one of them, the other one is empty.', 'Dva řetízky. Na jednom visí lžíce, druhý je prázdný.')),
    o('days', [22, 100], t('The lower shelf', 'Dolní police'), t('The lower shelf', 'Dolní police'), t('Boots without laces. Lines are scratched into the wood, one for every day.', 'Boty bez tkaniček. Do dřeva jsou vyškrábané čárky, za každý den jedna.'))],
  tree: [
    o('desk', [352, 50], t('Theo’s window', 'Theovo okno'), t('Theo’s window', 'Theovo okno'), t('A desk stands right behind the glass. The lamp on it is on and its shade is scorched.', 'Hned za sklem stojí stůl. Lampa na něm svítí a stínidlo má připálené.')),
    o('gutter', [306, 62], t('The gutter', 'Okap'), t('The gutter on the wall', 'Okap na zdi'), t('A wet stripe runs down the wall next to it, all the way to the paving.', 'Vedle něj se po zdi táhne mokrý pruh, až dolů k dlažbě.')),
    o('washing', [238, 50], t('The clothes line', 'Šňůra na prádlo'), t('The clothes line', 'Šňůra na prádlo'), t('It’s tied to the tree at one end and to Theo’s wall at the other. There are two kinds of pegs on it.', 'Jeden konec drží strom, druhý Theova zeď. Jsou na ní dva druhy kolíčků.')),
    o('jars', [27, 66], t('Iris’s window', 'Irisino okno'), t('Iris’s window', 'Irisino okno'), t('Jars of cherries, a year on each lid. On one it says: Theo.', 'Sklenice třešní, na každém víčku rok. Na jedné je napsáno: Theo.'))],
  door: [
    o('chips', [156, 112], t('The floor by the door', 'Podlaha u dveří'), t('The floor by the door', 'Podlaha u dveří'), t('All the splinters lie on this side, inside the flat.', 'Všechny třísky leží na téhle straně, v bytě.')),
    o('files', [372, 48], t('The shelf', 'Police'), t('Forty folders', 'Čtyřicet desek'), t('Bakery, laundry, news stand. None is missing, and all of them are useless without the computer.', 'Pekárna, prádelna, trafika. Žádné nechybí a bez počítače nejsou k ničemu.')),
    o('frame', [44, 50], t('The picture', 'Obraz'), t('The picture', 'Obraz'), t('It hangs perfectly straight. Nobody was looking for anything here.', 'Visí úplně rovně. Nikdo tu nic nehledal.'))],
  candor: [
    o('gloves', [100, 48], t('A closed drawer', 'Zavřený šuplík'), t('A closed drawer', 'Zavřený šuplík'), t('Two blankets and a pair of gloves with the fingertips cut off.', 'Dvě deky a rukavice s ustřiženými špičkami prstů.')),
    o('rail', [352, 74], t('The ladder', 'Žebřík'), t('The ladder on its rail', 'Žebřík na kolejnici'), t('It rolls by itself to one place and stops there. The label on that shelf says: witnesses.', 'Sám se rozjede na jedno místo a tam se zastaví. Na té polici je štítek: svědci.')),
    o('dust', [206, 48], t('The boxes', 'Krabice'), t('Boxes 90 to 130', 'Krabice 90 až 130'), t('There is dust on all of them. On number 114 there’s less.', 'Na všech je prach. Na čísle 114 je ho míň.'))],
  tax: [
    o('signs', [86, 56], t('The window', 'Okno'), t('From your window', 'Z tvého okna'), t('You count the boarded-up windows across the street. Six.', 'Počítáš zabedněná okna naproti. Šest.')),
    o('rent', [290, 112], t('The drawer', 'Šuplík'), t('A letter from the landlord', 'Dopis od domácího'), t('It came in September. You have never opened it.', 'Přišel v září. Dodnes zůstal zalepený.')),
    o('mat', [30, 118], t('By the door', 'U dveří'), t('By the door', 'U dveří'), t('Wet footprints of many shoes. The street was here with the hat this morning.', 'Mokré šlápoty mnoha bot. Ráno tu byla celá ulice s kloboukem.'))],
  third: [
    o('bed', [92, 92], t('The bed', 'Postel'), t('The bed', 'Postel'), t('It’s made, with the blanket folded very neatly.', 'Je ustlaná, deka je pečlivě složená.')),
    o('pencils', [22, 76], t('A small box', 'Krabička'), t('A box of pencils', 'Krabička s tužkami'), t('All of them sharpened to the same length. You know that point from your own desk.', 'Všechny ořezané na stejnou délku. Tu špičku znáš ze svého stolu.')),
    o('view', [365, 48], t('The window', 'Okno'), t('From the window', 'Z okna'), t('You can see the café, the clock on the corner and the door of your office.', 'Je vidět kavárna, hodiny na rohu a dveře tvé kanceláře.'))],
};
