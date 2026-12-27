// Case: two hundred a month. The strongest one on the street sells the promise that nothing will happen, and the arbiter's own door is on the list.
const t = (en, cs) => ({ en, cs });
export default {
  id: 'tax', day: 14, place: 'office', maxQuestions: 3, fee: 1200, echo: 'door', title: t('Two hundred a month', 'Dvě stě měsíčně'), seats: ['iris', 'magnus'],
  about: t('For 200 marks a month Ironhold promises that nothing will happen to you. Whoever doesn’t pay tends to have something happen. The street has collected your fee in a hat.', 'Ironhold za 200 marek měsíčně slibuje, že se vám nic nestane. Kdo neplatí, tomu se obvykle něco stane. Na tvoji odměnu se ulice složila do klobouku.'),
  wants: { iris: t('it to stop, and the money back', 'aby to skončilo a peníze se vrátily'), magnus: t('to be left to sell what people buy', 'prodávat to, co lidé kupují') },
  arrival: [
    { who: 'iris', mood: 'nervous', puts: 'sticker', say: t('I’ve paid Ironhold for nine years so that they protect me. Now I’m to pay them so that they don’t do anything. I asked what the difference was. He said two hundred marks.', 'Devět let platím Ironholdu, aby mě chránil. Teď mám platit, aby mi nic neudělal. Ptala jsem se, jaký je v tom rozdíl. Prý dvě stě marek.') },
    { who: 'magnus', mood: 'smile', puts: 'envelope', say: t('It’s a voluntary service. People sleep better. I don’t know a single one who would complain that nothing happened to them.', 'Je to dobrovolná služba. Lidé líp spí. Neznám nikoho, kdo by si stěžoval, že se mu nic nestalo.') },
    { who: 'magnus', mood: 'calm', when: ['racket', 'unjudged'], say: t('We used to offer it to a few people. Since Thursday we offer it to everybody. Nobody wanted to judge us, not even you. So we had to decide ourselves what we may do.', 'Dřív jsme ji nabízeli pár lidem. Od čtvrtka ji nabízíme všem. Soudit nás nikdo nechtěl, ani vy. Tak jsme si museli sami rozhodnout, co smíme.') },
    { who: 'magnus', mood: 'calm', when: ['racket', '!unjudged'], say: t('We used to offer it to a few people. Since Thursday we offer it to everybody. After your last verdict on us, by the way. When nobody can tell us what to do, one has to find something to do.', 'Dřív jsme ji nabízeli pár lidem. Od čtvrtka ji nabízíme všem. Mimochodem po vašem posledním verdiktu o nás. Když nám nikdo nemůže nic nařídit, musíme si práci najít sami.') },
    { who: 'magnus', mood: 'angry', when: 'boycott', say: t('The day before yesterday we lost eleven shops because of you. What did you think we’d live on?', 'Předevčírem jsme kvůli vám přišli o jedenáct obchodů. Z čeho jste mysleli, že budeme žít?') },
    { who: 'iris', mood: 'smile', when: 'archiveOpen', say: t('People have read your binder. That’s why they put money in the hat. Even those who lost with you.', 'Lidi četli ten váš šanon. Proto dali do klobouku. I ti, co u vás prohráli.') },
    { who: 'iris', mood: 'away', say: t('Look at your own doorframe before you start. I didn’t want to be the one to tell you.', 'Než začnete, podívejte se na futra u vlastních dveří. Nechtěla jsem být ta, kdo vám to řekne.') },
  ],
  terms: t('Ironhold is stronger than all the others here and it doesn’t have to listen to anybody. Whatever you write will hold only if somebody else holds it with you.', 'Ironhold je silnější než všichni ostatní a poslouchat nemusí nikoho. Ať napíšeš cokoli, bude to držet jen tehdy, když to s tebou podrží někdo další.'),
  documents: [
    { id: 'frame', at: [26, 64], spot: t('Your doorframe', 'Futra u dveří'), title: t('A sticker on your own doorframe', 'Nálepka na tvých vlastních futrech'), rows: [
      t('A small red tower. Under it in pencil: [[paid|landlord, paid until January]].', 'Malá červená věž. Pod ní tužkou: [[paid|domácí, zaplaceno do ledna]].'), t('Nobody told you.', 'Nikdo ti to neřekl.')] },
    { id: 'leaflet', by: 'magnus', title: t('Leaflet: Peace of mind', 'Leták: Klid'), rows: [
      t('200 marks a month and nothing happens to you. [[choice|Nobody has to buy it]].', '200 marek měsíčně a nic se vám nestane. [[choice|Nikdo si ho kupovat nemusí]].'), t('[[kids|We have nothing to do with the broken windows. Kids.]]', '[[kids|S rozbitými okny nemáme nic společného. To děti.]]')] },
    { id: 'map', by: 'iris', title: t('Iris’s map of the street', 'Irisina mapa ulice'), rows: [
      t('Six doors without a sticker. [[six|Six broken windows, each within a week of saying no]].', 'Šestery dveře bez nálepky. [[six|Šest rozbitých oken, každé do týdne po odmítnutí]].'), t('[[all|All thirty-one shops want it to end]].', '[[all|Všech jednatřicet obchodů chce, aby to skončilo]].'),
      t('One flat on the map is crossed out: number 3. Next to it Iris has written: nobody.', 'Jeden byt je na mapě škrtnutý: číslo 3. Iris k němu připsala: nikdo.')] },
    { id: 'contracts', by: 'magnus', title: t('Signed contracts', 'Podepsané smlouvy'), rows: [
      t('Twenty-five customers. [[again|Nineteen signed again last week, for a whole year]].', 'Pětadvacet zákazníků. [[again|Devatenáct podepsalo minulý týden znovu, na celý rok]].')] },
    { id: 'orders', when: 'irisWeb', title: t('Orders from Iris’s page', 'Objednávky z Irisiny stránky'), rows: [
      t('Under “message for the baker” forty-one people wrote what they pay and to whom. Nobody asked them. Nobody signed.', 'Do kolonky „vzkaz pro cukrárnu“ napsalo jednačtyřicet lidí, kolik platí a komu. Nikdo se jich neptal. Nikdo se nepodepsal.')] },
    { id: 'river', when: ['otisCame'], title: t('A page from behind the fence', 'List zpoza plotu'), rows: [
      t('“They came to me as well. I told them no. I have no window on the street. Otis.”', '„U mě byli taky. Řekl jsem ne. Okno do ulice nemám. Otis.“')] },
    { id: 'rota', paid: 1000, sale: t('Somebody left an envelope with the postman: a sheet from Ironhold’s rota. 1,000 marks and nobody will hear of it.', 'Někdo nechal u listonoše obálku s listem ze služeb Ironholdu. 1 000 marek a nikdo se o tom nedozví.'), title: t('Sheet from Ironhold’s rota', 'List ze služeb Ironholdu'), rows: [
      t('Tuesday: laundry. Wednesday: news stand. [[brick|Bring your own brick]].', 'Úterý: prádelna. Středa: trafika. [[brick|Cihlu s sebou]].')] },
    { id: 'umbrella', title: t('Letter from Sureguard', 'Dopis od Sureguardu'), rows: [
      t('We are ready to stand in front of every door on Third Street, together with Pennywatch, day and night. From 220 marks a month.', 'Jsme připraveni stát před každými dveřmi na Třetí ulici, spolu s Pennywatchem, ve dne v noci. Od 220 marek měsíčně.')] },
  ],
  links: [
    { id: 'free', against: 'magnus', a: 'choice', b: 'six', text: t('Nobody has to buy it. The six who didn’t have a broken window.', 'Nikdo nemusí. Těch šest, kdo si ho nekoupili, má rozbité okno.') },
    { id: 'silent', against: 'iris', a: 'all', b: 'again', text: t('Iris speaks for all thirty-one. Nineteen of them have just signed for another year.', 'Iris mluví za všech jednatřicet. Devatenáct z nich právě podepsalo na další rok.') },
    { id: 'yours', against: null, a: 'choice', b: 'paid', text: t('You have a sticker too. Somebody has been paying for your peace, and you didn’t know.', 'Nálepku máš taky. Někdo platí za tvůj klid a ty o tom nevíš.') },
    { id: 'bricks', against: 'magnus', a: 'kids', b: 'brick', text: t('It wasn’t kids. It was on the rota.', 'Nebyly to děti. Bylo to v rozpisu služeb.') },
  ],
  questions: [
    { id: 'm-stop', who: 'magnus', mood: 'calm', ask: t('What would you do if I told you to stop?', 'Co uděláte, když vám řeknu, ať přestanete?'),
      say: t('I’d read it. I like how you write. And then I’d look out of the window to see how many people are standing behind you.', 'Přečtu si to. Píšete pěkně. A pak se podívám z okna, kolik lidí za vámi stojí.'),
      then: { who: 'iris', mood: 'nervous', say: t('That depends on what you write.', 'To bude záležet na tom, co napíšete.') } },
    { id: 'i-other', who: 'iris', mood: 'calm', ask: t('Would you leave Ironhold?', 'Odešla byste od Ironholdu?'),
      say: t('To Sureguard, for 220? So that in nine years I sit here again and only the sign on the door is different?', 'K Sureguardu, za 220? Abych tu za devět let seděla znovu a jen na dveřích byl jiný znak?'),
      then: { who: 'magnus', mood: 'smile', say: t('You see. She understands business.', 'Vidíte. Ta rozumí obchodu.') } },
    { id: 'm-racket', who: 'magnus', mood: 'smile', when: ['racket', '!unjudged'], ask: t('It began on Thursday, when you didn’t accept my verdict.', 'Začalo to ve čtvrtek, když jste neuznali můj verdikt.'),
      say: t('It didn’t begin. It only became visible. Did you really think they paid us before because they liked us?', 'Nezačalo. Jen to začalo být vidět. Vy jste si mysleli, že nám dřív platili z lásky?'),
      then: { who: 'iris', mood: 'away', say: t('I did think so. Nine years.', 'Já si to myslela. Devět let.') } },
    { id: 'm-free', who: 'magnus', mood: 'away', needs: 'free', ask: t('Six people said no. Six windows. What a coincidence.', 'Šest lidí řeklo ne. Šest oken. Taková náhoda.'),
      say: t('People without protection are at risk. That’s precisely what we’ve been telling them.', 'Lidé bez ochrany jsou v nebezpečí. Přesně to jim celou dobu říkáme.'),
      then: { who: 'iris', mood: 'angry', say: t('From you!', 'Od vás!') } },
    { id: 'i-silent', who: 'iris', mood: 'nervous', needs: 'silent', ask: t('Nineteen of them signed again. Do they know that you’re speaking for them?', 'Devatenáct jich podepsalo znovu. Vědí, že mluvíte za ně?'),
      say: t('They put money in the hat and signed on the same day. Both with the same pen. I can’t be angry with them.', 'Dali do klobouku a podepsali ve stejný den. Obojí stejnou propiskou. Nemůžu se na ně zlobit.'),
      then: { who: 'magnus', mood: 'calm', say: t('A signature is a signature.', 'Podpis je podpis.') } },
    { id: 'm-yours', who: 'magnus', mood: 'smile', needs: 'yours', ask: t('Who pays for the sticker on my door?', 'Kdo platí za tu nálepku na mých dveřích?'),
      say: t('Your landlord. A cautious man. He’s added it to your rent, I think you just haven’t read the last letter.', 'Váš domácí. Opatrný člověk. Připočítal si to k nájmu, jen jste asi nečetli jeho poslední dopis.'),
      then: { who: 'iris', mood: 'away', say: t('That’s how all of us found out.', 'Takhle jsme na to přišli všichni.') } },
    { id: 'm-bricks', who: 'magnus', mood: 'nervous', needs: 'bricks', ask: t('“Bring your own brick.” Whose handwriting is that?', '„Cihlu s sebou.“ Čí je to písmo?'),
      say: t('… You know, at first we did it so that people would see what can happen. And then it turned out that it was the only thing they paid for.', '… Víte, nejdřív to bylo proto, aby lidé viděli, co se může stát. A pak se ukázalo, že za nic jiného neplatí.'),
      then: { who: 'iris', mood: 'calm', say: t('Will you write that down? I’d like to have it on the wall.', 'Napíšete to tam? Chci to mít na zdi.') } },
  ],
  offer: { who: 'magnus', mood: 'smile', aside: t('Iris has gone down to open the café. He has stayed sitting.', 'Iris šla otevřít kavárnu. On zůstal sedět.'),
    say: t('Nobody will ever ring at your door. We have crossed you off, as a courtesy. It has nothing to do with today. It’s only that crossing out is work, and so is writing in.', 'U vás nikdo nikdy nezazvoní. Škrtli jsme vás, ze slušnosti. S dneškem to nesouvisí. Jen že škrtání je práce a připisování taky.'),
    options: { later: t('Thank you.', 'Děkuju.'), no: t('Write me back in.', 'Připište mě zpátky.'), tell: t('I’ll add that sentence to the verdict.', 'Tu větu přidám do verdiktu.') } },
  parts: [
    { id: 'ruling', name: t('Peace of mind for 200', 'Klid za 200'), options: [
      { id: 'stop', text: t('ends today. Ironhold returns what it has collected.', 'dneškem končí. Ironhold vrátí, co vybral.') }, { id: 'free', text: t('may be sold. But Ironhold pays for every window broken at those who say no.', 'se prodávat smí. Ale za každé okno, které se rozbije těm, kdo odmítnou, zaplatí Ironhold.') },
      { id: 'legal', text: t('is a contract like any other. Whoever signed, pays.', 'je smlouva jako každá jiná. Kdo podepsal, platí.') }] },
    { id: 'force', if: (v) => v.ruling !== 'legal', name: t('Who will hold it', 'Kdo to udrží'), options: [
      { id: 'boycott', text: t('The street: nobody buys from Ironhold and nobody sells to it.', 'Ulice: nikdo od Ironholdu nic nekoupí a nic mu neprodá.') }, { id: 'agencies', text: t('Sureguard and Pennywatch stand in front of the doors together.', 'Sureguard a Pennywatch se spolu postaví před dveře.') }, { id: 'paper', text: t('Only the verdict on your door.', 'Jen verdikt na tvých dveřích.') }] },
    { id: 'name', if: (v) => v.ruling !== 'legal', name: t('What you call it in the verdict', 'Jak tomu ve verdiktu budeš říkat'), options: [{ id: 'racket', text: t('Extortion', 'Výpalné') }, { id: 'service', text: t('A service', 'Služba') }, { id: 'tax', text: t('A tax', 'Daň') }] },
  ],
  summary: (v) => ({ stop: t('Ironhold stops and returns the money.', 'Ironhold přestane a vrátí peníze.'), free: t('Peace may be sold, bricks may not.', 'Klid se prodávat smí, cihly ne.'), legal: t('The contracts hold.', 'Smlouvy platí.') })[v.ruling],
  reasons: [
    { id: 'consent', p: 'consent', fits: (v) => v.ruling !== 'legal', proof: ['free', 'm-free', 'bricks', 'i-silent'], text: t('A yes said out of fear is not a yes.', 'Ano řečené ze strachu není ano.') },
    { id: 'equal', p: 'equal', fits: (v) => v.ruling !== 'legal' && v.name !== 'service', proof: ['free', 'yours', 'bricks', 'm-yours'], text: t('An agency answers like anybody else. The strongest one first.', 'Agentura odpovídá jako kdokoli jiný. Ta nejsilnější první.') },
    { id: 'rule', p: 'rule', fits: (v) => v.ruling === 'legal' || (v.ruling === 'free' && v.name !== 'racket'), proof: ['silent', 'contracts', 'i-silent'], text: t('A signature holds. If fear cancelled it, no contract would.', 'Podpis platí. Kdyby ho rušil strach, neplatila by žádná smlouva.') },
    { id: 'deter', p: 'deter', fits: (v) => v.ruling !== 'legal' && v.force !== 'paper', proof: ['bricks', 'm-bricks', 'm-stop', 'free'], text: t('Force stops only when it no longer pays.', 'Síla přestane, až když se nevyplatí.') },
  ],
  sound: (v, has) => (v.ruling === 'legal' ? !has('free') && !has('bricks') : v.ruling === 'stop' ? has('free') || has('bricks') : true),
  settle(k) {
    const v = k.v, tr = k.trust, f = k.flags; k.earn(1200); k.flag('racket', false); k.flag('boycott', false); k.flag('pact', false);
    if (v.ruling === 'legal') { k.ev('legal'); k.flag('racket'); k.move('ironhold', 10); k.move('people', -10); k.move('sureguard', -4); }
    else {
      const odds = .34 + .07 * k.why.points + (f.archiveOpen ? .06 : 0) + (k.has('bricks') ? .1 : 0) + (f.irisWeb ? .06 : 0)
        + (v.force === 'boycott' ? (tr.people - 50) / 90 : v.force === 'agencies' ? (tr.sureguard + tr.pennywatch - 96) / 130 : -.2 + (tr.ironhold - 45) / 160) - (v.ruling === 'stop' ? .08 : 0);
      if (k.roll('hold') < odds) {
        if (v.force === 'boycott') { k.ev('street-holds'); k.flag('boycott'); k.move('people', 9); k.move('ironhold', -14); }
        else if (v.force === 'agencies') { k.ev('pact'); k.flag('pact'); k.move('people', 4); k.move('sureguard', 9); k.move('pennywatch', 6); k.move('ironhold', -10); }
        else { k.ev('paper-holds'); k.move('people', 9); k.move('ironhold', -6); }
      } else { k.flag('racket'); k.ev(v.force === 'boycott' ? 'street-breaks' : v.force === 'agencies' ? 'pact-breaks' : 'paper-rain'); k.move('people', -5); k.move('ironhold', -3); }
    }
    if (v.name) k.ev({ racket: 'word-racket', service: 'word-service', tax: 'word-tax' }[v.name]);
    if (k.offer === 'later') { k.flag('bound'); k.ev('spared'); k.move('people', -5); k.move('ironhold', 4); }
    if (k.offer === 'no') { k.ev('ring'); k.move('people', 3); }
    if (k.offer === 'tell') { k.ev('sentence'); k.move('people', 6); k.move('ironhold', -6); }
    k.ev(k.roll('truth') < .5 ? 'truth-silas' : 'truth-hat');
  },
  refuse(k) { k.ev('refused'); k.flag('racket'); k.flag('boycott', false); k.move('people', -12); },
  events: {
    legal: { from: 'Ironhold', text: t('We thank you for a clear word. We have had your verdict framed and it hangs where people sign.', 'Děkujeme za jasné slovo. Váš verdikt jsme dali zarámovat a visí tam, kde se podepisuje.') },
    'street-holds': { from: t('Street News', 'Pouliční noviny'), text: t('All day nobody sold Ironhold as much as a roll. In the evening two men went from door to door and scraped the stickers off. They used their nails.', 'Celý den neprodal Ironholdu nikdo ani rohlík. Večer chodili dva chlapi od dveří ke dveřím a seškrabávali nálepky. Nehtem.') },
    'street-breaks': { from: 'Iris', text: t('We held out until noon. Then the laundry opened for them, because it has children. At two the baker. I don’t blame anybody. I opened at five.', 'Vydrželi jsme do poledne. Pak jim otevřela prádelna, má děti. Ve dvě pekař. Nikomu to nevyčítám. Já otevřela v pět.') },
    pact: { from: 'Sureguard', text: t('We are standing in front of thirty-one doors. Ironhold is standing across the road. Nothing is happening. We enclose the first bill.', 'Stojíme před jednatřiceti dveřmi. Ironhold stojí naproti. Nic se neděje. Přikládáme první účet.') },
    'pact-breaks': { from: 'Pennywatch', text: t('Sureguard and Ironhold are having dinner together. We weren’t invited. We’re standing in front of the doors alone, with one bicycle. We’re going home.', 'Sureguard a Ironhold spolu večeří. Nás nepozvali. Stojíme před dveřmi sami, s jedním kolem. Jdeme domů.') },
    'paper-holds': { from: 'Magnus', text: t('I looked out of the window, as I told you. There were more of them than I had thought. We’re discontinuing the service for lack of interest.', 'Podíval jsem se z okna, jak jsem říkal. Bylo jich víc, než jsem čekal. Službu pro nezájem končíme.') },
    'paper-rain': { from: t('The postman', 'Listonoš'), text: t('Your verdict hung on the door for two hours. Then it got wet. People had read it, I saw them. And then they went to pay.', 'Váš verdikt visel na dveřích dvě hodiny. Pak zmokl. Lidi ho četli, viděl jsem je. A pak šli zaplatit.') },
    'word-racket': { from: t('Street News', 'Pouliční noviny'), text: t('Extortion. Everybody had been saying it for months. It’s different when it’s written down.', 'Výpalné. Všichni to říkali celé měsíce. Napsané je to něco jiného.') },
    'word-service': { from: 'Magnus', text: t('A service. Thank you for that word. You have no idea how much a word can do.', 'Služba. Za to slovo děkuju. Netušíte, co jedno slovo dokáže.') },
    'word-tax': { from: t('The neighbour above', 'Soused z patra'), text: t('A tax! My grandfather used to use that word. He said that he paid it all his life and that at least there was a road for it.', 'Daň! To slovo říkával děda. Prý ji platil celý život a aspoň za to byla silnice.') },
    spared: { from: 'Ironhold', text: t('You remain crossed off. We only wanted you to have it in writing.', 'Zůstáváte škrtnutí. Jen jsme chtěli, abyste to měli písemně.') },
    ring: { from: 'Magnus', text: t('We have written you in. Somebody will ring tomorrow. You needn’t get up.', 'Připsali jsme vás. Zítra někdo zazvoní. Vstávat nemusíte.') },
    sentence: { from: t('Street News', 'Pouliční noviny'), text: t('“Crossing out is work, and so is writing in.” Somebody has painted it on the wall opposite Ironhold. It’s the most read sentence of the year.', '„Škrtání je práce a připisování taky.“ Někdo to napsal na zeď naproti Ironholdu. Je to nejčtenější věta roku.') },
    'truth-silas': { late: true, from: t('No signature', 'Bez podpisu'), text: t('The one who had your desk before you got the same offer. He said thank you. That’s why he had it so quiet up there for thirty years.', 'Ten, kdo měl váš stůl před vámi, dostal stejnou nabídku. Poděkoval. Proto tam měl třicet let takový klid.') },
    'truth-hat': { late: true, from: 'Iris', text: t('I counted the hat again. Two hundred marks in it were from Magnus. In one note, folded into four.', 'Přepočítala jsem ještě ten klobouk. Dvě stě marek v něm bylo od Magnuse. V jedné bankovce, složené na čtyřikrát.') },
    refused: { from: 'Iris', text: t('I gave the people back what they had put in the hat. Everybody took it. Most of them went straight across the road with it.', 'Vrátila jsem lidem, co dali do klobouku. Vzali si to všichni. Většina s tím šla rovnou přes ulici.') },
  },
};
