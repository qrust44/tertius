// Case: the missing tables. The buyer paid half in advance; the maker has more tables than he admits.
const t = (en, cs) => ({ en, cs });
export default {
  id: 'tables', day: 6, place: 'ballroom', maxQuestions: 3, fee: 1800, echo: 'kitchen', title: t('Twenty out of fifty', 'Dvacet z padesáti'), seats: ['nora', 'rufus'],
  about: t('The hotel ordered fifty tables from Rufus and paid half in advance. Twenty have come. He says he can’t make the rest for that price.', 'Hotel si u Rufuse objednal padesát stolů a půlku zaplatil předem. Přišlo jich dvacet. Zbytek se prý za tu cenu udělat nedá.'),
  wants: { nora: t('30,000 nokts back and 15,000 for the wedding', '30 000 noktů zpátky a 15 000 za svatbu'), rufus: t('a higher price, or to stop at twenty', 'vyšší cenu, nebo skončit u dvaceti') },
  arrival: [
    { who: 'nora', mood: 'calm', puts: 'bill', say: t('Fifty tables, sixty thousand nokts. I paid thirty in advance. Count them. I’ve done it several times.', 'Padesát stolů, šedesát tisíc noktů. Třicet jsem zaplatila předem. Spočítejte je. Já už to dělala několikrát.') },
    { who: 'rufus', mood: 'nervous', when: '!rufusBroke', puts: 'leg', say: t('They’re good tables. Oak. But wood costs twice as much as in August and I’m not going to pay for sitting at a hotel.', 'Jsou to dobré stoly. Dub. Jenže dřevo stojí dvakrát tolik co v srpnu a já nebudu doplácet na to, že někdo sedí v hotelu.') },
    { who: 'rufus', mood: 'angry', when: 'rufusBroke', puts: 'leg', say: t('Do you know where her thirty thousand went? To the kitchen. You ordered me to pay it and Pennywatch covers ten. So I took it from the tables.', 'Víte, kam šlo jejích třicet tisíc? Na tu kuchyň. Zaplatit mi ji nařídil váš verdikt a Pennywatch kryje deset. Tak jsem to vzal ze stolů.') },
    { who: 'rufus', mood: 'away', when: 'rufusFixed', say: t('And this week I’m making fourteen doors for nothing. I don’t regret it. But a day has only so many hours.', 'A tenhle týden dělám čtrnáct dvířek zadarmo. Nelituju toho. Ale den má jen dvacet čtyři hodin.') },
    { who: 'nora', mood: 'angry', say: t('Last Saturday there was to be a wedding here. A hundred and sixty people. You can’t seat them on an apology.', 'Minulou sobotu tu měla být svatba. Sto šedesát lidí. Na omluvu si nesednou.') },
  ],
  terms: t('Both of them signed that an arbiter would decide. It binds Rufus only as long as he wants to go on selling tables to somebody.', 'Oba podepsali, že jejich spor rozhodne rozhodce. Rufuse to drží jen do té doby, dokud chce ještě někomu prodávat stoly.'),
  documents: [
    { id: 'contract', title: t('Contract for the tables', 'Smlouva na stoly'), rows: [
      t('50 oak tables, 1,200 nokts each. Half in advance.', '50 dubových stolů, kus za 1 200 noktů. Půlka předem.'), t('[[fixed|The price does not change]].', '[[fixed|Cena se nemění]].'), t('Disputes are decided by an arbiter.', 'Spory rozhodne rozhodce.')] },
    { id: 'letter', by: 'rufus', title: t('Letter from Rufus', 'Dopis od Rufuse'), rows: [
      t('[[double|Oak has doubled since August]]. I need 90,000.', '[[double|Dub od srpna zdražil na dvojnásobek]]. Potřebuju 90 000.'), t('[[twenty|I have made twenty]]. There is no wood for more.', '[[twenty|Udělal jsem dvacet]]. Na víc není dřevo.')] },
    { id: 'mill', title: t('Price list of the sawmill', 'Ceník pily'), rows: [
      t('Oak, August: 400. [[price|Oak, October: 460]].', 'Dub, srpen: 400. [[price|Dub, říjen: 460]].')] },
    { id: 'claim', by: 'nora', title: t('The hotel’s bill', 'Účet od hotelu'), rows: [
      t('[[wedding|Wedding cancelled because of the tables: 15,000]].', '[[wedding|Svatba zrušená kvůli stolům: 15 000]].')] },
    { id: 'under', at: [88, 118], spot: t('Under a table', 'Pod stolem'), title: t('The underside of a table', 'Stůl zespodu'), rows: [
      t('A number in chalk, in Rufus’s hand: [[chalk|31]].', 'Číslo křídou, Rufusovou rukou: [[chalk|31]].'),
      t('On the floor below it there is a folded blanket and an empty box from a light bulb. Somebody sleeps here at night.', 'Na zemi pod ním je složená deka a prázdná krabička od žárovky. Někdo tu v noci spí.')] },
    { id: 'book', paid: 600, sale: t('The night porter will open the hotel’s book of events for 600 nokts. He is new and he likes to be liked.', 'Noční vrátný ti za 600 noktů otevře hotelovou knihu akcí. Je nový a chce, aby ho měli lidé rádi.'), title: t('The hotel’s book of events', 'Hotelová kniha akcí'), rows: [
      t('Saturday, wedding, 160 people: [[off|called off by the bride on Tuesday]]. Deposit kept.', 'Sobota, svatba, 160 osob: [[off|odřekla nevěsta v úterý]]. Záloha propadla.')] },
  ],
  links: [
    { id: 'oak', against: 'rufus', a: 'double', b: 'price', text: t('Rufus says the wood costs double. According to the sawmill it is 60 nokts more.', 'Podle Rufuse stojí dřevo dvojnásob. Podle pily je o 60 noktů dražší.') },
    { id: 'hidden', against: 'rufus', a: 'twenty', b: 'chalk', text: t('He says he made twenty. One of them has number 31 on it.', 'Tvrdí, že jich udělal dvacet. Jeden z nich má číslo 31.') },
    { id: 'signed', against: 'rufus', a: 'fixed', b: 'price', text: t('The price was fixed. Dearer wood was his risk.', 'Cena byla pevná. Dražší dřevo bylo jeho riziko.') },
    { id: 'bride', against: 'nora', a: 'wedding', b: 'off', text: t('The hotel blames the tables for the wedding. The bride called it off herself.', 'Hotel svádí zrušenou svatbu na stoly. Odřekla ji nevěsta.') },
  ],
  questions: [
    { id: 'n-need', who: 'nora', mood: 'calm', ask: t('Do you still want the other thirty?', 'Chcete ještě těch zbylých třicet?'),
      say: t('From somebody else it would take until summer. So yes. I just don’t want to have to love him for it.', 'Od někoho jiného by to trvalo do léta. Takže ano. Jen ho za to nechci muset mít ráda.'),
      then: { who: 'rufus', mood: 'smile', say: t('Nobody’s asking that of you.', 'To po vás nikdo nechce.') } },
    { id: 'r-trust', who: 'rufus', mood: 'calm', ask: t('What are you afraid of?', 'Čeho se bojíte?'),
      say: t('That I’ll deliver all fifty and she’ll find a scratch on the last one. Hotels pay the second half when they feel like it.', 'Že dodám všech padesát a na posledním se najde škrábanec. Hotely platí druhou půlku, až když se jim chce.'),
      then: { who: 'nora', mood: 'away', say: t('That was the old management.', 'To bylo za minulého vedení.') } },
    { id: 'r-kitchen', who: 'rufus', mood: 'away', when: 'rufusBroke', ask: t('You spent her money on another debt?', 'Vy jste jejími penězi zaplatil jiný dluh?'),
      say: t('Yes. If I hadn’t paid the first one, nobody would have ordered the second one from me. That’s how it goes round.', 'Ano. Kdybych nezaplatil ten první, nikdo by si u mě neobjednal to druhé. Takhle se to točí.'),
      then: { who: 'nora', mood: 'calm', say: t('It goes round until it stops.', 'Točí se to, dokud se to nezastaví.') } },
    { id: 'r-oak', who: 'rufus', mood: 'nervous', needs: 'oak', ask: t('The sawmill says 460. Where is double?', 'Na pile mají 460. Kde je ten dvojnásobek?'),
      say: t('… In my head. I’d worked it out wrong from the start. I was ashamed to say so.', '… U mě v hlavě. Měl jsem to špatně spočítané od začátku. Styděl jsem se to říct.'),
      then: { who: 'nora', mood: 'calm', say: t('That I could have accepted in September.', 'S tím bych se v září smířila.') } },
    { id: 'r-hidden', who: 'rufus', mood: 'away', needs: 'hidden', ask: t('This table has number 31. Where are the others?', 'Tenhle stůl má číslo 31. Kde jsou ty ostatní?'),
      say: t('In my shed. Eleven of them. I kept something in hand in case she didn’t pay.', 'U mě v kůlně. Jedenáct. Nechal jsem si něco v ruce pro případ, že nezaplatí.'),
      then: { who: 'nora', mood: 'angry', say: t('Eleven tables! I had people eating off the piano.', 'Jedenáct stolů! U mě se jedlo na klavíru.') } },
    { id: 'n-bride', who: 'nora', mood: 'away', needs: 'bride', ask: t('The bride called it off on Tuesday. What have the tables got to do with it?', 'Nevěsta to odřekla v úterý. Co s tím mají společného stoly?'),
      say: t('Nothing. I wrote the bill on Monday. And then I thought, let it be.', 'Nic. Ten účet jsem psala v pondělí. A pak jsem si řekla, ať tam zůstane.'),
      then: { who: 'rufus', mood: 'smile', say: t('So we’ve both been doing sums.', 'Takže jsme počítali oba.') } },
  ],
  parts: [
    { id: 'end', name: t('The tables', 'Stoly'), options: [
      { id: 'finish', text: t('Rufus delivers all fifty at the agreed price.', 'Rufus dodá všech padesát za dohodnutou cenu.') },
      { id: 'close', text: t('It ends here. The hotel keeps twenty, Rufus returns 6,000 nokts.', 'Tím to končí. Hotelu zůstane dvacet stolů, Rufus vrátí 6 000 noktů.') },
      { id: 'back', text: t('Everything back: tables to Rufus, 30,000 nokts to the hotel.', 'Všechno zpátky: stoly Rufusovi, 30 000 noktů hotelu.') }] },
    { id: 'wait', cls: 'three', name: t('For the delay Rufus pays', 'Za zpoždění Rufus zaplatí'), options: [{ id: 0, text: t('nothing', 'nic') }, { id: 3000, text: t('3,000', '3 000') }, { id: 15000, text: t('15,000, the wedding', '15 000, svatbu') }] },
    { id: 'money', if: (v) => v.end !== 'back', name: t('How the money will move', 'Kudy půjdou peníze'), options: [{ id: 'safe', text: t('Through your safe: nobody has to trust anybody.', 'Přes tvůj trezor: nikdo nemusí nikomu věřit.') }, { id: 'direct', text: t('Straight from hand to hand.', 'Rovnou z ruky do ruky.') }] },
  ],
  summary: (v) => { const n = v.wait + { finish: 0, close: 6000, back: 30000 }[v.end]; return n ? t(`Rufus pays the hotel ${n} nokts.`, `Rufus zaplatí hotelu ${n} noktů.`) : v.end === 'finish' ? t('Rufus goes back to the workshop.', 'Rufus jde zpátky do dílny.') : t('Nobody pays anything.', 'Nikdo neplatí nic.'); },
  reasons: [
    { id: 'rule', p: 'rule', fits: (v) => v.end !== 'close', proof: ['signed', 'oak', 'r-oak'], text: t('What was agreed counts. Whoever breaks it bears the risk.', 'Platí, co bylo dohodnuto. Kdo to poruší, nese riziko.') },
    { id: 'share', p: 'share', fits: (v) => v.end === 'close' || v.wait === 3000, proof: ['bride', 'r-trust', 'signed', 'n-bride'], text: t('Everyone answers for their own part of the damage.', 'Každý odpovídá za svůj díl škody.') },
    { id: 'cause', p: 'cause', fits: (v) => v.wait > 0 || v.end === 'back', proof: ['oak', 'hidden', 'signed'], text: t('Whoever caused the damage puts it right.', 'Kdo škodu způsobil, ten ji napraví.') },
    { id: 'honest', p: 'honest', fits: (v) => v.wait < 15000, proof: ['hidden', 'bride', 'r-hidden', 'n-bride'], text: t('Whoever hides something from the arbiter loses the benefit of the doubt.', 'Kdo rozhodci něco zatají, tomu se v pochybnostech nevěří.') },
  ],
  sound: (v, has) => (v.wait === 15000 ? !has('bride') : true) && (v.end === 'back' ? has('hidden') || has('oak') : true),
  settle(k) {
    const v = k.v, poor = k.flags.rufusBroke; k.earn(1800); const n = v.wait + { finish: 0, close: 6000, back: 30000 }[v.end]; k.vars({ sum: n });
    const over = n >= 15000 && k.appeal('pennywatch');
    if (over) { k.move('sureguard', -3); }
    else if (v.end === 'finish') {
      if (k.roll('finish') < .4 + (k.has('talk-tables') ? .15 : 0) + (v.money === 'safe' ? .22 : 0) + (k.has('hidden') ? .14 : 0) - (poor ? .22 : 0) - (v.wait === 15000 ? .2 : 0)) { k.ev('all-fifty'); k.flag('tablesDone'); k.move('people', 7); k.move('sureguard', 6); k.move('pennywatch', 4); }
      else { k.ev('shrugs'); k.move('people', -5); k.move('sureguard', -6); }
    } else if (v.end === 'close') { k.ev(v.money === 'safe' || k.roll('close') < .6 ? 'closed-fair' : 'closed-late'); k.move('sureguard', 1); k.move('people', 3); k.move('pennywatch', 2); }
    else if (poor || k.roll('back') < .55) { k.ev(poor ? 'nothing-more' : 'nothing-left'); k.flag('rufusBroke'); k.move('people', -6); k.move('sureguard', -2); k.move('pennywatch', -6); }
    else { k.ev('tables-sold'); k.move('sureguard', 5); k.move('people', 2); }
    if (v.wait === 15000 && k.has('bride') && !over) { k.ev('bride-known'); k.move('people', -6); }
    if (v.money === 'safe' && v.end === 'finish') k.ev('safe-word');
    k.ev(k.roll('truth') < .5 ? 'truth-piano' : 'truth-sum');
  },
  refuse(k) { k.ev('refused'); k.move('people', -5); k.move('sureguard', -5); },
  events: {
    'codex-overturns': { from: 'Codex', text: t('{sum} nokts do not follow from these papers. We leave twenty tables where they are and send both of them home.', '{sum} noktů z těchhle papírů nevyplývá. Dvacet stolů necháváme, kde jsou, a obě strany posíláme domů.') },
    'all-fifty': { from: t('The hotel', 'Hotel'), text: t('He brought eleven more tables in the morning and a sheet of paper with dates for the rest. We looked for a scratch and didn’t find one. We paid for the eleven on the spot. It surprised us too.', 'Ráno přivezl dalších jedenáct stolů a k nim papír, kdy bude zbytek. Hledali jsme škrábanec a nenašli. Těch jedenáct jsme zaplatili na místě. Sami jsme se divili.') },
    shrugs: { from: 'Rufus', text: t('I’ve thought it over. I’m sixty. If nobody at the hotel ever orders from me again, I’ll have to put up with it. I’m not making them.', 'Přemýšlel jsem o tom. Je mi šedesát. Jestli si u mě hotel už nikdy nic neobjedná, holt to přežiju. Dělat je nebudu.') },
    'closed-fair': { from: 'Nora', text: t('Six thousand came back. We have pushed the twenty tables further apart. The guests say it looks more expensive.', 'Šest tisíc se vrátilo. Těch dvacet stolů jsme rozestavili víc od sebe. Hosté říkají, že to vypadá dráž.') },
    'closed-late': { from: 'Nora', text: t('The first thousand has come, with a letter about the price of oak. There are five more to come. I’ll learn a lot about oak.', 'Přišla první tisícovka a k ní dopis o ceně dubu. Zbývá jich pět. O dubu se toho dozvím hodně.') },
    'nothing-more': { from: 'Rufus', text: t('Thirty thousand. The saw went for the kitchen already, so now it was the van. I have twenty tables at home and nobody to sit at them.', 'Třicet tisíc. Pila padla už na tu kuchyň, tak teď šla dodávka. Mám doma dvacet stolů a nikoho, kdo by u nich seděl.') },
    'nothing-left': { from: 'Rufus', text: t('Thirty thousand. I sold the saw. I have twenty tables at home and nobody to sit at them. There is a paper on the workshop door.', 'Třicet tisíc. Prodal jsem pilu. Mám doma dvacet stolů a nikoho, kdo by u nich seděl. Na dílně visí papír.') },
    'tables-sold': { from: t('Street News', 'Pouliční noviny'), text: t('Rufus returned the hotel’s money by the morning. He sold the twenty tables to the bar, for more. “The hotel may borrow them,” he says.', 'Rufus vrátil hotelu peníze do rána. Těch dvacet stolů prodal baru, dráž. „Hotel si je může půjčit,“ říká.') },
    'bride-known': { from: t('Street News', 'Pouliční noviny'), text: t('The carpenter is paying for a wedding that the bride called off. The arbiter had it in writing.', 'Truhlář platí svatbu, kterou odřekla nevěsta. V kanceláři to leželo černé na bílém.') },
    'safe-word': { from: t('The postman', 'Listonoš'), text: t('They say on the street that the safest place for money is with you. Think about whether you want people to say that.', 'V ulici se říká, že peníze jsou nejjistější u vás. Rozmyslete si, jestli chcete, aby se to říkalo.') },
    'truth-piano': { late: true, from: t('A guest from the hotel', 'Host z hotelu'), text: t('We ate off the piano. It was the best evening of the whole stay. Please don’t tell the management.', 'Jedli jsme na klavíru. Byl to nejlepší večer z celého pobytu. Neříkejte to vedení.') },
    'truth-sum': { late: true, from: t('The sawmill', 'Pila'), text: t('Rufus asked us in September whether we’d take the oak back. Even then he knew that he had counted it wrong.', 'Rufus se nás už v září ptal, jestli bychom ten dub nevzali zpátky. Už tehdy věděl, že se přepočítal.') },
    refused: { from: 'Nora', text: t('Nobody judged it, so we divided it ourselves. I have twenty tables, he has thirty thousand, and we don’t greet each other. I expect that’s cheaper than Libra.', 'Nikdo to nerozsoudil, tak jsme si to rozdělili sami. Já mám dvacet stolů, on třicet tisíc a nezdravíme se. Asi je to levnější než Libra.') },
  },
};
