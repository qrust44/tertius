// Case: the dog by the river. The accused never agreed to anything, and nobody pays the arbiter for coming.
const t = (en, cs) => ({ en, cs });
export default {
  id: 'dog', day: 9, place: 'cabin', site: 'street', focus: 120, maxQuestions: 3, fee: 0, echo: 'television', title: t('Behind the fence', 'Za plotem'), seats: ['abel', 'otis'],
  about: t('Otis lives alone by the river, behind the sawmill. He is said to have shot Abel’s dog. He threw your invitation into the water, so you went to him.', 'Otis žije sám u řeky za pilou. Prý zastřelil Abelovi psa. Tvoji pozvánku hodil do vody, a tak jdeš ty za ním.'),
  wants: { abel: t('somebody to say it was wrong', 'aby někdo řekl, že to bylo špatně'), otis: t('you to leave', 'abyste odešli') },
  arrival: [
    { who: 'otis', mood: 'angry', say: t('I didn’t invite you. That’s my fence and you’re on the wrong side of it.', 'Já vás nezval. Tohle je můj plot a vy stojíte na špatné straně.') },
    { who: 'abel', mood: 'nervous', when: 'abelPaid', puts: 'rope', say: t('He joined me in September, on a Friday. So I called him that. From Rufus’s money I bought him meat, for the first time. The next day he was dead.', 'Přidal se ke mně v září, byl pátek. Tak jsem mu tak říkal. Pátek. Z peněz od Rufuse jsem mu koupil maso, poprvé v životě. Druhý den bylo po něm.') },
    { who: 'abel', mood: 'nervous', when: '!abelPaid', puts: 'rope', say: t('He joined me in September, when nobody else would walk with me. I called him Friday. He slept on my feet.', 'Přidal se ke mně v září, když se mnou nikdo jiný nešel. Říkal jsem mu Pátek. Spával mi na nohou.') },
    { who: 'otis', mood: 'calm', puts: 'shell', say: t('A dog was here. I shot it. There. Now you know everything and you can go.', 'Byl tu pes. Zastřelil jsem ho. Tak. Teď víte všechno a můžete jít.') },
    { who: 'abel', mood: 'away', say: t('I don’t want his money. He hasn’t got any, and neither have I. I just don’t want it to be nothing.', 'Nechci od něj peníze. Žádné nemá, já taky ne. Jen nechci, aby to nebylo nic.') },
  ],
  terms: t('Neither of them has an agency and nobody pays you. Otis never signed anything, with anybody. You can judge him. The question is by what right.', 'Ani jeden nemá agenturu a tobě nikdo nic nezaplatí. Otis nikdy s nikým nic nepodepsal. Soudit ho můžeš. Otázka je, jakým právem.'),
  documents: [
    { id: 'sign', at: [104, 236], spot: t('The fence', 'Plot'), title: t('A board on the fence', 'Cedule na plotě'), rows: [
      t('KEEP OUT. I SHOOT. [[wet|The paint comes off on your finger]].', 'ZÁKAZ VSTUPU. STŘÍLÍM. [[wet|Barva se ještě otírá o prst]].')] },
    { id: 'cord', at: [44, 246], spot: t('The railing', 'Zábradlí'), title: t('The railing by the river', 'Zábradlí u řeky'), rows: [
      t('A piece of rope is tied to it. [[bitten|The end has been bitten through]].', 'Je k němu přivázaný kus provazu. [[bitten|Konec je překousaný]].'),
      t('In the grass lies an old collar. A number is scratched on the inside: 3.', 'V trávě leží starý obojek. Zevnitř je na něm vyškrábané číslo: 3.')] },
    { id: 'abel', by: 'abel', title: t('What Abel says', 'Co říká Abel'), rows: [
      t('“[[tied|He was in my hand the whole time]]. I only let go when I heard the shot.', '„[[tied|Celou dobu jsem ho držel]]. Pustil jsem ho, až když to bouchlo.'), t('He was running back to me, on the path.”', 'Běžel ke mně zpátky po cestě.“')] },
    { id: 'otis', by: 'otis', title: t('A page nailed to the door', 'List přibitý na dveřích'), rows: [
      t('“[[hens|It was in among my hens]]. [[board|The board has been there for years]].', '„[[hens|Byl mezi mými slepicemi]]. [[board|Cedule tu visí roky]].'), t('[[came|It came at me]].”', '[[came|Šel po mně]].“')] },
    { id: 'vet', title: t('Note from the vet at the market', 'Lístek od zvěrolékaře z trhu'), rows: [
      t('One shot, [[behind|from behind]], from about forty paces.', 'Jedna rána, [[behind|zezadu]], asi ze čtyřiceti kroků.')] },
    { id: 'market', paid: 300, sale: t('At the market they write down who sells what. 300 nokts and they look up Otis.', 'Na trhu si píšou, kdo co prodává. Za 300 noktů najdou Otise.'), title: t('The market’s book', 'Kniha z trhu'), rows: [
      t('Otis: [[sold|sold his last hens in August]].', 'Otis: [[sold|v srpnu prodal poslední slepice]].')] },
  ],
  links: [
    { id: 'fled', against: 'otis', a: 'came', b: 'behind', text: t('Otis says the dog came at him. It was shot from behind.', 'Podle Otise po něm pes šel. Rána přišla zezadu.') },
    { id: 'paint', against: 'otis', a: 'board', b: 'wet', text: t('The board has supposedly been there for years. The paint isn’t dry yet.', 'Cedule tu prý visí roky. Barva ještě nezaschla.') },
    { id: 'loose', against: 'abel', a: 'tied', b: 'bitten', text: t('Abel says he was holding him. The rope is tied to the railing and bitten through.', 'Abel tvrdí, že ho držel. Provaz je přivázaný k zábradlí a překousaný.') },
    { id: 'empty', against: 'otis', a: 'hens', b: 'sold', text: t('Otis was protecting his hens. He sold the last of them in August.', 'Otis bránil slepice. Poslední prodal v srpnu.') },
  ],
  questions: [
    { id: 'o-right', who: 'otis', mood: 'calm', ask: t('Do you accept that I decide this?', 'Uznáváte, že o tom rozhodnu?'),
      say: t('No. I never signed anything with anybody. That’s why I live here. Write that down, if you have to write something.', 'Ne. Nikdy jsem s nikým nic nepodepsal. Proto bydlím tady. Napište si to, když už něco psát musíte.'),
      then: { who: 'abel', mood: 'calm', say: t('Neither did I. And I came.', 'Já taky ne. A přišel jsem.') } },
    { id: 'a-want', who: 'abel', mood: 'nervous', ask: t('What would help you?', 'Co by vám pomohlo?'),
      say: t('If he said his name. Friday. He’s only ever said “a dog”.', 'Kdyby řekl jeho jméno. Pátek. On říká jen pes.'),
      then: { who: 'otis', mood: 'away', say: t('…', '…') } },
    { id: 'o-fled', who: 'otis', mood: 'nervous', needs: 'fled', ask: t('He was shot from behind. Was he coming at you, or running away?', 'Rána přišla zezadu. Šel po vás, nebo utíkal?'),
      say: t('He was running. I’d already lifted it. When you lift it, it’s hard to put it down again.', 'Utíkal. Už jsem mířil. Když jednou míříte, těžko se to skládá zpátky.'),
      then: { who: 'abel', mood: 'angry', say: t('He ran because I was calling him.', 'Utíkal, protože jsem ho volal.') } },
    { id: 'o-empty', who: 'otis', mood: 'away', needs: 'empty', ask: t('You haven’t had any hens since August.', 'Od srpna žádné slepice nemáte.'),
      say: t('I hear them all the same. Nine years they were here. A man gets used to guarding.', 'Stejně je slyším. Devět let tu byly. Člověk si na to hlídání zvykne.'),
      then: { who: 'abel', mood: 'away', say: t('I hear him too.', 'Já ho taky slyším.') } },
    { id: 'o-paint', who: 'otis', mood: 'away', needs: 'paint', ask: t('When did you paint the board?', 'Kdy jste tu ceduli namaloval?'),
      say: t('The next morning. So that it wouldn’t happen again.', 'Ráno potom. Aby se to už nestalo.'),
      then: { who: 'abel', mood: 'nervous', say: t('He couldn’t read.', 'On číst neuměl.') } },
    { id: 'a-loose', who: 'abel', mood: 'away', needs: 'loose', ask: t('You had tied him to the railing. Why did you tell me something else?', 'Přivázal jste ho k zábradlí. Proč jste mi řekl něco jiného?'),
      say: t('Because I was carrying sleepers for the sawmill and I left him there four hours in the cold. He got bored. That’s mine, I know it is.', 'Protože jsem pro pilu nosil trámy a nechal ho tam čtyři hodiny v zimě. Nudil se. To je moje vina, já vím.'),
      then: { who: 'otis', mood: 'calm', say: t('Four hours. I heard him whine.', 'Čtyři hodiny. Slyšel jsem ho kňučet.') } },
  ],
  parts: [
    { id: 'who', name: t('Who answers for it', 'Kdo za to odpovídá'), options: [
      { id: 'otis', text: t('Otis, whether he recognises me or not.', 'Otis, ať mě uznává, nebo ne.') }, { id: 'both', text: t('Both: one shot, the other left him there.', 'Oba: jeden střelil, druhý ho tam nechal.') },
      { id: 'none', text: t('I can’t judge somebody who has agreed to nothing.', 'Soudit člověka, který s ničím nesouhlasil, nemůžu.') }] },
    { id: 'what', if: (v) => v.who !== 'none', name: t('What Otis should do', 'Co má Otis udělat'), options: [
      { id: 'name', text: t('Go to Abel and say what he did, by name.', 'Přijít za Abelem a říct, co udělal, i se jménem.') }, { id: 'grave', needs: 'talk-dog', text: t('Take Abel behind the house and show him where the dog lies.', 'Vzít Abela za dům a ukázat mu, kde ten pes leží.') }, { id: 'pay', text: t('Pay 900 nokts.', 'Zaplatit 900 noktů.') }, { id: 'nothing', text: t('Nothing.', 'Nic.') }] },
    { id: 'else', if: (v) => v.who !== 'none' && v.what !== 'nothing', name: t('And if he doesn’t', 'A když ne'), options: [
      { id: 'list', text: t('Nobody sells to him or buys from him.', 'Nikdo mu nic neprodá ani od něj nekoupí.') }, { id: 'leave', text: t('Then he doesn’t. Leave him alone.', 'Tak ne. Nechte ho být.') }] },
  ],
  summary: (v) => (v.who === 'none' ? t('No verdict on Otis.', 'O Otisovi verdikt není.') : { name: t('Otis goes to Abel.', 'Otis přijde za Abelem.'), grave: t('Otis shows Abel the grave.', 'Otis ukáže Abelovi hrob.'), pay: t('Otis pays 900 nokts.', 'Otis zaplatí 900 noktů.'), nothing: t('It is said aloud, and that is all.', 'Řeklo se to nahlas a to je všechno.') }[v.what]),
  reasons: [
    { id: 'consent', p: 'consent', fits: (v) => v.who === 'none' || v.else === 'leave', proof: ['o-right'], text: t('A judge has a right only over those who came to them.', 'Rozhodce má právo jen nad tím, kdo za ním přišel.') },
    { id: 'rule', p: 'rule', fits: (v) => v.who !== 'none', proof: ['fled', 'paint', 'o-fled'], text: t('Whoever harms another can’t hide behind having signed nothing.', 'Kdo druhému ublíží, neschová se za to, že nic nepodepsal.') },
    { id: 'hear', p: 'hear', fits: (v) => v.what !== 'pay', proof: ['o-right', 'a-want', 'o-empty'], text: t('Nobody is judged for good until they have been heard.', 'Nikdo není odsouzen nadobro, dokud ho někdo nevyslechne.') },
    { id: 'honest', p: 'honest', fits: (v) => v.who !== 'none', proof: ['fled', 'empty', 'paint', 'loose'], text: t('Whoever hides something from the arbiter loses the benefit of the doubt.', 'Kdo rozhodci něco zatají, tomu se v pochybnostech nevěří.') },
  ],
  sound: (v, has) => (v.who === 'otis' ? !has('loose') : v.who === 'both' ? has('loose') : has('o-right')),
  settle(k) {
    const v = k.v;
    if (v.who === 'none') { k.ev('no-judge'); k.move('people', k.why.points >= 2 ? 1 : -6); if (k.roll('others') < .5) k.ev('others-behind'); }
    else {
      const odds = { name: .5 + (k.has('a-want') ? .18 : 0) + (v.who === 'both' ? .12 : 0), grave: .85, pay: .22, nothing: 0 }[v.what];
      if (v.what === 'nothing') { k.ev('said-aloud'); k.move('people', 2); }
      else if (k.roll('comes') < odds) { k.ev({ name: 'otis-comes', grave: 'grave-shown', pay: 'otis-pays' }[v.what]); k.flag('otisCame'); k.move('people', 9); }
      else if (v.else === 'list') { k.ev('otis-listed'); k.flag('otisListed'); k.move('people', -3); }
      else { k.ev('otis-shut'); k.move('people', -3); }
      if (v.who === 'both') { k.ev('rope-written'); k.move('people', 1); } else if (k.has('loose')) { k.ev('rope-unsaid'); k.move('people', -2); }
    }
    k.ev('nobody-paid'); k.ev(k.roll('truth') < .5 && v.what !== 'grave' ? 'truth-grave' : 'truth-puppy');
  },
  refuse(k) { k.ev('refused'); k.move('people', -5); },
  events: {
    'no-judge': { from: 'Abel', text: t('So he’s too far away for you. I thought that only happened to people like me.', 'Takže je pro vás moc daleko. Myslel jsem, že se to stává jen lidem, jako jsem já.') },
    'others-behind': { from: t('Street News', 'Pouliční noviny'), text: t('Two people have put up a fence since the morning. “I have agreed to nothing either,” said one of them, to his creditor.', 'Od rána si dva lidé postavili plot. „Já taky s ničím nesouhlasil,“ řekl jeden z nich svému věřiteli.') },
    'said-aloud': { from: 'Abel', text: t('Somebody said it aloud and wrote it down. It isn’t much. I cut the page out and it hangs over the bed.', 'Někdo to řekl nahlas a napsal. Není to moc. Vystřihl jsem si to a visí mi to nad postelí.') },
    'otis-comes': { from: 'Abel', text: t('He came to the market at five in the morning, in a tie. He said: “I shot Friday.” Then he carried two crates with me and went home.', 'Přišel na trh v pět ráno, v kravatě. Řekl: „Zastřelil jsem Pátka.“ Pak se mnou odnesl dvě bedny a šel domů.') },
    'grave-shown': { from: 'Abel', text: t('It’s behind his house, under a board. He had cut Friday into it, with a mistake. He stood there with me until it got dark.', 'Je to za jeho domem, pod prknem. Vyřezal do něj Pátek, s chybou. Stál tam se mnou, dokud se nesetmělo.') },
    'otis-pays': { from: t('The market', 'Trh'), text: t('Otis left an envelope for Abel here. 900 nokts in small coins, some of them no longer valid.', 'Otis tu nechal pro Abela obálku. 900 noktů v drobných, některé už neplatí.') },
    'otis-listed': { from: t('Street News', 'Pouliční noviny'), text: t('Nobody sells to Otis any more. He hasn’t noticed yet. He comes for salt once in three months.', 'Otisovi už nikdo nic neprodá. Zatím si toho nevšiml. Pro sůl chodí jednou za tři měsíce.') },
    'otis-shut': { from: t('The sawmill', 'Pila'), text: t('He nailed your verdict on the inside of his fence. Facing him. We don’t know what it means.', 'Váš verdikt si přibil na plot zevnitř. Čelem k sobě. Nevíme, co to znamená.') },
    'rope-written': { from: 'Abel', text: t('You wrote down the rope as well. It’s true. I’ve untied it from the railing and I don’t know what to do with it.', 'Je tam napsaný i ten provaz. Je to pravda. Odvázal jsem ho ze zábradlí a nevím, co s ním.') },
    'rope-unsaid': { from: 'Abel', text: t('There isn’t a word about the rope. You knew about it. I’d rather you had written it.', 'O tom provazu tam není ani slovo. Vědělo se o něm. Radši bych, kdyby tam byl.') },
    'nobody-paid': { from: t('The market', 'Trh'), text: t('Nobody paid you, so we’re sending a crate of potatoes. Don’t tell the agencies, they’d want to know what the rate is.', 'Nikdo vám nezaplatil, tak posíláme bednu brambor. Neříkejte to agenturám, chtěly by vědět, jaká je sazba.') },
    'truth-grave': { late: true, from: t('The sawmill', 'Pila'), text: t('There is a small grave behind his house. There are fresh sticks on it every week. We thought it was for the hens.', 'Za jeho domem je malý hrob. Každý týden na něm leží čerstvé větvičky. Mysleli jsme, že je to pro slepice.') },
    'truth-puppy': { late: true, from: t('A woman from the market', 'Žena z trhu'), text: t('That dog had had three names before Friday. He always bit through the rope and went to look for somebody better. With Abel he had been six weeks. It was his record.', 'Ten pes měl před Pátkem tři jiná jména. Vždycky překousal provaz a šel hledat někoho lepšího. U Abela vydržel šest týdnů. To byl jeho rekord.') },
    refused: { from: 'Abel', text: t('It’s a long way, I understand. I buried him myself. The ground was hard.', 'Je to daleko, já to chápu. Pohřbil jsem ho sám. Země byla tvrdá.') },
  },
};
