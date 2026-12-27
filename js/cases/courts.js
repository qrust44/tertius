// Case: two courts, two verdicts. The third one decides, and neither of the first two is clean.
const t = (en, cs) => ({ en, cs });
export default {
  id: 'courts', day: 8, place: 'hall', maxQuestions: 3, fee: 2400, echo: 'television', title: t('Two courts', 'Dva soudy'), seats: ['dario', 'magnus'],
  about: t('Somebody broke the window of Iris’s café. Libra says Dario did it. Candor says he didn’t. Now a third one has to decide.', 'Někdo rozbil výlohu Irisiny kavárny. Podle Libry to byl Dario. Podle Candoru ne. Teď musí rozhodnout někdo třetí.'),
  wants: { dario: t('Candor’s verdict to stand', 'aby platil Candor'), magnus: t('Libra’s verdict: Dario pays 9,000', 'aby platila Libra: Dario zaplatí 9 000') },
  arrival: [
    { who: 'magnus', mood: 'smile', puts: 'tome', say: t('Libra decided. Nine thousand nokts for a window and two days closed. It’s all in there, nicely bound.', 'Libra rozhodla. Devět tisíc za výlohu a dva dny zavřeno. Je to všechno tady, pěkně svázané.') },
    { who: 'dario', mood: 'calm', when: ['darioCame', '!darioListed'], puts: 'bill', say: t('Last time you left the door open for me and I came late. This time I’m here first. Candor says I didn’t do it.', 'Minule jste nechali otevřeno a já přišel pozdě. Dneska jsem tu první. Candor řekl, že jsem to neudělal.') },
    { who: 'dario', mood: 'angry', when: 'darioListed', puts: 'bill', say: t('And Candor said I didn’t do it. But when your name has been on a list once, you’re the first they think of.', 'A Candor řekl, že jsem to neudělal. Jenže když je vaše jméno jednou na seznamu, napadnete každého prvního.') },
    { who: 'dario', mood: 'nervous', when: ['!darioListed', '!darioCame'], puts: 'bill', say: t('And Candor said I didn’t do it. I have that in writing too. Just not so nicely bound.', 'A Candor řekl, že jsem to neudělal. Taky to mám písemně. Jen ne tak pěkně svázané.') },
    { who: 'magnus', mood: 'calm', say: t('Two courts, two opinions. The third one closes it. I’m glad it’s you.', 'Dva soudy, dva názory. Třetí to uzavře. Jsem rád, že jste to vy.') },
  ],
  terms: t('There is one rule that every agency keeps: when two courts agree, it’s over. When they don’t, a third one decides and there is no appeal. This time that is you.', 'Jedno pravidlo drží všechny agentury: když se dva soudy shodnou, je konec. Když ne, rozhodne třetí a proti němu už odvolání není. Tentokrát jsi to ty.'),
  documents: [
    { id: 'libra', by: 'magnus', title: t('Libra: verdict', 'Libra: verdikt'), rows: [
      t('A guard saw Dario by the window [[half|at 23:30]].', 'Hlídka viděla Daria u výlohy [[half|ve 23:30]].'), t('Dario pays 9,000 nokts.', 'Dario zaplatí 9 000 noktů.'), t('Somebody else was standing on a ladder by the lamp. Not questioned.', 'Na žebříku u lampy stál ještě někdo. Nevyslechnut.'), t('[[clean|Libra has no ties to either side]].', '[[clean|Libra není spojená s žádnou ze stran]].')] },
    { id: 'candor', by: 'dario', title: t('Candor: verdict', 'Candor: verdikt'), rows: [
      t('Dario [[shift|was at work until midnight]].', 'Dario [[shift|byl do půlnoci v práci]].'), t('Dario owes nothing.', 'Dario nedluží nic.'), t('A man on a ladder by the lamp may have seen it. Not questioned, nobody took his name.', 'Muž na žebříku u lampy to možná viděl. Nevyslechnut, jméno nikdo nezapsal.'), t('Fee: [[paid|4,000 nokts, paid by Pennywatch]].', 'Odměna: [[paid|4 000 noktů, zaplatil Pennywatch]].')] },
    { id: 'prices', title: t('Leaflet from Candor', 'Leták Candoru'), rows: [
      t('Quick, fair, for everyone.', 'Rychle, férově, pro každého.'), t('Any dispute [[price|for 1,200 nokts]].', 'Jakýkoli spor [[price|za 1 200 noktů]].')] },
    { id: 'smashed', when: 'raid', title: t('Note from the depot', 'Lístek z depa'), rows: [
      t('The time clock was smashed on the night with the torches. The old cards are gone, the new ones start tomorrow.', 'Píchačky někdo rozbil tu noc s baterkami. Staré karty jsou pryč, nové začínají zítra.'), t('When Dario left that evening can’t be found out any more.', 'Kdy Dario ten večer odešel, už se zjistit nedá.')] },
    { id: 'clock', by: 'dario', when: '!raid', title: t('Time clock at the depot', 'Píchačky v depu'), rows: [
      t('Dario: in 14:00, [[out|out 22:50]].', 'Dario: příchod 14:00, [[out|odchod 22:50]].')] },
    { id: 'shares', paid: 800, sale: t('For 800 nokts a clerk will copy out who owns Libra.', 'Úřednice ti za 800 noktů opíše, komu patří Libra.'), title: t('Who owns Libra', 'Komu patří Libra'), rows: [
      t('[[own|Ironhold: 40 %]]. The rest in small shares.', '[[own|Ironhold: 40 %]]. Zbytek drobní podílníci.')] },
  ],
  links: [
    { id: 'clash', against: null, a: 'half', b: 'shift', text: t('One court saw him by the window at 23:30, the other one at work. Both can’t be true.', 'Jeden soud ho ve 23:30 viděl u výlohy, druhý v práci. Obojí platit nemůže.') },
    { id: 'clocked', against: 'dario', a: 'shift', b: 'out', text: t('Candor says he worked until midnight. The clock says he left at 22:50.', 'Candor píše, že byl v práci do půlnoci. Podle píchaček odešel ve 22:50.') },
    { id: 'bribe', against: 'dario', a: 'paid', b: 'price', text: t('Candor charges 1,200. From Pennywatch it took 4,000.', 'Candor bere 1 200. Od Pennywatche vzal 4 000.') },
    { id: 'tied', against: 'magnus', a: 'clean', b: 'own', text: t('Libra says it has no ties. Ironhold owns 40 % of it.', 'Libra tvrdí, že s nikým spojená není. 40 % patří Ironholdu.') },
  ],
  questions: [
    { id: 'd-night', who: 'dario', mood: 'nervous', ask: t('Where did you go after work that night?', 'Kam jste šel ten večer z práce?'),
      say: t('Home. Past the café, there’s no other way. The window was whole when I went by.', 'Domů. Kolem kavárny, jinudy to nejde. Když jsem šel já, výloha byla celá.'),
      then: { who: 'magnus', mood: 'calm', say: t('So he admits he was there.', 'Takže přiznává, že tam byl.') } },
    { id: 'm-guard', who: 'magnus', mood: 'calm', ask: t('Whose guard was it that saw him?', 'Čí byla ta hlídka, co ho viděla?'),
      say: t('Ours. Who else would be standing outside our client’s café at half past eleven?', 'Naše. Kdo jiný by v půl dvanácté stál před kavárnou naší klientky?'),
      then: { who: 'dario', mood: 'angry', say: t('And nobody asked the guard what he was doing there.', 'A té hlídky se nikdo nezeptal, co tam dělala ona.') } },
    { id: 'd-clock', who: 'dario', mood: 'away', needs: 'clocked', ask: t('You left at 22:50. Why does Candor write midnight?', 'Odešel jste ve 22:50. Proč Candor píše půlnoc?'),
      say: t('I told them ten to eleven. They said midnight would be simpler.', 'Já jim řekl za deset jedenáct. Prý bude půlnoc jednodušší.'),
      then: { who: 'magnus', mood: 'smile', say: t('And there goes Candor.', 'A je po Candoru.') } },
    { id: 'd-bribe', who: 'dario', mood: 'away', needs: 'bribe', ask: t('Do you know what Pennywatch paid Candor for?', 'Víte, za co Pennywatch Candoru platil?'),
      say: t('No. And I’d be glad if you didn’t tell them that I know now.', 'Nevím. A byl bych rád, kdybyste jim neříkali, že už to vím.'),
      then: { who: 'magnus', mood: 'calm', say: t('It’s sad when a court has a price.', 'To je smutné, když má soud cenu.') } },
    { id: 'm-tied', who: 'magnus', mood: 'nervous', needs: 'tied', ask: t('Ironhold owns 40 % of Libra. Why isn’t that in the verdict?', 'Ironholdu patří 40 % Libry. Proč to ve verdiktu není?'),
      say: t('Because nobody asked. Forty isn’t a majority. The judges don’t even know our faces.', 'Protože se nikdo neptal. Čtyřicet není většina. Soudci nás ani neznají od vidění.'),
      then: { who: 'dario', mood: 'angry', say: t('But they know who pays the rent.', 'Ale vědí, kdo jim platí nájem.') } },
  ],
  offer: { who: 'magnus', mood: 'smile', aside: t('Dario is waiting in the corridor.', 'Dario čeká na chodbě.'),
    say: t('Libra needs a new face. Five thousand a year and you’d choose your own cases. It has nothing to do with today. I’d only like to know whether you’d think about it.', 'Libra potřebuje novou tvář. Pět tisíc ročně a případy by byly podle vašeho výběru. S dneškem to nesouvisí. Jen bych rád věděl, jestli o tom budete přemýšlet.'),
    options: { later: t('I’ll think about it.', 'Budu o tom přemýšlet.'), no: t('No. Not while I’m judging Libra.', 'Ne. Právě soudím Libru.'), tell: t('I’ll put this offer into the verdict.', 'Tuhle nabídku napíšu do verdiktu.') } },
  parts: [
    { id: 'ruling', name: t('What stands', 'Co platí'), options: [
      { id: 'libra', text: t('Libra: Dario pays 9,000.', 'Libra: Dario zaplatí 9 000.') },
      { id: 'candor', text: t('Candor: Dario owes nothing.', 'Candor: Dario nedluží nic.') },
      { id: 'new', text: t('Neither. Both are cancelled and it is heard again by somebody nobody owns.', 'Ani jeden. Oba se ruší a znovu to vyslechne někdo, kdo nikomu nepatří.') }] },
    { id: 'costs', name: t('Who pays for it all', 'Kdo zaplatí náklady'), options: [{ id: 'loser', if: (v) => v.ruling !== 'new', text: t('The side that loses', 'Strana, která prohrála') }, { id: 'half', if: (v) => v.ruling === 'new', text: t('Each side half', 'Každá strana půlku') }, { id: 'courts', text: t('Libra and Candor give their fees back', 'Libra a Candor vrátí své odměny') }] },
    { id: 'public', needs: ['tied', 'bribe'], name: t('What you found out about the courts', 'Co se o těch soudech ukázalo'), options: [{ id: 'open', text: t('Post it on the door', 'Vyvěsit na dveře') }, { id: 'quiet', text: t('Tell only the agencies', 'Říct jen agenturám') }] },
  ],
  summary: (v) => ({ libra: t('Dario pays 9,000 nokts.', 'Dario zaplatí 9 000 noktů.'), candor: t('Dario pays nothing.', 'Dario neplatí nic.'), new: t('It starts from the beginning.', 'Začne se od začátku.') })[v.ruling],
  reasons: [
    { id: 'proof', p: 'proof', fits: (v) => v.ruling !== 'libra', proof: ['clash', 'd-night', 'm-guard'], text: t('Whoever wants something has to show it is theirs to ask. One paid guard is not enough.', 'Kdo něco chce, musí to doložit. Jedna placená hlídka nestačí.') },
    { id: 'equal', p: 'equal', fits: (v) => v.ruling === 'new' || v.costs === 'courts', proof: ['tied', 'bribe', 'm-tied'], text: t('Whoever profits from a dispute can’t judge it.', 'Kdo má ze sporu zisk, nemůže ho soudit.') },
    { id: 'honest', p: 'honest', fits: () => true, proof: ['clocked', 'tied', 'bribe', 'd-clock'], text: t('Whoever hides something from the arbiter loses the benefit of the doubt.', 'Kdo rozhodci něco zatají, tomu se v pochybnostech nevěří.') },
    { id: 'hear', p: 'hear', fits: (v) => v.ruling === 'new', proof: ['bribe', 'clocked', 'tied'], text: t('Nobody is judged for good until they have been properly heard.', 'Nikdo není odsouzen nadobro, dokud ho někdo pořádně nevyslechne.') },
  ],
  sound: (v, has) => (v.ruling === 'libra' ? !has('tied') : v.ruling === 'candor' ? !has('bribe') && !has('clocked') : has('tied') || has('bribe')),
  settle(k) {
    const v = k.v, r = v.ruling, dirt = k.has('tied') || k.has('bribe'); k.earn(2400);
    k.ev(`stands-${r}`); k.flag({ libra: 'courtLibra', candor: 'courtCandor', new: 'courtNew' }[r]); k.flag('irisThanks', r === 'libra');
    if (v.public === 'open' && dirt) k.flag('courtsOpen');
    // Somebody at Ironhold takes it personally. Nobody will ever prove it.
    if (r !== 'libra' && (k.offer === 'tell' || (v.public === 'open' && k.has('tied')))) k.flag('threat');
    if (r === 'libra') { k.move('ironhold', 9); k.move('pennywatch', -8); k.move('people', k.why.points >= 2 ? 1 : -6); }
    if (r === 'candor') { k.move('ironhold', -9); k.move('pennywatch', 9); k.move('people', k.why.points >= 2 ? 4 : -3); }
    if (r === 'new') { k.move('people', k.why.points >= 2 ? 7 : -3); k.move('ironhold', -4); k.move('pennywatch', -2); k.ev(k.roll('again') < .5 ? 'again-slow' : 'again-done'); }
    if (v.costs === 'courts') { k.ev(k.roll('fees') < .35 + k.trust.people / 250 ? 'fees-back' : 'fees-no'); k.move('people', 3); }
    if (v.public === 'open') { k.ev('open-dirt'); k.move('people', 9); if (k.has('tied')) k.move('ironhold', -9); if (k.has('bribe')) k.move('pennywatch', -7); }
    else if (dirt) { k.ev(k.roll('leak') < .5 ? 'quiet-leak' : 'quiet-kept'); if (k.roll('leak') < .5) k.move('people', -11); else { k.move('ironhold', 4); k.move('pennywatch', 3); } }
    if (k.offer === 'later') { if (r === 'libra') { k.ev('seat'); k.earn(5000); k.flag('bound'); k.move('ironhold', 5); } else k.ev('seat-gone'); }
    if (k.offer === 'tell') { k.ev('offer-told'); k.move('people', 7); k.move('ironhold', -8); }
    k.ev(k.roll('truth') < .5 ? 'truth-ladder' : 'truth-guard');
  },
  refuse(k) { k.ev('refused'); k.move('people', -7); k.move('sureguard', -3); },
  events: {
    'stands-libra': { from: 'Dario', text: t('Nine thousand. I pay it off to an agency whose guard saw me, after a verdict by a court it part owns. At least it’s simple.', 'Devět tisíc. Splácím je agentuře, jejíž hlídka mě viděla, podle soudu, který jí zčásti patří. Aspoň je to přehledné.') },
    'stands-candor': { from: 'Iris', text: t('So nobody pays for the window. I read Candor’s verdict three times. It’s well written. One would almost pay for it.', 'Takže výlohu nezaplatí nikdo. Četla jsem verdikt Candoru třikrát. Je dobře napsaný. Člověk by za něj skoro zaplatil.') },
    'stands-new': { from: 'Codex', text: t('We confirm that both verdicts are cancelled. In eleven years this is the second time. We’ll look for somebody who doesn’t belong to anybody. It’s a short list.', 'Potvrzujeme, že oba verdikty jsou zrušené. Za jedenáct let podruhé. Hledáme někoho, kdo nikomu nepatří. Je to krátký seznam.') },
    'again-slow': { from: 'Iris', text: t('They’ll hear it again when somebody has time. Until then there’s a board instead of my window. It’s very fair and very dark in here.', 'Znovu se to projedná, až na to bude mít někdo čas. Do té doby mám místo výlohy desku. Je to velmi spravedlivé a je tu velká tma.') },
    'again-done': { from: 'Codex', text: t('It has been heard again. Dario was there, the guard was not sure any more. The two sides split the window and went for a coffee, separately.', 'Projednáno znovu. Dario přišel, hlídka už si nebyla jistá. Obě strany se o výlohu rozdělily a šly na kávu, každá zvlášť.') },
    'fees-back': { from: t('Street News', 'Pouliční noviny'), text: t('Both courts have returned their fees. “A gesture,” says Libra. “A mistake in the books,” says Candor.', 'Oba soudy vrátily odměny. „Gesto,“ říká Libra. „Chyba v účetnictví,“ říká Candor.') },
    'fees-no': { from: 'Libra', text: t('You were asked who broke a window, not what we charge. We’re not returning anything.', 'Otázka zněla, kdo rozbil výlohu, ne kolik účtujeme. Nic nevracíme.') },
    'open-dirt': { from: t('Street News', 'Pouliční noviny'), text: t('Who owns the courts? A sheet on the arbiter’s door has more readers than we do. Both houses are losing customers.', 'Komu patří soudy? List na dveřích rozhodce má víc čtenářů než my. Oběma domům ubývají zákazníci.') },
    'quiet-leak': { from: t('Street News', 'Pouliční noviny'), text: t('The arbiter knew that both courts were bought and told only those who had bought them. We have the letter.', 'U rozhodce se vědělo, že jsou oba soudy koupené. Dozvěděli se to jen ti, kdo si je koupili. Máme ten dopis.') },
    'quiet-kept': { from: 'Magnus', text: t('We value discretion. Libra will change one sentence in its verdicts. You’ll hardly notice it.', 'Diskrétnosti si vážíme. Libra ve svých verdiktech změní jednu větu. Skoro si jí nevšimnete.') },
    seat: { from: 'Libra', text: t('Welcome. We enclose 5,000 nokts and a key. The desk is bigger than yours and it has a view of the wall.', 'Vítejte. Přikládáme 5 000 noktů a klíč. Stůl je větší než váš a je od něj výhled na zeď.') },
    'seat-gone': { from: 'Magnus', text: t('The place at Libra has been filled. It happened quickly, somehow.', 'Místo v Libře už je obsazené. Nějak rychle se to seběhlo.') },
    'offer-told': { from: t('Street News', 'Pouliční noviny'), text: t('Page two of the verdict: what Ironhold offered the arbiter an hour before it. Magnus calls it “a job advertisement”.', 'Druhá strana verdiktu: co Ironhold nabídl rozhodci hodinu předtím. Magnus tomu říká pracovní inzerát.') },
    'truth-ladder': { late: true, from: t('The window cleaner', 'Umývač oken'), text: t('It was my bucket. The wind took it. I was going to say so, but then there were two courts and I got scared.', 'Byl to můj kbelík. Vzal ho vítr. Chtěl jsem to říct, jenže pak už to řešily dva soudy a já dostal strach.') },
    'truth-guard': { late: true, from: t('A former guard', 'Bývalý člen hlídky'), text: t('I wasn’t there at half past eleven. I was told I had been. I don’t work for them any more, so I can tell you.', 'Já tam ve 23:30 nebyl. Řekli mi, že jsem byl. Už u nich nedělám, tak vám to můžu říct.') },
    refused: { from: 'Codex', text: t('Without a third arbiter it stays as it is: one court has condemned the man and one has cleared him. Each agency keeps to the verdict it likes.', 'Bez třetího rozhodce to zůstává tak: jeden soud ho odsoudil, druhý osvobodil. Každá agentura se drží toho verdiktu, který se jí líbí.') },
  },
};
