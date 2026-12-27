// Case: the broken jaw. The arbiter already knows the one who did it, and every way of stopping him looks a little like a prison.
const t = (en, cs) => ({ en, cs });
export default {
  id: 'jaw', day: 10, place: 'cell', maxQuestions: 3, fee: 1500, echo: 'nose', title: t('A handle on the outside', 'Klika jen zvenku'), seats: ['milo', 'dario'],
  about: t('Dario broke Milo’s jaw in front of the depot. You have had Dario on your desk before. Now he is sitting in a room whose door has no handle on the inside.', 'Dario zlomil Milovi před depem čelist. Dario už u tebe na stole ležel. Teď sedí v místnosti, kde dveře nemají zevnitř kliku.'),
  wants: { milo: t('14,500 nokts, and never to meet him again', '14 500 noktů a už ho nikdy nepotkat'), dario: t('to go home', 'jít domů') },
  arrival: [
    { who: 'milo', mood: 'nervous', puts: 'pad', say: t('It’s wired. I talk through my teeth. So I’ll be short.', 'Mám ji zadrátovanou. Mluvím přes zuby. Tak budu stručný.') },
    { who: 'dario', mood: 'away', when: '!darioListed', say: t('I did it. Twelve people were standing there. I’m not going to tell you a story about it.', 'Udělal jsem to. Stálo tam dvanáct lidí. Nebudu vám k tomu nic vykládat.') },
    { who: 'dario', mood: 'angry', when: 'darioListed', say: t('Your list. For six days I haven’t bought bread on this street. And he stood at the gate and read my name from it out loud. As a joke.', 'Ten váš seznam. Šest dní jsem v téhle ulici nekoupil chleba. A on se postavil k bráně a nahlas z něj přečetl moje jméno. Pro legraci.') },
    { who: 'dario', mood: 'nervous', when: 'courtLibra', say: t('I pay nine thousand for a window I never touched. Then he comes and laughs about the window.', 'Splácím devět tisíc za výlohu, na kterou jsem nesáhl. A pak přijde on a té výloze se směje.') },
    { who: 'milo', mood: 'angry', say: t('Two months without work. And who stops him next time? You?', 'Dva měsíce bez práce. A kdo ho zastaví příště? Vy?') },
  ],
  terms: t('Money may not be enough this time. The depot has rooms where people work off what they owe, behind a locked door. They call it a house of restitution. You decide whether he stays there.', 'Peníze tentokrát možná nestačí. V depu jsou místnosti, kde si lidé odpracovávají, co dluží, za zamčenými dveřmi. Říkají tomu dům nápravy. Ty rozhodneš, jestli tam zůstane.'),
  documents: [
    { id: 'doctor', by: 'milo', title: t('Doctor’s note', 'Zpráva od doktora'), rows: [
      t('Jaw broken [[two|in two places, from two blows]].', 'Čelist zlomená [[two|na dvou místech, dvěma ranami]].'), t('Eight weeks without solid food. Treatment: 2,500 nokts.', 'Osm týdnů bez pevné stravy. Ošetření: 2 500 noktů.')] },
    { id: 'claim', by: 'milo', title: t('Milo’s bill', 'Milův účet'), rows: [
      t('[[idle|Eight weeks without any work]]: 12,000.', '[[idle|Osm týdnů bez jakékoli práce]]: 12 000.'), t('“I was only walking past. [[past|I didn’t say anything to him]].”', '„Šel jsem jen kolem. [[past|Nic jsem mu neřekl]].“')] },
    { id: 'dario', by: 'dario', title: t('What Dario signed', 'Co podepsal Dario'), rows: [
      t('“I hit him [[once|once]]. He said a thing you don’t say.”', '„Dal jsem mu [[once|jednu]]. Řekl věc, která se neříká.“')] },
    { id: 'gate', title: t('What the gatekeeper heard', 'Co slyšel vrátný'), rows: [
      t('Milo stood by the gate for ten minutes. He shouted: [[thief|“Lock up your televisions!”]]', 'Milo stál u brány deset minut. Křičel: [[thief|„Schovejte televize!“]]')] },
    { id: 'poster', at: [330, 52], spot: t('The poster in the corridor', 'Plakát na chodbě'), title: t('A new cinema poster', 'Nový plakát kina'), rows: [
      t('Small print at the bottom: [[made|drawn by Milo, today’s date]]. The colour isn’t dry.', 'Dole drobným písmem: [[made|kreslil Milo, dnešní datum]]. Barva ještě neschne.')] },
    { id: 'leaflet', at: [70, 62], spot: t('The board by the door', 'Nástěnka u dveří'), title: t('House of restitution: rules', 'Dům nápravy: řád'), rows: [
      t('He works, the victim gets his wages. He leaves when it is paid. [[neutral|The house belongs to neither side]].', 'Pracuje a jeho mzdu dostává oběť. Odejde, až bude zaplaceno. [[neutral|Dům nepatří žádné ze stran]].'),
      t('Empty beds are let by the night. Bed 15: paid in coins until Saturday, no name. Empty since.', 'Volné postele se pronajímají na noc. Postel 15: zaplaceno v drobných do soboty, beze jména. Od té doby prázdná.')] },
    { id: 'owner', paid: 700, sale: t('A clerk at the depot will show you who the house sends its bills to. 700 nokts.', 'Úřednice v depu ti ukáže, komu dům posílá účty. 700 noktů.'), title: t('The accounts of the house', 'Účty domu nápravy'), rows: [
      t('Paid for every occupied bed: 60 nokts a day. [[bed|Owner: Ironhold, 70 %]].', 'Za každou obsazenou postel: 60 noktů denně. [[bed|Majitel: Ironhold, 70 %]].')] },
  ],
  links: [
    { id: 'twice', against: 'dario', a: 'once', b: 'two', text: t('Dario admits one blow. The doctor counted two.', 'Dario přiznává jednu ránu. Doktor napočítal dvě.') },
    { id: 'shout', against: 'milo', a: 'past', b: 'thief', text: t('Milo says he said nothing. The gatekeeper heard him shouting.', 'Milo tvrdí, že nic neřekl. Vrátný ho slyšel křičet.') },
    { id: 'drew', against: 'milo', a: 'idle', b: 'made', text: t('Milo can’t do any work. This morning he drew a poster.', 'Milo prý nemůže dělat vůbec nic. Dneska ráno kreslil plakát.') },
    { id: 'beds', against: null, a: 'neutral', b: 'bed', text: t('The house belongs to nobody, says the board. Ironhold owns it and earns on every night he stays.', 'Dům prý nikomu nepatří. Vlastní ho Ironhold a vydělává na každé noci, kterou tu Dario stráví.') },
  ],
  questions: [
    { id: 'd-stop', who: 'dario', mood: 'nervous', ask: t('Will it happen again?', 'Stane se to znovu?'),
      say: t('I’d like to say no. I said no last time too, only to myself.', 'Rád bych řekl, že ne. Minule jsem to taky řekl, jen sám sobě.'),
      then: { who: 'milo', mood: 'nervous', say: t('That’s honest. It scares me.', 'To je upřímné. Mám z toho strach.') } },
    { id: 'm-fear', who: 'milo', mood: 'away', ask: t('What do you want most?', 'Co chcete nejvíc?'),
      say: t('To walk past the depot. That’s all. It’s my way home.', 'Chodit kolem depa. Nic víc. Chodím tudy domů.'),
      then: { who: 'dario', mood: 'away', say: t('Mine too.', 'Já taky.') } },
    { id: 'd-list', who: 'dario', mood: 'angry', when: 'darioListed', ask: t('What have you been living on since you were put on the list?', 'Z čeho žijete, co jste na tom seznamu?'),
      say: t('On what falls off the wagons. You sat at a warm desk and wrote that nobody would trade with me. Did you think I’d stop eating?', 'Z toho, co spadne z vagonů. Stačil teplý stůl a jedna věta, že se mnou nikdo nebude obchodovat. Mysleli jste, že přestanu jíst?'),
      then: { who: 'milo', mood: 'away', say: t('I didn’t know about the bread.', 'O tom chlebu jsem nevěděl.') } },
    { id: 'd-twice', who: 'dario', mood: 'away', needs: 'twice', ask: t('The doctor counted two blows.', 'Doktor napočítal dvě rány.'),
      say: t('The first one was for what he said. The second one I don’t remember. That’s the one I think about.', 'První byla za to, co řekl. Tu druhou si nepamatuju. Na tu myslím.'),
      then: { who: 'milo', mood: 'nervous', say: t('I remember it.', 'Já si ji pamatuju.') } },
    { id: 'm-shout', who: 'milo', mood: 'away', needs: 'shout', ask: t('What were you doing at the gate for ten minutes?', 'Co jste deset minut dělal u té brány?'),
      say: t('Being funny. People laughed. For once they weren’t laughing at me.', 'Byl jsem vtipný. Lidi se smáli. Jednou se nesmáli mně.'),
      then: { who: 'dario', mood: 'calm', say: t('No. They laughed at me.', 'Ne. Smáli se mně.') } },
    { id: 'm-drew', who: 'milo', mood: 'nervous', needs: 'drew', ask: t('You draw with your hand, not with your jaw.', 'Kreslí se rukou, ne čelistí.'),
      say: t('One poster. 800 nokts. I live on soup and soup isn’t free either.', 'Jeden plakát. 800 noktů. Žiju na polévce a ta taky není zadarmo.'),
      then: { who: 'dario', mood: 'smile', say: t('It’s a good poster.', 'Je to dobrý plakát.') } },
    { id: 'd-house', who: 'dario', mood: 'angry', needs: 'beds', ask: t('What do they say here about the people who are nearly done?', 'Co se tu říká o těch, kdo už mají skoro splaceno?'),
      say: t('That something always gets lost. A paper, a week, a spoon. Then they add it to what you owe.', 'Že se vždycky něco ztratí. Papír, týden, lžíce. A pak ti to připíšou k dluhu.'),
      then: { who: 'milo', mood: 'away', say: t('I didn’t want that.', 'To jsem nechtěl.') } },
  ],
  parts: [
    { id: 'how', name: t('Dario', 'Dario'), options: [
      { id: 'home', text: t('works, pays every week and sleeps at home.', 'pracuje, každý týden platí a spí doma.') }, { id: 'house', text: t('stays in the house behind the locked door until it is paid.', 'zůstane v domě za zamčenými dveřmi, dokud nebude zaplaceno.') },
      { id: 'away', text: t('leaves the city and doesn’t come back.', 'odejde z města a nevrátí se.') }] },
    { id: 'sum', cls: 'three', name: t('What he owes Milo', 'Co dluží Milovi'), options: [
      { id: 6500, text: t('6,500: the doctor and what he couldn’t earn', '6 500: doktora a to, co si nemohl vydělat') }, { id: 14500, text: t('14,500: as Milo asks', '14 500: jak žádá Milo') }, { id: 29000, text: t('29,000: that twice, it is not the first time', '29 000: dvakrát tolik, není to poprvé') }] },
    { id: 'watch', if: (v) => v.how !== 'away', name: t('Who watches over it', 'Kdo na to dohlédne'), options: [
      { id: 'you', text: t('You. Once a week you go there yourself.', 'Ty. Jednou týdně tam zajdeš.') }, { id: 'penny', text: t('Pennywatch answers for him with its own money.', 'Pennywatch za něj ručí svými penězi.') }, { id: 'milo', needs: 'talk-jaw', if: (v) => v.how === 'home', text: t('Milo. Every day they walk from the gate together.', 'Milo. Každý den půjdou od brány spolu.') }, { id: 'nobody', text: t('Nobody.', 'Nikdo.') }] },
  ],
  summary: (v) => (v.how === 'away' ? t(`Dario leaves and owes ${v.sum} nokts.`, `Dario odejde a dluží ${v.sum} noktů.`) : v.how === 'house' ? t(`Dario stays locked up until he has worked off ${v.sum} nokts.`, `Dario zůstane pod zámkem, dokud neodpracuje ${v.sum} noktů.`) : t(`Dario goes home and pays off ${v.sum} nokts.`, `Dario jde domů a splácí ${v.sum} noktů.`)),
  reasons: [
    { id: 'cause', p: 'cause', fits: (v) => v.sum !== 29000 && v.how !== 'away', proof: ['doctor', 'drew', 'm-drew'], text: t('Whoever caused the damage puts it right. No less and no more.', 'Kdo škodu způsobil, ten ji napraví. Ani míň, ani víc.') },
    { id: 'deter', p: 'deter', fits: (v) => v.sum === 29000 || v.how !== 'home', proof: ['twice', 'd-twice', 'd-stop'], text: t('Whoever does it again has to be stopped, not only billed.', 'Kdo to udělá znovu, toho je potřeba zastavit, nejen mu poslat účet.') },
    { id: 'equal', p: 'equal', fits: (v) => v.how === 'home' || v.watch === 'you', proof: ['beds', 'd-house'], text: t('Nobody may earn on keeping somebody else locked up.', 'Nikdo nesmí vydělávat na tom, že drží druhého pod zámkem.') },
    { id: 'share', p: 'share', fits: (v) => v.sum === 6500, proof: ['shout', 'm-shout', 'gate'], text: t('Everyone answers for their own part of the damage, words included.', 'Každý odpovídá za svůj díl škody, i za slova.') },
  ],
  sound: (v, has) => (v.sum === 14500 ? !has('drew') : v.sum === 29000 ? has('twice') || has('d-stop') : true) && (v.how === 'house' ? !has('beds') || v.watch === 'you' : true),
  settle(k) {
    const v = k.v, listed = k.flags.darioListed; k.earn(1500); k.vars({ sum: v.sum });
    if (v.how === 'home') {
      const odds = .48 + (v.watch === 'penny' ? .14 : v.watch === 'you' ? .16 : v.watch === 'milo' ? .22 : -.05) + (k.has('d-stop') ? .06 : 0) - (listed ? .12 : 0) - (v.sum === 29000 ? .15 : 0);
      if (k.roll('home') < odds) { k.ev('pays-weekly'); k.flag('darioWorks'); k.move('people', 7); k.move('pennywatch', 3); }
      else { k.ev('again'); k.move('people', -9); k.move('pennywatch', -3); }
    } else if (v.how === 'house') {
      k.flag('darioLocked'); k.move('ironhold', 6); k.move('pennywatch', -5);
      if (v.watch === 'you') { k.ev(k.roll('visit') < .6 ? 'visit-found' : 'visit-quiet'); k.move('people', 5); }
      else { k.ev(k.roll('lost') < .55 ? 'spoon' : 'house-works'); k.move('people', k.roll('lost') < .55 ? -4 : 3); }
    } else { k.flag('darioGone'); k.ev(k.roll('away') < .5 ? 'gone-word' : 'gone-money'); k.move('people', -1); k.move('pennywatch', -6); }
    if (v.watch === 'penny') { k.ev('penny-vouches'); k.move('pennywatch', -4); }
    if (v.watch === 'milo') k.ev('walk-together');
    if (v.sum === 6500 && k.has('shout')) k.ev('milo-quiet');
    if (k.has('beds')) { k.ev('beds-known'); k.move('people', 4); k.move('ironhold', -5); }
    k.ev(k.roll('truth') < .5 ? 'truth-gate' : 'truth-soup');
  },
  refuse(k) { k.ev('refused'); k.flag('darioLocked'); k.move('people', -7); k.move('ironhold', 3); },
  events: {
    'pays-weekly': { from: 'Milo', text: t('The first money is here. He left it with the gatekeeper so that we wouldn’t meet. Then we met. He held the gate for me.', 'První peníze jsou tady. Nechal je u vrátného, abychom se nepotkali. Pak jsme se potkali. Podržel mi vrata.') },
    again: { from: t('Street News', 'Pouliční noviny'), text: t('A few hours after the verdict Dario broke a bottle over somebody’s table in the bar. Nobody was hurt. Everybody asks who let him go home.', 'Pár hodin po verdiktu rozbil Dario v baru láhev o cizí stůl. Nikomu se nic nestalo. Každý se ptá, kdo ho pustil domů.') },
    spoon: { from: 'Dario', text: t('It’s my second day here and I owe more than on the first. They say I lost a spoon. {sum} nokts was a clear number, I liked it better.', 'Jsem tu druhý den a dlužím víc než první. Prý jsem ztratil lžíci. {sum} noktů bylo jasné číslo, to se mi líbilo víc.') },
    'house-works': { from: 'Milo', text: t('The first envelope from the house has come, to the nokt. I walk past the depot. I only don’t look at the windows.', 'Přišla první obálka z domu nápravy, na nokt přesně. Kolem depa chodím. Jen se nedívám do oken.') },
    'visit-found': { from: 'Dario', text: t('On the day you came they gave us meat. They found my missing shift as well. Come again. Come at different times.', 'Ten den, co jste přišli, bylo maso. Našli i moji ztracenou směnu. Přijďte zas. A pokaždé v jinou hodinu.') },
    'visit-quiet': { from: 'Dario', text: t('Nobody shouts here. You came, you asked whether everything was in order, and I said yes. Tomorrow you won’t be here, you see.', 'Nikdo tu nekřičí. Přišla otázka, jestli je všechno v pořádku, a já řekl, že ano. Zítra tu totiž nebudete.') },
    'gone-word': { from: t('The postman', 'Listonoš'), text: t('Dario left on the night train with one bag. The town where he got off has already asked whether there is anything they should know.', 'Dario odjel nočním vlakem s jednou taškou. Z města, kde vystoupil, se už ptají, jestli by o něm neměli něco vědět.') },
    'gone-money': { from: 'Milo', text: t('He is gone and so are the {sum} nokts. I sleep better. I eat worse.', 'Je pryč a těch {sum} noktů taky. Spím líp. Jím hůř.') },
    'penny-vouches': { from: 'Pennywatch', text: t('We have never vouched for anybody. We had to look up what it’s called. If he runs, we close.', 'Ještě nikdy jsme za nikoho neručili. Museli jsme si najít, jak se to píše. Jestli uteče, zavíráme.') },
    'walk-together': { from: 'Milo', text: t('We walked together. He was on the side by the road. We said nothing, it’s eleven minutes.', 'Šli jsme spolu. On šel u silnice. Neřekli jsme nic, je to jedenáct minut.') },
    'milo-quiet': { from: 'Milo', text: t('You wrote down what I shouted. My mother read it. I’d rather you had broken the other side.', 'Napsali jste tam, co jsem křičel. Četla to máma. Radši bych měl zlomenou i druhou půlku.') },
    'beds-known': { from: t('Street News', 'Pouliční noviny'), text: t('60 nokts a day for every occupied bed: the house of restitution belongs to Ironhold. It is always full.', '60 noktů denně za každou obsazenou postel: dům nápravy patří Ironholdu. Je pořád plný.') },
    'truth-gate': { late: true, from: t('Street News', 'Pouliční noviny'), text: t('The gatekeeper told us he could have opened the gate and let Milo in after the first blow. “I didn’t want to get into it.”', 'Vrátný nám řekl, že po první ráně mohl otevřít a pustit Mila dovnitř. „Nechtěl jsem se do toho plést.“') },
    'truth-soup': { late: true, from: t('A woman from the market', 'Žena z trhu'), text: t('Somebody leaves a pot of soup outside Milo’s door every evening. The pots are from the depot canteen.', 'Milovi někdo každý večer nechává za dveřmi hrnec polévky. Ty hrnce jsou z jídelny v depu.') },
    refused: { from: t('Street News', 'Pouliční noviny'), text: t('Nobody wants to rule on Dario. So he sits at the depot without a verdict. The house says it can keep him as long as necessary.', 'O Dariovi nechce rozhodnout nikdo. Tak sedí v depu bez verdiktu. Dům nápravy říká, že si ho může nechat, jak dlouho bude třeba.') },
  },
};
