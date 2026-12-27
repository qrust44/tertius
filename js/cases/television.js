// Case: the television. The accused does not come. The clues lie in the street.
const t = (en, cs) => ({ en, cs });
export default {
  id: 'television', day: 4, place: 'closed', site: 'street', maxQuestions: 3, fee: 1200, title: t('The empty chair', 'Prázdná židle'), seats: ['iris', 'milo'], absent: 'dario',
  about: t('A week ago somebody carried the television out of Iris’s café at night. She says it was Dario. He was invited and did not come.', 'Před týdnem někdo v noci odnesl z Irisiny kavárny televizi. Podle ní to byl Dario. Přišlo mu pozvání, ale nedorazil.'),
  wants: { iris: t('6,000 nokts and his name in public', '6 000 noktů a jeho jméno veřejně'), milo: t('nothing, he is a witness', 'nic, je svědek'), dario: t('nobody knows', 'to nikdo neví') },
  arrival: [
    { who: 'iris', mood: 'angry', puts: 'remote', say: t('It was Dario. He sat under that television every evening before his shift. Now it’s gone and so is he.', 'Byl to Dario. Každý večer před směnou pod tou televizí seděl. Teď je pryč ona i on.') },
    { who: 'iris', mood: 'away', when: 'irisShut', say: t('I’ve been closed since Monday because of the car. And on top of it this. How many verdicts like that can one café take?', 'Od pondělka mám kvůli autu zavřeno. A k tomu tohle. Kolik takových verdiktů jedna kavárna vydrží?') },
    { who: 'iris', mood: 'smile', when: 'theoPaid', say: t('You sorted out the car for me. So I didn’t send Ironhold to look for him, I came to you.', 'S tím autem jste mi pomohli. Tak jsem na něj neposlala Ironhold a přišla sem.') },
    { who: 'milo', mood: 'nervous', say: t('I saw him from my window. Three in the morning. Grey coat, something big in his arms.', 'Viděl jsem ho z okna. Ve tři ráno. Šedý kabát a v náručí něco velkého.') },
    { who: 'iris', mood: 'calm', say: t('That chair is for him. It has been empty for an hour. What does that tell you?', 'Ta židle je pro něj. Hodinu je prázdná. Co vám to říká?') },
  ],
  terms: t('You can judge somebody who doesn’t come. But nobody will hear his side, and you have to say how he can still speak up.', 'Rozhodnout můžeš i o někom, kdo nepřijde. Jen nikdo neuslyší jeho stranu a ty musíš říct, jestli se ještě smí ozvat.'),
  documents: [
    { id: 'camera', by: 'iris', title: t('Camera from the café, one frame', 'Kamera v kavárně, jeden snímek'), rows: [
      t('[[night|Last Wednesday, 3:12]]. A figure in a grey coat with something large. No face.', '[[night|Minulá středa, 3:12]]. Postava v šedém kabátu s něčím velkým. Tvář není vidět.')] },
    { id: 'witness', by: 'milo', title: t('What Milo wrote', 'Co napsal Milo'), rows: [
      t('“[[saw|I recognised his face under the street lamp]].', '„[[saw|Poznal jsem ho podle obličeje pod lampou]].'),
      t('I live opposite, on the second floor.”', 'Bydlím naproti ve druhém patře.“')] },
    { id: 'invites', by: 'iris', title: t('Invitations for Dario', 'Pozvánky pro Daria'), rows: [
      t('Sent on Thursday, Saturday and Monday.', 'Odeslány ve čtvrtek, v sobotu a v pondělí.'),
      t('All three [[signed|signed for by Pennywatch]].', 'Všechny tři [[signed|převzal a podepsal Pennywatch]].')] },
    { id: 'penny', by: 'dario', title: t('Letter from Pennywatch', 'Dopis od Pennywatche'), rows: [
      t('We don’t know where our client is.', 'Nevíme, kde klient je.'),
      t('[[none|We have received no invitation]].', '[[none|Žádná pozvánka nám nepřišla]].')] },
    { id: 'lamp', at: [892, 230], spot: t('The street lamp', 'Pouliční lampa'), title: t('The street lamp opposite the café', 'Lampa naproti kavárně'), rows: [
      t('It shines. An old note is still taped to it: [[dark|out of order from Sunday to Thursday]], waiting for the glass. Sorry.', 'Svítí. Pořád je na ní starý lístek: [[dark|od neděle do čtvrtka nesvítí]], čekám na sklo. Omlouvám se.'),
      t('No signature. Nobody on the street knows who mends the lamps. Everybody thinks that somebody pays him.', 'Bez podpisu. Kdo tu spravuje lampy, v ulici nikdo neví. Každý si myslí, že ho někdo platí.')] },
    { id: 'lock', at: [980, 250], spot: t('The café door', 'Dveře kavárny'), title: t('The lock on the café door', 'Zámek u kavárny'), rows: [
      t('Not a scratch. Whoever came in had a key, or the door was open.', 'Ani škrábnutí. Kdo šel dovnitř, měl klíč, nebo bylo otevřeno.')] },
    { id: 'pawn', paid: 700, sale: t('The pawnbroker by the station will show you his book for 700 nokts.', 'Zastavárník u nádraží ti za 700 noktů ukáže svoji knihu.'), title: t('The pawnbroker’s book', 'Kniha ze zastavárny'), rows: [
      t('A television, 2,000 nokts. [[pawned|Taken in on Tuesday at 14:00]] from a man who signed as D.', 'Televize, 2 000 noktů. [[pawned|Přijata v úterý ve 14:00]] od muže, který podepsal D.')] },
  ],
  links: [
    { id: 'blind', against: 'milo', a: 'saw', b: 'dark', text: t('Milo saw a face under a lamp that was out of order that night.', 'Milo viděl tvář pod lampou, která tu noc nesvítila.') },
    { id: 'hidden', against: 'dario', a: 'signed', b: 'none', text: t('Pennywatch signed for the invitations and says it never got them.', 'Pennywatch pozvánky převzal a tvrdí, že žádné nedostal.') },
    { id: 'early', against: 'iris', a: 'night', b: 'pawned', text: t('The pawnbroker had his television a day before Iris lost hers.', 'Zastavárník měl svoji televizi den předtím, než Iris o tu svou přišla.') },
  ],
  questions: [
    { id: 'i-key', who: 'iris', mood: 'calm', ask: t('Who has a key to the café?', 'Kdo má klíče od kavárny?'),
      say: t('I do. The woman who cleans. And the hotel porter, for deliveries. I’ve known him for years.', 'Já. Paní na úklid. A vrátný z hotelu kvůli dodávkám. Toho znám léta.'),
      then: { who: 'milo', mood: 'calm', say: t('And Dario? Does he have one?', 'A Dario? Ten je má?') } },
    { id: 'i-worth', who: 'iris', mood: 'away', ask: t('How old was the television?', 'Jak byla ta televize stará?'),
      say: t('Six years. It would cost six thousand to buy a new one. Three, if I’m honest, for that one.', 'Šest let. Nová stojí šest tisíc. Za tu mou by byly tři, když mám být poctivá.'),
      then: { who: 'milo', mood: 'smile', say: t('It hummed.', 'Hučela.') } },
    { id: 'm-coat', who: 'milo', mood: 'angry', when: 'coatMilo', ask: t('The man wore a grey coat. You are wearing one.', 'Ten člověk měl šedý kabát. Vy máte taky šedý.'),
      say: t('You gave it to me yourself, on Sunday! Half the street wears grey. I’m only saying what I saw.', 'Ten mám přece podle vašeho verdiktu! Šedý nosí půl ulice. Já jen říkám, co jsem viděl.'),
      then: { who: 'iris', mood: 'nervous', say: t('I hadn’t thought of that.', 'Tohle mě nenapadlo.') } },
    { id: 'i-coat', who: 'iris', mood: 'angry', when: 'coatDario', ask: t('How many people here have a grey coat?', 'Kolik lidí tu nosí šedý kabát?'),
      say: t('Dario. You’ve given it to him in writing. And Milo has one, or had.', 'Dario. Ten to má od vás i písemně. A Milo taky jeden má, nebo měl.'),
      then: { who: 'milo', mood: 'nervous', say: t('And mine is still missing. There were two, remember.', 'A můj se pořád hledá. Byly dva, víte?') } },
    { id: 'i-rack', who: 'iris', mood: 'caught', when: 'coatCafe', ask: t('There’s always some grey coat hanging at your place. Whose?', 'U vás pořád visí nějaký šedý kabát. Čí?'),
      say: t('One is yours to decide. And the one by the back door… he’s there every evening. I’ve never asked his name.', 'Jeden čeká na váš verdikt. A ten u zadních dveří… ten chlap tam bývá každý večer. Nikdy jsem se nezeptala, jak se jmenuje.'),
      then: { who: 'milo', mood: 'calm', say: t('So anybody could have been wearing it.', 'Takže ho mohl mít na sobě kdokoli.') } },
    { id: 'm-lamp', who: 'milo', mood: 'away', needs: 'blind', ask: t('The lamp was dark that night. How did you see a face?', 'Ta lampa tu noc nesvítila. Jak jste viděl obličej?'),
      say: t('Then I didn’t see it. I saw the coat and the walk. The rest I added when Iris said Dario.', 'Tak neviděl. Viděl jsem kabát a chůzi. Zbytek jsem si domyslel, když Iris řekla Dario.'),
      then: { who: 'iris', mood: 'angry', say: t('Don’t put this on me.', 'Nesvádějte to na mě.') } },
    { id: 'i-hide', who: 'iris', mood: 'calm', needs: 'hidden', ask: t('Pennywatch is hiding the invitations. Why, do you think?', 'Pennywatch pozvánky zapírá. Proč asi?'),
      say: t('Because he owes them. If I get anything out of him, there’ll be nothing left for them.', 'Protože jim dluží. Když z něj něco dostanu já, na ně už nezbude.'),
      then: { who: 'milo', mood: 'calm', say: t('So he may not even know he was invited.', 'Takže třeba ani neví, že ho někdo zval.') } },
  ],
  parts: [
    { id: 'guilt', name: t('Dario', 'Dario'), options: [
      { id: 'guilty', text: t('took it. The verdict is final.', 'to udělal. Verdikt je konečný.') },
      { id: 'open', text: t('took it, unless he comes by Sunday and shows otherwise.', 'to udělal, ledaže do neděle přijde a doloží opak.') },
      { id: 'unproven', text: t('cannot be judged on this evidence.', 'se podle těchhle důkazů odsoudit nedá.') }] },
    { id: 'amount', if: (v) => v.guilt !== 'unproven', name: t('What the television is worth', 'Kolik má televize cenu'), options: [{ id: 6000, text: t('6,000, a new one', '6 000, jako nová') }, { id: 3000, text: t('3,000, a six-year-old one', '3 000, šest let stará') }] },
    { id: 'public', name: t('What the street will learn', 'Co se dozví ulice'), options: [
      { id: 'list', if: (v) => v.guilt !== 'unproven', text: t('His name goes on the list. Nobody trades with him.', 'Jeho jméno přijde na seznam. Nikdo s ním neobchoduje.') },
      { id: 'papers', text: t('The whole file is posted on the door, without the list.', 'Celý spis bude viset na dveřích, bez seznamu.') },
      { id: 'none', text: t('Nothing. Only Iris and Pennywatch get it.', 'Nic. Dostane to jen Iris a Pennywatch.') }] },
  ],
  summary: (v) => (v.guilt === 'unproven' ? t('Dario pays nothing for now.', 'Dario zatím neplatí nic.') : t(`Dario owes ${v.amount} nokts.`, `Dario dluží ${v.amount} noktů.`)),
  reasons: [
    { id: 'proof', p: 'proof', fits: (v) => v.guilt === 'unproven', proof: ['blind', 'm-lamp', 'early', 'i-key'], text: t('Whoever wants something has to show it is theirs to ask.', 'Kdo něco chce, musí doložit, že na to má právo.') },
    { id: 'hear', p: 'hear', fits: (v) => v.guilt !== 'guilty', proof: ['hidden', 'i-hide'], text: t('Nobody is judged for good until they have been heard.', 'Nikdo není odsouzen nadobro, dokud ho někdo nevyslechne.') },
    { id: 'rule', p: 'rule', fits: (v) => v.guilt !== 'unproven', proof: ['camera', 'invites', 'hidden'], text: t('What was agreed counts. Whoever is invited and stays away bears the risk.', 'Platí, co bylo dohodnuto. Kdo na pozvání nepřijde, nese riziko.') },
    { id: 'honest', p: 'honest', fits: (v) => v.guilt !== 'guilty', proof: ['hidden', 'blind', 'm-lamp'], text: t('Whoever hides something from the arbiter loses the benefit of the doubt.', 'Kdo rozhodci něco zatají, tomu se v pochybnostech nevěří.') },
  ],
  sound: (v, has) => (v.guilt === 'guilty' ? !(has('blind') || has('early')) : true),
  settle(k) {
    const v = k.v, did = k.roll('truth') < .5, against = v.guilt !== 'unproven'; k.earn(1200);
    let over = k.appeal(against ? 'pennywatch' : 'ironhold');
    if (v.guilt === 'guilty' && !over) {
      k.move('ironhold', 6); k.move('pennywatch', -9);
      if (k.roll('raid') < .6 - .1 * k.why.points) { k.ev('raid'); k.flag('raid'); k.move('people', -8); } else k.ev('penny-refuses');
    } else if (v.guilt === 'open' && !over) {
      k.move('ironhold', 1);
      if (k.roll('comes') < .5 + (k.has('talk-television') ? .25 : 0) + (k.flags.coatDario ? .2 : 0)) { k.ev(did ? 'comes-guilty' : 'comes-clear'); k.flag('darioCame'); k.move('people', 7); k.move('pennywatch', 3); } else { k.ev('silence'); k.move('people', 2); }
    } else if (!over) { k.ev('iris-lock'); k.flag('irisThanks', false); k.move('ironhold', -8); k.move('pennywatch', 6); k.move('people', k.why.points >= 2 ? 5 : -4); }
    if (v.public === 'list') { k.ev(over ? 'list-stays' : 'listed'); k.flag('darioListed'); k.move('people', did ? -1 : -7); }
    if (v.public === 'papers') { k.ev(k.has('blind') ? 'papers-milo' : 'papers'); if (k.has('m-lamp')) k.flag('owl'); k.move('people', 5); }
    if (v.public === 'none') { k.ev('whispers'); k.move('people', -4); }
    if (!k.flags.darioCame) k.ev(did ? 'truth-dario' : 'truth-porter'); k.flag(did ? 'darioDid' : 'darioInnocent'); k.vars({ amount: v.amount || 0 });
  },
  refuse(k) { k.ev('refused'); k.move('people', -7); k.move('ironhold', -5); },
  events: {
    'codex-overturns': { from: 'Codex', text: t('The third court cancels the verdict. From these papers one cannot get where the arbiter got. The matter stays open.', 'Třetí soud verdikt ruší. Z těchhle papírů se tam, kam rozhodce, dojít nedá. Věc zůstává otevřená.') },
    raid: { from: t('Street News', 'Pouliční noviny'), text: t('Ironhold went to collect the {amount} nokts at the depot. Pennywatch sent three men with torches. Two people were hurt, neither of them was Dario.', 'Ironhold si šel pro {amount} noktů do depa. Pennywatch poslal tři muže s baterkami. Dva lidé jsou zranění, Dario mezi nimi nebyl.') },
    'penny-refuses': { from: 'Pennywatch', text: t('We do not recognise a verdict on a client who was not there. Send it to him, if you know the address. We’d be glad of it as well.', 'Verdikt nad klientem, který u toho nebyl, neuznáváme. Pošlete mu ho, jestli máte adresu. Nám by se taky hodila.') },
    'comes-guilty': { from: 'Dario', text: t('I read it on the door. I took it. They wanted the money from me by that Friday and I took what I saw every day. I’ll pay it off, two hundred a week.', 'Četl jsem to na dveřích. Vzal jsem ji. Chtěli po mně peníze do toho pátku a já vzal to, na co jsem se denně koukal. Splatím to, dvě stě týdně.') },
    'comes-clear': { from: 'Dario', text: t('I was sleeping at my sister’s because of the debt, she’ll tell you so. Nobody told me about any chair. Thank you for leaving the door open.', 'Spal jsem kvůli dluhům u sestry, ta vám to potvrdí. O žádné židli mi nikdo neřekl. Díky, že jste nechali otevřeno.') },
    silence: { from: 'Iris', text: t('I made a coffee for him and waited till midnight, just so that nobody could say anything. He didn’t come. He’s got until Sunday, I’ll make it every night.', 'Uvařila jsem mu kávu a čekala do půlnoci, aby nikdo nemohl nic říct. Nepřišel. Má čas do neděle, budu ji vařit každý večer.') },
    'iris-lock': { from: 'Iris', text: t('So nobody did it. I’ve bought a new lock, and Ironhold is charging me more, because I’m “a risk”.', 'Takže to neudělal nikdo. Mám nový zámek a Ironhold mi zdražil, protože jsem prý riziko.') },
    listed: { from: t('Street News', 'Pouliční noviny'), text: t('Dario is on the list. The baker won’t sell to him, the hotel won’t take him in. “It’s nothing personal,” says the baker, “I just don’t want to end up on it too.”', 'Dario je na seznamu. Pekař mu neprodá chleba, hotel ho neubytuje. „Nic osobního,“ říká pekař, „jen tam nechci skončit taky.“') },
    'list-stays': { from: t('Street News', 'Pouliční noviny'), text: t('Codex cancelled the verdict, but nobody has taken Dario off the list. Nobody knows whose job that is.', 'Codex verdikt zrušil, ale Daria ze seznamu nikdo neškrtl. Nikdo neví, čí je to práce.') },
    papers: { from: t('Street News', 'Pouliční noviny'), text: t('People stood reading the file on the door until dark. Everyone has an opinion. Nobody has a television.', 'Lidé četli spis na dveřích až do tmy. Názor má každý. Televizi nikdo.') },
    'papers-milo': { from: 'Milo', text: t('The whole street has read that I saw a face in the dark. They call me the Owl now. I deserve it.', 'Celá ulice si přečetla, že jsem viděl tvář ve tmě. Říkají mi Sova. Patří mi to.') },
    whispers: { from: 'Iris', text: t('People keep asking what you decided and I don’t know what I’m allowed to say. So they make it up.', 'Lidé se mě ptají, jak to dopadlo, a já nevím, co smím říct. Tak si to vymýšlejí.') },
    'truth-dario': { late: true, from: t('The pawnbroker', 'Zastavárník'), text: t('Dario has been in to buy a television back. He brought it on the Thursday and I didn’t write it in the book. He had half the money and he asked me not to tell anyone. I’m telling you.', 'Byl tu Dario, chtěl vykoupit zpátky televizi. Přinesl ji ve čtvrtek a do knihy jsem ji nezapsal. Měl půlku peněz a prosil, ať to nikomu neříkám. Vám to říkám.') },
    'truth-porter': { late: true, from: t('The hotel', 'Hotel'), text: t('We found a television in the porter’s room. It hums. We let him go and are sending it back to the café. He had a grey coat, if that helps.', 'V pokoji vrátného jsme našli televizi. Hučí. Vrátný skončil a my ji posíláme do kavárny. Měl šedý kabát, jestli vám to pomůže.') },
    refused: { from: t('Street News', 'Pouliční noviny'), text: t('Nobody judged the television. Ironhold went to look for it itself, door by door. It found three televisions. None of them hummed.', 'Televizi nikdo nesoudil. Ironhold ji šel hledat sám, dveře po dveřích. Našel tři. Žádná nehučela.') },
  },
};
