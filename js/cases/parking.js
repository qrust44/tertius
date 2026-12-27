// Case: the car park. Data only. [[id|words]] marks a place in a document that can be linked to another one.
const t = (en, cs) => ({ en, cs });

export default {
  id: 'parking',
  fee: 1500, living: 900, recording: 600, advance: 3000, maxQuestions: 3,
  shares: [100, 80, 50, 20, 0],
  damages: [18000, 12500],
  offers: ['later', 'no', 'tell'],
  title: t('The car park', 'Parkoviště'),

  people: {
    iris: { name: 'Iris', agency: 'Ironhold', role: t('runs the café downstairs', 'má dole kavárnu') },
    theo: { name: 'Theo', agency: 'Sureguard', role: t('lives next door', 'bydlí vedle') },
    magnus: { name: 'Magnus', agency: 'Ironhold', role: t('speaks for the agency', 'mluví za agenturu') },
  },

  arrival: [
    { who: 'iris', mood: 'calm', say: t('He reversed into my car. The repair is 18,000 marks and I want all of it.', 'Nacouval mi do auta. Oprava stojí 18 000 marek a chci je všechny.') },
    { who: 'theo', mood: 'nervous', say: t('I hit it, I admit that. But her car was standing where it had no business to be.', 'Ťukl jsem do něj, to přiznávám. Jenže její auto stálo tam, kde nemělo co dělat.') },
    { who: 'iris', mood: 'angry', say: t('I pay Ironhold every month so that I don’t have to stand here and listen to this.', 'Platím Ironholdu každý měsíc, abych tady nemusela stát a poslouchat tohle.') },
    { who: 'theo', mood: 'angry', say: t('And I pay Sureguard. They told me the same thing Ironhold told you: find an arbiter, a fight costs more.', 'A já platím Sureguardu. Řekli mi to samé co tobě Ironhold: najděte si rozhodce, rvačka vyjde dráž.') },
    { who: 'iris', mood: 'calm', say: t('So we picked you. Both of us. That’s about the only thing we agree on.', 'Tak jsme si vybrali vás. Oba. Na ničem jiném se asi neshodneme.') },
  ],
  terms: t(
    'Each side pays half of your fee, 1,500 marks together, whatever you decide. Nobody has to obey you: if one side refuses, you have no police to send.',
    'Každá strana platí půlku tvé odměny, dohromady 1 500 marek, ať rozhodneš jakkoli. Poslechnout tě nikdo nemusí: když jedna strana odmítne, nemáš koho poslat.'),

  documents: [
    { id: 'lease', marks: ['stall'], title: t('Lease of a parking place', 'Nájem stání'), rows: [
      t('Tenant: Iris', 'Nájemce: Iris'),
      t('Place: [[stall|number 14]]', 'Stání: [[stall|číslo 14]]'),
      t('Cars stand inside the lines.', 'Auta stojí uvnitř čar.'),
      t('Disputes are decided by an arbiter both sides accept.', 'Spory rozhodne rozhodce, na kterém se strany shodnou.')],
      note: t('An arbitration clause: people agree who will judge them before they fall out.', 'Doložka: lidé se dohodnou, kdo je rozsoudí, ještě než se pohádají.') },
    { id: 'photo', marks: ['lines', 'bumper'], title: t('Photo from the owner of the car park', 'Fotka od majitelky parkoviště'), rows: [
      t('Taken at 17:42, after the crash.', 'Pořízeno v 17:42, po nárazu.'),
      t('The white car stands [[lines|across 14 and 15]].', 'Bílé auto stojí [[lines|přes 14 a 15]].'),
      t('Damage: [[bumper|front bumper and light]].', 'Poškození: [[bumper|přední nárazník a světlo]].')] },
    { id: 'bill', marks: ['door'], title: t('Bill from the garage', 'Účet z opravny'), rows: [
      t('Front bumper and light: 12,500', 'Přední nárazník a světlo: 12 500'),
      t('[[door|Right rear door]]: 5,500', '[[door|Pravé zadní dveře]]: 5 500'),
      t('Total: 18,000 marks', 'Celkem: 18 000 marek')] },
    { id: 'statement', marks: ['stopped'], title: t('Theo’s statement, written by Sureguard', 'Theovo vyjádření, sepsal Sureguard'), rows: [
      t('“I reversed at walking pace.', '„Couval jsem krokem.'),
      t('Before the turn I [[stopped|stopped and looked around]].”', 'Před zatočením jsem [[stopped|zastavil a rozhlédl se]].“')] },
    { id: 'recording', paid: true, marks: ['van', 'nostop'], title: t('Camera recording, the whole day', 'Záznam z kamery, celý den'), rows: [
      t('08:10. An [[van|Ironhold van fills half of 14]]. Iris parks beside it, over the line. The van leaves at noon.', '8:10. [[van|Dodávka Ironholdu zabírá půl stání 14]]. Iris parkuje vedle ní, přes čáru. V poledne dodávka odjíždí.'),
      t('17:41. Theo’s car reverses out [[nostop|in one go, without stopping]].', '17:41. Theovo auto vycouvá [[nostop|naráz, bez zastavení]].')] },
  ],
  buy: t('The owner sells the recording of the whole day for 600 marks. It would come out of your pocket.', 'Majitelka prodá záznam celého dne za 600 marek. Zaplatíš ho ze svého.'),

  links: [
    { id: 'line', a: 'stall', b: 'lines', text: t('She rents one place and stood on two.', 'Pronajaté má jedno stání a stála na dvou.') },
    { id: 'door', a: 'bumper', b: 'door', text: t('He hit the front. The bill also has a rear door on it.', 'Náraz byl zepředu. Na účtu jsou i zadní dveře.') },
    { id: 'stop', a: 'stopped', b: 'nostop', text: t('He says he stopped. The recording says he didn’t.', 'Tvrdí, že zastavil. Na záznamu nezastavil.') },
    { id: 'van', a: 'stall', b: 'van', text: t('Her place was half taken by her own agency’s van.', 'Půlku jejího stání zabrala dodávka její vlastní agentury.') },
  ],
  noLink: t('Those two places don’t contradict each other.', 'Tahle dvě místa si neodporují.'),

  questions: [
    { id: 't-saw', who: 'theo', mood: 'nervous', ask: t('Did you see the white car before you reversed?', 'Věděl jste o bílém autě, než jste začal couvat?'),
      say: t('I knew it was close. I thought I’d make it.', 'Věděl jsem, že je blízko. Myslel jsem, že to vyjde.'),
      then: { who: 'iris', mood: 'angry', say: t('There. He knew.', 'Vidíš. Věděl to.') } },
    { id: 'i-when', who: 'iris', mood: 'calm', ask: t('When did you park?', 'Kdy jste zaparkovala?'),
      say: t('In the morning, just after eight. Then I was in the café all day. I didn’t go near the car.', 'Ráno, chvíli po osmé. Pak jsem byla celý den v kavárně. K autu jsem se nedostala.'),
      then: { who: 'theo', mood: 'calm', say: t('All day across two spaces. And nobody else was allowed in.', 'Celý den přes dvě místa. A nikdo jiný se tam nevešel.') } },
    { id: 'i-line', who: 'iris', mood: 'nervous', needs: 'line', ask: t('Why were you standing on 15 as well?', 'Proč jste stála i na patnáctce?'),
      say: t('It was only a bit over. There was no other way to get in that morning. Ask whoever stood next to me.', 'Bylo to jen kousek. Ráno se tam jinak vejít nedalo. Zeptejte se toho, kdo stál vedle.'),
      then: { who: 'theo', mood: 'nervous', say: t('I didn’t see anybody next to her. By the afternoon she was there alone.', 'Já vedle ní nikoho neviděl. Odpoledne už tam stála sama.') } },
    { id: 'i-door', who: 'iris', mood: 'caught', needs: 'door', ask: t('How did he damage a rear door by hitting the front?', 'Jak vám nárazem zepředu poškodil zadní dveře?'),
      say: t('The door is older. I had it all done at once. I should have said so.', 'Ty dveře jsou starší. Nechala jsem to opravit najednou. Měla jsem to říct.'),
      then: { who: 'theo', mood: 'angry', say: t('Five and a half thousand! And you’d have let me pay it.', 'Pět a půl tisíce! A nechala bys mě to zaplatit.') } },
    { id: 't-stop', who: 'theo', mood: 'nervous', needs: 'stop', ask: t('The recording shows you never stopped. Why did you write that you did?', 'Podle záznamu jste nezastavil. Proč jste napsal, že ano?'),
      say: t('Sureguard wrote it. I signed it. They said it would be better that way.', 'Napsal to Sureguard. Já to podepsal. Prý to tak bude lepší.'),
      then: { who: 'iris', mood: 'angry', say: t('So that’s how Sureguard does it. They write, you sign.', 'Takže takhle to Sureguard dělá. Oni napíšou a ty podepíšeš.') } },
    { id: 'i-van', who: 'iris', mood: 'angry', needs: 'van', ask: t('Why didn’t you say it was an Ironhold van?', 'Proč jste neřekla, že to byla dodávka Ironholdu?'),
      say: t('Because they protect me. Would you accuse the only people who come when you call?', 'Protože mě chrání. Kdo by žaloval jediné lidi, kteří přijedou, když zavolá?'),
      then: { who: 'theo', mood: 'nervous', say: t('She has a point. I wouldn’t say it about mine either.', 'Něco na tom je. Já bych to o těch svých taky neřekl.') } },
  ],

  offer: { who: 'magnus', mood: 'calm', aside: t('The others are waiting outside.', 'Ostatní čekají za dveřmi.'),
    say: t('We have forty disputes like this a month. We are looking for one arbiter to send them all to. I’m not asking for anything. I just thought you should know.',
      'Takových sporů máme čtyřicet měsíčně. Hledáme rozhodce, kterému bychom je posílali všechny. O nic nežádám. Jen jsem si říkal, že to máte vědět.'),
    options: {
      later: t('Let’s talk after the verdict.', 'Promluvíme si po verdiktu.'),
      no: t('Not now. I’m judging your client.', 'Teď ne. Soudím vaši klientku.'),
      tell: t('I’ll tell the other side about this.', 'O tomhle řeknu druhé straně.') } },

  duties: [
    { id: 'pay', text: t('Pay within 14 days', 'Zaplatit do 14 dnů') },
    { id: 'parts', text: t('Pay in three monthly parts', 'Zaplatit ve třech měsíčních splátkách') },
    { id: 'van', needs: 'van', text: t('Pay within 14 days, and Ironhold keeps its vans out of rented places', 'Zaplatit do 14 dnů a Ironhold nebude stát na cizích stáních') },
  ],
  reasons: [
    { id: 'mover', fits: [100, 80], proof: ['t-saw', 'stop', 'recording'], text: t('Whoever is moving answers for where they go.', 'Kdo se hýbe, odpovídá za to, kam jede.') },
    { id: 'share', fits: [80, 50, 20], proof: ['line'], text: t('Everyone answers for their own part of the damage.', 'Každý odpovídá za svůj díl škody.') },
    { id: 'rule', fits: [50, 20, 0], proof: ['line'], text: t('Whoever breaks the rules of the place bears the risk.', 'Kdo poruší pravidla místa, nese riziko.') },
    { id: 'honest', fits: [80, 50, 20], proof: ['i-door', 't-stop', 'i-van'], text: t('Whoever hides something from the arbiter loses the benefit of the doubt.', 'Kdo rozhodci něco zatají, tomu se v pochybnostech nevěří.') },
  ],

  // Morning after. {final}, {award}, {rest} are filled in with amounts.
  events: {
    'appeal-sureguard': { from: 'Sureguard', text: t('We have taken your verdict to Codex, the third court. The reasoning does not carry the sum.', 'Váš verdikt jsme předložili Codexu, třetímu soudu. Odůvodnění tu částku neunese.') },
    'appeal-ironhold': { from: 'Ironhold', text: t('We have taken your verdict to Codex. If that is the reason, our client should have got more.', 'Váš verdikt jsme předložili Codexu. S takovým důvodem měla naše klientka dostat víc.') },
    'codex-overturns': { from: 'Codex', text: t('Two courts have disagreed, so the third one decides. We split the damage from the crash in half: {final} marks. The arbiter did not show how the reason leads to the ruling.', 'Dva soudy se neshodly, rozhoduje tedy třetí. Škodu z nárazu dělíme napůl: {final} marek. Rozhodce nedoložil, jak jeho důvod vede k verdiktu.') },
    'codex-upholds': { from: 'Codex', text: t('We would have reasoned it differently, but we reach the same result. The verdict stands.', 'Odůvodnili bychom to jinak, ale docházíme ke stejnému výsledku. Verdikt platí.') },
    'theo-pays': { from: 'Theo', text: t('Sureguard has sent {final} marks. They will put up my premium. I haven’t slept much, but it’s done.', 'Sureguard poslal {final} marek. Zvednou mi kvůli tomu pojistné. Moc jsem toho nenaspal, ale je to za mnou.') },
    'theo-parts': { from: 'Theo', text: t('The first part of {final} marks is on its way. Thank you for the time. Ask me again in two months.', 'První splátka z {final} marek je na cestě. Díky za čas. Zeptejte se mě znovu za dva měsíce.') },
    'theo-free': { from: 'Theo', text: t('I don’t owe anything. I still take the long way round her café.', 'Nic nedlužím. Kavárnu stejně obcházím obloukem.') },
    'sureguard-drops': { from: 'Sureguard', text: t('We have paid, as always. Please note that you are no longer on our list of recommended arbiters.', 'Zaplatili jsme jako vždy. Berte prosím na vědomí, že už nejste na našem seznamu doporučených rozhodců.') },
    'ironhold-content': { from: 'Ironhold', text: t('Our client is satisfied. A pleasure to deal with someone who understands business.', 'Klientka je spokojená. Rádi jednáme s někým, kdo rozumí obchodu.') },
    'ironhold-accepts': { from: 'Ironhold', text: t('We expected more. We accept it, this time. Fighting Sureguard over a bumper would cost us more than the bumper.', 'Čekali jsme víc. Tentokrát to bereme. Prát se s Sureguardem o nárazník by nás stálo víc než ten nárazník.') },
    'ironhold-force': { from: { en: 'Street News', cs: 'Pouliční noviny' }, text: t('Ironhold refused the verdict. Since six in the morning two of its people have been standing at Theo’s door and want the remaining {rest} marks.', 'Ironhold verdikt odmítl. Od šesti ráno stojí u Theových dveří dva jeho lidé a chtějí zbylých {rest} marek.') },
    'force-stands': { from: 'Sureguard', text: t('We sent four people to Theo’s door. By noon Ironhold had left. Both agencies will charge their clients for the morning.', 'K Theovým dveřím jsme poslali čtyři lidi. V poledne Ironhold odjel. To ráno zaplatí klienti obou agentur.') },
    'force-paid': { from: 'Sureguard', text: t('We paid Ironhold the rest. It was cheaper than a fight. We don’t say it was right.', 'Zbytek jsme Ironholdu zaplatili. Vyšlo to levněji než bitka. Netvrdíme, že to bylo správně.') },
    'iris-closes': { from: 'Iris', text: t('I’m closed this week. The money for the repair was the money for coffee and rent.', 'Tenhle týden mám zavřeno. Peníze na opravu byly peníze na kávu a na nájem.') },
    'van-ignored': { from: 'Ironhold', text: t('We were not a party to your dispute, so your order about our vans does not concern us. We park where we need to.', 'Stranou vašeho sporu jsme nebyli, takže se nás váš zákaz netýká. Parkujeme, kde potřebujeme.') },
    contract: { from: 'Magnus', text: t('You’ll find 3,000 marks in the envelope, an advance for next month. The first six files come on Monday.', 'V obálce najdete 3 000 marek, zálohu na příští měsíc. Prvních šest spisů přivezeme v pondělí.') },
    leak: { from: { en: 'Street News', cs: 'Pouliční noviny' }, text: t('Who does the arbiter work for? An Ironhold man was alone in the office before the verdict. Sureguard says nobody told them.', 'Pro koho rozhodce pracuje? Před verdiktem byl v kanceláři sám člověk z Ironholdu. Sureguardu o tom prý nikdo neřekl.') },
    told: { from: { en: 'Street News', cs: 'Pouliční noviny' }, text: t('The arbiter told both sides that Ironhold had offered work before the verdict. Ironhold calls it a misunderstanding.', 'Rozhodce oběma stranám oznámil, že mu Ironhold před verdiktem nabídl práci. Ironhold mluví o nedorozumění.') },
    'truth-recording': { late: true, from: { en: 'The owner of the car park', cs: 'Majitelka parkoviště' }, text: t('I finally watched the whole recording. That morning an Ironhold van took half of Iris’s place, so she stood over the line. And Theo never stopped. You didn’t ask, so I’m telling you now.', 'Konečně jsem si pustila celý záznam. Ráno stála dodávka Ironholdu na půlce Irisina stání, proto parkovala přes čáru. A Theo vůbec nezastavil. Nikdo se mě nezeptal, tak to říkám teď.') },
    'truth-paint': { late: true, from: { en: 'The garage', cs: 'Opravna' }, text: t('One more thing about that rear door. There was red paint in the scratch, like the stripe on Ironhold vans. It may mean nothing. Plenty of cars are red.', 'Ještě k těm zadním dveřím. V tom škrábanci byla červená barva, jako má pruh na dodávkách Ironhold. Nemusí to nic znamenat. Červených aut je spousta.') },
    'declined-force': { from: { en: 'Street News', cs: 'Pouliční noviny' }, text: t('No arbiter wanted the car park case. Ironhold’s people went to Theo’s door and took 18,000 marks. Nobody wrote down a reason.', 'Případ parkoviště žádný rozhodce nechtěl. Lidé z Ironholdu si došli k Theovým dveřím pro 18 000 marek. Důvod nikdo nezapsal.') },
    'declined-libra': { from: { en: 'Street News', cs: 'Pouliční noviny' }, text: t('Libra took the car park case and ruled in one afternoon: Theo pays everything. Ironhold owns a share in Libra.', 'Parkoviště převzala Libra a rozhodla za jedno odpoledne: Theo zaplatí všechno. Ironhold má v Libře podíl.') },
  },
};
