// The first case is short: two papers would be enough, there are three. The game teaches itself on it.
const t = (en, cs) => ({ en, cs });
export default {
  id: 'coat', day: 1, place: 'cafe', maxQuestions: 2, fee: 300, title: t('The coat', 'Kabát'), seats: ['milo', 'dario'],
  about: t('One grey coat was left on the rack in the café. Two people say it is theirs.', 'V kavárně zůstal na věšáku jeden šedý kabát. Dva lidé tvrdí, že je jejich.'),
  wants: { milo: t('the coat', 'ten kabát'), dario: t('the coat', 'ten kabát') },
  arrival: [
    { who: 'milo', mood: 'smile', say: t('Evening. It’s only a coat, I know. But it’s cold and it’s mine.', 'Dobrý večer. Je to jen kabát, já vím. Ale je zima a je můj.') },
    { who: 'dario', mood: 'angry', puts: 'tea', say: t('It’s mine. I hung it there, went to wash my hands, and he was putting it on.', 'Můj. Pověsil jsem ho, šel si umýt ruce a on si ho zatím oblékal.') },
    { who: 'milo', mood: 'nervous', say: t('We don’t want to fight over a coat. Tell us whose it is and we’ll keep to it.', 'Kvůli kabátu se prát nechceme. Řekněte, čí je, a my se podle toho zařídíme.') },
  ],
  terms: t('Both sides pay you 150 nokts each, whatever you decide. That is how you live: from the people you judge.', 'Každá strana ti zaplatí 150 noktů, ať rozhodneš jakkoli. Z toho žiješ: z peněz lidí, které soudíš.'),
  documents: [
    { id: 'cbutton', at: [196, 74], spot: t('The coat', 'Kabát'), title: t('The coat: buttons', 'Kabát: knoflíky'), rows: [
      t('Grey, size L. The second button is [[button|sewn on with red thread]].', 'Šedý, velikost L. Druhý knoflík je [[button|přišitý červenou nití]].')] },
    { id: 'cpocket', at: [204, 104], spot: t('The pocket', 'Kapsa'), title: t('The coat: left pocket', 'Kabát: levá kapsa'), rows: [
      t('[[ticket|A train ticket, today, 18:20]]. Wet at the edges.', '[[ticket|Jízdenka na vlak, dnes, 18:20]]. Na okrajích mokrá.')] },
    { id: 'chook', at: [236, 66], spot: t('The next hook', 'Vedlejší háček'), title: t('The empty hook next to it', 'Prázdný háček vedle'), rows: [
      t('Under it there is [[hook|a fresh puddle on the floor]]. Something wet hung here too.', 'Pod ním je [[hook|čerstvá louže]]. Viselo tu ještě něco mokrého.')] },
    { id: 'nail', at: [352, 66], spot: t('A nail by the back door', 'Hřebík u zadních dveří'), title: t('A nail by the back door', 'Hřebík u zadních dveří'), rows: [
      t('An old grey coat hangs on it, a third one, its cuffs singed. “That one is here every evening,” says Iris. “Whose it is? I’ve never asked.”', 'Visí na něm starý šedý kabát, už třetí. Má ožehlé manžety. „Ten tu visí každý večer,“ říká Iris. „Čí je? Nikdy jsem se neptala.“')] },
    { id: 'milo', by: 'milo', title: t('What Milo wrote', 'Co napsal Milo'), rows: [
      t('“I’ve had it for three years.', '„Mám ho tři roky.'),
      t('[[never|Nobody ever mended anything on it]].', '[[never|Nikdy se na něm nic nespravovalo]].'),
      t('I [[walked|came on foot, straight from home]]. [[only|There was only one coat on the rack]].”', 'Přišel jsem [[walked|pěšky, rovnou z domova]]. [[only|Na věšáku visel jen jeden]].“')] },
    { id: 'dario', by: 'dario', title: t('What Dario wrote', 'Co napsal Dario'), rows: [
      t('“I got off the train and went in for a tea.', '„Vystoupil jsem z vlaku a šel na čaj.'),
      t('I bought the coat in a second-hand shop. [[clean|There was nothing in the pockets]].”', 'Kabát je z druhé ruky. [[clean|V kapsách nic nebylo]].“')] },
  ],
  links: [
    { id: 'mended', a: 'button', b: 'never', against: 'milo', text: t('The coat has been mended. Milo says it never was.', 'Kabát je spravovaný. Milo tvrdí, že nikdy nebyl.') },
    { id: 'train', a: 'ticket', b: 'walked', against: 'milo', text: t('There is a train ticket in the pocket. Milo came on foot.', 'V kapse je jízdenka na vlak. Milo přišel pěšky.') },
    { id: 'two', a: 'hook', b: 'only', against: 'milo', text: t('Something wet hung on the next hook too. So there were two.', 'Na vedlejším háčku viselo taky něco mokrého. Kabáty tedy byly dva.') },
    { id: 'pocket', a: 'ticket', b: 'clean', against: 'dario', text: t('Dario says the pockets were empty. They are not.', 'Dario tvrdí, že v kapsách nic nebylo. Je v nich jízdenka.') },
  ],
  questions: [
    { id: 'm-mark', who: 'milo', mood: 'nervous', ask: t('How would you know your coat among others?', 'Jak poznáte svůj kabát mezi ostatními?'),
      say: t('It’s grey. It hangs like mine. I don’t know, who looks at their own coat?', 'Je šedý. Visí jako můj. Nevím, kdo se kouká na vlastní kabát?'),
      then: { who: 'dario', mood: 'angry', say: t('I do. When you have one, you look.', 'Já. Když máte jen jeden, tak se koukáte.') } },
    { id: 'm-button', who: 'milo', mood: 'away', needs: 'mended', ask: t('Somebody sewed on a button with red thread. Who?', 'Někdo tu přišil knoflík červenou nití. Kdo?'),
      say: t('Not me. Then it isn’t mine. But mine hung right there and looked the same. So where is it?', 'Já ne. Tak to není můj. Jenže můj visel hned vedle a vypadal stejně. Kde teda je?'),
      then: { who: 'dario', mood: 'calm', say: t('There were two grey ones, that’s true. I hung mine on the left.', 'Dva šedé tam byly, to je pravda. Já ten svůj pověsil vlevo.') } },
    { id: 'd-ticket', who: 'dario', mood: 'away', needs: 'pocket', ask: t('You wrote that the pockets were empty. There is a ticket.', 'Podle vás byly kapsy prázdné. Je v nich jízdenka.'),
      say: t('Empty of money, I meant. The ticket is mine. I forgot, I came straight off a shift.', 'Myslel jsem bez peněz. Ta jízdenka je moje. Zapomněl jsem na ni, jdu rovnou z práce.'),
      then: { who: 'milo', mood: 'smile', say: t('He forgets a ticket, but a button he remembers.', 'Jízdenku zapomene, ale knoflík si pamatuje.') } },
    { id: 'd-button', who: 'dario', mood: 'smile', ask: t('Is there anything special about your coat?', 'Je na vašem kabátu něco zvláštního?'),
      say: t('A button my sister sewed on. She only had red thread.', 'Knoflík, co mi přišila sestra. Měla jen červenou nit.'),
      then: { who: 'milo', mood: 'nervous', say: t('He could have looked at it while we were waiting.', 'Toho si mohl všimnout, když jsme čekali.') } },
  ],
  parts: [
    { id: 'coat', name: t('Who gets the coat', 'Kdo dostane kabát'), options: [{ id: 'dario', text: t('Dario', 'Dario') }, { id: 'milo', text: t('Milo', 'Milo') }, { id: 'cafe', text: t('Nobody yet, it stays in the café', 'Zatím nikdo, zůstane v kavárně') }] },
    { id: 'other', name: t('And the other grey coat, the missing one', 'A ten druhý šedý kabát, který chybí'), options: [{ id: 'look', text: t('The café will ask around for it', 'Kavárna se po něm poptá') }, { id: 'ask', needs: 'heard-coat', text: t('The café will ask the man by the back door as well', 'Kavárna se zeptá i toho pána u zadních dveří') }, { id: 'leave', text: t('Nobody will look for it', 'Hledat se nebude') }] },
  ],
  summary: (v) => ({ dario: t('Dario leaves with the coat.', 'S kabátem odejde Dario.'), milo: t('Milo leaves with the coat.', 'S kabátem odejde Milo.'), cafe: t('The coat stays on its hook.', 'Kabát zůstane viset.') })[v.coat],
  reasons: [
    { id: 'proof', p: 'proof', fits: () => true, proof: ['mended', 'm-button', 'd-button', 'm-card'], text: t('Whoever wants something has to show it is theirs.', 'Kdo něco chce, musí doložit, že je to jeho.') },
    { id: 'honest', p: 'honest', fits: (v) => v.coat !== 'milo', proof: ['mended', 'train', 'pocket'], text: t('Whoever tells the arbiter something untrue loses the benefit of the doubt.', 'Kdo rozhodci neřekne pravdu, tomu se v pochybnostech nevěří.') },
    { id: 'keeper', p: 'rule', fits: (v) => v.other !== 'leave' || v.coat === 'cafe', proof: ['two', 'm-button'], text: t('Whoever takes something in to look after answers for it.', 'Kdo si vezme věc do úschovy, odpovídá za ni.') },
  ],
  sound: (v, has) => (v.coat === 'milo' ? !has('mended') && !has('m-card') : true),
  settle(k) {
    k.earn(300); const c = k.v.coat, two = k.roll('truth') < .75;
    k.flag(c === 'dario' ? 'coatDario' : c === 'milo' ? 'coatMilo' : 'coatCafe'); k.ev(`coat-${c}`);
    k.move('people', k.why.points >= 2 ? 6 : -3);
    if (k.v.other !== 'leave') { k.ev(k.v.other === 'ask' ? 'man-asked' : 'iris-asks'); k.move('people', 2); }
    if (c === 'milo') k.ev('dario-cold');
    if (k.v.other !== 'leave' || k.roll('itself') < .4) k.ev(two ? (c === 'milo' ? 'second-milo' : 'second') : 'no-second'); else k.ev('not-looked');
  },
  refuse(k) { k.flag('coatCafe'); k.flag('coatRefused'); k.ev('refused'); k.move('people', -5); },
  events: {
    'coat-dario': { from: 'Dario', text: t('Thank you. My sister says next time she will use yellow thread, so that nobody can argue.', 'Díky. Sestra vzkazuje, že příště vezme žlutou nit, aby se nedalo hádat.') },
    'coat-milo': { from: 'Milo', text: t('Thanks. It’s warm. The button is a bit odd, but one gets used to it.', 'Díky, hřeje. Ten knoflík je trochu divný, ale zvyknu si.') },
    'coat-cafe': { from: 'Iris', text: t('It’s hanging here with a note on it. Four people have come to look at it already, as if it were a picture.', 'Visí tu s cedulkou. Už se na něj přišli podívat čtyři lidé, jako na obraz.') },
    'dario-cold': { from: 'Dario', text: t('I went home in a shirt. I’ll keep to what you said, because I promised to. I still know whose coat it was.', 'Šel jsem domů v košili. Budu se toho držet, protože jsem to slíbil. Čí ten kabát byl, vím stejně.') },
    'iris-asks': { from: 'Iris', text: t('I’ve asked everybody who was here. And I’ve put up a sign: coats at your own risk. It won’t help, but it’s up.', 'Obešla jsem všechny, kdo tu byli. A pověsila jsem ceduli: za odložené věci neručíme. Nepomůže to, ale visí.') },
    'man-asked': { from: 'Iris', text: t('I asked him. He is wearing his own coat, he says. He thanked me for asking. Only at home did it occur to me that I hadn’t asked his name.', 'Zeptala jsem se ho. Svůj kabát má prý na sobě. Poděkoval, že se někdo ptá. Až doma mi došlo, že nevím, jak se jmenuje.') },
    'not-looked': { late: true, from: t('The hotel', 'Hotel'), text: t('A grey coat was left in one of our rooms. The guest says it isn’t his, that he took it in a café. Nobody has asked about it, so we gave it to the porter.', 'V jednom pokoji zůstal šedý kabát. Host říká, že není jeho, že ho má z nějaké kavárny. Nikdo se po něm neptal, tak ho dostal vrátný.') },
    second: { late: true, from: t('A guest from the hotel', 'Host z hotelu'), text: t('I took somebody else’s grey coat from the café by mistake. I’m sending it back. There’s a library card in it, name of Milo.', 'Omylem mám z kavárny cizí šedý kabát. Posílám ho zpátky. Je v něm průkazka do knihovny na jméno Milo.') },
    'second-milo': { late: true, from: 'Milo', text: t('A man from the hotel brought my coat back. The real one. So now I have two, and I have to walk past the depot every day.', 'Host z hotelu mi přinesl můj kabát. Ten pravý. Takže teď mám dva a každý den chodím kolem depa.') },
    'no-second': { late: true, from: 'Iris', text: t('Nobody has brought any other coat. Maybe there were two. Maybe there was only ever one.', 'Žádný další kabát nikdo nepřinesl. Možná byly dva. A možná byl celou dobu jen jeden.') },
    refused: { from: 'Iris', text: t('They went down again and stood by the rack for an hour. Then both left without it. It’s still here.', 'Sešli dolů a hodinu stáli u věšáku. Pak oba odešli bez něj. Visí tu pořád.') },
  },
};
