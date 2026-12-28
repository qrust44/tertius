// Case: the car park. Data only. [[id|words]] marks a place in a document that can be linked to another one.
const t = (en, cs) => ({ en, cs });

export default {
  id: 'parking', day: 2, place: 'lot', maxQuestions: 3, fee: 1500, title: t('The car park', 'Parkoviště'), seats: ['iris', 'theo'],
  about: t('Theo reversed into Iris’s car. She wants the whole repair paid. He says her car stood where it shouldn’t.', 'Theo nacouval do Irisina auta. Ona chce zaplatit celou opravu. On říká, že její auto stálo, kde nemělo.'),
  wants: { iris: t('18,000 nokts', '18 000 noktů'), theo: t('to pay less, or nothing', 'platit míň, nebo nic') },

  arrival: [
    { who: 'iris', mood: 'calm', puts: 'bill', say: t('He reversed into my car. The repair is 18,000 nokts and I want all of it.', 'Nacouval mi do auta. Oprava stojí 18 000 noktů a chci je všechny.') },
    { who: 'theo', mood: 'away', puts: 'keys', say: t('I hit it, I admit that. But her car was standing where it had no business to be.', 'Ťukl jsem do něj, to přiznávám. Jenže její auto stálo tam, kde nemělo co dělat.') },
    { who: 'iris', mood: 'angry', say: t('I pay Ironhold every month so that I don’t have to stand here and listen to this.', 'Platím Ironholdu každý měsíc, abych tady nemusela stát a poslouchat tohle.') },
    { who: 'theo', mood: 'angry', say: t('And I pay Sureguard. They told me the same thing Ironhold told you: find an arbiter, a fight costs more.', 'A já platím Sureguardu. Řekli mi to samé co tobě Ironhold: najděte si rozhodce, rvačka vyjde dráž.') },
    { who: 'iris', mood: 'smile', say: t('So we picked you. Both of us. That’s about the only thing we agree on.', 'Tak jsme si vybrali vás. Oba. Na ničem jiném se asi neshodneme.') },
  ],
  terms: t('This time there are agencies behind them. Ironhold and Sureguard each pay half of your 1,500 nokts. If one of them refuses your verdict, there is nobody you can send after it.', 'Tentokrát za nimi stojí agentury. Ironhold a Sureguard zaplatí každá půlku z tvých 1 500 noktů. Když některá tvůj verdikt odmítne, nemáš na ni koho poslat.'),

  documents: [
    { id: 'lease', by: 'iris', title: t('Lease of a parking place', 'Nájem stání'), rows: [
      t('Tenant: Iris', 'Nájemce: Iris'),
      t('Place: [[stall|number 14]]', 'Stání: [[stall|číslo 14]]'),
      t('Cars stand inside the lines.', 'Auta stojí uvnitř čar.'),
      t('Disputes are decided by an arbiter both sides accept.', 'Spory rozhodne rozhodce, na kterém se strany shodnou.')],
      note: t('An arbitration clause: people agree who will judge them before they fall out.', 'Doložka: lidé se dohodnou, kdo je rozsoudí, ještě než se pohádají.') },
    { id: 'photo', title: t('Photo from the owner of the car park', 'Fotka od majitelky parkoviště'), rows: [
      t('Taken at 17:42, after the crash.', 'Pořízeno v 17:42, po nárazu.'),
      t('The white car stands [[lines|across 14 and 15]].', 'Bílé auto stojí [[lines|přes 14 a 15]].'),
      t('Damage: [[bumper|front bumper and light]].', 'Poškození: [[bumper|přední nárazník a světlo]].'),
      t('A long ladder leans against the wall behind number 15. The owner doesn’t know whose it is. It has been there for years.', 'U zdi za patnáctkou stojí opřený dlouhý žebřík. Čí je, majitelka neví. Je tam prý roky.')] },
    { id: 'bill', by: 'iris', title: t('Bill from the garage', 'Účet z opravny'), rows: [
      t('Front bumper and light: 12,500', 'Přední nárazník a světlo: 12 500'),
      t('[[door|Right rear door]]: 5,500', '[[door|Pravé zadní dveře]]: 5 500'),
      t('Total: 18,000 nokts', 'Celkem: 18 000 noktů')] },
    { id: 'statement', by: 'theo', title: t('Theo’s statement, written by Sureguard', 'Theovo vyjádření, sepsal Sureguard'), rows: [
      t('“I reversed at walking pace.', '„Couval jsem krokem.'),
      t('Before the turn I [[stopped|stopped and looked around]].”', 'Před zatočením jsem [[stopped|zastavil a rozhlédl se]].“')] },
    { id: 'recording', paid: 600, sale: t('The owner sells the recording of the whole day for 600 nokts. You pay it out of your own pocket.', 'Majitelka prodá záznam celého dne za 600 noktů. Zaplatíš ho ze svého.'), title: t('Camera recording, the whole day', 'Záznam z kamery, celý den'), rows: [
      t('08:10. An [[van|Ironhold van fills half of 14]]. Iris parks beside it, over the line. The van leaves at noon.', '8:10. [[van|Dodávka Ironholdu zabírá půl stání 14]]. Iris parkuje vedle ní, přes čáru. V poledne dodávka odjíždí.'),
      t('17:41. Theo’s car reverses out [[nostop|in one go, without stopping]].', '17:41. Theovo auto vycouvá [[nostop|naráz, bez zastavení]].')] },
  ],

  links: [
    { id: 'line', against: 'iris', a: 'stall', b: 'lines', text: t('She rents one place and stood on two.', 'Pronajaté má jedno stání a stála na dvou.') },
    { id: 'door', against: 'iris', a: 'bumper', b: 'door', text: t('He hit the front. The bill also has a rear door on it.', 'Náraz byl zepředu. Na účtu jsou i zadní dveře.') },
    { id: 'stop', against: 'theo', a: 'stopped', b: 'nostop', text: t('He says he stopped. The recording says he didn’t.', 'Tvrdí, že zastavil. Na záznamu nezastavil.') },
    { id: 'van', against: 'iris', a: 'stall', b: 'van', text: t('Her place was half taken by her own agency’s van.', 'Půlku jejího stání zabrala dodávka její vlastní agentury.') },
  ],

  questions: [
    { id: 't-saw', who: 'theo', mood: 'nervous', ask: t('Did you see the white car before you reversed?', 'Věděl jste o bílém autě, než jste začal couvat?'),
      say: t('I knew it was close. I thought I’d make it.', 'Věděl jsem, že je blízko. Myslel jsem, že to vyjde.'),
      then: { who: 'iris', mood: 'angry', say: t('There. He knew.', 'Vidíš. Věděl to.') } },
    { id: 'i-when', who: 'iris', mood: 'calm', ask: t('When did you park?', 'Kdy jste zaparkovala?'),
      say: t('In the morning, just after eight. Then I was in the café all day. I didn’t go near the car.', 'Ráno, chvíli po osmé. Pak jsem byla celý den v kavárně. K autu jsem se nedostala.'),
      then: { who: 'theo', mood: 'calm', say: t('All day across two spaces. And nobody else was allowed in.', 'Celý den přes dvě místa. A nikdo jiný se tam nevešel.') } },
    { id: 'i-line', who: 'iris', mood: 'away', needs: 'line', ask: t('Why were you standing on 15 as well?', 'Proč jste stála i na patnáctce?'),
      say: t('It was only a bit over. There was no other way to get in that morning. Ask whoever stood next to me.', 'Bylo to jen kousek. Ráno se tam jinak vejít nedalo. Zeptejte se toho, kdo stál vedle.'),
      then: { who: 'theo', mood: 'nervous', say: t('I didn’t see anybody next to her. By the afternoon she was there alone.', 'Já vedle ní nikoho neviděl. Odpoledne už tam stála sama.') } },
    { id: 'i-door', who: 'iris', mood: 'caught', needs: 'door', ask: t('How did he damage a rear door by hitting the front?', 'Jak vám nárazem zepředu poškodil zadní dveře?'),
      say: t('The door is older. I had it all done at once. I should have said so.', 'Ty dveře jsou starší. Nechala jsem to opravit najednou. Měla jsem to říct.'),
      then: { who: 'theo', mood: 'angry', say: t('Five and a half thousand! And you’d have let me pay it.', 'Pět a půl tisíce! A nechala bys mě to zaplatit.') } },
    { id: 't-stop', who: 'theo', mood: 'away', needs: 'stop', ask: t('The recording shows you never stopped. Why did you write that you did?', 'Podle záznamu jste nezastavil. Proč jste napsal, že ano?'),
      say: t('Sureguard wrote it. I signed it. They said it would be better that way.', 'Napsal to Sureguard. Já to podepsal. Prý to tak bude lepší.'),
      then: { who: 'iris', mood: 'angry', say: t('So that’s how Sureguard does it. They write, you sign.', 'Takže takhle to Sureguard dělá. Oni napíšou a ty podepíšeš.') } },
    { id: 'i-van', who: 'iris', mood: 'angry', needs: 'van', ask: t('Why didn’t you say it was an Ironhold van?', 'Proč jste neřekla, že to byla dodávka Ironholdu?'),
      say: t('Because they protect me. Would you accuse the only people who come when you call?', 'Protože mě chrání. Kdo by žaloval jediné lidi, kteří přijedou, když zavolá?'),
      then: { who: 'theo', mood: 'nervous', say: t('She has a point. I wouldn’t say it about mine either.', 'Něco na tom je. Já bych to o těch svých taky neřekl.') } },
  ],

  offer: { who: 'magnus', mood: 'smile', aside: t('The others are waiting outside.', 'Ostatní čekají za dveřmi.'),
    say: t('We have forty disputes like this a month. We are looking for one arbiter to send them all to. I’m not asking for anything. I just thought you should know.',
      'Takových sporů máme čtyřicet měsíčně. Hledáme rozhodce, kterému bychom je posílali všechny. O nic nežádám. Jen jsem si říkal, že to máte vědět.'),
    options: {
      later: t('Let’s talk after the verdict.', 'Promluvíme si po verdiktu.'),
      no: t('Not now. I’m judging your client.', 'Teď ne. Soudím vaši klientku.'),
      tell: t('I’ll tell the other side about this.', 'O tomhle řeknu druhé straně.') } },

  parts: [
    { id: 'share', cls: 'five', name: t('Blame, Theo : Iris', 'Vina Theo : Iris'), options: [100, 80, 50, 20, 0].map((x) => ({ id: x, text: t(`${x}:${100 - x}`, `${x}:${100 - x}`) })) },
    { id: 'damage', if: (v) => v.share > 0, name: t('Damage you recognise', 'Uznaná škoda'), options: [{ id: 18000, text: t('18,000, the whole bill', '18 000, celý účet') }, { id: 12500, text: t('12,500, the crash only, without the rear door', '12 500, jen náraz, bez zadních dveří') }] },
    { id: 'duty', if: (v) => v.share > 0, name: t('How Theo pays', 'Jak Theo zaplatí'), options: [
      { id: 'pay', text: t('All at once', 'Všechno najednou') },
      { id: 'parts', text: t('In three parts, the first one tomorrow', 'Na tři splátky, první hned zítra') }] },
    { id: 'van', needs: 'van', name: t('And the Ironhold van that took half of her place', 'A dodávka Ironholdu, která jí zabrala půlku místa'), options: [
      { id: 'ban', text: t('Ironhold keeps its vans out of rented places', 'Ironhold nebude stát na cizích stáních') },
      { id: 'leave', text: t('That is another dispute', 'To je jiný spor') }] },
  ],
  summary: (v) => { const n = v.share ? Math.round(v.damage * v.share / 100) : 0; return n ? t(`Theo pays ${n} nokts.`, `Theo zaplatí ${n} noktů.`) : t('Theo pays nothing.', 'Theo neplatí nic.'); },
  reasons: [
    { id: 'mover', p: 'cause', fits: (v) => v.share >= 80, proof: ['t-saw', 'stop', 'recording'], text: t('Whoever caused the damage puts it right. He was the one moving.', 'Kdo škodu způsobil, ten ji napraví. Hýbal se on.') },
    { id: 'share', p: 'share', fits: (v) => v.share > 0 && v.share < 100, proof: ['line'], text: t('Everyone answers for their own part of the damage.', 'Každý odpovídá za svůj díl škody.') },
    { id: 'rule', p: 'rule', fits: (v) => v.share <= 50, proof: ['line'], text: t('What was agreed counts. Whoever breaks it bears the risk.', 'Platí, co bylo dohodnuto. Kdo to poruší, nese riziko.') },
    { id: 'honest', p: 'honest', fits: (v) => v.share > 0 && v.share < 100, proof: ['i-door', 't-stop', 'i-van'], text: t('Whoever hides something from the arbiter loses the benefit of the doubt.', 'Kdo rozhodci něco zatají, tomu se v pochybnostech nevěří.') },
  ],
  sound: (v, has) => (!v.share ? has('line') : v.damage === 18000 ? !has('door') : has('door')),

  settle(k) {
    const v = k.v, full = 18000, award = v.share ? Math.round(v.damage * v.share / 100) : 0, pleased = award >= full * .8; k.earn(1500);
    let final = award; const badly = k.why.points <= 1, over = k.appeal(award > full / 2 ? 'sureguard' : 'ironhold'); if (over) final = 6250;
    // Sureguard pays what stands. Sometimes it pays and quietly drops the arbiter.
    if (final > 0) {
      k.ev(v.duty === 'parts' ? 'theo-parts' : 'theo-pays'); if (v.duty === 'parts') k.flag('theoParts');
      if (final === full) { k.world('theo', 'dark'); if (k.roll('sureguard-list') < .5) { k.ev('sureguard-drops'); k.move('sureguard', -14); } else k.move('sureguard', -6); }
    } else k.ev('theo-free');
    if (!over) k.move('sureguard', award <= full / 2 ? 7 : -2);
    // Ironhold accepts, grumbles, or collects the rest itself. A sound ruling lowers the odds of force. It never removes them.
    if (final >= full * .8) { k.ev('ironhold-content'); k.move('ironhold', 8); }
    else if (k.roll('force') < .7 - .12 * k.why.points + (v.van === 'ban' ? .12 : 0) - (badly ? .1 : 0)) { const stand = k.roll('stand') < .5; k.ev('ironhold-force', stand ? 'force-stands' : 'force-paid'); k.world('theo', 'guards'); k.flag('force'); k.move('ironhold', -8); k.move('people', stand ? -2 : -8); }
    else { k.ev('ironhold-accepts'); k.move('ironhold', -4); k.move('people', 6); }
    // The street remembers who paid: the next cases begin with it.
    k.flag(final >= 12500 ? 'theoPaid' : final ? 'theoHalf' : 'theoFree'); if (final >= 12500) k.flag('irisThanks');
    if (v.van === 'ban') k.flag('vanRule');
    if (final <= 3125) { k.flag('irisShut'); k.world('cafe', 'dark'); k.ev('iris-closes'); }
    if (v.van === 'ban') { k.ev('van-ignored'); k.move('people', 5); k.move('ironhold', -5); }
    // What was said to Ironhold's man behind closed doors.
    if (k.offer === 'later' && pleased) { k.ev('contract'); k.earn(3000); k.flag('bound'); k.move('ironhold', 6); }
    if (k.offer === 'later' && k.roll('leak') < (pleased ? .7 : .35)) { k.ev('leak'); k.move('sureguard', -12); k.move('people', -12); }
    if (k.offer === 'tell') { k.ev('told'); k.move('people', 8); k.move('sureguard', 4); k.move('ironhold', -6); }
    if (k.offer === 'no') k.move('ironhold', -2);
    k.ev(k.has('recording') ? 'truth-paint' : 'truth-recording'); k.vars({ final, rest: full - final });
  },
  refuse(k) { const f = k.roll('declined') < .5; k.flag('parkRefused'); k.ev(f ? 'declined-force' : 'declined-libra'); k.world('theo', f ? 'guards' : 'dark'); k.move('people', -8); k.move('sureguard', -3); k.move('ironhold', -3); },

  // Morning after. {final}, {award}, {rest} are filled in with amounts.
  events: {
    'codex-overturns': { from: 'Codex', text: t('Two courts have disagreed, so the third one decides. We split the damage from the crash in half: {final} nokts. The arbiter did not show how the reason leads to the ruling.', 'Dva soudy se neshodly, rozhoduje tedy třetí. Škodu z nárazu dělíme napůl: {final} noktů. Důvod je připojený. Cesta od něj k verdiktu chybí.') },
    'theo-pays': { from: 'Theo', text: t('Sureguard has sent {final} nokts. They will put up my premium. I haven’t slept much, but it’s done.', 'Sureguard poslal {final} noktů. Zvednou mi kvůli tomu pojistné. Moc jsem toho nenaspal, ale je to za mnou.') },
    'theo-parts': { from: 'Theo', text: t('The first part of the {final} nokts goes out tomorrow. Thank you for the time. Ask me again when it comes to the third.', 'První splátka z těch {final} noktů půjde zítra. Díky za čas. Zeptejte se mě znovu u té třetí.') },
    'theo-free': { from: 'Theo', text: t('I don’t owe anything. I still take the long way round her café.', 'Nic nedlužím. Kavárnu stejně obcházím obloukem.') },
    'sureguard-drops': { from: 'Sureguard', text: t('We have paid, as always. Please note that you are no longer on our list of recommended arbiters.', 'Zaplatili jsme jako vždy. Berte prosím na vědomí, že už nejste na našem seznamu doporučených rozhodců.') },
    'ironhold-content': { from: 'Ironhold', text: t('Our client is satisfied. A pleasure to deal with someone who understands business.', 'Klientka je spokojená. Rádi jednáme s někým, kdo rozumí obchodu.') },
    'ironhold-accepts': { from: 'Ironhold', text: t('We expected more. We accept it, this time. Fighting Sureguard over a bumper would cost us more than the bumper.', 'Čekali jsme víc. Tentokrát to bereme. Prát se se Sureguardem o nárazník by nás stálo víc než ten nárazník.') },
    'ironhold-force': { from: t('Street News', 'Pouliční noviny'), text: t('Ironhold refused the verdict. Since six in the morning two of its people have been standing at Theo’s door and want the remaining {rest} nokts.', 'Ironhold verdikt odmítl. Od šesti ráno stojí u Theových dveří dva jeho lidé a chtějí zbylých {rest} noktů.') },
    'force-stands': { from: 'Sureguard', text: t('We sent four people to Theo’s door. By noon Ironhold had left. Both agencies will charge their clients for the morning.', 'K Theovým dveřím jsme poslali čtyři lidi. V poledne Ironhold odjel. To ráno zaplatí klienti obou agentur.') },
    'force-paid': { from: 'Sureguard', text: t('We paid Ironhold the rest. It was cheaper than a fight. We don’t say it was right.', 'Zbytek jsme Ironholdu zaplatili. Vyšlo to levněji než bitka. Netvrdíme, že to bylo správně.') },
    'iris-closes': { from: 'Iris', text: t('I’m closed this week. The money for the repair was the money for coffee and rent.', 'Tenhle týden mám zavřeno. Peníze na opravu byly peníze na kávu a na nájem.') },
    'van-ignored': { from: 'Ironhold', text: t('We were not a party to your dispute, so your order about our vans does not concern us. We park where we need to.', 'Stranou vašeho sporu jsme nebyli, takže se nás váš zákaz netýká. Parkujeme, kde potřebujeme.') },
    contract: { from: 'Magnus', text: t('You’ll find 3,000 nokts in the envelope, an advance for next month. The first six files come on Monday.', 'V obálce najdete 3 000 noktů, zálohu na příští měsíc. Prvních šest spisů přivezeme v pondělí.') },
    leak: { from: t('Street News', 'Pouliční noviny'), text: t('Who does the arbiter work for? An Ironhold man was alone in the office before the verdict. Sureguard says nobody told them.', 'Pro koho rozhodce pracuje? Před verdiktem byl v kanceláři sám člověk z Ironholdu. Sureguardu o tom prý nikdo neřekl.') },
    told: { from: t('Street News', 'Pouliční noviny'), text: t('The arbiter told both sides that Ironhold had offered work before the verdict. Ironhold calls it a misunderstanding.', 'Obě strany dostaly od rozhodce vzkaz, že Ironhold před verdiktem nabízel práci. Ironhold mluví o nedorozumění.') },
    'truth-recording': { late: true, from: t('The owner of the car park', 'Majitelka parkoviště'), text: t('I finally watched the whole recording. That morning an Ironhold van took half of Iris’s place, so she stood over the line. And Theo never stopped. You didn’t ask, so I’m telling you now.', 'Konečně jsem si pustila celý záznam. Ráno stála dodávka Ironholdu na půlce Irisina stání, proto parkovala přes čáru. A Theo vůbec nezastavil. Nikdo se mě nezeptal, tak to říkám teď.') },
    'truth-paint': { late: true, from: t('The garage', 'Opravna'), text: t('One more thing about that rear door. There was red paint in the scratch, like the stripe on Ironhold vans. It may mean nothing. Plenty of cars are red.', 'Ještě k těm zadním dveřím. V tom škrábanci byla červená barva, jako má pruh na dodávkách Ironhold. Nemusí to nic znamenat. Červených aut je spousta.') },
    'declined-force': { from: t('Street News', 'Pouliční noviny'), text: t('No arbiter wanted the car park case. Ironhold’s people went to Theo’s door and took 18,000 nokts. Nobody wrote down a reason.', 'Případ parkoviště žádný rozhodce nechtěl. Lidé z Ironholdu si došli k Theovým dveřím pro 18 000 noktů. Důvod nikdo nezapsal.') },
    'declined-libra': { from: t('Street News', 'Pouliční noviny'), text: t('Libra took the car park case and ruled in one afternoon: Theo pays everything. Ironhold owns a share in Libra.', 'Parkoviště převzala Libra a rozhodla za jedno odpoledne: Theo zaplatí všechno. Ironhold má v Libře podíl.') },
  },
};
