// Case: the broken nose. The victim has no agency, so nobody stands behind him, and nobody pays his half of the fee.
const t = (en, cs) => ({ en, cs });
export default {
  id: 'nose', day: 7, place: 'bar', maxQuestions: 3, fee: 300, echo: 'kitchen', title: t('The man without an agency', 'Muž bez agentury'), seats: ['abel', 'rufus'],
  about: t('Rufus broke Abel’s nose in the bar. Abel carries crates for a living and has no agency. Nobody else wanted the case.', 'Rufus zlomil v baru Abelovi nos. Abel se živí nošením beden a nemá žádnou agenturu. Případ nikdo jiný nechtěl.'),
  wants: { abel: t('6,300 nokts, three weeks’ wages', '6 300 noktů, mzdu za tři týdny'), rufus: t('to pay the doctor and nothing more', 'zaplatit doktora a dost') },
  arrival: [
    { who: 'abel', mood: 'angry', puts: 'bill', say: t('I don’t pay anybody, so nobody came with me. I’ll say it straight away, so that you don’t wait for them.', 'Nikomu neplatím, takže se mnou nikdo nepřišel. Říkám to rovnou, ať na ně nečekáte.') },
    { who: 'rufus', mood: 'nervous', when: ['!rufusBroke', '!rufusFixed'], puts: 'money', say: t('I hit him. Once. I’m not proud of it. But he isn’t a saint either.', 'Praštil jsem ho. Jednou. Nejsem na to hrdý. Ale svatý není ani on.') },
    { who: 'rufus', mood: 'away', when: ['rufusFixed', '!rufusBroke'], puts: 'money', say: t('I hit him. Once. I’m making fourteen new doors, for nothing, as you said. I went for a beer and he laughed about the old ones.', 'Praštil jsem ho. Jednou. Dělám čtrnáct nových dvířek, zadarmo, podle vašeho verdiktu. Šel jsem na pivo a on se smál těm starým.') },
    { who: 'rufus', mood: 'angry', when: 'rufusBroke', say: t('I hit him. Once. You know what kind of week I’ve had, you signed it.', 'Praštil jsem ho. Jednou. Jaký mám týden, to víte, je pod ním váš podpis.') },
    { who: 'abel', mood: 'calm', say: t('I work with my hands and my back. With this I can’t even breathe on the stairs.', 'Živím se rukama a zády. S tímhle se ani nenadechnu na schodech.') },
  ],
  terms: t('Abel can’t pay his half, so you get 300 nokts instead of 600. If Rufus doesn’t pay him, Abel has no agency to send. Only what people think of Rufus is left.', 'Abel svou půlku zaplatit nemůže, takže místo 600 noktů dostaneš 300. Když mu Rufus nezaplatí, nemá Abel koho poslat. Zbude jen to, co si o Rufusovi myslí ostatní.'),
  documents: [
    { id: 'doctor', by: 'abel', title: t('Doctor’s note', 'Zpráva od doktora'), rows: [
      t('Broken nose, set. [[week|One week without heavy work]].', 'Zlomený nos, srovnaný. [[week|Týden bez těžké práce]].'), t('Treatment: 500 nokts, not paid.', 'Ošetření: 500 noktů, nezaplaceno.')] },
    { id: 'abel', by: 'abel', title: t('What Abel said, written down by the barman', 'Co řekl Abel, zapsal barman'), rows: [
      t('“I make 300 a day. [[three|I’ll be out for three weeks]].', '„Beru 300 denně. [[three|Budu mimo tři týdny]].'), t('[[quiet|I never touched him and I never said a word]].', '[[quiet|Nesáhl jsem na něj a neřekl ani slovo]].'),
      t('The next morning some fellow in a grey coat carried my crates for me. He didn’t want anything and he didn’t say his name.”', 'Ráno potom za mě bedny odnosil nějaký chlap v šedém kabátu. Nic za to nechtěl a jméno neřekl.“')] },
    { id: 'rufus', by: 'rufus', title: t('What Rufus wrote', 'Co napsal Rufus'), rows: [
      t('“[[shove|He shoved me first]]. I turned round and hit him.”', '„[[shove|On do mě strčil první]]. Otočil jsem se a praštil ho.“')] },
    { id: 'barman', title: t('What the barman saw', 'Co viděl barman'), rows: [
      t('Abel laughed and said: [[words|“Here comes the man with the crooked doors.”]]', 'Abel se smál a řekl: [[words|„Hele, chlap s křivýma dvířkama.“]]'), t('[[first|Rufus walked across the whole room to him]].', '[[first|Rufus k němu šel přes celou místnost]].')] },
    { id: 'market', paid: 300, sale: t('The market keeps a list of who carried crates and when. 300 nokts and they open it.', 'Na trhu mají seznam, kdo kdy nosil bedny. Za 300 noktů ho otevřou.'), title: t('List of porters at the market', 'Seznam nosičů na trhu'), rows: [
      t('Abel: [[back|back at work on the second day]], half the load.', 'Abel: [[back|druhý den zpátky v práci]], poloviční náklad.')] },
  ],
  links: [
    { id: 'weeks', against: 'abel', a: 'week', b: 'three', text: t('The doctor wrote one week. Abel wants three.', 'Doktor napsal týden. Abel chce tři.') },
    { id: 'joke', against: 'abel', a: 'quiet', b: 'words', text: t('Abel says he said nothing. The barman heard him.', 'Abel tvrdí, že nic neřekl. Barman ho slyšel.') },
    { id: 'walk', against: 'rufus', a: 'shove', b: 'first', text: t('Nobody shoved Rufus. He crossed the room to get to Abel.', 'Nikdo do Rufuse nestrčil. K Abelovi šel přes celou místnost.') },
    { id: 'crates', against: 'abel', a: 'three', b: 'back', text: t('Abel wants three weeks’ wages and went back on the second day.', 'Abel chce mzdu za tři týdny a druhý den zase nosil.') },
  ],
  questions: [
    { id: 'a-agency', who: 'abel', mood: 'angry', ask: t('Why don’t you have an agency?', 'Proč nemáte agenturu?'),
      say: t('Forty nokts a month is forty nokts. And Pennywatch asks who you owe. I don’t like that question.', 'Čtyřicet noktů měsíčně je čtyřicet noktů. A Pennywatch se ptá, komu dlužíte. Tu otázku nemám rád.'),
      then: { who: 'rufus', mood: 'calm', say: t('He isn’t missing much.', 'O moc nepřišel.') } },
    { id: 'r-broke', who: 'rufus', mood: 'away', when: 'rufusBroke', ask: t('How much could you pay now?', 'Kolik byste dokázal zaplatit hned?'),
      say: t('Nothing. I sold the saw because of what I had to pay. What I have are two hands, and one of them is the reason we’re here.', 'Nic. Pilu jsem prodal, abych měl na to, co po mně chtěl verdikt. Zbyly mi dvě ruce a kvůli jedné z nich tu jsme.'),
      then: { who: 'abel', mood: 'away', say: t('I know what that’s like. It doesn’t mend my nose.', 'To znám. Nos mi to nespraví.') } },
    { id: 'r-money', who: 'rufus', mood: 'nervous', when: '!rufusBroke', ask: t('How much could you pay now?', 'Kolik byste dokázal zaplatit hned?'),
      say: t('Two thousand. Anything above that, I’d have to make him a table.', 'Dva tisíce. Nad to už bych mu musel leda udělat stůl.'),
      then: { who: 'abel', mood: 'calm', say: t('I don’t have a room for a table.', 'Nemám místnost, kam bych ho dal.') } },
    { id: 'r-walk', who: 'rufus', mood: 'away', needs: 'walk', ask: t('You crossed the whole room. Who shoved you?', 'Šel jste přes celou místnost. Kdo do vás strčil?'),
      say: t('Nobody. He laughed. The whole bar laughed. I wanted it to stop.', 'Nikdo. Smál se. Smál se celý bar. Chtěl jsem, aby přestali.'),
      then: { who: 'abel', mood: 'nervous', say: t('It stopped.', 'To přestali.') } },
    { id: 'a-joke', who: 'abel', mood: 'smile', needs: 'joke', ask: t('What did you say to him?', 'Co jste mu řekl?'),
      say: t('About the doors. Everybody says it. I’m just the one with nobody behind him.', 'O těch dvířkách. To říkají všichni. Jen za mnou nikdo nestojí.'),
      then: { who: 'rufus', mood: 'nervous', say: t('That isn’t why. I didn’t know who you were.', 'Tím to nebylo. Nevěděl jsem, kdo jste.') } },
    { id: 'a-weeks', who: 'abel', mood: 'away', needs: 'weeks', ask: t('The doctor says one week. Where do three come from?', 'Doktor píše týden. Kde se vzaly tři?'),
      say: t('From what I owe. If I say one week, somebody will make it three days. I’m used to being beaten down.', 'Z toho, co dlužím. Když řeknu týden, někdo z toho udělá tři dny. Jsem zvyklý, že se smlouvá dolů.'),
      then: { who: 'rufus', mood: 'calm', say: t('That I understand.', 'Tomu rozumím.') } },
  ],
  parts: [
    { id: 'share', cls: 'four', name: t('Blame, Rufus : Abel', 'Vina Rufus : Abel'), options: [100, 80, 50, 0].map((x) => ({ id: x, text: t(`${x}:${100 - x}`, `${x}:${100 - x}`) })) },
    { id: 'loss', if: (v) => v.share > 0, name: t('What it comes to', 'Kolik to dělá'), options: [
      { id: 2600, text: t('2,600: a week’s wages and the doctor', '2 600: týden mzdy a doktor') },
      { id: 5200, text: t('5,200: the same twice, because a blow is more than its bill', '5 200: totéž dvakrát, protože rána je víc než účet za ni') },
      { id: 6300, text: t('6,300: as Abel asks', '6 300: jak žádá Abel') }] },
    { id: 'duty', if: (v) => v.share > 0, name: t('How', 'Jak'), options: [{ id: 'pay', text: t('All at once', 'Najednou') }, { id: 'parts', text: t('200 nokts a week', '200 noktů týdně') }, { id: 'work', text: t('Rufus carries the crates for Abel until he has worked it off', 'Rufus bude nosit bedny za Abela, dokud to neodpracuje') }] },
  ],
  summary: (v) => { const n = v.share ? Math.round(v.loss * v.share / 100) : 0; return n ? (v.duty === 'work' ? t(`Rufus works off ${n} nokts.`, `Rufus odpracuje ${n} noktů.`) : t(`Rufus pays ${n} nokts.`, `Rufus zaplatí ${n} noktů.`)) : t('Rufus pays nothing.', 'Rufus neplatí nic.'); },
  reasons: [
    { id: 'cause', p: 'cause', fits: (v) => v.share >= 80 && v.loss !== 5200, proof: ['walk', 'doctor', 'r-walk'], text: t('Whoever caused the damage puts it right. No less and no more.', 'Kdo škodu způsobil, ten ji napraví. Ani míň, ani víc.') },
    { id: 'share', p: 'share', fits: (v) => v.share > 0 && v.share < 100, proof: ['joke', 'a-joke'], text: t('Everyone answers for their own part of the damage.', 'Každý odpovídá za svůj díl škody.') },
    { id: 'deter', p: 'deter', fits: (v) => v.share >= 80 && v.loss !== 2600, proof: ['walk', 'r-walk'], text: t('Whoever hits pays more than they broke. Otherwise hitting is only a matter of price.', 'Kdo bije, zaplatí víc, než kolik rozbil. Jinak je rána jen otázka ceny.') },
    { id: 'honest', p: 'honest', fits: (v) => v.share < 100, proof: ['walk', 'weeks', 'joke', 'crates'], text: t('Whoever hides something from the arbiter loses the benefit of the doubt.', 'Kdo rozhodci něco zatají, tomu se v pochybnostech nevěří.') },
  ],
  sound: (v, has) => (v.loss === 6300 ? !has('weeks') && !has('crates') : true),
  settle(k) {
    const v = k.v, n = v.share ? Math.round(v.loss * v.share / 100) : 0, broke = k.flags.rufusBroke; k.earn(300);
    const odds = .25 + .1 * k.why.points + (k.trust.people - 40) / 120 + (k.flags.rufusFixed ? .1 : 0) + (v.duty === 'pay' ? (broke ? -.5 : n > 3000 ? -.2 : .05) : v.duty === 'parts' ? .12 : .1);
    if (!n) { k.ev('abel-nothing'); k.move('people', -7); k.move('pennywatch', 4); k.flag('abelAlone'); }
    else if (k.roll('keeps') < odds + (k.has('talk-nose') ? .15 : 0)) { k.ev(v.duty === 'work' ? 'rufus-carries' : v.duty === 'parts' ? 'rufus-weekly' : 'rufus-paid'); k.flag('abelPaid'); k.move('people', 9); k.move('pennywatch', 2); }
    else if (k.trust.people >= 56) { k.ev('rufus-late', 'street-turns'); k.flag('abelPaid'); k.move('people', 6); }
    else { k.ev('rufus-late', 'abel-alone'); k.flag('abelAlone'); k.move('people', -6); if (k.roll('window') < .5) { k.ev('abel-hammer'); k.flag('hammer'); } }
    if (v.loss === 5200 && n) k.ev('double-price');
    if (n && k.has('a-joke') && v.share === 100) k.ev('rufus-joke');
    k.ev(k.roll('truth') < .5 ? 'truth-barman' : 'truth-abel'); k.vars({ final: n });
  },
  refuse(k) { k.ev('refused'); k.flag('abelAlone'); k.flag('noseRefused'); k.move('people', -9); },
  events: {
    'abel-nothing': { from: 'Abel', text: t('So that’s how it is without an agency. I thought so. I only wanted to hear it from somebody.', 'Takže takhle to je bez agentury. Myslel jsem si to. Jen jsem to chtěl od někoho slyšet.') },
    'rufus-carries': { from: t('The market', 'Trh'), text: t('Rufus has been carrying crates here since five in the morning. He’s slow, but he has mended two barrows. Abel sits next to him and gives advice.', 'Rufus tu od pěti od rána nosí bedny. Je pomalý, ale spravil dva vozíky. Abel sedí vedle a radí mu.') },
    'rufus-weekly': { from: 'Abel', text: t('He brought the first two hundred. He put it on the table and turned to go. Then he sat down for a while.', 'Přinesl prvních dvě stě. Položil je na stůl a měl se k odchodu. Pak si na chvíli sedl.') },
    'rufus-paid': { from: 'Abel', text: t('{final} nokts, all at once. I paid the doctor. It’s a strange feeling when somebody has to do something because of you.', '{final} noktů, najednou. Doktor je zaplacený. Zvláštní pocit, když kvůli vám někdo něco musí.') },
    'rufus-late': { from: 'Pennywatch', text: t('We don’t cover blows, only damage. Whether our client pays the {final} nokts is up to him.', 'Rány nekryjeme, jen škody. Jestli klient těch {final} noktů zaplatí, je na něm.') },
    'street-turns': { from: t('Street News', 'Pouliční noviny'), text: t('Rufus didn’t pay Abel. All day nobody would order as much as a shelf from him. In the evening he brought the money.', 'Rufus Abelovi nezaplatil. Celý den si u něj nikdo neobjednal ani poličku. Večer peníze přinesl.') },
    'abel-alone': { from: 'Abel', text: t('He didn’t pay. I went to ask him three times. What should I do now? Read him your verdict aloud?', 'Nezaplatil. Třikrát jsem za ním byl. Co mám teď dělat? Přečíst mu váš verdikt nahlas?') },
    'abel-hammer': { from: t('Street News', 'Pouliční noviny'), text: t('Somebody broke all the windows of the carpenter’s workshop at night. Abel says he was asleep. Nobody asked who would confirm it.', 'Někdo v noci rozbil v truhlářově dílně všechna okna. Abel říká, že spal. Kdo mu to dosvědčí, se nikdo neptal.') },
    'double-price': { from: t('Street News', 'Pouliční noviny'), text: t('Price list from the bar: a blow to the nose now costs double. The regulars have started counting to ten.', 'Ceník z baru: rána do nosu teď stojí dvojnásobek. Štamgasti začali počítat do deseti.') },
    'rufus-joke': { from: 'Rufus', text: t('You didn’t write down what he said to me. It isn’t an excuse. I just think it should be there.', 'Není tam napsáno, co mi řekl. Není to omluva. Jen si myslím, že by to tam být mělo.') },
    'truth-barman': { late: true, from: t('The barman', 'Barman'), text: t('I should have told you I’d poured Rufus five on an empty stomach. And that I was laughing the loudest.', 'Měl jsem vám říct, že jsem Rufusovi nalil pět na lačno. A že jsem se smál nejhlasitěji.') },
    'truth-abel': { late: true, from: t('A woman from the market', 'Žena z trhu'), text: t('Abel had an agency once. They charged him for a fight he didn’t start and he has never paid anybody since.', 'Abel kdysi agenturu měl. Naúčtovali mu rvačku, kterou nezačal, a od té doby neplatí nikomu.') },
    refused: { from: t('Street News', 'Pouliční noviny'), text: t('Nobody will hear the porter’s case. “No agency, no fee,” said Libra. He went back to work the next day, breathing through his mouth.', 'Nosičův případ nikdo nevyslechne. „Bez agentury není odměna,“ řekla Libra. Druhý den šel zpátky do práce a dýchá pusou.') },
  },
};
