// The last case. Nobody stands against anybody: the third chair belongs to the man whom everybody has mentioned and nobody has asked about.
// The links here are not contradictions. They join sentences from the player's own files into one person.
import { THIRD } from '../name.js';
const t = (en, cs) => ({ en, cs });
const habit = (p, en, cs) => ({ who: 'ada', mood: 'calm', when: `habit_${p}`, say: t(`I’ve read your verdicts. This stands in them most often: ‘${en}’ Does it hold today as well?`, `Četla jsem vaše verdikty. Nejčastěji v nich stojí: ‚${cs}‘ Platí to i dneska?`) });
export default {
  id: 'third', day: 15, place: 'third', maxQuestions: 3, fee: 5, title: t('The third', 'Třetí'), seats: ['ada', 'silas'], third: true,
  about: t(`Ada from upstairs has a case after all. ${THIRD}, who looked after the lamps on this street, has disappeared. She wants to know who is to blame. The hearing is at his place, in flat 3.`, `Ada shora má přece jen případ. Zmizel ${THIRD}, který se staral o lampy na téhle ulici. Chce vědět, kdo za to může. Soudí se u něj doma, v bytě 3.`),
  wants: { ada: t('somebody to say whose fault it is', 'aby někdo řekl, kdo za to může'), silas: t('nothing. He came to sit on the other side', 'nic. Přišel si sednout na druhou stranu') },
  arrival: [
    { who: 'ada', mood: 'nervous', say: t(`Thank you for coming. This is where he lived. His name is ${THIRD}. A week ago he disappeared, and nobody is looking for him.`, `Děkuju, že jste přišli. Tady bydlel. Jmenuje se ${THIRD}. Před týdnem zmizel a nikdo ho nehledá.`) },
    { who: 'ada', mood: 'calm', say: t('For eleven years he looked after the lamps on our street. In the mornings he cleaned your office. Nobody ever paid him. Everybody thought that somebody else did.', 'Jedenáct let se staral o lampy na naší ulici. Ráno uklízel u vás v kanceláři. Nikdo mu nikdy nezaplatil. Každý si myslel, že ho platí někdo jiný.') },
    { who: 'ada', mood: 'away', when: 'ada14b', say: t('Yesterday you told me that it can’t be done without the other side. So I’ve brought one.', 'Včera jste mi řekli, že to bez druhé strany nejde. Tak jsem nějakou přivedla.') },
    { who: 'ada', mood: 'away', when: ['ada12a', '!ada14b'], say: t('On Thursday you told me to find out who I’m complaining about. I’ve been thinking about it ever since.', 'Ve čtvrtek jste mi řekli, ať si zjistím, na koho si stěžuju. Od té doby nad tím přemýšlím.') },
    { who: 'ada', mood: 'smile', when: ['ada12c', '!ada14b'], say: t('On Thursday you asked me to tell you more about him. You were the first who did.', 'Ve čtvrtek jste chtěli, ať o něm povím víc. Byli jste první, kdo se zeptal.') },
    { who: 'silas', mood: 'away', puts: 'folder', when: '!silent', say: t('It’s me, Silas. This file is his. He brought it to me in the summer and I put it at the bottom.', 'To jsem já, Silas. Ten spis je jeho. Přinesl mi ho v létě a já ho dal dospod.') },
    { who: 'silas', mood: 'away', puts: 'folder', when: 'silent', say: t('It’s me, Silas. I’m sorry I didn’t pick up yesterday. This file is his. He brought it to me in the summer and I put it at the bottom.', 'To jsem já, Silas. Promiň, že jsem to včera nezvedl. Ten spis je jeho. Přinesl mi ho v létě a já ho dal dospod.') },
    { who: 'silas', mood: 'calm', say: t('Nobody broke any agreement with him. There wasn’t any. So whom do you want to judge?', 'Nikdo s ním neporušil žádnou dohodu. Žádná nebyla. Tak koho chceš soudit?') },
    habit('cause', 'Whoever caused the damage puts it right.', 'Kdo škodu způsobil, ten ji napraví.'), habit('proof', 'Whoever wants something has to show it is theirs.', 'Kdo něco chce, musí doložit, že je to jeho.'), habit('deter', 'Whoever hits has to pay more than they broke.', 'Kdo bije, zaplatí víc, než kolik rozbil.'),
    habit('share', 'Everyone answers for their own part of the damage.', 'Každý odpovídá za svůj díl škody.'), habit('honest', 'Whoever hides something from the arbiter loses the benefit of the doubt.', 'Kdo rozhodci něco zatají, tomu se v pochybnostech nevěří.'), habit('rule', 'What was agreed counts.', 'Platí, co bylo dohodnuto.'),
    { who: 'ada', mood: 'calm', when: 'habit_none', say: t('I wanted to read your verdicts. There aren’t any. So this will be the first one.', 'Chtěla jsem si přečíst vaše verdikty. Žádné tam nejsou. Tak tenhle bude první.') },
    { who: 'ada', mood: 'away', when: 'wrote', say: t('And this. It hung above his bed. He had copied it from the first verdict you ever wrote: ‘{words}’', 'A ještě tohle. Měl to nad postelí. Opsal si to z prvního verdiktu, který jste napsali: ‚{words}‘') },
  ],
  terms: t('The third chair is his and it will stay empty. Ada pays you five nokts, she hasn’t got more. This time don’t look for what doesn’t fit together. Look for what belongs together: most of these papers are sentences from your own files.', 'Třetí židle je jeho a zůstane prázdná. Ada ti zaplatí pět noktů, víc nemá. Tentokrát nehledej, co si odporuje. Hledej, co patří k sobě: většina těch papírů jsou věty z tvých vlastních spisů.'),
  documents: [
    { id: 'shelf', at: [66, 62], spot: t('The shelf', 'Police'), title: t('The shelf above the bed', 'Police nad postelí'), rows: [
      t('Fourteen boxes from light bulbs, one for each lamp. Thirteen are empty. In the last one there’s a new bulb.', 'Čtrnáct krabiček od žárovek, pro každou lampu jedna. Třináct je prázdných. V poslední je nová žárovka.'),
      t('A bundle of bills: [[bulbs|bulbs, 90 nokts a month, every month for eleven years]].', 'Svazek účtů: [[bulbs|žárovky, 90 noktů měsíčně, každý měsíc, jedenáct let]].')] },
    { id: 'map', at: [196, 50], spot: t('The map on the wall', 'Mapa na zdi'), title: t('A map of the lamps', 'Mapa lamp'), rows: [
      t('Third Street in pencil and fourteen circles.', 'Třetí ulice tužkou a čtrnáct koleček.'),
      t('By the café: [[glass|Wednesday, 3:10 at night, bringing the new glass]].', 'U kavárny: [[glass|středa, 3:10 v noci, nesu nové sklo]].'),
      t('Under it: [[bulb|Thursday, 23:30, changing the bulb. Somebody has just broken the window]].', 'Pod tím: [[bulb|čtvrtek, 23:30, měním žárovku. Někdo právě rozbil výlohu]].')] },
    { id: 'table', at: [262, 112], spot: t('The table', 'Stůl'), title: t('The table', 'Stůl'), rows: [
      t('Three chairs and a small cake. Iris brought it in the morning, it had been paid for. The icing says THANK YOU.', 'Tři židle a malý dort. Iris ho přinesla ráno, byl zaplacený. Je na něm nápis DĚKUJEME.')] },
    { id: 'bottom', by: 'silas', title: t('The file from the bottom', 'Spis, který byl dospod'), rows: [
      t(`“My name is ${THIRD}. I look after the lamps on Third Street. [[since|On 2 November it will be eleven years]].`, `„Jmenuju se ${THIRD}. Starám se o lampy na Třetí ulici. [[since|Druhého listopadu to bude jedenáct let]].`),
      t('Nobody asked me to. The one before me stopped and it was dark.', 'Nikdo mě o to nežádal. Ten přede mnou přestal a byla tma.'),
      t('The landlord wants [[home|my flat, number 3]]. I can’t pay for both the rent and the bulbs.', 'Domácí mi chce vzít [[home|byt, číslo 3]]. Na nájem i na žárovky dohromady nemám.'),
      t('Who is the other side? I don’t know. The street?”', 'Kdo je druhá strana? Nevím. Ulice?“'),
      t('Underneath in Silas’s hand: “Can’t be done without the other side.”', 'Pod tím Silasovou rukou: „Bez druhé strany to nejde.“')] },
    { id: 'ada', by: 'ada', title: t('What Ada wrote', 'Co napsala Ada'), rows: [
      t('“Since the summer he sat [[stairs|every morning on the stairs in front of your office]].', '„Od léta seděl [[stairs|každé ráno na schodech před vaší kanceláří]].'),
      t('In the dark you could tread on him. Then he would say sorry.”', 'Potmě se na něj dalo šlápnout. On pak řekl pardon.“')] },
    { id: 'notes', title: t('The last page of your notebook', 'Poslední stránka tvého zápisníku'), rows: [
      t('It isn’t your hand: [[turn|“When is it my turn?”]]', 'Není to tvoje písmo: [[turn|„Kdy přijdu na řadu?“]]')] },
    { id: 'old1', title: t('From your files: The kitchen, The wrong door', 'Z tvých spisů: Kuchyň, Špatné dveře'), rows: [
      t('[[empty|“The landlord says that nobody lives in flat 3.”]]', '[[empty|„Domácí říká, že v bytě 3 nikdo nebydlí.“]]'),
      t('“Flat 3 was opened first. Empty. Nobody has complained.”', '„Napřed byl otevřen byt 3. Prázdný. Stížnost nikdo nepodal.“')] },
    { id: 'old2', title: t('From your files: The empty chair', 'Z tvých spisů: Prázdná židle'), rows: [
      t('[[figure|“Wednesday, 3:12. A figure in a grey coat with something large. No face.”]]', '[[figure|„Středa, 3:12. Postava v šedém kabátu s něčím velkým. Tvář není vidět.“]]')] },
    { id: 'old3', title: t('From your files: The page', 'Z tvých spisů: Stránka'), rows: [
      t('[[slip|“One small cake, for one person, for Sunday 2 November. Icing: THANK YOU.”]]', '[[slip|„Jeden malý dort, pro jednu osobu, na neděli 2. listopadu. Nápis: DĚKUJEME.“]]')] },
    { id: 'old4', title: t('From your files: Two courts', 'Z tvých spisů: Dva soudy'), rows: [
      t('[[ladder|“A man on a ladder by the lamp may have seen it. Not questioned, nobody took his name.”]]', '[[ladder|„Muž na žebříku u lampy to možná viděl. Nevyslechnut, jméno nikdo nezapsal.“]]')] },
    { id: 'rent', paid: 200, sale: t('The landlord won’t open his rent book for nothing. 200 nokts.', 'Domácí zadarmo knihu nájmů neotevře. 200 noktů.'), title: t('The landlord’s rent book', 'Kniha nájmů od domácího'), rows: [
      t('Flat 3: paid every month, in coins. [[debt|Nothing since August]]. To be cleared by Thursday 30 October.', 'Byt 3: placeno každý měsíc, v drobných. [[debt|Od srpna nic]]. Vyklidit do čtvrtka 30. října.')] },
  ],
  links: [
    { id: 'glass', against: null, a: 'figure', b: 'glass', text: t(`The figure in the grey coat wasn’t carrying a television. It was ${THIRD} with the glass for the lamp.`, `Postava v šedém kabátu nenesla televizi. Byl to ${THIRD} se sklem do lampy.`) },
    { id: 'home', against: null, a: 'empty', b: 'home', text: t(`Nobody lives in flat 3, said the landlord. ${THIRD} lived there.`, `V bytě 3 nikdo nebydlí, tvrdil domácí. Bydlel tam ${THIRD}.`) },
    { id: 'cake', against: null, a: 'slip', b: 'since', text: t('Today it is eleven years. He ordered the cake himself. Nobody else had ever thanked him.', 'Dneska je to jedenáct let. Ten dort si objednal on sám. Nikdo jiný mu nikdy nepoděkoval.') },
    { id: 'witness', against: null, a: 'ladder', b: 'bulb', text: t(`The man on the ladder was ${THIRD}. He saw who broke the window. Two courts mention him and neither of them asked. Neither did the third.`, `Muž na žebříku byl ${THIRD}. Viděl, kdo rozbil výlohu. Dva soudy se o něm zmiňují a žádný se ho nezeptal. Ani ten třetí.`) },
    { id: 'turn', against: null, a: 'turn', b: 'stairs', text: t('He was at your place every morning. He was waiting for somebody to call him in.', 'Byl u tebe každé ráno. Čekal, až ho někdo zavolá dál.') },
    { id: 'chose', against: null, a: 'debt', b: 'bulbs', text: t('Since August he hasn’t paid the rent. He went on paying for the bulbs. He chose the lamps.', 'Od srpna neplatil nájem. Žárovky platil dál. Vybral si lampy.') },
  ],
  questions: [
    { id: 's-why', who: 'silas', mood: 'nervous', ask: t('Why did you put his file at the bottom?', 'Proč jste jeho spis dal dospod?'),
      say: t('Because he came alone. You need two sides. I told him: come back when you know who you’re complaining about. He thanked me and left.', 'Protože přišel sám. K tomu jsou potřeba dvě strany. Řekl jsem mu: přijďte, až budete vědět, na koho si stěžujete. Poděkoval a šel.'),
      then: { who: 'ada', mood: 'away', say: t('And the next morning he sat down on the stairs.', 'A druhý den ráno si sedl na schody.') } },
    { id: 'a-who', who: 'ada', mood: 'away', ask: t('How did you know him?', 'Jak jste ho znala?'),
      say: t('From the window. I don’t sleep, so I watched him light up. The landlord tells everybody that nobody lives above the office. I’ve been paying him rent for twenty-two years.', 'Z okna. Nespím, tak jsem se dívala, jak rozsvěcí. Domácí každému říká, že nad kanceláří nikdo nebydlí. Platím mu nájem dvaadvacet let.'),
      then: { who: 'silas', mood: 'away', say: t('He said the same thing about flat 3.', 'O trojce říkal to samé.') } },
    { id: 's-turn', who: 'silas', mood: 'away', needs: 'turn', ask: t('You used to count fourteen stairs going down.', 'Vy jste dolů napočítal čtrnáct schodů.'),
      say: t('One night I was going down in the dark and the fourteenth stair said sorry. I went back up and turned on the light. In the morning I packed my suitcase.', 'Jednou večer jsem šel dolů potmě a ten čtrnáctý schod řekl pardon. Vrátil jsem se nahoru a rozsvítil si. Ráno jsem si sbalil kufr.'),
      then: { who: 'ada', mood: 'angry', say: t('And you didn’t tell anybody.', 'A nikomu jste to neřekl.') } },
    { id: 's-glass', who: 'silas', mood: 'nervous', needs: 'glass', ask: t('Did you know that the figure with the television was him?', 'Věděl jste, že ta postava s televizí je on?'),
      say: t('As soon as I read it in the paper. I wanted to tell you. Then I thought that you’d surely find out by yourself.', 'Hned jak jsem to četl v novinách. Chtěl jsem ti to říct. Pak jsem si řekl, že na to určitě přijdeš.'),
      then: { who: 'ada', mood: 'calm', say: t('You were on the phone here every day.', 'Vždyť jste sem volal každý den.') } },
    { id: 'a-cake', who: 'ada', mood: 'nervous', needs: 'cake', ask: t('Who should have thanked him?', 'Kdo mu měl poděkovat?'),
      say: t('I should. For eleven years he lit up my kitchen. I told myself that somebody must have done it long ago.', 'Já. Jedenáct let mi svítil do kuchyně. Říkala jsem si, že už to určitě dávno udělal někdo jiný.'),
      then: { who: 'silas', mood: 'nervous', say: t('We all told ourselves that.', 'To jsme si říkali všichni.') } },
    { id: 'a-window', who: 'ada', mood: 'away', needs: 'witness', ask: t('Did he say who broke the window?', 'Říkal, kdo rozbil tu výlohu?'),
      say: t('Only that he had seen it. He put on a clean shirt and waited for somebody to ask him.', 'Jen že to viděl. Vzal si čistou košili a čekal, že se ho někdo zeptá.'),
      then: { who: 'silas', mood: 'calm', say: t('He had no agency. He wouldn’t have counted.', 'Neměl agenturu. Nepočítal by se.') } },
    { id: 'a-chose', who: 'ada', mood: 'calm', needs: 'chose', ask: t('Why didn’t he rather keep the flat?', 'Proč si radši nenechal byt?'),
      say: t('I shouted that at him once from the window. He said that in the flat it’s dark only for him.', 'To jsem na něj jednou volala z okna. Řekl, že v bytě je tma jenom jemu.'),
      then: { who: 'silas', mood: 'nervous', say: t('…', '…') } },
  ],
  parts: [
    { id: 'who', name: t(`Who is to blame that ${THIRD} is gone`, `Kdo může za to, že je ${THIRD} pryč`), options: [
      { id: 'nobody', text: t('Nobody. No agreement was broken.', 'Nikdo. Žádná dohoda se neporušila.') }, { id: 'silas', text: t('Silas. He knew about it and said nothing.', 'Silas. Věděl o tom a mlčel.') }, { id: 'all', text: t('Everybody whom he lit the way. You too.', 'Všichni, kterým svítil na cestu. Ty taky.') }] },
    { id: 'lamps', name: t('The lamps on Third Street', 'Lampy na Třetí ulici'), options: [
      { id: 'street', text: t('The street pays for them, every house a little.', 'Zaplatí je ulice, každý dům trochu.') }, { id: 'iron', text: t('Ironhold takes them over, for 200 nokts a month.', 'Převezme je Ironhold, za 200 noktů měsíčně.') }, { id: 'you', when: 'listens', text: t('You. You know by now where they are and who switched them on.', 'Ty. Už víš, kde jsou a kdo je rozsvěcel.') }, { id: 'own', text: t('Everybody lights the place in front of their own door.', 'Každý si svítí před svými dveřmi.') }] },
    { id: 'flat', name: t('Flat 3', 'Byt 3'), options: [{ id: 'wait', text: t('It stays as it is, in case he comes back.', 'Zůstane, jak je, kdyby se vrátil.') }, { id: 'let', text: t('The landlord may let it. He is owed for three months.', 'Domácí ho smí pronajmout. Nedostal tři měsíce zaplaceno.') }] },
    { id: 'next', needs: 'ask-third', name: t('And when somebody comes alone', 'A když příště přijde někdo sám'), options: [{ id: 'open', text: t('They will be heard. Silas will open the door for them, every morning.', 'Vyslechne se. Každé ráno mu otevře Silas.') }, { id: 'no', text: t('It can’t be done without the other side.', 'Bez druhé strany to nejde.') }] },
  ],
  summary: (v) => ({ nobody: t(`Nobody is to blame that ${THIRD} is gone.`, `Za to, že je ${THIRD} pryč, nikdo nemůže.`), silas: t(`Silas is to blame that ${THIRD} is gone.`, `Za to, že je ${THIRD} pryč, může Silas.`), all: t(`Everybody is to blame that ${THIRD} is gone.`, `Za to, že je ${THIRD} pryč, můžou všichni.`) })[v.who],
  reasons: [
    { id: 'rule', p: 'rule', fits: (v) => v.who === 'nobody', proof: ['s-why', 'bottom'], text: t('A dispute has two sides. When one is missing, there is nothing to judge.', 'Spor má dvě strany. Když jedna chybí, není co soudit.') },
    { id: 'consent', p: 'consent', fits: (v) => v.who === 'nobody', proof: ['chose', 'a-chose', 'shelf'], text: t('Whoever hasn’t agreed on anything can’t want anything from anybody.', 'Kdo si nic nedomluvil, nemůže po nikom nic chtít.') },
    { id: 'share', p: 'share', fits: (v) => v.who === 'all', proof: ['cake', 'a-cake', 'witness', 'home'], text: t('Everyone answers for their own part. Also for what they took and never asked who from.', 'Každý odpovídá za svůj díl. I za to, co bral a nezeptal se od koho.') },
    { id: 'honest', p: 'honest', fits: (v) => v.who !== 'nobody', proof: ['turn', 's-turn', 's-glass', 'glass'], text: t('Whoever knew and said nothing answers for the silence.', 'Kdo věděl a mlčel, odpovídá za to ticho.') },
    { id: 'hear', p: 'hear', fits: (v) => v.flat === 'wait' || v.next === 'open', proof: ['turn', 'witness', 'a-window'], text: t('Whoever has never been heard must have somewhere to come back to.', 'Koho nikdy nikdo nevyslechl, ten musí mít kam se vrátit.') },
  ],
  sound: (v, has) => (v.who === 'nobody' ? !has('turn') && !has('cake') : v.who === 'silas' ? has('turn') || has('s-why') || has('glass') : has('cake') || has('witness') || has('home')),
  settle(k) {
    const v = k.v; k.earn(5); k.flag({ nobody: 'thirdNobody', silas: 'thirdSilas', all: 'thirdAll' }[v.who]);
    k.ev(`who-${v.who}`); k.move('people', v.who === 'nobody' ? -4 : v.who === 'all' && k.why.points < 2 ? -2 : 3);
    if (v.lamps === 'street') { const good = k.trust.people >= 45 || k.roll('hat') < .4; k.ev(good ? 'hat-full' : 'hat-empty'); k.flag(good ? 'lampsStreet' : 'lampsFew'); k.move('people', good ? 5 : -2); }
    if (v.lamps === 'iron') { k.ev('iron-lamps'); k.flag('lampsIron'); k.move('ironhold', 8); k.move('people', -4); }
    if (v.lamps === 'own') { k.ev('own-lamps'); k.flag('lampsOwn'); k.move('people', 1); }
    if (v.lamps === 'you') { k.ev('your-lamps'); k.flag('lampsYou'); k.move('people', 6); }
    if (v.next === 'open') { k.ev('silas-opens'); k.flag('doorOpen'); k.move('people', 3); }
    k.ev(v.flat === 'wait' ? 'flat-waits' : 'flat-let'); k.flag(v.flat === 'wait' ? 'flatWaits' : 'flatLet');
    k.ev(k.roll('truth') < .5 ? 'truth-bulb' : 'truth-coat');
  },
  refuse(k) { k.ev('refused'); k.flag('thirdRefused'); k.move('people', -6); },
  events: {
    'who-nobody': { from: 'Ada', text: t('Nobody. It looks worse on paper than when one only knows it. I read it aloud to the third chair.', 'Nikdo. Napsané to vypadá hůř, než když to člověk jen ví. Přečetla jsem to nahlas té třetí židli.') },
    'who-silas': { from: 'Silas', text: t('You’re right. I’ve put your verdict into his file. On the top, this time.', 'Máš pravdu. Dal jsem tvůj verdikt do jeho spisu. Tentokrát navrch.') },
    'who-all': { from: t('Street News', 'Pouliční noviny'), text: t('The whole street has lost its case and nobody appeals. One would have to say that it has nothing to do with them.', 'Celá ulice prohrála soud a nikdo se neodvolává. Musel by totiž říct, že se ho to netýká.') },
    'hat-full': { from: t('The market', 'Trh'), text: t('There’s a hat for bulbs on the counter. By the evening there was enough in it for all fourteen, and a button with red thread.', 'Na pultu stojí klobouk na žárovky. Do večera v něm bylo na všech čtrnáct a k tomu knoflík s červenou nití.') },
    'hat-empty': { from: t('The market', 'Trh'), text: t('There’s a hat for bulbs on the counter. Everybody looks first how much the one before them has put in.', 'Na pultu stojí klobouk na žárovky. Každý se napřed podívá, kolik tam dal ten před ním.') },
    'iron-lamps': { from: 'Ironhold', text: t('We are taking over the lamps. 200 nokts a month. Where nobody pays, there will be no light.', 'Lampy přebíráme. 200 noktů měsíčně. Kde se neplatí, tam se nesvítí.') },
    'your-lamps': { from: 'Ada', text: t('I saw you from the window. The ladder has to lean from the other side, he always put a brick under it. The brick is behind your door.', 'Viděla jsem vás z okna. Žebřík se dává z druhé strany, vždycky ho podkládal cihlou. Ta cihla je u vás za dveřmi.') },
    'silas-opens': { from: 'Silas', text: t('I was there at seven. A girl was sitting on the stairs. She didn’t know who she was complaining about. I made her some tea.', 'Byl jsem tam v sedm. Na schodech seděla holka. Nevěděla, na koho si stěžuje. Uvařil jsem jí čaj.') },
    'own-lamps': { from: t('Street News', 'Pouliční noviny'), text: t('Everybody now lights the place in front of their own door. Between the houses it’s dark. That bit is nobody’s.', 'Každý si teď svítí před svými dveřmi. Mezi domy je tma. Ten kousek nepatří nikomu.') },
    'flat-waits': { from: t('The landlord', 'Domácí'), text: t('Flat 3 stays empty, then. The key is under the mat. I’m not saying what for.', 'Tak byt 3 zůstane prázdný. Klíč je pod rohožkou. Neříkám proč.') },
    'flat-let': { from: t('The landlord', 'Domácí'), text: t('Flat 3 is let from tomorrow. The new tenant asked what the map with the circles was for. I said nothing in particular.', 'Byt 3 je od zítřka pronajatý. Nový nájemník se ptal, k čemu je ta mapa s kolečky. Řekl jsem, že k ničemu.') },
    'truth-bulb': { late: true, from: t('A woman from the market', 'Žena z trhu'), text: t('Somebody bought a light bulb from me this evening. He paid in coins. I didn’t look at his face. His cuffs were singed.', 'Večer si u mě někdo koupil žárovku. Platil v drobných. Do obličeje jsem se mu nepodívala. Měl ožehlé manžety.') },
    'truth-coat': { late: true, from: 'Iris', text: t('The old grey coat is gone from the nail by the back door. The café was locked and nothing else is missing.', 'Ten starý šedý kabát zmizel z hřebíku u zadních dveří. Kavárna byla zamčená a nic jiného nechybí.') },
    refused: { from: 'Ada', text: t('I understand. It can’t be done without the other side. I’ve left the cake in front of your door, it would be a pity to waste it.', 'Já to chápu. Bez druhé strany to nejde. Ten dort jsem vám nechala za dveřmi, byla by ho škoda.') },
  },
};
