// What holds the cases together: the days, the phone, Silas's advice, the films, the endings. Data only.
import { THIRD } from './name.js';
const t = (en, cs) => ({ en, cs });
const line = (sayEn, sayCs, askEn, askCs) => ({ say: t(sayEn, sayCs), ask: t(askEn, askCs) }), off = ['Hang up', 'Zavěsit'];
export const CALLER = { name: 'Silas', role: t('had this office before you', 'měl tuhle kancelář před tebou') };

/** Fifteen days in a row, one case each. sky: rain, fog, clear, storm. Each day opens with a phone call: Silas speaks, the player answers with `ask`. He helps at first and later he begins to dodge: he knows about the third one.
 *  On the last but one day he doesn't pick up (dead), on the last one nobody rings. */
export const DAYS = {
  1: { name: t('The first night', 'První noc'), when: t('Sunday 19 October', 'Neděle 19. října'), sky: 'rain', call: [
    line('You picked up. Good. It’s Silas. That office was mine until yesterday. From tonight the desk is yours, and so are the people who climb up to it.', 'Zvedáš to, výborně. Tady Silas. Ta kancelář byla do včerejška moje. Od dneška je ten stůl tvůj a lidi, co k němu lezou po schodech, taky.', 'Why do they come to me?', 'Proč chodí za mnou?'),
    line('Because there’s nowhere else to go. There are no police here, no courts, no state. When two people fall out, they either fight or find a third one to judge it. An arbiter. That’s you.', 'Protože jinam není kam. Není tu policie, soudy ani stát. Když se dva pohádají, buď se poperou, nebo si najdou třetího, kdo to rozsoudí. Rozhodce. To jsi ty.', 'And how do I do that?', 'A jak se to dělá?'),
    line('Three steps. Look at the evidence and find two things that don’t fit together. Ask them about it. Then write a verdict and one reason for it. People will remember the reason.', 'Tři kroky. Projdi důkazy a najdi dvě věci, které k sobě nesedí. Zeptej se jich na to. Pak napiš verdikt a k němu jeden důvod. Ten si lidi zapamatují.', 'What if they don’t obey?', 'Co když neposlechnou?'),
    line('Then nothing. You’ve got nobody to send. They obey you as long as they trust you, and they pay you, both sides. Try judging fairly with that.', 'Tak nic. Nemáš koho na ně poslat. Poslechnou tě, dokud ti věří. A platí tě oni, obě strany. S tím zkus soudit spravedlivě.', 'Where do I start?', 'Kde začnu?'),
    line('Downstairs in the café. Two people are pulling at one coat. It’s a small thing, you’ll learn on it. I’ll leave you notes. Good luck, I’m going to sleep.', 'Dole v kavárně. Dva se tam tahají o jeden kabát. Je to maličkost, na té se to naučíš. Nechám ti u toho lístky. Hodně štěstí, já jdu spát.', 'Hang up and go down', 'Zavěsit a jít dolů')] },
  2: { name: t('Two cars and one line', 'Dvě auta a jedna čára'), when: t('Monday 20 October', 'Pondělí 20. října'), sky: 'fog', call: [
    line('Silas again. I hear you’re still open. So they’ve started talking about your reason. Be ready for it: somebody will quote it back at you.', 'Zase Silas. Slyším, že máš pořád otevřeno. Takže už se mluví o tvém důvodu. Počítej s tím, že ti ho někdo připomene.', 'And if I decide differently this time?', 'A když teď rozhodnu jinak?'),
    line('You can. But say why. People forgive a change. They don’t forgive a coin toss. Today you’ve got a car park.', 'To můžeš. Ale řekni proč. Změnu ti lidi odpustí. Házení mincí ne. Dneska máš parkoviště.', ...off)] },
  3: { name: t('Things that warp', 'Co se kroutí'), when: t('Tuesday 21 October', 'Úterý 21. října'), sky: 'rain', call: [
    line('How many stairs do you count up to your door?', 'Kolik napočítáš schodů, než dojdeš ke dveřím?', 'Thirteen.', 'Třináct.'),
    line('Going up, yes. Going down I always counted fourteen. The landlord says it’s my knee. Anyway. A kitchen today. You’ll want an expert. Before you pay him, find out who usually does.', 'Nahoru ano. Dolů mi vždycky vyšlo čtrnáct. Domácí říká, že je to tím kolenem. No nic. Dneska kuchyň. Budeš chtít znalce. Než mu zaplatíš, zjisti, kdo ho platí jindy.', ...off)] },
  4: { name: t('The empty chair', 'Prázdná židle'), when: t('Wednesday 22 October', 'Středa 22. října'), sky: 'fog', call: [
    line('Today one of the chairs will stay empty. Somebody is missing, and those who are missing are easy to blame.', 'Dneska zůstane jedna židle prázdná. Někdo chybí. A na toho, kdo chybí, se všechno svede.', 'Did it ever happen to you?', 'Stalo se ti to taky?'),
    line('That somebody was missing? You notice that only when you count the people. I never did.', 'Že někdo chyběl? Toho si všimneš, jen když lidi počítáš. Já je nepočítal.', ...off)] },
  5: { name: t('Paid in advance', 'Zaplaceno předem'), when: t('Thursday 23 October', 'Čtvrtek 23. října'), sky: 'rain', call: [
    line('Have you found the safe yet? It’s behind the third shelf. Other people’s money goes in there.', 'Už máš ten trezor? Je za třetí policí. Dávají se do něj cizí peníze.', 'What for?', 'Na co?'),
    line('When two people don’t trust each other, they both give it to you and you hold it until it’s done. It’s the only time a verdict is obeyed at once.', 'Když si dva nevěří, dají je oba tobě a ty je držíš, dokud není hotovo. Jedině tehdy se verdikt plní hned.', 'The phone rang at night. There was only rain in it.', 'V noci zvonil telefon. Bylo v něm slyšet jen déšť.'),
    line('It does that. It’s the line. I stopped picking it up.', 'To dělá. To je linkou. Já to přestal zvedat.', ...off)] },
  6: { name: t('Fifty tables', 'Padesát stolů'), when: t('Friday 24 October', 'Pátek 24. října'), sky: 'clear', call: [
    line('A hotel and a carpenter. One has a contract, the other has a reason. Don’t mix them up.', 'Hotel a truhlář. Jeden má smlouvu, druhý má důvod. Nepleť si to.', 'Who sharpens the pencils here?', 'Kdo tu ořezává tužky?'),
    line('What pencils? They were always sharp. I thought it was part of the rent.', 'Jaké tužky? Ty byly ostré vždycky. Myslel jsem, že je to v nájmu.', ...off)] },
  7: { name: t('Nobody behind him', 'Nikdo za ním nestojí'), when: t('Saturday 25 October', 'Sobota 25. října'), sky: 'clear', call: [
    line('Today it’s somebody who has nobody behind him. No agency, no contract, nobody to ring you up for him.', 'Dneska přijde někdo, za kým nestojí nikdo. Žádná agentura, žádná smlouva, nikdo, kdo by ti kvůli němu zavolal.', 'And does he have a right to a verdict?', 'A má nárok na verdikt?'),
    line('He’s got another side. That’s enough. Without the other side it can’t be done.', 'Má druhou stranu. To stačí. Bez druhé strany to nejde.', 'And if somebody comes alone?', 'A když někdo přijde sám?'),
    line('Nobody comes alone. Hang up, it costs money.', 'Sám nechodí nikdo. Zavěs, stojí to peníze.', ...off)] },
  8: { name: t('Two courts', 'Dva soudy'), when: t('Sunday 26 October', 'Neděle 26. října'), sky: 'rain', call: [
    line('Did you put your clocks back? There was one hour too many tonight. I slept through it, thank God.', 'Hodiny máš posunuté? V noci na dnešek byla jedna hodina navíc. Já ji naštěstí zaspal.', 'I didn’t.', 'Já ne.'),
    line('Then you know more than I do. Today two courts are quarrelling. Private ones, like you, only with marble. When they disagree, a third one decides and that’s the end of it.', 'Tak víš víc než já. Dneska se hádají dva soudy. Soukromé, jako ty, jen s mramorem. Když se neshodnou, rozhodne třetí a tím to končí.', 'And who watches the third one?', 'A kdo hlídá toho třetího?'),
    line('Good question. I never got an answer.', 'Dobrá otázka. Odpověď mi nikdo nedal.', ...off)] },
  9: { name: t('Where nobody goes', 'Kam nikdo nechodí'), when: t('Monday 27 October', 'Pondělí 27. října'), sky: 'clear', call: [
    line('Have you got proper shoes? Today you’re going to the river, to a man who hasn’t invited you.', 'Máš pořádné boty? Dneska jdeš k řece za člověkem, který tě nezval.', 'It’s dark on the way. Half the lamps are out.', 'Je tam tma. Půlka lamp nesvítí.'),
    line('Are they? Somebody looks after those. Doesn’t he?', 'Nesvítí? O ty se přece někdo stará. Ne?', 'Who?', 'Kdo?'),
    line('How should I know. Take a torch.', 'Jak to mám vědět. Vezmi si baterku.', ...off)] },
  10: { name: t('No handle', 'Bez kliky'), when: t('Tuesday 28 October', 'Úterý 28. října'), sky: 'fog', call: [
    line('The depot today. There’s a room where the door opens only from the outside. Whatever you do there, look at the handle before you write.', 'Dneska depo. Je tam místnost, kde se dveře otvírají jen zvenku. Ať rozhodneš jakkoli, než začneš psát, podívej se na tu kliku.', 'Silas, did somebody use to sit on the stairs in the morning?', 'Silasi, sedával u tebe ráno někdo na schodech?'),
    line('On the stairs? People sit everywhere. I’ve got something on the stove.', 'Na schodech? Lidi sedí všude. Mám něco na plotně.', ...off)] },
  11: { name: t('A light case', 'Lehký případ'), when: t('Wednesday 29 October', 'Středa 29. října'), sky: 'storm', call: [
    line('There’s a tree waiting for you. That’s an easy one. At last something that can’t talk.', 'Čeká na tebe strom. To bude lehké. Konečně něco, co nemluví.', 'You’re avoiding me, Silas.', 'Vyhýbáš se mi, Silasi.'),
    line('I left a file for you, right at the bottom. No. Leave it there. It’s not even a case, there’s only one side to it.', 'Nechal jsem ti tam jeden spis, úplně dospod. Ne. Nech ho tam. Není to ani případ, má jen jednu stranu.', ...off)] },
  12: { name: t('The wrong door', 'Špatné dveře'), when: t('Thursday 30 October', 'Čtvrtek 30. října'), sky: 'rain', call: [
    line('Listen. I once had Ironhold on the other side of the desk. I ruled against them. The next day nobody came up the stairs.', 'Poslouchej. Jednou jsem měl na druhé straně stolu Ironhold. Rozhodl jsem proti nim. Druhý den po schodech nikdo nepřišel.', 'Nobody at all?', 'Vůbec nikdo?'),
    line('Nobody who counted. That’s what I told myself. Theo’s waiting for you at his place, he hasn’t got a door.', 'Nikdo, kdo se počítal. Aspoň jsem si to říkal. Theo na tebe čeká u sebe, nemá dveře.', ...off)] },
  13: { name: t('What was decided', 'Co už bylo rozhodnuté'), when: t('Friday 31 October', 'Pátek 31. října'), sky: 'fog', call: [
    line('Candor today. They want to know whether what was once decided can be opened again.', 'Dneska Candor. Chtějí vědět, jestli se dá otevřít, co už bylo rozhodnuté.', 'Can it?', 'A dá?'),
    line('I hope so. No. I don’t know. If you turn somebody away and he comes every day after that, is that still one decision?', 'Doufám, že jo. Ne. Já nevím. Když někoho pošleš pryč a on pak chodí každý den, je to pořád jedno rozhodnutí?', 'Who did you turn away?', 'Koho jsi poslal pryč?'),
    line('Good night.', 'Dobrou noc.', 'It’s morning.', 'Je ráno.')] },
  14: { name: t('The last lamp', 'Poslední lampa'), when: t('Saturday 1 November', 'Sobota 1. listopadu'), sky: 'clear', dead: true, call: [
    line('It rings. Nobody picks it up. In the pauses you can hear that it’s raining where he is.', 'Vyzvání to. Nikdo to nebere. V pauzách je slyšet, že tam, kde je, prší.', 'Let it ring', 'Nechat vyzvánět'),
    line('Somebody has picked it up. He’s breathing. Then he puts it down again, very slowly.', 'Někdo to zvedl. Je slyšet dech. Pak to zase položí, úplně pomalu.', ...off)] },
  15: { name: t('The third', 'Třetí'), when: t('Sunday 2 November', 'Neděle 2. listopadu'), sky: 'clear', call: [] },
};
/** He stands under a lamp, a little closer to your door every day. Since the night when the clocks went back he hasn't been there. */
export const WATCH = { 1: 1196, 2: 1160, 3: 1120, 4: 1086, 5: 1062, 6: 1040, 7: 1022 };
/** Where a case is heard. */
export const PLACES = { office: t('your office', 'tvoje kancelář'), cafe: t('Iris’s café', 'Irisina kavárna'), kitchen: t('Theo’s kitchen', 'Theova kuchyň'), lot: t('the booth at the car park', 'budka na parkovišti'), closed: t('Iris’s café, after closing', 'Irisina kavárna po zavíračce'), bar: t('the bar on the corner', 'bar na rohu'), hall: t('the hall of Codex', 'síň Codexu'), flat: t('Theo’s flat', 'Theův byt'), studio: t('Milo’s room', 'Milův pokoj'), ballroom: t('the ballroom of the hotel', 'taneční sál v hotelu'), cabin: t('Otis’s cabin by the river', 'Otisova chata u řeky'), cell: t('the house of restitution at the depot', 'dům nápravy v depu'), yard: t('the yard behind the café', 'dvůr za kavárnou'), vault: t('Candor’s record room', 'spisovna Candoru'), third: t('flat 3', 'byt 3') };
/** Where the camera goes for each kind of news: [place in the street, person]. */
export const SENDERS = { Iris: [913, 'iris'], Theo: [840, 'theo'], Milo: [662, 'milo'], Dario: [560, 'dario'], Rufus: [846, 'rufus'], Abel: [442, 'abel'], Magnus: [1440, 'magnus'], Nora: [752, 'nora'], Vera: [1634, 'vera'], Otis: [120, 'otis'], Ironhold: [1482, 'magnus'], Sureguard: [1270, null], Pennywatch: [368, null], Codex: [1372, null], Libra: [1570, null], Candor: [1634, null], 'The sawmill': [164, null], 'The garage': [608, null], 'The neighbour above': [840, null], 'A guest from the hotel': [752, null], 'The hotel': [752, null], 'The pawnbroker': [312, null], 'The market': [442, null], 'A woman from the market': [442, null], 'The barman': [1156, null], 'The window cleaner': [936, null], 'A former guard': [1400, null], 'No signature': [1094, null], 'The owner of the car park': [1840, null], 'Street News': [1215, null], 'The postman': [1000, null], Ada: [941, null], Silas: [1000, null], 'The landlord': [941, null] };
/** Silas's notes: shown the first time a thing comes up, in the first case step by step. */
export const TIPS = {
  look: t('Look around first. Click everything that glints. What you find goes into the file.', 'Nejdřív se rozhlédni. Klikni na všechno, co se blýská. Co najdeš, přijde do spisu.'),
  file: t('These are the evidence. Click an underlined place in one paper, then the place in another one that contradicts it.', 'Tohle jsou důkazy. Klikni na podtržené místo v jednom papíru a pak na místo v jiném, které mu odporuje.'),
  picked: t('One is marked. Now find the place that says the opposite.', 'První je označené. Teď najdi místo, které říká opak.'),
  linked: t('That’s it. A contradiction opens a new question. You can look for more, or go and ask them.', 'Přesně tak. Rozpor otevře novou otázku. Můžeš hledat dál, nebo se jich jít zeptat.'),
  hearing: t('Each question burns a piece of the candle. When it goes out, they stop answering. Questions with a red edge come from your contradictions.', 'Každá otázka spálí kus svíčky. Až dohoří, přestanou odpovídat. Otázky s červeným okrajem jsou z tvých rozporů.'),
  verdict: t('Put the verdict together. The reason matters most: it holds better if it fits the verdict and you have evidence for it. There is no right answer hidden here.', 'Poskládej verdikt. Nejdůležitější je důvod: drží líp, když k verdiktu sedí a máš pro něj důkaz. Žádná správná odpověď tu schovaná není.'),
  after: t('This is what came of your verdict. Sometimes the truth comes out later, sometimes never.', 'Tohle z tvého verdiktu vzešlo. Pravda někdy vyjde najevo později, někdy vůbec.'),
  buy: t('Some evidence costs money, and it’s your money. The rent goes every evening as well. How much you have is written at the top.', 'Některé důkazy stojí peníze, a to tvoje. Každý večer navíc platíš nájem. Kolik máš, vidíš nahoře.'),
  third: t('This time nothing contradicts anything. Click two sentences that are about the same thing. They may stand in different papers.', 'Tentokrát si nic neodporuje. Klikni na dvě věty, které patří k sobě. Každá stojí v jiném papíru.'),
  joined: t('Those two belong together. Look for more, or go and ask them.', 'Ty dvě patří k sobě. Hledej další, nebo se jich jít zeptat.'),
  echo: t('They remember. This is what you wrote last time.', 'Pamatují si to. Tohle stojí v tvém dřívějším verdiktu.'),
};
/** Letters that can follow any case. {old} is the name of the earlier case. */
export const COMMON = {
  'appeal-sureguard': { from: 'Sureguard', text: t('We have taken your verdict to Codex, the third court. The reasoning does not carry it.', 'Váš verdikt jsme předložili Codexu, třetímu soudu. Odůvodnění ho neunese.') },
  'appeal-ironhold': { from: 'Ironhold', text: t('We have taken your verdict to Codex. For that reason our client should have got more.', 'Váš verdikt jsme předložili Codexu. S takovým důvodem měla naše strana dostat víc.') },
  'appeal-pennywatch': { from: 'Pennywatch', text: t('We have taken your verdict to Codex. We had to borrow the fee, so that you see we mean it.', 'Váš verdikt jsme předložili Codexu. Na poplatek jsme si půjčili, abyste viděli, že to myslíme vážně.') },
  'codex-upholds': { from: 'Codex', text: t('We would have reasoned it differently, but we reach the same result. The verdict stands.', 'Odůvodnili bychom to jinak, ale docházíme ke stejnému výsledku. Verdikt platí.') },
  turned: { from: t('Street News', 'Pouliční noviny'), text: t('In the case “{old}” the arbiter gave one reason, today another one. Nobody explained to anybody what had changed.', 'V případu {old} platil jeden důvod, dneska jiný. Co se změnilo, nikdo nikomu nevysvětlil.') },
  'turned-weak': { from: t('Street News', 'Pouliční noviny'), text: t('The arbiter explained why today’s verdict differs from the case “{old}”. Those who read it say they understand it less than before.', 'U dnešního verdiktu stojí, proč se liší od případu {old}. Kdo to četl, rozumí tomu prý míň než předtím.') },
  'turned-explained': { from: t('Street News', 'Pouliční noviny'), text: t('Today’s verdict differs from the case “{old}”, and it says why. People argue about it, but at least they know what about.', 'Dnešní verdikt se liší od případu {old} a stojí v něm proč. Lidé se o to přou, ale aspoň vědí o co.') },
};
export const ENDINGS = {
  sought: { name: t('A queue on the stairs', 'Fronta na schodech'), text: t('They stand on the stairs from the morning and they are quiet, because they know they’ll all get their turn. Some come from the other side of the river. Nobody forces them to come and nobody forces them to obey you. You sometimes think about what happens on the day they stop.', 'Stojí na schodech od rána a jsou potichu, protože vědí, že se na každého dostane. Někteří jsou až zpoza řeky. Nikdo je nenutí chodit a nikdo je nenutí poslouchat. Občas tě napadne, co bude v den, kdy přestanou.') },
  house: { name: t('A bigger desk', 'Větší stůl'), text: t('The files come on Mondays, in boxes with a red tower. The rent is paid a year ahead. The clients are polite and they rarely lose. You no longer have to look at who sent them, it’s written on the box.', 'Spisy chodí v pondělí, v krabicích s červenou věží. Nájem je zaplacený na rok dopředu. Klienti jsou zdvořilí a málokdy prohrají. Už se nemusíš dívat, kdo je poslal, je to na krabici.') },
  broke: { name: t('Unpaid rent', 'Nezaplacený nájem'), text: t('Nobody can say they bought you. The landlord can’t either. He gave you until Friday. People stop you in the street and thank you, and then they go to Libra, because Libra has a heated waiting room.', 'Nikdo o tobě neřekne, že má tvůj verdikt koupený. Domácí taky ne. Dal ti čas do pátku. Lidé tě na ulici zastavují a děkují. A pak jdou k Libře, protože tam mají vytopenou čekárnu.') },
  empty: { name: t('Quiet on the stairs', 'Ticho na schodech'), text: t('The phone doesn’t ring. The people from the street settle things among themselves again. Sometimes it takes five minutes, sometimes you hear it through the window. One candle lasts the whole week now.', 'Telefon nezvoní. Lidé z ulice si to zase vyřizují mezi sebou. Někdy za pět minut, někdy to je slyšet oknem. Svíčka teď vydrží celý týden.') },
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
  [['treeCut', t('Iris buys cherries at the market now. She says they’re the same. Nobody has asked her a second time.', 'Iris teď kupuje třešně na trhu. Říká, že jsou stejné. Podruhé už se jí nikdo nezeptal.')], ['irisWeb', t('Iris sends cakes by post. Somebody orders one every week and pays, although it always arrives as crumbs.', 'Iris posílá dorty poštou. Někdo si každý týden jeden objedná a zaplatí, i když pokaždé dorazí jako drobky.')], ['irisThanks', t('Iris still puts a pot of coffee on your desk. She says it isn’t a bribe, because you’d drink it anyway.', 'Iris ti pořád nosí na stůl konvici kávy. Prý to není úplatek, vypije se tak jako tak.')], ['irisShut', t('Iris sold the car. She delivers on foot and says it’s quicker.', 'Iris prodala auto. Rozváží pěšky a tvrdí, že je to rychlejší.')], ['courtCandor', t('Iris had the window put in at her own cost. There’s no sign on it, you can still see where it was.', 'Iris si výlohu zasklila za svoje. Nápis na ní chybí, ale je vidět, kde byl.')]],
  [['miloOut', t('Milo works at the car park. On the monitor in the booth he sometimes draws something and then wipes it off.', 'Milo dělá na parkovišti. Na monitoru v budce si občas něco nakreslí a zase to smaže.')], ['miloName', t('Milo has a sign on his door: PAGES. His jaw clicks when he laughs, and he laughs quite often.', 'Milo má na dveřích ceduli STRÁNKY. Když se směje, cvakne mu v čelisti, a směje se docela často.')], ['coatMilo', t('Milo wears the coat with the red thread only when he’s sure he won’t meet Dario.', 'Milo nosí kabát s červenou nití, jen když ví, že nepotká Daria.')], ['coatDario', t('Milo has a new coat, a green one. Nobody else on the street has a green one.', 'Milo má nový kabát, zelený. Zelený tu nikdo jiný nemá.')], ['coatCafe', t('The grey coat went to a hall stand in Milo’s flat after all. He says he’s only looking after it.', 'Šedý kabát nakonec visí u Mila v předsíni. Prý ho jen hlídá.')]],
  [['rufusBroke', t('There’s a hairdresser’s in the workshop. Rufus goes there to have his beard cut and looks at the ceiling he once repaired.', 'V dílně je kadeřnictví. Rufus si tam chodí nechat zastřihnout vousy a dívá se na strop, který kdysi opravoval.')], ['tablesDone', t('Rufus made the hotel fifty chairs as well. He asked for the money in advance and got it.', 'Rufus udělal hotelu ještě padesát židlí. Chtěl peníze předem a dostal je.')], ['hammer', t('Rufus has bars on his windows. He made them himself, from oak.', 'Rufus má na oknech mříže. Vyrobil si je sám, z dubu.')]],
  [['otisCame', t('On Sundays Abel goes to the river. He and Otis repair the fence. They don’t talk about why.', 'V neděli chodí Abel k řece. Opravují s Otisem plot. Proč, o tom nemluví.')], ['otisListed', t('Abel saw Otis at the market. Nobody would sell him salt. Abel bought a second bag and left it on the wall.', 'Abel potkal na trhu Otise. Nikdo mu nechtěl prodat sůl. Abel koupil druhý pytlík a nechal ho na zídce.')], ['abelPaid', t('Abel still has no agency. He says he has you. You’re not sure that’s good news.', 'Abel pořád nemá agenturu. Říká, že má tebe. Jestli je to dobrá zpráva, jisté není.')], ['abelAlone', t('Abel left in the summer. Nobody knows where. It’s only that somebody noticed the crates.', 'Abel v létě odešel. Nikdo neví kam. Všimli si toho jen podle beden.')]],
  [['darioGone', t('A card came from Dario, from a town nobody knows. There’s only the address on it. He writes it to everybody he owes.', 'Od Daria přišel lístek z města, které nikdo nezná. Je na něm jen adresa. Posílá ho každému, komu dluží.')], ['darioLocked', t('Dario is nearly done at the depot. He has been nearly done for half a year.', 'Dario už to má v depu skoro odpracované. Skoro už půl roku.')], ['darioWorks', t('Dario pays every Friday. On the last one he’ll buy himself a television, he says.', 'Dario každý pátek platí. Až zaplatí naposled, koupí si prý televizi.')], ['darioListed', t('Dario’s name is still on the list. Nobody remembers any more who put it there.', 'Dariovo jméno je na seznamu pořád. Nikdo už si nepamatuje, kdo ho tam dal.')], ['darioCame', t('Dario drinks his tea in the café again. There is no television above him. They talk more.', 'Dario zase chodí do kavárny na čaj. Televize nad ním není. Víc se tam mluví.')], ['raid', t('Pennywatch and Ironhold don’t greet each other at the depot since the night with the torches.', 'Od té noci s baterkami se Pennywatch a Ironhold v depu nezdraví.')]],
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
  jam: t('A jar of cherry jam stands on the desk. The label says only the year.', 'Na stole stojí sklenice třešňové marmelády. Na štítku je jen rok.'),
};
/** On the other mornings somebody has been there: until day 7 the office is looked after, then nobody comes any more. */
export const ROUTINE = {
  2: t('The first cutting hangs on the wall. The floor has been swept.', 'Na zdi visí první výstřižek. Podlaha je zametená.'),
  3: t('The bin was full last night. This morning it’s empty.', 'Koš byl večer plný. Ráno je prázdný.'),
  4: t('The clock used to be five minutes fast. Today it’s right.', 'Hodiny šly o pět minut napřed. Dneska jdou přesně.'),
  5: t('Last night’s candle burned down. A new one stands in its place.', 'Včerejší svíčka dohořela. Na jejím místě stojí nová.'),
  6: t('The lampshade was crooked. Now it’s straight.', 'Stínidlo lampy bylo nakřivo. Teď je rovně.'),
  7: t('The cup has been washed. The water in the sink is still dripping.', 'Hrnek je umytý. Z kohoutku ještě kape.'),
  8: t('The floor hasn’t been swept today.', 'Podlaha dneska zametená není.'),
  9: t('The bin is full.', 'Koš je plný.'),
  10: t('Nobody has swept the floor for three days.', 'Podlahu už tři dny nikdo nezametl.'),
  11: t('There is dust on the telephone.', 'Na telefonu je prach.'),
  12: t('The pencils are blunt. All of them.', 'Tužky jsou tupé. Všechny.'),
  13: t('The clock is five minutes fast again.', 'Hodiny jdou zase o pět minut napřed.'),
  14: t('The bin is overflowing. You have to buy the candles yourself.', 'Koš přetéká. Svíčky si musíš kupovat.'),
};
/** Pans across the desk; app.js picks the words from MORNING. */
const OFFICE = { room: 'office', morning: true, from: 140, to: 262, secs: 7 };
const day = (n, from, to, rise = -80) => ({ from, to, rise: [rise, 0], secs: 8, card: DAYS[n].when });
/** The same landing, the same stairs, the same street from its end: places that only the films have. */
const stairs = (o) => ({ room: 'stairs', from: 200, to: 200, secs: 8, ...o }), landing = (o) => ({ room: 'corridor', from: 150, to: 126, secs: 8, ...o }), avenue = (o) => ({ room: 'avenue', from: 186, to: 214, secs: 8, ...o });

/** Cutscenes: each shot is one camera move through the street ({ from, to, rise, secs, cast }), a look into a room, at a face there ({ room, who, mood }) or at a desk.
 *  near is twice as close, rise moves the camera up or down, card stands large in the picture, text is a subtitle; many shots have neither.
 *  when works as in the cases: the first shot of a morning shows what came of yesterday's verdict and never says whether it was a good one.
 *  fig puts the third into a room ({ pose, x, y, to, k }), always from behind. sfx plays when the shot begins, off says which lamp goes out during it, lamps how many shine, door that the shot waits for a click.
 *  A number is the day it opens, a word is the ending it belongs to. Agencies aren't named here, the pictures show them. The third isn't named before the last case. */
export const FILMS = {
  1: [
    avenue({ from: 200, to: 200, secs: 11, act: 'lighting', fig: { pose: 2, x: 200, y: 168, to: [200, 112], k: [1, .24] } }),
    { room: 'lamp', from: 210, to: 226, secs: 7, act: 'kindle' },
    { from: 130, to: 330, rise: [-70, 0], secs: 9, text: t('In this city there are no police, no courts and no mayor.', 'V tomhle městě není policie, soud ani starosta.') },
    { from: 1840, to: 1780, near: true, secs: 9, cast: 'quarrel', text: t('When two people quarrel, they look for a third one to decide.', 'Když se dva pohádají, najdou si třetího, aby rozhodl.') },
    { from: 1050, to: 960, near: true, secs: 9, cast: 'silas', text: t('On Third Street it was an old man. He left tonight with one suitcase.', 'Na Třetí ulici to byl jeden starý pán. Dneska večer odešel, s jedním kufrem.') },
    stairs({ secs: 8, text: t('Thirteen stairs lead up to his door. The key is in the lock.', 'K jeho dveřím vede třináct schodů. Klíč je v zámku.') }),
    { room: 'office', dim: true, from: 150, to: 210, secs: 8, text: t('The chair is still warm. From tonight it’s yours.', 'Židle je ještě teplá. Od dneška je tvoje.') },
    { from: 1230, to: 1130, near: true, secs: 7, sfx: 'clink' },
    { from: 880, to: 1010, rise: [0, -80], secs: 8, card: { en: 'Tertius', cs: 'Tertius' } },
    { room: 'office', dim: true, near: true, ringing: true, from: 262, to: 278, up: 72, secs: 6 }],
  2: [
    { when: 'coatDario', room: 'cafe', near: true, who: 'milo', mood: 'away', from: 186, to: 192, up: 18, secs: 6 },
    { when: 'coatMilo', room: 'cafe', near: true, who: 'dario', mood: 'away', from: 186, to: 192, up: 18, secs: 6 },
    { when: 'coatCafe', room: 'cafe', dim: true, from: 230, to: 160, secs: 7, text: t('The coat has stayed on its hook.', 'Kabát zůstal viset na háčku.') },
    { from: 60, to: 150, near: true, secs: 8, night: true, off: 1, text: t('During the night a lamp went out at the end of the street.', 'V noci zhasla na konci ulice lampa.') },
    day(2, 330, 520),
    stairs({ fig: { pose: 0, x: 214, y: 138, k: .55 }, text: t('In the morning somebody is sitting on your stairs. He moves over to let you pass.', 'Ráno sedí na tvých schodech nějaký chlap. Uhne, ať můžeš projít.') }),
    OFFICE,
    { from: 1720, to: 1820, near: true, secs: 7, sfx: 'crash', text: t('From the car park, one short tinny sound.', 'Z parkoviště jeden krátký plechový zvuk.') }],
  3: [
    { when: 'irisShut', from: 990, to: 930, near: true, dark: true, secs: 7, text: t('There is no light in the café.', 'V kavárně je tma.') },
    { when: '!irisShut', from: 1860, to: 1790, near: true, secs: 7, text: t('Both cars have gone. The puddle has stayed.', 'Obě auta odjela. Kaluž zůstala.') },
    { from: 850, to: 880, near: true, night: true, cast: 'mend', secs: 8 },
    landing({ night: true, secs: 9, act: 'drip', text: t('Water is dripping somewhere in Theo’s house. Nobody knows where from.', 'V domě, kde bydlí Theo, někde kape voda. Nikdo neví odkud.') }),
    day(3, 1100, 900),
    OFFICE,
    { room: 'kitchen', dim: true, from: 150, to: 250, secs: 7, text: t('In flat 4 the cupboards don’t close.', 'V bytě 4 se nezavírají skříňky.') }],
  4: [
    { when: 'rufusBroke', from: 900, to: 848, near: true, secs: 7, text: t('They have taken the big plane away. You can hear the rain in the workshop.', 'Odvezli i velkou hoblovku. V dílně je slyšet déšť.') },
    { when: '!rufusBroke', from: 800, to: 848, near: true, secs: 6 },
    { room: 'pencils', from: 150, to: 230, secs: 9, sfx: 'pencil', text: t('In the evening all the pencils were blunt. In the morning somebody had sharpened them.', 'Večer byly všechny tužky tupé. Ráno jsou ořezané.') },
    day(4, 520, 700),
    OFFICE,
    { from: 1010, to: 890, near: true, secs: 9, night: true, lit: 14, cast: 'glass', text: t('A week ago somebody walked past the café at night. He was carrying something big.', 'Před týdnem šel v noci kolem kavárny někdo v kabátu. Nesl něco velkého.') },
    { room: 'closed', dim: true, from: 150, to: 240, secs: 7, text: t('Since that night there has been no television in the café.', 'Od té noci v kavárně chybí televize.') }],
  5: [
    { room: 'closed', dim: true, from: 240, to: 170, secs: 6 },
    { room: 'office', dim: true, near: true, ringing: true, night: true, from: 276, to: 262, up: 72, secs: 9, text: t('At 2:10 the telephone rang. There was nobody in it, only rain.', 'Ve 2:10 zazvonil telefon. Nikdo v něm nebyl, jen pršelo.') },
    { room: 'booth', from: 230, to: 200, night: true, secs: 9, fig: { pose: 1, x: 208, y: 150, k: .92 }, act: 'call' },
    day(5, 650, 470),
    OFFICE,
    { room: 'studio', dim: true, from: 230, to: 160, secs: 7, text: t('On the second floor somebody hasn’t slept for two nights.', 'Ve druhém patře už někdo dvě noci nespal.') }],
  6: [
    { when: 'miloOut', from: 700, to: 662, near: true, rise: [-50, -30], secs: 7, text: t('In Milo’s room the screen has gone dark.', 'V Milově pokoji zhasla obrazovka.') },
    { when: '!miloOut', room: 'studio', dim: true, from: 200, to: 130, secs: 7, text: t('The page is on. Who is looking at it, nobody can tell.', 'Stránka svítí. Kdo se na ni dívá, to se neví.') },
    avenue({ night: true, off: 1, secs: 9, text: t('Every night one lamp fewer. Nobody has complained yet.', 'Každou noc o jednu lampu míň. Zatím si nikdo nestěžoval.') }),
    { from: 700, to: 830, near: true, night: true, secs: 9, cast: 'lone', look: 'third' },
    day(6, 640, 800),
    OFFICE,
    { room: 'ballroom', dim: true, from: 150, to: 250, secs: 8, text: t('In the hotel they are counting the plates. There is always one left over.', 'V hotelu počítají talíře. Pokaždé jim jeden přebývá.') }],
  7: [
    { when: 'tablesDone', room: 'ballroom', from: 250, to: 180, secs: 6 },
    { when: '!tablesDone', from: 790, to: 850, near: true, secs: 6 },
    { from: 380, to: 470, near: true, night: true, secs: 10, cast: 'greet', text: t('The market opens at five. Everybody says hello to everybody. Nearly everybody.', 'Trh otvírá v pět. Každý tam zdraví každého. Skoro každého.') },
    stairs({ fig: { pose: 0, x: 188, y: 138, k: .55 }, secs: 8, text: t('He is sitting on the stairs again. He says good morning first.', 'Na schodech zase sedí ten chlap. Pozdraví první.') }),
    day(7, 200, 400),
    OFFICE,
    { room: 'bar', dim: true, from: 160, to: 230, secs: 7, text: t('In the bar one sentence was enough.', 'V baru stačila jedna věta.') }],
  8: [
    { when: 'abelAlone', from: 500, to: 400, near: true, secs: 7, cast: 'lone', look: 'abel', text: t('Nobody said good morning to Abel.', 'Abelovi dneska nikdo dobré ráno neřekl.') },
    { when: '!abelAlone', from: 500, to: 400, near: true, secs: 7, cast: 'lone', look: 'abel', text: t('Somebody said good morning to Abel.', 'Abelovi dneska někdo řekl dobré ráno.') },
    { room: 'office', dim: true, near: true, up: 0, still: true, night: true, from: 226, to: 236, secs: 9, sfx: 'ticking', text: t('Tonight the clocks went back. At three it was two again.', 'V noci se měnil čas. Ve tři hodiny byly znovu dvě.') },
    { from: 1030, to: 1012, near: true, night: true, secs: 8, cast: 'waits', card: t('2:10', '2:10') },
    { from: 1030, to: 1012, near: true, night: true, secs: 8, card: t('2:10', '2:10'), sfx: 'low', text: t('The second time nobody was standing there.', 'Podruhé už tam nikdo nestál.') },
    day(8, 1240, 1400),
    { from: 1370, to: 1630, secs: 9, text: t('Two courts in one street. The lights are on in both.', 'Dva soudy v jedné ulici. V obou se svítí.') }],
  9: [
    { when: 'courtLibra', from: 1500, to: 1570, near: true, secs: 6 }, { when: '!courtLibra', from: 1560, to: 1640, near: true, secs: 6 },
    avenue({ night: true, off: 1, secs: 9, text: t('Half the street is dark. People walk faster.', 'Půlka ulice je potmě. Lidé přidali do kroku.') }),
    stairs({ secs: 8, text: t('Nobody is sitting on the stairs today.', 'Na schodech dneska nikdo nesedí.') }),
    day(9, 420, 230),
    { from: 260, to: 90, secs: 9, cast: 'leash', near: true, text: t('On Saturday Abel went to the river with a dog. He came back alone.', 'V sobotu šel Abel k řece se psem. Vrátil se sám.') },
    { room: 'cabin', dim: true, from: 240, to: 160, secs: 7, text: t('Behind the sawmill there are no lamps at all.', 'Za pilou nejsou lampy vůbec.') }],
  10: [
    { when: 'otisCame', from: 260, to: 360, near: true, secs: 7, cast: 'lone', look: 'otis' },
    { when: '!otisCame', from: 190, to: 100, near: true, secs: 7 },
    landing({ night: true, secs: 9, act: 'papers', text: t('Outside flat 3 there are newspapers from three days.', 'Před bytem 3 leží noviny za tři dny.') }),
    day(10, 760, 580),
    OFFICE,
    { room: 'cell', dim: true, from: 160, to: 250, secs: 8, text: t('In the depot one bulb shines on the whole corridor.', 'V depu svítí na celou chodbu jedna žárovka.') }],
  11: [
    { when: 'darioLocked', room: 'cell', near: true, dim: true, who: 'dario', mood: 'away', from: 186, to: 192, up: 18, secs: 6 },
    { when: '!darioLocked', from: 620, to: 540, near: true, secs: 6 },
    avenue({ night: true, off: 1, secs: 9, act: 'wind', sfx: 'wind' }),
    stairs({ secs: 9, act: 'wet', text: t('There is a wet patch on the third stair. Nobody has been sitting there.', 'Na třetím schodu je mokré místo. Nikdo tam přitom neseděl.') }),
    day(11, 860, 1000),
    OFFICE,
    { room: 'yard', dim: true, from: 160, to: 250, secs: 7, sfx: 'wind', text: t('The wind has been trying the branches since midnight.', 'Vítr od půlnoci zkouší větve.') }],
  12: [
    { when: 'treeCut', from: 1010, to: 930, near: true, secs: 7, cast: 'sawdust', text: t('In the evening there was sawdust blowing down Third Street.', 'Večer po Třetí ulici poletovaly piliny.') },
    { when: '!treeCut', room: 'yard', dim: true, near: true, from: 110, to: 90, up: 6, secs: 6 },
    { from: 1500, to: 1310, near: true, secs: 8, night: true, cast: 'vans', sfx: 'van', text: t('Three in the morning.', 'Tři ráno.') },
    { from: 930, to: 860, near: true, secs: 8, night: true, cast: 'torches', dark: true, text: t('They have an address on a piece of paper.', 'Na kousku papíru mají adresu.') },
    landing({ night: true, secs: 9, act: 'broken', sfx: 'door', text: t('First they opened flat 3. It was empty.', 'Napřed otevřeli byt 3. Byl prázdný.') }),
    day(12, 1000, 820),
    landing({ from: 120, to: 110, secs: 8, act: 'open', text: t('By the evening nobody had closed that door.', 'Do večera ty dveře nikdo nezavřel.') })],
  13: [
    { when: 'boycott', from: 1530, to: 1460, near: true, secs: 7, text: t('Tonight it’s quiet under the red sign.', 'Pod červenou cedulí je dneska ticho.') },
    { when: '!boycott', from: 1440, to: 1500, near: true, secs: 7, text: t('Under the red sign they work long hours tonight.', 'Pod červenou cedulí se dneska pracuje dlouho.') },
    avenue({ night: true, off: 1, secs: 10, text: t('You can recognise people only by their voice now.', 'Lidi už se dají poznat jen po hlase.') }),
    { room: 'booth', from: 170, to: 200, night: true, secs: 8, act: 'left' },
    day(13, 1720, 1560),
    OFFICE,
    { room: 'vault', dim: true, from: 150, to: 240, secs: 8, text: t('Candor has a drawer for everybody. One has no name on it.', 'V Candoru má každý svůj šuplík. Na jednom chybí jméno.') }],
  14: [
    { when: 'candorShut', from: 1720, to: 1640, near: true, secs: 8, cast: 'papers', text: t('They are carrying the drawers out of Candor.', 'Z Candoru odnášejí šuplíky.') },
    { when: '!candorShut', room: 'vault', dim: true, from: 240, to: 150, secs: 7, text: t('The drawers at Candor are closed. Most of them.', 'Šuplíky v Candoru jsou zavřené. Většina.') },
    { from: 760, to: 1012, near: true, night: true, secs: 11, off: 1, text: t('The last lamp on the street stands under your window.', 'Poslední lampa v ulici stojí pod tvým oknem.') },
    day(14, 1500, 1320),
    { from: 1060, to: 1290, near: true, secs: 10, cast: 'stickers', text: t('On some of the doors a small red tower has appeared.', 'Na některých dveřích se objevila malá červená věž.') },
    { from: 900, to: 985, near: true, secs: 8, cast: 'stairs', text: t('Today there is a queue on your stairs.', 'Dneska je na tvých schodech fronta.') }],
  15: [
    { from: 1034, to: 1010, near: true, night: true, secs: 9, off: 1, sfx: 'low', text: t('During the night that one went out as well.', 'V noci zhasla i ta.') },
    avenue({ from: 200, to: 200, night: true, secs: 9 }),
    { rise: [-80, 0], from: 700, to: 900, secs: 9, card: DAYS[15].when },
    { room: 'office', dim: true, from: 262, to: 200, secs: 8, text: t('The telephone hasn’t rung.', 'Telefon nezazvonil.') },
    stairs({ secs: 9, act: 'climb', sfx: 'up', text: t('Somebody is coming up. He once left this way with a suitcase.', 'Po schodech někdo jde. Jednou tudy odcházel s kufrem.') }),
    { room: 'office', near: true, dim: true, who: 'ada', mood: 'nervous', from: 186, to: 192, up: 18, secs: 8, text: t('Ada from upstairs has brought a case.', 'Ada shora přinesla případ.') },
    landing({ from: 120, to: 104, near: true, up: 20, secs: 8, act: 'lit', text: t('Flat 3.', 'Byt 3.') })],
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
/** The last film, longer than all the others. First the pictures from before, now with him in the middle. */
export const LAST = {
  before: [
    stairs({ night: true, secs: 9, spot: true, fig: { pose: 0, x: 200, y: 138, k: .55 }, text: t(`Day 2. The man on your stairs was ${THIRD}.`, `Den 2. Ten chlap na tvých schodech byl ${THIRD}.`) }),
    { from: 1010, to: 890, near: true, night: true, lit: 14, secs: 8, spot: true, cast: 'glass', text: t('Day 4. He wasn’t carrying a television. It was glass for a lamp.', 'Den 4. Nenesl televizi. Bylo to sklo do lampy.') },
    { room: 'booth', from: 214, to: 200, night: true, secs: 8, act: 'call', fig: { pose: 1, x: 208, y: 150, k: .92 }, text: t('Day 5. He rang you. He didn’t dare to speak.', 'Den 5. Volal ti. Netroufl si promluvit.') },
    { from: 380, to: 470, near: true, night: true, lit: 9, secs: 8, spot: true, cast: 'greet', text: t('Day 7. He carried crates for others. Nobody said hello.', 'Den 7. Nosil cizí bedny. Nikdo ho nepozdravil.') },
    { from: 850, to: 880, near: true, night: true, lit: 13, secs: 8, spot: true, cast: 'mend', text: t('Day 8. He had seen who broke the window. Nobody asked him.', 'Den 8. Viděl, kdo rozbil výlohu. Nikdo se ho nezeptal.') },
    stairs({ night: true, secs: 11, sfx: 'low', text: t('He came to you every morning. His turn never came.', 'Chodil za tebou každé ráno. Nikdy na něj nepřišla řada.') }),
    avenue({ from: 200, to: 200, night: true, secs: 12, act: 'candles', text: t('That night people put candles in their windows, one after another.', 'Ten večer dávali lidé do oken svíčky, jeden po druhém.') })],
  lamps: [
    { when: 'lampsStreet', act: 'all', text: t('The street pays for its lamps. There is a list of who climbs up the ladder and when.', 'Lampy si platí ulice. Visí tam rozpis, kdo kdy leze na žebřík.') },
    { when: 'lampsFew', act: 'some', text: t('The street pays for its lamps. There was enough for five.', 'Lampy si platí ulice. Vybralo se na pět.') },
    { when: 'lampsIron', act: 'iron', text: t('The lamps shine for those who have paid.', 'Lampy svítí těm, kdo zaplatili.') },
    { when: 'lampsOwn', act: 'own', text: t('Everybody lights the place in front of their own door. In between it is dark.', 'Každý si svítí před svými dveřmi. Mezi nimi je tma.') },
    { when: 'thirdRefused', act: 'none', text: t('The lamps have been dark for a year. People have got used to it.', 'Lampy už rok nesvítí. Lidé si zvykli.') }].map((o) => avenue({ night: true, secs: 9, ...o })),
  flat: [
    { when: 'flatWaits', text: t('Flat 3 is still empty. The key is under the mat.', 'Byt 3 je pořád prázdný. Klíč je pod rohožkou.') },
    { when: 'flatLet', text: t('Somebody new lives in flat 3. He asked who used to live there. Nobody knew.', 'V bytě 3 bydlí někdo nový. Ptal se, kdo tam byl před ním. Nikdo nevěděl.') },
    { when: 'thirdRefused', text: t('The door of flat 3 has been nailed shut.', 'Dveře bytu 3 jsou zatlučené prkny.'), act: 'nailed' }].map((o) => landing({ secs: 9, act: 'shut', ...o })),
  after: [
    { room: 'office', night: true, near: true, still: true, up: 0, from: 226, to: 236, secs: 8, sfx: 'ticking', card: t('2 November, 2:10', '2. listopadu, 2:10') },
    { from: 1040, to: 1010, near: true, night: true, secs: 10, act: 'on', text: t('The lamp under your window comes on.', 'Pod tvým oknem se rozsvítí lampa.') },
    { room: 'lamp', night: true, from: 226, to: 212, secs: 8, act: 'burn', text: t('There is nobody on the ladder.', 'Na žebříku nikdo nestojí.') },
    stairs({ night: true, secs: 11, act: 'dark', sfx: 'thirteen', text: t('Thirteen steps on the stairs.', 'Třináct kroků na schodech.') }),
    { room: 'office', dim: true, door: true, from: 60, to: 40, secs: 7, sfx: 'fourteenth', text: t('And a fourteenth.', 'A čtrnáctý.') }],
};
/** What stands before the three shots of an ending and after them. */
export const YEARS = { rise: [-80, 0], from: 380, to: 620, secs: 8, light: true, card: t('A year later', 'O rok později') };
export const THEEND = { black: true, from: 941, to: 941, secs: 5, card: { en: 'Tertius', cs: 'Tertius' } };
export const LATER = {
  tax: t('On the first of the month they go from door to door.', 'Prvního se chodí od dveří ke dveřím.'), boycott: t('The sign over Ironhold doesn’t shine.', 'Cedule nad Ironholdem nesvítí.'), bell: t('Somebody rings and waits.', 'Někdo zazvoní a čeká.'),
  libra: t('At Libra it is warm.', 'U Libry je teplo.'), paid: t('Two men bring an envelope and ask for a receipt.', 'Dva muži nesou obálku a chtějí potvrzení.'), same: t('They stand opposite each other with their lights off.', 'Stojí naproti sobě a mají zhasnuto.'),
  tables: t('Third Street has moved its chairs outside.', 'Třetí ulice si vynesla židle ven.'), law: t('Children play at being the arbiter.', 'Děti si hrají na rozhodce.'), names: t('There is always somebody reading by the depot.', 'U depa si pořád někdo čte.'), gone: t('Some lights nobody turns on.', 'Některá světla už nikdo nerozsvítí.'), quarrel: t('At the car park they are at it again.', 'Na parkovišti už zase.'),
};
/** What the city adds to its billboards, as numbers of pictures in img/boards.png: by flag, by day. Nobody ever points at them. */
export const ADS = [['rufusBroke', 8], ['hammer', 9], ['darioListed', 12], ['ruleSigned', 11], ['racket', 2], ['theoOut', 8], ['irisWeb', 14], ['darioGone', 6], ['treeCut', 10], ['otisListed', 12]];
export const MARQUEE = { 1: 'RAIN AGAIN', 2: 'THE LINE', 3: 'WARPED', 4: 'THE EMPTY CHAIR', 5: 'PAID AHEAD', 6: 'FIFTY CHAIRS', 7: 'COLD HANDS', 8: 'TWO TWICE', 9: 'THE FENCE', 10: 'NO HANDLE', 11: 'THE BRANCH', 12: 'WRONG FLOOR', 13: 'NO NAME', 14: 'NOTHING HAPPENS', 15: 'THE THIRD' };
