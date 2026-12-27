// Case: the bought court. Somebody wants the old verdicts opened, and it doesn't stop at Candor's.
const t = (en, cs) => ({ en, cs });
export default {
  id: 'candor', day: 13, place: 'vault', maxQuestions: 3, fee: 1500, echo: 'courts', title: t('Case 114', 'Případ 114'), seats: ['abel', 'vera'],
  about: t('It has come out that Candor sells verdicts. Abel lost one there eleven years ago and wants it opened. After him there are sixty more people waiting on the stairs.', 'Vyšlo najevo, že Candor prodává verdikty. Abel tam před jedenácti lety jeden prohrál a chce ho otevřít. Za ním čeká na schodech dalších šedesát lidí.'),
  wants: { abel: t('his verdict cancelled and 40,000 marks', 'zrušit ten verdikt a 40 000 marek'), vera: t('the old cases to stay closed', 'aby staré případy zůstaly zavřené') },
  arrival: [
    { who: 'abel', mood: 'calm', say: t('Eleven years ago they wrote here that I had started a fight. I hadn’t. Since then I’ve paid no agency and trusted no paper.', 'Před jedenácti lety tu napsali, že jsem začal rvačku. Nezačal. Od té doby neplatím žádné agentuře a nevěřím žádnému papíru.') },
    { who: 'vera', mood: 'calm', puts: 'tome', say: t('Six hundred cases a year. It’s possible that one of my colleagues was weak. He no longer works here. Must we burn the house down because of him?', 'Šest set případů ročně. Je možné, že jeden z mých kolegů byl slabý. Už tu nepracuje. Musíme kvůli němu zapálit celý dům?') },
    { who: 'vera', mood: 'smile', when: 'courtCandor', say: t('On Sunday you confirmed one of our verdicts yourself. I assume you didn’t do it because it was bought.', 'V neděli jste jeden náš verdikt sami potvrdili. Předpokládám, že ne proto, že byl koupený.') },
    { who: 'vera', mood: 'nervous', when: 'courtsOpen', say: t('It was your sheet on the door that started it. Since Sunday people have been asking what we cost.', 'Začalo to tím vaším listem na dveřích. Od neděle se nás lidé ptají, kolik stojíme.') },
    { who: 'abel', mood: 'away', when: 'noseRefused', say: t('When Rufus broke my nose, you didn’t take it. Today it was open here. So I’m trying again.', 'Když mi Rufus zlomil nos, nevzali jste to. Dneska tu bylo otevřeno. Tak to zkouším znovu.') },
    { who: 'abel', mood: 'away', when: ['abelAlone', '!noseRefused'], say: t('You judged for me once as well. It didn’t bring me anything. But nobody had paid for it, I know that.', 'Vy jste pro mě taky jednou soudili. Nic mi to nepřineslo. Ale vím, že to nikdo nekoupil.') },
    { who: 'abel', mood: 'nervous', say: t('And one more thing. People on the stairs are asking who will look into your drawers.', 'A ještě něco. Lidi na schodech se ptají, kdo se podívá do šuplíků vám.') },
  ],
  terms: t('If old verdicts can be opened, nothing is ever over. If they can’t, a bought one holds for good. And whatever you say about Candor, somebody will want to try it on you.', 'Když se staré verdikty dají otevřít, nikdy nic neskončí. Když ne, ten koupený platí navždy. A co řekneš o Candoru, to bude někdo chtít vyzkoušet na tobě.'),
  documents: [
    { id: 'old', by: 'abel', title: t('Candor, case 114, eleven years ago', 'Candor, případ 114, před jedenácti lety'), rows: [
      t('Abel started it. He pays 3,000 marks.', 'Začal to Abel. Zaplatí 3 000 marek.'), t('[[three|Three witnesses who have nothing to do with each other]].', '[[three|Tři svědci, kteří spolu nemají nic společného]].'), t('A fourth witness has been crossed out: “I saw it from the ladder. Abel didn’t start it.” Reason: he belongs to no agency.', 'Čtvrtý svědek je škrtnutý: „Viděl jsem to ze žebříku. Abel nezačal.“ Důvod: nepatří k žádné agentuře.'),
      t('Fee: [[usual|1,200, as usual]].', 'Odměna: [[usual|1 200 jako obvykle]].')] },
    { id: 'ledger', at: [62, 84], spot: t('The open drawer', 'Otevřený šuplík'), title: t('Candor’s own book', 'Vlastní kniha Candoru'), rows: [
      t('114: [[five|5,000 received]]. No name.', '114: [[five|přijato 5 000]]. Beze jména.'), t('Similar lines go back twelve years, [[hands|in four different hands]].', 'Podobné řádky sahají dvanáct let zpátky, [[hands|čtyřmi různými rukopisy]].')] },
    { id: 'vera', by: 'vera', title: t('Vera’s statement', 'Veřino prohlášení'), rows: [
      t('“[[single|It was one man]]. He left in the spring.”', '„[[single|Byl to jeden člověk]]. Na jaře odešel.“')] },
    { id: 'claim', by: 'abel', title: t('What Abel asks for', 'Co žádá Abel'), rows: [
      t('3,000 marks back. And 37,000 because [[jobless|for eleven years nobody would give him work]].', '3 000 marek zpátky. A 37 000, protože [[jobless|mu jedenáct let nikdo nedal práci]].')] },
    { id: 'market', title: t('Letter from the market', 'Dopis z trhu'), rows: [
      t('Abel has carried crates here [[steady|every week since that winter]]. We’d like to keep him.', 'Abel tu nosí bedny [[steady|od té zimy každý týden]]. Rádi bychom si ho nechali.')] },
    { id: 'yours', when: 'bound', title: t('A letter pushed under your door', 'Dopis pod tvými dveřmi'), rows: [
      t('“We know what came to you from Ironhold. We have the receipt. Judge Candor nice and strictly.”', '„Víme, co ti přišlo od Ironholdu. Máme potvrzení. Suď Candor pěkně přísně.“')] },
    { id: 'clean', when: '!bound', title: t('A letter pushed under your door', 'Dopis pod tvými dveřmi'), rows: [
      t('“We looked for something on you and found nothing. That means you are either honest or careful.”', '„Hledali jsme na tebe něco a nic nenašli. Takže je to tady buď poctivé, nebo opatrné.“')] },
    { id: 'cards', paid: 800, sale: t('The man who left in the spring has kept the cards of the witnesses. He wants 800 marks for them.', 'Ten, kdo na jaře odešel, si nechal kartičky svědků. Chce za ně 800 marek.'), title: t('Cards of the witnesses', 'Kartičky svědků'), rows: [
      t('[[same|The same three people]] saw a fight in case 114. And in nineteen others.', '[[same|Stejní tři lidé]] viděli rvačku v případu 114. A v devatenácti dalších.')] },
  ],
  links: [
    { id: 'price', against: 'vera', a: 'usual', b: 'five', text: t('The verdict says 1,200. In the book there is 5,000.', 'Ve verdiktu stojí 1 200. V knize je 5 000.') },
    { id: 'four', against: 'vera', a: 'single', b: 'hands', text: t('One man, says Vera. The book was written by four.', 'Jeden člověk, říká Vera. Knihu psali čtyři.') },
    { id: 'worked', against: 'abel', a: 'jobless', b: 'steady', text: t('Nobody gave him work, says Abel. He has been carrying crates every week.', 'Práci mu prý nikdo nedal. Každý týden nosí na trhu bedny.') },
    { id: 'trio', against: 'vera', a: 'three', b: 'same', text: t('The three strangers have seen twenty fights together.', 'Ti tři cizí lidé viděli spolu dvacet rvaček.') },
  ],
  questions: [
    { id: 'v-when', who: 'vera', mood: 'away', ask: t('When did it start?', 'Kdy to začalo?'),
      say: t('Nobody ever came to buy a verdict. They came to say that they’d like to come more often. You know what I’m talking about.', 'Nikdy nepřišel nikdo, že chce koupit verdikt. Přišli říct, že by k nám rádi chodili častěji. Víte, o čem mluvím.'),
      then: { who: 'abel', mood: 'angry', say: t('I came once. That was enough.', 'Já přišel jednou. Stačilo.') } },
    { id: 'a-back', who: 'abel', mood: 'nervous', ask: t('What would change if I cancelled it?', 'Co se změní, když to zruším?'),
      say: t('Nothing. I’d carry crates. But I’d be a man who carries crates, not the one who started it.', 'Nic. Budu nosit bedny. Ale budu člověk, co nosí bedny, a ne ten, co si začal.'),
      then: { who: 'vera', mood: 'away', say: t('I would write you that myself, if it were only you.', 'Tohle bych vám napsala sama, kdybyste byl jediný.') } },
    { id: 'v-price', who: 'vera', mood: 'nervous', needs: 'price', ask: t('Where did the other 3,800 come from?', 'Odkud bylo těch zbylých 3 800?'),
      say: t('From the other side. The other side is dead by now, the agency has changed its name twice. Whom do you want to punish?', 'Od druhé strany. Ta už nežije a její agentura se dvakrát přejmenovala. Koho chcete potrestat?'),
      then: { who: 'abel', mood: 'calm', say: t('I didn’t say punish. I said open.', 'Neřekl jsem potrestat. Řekl jsem otevřít.') } },
    { id: 'v-four', who: 'vera', mood: 'angry', needs: 'four', ask: t('Four hands. Is one of them yours?', 'Čtyři rukopisy. Je jeden z nich váš?'),
      say: t('… The third one. For two years. We had no money for heating. I told myself that I only sell the verdicts I would have given anyway.', '… Ten třetí. Dva roky. Neměli jsme na topení. Říkala jsem si, že prodávám jen ty verdikty, které by tak dopadly i zadarmo.'),
      then: { who: 'abel', mood: 'nervous', say: t('And mine?', 'A ten můj?') } },
    { id: 'a-worked', who: 'abel', mood: 'away', needs: 'worked', ask: t('You had work. What are the 37,000 for?', 'Práci jste měl. Za co je těch 37 000?'),
      say: t('Somebody on the stairs told me to say it. That they beat it down anyway. You know I’m used to that.', 'To mi poradil někdo na schodech. Že se to stejně usmlouvá. Znáte mě, jsem na to zvyklý.'),
      then: { who: 'vera', mood: 'calm', say: t('And there will be sixty like that.', 'A takových přijde šedesát.') } },
    { id: 'v-trio', who: 'vera', mood: 'away', needs: 'trio', ask: t('Did nobody notice that they were always the same three?', 'Nikoho nenapadlo, že jsou to pořád ti samí tři?'),
      say: t('They were very good witnesses. They always remembered everything.', 'Byli to velmi dobří svědci. Vždycky si všechno pamatovali.'),
      then: { who: 'abel', mood: 'smile', say: t('Except me. One of them greeted me last week.', 'Kromě mě. Jeden z nich mě minulý týden pozdravil.') } },
  ],
  parts: [
    { id: 'old', name: t('Candor’s old verdicts', 'Staré verdikty Candoru'), options: [
      { id: 'all', text: t('All cancelled, the whole twelve years.', 'Všechny se ruší, celých dvanáct let.') }, { id: 'ask', text: t('Whoever asks gets a new hearing. Abel is the first.', 'Kdo o to požádá, bude znovu vyslechnut. Abel první.') }, { id: 'stand', text: t('They stand. What is closed is closed.', 'Platí. Co je zavřené, je zavřené.') }] },
    { id: 'sum', cls: 'three', if: (v) => v.old !== 'stand', name: t('Candor pays Abel', 'Candor zaplatí Abelovi'), options: [{ id: 0, text: t('nothing', 'nic') }, { id: 3000, text: t('3,000, what he paid', '3 000, co zaplatil') }, { id: 40000, text: t('40,000, as he asks', '40 000, jak žádá') }] },
    { id: 'own', name: t('And your own archive', 'A tvůj vlastní archiv'), options: [{ id: 'open', text: t('From tomorrow anybody may read it.', 'Od zítřka si ho může přečíst kdokoli.') }, { id: 'shut', text: t('Has nothing to do with this.', 'S tímhle nesouvisí.') }] },
  ],
  summary: (v) => { const n = v.sum, a = { all: ['All of Candor’s verdicts are cancelled.', 'Všechny verdikty Candoru se ruší.'], ask: ['Candor’s cases can be heard again.', 'Případy Candoru se dají otevřít znovu.'], stand: ['Candor’s verdicts stand.', 'Verdikty Candoru platí.'] }[v.old]; return n ? t(`${a[0]} Abel gets ${n} marks.`, `${a[1]} Abel dostane ${n} marek.`) : t(...a); },
  reasons: [
    { id: 'equal', p: 'equal', fits: (v) => v.old !== 'stand' && v.own === 'open', proof: ['price', 'four', 'v-when'], text: t('Whoever judges others has to let themselves be judged.', 'Kdo soudí druhé, musí se nechat soudit taky.') },
    { id: 'hear', p: 'hear', fits: (v) => v.old === 'ask', proof: ['trio', 'price', 'a-back'], text: t('Whoever wasn’t properly heard can come back, however late.', 'Koho pořádně nevyslechli, ten se může vrátit, i když pozdě.') },
    { id: 'rule', p: 'rule', fits: (v) => v.old === 'stand' || v.old === 'ask', proof: ['worked', 'a-worked', 'v-price'], text: t('A dispute has to end one day, otherwise nobody can build on it.', 'Spor musí jednou skončit, jinak se na něm nedá nic postavit.') },
    { id: 'honest', p: 'honest', fits: (v) => v.old !== 'stand', proof: ['four', 'price', 'v-four', 'trio'], text: t('Whoever hides something from the arbiter loses the benefit of the doubt.', 'Kdo rozhodci něco zatají, tomu se v pochybnostech nevěří.') },
  ],
  sound: (v, has) => (v.old === 'stand' ? !has('four') && !has('trio') : v.old === 'all' ? has('four') || has('trio') : true) && (v.sum === 40000 ? !has('worked') : true),
  settle(k) {
    const v = k.v; k.earn(1500); k.vars({ sum: v.sum || 0 });
    if (v.old === 'all') { k.ev(k.roll('all') < .5 ? 'all-murder' : 'all-queue'); k.flag('candorShut'); k.move('people', k.roll('all') < .5 ? -5 : 4); k.move('pennywatch', -5); }
    if (v.old === 'ask') { const good = k.roll('ask') < .6; k.ev(good ? 'ask-eleven' : 'ask-sixty'); k.move('people', good ? 6 : -2); k.move('pennywatch', -2); }
    if (v.old === 'stand') { k.ev('stand'); k.flag('candorStays'); k.move('people', -6); k.move('pennywatch', 4); k.move('ironhold', 3); }
    if (v.sum) { if (v.sum === 3000 || k.roll('pays') < .3) { k.ev('abel-gets'); k.move('people', 3); } else k.ev('candor-broke'); }
    if (v.own === 'open') { k.flag('archiveOpen'); if (k.flags.bound) { k.ev('own-bound'); k.move('people', -9); } else { k.ev(k.roll('own') < .5 ? 'own-read' : 'own-comma'); k.move('people', 6); } }
    else { k.ev(k.flags.bound ? 'shut-receipt' : 'shut-ask'); k.move('people', k.flags.bound ? -7 : -3); }
    k.ev(k.roll('truth') < .5 ? 'truth-witness' : 'truth-other');
  },
  refuse(k) { k.ev('refused'); k.flag('candorStays'); k.move('people', -7); },
  events: {
    'all-murder': { from: t('Street News', 'Pouliční noviny'), text: t('Twelve years are cancelled. Among them is a verdict on a man who burnt down a granary. He came for his money back and he is polite.', 'Dvanáct let je zrušených. Mezi nimi i verdikt nad mužem, který zapálil sýpku. Přišel si pro peníze zpátky a je zdvořilý.') },
    'all-queue': { from: 'Codex', text: t('Seven thousand verdicts are in the air. We have taken on eleven people. It will be a good decade for us, we don’t know about you.', 'Ve vzduchu visí sedm tisíc verdiktů. Přibrali jsme jedenáct lidí. Pro nás to bude dobré desetiletí, jak pro vás, nevíme.') },
    'ask-eleven': { from: 'Codex', text: t('Sixty people asked. Forty-nine of them, when they had to write down why, went home. Eleven cases are being heard. Abel’s was the first and it took an hour.', 'Požádalo šedesát lidí. Čtyřicet devět jich šlo domů, když měli napsat proč. Jedenáct případů běží. Abelův byl první a trval hodinu.') },
    'ask-sixty': { from: 'Candor', text: t('Everybody who ever lost with us has asked. Nobody who won. We’re looking for a bigger room.', 'Požádal každý, kdo u nás kdy prohrál. Nikdo z těch, kdo vyhráli. Hledáme větší místnost.') },
    stand: { from: 'Vera', text: t('Thank you. We have a new director and a new carpet. I’ve taken the third handwriting home with me and I burnt it. I thought that I’d feel better.', 'Děkuji. Máme nového ředitele a nový koberec. Ty stránky třetím rukopisem jsem odnesla domů a spálila. Myslela jsem, že se mi uleví.') },
    'abel-gets': { from: 'Abel', text: t('{sum} marks and a letter. It says there that I didn’t start it. I don’t know what to do with the money. The letter I carry in my shirt.', '{sum} marek a dopis. Stojí v něm, že jsem si nezačal. Co s penězi, nevím. Dopis nosím v košili.') },
    'candor-broke': { from: 'Candor', text: t('We don’t have {sum} marks. We have a carpet, a coat of arms and a very large archive. Which would he like?', '{sum} marek nemáme. Máme koberec, erb a velmi velký archiv. Co z toho by chtěl?') },
    'own-bound': { from: t('Street News', 'Pouliční noviny'), text: t('The arbiter opened the archive. On the third page there is a payment from Ironhold. It was put there honestly, with a receipt. We don’t know what to call that.', 'Archiv rozhodce je otevřený. Na třetí straně je platba od Ironholdu. Je tam poctivě, i s potvrzením. Nevíme, jak tomu říkat.') },
    'own-read': { from: t('Street News', 'Pouliční noviny'), text: t('People come to read the arbiter’s binder. Some look for mistakes, some look for themselves. So far nobody has torn anything out.', 'Do rozhodcova šanonu si chodí číst lidé. Někdo hledá chyby, někdo sebe. Zatím nikdo nic nevytrhl.') },
    'own-comma': { from: t('The neighbour above', 'Soused z patra'), text: t('I read all of it. I’d have decided three of them differently, and there’s a comma missing in one. Otherwise good night.', 'Přečetl jsem to celé. Tři z nich bych rozhodl jinak a v jednom chybí čárka. Jinak dobrou noc.') },
    'shut-receipt': { from: t('Street News', 'Pouliční noviny'), text: t('Candor yes, their own drawers no. Somebody sent us a receipt: Ironhold, to the arbiter. We’re printing it on the front page.', 'Candor ano, vlastní šuplíky ne. Někdo nám poslal potvrzení: Ironhold rozhodci. Otiskli jsme ho na první straně.') },
    'shut-ask': { from: t('The postman', 'Listonoš'), text: t('They ask me what you’ve got in the drawers. I say that bills. They look at me as if I’d been paid to say it.', 'Ptají se mě, co máte v šuplících. Říkám, že účty. Koukají na mě, jako by mi za to někdo platil.') },
    'truth-witness': { late: true, from: t('No signature', 'Bez podpisu'), text: t('I was one of the three. Forty marks a fight. I’ve never seen one in my life, I can’t stand blood.', 'Byl jsem jeden z těch tří. Čtyřicet marek za rvačku. V životě jsem žádnou neviděl, nesnesu krev.') },
    'truth-other': { late: true, from: t('A woman from the market', 'Žena z trhu'), text: t('I was there eleven years ago. Abel really did hit first. He was defending somebody and it seems he has forgotten it. I didn’t know whether to tell you.', 'Byla jsem tam před jedenácti lety. Abel opravdu praštil první. Někoho bránil a zřejmě na to zapomněl. Nevěděla jsem, jestli vám to mám říct.') },
    refused: { from: 'Candor', text: t('Since nobody wanted to look into it, we looked into it ourselves. We found nothing. The report costs 1,200 marks.', 'Protože se na to nikdo podívat nechtěl, podívali jsme se sami. Nic jsme nenašli. Zpráva stojí 1 200 marek.') },
  },
};
