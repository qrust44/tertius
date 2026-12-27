// What holds the cases together: the days, the phone, Silas's advice, the endings. Data only.
const t = (en, cs) => ({ en, cs });
export const CALLER = { name: 'Silas', role: t('had this office before you', 'měl tuhle kancelář před tebou') };

/** sky: rain, fog, snow, storm. Each day opens with a phone call: Silas speaks, the player answers with `ask`. */
export const DAYS = {
  1: { name: t('The first night', 'První noc'), when: t('October', 'Říjen'), sky: 'rain', call: [
    { say: t('You picked up. Good. It’s Silas. That office was mine until yesterday. From tonight the desk is yours, and so are the people who climb up to it.', 'Zvedáš to, výborně. Tady Silas. Ta kancelář byla do včerejška moje. Od dneška je ten stůl tvůj a lidi, co k němu lezou po schodech, taky.'), ask: t('Why do they come to me?', 'Proč chodí za mnou?') },
    { say: t('Because there’s nowhere else to go. There are no police here, no courts, no state. When two people fall out, they either fight or find a third one to judge it. An arbiter. That’s you.', 'Protože jinam není kam. Není tu policie, soudy ani stát. Když se dva pohádají, buď se poperou, nebo si najdou třetího, kdo to rozsoudí. Rozhodce. To jsi ty.'), ask: t('And how do I do that?', 'A jak se to dělá?') },
    { say: t('Three steps. Look at the evidence and find two things that don’t fit together. Ask them about it. Then write a verdict and one reason for it. People will remember the reason.', 'Tři kroky. Projdi důkazy a najdi dvě věci, které k sobě nesedí. Zeptej se jich na to. Pak napiš verdikt a k němu jeden důvod. Ten si lidi zapamatují.'), ask: t('What if they don’t obey?', 'Co když neposlechnou?') },
    { say: t('Then nothing. You’ve got nobody to send. They obey you as long as they trust you, and they pay you, both sides. Try judging fairly with that.', 'Tak nic. Nemáš koho na ně poslat. Poslechnou tě, dokud ti věří. A platí tě oni, obě strany. S tím zkus soudit spravedlivě.'), ask: t('Where do I start?', 'Kde začnu?') },
    { say: t('Downstairs in the café. Two people are pulling at one coat. It’s a small thing, you’ll learn on it. I’ll leave you notes. Good luck, I’m going to sleep.', 'Dole v kavárně. Dva se tam tahají o jeden kabát. Je to maličkost, na té se to naučíš. Nechám ti u toho lístky. Hodně štěstí, já jdu spát.'), ask: t('Hang up and go down', 'Zavěsit a jít dolů') }] },
  2: { name: t('Things that warp', 'Co se kroutí'), when: t('November', 'Listopad'), sky: 'fog', call: [
    { say: t('Silas again. I hear you’re still open. So they’ve started talking about your reasons. Be ready for it: somebody will quote one back at you.', 'Zase Silas. Slyším, že máš pořád otevřeno. Takže už se mluví o tvých důvodech. Počítej s tím, že ti některý někdo připomene.'), ask: t('And if I decide differently this time?', 'A když teď rozhodnu jinak?') },
    { say: t('You can. But say why. People forgive a change. They don’t forgive a coin toss.', 'To můžeš. Ale řekni proč. Změnu ti lidi odpustí. Házení mincí ne.'), ask: t('What’s on today?', 'Co je dneska?') },
    { say: t('A kitchen and an empty chair. With the kitchen you’ll want an expert. Before you pay him, find out who usually does.', 'Kuchyň a prázdná židle. U té kuchyně budeš chtít znalce. Než mu zaplatíš, zjisti, kdo ho platí jindy.'), ask: t('Hang up', 'Zavěsit') }] },
  3: { name: t('Who stands behind whom', 'Kdo za kým stojí'), when: t('January', 'Leden'), sky: 'snow', call: [
    { say: t('It’s snowing and I’m old, so I’ll be brief. Today you’ll have a man who has nobody behind him. And then a man who has a whole court behind him.', 'Sněží a já jsem starý, takže krátce. Dneska přijde někdo, za kým nestojí nikdo. A pak někdo, za kým stojí celý soud.'), ask: t('A court? I thought there weren’t any.', 'Soud? Vždyť tu prý žádné nejsou.') },
    { say: t('Private ones. Libra, Candor, Codex. Arbiters like you, only with marble. When two of them disagree, a third one decides and that’s the end of it.', 'Soukromé. Libra, Candor, Codex. Rozhodci jako ty, jen s mramorem. Když se dva neshodnou, rozhodne třetí a tím to končí.'), ask: t('And who watches the third one?', 'A kdo hlídá toho třetího?') },
    { say: t('Good question. I never got an answer. Dress warmly.', 'Dobrá otázka. Odpověď mi nikdo nedal. Teple se obleč.'), ask: t('Hang up', 'Zavěsit') }] },
  4: { name: t('The wrong door', 'Špatné dveře'), when: t('March', 'Březen'), sky: 'storm', call: [
    { say: t('Listen. I never told you why I left. I once had Ironhold on the other side of the desk. I ruled against them. The next day nobody came up the stairs.', 'Poslouchej. Nikdy jsem ti neřekl, proč jsem skončil. Jednou jsem měl na druhé straně stolu Ironhold. Rozhodl jsem proti nim. Druhý den po schodech nikdo nepřišel.'), ask: t('Are you sorry?', 'Lituješ toho?') },
    { say: t('Some days. I’m not telling you what to do. I’m telling you what it cost. Theo’s waiting for you at his place, he hasn’t got a door.', 'Jak který den. Neříkám ti, co máš dělat. Říkám ti, co to stálo. Theo na tebe čeká u sebe, nemá dveře.'), ask: t('Hang up', 'Zavěsit') }] },
};
/** Where a case is heard. */
export const PLACES = { office: t('your office', 'tvoje kancelář'), cafe: t('Iris’s café', 'Irisina kavárna'), kitchen: t('Theo’s kitchen', 'Theova kuchyň'), lot: t('the booth at the car park', 'budka na parkovišti'), closed: t('Iris’s café, after closing', 'Irisina kavárna po zavíračce'), bar: t('the bar on the corner', 'bar na rohu'), hall: t('the hall of Codex', 'síň Codexu'), flat: t('Theo’s flat', 'Theův byt') };
/** Where the camera goes for each kind of news: [place in the street, person]. */
export const SENDERS = { Iris: [913, 'iris'], Theo: [840, 'theo'], Milo: [662, 'milo'], Dario: [560, 'dario'], Rufus: [846, 'rufus'], Abel: [442, 'abel'], Magnus: [1440, 'magnus'], Ironhold: [1482, 'magnus'], Sureguard: [1270, null], Pennywatch: [368, null], Codex: [1372, null], Libra: [1570, null], Candor: [1634, null], 'The sawmill': [164, null], 'The garage': [608, null], 'The neighbour above': [840, null], 'A guest from the hotel': [752, null], 'The hotel': [752, null], 'The pawnbroker': [312, null], 'The market': [442, null], 'A woman from the market': [442, null], 'The barman': [1156, null], 'The window cleaner': [936, null], 'A former guard': [1400, null], 'No signature': [1094, null], 'The owner of the car park': [1840, null], 'Street News': [1215, null], 'The postman': [1000, null] };
/** Silas's notes: shown the first time a thing comes up, in the first case step by step. */
export const TIPS = {
  look: t('Look around first. Click everything that glints. What you find goes into the file.', 'Nejdřív se rozhlédni. Klikni na všechno, co se blýská. Co najdeš, přijde do spisu.'),
  file: t('These are the evidence. Click an underlined place in one paper, then the place in another one that contradicts it.', 'Tohle jsou důkazy. Klikni na podtržené místo v jednom papíru a pak na místo v jiném, které mu odporuje.'),
  picked: t('One is marked. Now find the place that says the opposite.', 'První je označené. Teď najdi místo, které říká opak.'),
  linked: t('That’s it. A contradiction opens a new question. You can look for more, or go and ask them.', 'Přesně tak. Rozpor otevře novou otázku. Můžeš hledat dál, nebo se jich jít zeptat.'),
  hearing: t('Each question burns a piece of the candle. When it goes out, they stop answering. Questions with a red edge come from your contradictions.', 'Každá otázka spálí kus svíčky. Až dohoří, přestanou odpovídat. Otázky s červeným okrajem jsou z tvých rozporů.'),
  verdict: t('Put the verdict together. The reason matters most: it holds better if it fits the verdict and you have evidence for it. There is no right answer hidden here.', 'Poskládej verdikt. Nejdůležitější je důvod: drží líp, když k verdiktu sedí a máš pro něj důkaz. Žádná správná odpověď tu schovaná není.'),
  after: t('This is what came of your verdict. Sometimes the truth comes out later, sometimes never.', 'Tohle z tvého verdiktu vzešlo. Pravda někdy vyjde najevo později, někdy vůbec.'),
  buy: t('Some evidence costs money, and it’s your money. You also have to pay the rent at the end of the day.', 'Některé důkazy stojí peníze, a to tvoje. Na konci dne musíš ještě zaplatit nájem.'),
  echo: t('They remember. This is what you wrote last time.', 'Pamatují si to. Tohle stojí v tvém dřívějším verdiktu.'),
};
/** Letters that can follow any case. {old} is the name of the earlier case. */
export const COMMON = {
  'appeal-sureguard': { from: 'Sureguard', text: t('We have taken your verdict to Codex, the third court. The reasoning does not carry it.', 'Váš verdikt jsme předložili Codexu, třetímu soudu. Odůvodnění ho neunese.') },
  'appeal-ironhold': { from: 'Ironhold', text: t('We have taken your verdict to Codex. For that reason our client should have got more.', 'Váš verdikt jsme předložili Codexu. S takovým důvodem měla naše strana dostat víc.') },
  'appeal-pennywatch': { from: 'Pennywatch', text: t('We have taken your verdict to Codex. We had to borrow the fee, so that you see we mean it.', 'Váš verdikt jsme předložili Codexu. Na poplatek jsme si půjčili, abyste viděli, že to myslíme vážně.') },
  'codex-upholds': { from: 'Codex', text: t('We would have reasoned it differently, but we reach the same result. The verdict stands.', 'Odůvodnili bychom to jinak, ale docházíme ke stejnému výsledku. Verdikt platí.') },
  turned: { from: t('Street News', 'Pouliční noviny'), text: t('In the case “{old}” the arbiter gave one reason, today another one. Nobody explained to anybody what had changed.', 'V případu {old} platil jeden důvod, dneska jiný. Co se změnilo, nikdo nikomu nevysvětlil.') },
  'turned-weak': { from: t('Street News', 'Pouliční noviny'), text: t('The arbiter explained why today’s verdict differs from the case “{old}”. Those who read it say they understand it less than before.', 'Rozhodce vysvětlil, proč se dnešní verdikt liší od případu {old}. Kdo to četl, rozumí tomu prý míň než předtím.') },
  'turned-explained': { from: t('Street News', 'Pouliční noviny'), text: t('Today’s verdict differs from the case “{old}”, and it says why. People argue about it, but at least they know what about.', 'Dnešní verdikt se liší od případu {old} a stojí v něm proč. Lidé se o to přou, ale aspoň vědí o co.') },
};
export const ENDINGS = {
  sought: { name: t('A queue on the stairs', 'Fronta na schodech'), text: t('They stand on the stairs from the morning and they are quiet, because they know they’ll all get their turn. Some come from the other side of the river. Nobody forces them to come and nobody forces them to obey you. You sometimes think about what happens on the day they stop.', 'Stojí na schodech od rána a jsou potichu, protože vědí, že se na každého dostane. Někteří jsou až zpoza řeky. Nikdo je nenutí chodit a nikdo je nenutí poslouchat. Občas tě napadne, co bude v den, kdy přestanou.') },
  house: { name: t('A bigger desk', 'Větší stůl'), text: t('The files come on Mondays, in boxes with a red tower. The rent is paid a year ahead. The clients are polite and they rarely lose. You no longer have to look at who sent them, it’s written on the box.', 'Spisy chodí v pondělí, v krabicích s červenou věží. Nájem je zaplacený na rok dopředu. Klienti jsou zdvořilí a málokdy prohrají. Už se nemusíš dívat, kdo je poslal, je to na krabici.') },
  broke: { name: t('Unpaid rent', 'Nezaplacený nájem'), text: t('Nobody can say they bought you. The landlord can’t either. He gave you until Friday. People stop you in the street and thank you, and then they go to Libra, because Libra has a heated waiting room.', 'Nikdo o tobě neřekne, že má tvůj verdikt koupený. Domácí taky ne. Dal ti čas do pátku. Lidé tě na ulici zastavují a děkují. A pak jdou k Libře, protože tam mají vytopenou čekárnu.') },
  empty: { name: t('Quiet on the stairs', 'Ticho na schodech'), text: t('The phone doesn’t ring. The people from the street settle things among themselves again. Sometimes it takes five minutes, sometimes you hear it through the window. The candle lasts the whole week now.', 'Telefon nezvoní. Lidé z ulice si to zase vyřizují mezi sebou. Někdy za pět minut, někdy to je slyšet oknem. Svíčka teď vydrží celý týden.') },
  divided: { name: t('Half the street says hello', 'Půl ulice zdraví'), text: t('Half the street says hello to you and the other half crosses over. It isn’t always the same half. The next case is on the desk, and it’s similar to one you’ve already had. They remember how that one ended. So do you.', 'Půl ulice tě zdraví a půl přechází na druhou stranu. Není to vždycky ta samá půlka. Na stole leží další případ a podobá se jednomu, který už tu byl. Pamatují si, jak dopadl. Ty taky.') },
  away: { name: t('Somebody else decided', 'Rozhodl někdo jiný'), text: t('You sent most of them away. It wasn’t your fault, whatever happened. That’s what you tell yourself when you pass the café, the workshop and the flat with the new door.', 'Většinu lidí tvoje kancelář poslala pryč. Ať se stalo cokoli, tvoje vina to nebyla. Říkáš si to, když jdeš kolem kavárny, kolem dílny a kolem bytu s novými dveřmi.') },
};
/** The other two parts of an ending. Every one of them can meet every arbiter's own. */
export const STREETS = {
  tables: { name: t('Tables outside', 'Stoly na chodníku'), text: t('Iris has put four tables on the pavement. When people fall out now, they do it sitting down. It doesn’t always end well, but it’s been a while since anybody got up to call an agency.', 'Iris dala na chodník čtyři stoly. Když se teď lidé hádají, tak vsedě. Vždycky to dobře nedopadne, ale pro agenturu už dlouho nikdo nevstal.') },
  law: { name: t('Known by heart', 'Umí to nazpaměť'), text: t('People quote your sentence before you can say it. Children use it when they argue over a ball. Some call it justice, others say that everybody has simply got used to it.', 'Lidé tvoji větu řeknou dřív než ty. Děti ji používají, když se přou o míč. Někdo tomu říká spravedlnost, jiný že si na to jen všichni zvykli.') },
  names: { name: t('The second page', 'Druhá strana seznamu'), text: t('The list has a second page. Nobody hits anybody. People only read it in the morning, before they decide who to say hello to.', 'Seznam má druhou stranu. Nikdo nikoho nebije. Lidé si ho jen ráno přečtou, než se rozhodnou, koho pozdraví.') },
  gone: { name: t('Dark windows', 'Tma v oknech'), text: t('Some of the windows stayed dark. New people move in and ask why it is so cheap here. Those who know change the subject.', 'Některá okna zůstala tmavá. Stěhují se sem noví lidé a ptají se, proč je tu tak levno. Kdo to ví, změní téma.') },
  quarrel: { name: t('Everybody has their own', 'Každý má svůj'), text: t('Two cars have bumped into each other at the car park again. Both drivers brought a verdict of yours. Each of them brought a different one.', 'Na parkovišti se zase ťukla dvě auta. Oba řidiči mají s sebou tvůj verdikt. Každý jiný.') },
};
export const POWERS = {
  tax: { name: t('Two hundred a month', 'Dvě stě měsíčně'), text: t('Ironhold collects 200 marks a month for nothing happening. People have started calling it a tax.', 'Ironhold vybírá 200 marek měsíčně za to, že se nic nestane. Lidé tomu začali říkat daň.') },
  boycott: { name: t('A bigger umbrella', 'Větší deštník'), text: t('Ironhold is smaller than it was. Sureguard is bigger. On the street they wonder how long it will take before it’s the same.', 'Ironhold je menší, než býval. Sureguard větší. Na ulici se uvažuje, za jak dlouho to vyjde nastejno.') },
  bell: { name: t('They ring first', 'Napřed zazvoní'), text: t('Ironhold rings the bell now. It always has a verdict with it. Most of them are from Libra.', 'Ironhold teď zvoní. Vždycky má s sebou verdikt. Většinou od Libry.') },
  libra: { name: t('A heated waiting room', 'Vytopená čekárna'), text: t('Libra took the floor above as well. It decides the same day and the waiting room is warm. Ironhold owns 51 per cent of it now.', 'Libra si pronajala i druhé patro. Rozhoduje do večera a v čekárně je teplo. Ironholdu z ní teď patří 51 procent.') },
  paid: { name: t('An envelope', 'Obálka'), text: t('Ironhold paid like anybody else. This time.', 'Ironhold zaplatil jako kdokoli jiný. Tentokrát.') },
  same: { name: t('Across the road', 'Naproti sobě'), text: t('Ironhold and Sureguard put their prices up on the same day. Each of them says the other one started it.', 'Ironhold a Sureguard zdražily ve stejný den. Každý tvrdí, že začal ten druhý.') },
};
/** What became of the others. The first line whose flag fits is used from each group. */
export const FATES = [
  [['irisThanks', t('Iris still puts a pot of coffee on your desk. She says it isn’t a bribe, because you’d drink it anyway.', 'Iris ti pořád nosí na stůl konvici kávy. Prý to není úplatek, vypije se tak jako tak.')], ['irisShut', t('Iris sold the car. She delivers on foot and says it’s quicker.', 'Iris prodala auto. Rozváží pěšky a tvrdí, že je to rychlejší.')], ['courtCandor', t('Iris had the window put in at her own cost. There’s no sign on it, you can still see where it was.', 'Iris si výlohu zasklila za svoje. Nápis na ní chybí, ale je vidět, kde byl.')]],
  [['coatMilo', t('Milo wears the coat with the red button only when he’s sure he won’t meet Dario.', 'Milo nosí kabát s červeným knoflíkem, jen když ví, že nepotká Daria.')], ['coatDario', t('Milo has a new coat, a green one. Nobody else on the street has a green one.', 'Milo má nový kabát, zelený. Zelený tu nikdo jiný nemá.')], ['coatCafe', t('The grey coat went to a hall stand in Milo’s flat after all. He says he’s only looking after it.', 'Šedý kabát nakonec visí u Mila v předsíni. Prý ho jen hlídá.')]],
  [['rufusBroke', t('There’s a hairdresser’s in the workshop. Rufus goes there to have his beard cut and looks at the ceiling he once repaired.', 'V dílně je kadeřnictví. Rufus si tam chodí nechat zastřihnout vousy a dívá se na strop, který kdysi opravoval.')], ['hammer', t('Rufus has bars on his windows. He made them himself, from oak.', 'Rufus má na oknech mříže. Vyrobil si je sám, z dubu.')]],
  [['abelPaid', t('Abel still has no agency. He says he has you. You’re not sure that’s good news.', 'Abel pořád nemá agenturu. Říká, že má tebe. Jestli je to dobrá zpráva, jisté není.')], ['abelAlone', t('Abel left in the spring. Nobody knows where. It’s only that somebody noticed the crates.', 'Abel na jaře odešel. Nikdo neví kam. Všimli si toho jen podle beden.')]],
  [['darioListed', t('Dario’s name is still on the list. Nobody remembers any more who put it there.', 'Dariovo jméno je na seznamu pořád. Nikdo už si nepamatuje, kdo ho tam dal.')], ['darioCame', t('Dario drinks his tea in the café again. There is no television above him. They talk more.', 'Dario zase chodí do kavárny na čaj. Televize nad ním není. Víc se tam mluví.')], ['raid', t('Pennywatch and Ironhold don’t greet each other at the depot since the night with the torches.', 'Od té noci s baterkami se Pennywatch a Ironhold v depu nezdraví.')]],
  [['theoOut', t('Theo’s flat has a new tenant. He has three locks and has never asked why.', 'V Theově bytě bydlí někdo nový. Má tři zámky a nikdy se nezeptal proč.')], ['rufusBroke', t('Theo has a new door. From a catalogue.', 'Theo má nové dveře. Z katalogu.')], ['!theoOut', t('Theo has a new door. Rufus made it.', 'Theo má nové dveře. Dělal je Rufus.')]],
];

/** What a new morning finds in the office: the first line whose thing stands there. Ids come from office() in rules.js. */
export const MORNING = {
  threat: t('Something came in through the window at night. The paper around it is blank.', 'Oknem v noci něco přiletělo. Papír kolem toho je prázdný.'),
  box: t('A red box stands by the lamp. Nobody asked for a signature.', 'U lampy stojí červená krabice. Podpis za ni nikdo nechtěl.'),
  poor: t('There is room on the shelves again. The bookseller came yesterday.', 'V policích je zase místo. Včera tu byl antikvář.'),
  apples: t('Somebody left a crate of apples on the stairs. It must have been heavy.', 'Na schodech někdo nechal bednu jablek. Musela být těžká.'),
  plate: t('The new name plate smells of oak.', 'Nová jmenovka voní dubem.'),
  coffee: t('There is a pot of coffee on the desk. It’s still hot.', 'Na stole stojí konvice kávy. Ještě je horká.'),
  thread: t('A spool of thread came in the post. The yellow kind.', 'Poštou přišla cívka nití. Těch žlutých.'),
  none: t('One more cutting hangs on the wall.', 'Na zdi visí o výstřižek víc.'),
};
/** Pans across the desk; app.js picks the words from MORNING. */
const OFFICE = { room: 'office', morning: true, from: 140, to: 262, secs: 9 };

/** Cutscenes: each shot is one camera move through the street ({ from, to, secs, cast }) or a look into a room. text runs below the picture, nobody speaks it.
 *  A number is the day it opens, a word is the ending it belongs to. */
export const FILMS = {
  1: [
    { from: 60, to: 420, secs: 11, text: t('October. It has been raining since Sunday.', 'Říjen. Prší od neděle.') },
    { from: 1040, to: 950, secs: 9, cast: 'silas', text: t('The old arbiter walked down the stairs with one suitcase. He left the key in the lock.', 'Starý rozhodce sešel po schodech s jedním kufrem. Klíč nechal v zámku.') },
    { room: 'office', dim: true, secs: 6, text: t('The chair is still warm. The rent is paid until tomorrow.', 'Židle je ještě teplá. Nájem je zaplacený do zítřka.') },
    { room: 'office', ringing: true, secs: 5, text: t('Then the phone rings.', 'A pak zazvoní telefon.') }],
  2: [
    OFFICE,
    { from: 30, to: 190, secs: 9, text: t('November. The fog comes up from the river and stays for breakfast.', 'Listopad. Od řeky přichází mlha a zůstává na snídani.') },
    { from: 760, to: 850, secs: 8, text: t('Somebody on Third Street has a new kitchen. The doors don’t close.', 'Někdo na Třetí ulici má novou kuchyň. Dvířka se nezavírají.') },
    { room: 'closed', dim: true, secs: 7, text: t('And in the café it has gone very quiet.', 'A v kavárně je najednou ticho.') }],
  3: [
    OFFICE,
    { from: 380, to: 490, secs: 8, text: t('January. Other people’s crates are heavier in the snow.', 'Leden. Cizí bedny jsou ve sněhu těžší.') },
    { room: 'bar', dim: true, secs: 7, text: t('In the bar one sentence was enough.', 'V baru stačila jedna věta.') }],
  4: [
    OFFICE,
    { from: 1500, to: 1290, secs: 8, cast: 'vans', text: t('March, three in the morning. Two vans leave Ironhold.', 'Březen, tři ráno. Od Ironholdu vyjíždějí dvě dodávky.') },
    { from: 930, to: 850, secs: 8, cast: 'torches', dark: true, text: t('They have an address on a piece of paper.', 'Na kousku papíru mají adresu.') }],
  // an ending is put together from three shots: the agencies, the street, the arbiter
  tax: { from: 1400, to: 1500, secs: 8, cast: 'tax' }, boycott: { from: 1470, to: 1290, secs: 9, cast: 'boycott' }, bell: { from: 1060, to: 1000, secs: 8, cast: 'bell' }, libra: { from: 1660, to: 1580, secs: 8, cast: 'libra' }, paid: { from: 1420, to: 1360, secs: 8, cast: 'paid' }, same: { from: 1290, to: 1400, secs: 9, cast: 'same' },
  tables: { from: 1030, to: 960, secs: 8, cast: 'tables', light: true }, law: { from: 300, to: 380, secs: 8, cast: 'law', light: true }, names: { from: 480, to: 560, secs: 8, cast: 'names', light: true }, gone: { from: 760, to: 840, secs: 8, cast: 'gone' }, quarrel: { from: 1880, to: 1820, secs: 8, cast: 'quarrel', light: true },
  sought: [{ from: 760, to: 960, secs: 9, cast: 'queue', text: t('The queue starts at the bottom step.', 'Fronta začíná na spodním schodu.') }],
  house: [{ from: 1080, to: 980, secs: 9, cast: 'boxes', text: t('It is Monday. The boxes are here.', 'Je pondělí. Přijely krabice.') }],
  broke: [{ from: 880, to: 975, secs: 9, cast: 'suitcase', text: t('Friday.', 'Pátek.') }],
  empty: [{ from: 1060, to: 980, secs: 9, cast: 'nobody', text: t('The light upstairs is on.', 'Nahoře se svítí.') }],
  divided: [{ from: 900, to: 985, secs: 9, cast: 'halves', text: t('They let you pass.', 'Nechají tě projít prostředkem.') }],
  away: [{ from: 880, to: 975, secs: 11, cast: 'locked', text: t('Somebody tries the door.', 'Někdo bere za kliku.') }],
};
/** The words of the first two shots of an ending. */
export const LATER = {
  tax: t('A year later. On the first of the month they go from door to door.', 'O rok později. Prvního se chodí od dveří ke dveřím.'), boycott: t('A year later. The sign over Ironhold doesn’t shine.', 'O rok později. Cedule nad Ironholdem nesvítí.'), bell: t('A year later. Somebody rings and waits.', 'O rok později. Někdo zazvoní a čeká.'),
  libra: t('A year later. At Libra it is warm.', 'O rok později. U Libry je teplo.'), paid: t('A year later. Two men bring an envelope and ask for a receipt.', 'O rok později. Dva muži nesou obálku a chtějí potvrzení.'), same: t('A year later. They stand opposite each other with their lights off.', 'O rok později. Stojí naproti sobě a mají zhasnuto.'),
  tables: t('Third Street has moved its chairs outside.', 'Třetí ulice si vynesla židle ven.'), law: t('Children play at being the arbiter.', 'Děti si hrají na rozhodce.'), names: t('There is always somebody reading by the depot.', 'U depa si pořád někdo čte.'), gone: t('Some lights nobody turns on.', 'Některá světla už nikdo nerozsvítí.'), quarrel: t('At the car park they are at it again.', 'Na parkovišti už zase.'),
};
/** What the city adds to its billboards, as numbers of pictures in img/boards.png: by flag, by day. Nobody ever points at them. */
export const ADS = [['rufusBroke', 8], ['hammer', 9], ['darioListed', 12], ['ruleSigned', 11], ['racket', 2], ['theoOut', 8]];
export const MARQUEE = { 1: 'RAIN AGAIN', 2: 'THE EMPTY CHAIR', 3: 'COLD HANDS', 4: 'THE WRONG FLOOR' };
