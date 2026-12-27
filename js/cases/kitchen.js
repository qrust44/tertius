// Case: the kitchen. Two experts, two answers, and an agency that only covers so much.
const t = (en, cs) => ({ en, cs });
export default {
  id: 'kitchen', day: 3, place: 'kitchen', maxQuestions: 3, fee: 1500, echo: 'parking', title: t('The kitchen', 'Kuchyň'), seats: ['theo', 'rufus'],
  about: t('Rufus built Theo a kitchen for 24,000 nokts. After a month the doors have warped and won’t close.', 'Rufus udělal Theovi kuchyň za 24 000 noktů. Po měsíci se dvířka zkroutila a nejdou zavřít.'),
  wants: { theo: t('all 24,000 nokts back', 'zpátky všech 24 000 noktů'), rufus: t('to keep his money', 'nechat si peníze') },
  arrival: [
    { who: 'theo', mood: 'angry', puts: 'doorlet', say: t('Twenty-four thousand. And I hold my cupboards shut with a rubber band.', 'Dvacet čtyři tisíc. A skříňky mi drží zavřené gumička.') },
    { who: 'rufus', mood: 'angry', puts: 'rule', say: t('I’ve been making kitchens for thirty years. Wood isn’t plastic. Put it in a wet hole and it moves.', 'Dělám kuchyně třicet let. Dřevo není umakart. Dáte ho do mokré díry a hýbe se.') },
    { who: 'theo', mood: 'nervous', when: 'force', say: t('Since the car park I’ve had two men from Ironhold at my door. I need one thing in that flat to close properly.', 'Od toho parkoviště mi u dveří stáli dva lidé z Ironholdu. Potřebuju, aby se v tom bytě aspoň něco pořádně zavíralo.') },
    { who: 'theo', mood: 'calm', when: ['theoPaid', '!force'], say: t('At the car park the mistake was mine and I’m paying for it. I’m not asking for anything else from him.', 'Na parkovišti byla chyba moje a platím za ni. Od něj nechci nic jiného.') },
    { who: 'rufus', mood: 'smile', when: ['theoFree', '!force'], say: t('He drove into a parked car and didn’t pay a single nokt. The whole street knows. And he’s come to teach me about damage.', 'Naboural stojící auto a nezaplatil ani jediný nokt. Ví to celá ulice. A přišel mě učit, co je škoda.') },
    { who: 'theo', mood: 'calm', when: ['theoHalf', '!force'], say: t('At the car park we both had a share in it, fair enough. But here I’ve only been cooking.', 'Na parkovišti jsme za to mohli oba, budiž. Ale tady jsem jen vařil.') },
    { who: 'theo', mood: 'away', when: 'parkRefused', say: t('You didn’t want the car park. Somebody else decided it and nobody asked me anything. I’m glad you opened the door today.', 'Parkoviště jste vzít nechtěli. Rozhodl to někdo jiný a na nic se mě neptal. Jsem rád, že je dneska otevřeno.') },
    { who: 'theo', mood: 'nervous', say: t('My flat is not a wet hole. Sureguard would never insure one.', 'Můj byt není mokrá díra. To by mi Sureguard nepojistil.') },
    { who: 'rufus', mood: 'smile', say: t('Mine is Pennywatch. They cost me forty nokts a month and that’s about how they pick up the phone.', 'Já mám Pennywatch. Stojí mě čtyřicet noktů měsíčně a podle toho mi berou telefon.') },
  ],
  terms: t('Pennywatch is the third agency on the street, for people who can’t afford the other two. It covers a client’s debt only up to 10,000 nokts.', 'Pennywatch je třetí agentura v ulici, pro ty, kdo na ostatní dvě nemají. Dluh za klienta zaplatí nejvýš do 10 000 noktů.'),
  documents: [
    { id: 'contract', by: 'theo', title: t('Contract for the kitchen', 'Smlouva na kuchyň'), rows: [
      t('Price 24,000 nokts, paid in advance. The doors make up 9,000 of it.', 'Cena 24 000 noktů předem. Z toho dvířka 9 000.'),
      t('Rufus guarantees dry boards for two years.', 'Rufus ručí dva roky za suché desky.'),
      t('The guarantee holds [[limit|up to 60 % humidity in the flat]].', 'Záruka platí [[limit|do 60% vlhkosti v bytě]].')] },
    { id: 'letter', by: 'theo', title: t('Theo’s letter to Rufus', 'Theův dopis Rufusovi'), rows: [
      t('“The doors are like a bow. [[all|I want all 24,000 back]].', '„Dvířka jsou jako luk. [[all|Chci zpátky všech 24 000]].'),
      t('And don’t tell me about humidity. [[dry|The flat is bone dry]].”', 'A nechte si řeči o vlhku. [[dry|V bytě je sucho]].“')] },
    { id: 'mill', title: t('Delivery note from the sawmill', 'Dodací list z pily'), rows: [
      t('2 September. Oak boards for Rufus.', '2. září. Dubové desky pro Rufuse.'),
      t('[[wet|Fresh. Dry for three months before use]].', '[[wet|Čerstvé. Před použitím tři měsíce sušit]].')] },
    { id: 'rufus', by: 'rufus', title: t('What Rufus wrote', 'Co napsal Rufus'), rows: [
      t('“I fitted the kitchen on 20 September.', '„Kuchyň jsem montoval 20. září.'),
      t('The boards [[dried|had been drying with me all summer]].', 'Desky [[dried|se u mě sušily celé léto]].'),
      t('He should look behind his own sink.”', 'Ať se podívá za svůj dřez.“')] },
    { id: 'wall', at: [96, 78], spot: t('Behind the sink', 'Za dřezem'), title: t('The wall behind the sink', 'Zeď za dřezem'), rows: [
      t('[[mould|A black patch of mould]], painted over at least once.', '[[mould|Černá mapa od plísně]], aspoň jednou přetřená.'), t('When it’s quiet, something drips inside the wall.', 'Když je ticho, ve zdi něco kape.'),
      t('Behind the wall is flat 3. The landlord says that nobody lives there. In the evening there is a light in it.', 'Za zdí je byt 3. Domácí říká, že v něm nikdo nebydlí. Večer se v něm svítí.')] },
    { id: 'cupboard', at: [252, 52], spot: t('The cupboards', 'Skříňky'), title: t('Cupboards and doors', 'Skříňky a dvířka'), rows: [
      t('Fourteen doors, all bent, held by rubber bands. [[stand|The cupboards themselves are straight]].', 'Čtrnáct dvířek, všechna zkroucená, na gumičkách. [[stand|Samotné skříňky jsou rovné]].')] },
    { id: 'expert', paid: 400, sale: t('Sureguard recommends its own expert for 400 nokts. Quick and tidy.', 'Sureguard doporučuje svého znalce za 400 noktů. Rychle a pořádně.'), title: t('Report by an expert Sureguard uses', 'Posudek znalce, kterého používá Sureguard'), rows: [
      t('Humidity in the flat: [[h58|58 %]].', 'Vlhkost v bytě: [[h58|58 %]].'), t('The cause is wood that was not dry.', 'Příčinou je nevyschlé dřevo.')] },
    { id: 'other', paid: 900, sale: t('An expert from the other side of the city works for nobody here. 900 nokts and the fare.', 'Znalkyně z druhého konce města tu nikomu nepatří. 900 noktů i s cestou.'), title: t('Report by an expert from across the city', 'Posudek znalkyně z druhého konce města'), rows: [
      t('Humidity in the flat: [[h71|71 % behind the sink, 60 % elsewhere]].', 'Vlhkost v bytě: [[h71|za dřezem 71 %, jinde 60 %]].'), t('Boards drier than fresh, but not dry. One thing would probably not have been enough.', 'Desky sušší než čerstvé, ale ne suché. Jedno bez druhého by asi nestačilo.')] },
  ],
  links: [
    { id: 'fresh', against: 'rufus', a: 'wet', b: 'dried', text: t('The boards came in September. They can’t have been drying all summer.', 'Desky přišly v září. Celé léto se sušit nemohly.') },
    { id: 'patch', against: 'theo', a: 'dry', b: 'mould', text: t('Theo writes that the flat is dry. There is mould behind the sink.', 'Theo píše, že je v bytě sucho. Za dřezem má plíseň.') },
    { id: 'part', against: 'theo', a: 'stand', b: 'all', text: t('Only the doors have warped. He wants the money for the whole kitchen.', 'Zkroutila se jen dvířka. Zpátky chce peníze za celou kuchyň.') },
    { id: 'over', against: 'theo', a: 'limit', b: 'h71', text: t('The guarantee ends at 60 %. Behind the sink there is 71 %.', 'Záruka končí na 60 %. Za dřezem je 71 %.') },
    { id: 'experts', against: null, a: 'h58', b: 'h71', text: t('Two experts, one flat, two numbers. One of them is paid by Sureguard.', 'Dva znalci, jeden byt, dvě čísla. Jednoho z nich platí Sureguard.') },
  ],
  questions: [
    { id: 'r-years', who: 'rufus', mood: 'smile', ask: t('Has this ever happened to you before?', 'Stalo se vám to už někdy?'),
      say: t('Once. The man had a leaking roof. I made him new doors anyway, half price.', 'Jednou. Tomu pánovi teklo střechou. Nová dvířka jsem mu stejně udělal, za půlku.'),
      then: { who: 'theo', mood: 'angry', say: t('I haven’t been offered anything. I was told to open a window.', 'Mně nikdo nic nenabídl. Prý mám větrat.') } },
    { id: 't-use', who: 'theo', mood: 'calm', ask: t('What works and what doesn’t?', 'Co funguje a co ne?'),
      say: t('The cupboards stand. The worktop is fine. The doors, all fourteen of them, are not.', 'Skříňky stojí. Deska je v pořádku. Dvířka, všech čtrnáct, ne.'),
      then: { who: 'rufus', mood: 'calm', say: t('There you are. He’s cooking on it.', 'No vidíte. Vaří na ní.') } },
    { id: 'r-fresh', who: 'rufus', mood: 'away', needs: 'fresh', ask: t('The boards came on 2 September. How could they dry all summer?', 'Desky přišly 2. září. Jak se mohly sušit celé léto?'),
      say: t('They couldn’t. The dry ones went to another job. He was in a hurry, he rang every day. I thought it would hold.', 'Nemohly. Suché šly na jinou zakázku. Spěchal, volal každý den. Myslel jsem, že to podrží.'),
      then: { who: 'theo', mood: 'nervous', say: t('I did ring. I’d have waited if you had told me why.', 'Volal jsem. Ale počkal bych, kdybyste řekl proč.') } },
    { id: 't-patch', who: 'theo', mood: 'away', needs: 'patch', ask: t('What is the patch behind the sink?', 'Co je ta mapa za dřezem?'),
      say: t('It’s been there since I moved in. I painted it over. Twice.', 'Je tam, co tam bydlím. Dvakrát jsem ji přetřel.'),
      then: { who: 'rufus', mood: 'angry', say: t('And to me he says it’s dry.', 'A mně říká, že má sucho.') } },
    { id: 't-experts', who: 'theo', mood: 'nervous', needs: 'experts', ask: t('Why does Sureguard’s expert find less water than the other one?', 'Proč znalec Sureguardu naměřil míň vody než ta druhá?'),
      say: t('He measured in the middle of the room. He asked me where I’d like him to.', 'Měřil uprostřed místnosti. Zeptal se mě, kde bych chtěl.'),
      then: { who: 'rufus', mood: 'calm', say: t('That’s the first true thing I’ve heard from Sureguard.', 'To je první pravda, co jsem od Sureguardu slyšel.') } },
  ],
  parts: [
    { id: 'share', cls: 'five', name: t('Blame, Rufus : Theo', 'Vina Rufus : Theo'), options: [100, 80, 50, 20, 0].map((x) => ({ id: x, text: t(`${x}:${100 - x}`, `${x}:${100 - x}`) })) },
    { id: 'damage', if: (v) => v.share > 0, name: t('Damage you recognise', 'Uznaná škoda'), options: [{ id: 24000, text: t('24,000, the whole kitchen', '24 000, celá kuchyň') }, { id: 9000, text: t('9,000, the doors', '9 000, dvířka') }] },
    { id: 'duty', if: (v) => v.share > 0, name: t('What has to be done', 'Co se má stát'), options: [
      { id: 'pay', text: t('Rufus pays at once', 'Rufus zaplatí hned') },
      { id: 'parts', if: (v) => v.damage * v.share / 100 > 10000, text: t('What Pennywatch doesn’t cover, Rufus pays off over a year', 'Co nepokryje Pennywatch, bude Rufus rok splácet') },
      { id: 'fix', text: t('Rufus makes new doors from dry wood, money only if he is late', 'Rufus udělá nová dvířka ze suchého dřeva, peníze jen když to nestihne') }] },
  ],
  summary: (v) => { const n = v.share ? Math.round(v.damage * v.share / 100) : 0; return v.duty === 'fix' ? t('Rufus makes new doors.', 'Rufus udělá nová dvířka.') : n ? t(`Rufus pays ${n} nokts.`, `Rufus zaplatí ${n} noktů.`) : t('Rufus pays nothing.', 'Rufus neplatí nic.'); },
  reasons: [
    { id: 'cause', p: 'cause', fits: (v) => v.share >= 80, proof: ['fresh', 'expert', 'r-fresh'], text: t('Whoever caused the damage puts it right.', 'Kdo škodu způsobil, ten ji napraví.') },
    { id: 'share', p: 'share', fits: (v) => v.share > 0 && v.share < 100, proof: ['fresh', 'patch', 'other', 'over'], text: t('Everyone answers for their own part of the damage.', 'Každý odpovídá za svůj díl škody.') },
    { id: 'rule', p: 'rule', fits: (v) => v.share !== 50, proof: ['fresh', 'over'], text: t('What was agreed counts. Whoever breaks it bears the risk.', 'Platí, co bylo dohodnuto. Kdo to poruší, nese riziko.') },
    { id: 'honest', p: 'honest', fits: (v) => v.share > 0 && v.share < 100, proof: ['r-fresh', 't-patch', 't-experts'], text: t('Whoever hides something from the arbiter loses the benefit of the doubt.', 'Kdo rozhodci něco zatají, tomu se v pochybnostech nevěří.') },
  ],
  sound: (v, has) => !v.share ? has('patch') || has('over') : v.damage === 9000 ? has('part') || has('t-use') : !has('part'),
  settle(k) {
    const v = k.v, award = v.share ? Math.round(v.damage * v.share / 100) : 0; k.earn(1500); let final = award, over = k.appeal(award >= 7200 ? 'pennywatch' : 'sureguard'); if (over) final = 4500;
    if (v.duty === 'fix' && !over) {
      if (k.roll('fix') < .62 + (k.has('talk-kitchen') ? .2 : 0)) { k.ev('fix-good'); k.flag('rufusFixed'); k.move('people', 8); k.move('sureguard', 2); k.move('pennywatch', 6); final = 0; }
      else { k.ev('fix-late'); k.move('people', -3); k.move('sureguard', -5); final = Math.min(award, 9000); }
    } else if (final > 10000) {
      k.ev('penny-limit'); k.move('pennywatch', -9); k.move('sureguard', 6);
      if (v.duty === 'pay') { k.ev('rufus-closes'); k.flag('rufusBroke'); k.move('people', -6); } else { k.ev('rufus-parts'); k.move('people', 1); }
    } else if (final > 0) { k.ev('rufus-pays'); k.move('sureguard', final >= 7000 ? 5 : -1); k.move('pennywatch', final >= 7000 ? -4 : 3); k.move('people', 4); }
    else { k.flag('rufusFree'); k.ev('rufus-free', 'theo-band'); k.move('sureguard', -9); k.move('pennywatch', 7); }
    if (k.has('expert') && !k.has('other') && v.share >= 80) { k.ev('expert-known'); k.move('people', -4); }
    if (k.flags.theoParts) { const paid = k.roll('parts') < .6; k.ev(paid ? 'parts-done' : 'parts-late'); k.move('people', paid ? 2 : -3); }
    k.ev(k.roll('truth') < .5 ? 'truth-pipe' : 'truth-mill'); k.vars({ final, rest: Math.max(0, final - 10000) });
  },
  refuse(k) { k.ev('refused'); k.move('people', -6); k.move('sureguard', -4); k.move('pennywatch', -2); },
  events: {
    'codex-overturns': { from: 'Codex', text: t('The reason does not carry the ruling. We looked only at the doors and split them in half: {final} nokts.', 'Důvod ten verdikt neunese. Dívali jsme se jen na dvířka a dělíme je napůl: {final} noktů.') },
    'fix-good': { from: 'Theo', text: t('He came the same evening, measured everything again and in the morning he brought the first three. He stood in the kitchen for an hour opening and closing them. Then he told me to see to the wall. I will.', 'Přišel ještě večer, všechno znovu přeměřil a ráno přinesl první troje. Hodinu stál v kuchyni a otvíral je a zavíral. Pak řekl, ať něco udělám s tou zdí. Udělám.') },
    'fix-late': { from: 'Theo', text: t('He was to start in the morning. He didn’t come. He sent word that dry wood can’t be hurried. I want the {final} nokts now.', 'Měl začít hned ráno. Nepřišel. Vzkázal, že suché dřevo se nedá uspěchat. Chci těch {final} noktů.') },
    'penny-limit': { from: 'Pennywatch', text: t('Under the terms we have paid 10,000 nokts. The remaining {rest} is a matter for our client. For forty nokts a month we really can’t do more.', 'Podle podmínek jsme zaplatili 10 000 noktů. Zbylých {rest} je věc klienta. Za čtyřicet noktů měsíčně víc opravdu nejde.') },
    'rufus-closes': { from: 'Rufus', text: t('I sold the saw and the big plane. There is a paper on the workshop door. I don’t know what one does in the morning when one doesn’t go to work.', 'Prodal jsem pilu a velkou hoblovku. Na dílně visí papír. Nevím, co se dělá ráno, když se nejde do práce.') },
    'rufus-parts': { from: 'Rufus', text: t('I’ll be paying for a year. I’ll manage. I have a drying shed now, so perhaps it was good for something.', 'Budu splácet rok. Zvládnu to. Už mám sušárnu, tak to snad bylo k něčemu.') },
    'rufus-pays': { from: 'Pennywatch', text: t('We have sent {final} nokts. Our client asks us to add that he still thinks the wall is to blame.', 'Poslali jsme {final} noktů. Klient prosí dodat, že za to podle něj pořád může ta zeď.') },
    'rufus-free': { from: 'Rufus', text: t('Thirty years, and somebody finally wrote it down: it isn’t always the carpenter.', 'Třicet let a konečně to někdo napsal: nemůže za to vždycky truhlář.') },
    'theo-band': { from: 'Theo', text: t('I’ve bought better rubber bands.', 'Mám lepší gumičky.') },
    'expert-known': { from: t('Street News', 'Pouliční noviny'), text: t('The report in the kitchen case came from a man who gets nine jobs in ten from Sureguard. The arbiter knew about it.', 'Posudek v případu Kuchyň psal člověk, který má devět zakázek z deseti od Sureguardu. V kanceláři rozhodce se to vědělo.') },
    'parts-done': { from: 'Iris', text: t('One more thing about the car park. Theo brought the first part today. He waited until I counted it, and then he ordered a tea.', 'Ještě k tomu parkovišti. Theo dnes přinesl první splátku. Počkal, až ji přepočítám, a pak si objednal čaj.') },
    'parts-late': { from: 'Iris', text: t('One more thing about the car park. The first part was to come today and Theo crosses the road when he sees me. You gave him time. He’s taking it.', 'Ještě k tomu parkovišti. První splátka měla přijít dneska a Theo přechází na druhou stranu, když mě vidí. Dostal od vás čas. Tak si ho bere.') },
    'truth-pipe': { late: true, from: t('The neighbour above', 'Soused z patra'), text: t('They found a cracked pipe in the wall between Theo and flat 3. It has been dripping for years. We rang at number 3, but nobody came to the door.', 'Ve zdi mezi Theem a trojkou našli prasklou trubku. Kapala roky. Na trojku jsme zvonili, ale nikdo neotevřel.') },
    'truth-mill': { late: true, from: t('The sawmill', 'Pila'), text: t('We mixed up the labels in September. What we sold as fresh was half dry, and the other way round. We’re sorry, it was a busy week.', 'V září jsme si popletli štítky. Co mělo být čerstvé, bylo napůl suché, a naopak. Omlouváme se, bylo toho moc.') },
    refused: { from: 'Theo', text: t('Libra took it for twice your price and says it will decide in the spring. The rubber band has broken.', 'Vzala to Libra za dvojnásobek a rozhodne prý na jaře. Gumička praskla.') },
  },
};
