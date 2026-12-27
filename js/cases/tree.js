// Case: the cherry tree. Nobody did anything to anybody; two people only live too close to each other.
const t = (en, cs) => ({ en, cs });
export default {
  id: 'tree', day: 11, place: 'yard', maxQuestions: 3, fee: 1000, echo: 'parking', title: t('The cherry tree', 'Třešeň'), seats: ['theo', 'iris'],
  about: t('Behind the café stands an old cherry tree. Theo wants it cut down, because its roots lift his paving and its branches take his light. Iris won’t let anybody touch it.', 'Za kavárnou stojí stará třešeň. Theo ji chce pokácet, protože mu kořeny zvedají dlažbu a větve berou světlo. Iris na ni nedá sáhnout.'),
  wants: { theo: t('the tree cut and 6,000 nokts for the paving', 'pokácet strom a 6 000 noktů za dlažbu'), iris: t('the tree to stay as it is', 'aby strom zůstal, jak je') },
  arrival: [
    { who: 'theo', mood: 'calm', puts: 'branch', say: t('This hit my window at four in the morning. I thought somebody was breaking in.', 'Tohle mi ve čtyři ráno bouchlo do okna. Myslel jsem, že se ke mně někdo dobývá.') },
    { who: 'iris', mood: 'angry', say: t('It’s a tree. There’s a storm. Trees move in a storm.', 'Je to strom. Je bouřka. V bouřce se stromy hýbou.') },
    { who: 'theo', mood: 'smile', when: 'theoPaid', say: t('With the car I was wrong and I paid. So this time let’s look at what is on whose side of the line.', 'S tím autem jsem byl v neprávu a zaplatil jsem. Tak se teď podívejme, co je na čí straně čáry.') },
    { who: 'iris', mood: 'away', when: 'irisShut', say: t('First my car, then the window, now the tree. One day I’ll come in the morning and there’ll be only the sign left of me.', 'Nejdřív auto, pak výloha, teď strom. Jednou ráno přijdu a zbude po mně jen cedule.') },
    { who: 'iris', mood: 'nervous', puts: 'jam', say: t('Forty jars a year. Half the street has it on its bread. He does too, ask him.', 'Čtyřicet sklenic ročně. Půl ulice ji má na chlebu. On taky, zeptejte se ho.') },
  ],
  terms: t('Nobody has harmed anybody on purpose. In some streets people agree on rules for things like this in advance. Here there is one old sheet of paper, and nobody knows whether it still holds.', 'Nikdo nikomu neublížil schválně. Někde mají na takové věci pravidla dohodnutá předem. Tady je jeden starý papír a nikdo neví, jestli ještě platí.'),
  documents: [
    { id: 'rules', title: t('Rules of the yard', 'Pravidla dvora'), rows: [
      t('Signed by all the neighbours, [[since|in 1961]].', 'Podepsali všichni sousedé, [[since|1961]].'), t('A tree stands at least [[far|two metres from a wall]].', 'Strom stojí nejmíň [[far|dva metry od zdi]].')] },
    { id: 'trunk', at: [96, 74], spot: t('The trunk', 'Kmen'), title: t('A tin plate on the trunk', 'Plíšek na kmeni'), rows: [
      t('[[planted|Planted 1952]]. A heart and two letters, grown over by bark.', '[[planted|Zasazeno 1952]]. Srdce a dvě písmena zarostlá kůrou.'), t('From the trunk to Theo’s wall: [[near|one metre twenty]].', 'Od kmene k Theově zdi: [[near|metr dvacet]].'),
      t('On the lowest branch a lamp hangs on a wire. It’s out. Theo thought it was Iris’s. Iris thought it was Theo’s.', 'Na spodní větvi visí na drátě lampa. Nesvítí. Theo si myslel, že je Irisina. Iris si myslela, že je Theova.')] },
    { id: 'paving', at: [318, 120], spot: t('The lifted paving', 'Zvednutá dlažba'), title: t('Under the lifted stones', 'Pod zvednutou dlažbou'), rows: [
      t('Wet sand and [[pipe|a cracked drain pipe]]. The nearest root is as thin as a finger.', 'Mokrý písek a [[pipe|prasklá trubka od okapu]]. Nejbližší kořen je tenký jako prst.')] },
    { id: 'bill', by: 'theo', title: t('Theo’s bill', 'Theův účet'), rows: [
      t('New paving, [[roots|lifted by the roots]]: 6,000.', 'Nová dlažba, [[roots|zvedly ji kořeny]]: 6 000.'), t('“[[rotten|The tree is rotten and will fall]].”', '„[[rotten|Strom je shnilý a spadne]].“')] },
    { id: 'iris', by: 'iris', title: t('What Iris wrote', 'Co napsala Iris'), rows: [
      t('“In fifty years [[never|it has never dropped as much as a twig on anybody]].”', '„Za padesát let [[never|z něj na nikoho nespadla ani větvička]].“')] },
    { id: 'repair', by: 'theo', title: t('Bill from the glazier', 'Účet od sklenáře'), rows: [
      t('Theo’s window, [[branch|broken by a branch, two years ago]]: 700.', 'Theovo okno, [[branch|rozbila ho větev, před dvěma lety]]: 700.')] },
    { id: 'gardener', paid: 500, sale: t('A gardener from the park will come and knock on the trunk. 500 nokts.', 'Zahradník z parku přijde a poklepe na kmen. 500 noktů.'), title: t('What the gardener says', 'Co říká zahradník'), rows: [
      t('[[sound|Sound to the core]]. If two big branches come off, it will stand for another thirty years.', '[[sound|Zdravý až do dřeně]]. Když se uříznou dvě velké větve, vydrží dalších třicet let.')] },
  ],
  links: [
    { id: 'close', against: 'iris', a: 'far', b: 'near', text: t('The rules say two metres. The tree stands at one metre twenty.', 'Podle pravidel dva metry. Strom stojí metr dvacet od zdi.') },
    { id: 'older', against: 'theo', a: 'since', b: 'planted', text: t('The tree was already standing here when the neighbours signed the rules.', 'Když sousedé ta pravidla podepsali, strom už tu stál.') },
    { id: 'drain', against: 'theo', a: 'roots', b: 'pipe', text: t('It isn’t roots under the paving. It’s Theo’s own cracked drain.', 'Pod dlažbou nejsou kořeny, ale Theův vlastní prasklý okap.') },
    { id: 'fell', against: 'iris', a: 'never', b: 'branch', text: t('Not even a twig, writes Iris. The glazier remembers a branch.', 'Ani větvička, píše Iris. Sklenář si jednu větev pamatuje.') },
    { id: 'healthy', against: 'theo', a: 'rotten', b: 'sound', text: t('Theo says it’s rotten. The gardener knocked on it: it’s sound.', 'Podle Thea je shnilý. Zahradník na něj poklepal: je zdravý.') },
  ],
  questions: [
    { id: 't-now', who: 'theo', mood: 'away', ask: t('You’ve lived here for years. Why now?', 'Bydlíte tu roky. Proč zrovna teď?'),
      say: t('I used to come home when it was dark. Now I work here. I have the lamp on at noon in June.', 'Dřív jsem chodil domů za tmy. Teď tu pracuju. V červnu v poledne svítím.'),
      then: { who: 'iris', mood: 'away', say: t('You could have said so. You only ever sent me a bill.', 'To jste mohl říct. Vy jste mi poslal jen účet.') } },
    { id: 'i-tree', who: 'iris', mood: 'smile', ask: t('What is the tree to you?', 'Co pro vás ten strom znamená?'),
      say: t('My grandparents planted it when they opened. Everything else here has been replaced. The door, the roof, me.', 'Zasadili ho prarodiče, když otevírali. Všechno ostatní už se tu vyměnilo. Dveře, střecha, já.'),
      then: { who: 'theo', mood: 'calm', say: t('I didn’t know that.', 'To jsem nevěděl.') } },
    { id: 'i-close', who: 'iris', mood: 'calm', needs: 'close', ask: t('Did you know about the two metres?', 'Věděla jste o těch dvou metrech?'),
      say: t('Yes. It says there as well that nobody may beat carpets on Sunday. Should I report somebody?', 'Ano. Je tam taky, že se v neděli nesmí klepat koberce. Mám na někoho něco podat?'),
      then: { who: 'theo', mood: 'angry', say: t('So we keep only the rules that suit us.', 'Takže platí jen ta pravidla, která se hodí.') } },
    { id: 't-drain', who: 'theo', mood: 'nervous', needs: 'drain', ask: t('Under the stones there’s a cracked drain. Is it yours?', 'Pod dlažbou je prasklý okap. Je váš?'),
      say: t('It… is. Then the bill isn’t right. The light is, though.', 'To… je. Tak ten účet nesedí. Ale to světlo ano.'),
      then: { who: 'iris', mood: 'smile', say: t('You’re the one who works with numbers.', 'A že vy jste ten přes čísla.') } },
    { id: 'i-fell', who: 'iris', mood: 'caught', needs: 'fell', ask: t('Two years ago a branch broke his window.', 'Před dvěma lety mu větev rozbila okno.'),
      say: t('… I forgot about that. I took him a jar over and thought we were even.', '… Na to jsem zapomněla. Zanesla jsem mu sklenici a myslela, že jsme vyrovnaní.'),
      then: { who: 'theo', mood: 'smile', say: t('It was good jam. The window was seven hundred.', 'Byla to dobrá marmeláda. Okno stálo sedm set.') } },
    { id: 't-rotten', who: 'theo', mood: 'away', needs: 'healthy', ask: t('The tree is healthy. Why did you write that it would fall?', 'Strom je zdravý. Proč jste napsal, že spadne?'),
      say: t('Because “it’s dark at my place” doesn’t sound like a reason to anybody.', 'Protože „mám doma tmu“ nikomu nepřijde jako důvod.'),
      then: { who: 'iris', mood: 'calm', say: t('It does to me.', 'Mně ano.') } },
  ],
  parts: [
    { id: 'tree', cls: 'three', name: t('The tree', 'Strom'), options: [{ id: 'cut', text: t('comes down', 'půjde k zemi') }, { id: 'prune', text: t('loses its two big branches', 'přijde o dvě velké větve') }, { id: 'stay', text: t('stays as it is', 'zůstane, jak je') }] },
    { id: 'pays', cls: 'three', name: t('Iris pays Theo', 'Iris zaplatí Theovi'), options: [{ id: 0, text: t('nothing', 'nic') }, { id: 700, text: t('700, the window', '700, za okno') }, { id: 6000, text: t('6,000, the paving', '6 000, za dlažbu') }] },
    { id: 'rules', name: t('And from now on', 'A od teďka'), options: [
      { id: 'old', text: t('The rules of 1961 hold, for new trees and old.', 'Platí pravidla z roku 1961, pro nové stromy i staré.') }, { id: 'new', text: t('Both sit down and write new ones.', 'Oba si sednou a napíšou nová.') }, { id: 'none', text: t('No rules. Neighbours have to manage by themselves.', 'Žádná pravidla. Sousedé si to musí vyříkat.') }] },
  ],
  summary: (v) => ({ cut: t('The cherry tree comes down.', 'Třešeň půjde k zemi.'), prune: t('The cherry tree is pruned.', 'Třešeň se prořeže.'), stay: t('The cherry tree stays.', 'Třešeň zůstane.') })[v.tree],
  reasons: [
    { id: 'rule', p: 'rule', fits: (v) => v.rules !== 'none' && (v.tree !== 'stay' || v.rules === 'new'), proof: ['close', 'i-close', 'rules'], text: t('What was agreed counts, even when it no longer suits.', 'Platí, co bylo dohodnuto, i když se to už nehodí.') },
    { id: 'first', p: 'first', fits: (v) => v.tree !== 'cut' && v.rules !== 'old', proof: ['older', 'i-tree'], text: t('What stood here first has a right to stand.', 'Co tu stálo dřív, má právo stát.') },
    { id: 'share', p: 'share', fits: (v) => v.tree === 'prune' || v.pays === 700, proof: ['fell', 't-now', 'gardener', 'i-fell'], text: t('Neighbours each give up a piece, so that both can live there.', 'Každý soused kousek ustoupí, aby tam mohli žít oba.') },
    { id: 'cause', p: 'cause', fits: (v) => (v.pays === 700 || v.tree === 'cut') && v.pays !== 6000, proof: ['fell', 'drain', 'repair'], text: t('You pay for the damage, not for being in the way.', 'Platí se za škodu, ne za to, že někdo překáží.') },
  ],
  sound: (v, has) => (v.pays === 6000 ? !has('drain') : true) && (v.tree === 'cut' ? !has('healthy') && !has('older') : true),
  settle(k) {
    const v = k.v; k.earn(1000);
    if (v.tree === 'cut') { k.flag('treeCut'); k.flag('irisThanks', false); k.ev('cut'); k.move('people', -6); k.move('sureguard', 5); k.move('ironhold', -5); }
    if (v.tree === 'stay') { k.flag('treeStays'); k.ev(k.roll('stay') < .5 ? 'stay-moves' : 'stay-lamp'); k.move('sureguard', -5); k.move('ironhold', 3); k.move('people', 1); }
    if (v.tree === 'prune') { k.flag('treeStays'); if (k.roll('prune') < .7) { k.ev('pruned'); k.move('people', 6); k.move('sureguard', 3); k.move('ironhold', 1); } else { k.ev('pruned-badly'); k.move('people', -2); k.move('ironhold', -3); } }
    if (v.pays === 6000) { if (k.has('drain')) { k.ev('drain-known'); k.move('people', -6); } else k.ev('paver'); }
    if (v.pays === 0 && k.has('fell')) k.ev('window-unpaid');
    if (v.pays === 700) k.ev('jar');
    if (v.rules === 'new') { k.ev(k.roll('rules') < (k.has('talk-tree') ? .85 : .5) ? 'new-rules' : 'new-quarrel'); k.move('people', k.roll('rules') < (k.has('talk-tree') ? .85 : .5) ? 4 : -2); }
    if (v.rules === 'old') { k.ev('carpets'); k.move('people', -3); }
    k.ev(v.tree === 'cut' ? (k.roll('truth') < .5 ? 'truth-heart' : 'truth-light') : k.roll('truth') < .5 ? 'truth-letters' : 'truth-light2');
  },
  refuse(k) { k.ev('refused'); k.flag('treeCut'); k.move('people', -4); k.move('ironhold', -2); },
  events: {
    cut: { from: 'Iris', text: t('They were done before noon. I didn’t think it would be so light in the café. I have forty empty jars.', 'Do poledne to měli hotové. Nečekala jsem, že bude v kavárně takové světlo. Mám čtyřicet prázdných sklenic.') },
    'stay-moves': { from: 'Theo', text: t('I’ve moved the desk to the kitchen. There’s light there. There’s also a fridge, so I work less and weigh more.', 'Přestěhoval jsem stůl do kuchyně. Je tam světlo. Je tam taky lednička, takže míň pracuju a víc vážím.') },
    'stay-lamp': { from: 'Sureguard', text: t('Our client has asked whether we insure darkness. We do not. He was not pleased with either of us.', 'Klient se ptal, jestli pojišťujeme tmu. Nepojišťujeme. Nebyl nadšený ani z nás, ani z vás.') },
    pruned: { from: 'Theo', text: t('Two branches less and at four in the afternoon the sun comes in. For about ten minutes. I stop working for it.', 'O dvě větve míň a ve čtyři odpoledne mi do pokoje svítí slunce. Asi deset minut. Vždycky kvůli tomu přestanu pracovat.') },
    'pruned-badly': { from: 'Iris', text: t('They cut the wrong two. It looks like somebody who has come out of hospital. It will live, they say.', 'Uřízli ty špatné. Vypadá jako někdo, koho právě pustili z nemocnice. Prý to přežije.') },
    'drain-known': { from: t('The neighbour above', 'Soused z patra'), text: t('Six thousand for his own drain! I rang mine up as well, perhaps Iris will pay for that one too.', 'Šest tisíc za vlastní okap! Taky mi jeden teče, třeba mi ho Iris zaplatí.') },
    paver: { from: 'Theo', text: t('The paver has taken the yard apart. There was a drain under it, cracked, and it’s mine. He laughed. I still have Iris’s six thousand on the table.', 'Dlaždič rozebral dvůr. Pod dlažbou byl prasklý okap, a je můj. Smál se. Irisiných šest tisíc mi pořád leží na stole.') },
    'window-unpaid': { from: 'Theo', text: t('So I get nothing for the window. I’ll write it down as jam.', 'Takže za to okno nic. Napíšu si ho do účtů jako marmeládu.') },
    jar: { from: 'Theo', text: t('Seven hundred, in an envelope, and a jar with it. I gave the jar back empty. She said that this time it was included.', 'Sedm set v obálce a k tomu sklenice. Vrátil jsem ji prázdnou. Prý byla tentokrát v ceně.') },
    'new-rules': { from: t('The neighbour above', 'Soused z patra'), text: t('They wrote the rules in one evening. There are four. The last one says that before you send a bill, you ring the bell.', 'Pravidla sepsali za jeden večer. Jsou čtyři. V posledním stojí, že než někomu pošleš účet, zazvoníš.') },
    'new-quarrel': { from: t('The neighbour above', 'Soused z patra'), text: t('They have been writing the rules since yesterday. So far they agree on the date.', 'Píšou ta pravidla od včerejška. Zatím se shodli na datu.') },
    carpets: { from: t('Street News', 'Pouliční noviny'), text: t('Rules of 1961 come back to life. First thing in the morning somebody reported three neighbours who beat their carpets on Sunday. He signed himself “a friend of order”.', 'Pravidla z roku 1961 ožila. Hned ráno někdo udal tři sousedy, že v neděli klepali koberce. Podepsal se jako přítel pořádku.') },
    'truth-heart': { late: true, from: 'Iris', text: t('They found the other half of the tin plate inside the trunk. My grandparents’ names. The tree had been holding it all that time.', 'V kmeni našli druhou půlku toho plíšku. Jména prarodičů. Strom to celou dobu držel.') },
    'truth-light': { late: true, from: 'Theo', text: t('It’s so light here now that I bought a blind.', 'Mám tu teď takové světlo, že jsem si pořídil roletu.') },
    'truth-letters': { late: true, from: t('A woman from the market', 'Žena z trhu'), text: t('The two letters in the heart aren’t Iris’s grandparents. One of them is me. Please don’t tell her.', 'Ta dvě písmena v srdci nejsou Irisini prarodiče. Jedno z nich jsem já. Neříkejte jí to.') },
    'truth-light2': { late: true, from: 'Theo', text: t('Iris says that in the spring it’s all white. I’ve never seen it, I was always at work. I still think it’s too close.', 'Na jaře je prý celá bílá. Nikdy jsem to neviděl, býval jsem v práci. Pořád si myslím, že je moc blízko.') },
    refused: { from: 'Iris', text: t('While we were waiting for somebody to decide, Theo sent for people with a saw. He says the branch was over his side. Which one, I asked. All of them, it turned out.', 'Než jsme našli někoho, kdo rozhodne, poslal Theo pro lidi s pilou. Prý ta větev byla na jeho straně. Která, ptala jsem se. Ukázalo se, že všechny.') },
  },
};
