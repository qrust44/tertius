// Case: the page for the café. Nobody knows the one who made it, so the money waits in the arbiter's own safe.
const t = (en, cs) => ({ en, cs });
export default {
  id: 'web', day: 5, place: 'studio', maxQuestions: 3, fee: 900, echo: 'parking', title: t('The page', 'Stránka'), seats: ['iris', 'milo'],
  about: t('Milo made Iris a page for the internet. People were supposed to order cakes on it. Not a single order has come. The money for it lies in your safe.', 'Milo udělal Iris stránku na internet. Lidé si na ní měli objednávat dorty. Nepřišla ani jedna objednávka. Peníze za ni leží u tebe v trezoru.'),
  wants: { iris: t('her 20,000 nokts back', 'svých 20 000 noktů zpátky'), milo: t('the 20,000, and his own 4,000', 'těch 20 000 a k tomu svoje 4 000') },
  arrival: [
    { who: 'iris', mood: 'calm', say: t('Ten days and not one order. I sat in front of it on Sunday and waited. It’s like waiting for a bus where no bus goes.', 'Deset dní a ani jedna objednávka. V neděli jsem u toho seděla a čekala. Jako na autobus tam, kde žádný nejezdí.') },
    { who: 'milo', mood: 'nervous', puts: 'floppy', say: t('The page is there. You can see the cakes, you can see the prices. It’s all on this disk. I don’t sleep because of it.', 'Stránka tam je. Jsou vidět dorty, jsou vidět ceny. Všechno je tady na disketě. Kvůli tomu nespím.') },
    { who: 'milo', mood: 'away', when: 'owl', say: t('I know what they call me. But I told you the truth about that lamp in the end.', 'Já vím, jak mi říkají. Ale s tou lampou jsem vám nakonec řekl pravdu.') },
    { who: 'iris', mood: 'smile', when: 'coatCafe', say: t('He’s been so polite since the business with the coat. He asks before he sits down.', 'Od té historie s kabátem je tak zdvořilý. Ptá se, než si sedne.') },
    { who: 'iris', mood: 'away', say: t('I didn’t want to pay somebody nobody has worked with. And he didn’t want to start for nothing. So it’s all lying in your safe.', 'Nechtěla jsem platit někomu, s kým ještě nikdo nedělal. A on nechtěl začít zadarmo. Tak to všechno leží u vás v trezoru.') },
  ],
  terms: t('Iris put 20,000 nokts in your safe, Milo 4,000 as a promise that he would finish. Neither of them can touch it until you say so. For once nobody has to obey you: you simply open the safe.', 'Iris dala do tvého trezoru 20 000 noktů, Milo 4 000 jako záruku, že to dodělá. Dokud neřekneš, nikdo z nich na to nesáhne. Tentokrát tě nikdo nemusí poslechnout: prostě otevřeš trezor.'),
  documents: [
    { id: 'contract', title: t('The agreement', 'Dohoda'), rows: [
      t('Milo makes a page with a form for orders. Handed over by [[due|10 October]].', 'Milo udělá stránku s formulářem na objednávky. Předá ji do [[due|10. října]].'), t('Iris brings the photos and the address for orders by [[photos|1 October]].', 'Iris dodá fotky a adresu pro objednávky do [[photos|1. října]].'), t('The money lies with an arbiter until both are satisfied.', 'Peníze leží u rozhodce, dokud nejsou spokojení oba.')],
      note: t('Escrow: money held by a third person until the work is done.', 'Úschova: peníze drží třetí člověk, dokud není hotovo.') },
    { id: 'log', by: 'milo', title: t('Milo’s notebook', 'Milův sešit'), rows: [
      t('[[handed|13 October]], 4:10 in the morning: handed over.', '[[handed|13. října]], 4:10 ráno: předáno.'), t('The form: [[tested|tried out from three computers]].', 'Formulář: [[tested|vyzkoušeno ze tří počítačů]].')] },
    { id: 'parcel', by: 'iris', title: t('Envelope with the photos', 'Obálka s fotkami'), rows: [
      t('Postmark: [[came|8 October]].', 'Razítko: [[came|8. října]].'), t('On the back in pencil: [[pencil|orders to “irsi”]] and a drawing of a cake.', 'Vzadu tužkou: [[pencil|objednávky na „irsi“]] a nakreslený dort.'),
      t('A slip from the counter has stayed inside by mistake: one small cake, for one person, for Sunday 2 November. Icing: THANK YOU. Paid ahead in coins, no name.', 'Uvnitř omylem zůstal lístek od pultu: jeden malý dort, pro jednu osobu, na neděli 2. listopadu. Nápis: DĚKUJEME. Zaplaceno předem v drobných, beze jména.')] },
    { id: 'screen', at: [58, 58], spot: t('The screen', 'Obrazovka'), title: t('The page on Milo’s screen', 'Stránka na Milově obrazovce'), rows: [
      t('Below the cakes there is a counter: [[one|1 visitor]]. It is you, right now.', 'Pod dorty je počítadlo: [[one|1 návštěvník]]. To jsi právě ty.')] },
    { id: 'expert', paid: 500, sale: t('A woman who looks after the computers at the radio will take the form apart for 500 nokts.', 'Technička z rádia ti za 500 noktů ten formulář rozebere.'), title: t('What the technician found', 'Co našla technička'), rows: [
      t('The form works. [[sent|It sends every order to “irsi”]]. Nobody of that name exists.', 'Formulář funguje. [[sent|Každou objednávku posílá na „irsi“]]. Nikdo takový není.')] },
  ],
  links: [
    { id: 'late', against: 'milo', a: 'due', b: 'handed', text: t('It was due on the tenth. He handed it over on the thirteenth.', 'Mělo to být desátého. Předal to třináctého.') },
    { id: 'photos', against: 'iris', a: 'photos', b: 'came', text: t('Iris was to bring the photos by the first. She posted them on the eighth.', 'Iris měla fotky dodat do prvního. Poslala je osmého.') },
    { id: 'alone', against: 'milo', a: 'tested', b: 'one', text: t('Milo writes about three computers. The counter has only ever seen one.', 'Milo píše o třech počítačích. Počítadlo zná jen jeden.') },
    { id: 'typo', against: 'iris', a: 'pencil', b: 'sent', text: t('The orders go exactly where Iris wrote. She had left her own name with two letters swapped.', 'Objednávky chodí přesně tam, kam napsala Iris. Přehodila si dvě písmena ve vlastním jméně.') },
  ],
  questions: [
    { id: 'm-before', who: 'milo', mood: 'away', ask: t('Who have you done this for before?', 'Pro koho už jste něco takového dělal?'),
      say: t('For nobody. That’s why I put in the four thousand. It’s everything I had. I thought that would do instead of a name.', 'Pro nikoho. Proto jsem tam dal ty čtyři tisíce. Víc jsem neměl. Myslel jsem, že to bude místo jména.'),
      then: { who: 'iris', mood: 'calm', say: t('That’s why I said yes. I’m not a monster.', 'Proto jsem kývla. Nejsem zrůda.') } },
    { id: 'i-loss', who: 'iris', mood: 'calm', ask: t('What has it cost you?', 'O kolik jste přišla?'),
      say: t('That’s just it. If nobody can order, I’ll never know who wanted to.', 'To je právě ono. Když si nikdo nemůže objednat, nikdy se nedozvím, kdo chtěl.'),
      then: { who: 'milo', mood: 'nervous', say: t('Maybe nobody did.', 'Třeba nikdo.') } },
    { id: 'i-owl', who: 'iris', mood: 'smile', when: 'owl', ask: t('The whole street laughs at him. Why did you choose him?', 'Směje se mu celá ulice. Proč jste si vybrala zrovna jeho?'),
      say: t('He was the cheapest. And he stood up in front of everybody and said he hadn’t seen a thing. Who else here can do that?', 'Byl nejlevnější. A postavil se před všechny a řekl, že nic neviděl. Kdo jiný to tady dokáže?'),
      then: { who: 'milo', mood: 'smile', say: t('I didn’t know that.', 'To jsem nevěděl.') } },
    { id: 'm-alone', who: 'milo', mood: 'nervous', needs: 'alone', ask: t('Three computers? The counter says one.', 'Ze tří počítačů? Počítadlo ukazuje jeden.'),
      say: t('I’ve only got one. I sat down at it three times and pretended to be somebody else.', 'Mám jen jeden. Třikrát jsem si k němu sedl a dělal, že jsem někdo jiný.'),
      then: { who: 'iris', mood: 'angry', say: t('And did any of you three order anything?', 'A objednal si aspoň někdo z vás tří?') } },
    { id: 'i-photos', who: 'iris', mood: 'away', needs: 'photos', ask: t('He waited a week longer for your photos. Why?', 'Na vaše fotky čekal o týden déle. Proč?'),
      say: t('Because they were still in the camera. I had eight pictures left on the film.', 'Protože byly ještě ve foťáku. Zbývalo mi na filmu osm snímků.'),
      then: { who: 'milo', mood: 'calm', say: t('I did it in two nights. Then I lay down on the floor.', 'Udělal jsem to za dvě noci. Pak jsem si lehl na zem.') } },
    { id: 'i-typo', who: 'iris', mood: 'caught', needs: 'typo', ask: t('Read me what you wrote on the back of the envelope.', 'Přečtěte mi, co jste napsala vzadu na obálku.'),
      say: t('Orders to… oh. I wrote that at the counter, with a queue in front of me.', 'Objednávky na… aha. Psala jsem to u pultu, měla jsem před sebou frontu.'),
      then: { who: 'milo', mood: 'away', say: t('I saw it. I thought it was a brand.', 'Všiml jsem si. Myslel jsem, že je to značka.') } },
  ],
  parts: [
    { id: 'pay', cls: 'four', name: t('Milo gets from the safe', 'Milo dostane z trezoru'), options: [20000, 14000, 8000, 0].map((x) => ({ id: x, text: t(x.toLocaleString('en-GB'), x.toLocaleString('cs-CZ')) })) },
    { id: 'pledge', if: (v) => v.pay < 20000, name: t('Milo’s own 4,000', 'Milovy vlastní 4 000'), options: [{ id: 'back', text: t('go back to him', 'dostane zpátky') }, { id: 'iris', text: t('go to Iris for the wait', 'dostane Iris za čekání') }] },
    { id: 'duty', name: t('And the form', 'A formulář'), options: [
      { id: 'mend', if: (v) => v.pay > 0, text: t('Milo mends it by the morning, the money leaves the safe only then', 'Milo ho do rána opraví, peníze půjdou z trezoru až potom') }, { id: 'free', if: (v) => !v.pay, text: t('Milo mends it for nothing', 'Milo ho opraví zadarmo') }, { id: 'other', text: t('Iris finds somebody else for it', 'Iris si na něj najde někoho jiného') }] },
  ],
  summary: (v) => { const his = v.pledge === 'iris' ? 4000 : 0;
    return v.pay ? t(`Milo gets ${v.pay} nokts, Iris ${20000 - v.pay + his}.`, `Milo dostane ${v.pay} noktů, Iris ${20000 - v.pay + his}.`) : his ? t('Iris gets all her money back and Milo’s 4000 nokts on top.', 'Iris dostane všechny peníze zpátky a k nim Milovy 4000 noktů.') : t('Iris gets all her money back.', 'Iris dostane všechny peníze zpátky.'); },
  reasons: [
    { id: 'rule', p: 'rule', fits: (v) => v.pay !== 20000 || v.duty === 'mend', proof: ['late', 'photos', 'contract'], text: t('What was agreed counts, for both of them.', 'Platí, co bylo dohodnuto, a to pro oba.') },
    { id: 'share', p: 'share', fits: (v) => v.pay > 0 && v.pay < 20000, proof: ['late', 'typo', 'photos', 'alone'], text: t('Everyone answers for their own part of the damage.', 'Každý odpovídá za svůj díl škody.') },
    { id: 'cause', p: 'cause', fits: (v) => v.pay >= 14000 || v.duty !== 'other', proof: ['typo', 'expert', 'i-typo'], text: t('Whoever caused the damage puts it right.', 'Kdo škodu způsobil, ten ji napraví.') },
    { id: 'honest', p: 'honest', fits: (v) => v.pay < 20000, proof: ['alone', 'm-alone', 'late'], text: t('Whoever hides something from the arbiter loses the benefit of the doubt.', 'Kdo rozhodci něco zatají, tomu se v pochybnostech nevěří.') },
  ],
  sound: (v, has) => (v.pay === 0 ? !has('typo') && !has('photos') : v.pay === 20000 ? has('typo') : true),
  settle(k) {
    const v = k.v; k.earn(900); k.vars({ pay: v.pay });
    if (v.duty !== 'other') {
      if (v.pay && k.roll('mend') < .5 + (k.has('talk-web') ? .15 : 0) + (k.has('typo') ? .25 : 0) + (v.pledge !== 'iris' ? .08 : 0)) { k.ev('mended'); k.flag('irisWeb'); k.flag('miloName'); k.move('people', 6); k.move('ironhold', 2); }
      else if (v.pay) { k.ev('mend-late'); k.move('people', -2); k.move('ironhold', -2); }
      else { k.ev('mend-nothing'); k.move('people', -5); k.flag('miloOut'); }
    } else if (k.roll('other') < .4) { k.ev('nephew'); k.move('people', -1); k.move('ironhold', v.pay >= 14000 ? -4 : 1); }
    else { k.ev('page-off'); k.move('people', -3); k.move('ironhold', v.pay >= 14000 ? -5 : 0); }
    if (v.pay >= 14000 && v.duty === 'other') { k.flag('miloName'); k.ev('milo-paid'); }
    if (v.pay <= 8000 && v.pledge === 'iris') { k.ev('milo-broke'); k.flag('miloOut'); k.move('people', -5); }
    k.ev(k.roll('truth') < .5 ? 'truth-irsi' : 'truth-counter');
  },
  refuse(k) { k.ev('refused'); k.move('people', -6); k.move('ironhold', -2); },
  events: {
    mended: { from: 'Iris', text: t('It works. Four orders by the morning, one of them from across the ocean. I don’t know how to get a cherry cake there, but I’m glad.', 'Funguje to. Do rána čtyři objednávky, jedna až zpoza oceánu. Nevím, jak tam dostat třešňový dort, ale mám radost.') },
    'mend-late': { from: 'Iris', text: t('It’s morning and it almost works. Milo says that “almost” is a big word with computers. The money is still at your place.', 'Je ráno a už to skoro funguje. Milo říká, že skoro je u počítačů velké slovo. Peníze jsou pořád u vás.') },
    'mend-nothing': { from: 'Milo', text: t('So I’m to mend it for nothing, to earn nothing. I’ll do it. But I won’t tell anybody who asks me that this trade is worth it.', 'Takže to mám zadarmo opravit, abych nic nedostal. Udělám to. Ale kdo se mě zeptá, jestli se tohle řemeslo vyplatí, tomu nebudu lhát.') },
    nephew: { from: 'Iris', text: t('The nephew of a guest did it in an afternoon. It works. The cakes are green now, but it works.', 'Synovec jednoho hosta to spravil za odpoledne. Funguje to. Dorty jsou teď zelené, ale funguje to.') },
    'page-off': { from: t('Street News', 'Pouliční noviny'), text: t('The café is off the internet again. “I’ve got a door,” says Iris, “people can come in through it.”', 'Kavárna už zase není na internetu. „Mám dveře,“ říká Iris, „lidi můžou dovnitř jimi.“') },
    'milo-paid': { from: 'Milo', text: t('{pay} nokts. I paid the electricity for a year ahead. And now I can say I’ve already done something for somebody.', '{pay} noktů. Zaplatil jsem elektřinu na rok dopředu. A můžu říkat, že už jsem pro někoho něco dělal.') },
    'milo-broke': { from: 'Milo', text: t('I gave four thousand so that people would believe me. It’s gone. Next time I’ll have neither the money nor the name.', 'Dal jsem čtyři tisíce, aby mi lidi věřili. Jsou pryč. Příště nebudu mít ani peníze, ani jméno.') },
    'truth-irsi': { late: true, from: 'Iris', text: t('A man called Irsi rang. He has lived across the river for forty years and in ten days he got nine orders for cakes. He would like one too.', 'Volal mi člověk, který se jmenuje Irsi. Čtyřicet let bydlí za řekou a za deset dní dostal devět objednávek na dorty. Chtěl by taky jeden.') },
    'truth-counter': { late: true, from: 'Milo', text: t('I looked at the counter again. Two hundred people had been there. I’d forgotten to switch it on.', 'Koukal jsem ještě na to počítadlo. Bylo tam dvě stě lidí. Zapomněl jsem ho zapnout.') },
    refused: { from: t('The hotel', 'Hotel'), text: t('Our guests ask about the cakes they ordered on the computer. We send them to the café on foot. As far as we know the money is still in your safe.', 'Hosté se nás ptají na dorty, které si objednali na počítači. Posíláme je do kavárny pěšky. Peníze jsou prý pořád u vás v trezoru.') },
  },
};
