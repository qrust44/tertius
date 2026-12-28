// Case: the wrong door. The agency that feeds you broke into the wrong flat.
const t = (en, cs) => ({ en, cs });
export default {
  id: 'door', day: 12, place: 'flat', maxQuestions: 3, fee: 1500, echo: 'courts', title: t('The wrong door', 'Špatné dveře'), seats: ['theo', 'magnus'],
  about: t('At night Ironhold broke into Theo’s flat. They were looking for somebody else. They took his computer all the same.', 'Ironhold v noci vtrhl do Theova bytu. Hledal někoho jiného. Počítač odnesl stejně.'),
  wants: { theo: t('21,000 nokts and an apology', '21 000 noktů a omluvu'), magnus: t('to call it a mistake', 'aby to byl omyl') },
  arrival: [
    { who: 'theo', mood: 'nervous', puts: 'lock', say: t('Four men. Three in the morning. They had torches, so I only saw boots.', 'Čtyři chlapi. Ve tři ráno. Svítili mi do očí, viděl jsem jen boty.') },
    { who: 'theo', mood: 'away', when: 'force', say: t('I know them. Two of them stood at my door because of the car park. Back then they at least stayed outside.', 'Já je znám. Dva z nich mi stáli u dveří kvůli parkovišti. Tehdy aspoň zůstali venku.') },
    { who: 'magnus', mood: 'calm', when: 'courtLibra', puts: 'envelope', say: t('A regrettable mix-up. We were looking for the man who owes nine thousand. You confirmed it yourself on Sunday. Our people had the wrong number.', 'Politováníhodná záměna. Hledali jsme toho, kdo dluží devět tisíc. Sami jste to v neděli potvrdili. Naši lidé měli špatné číslo.') },
    { who: 'magnus', mood: 'calm', when: 'courtCandor', puts: 'envelope', say: t('A regrettable mix-up. We were looking for the man who paid nothing for the window. You closed that case. We didn’t. Our people had the wrong number.', 'Politováníhodná záměna. Hledali jsme toho, kdo nezaplatil výlohu. Vy jste ten případ uzavřeli. My ne. Naši lidé měli špatné číslo.') },
    { who: 'magnus', mood: 'calm', when: ['!courtLibra', '!courtCandor'], puts: 'envelope', say: t('A regrettable mix-up. We were looking for a man who owes our client money. Our people had the wrong number.', 'Politováníhodná záměna. Hledali jsme muže, který dluží naší klientce. Naši lidé měli špatné číslo.') },
    { who: 'theo', mood: 'smile', when: 'darioLocked', say: t('Dario has been sitting in the house at the depot since Tuesday. It’s theirs. They were looking for a man they were already holding.', 'Dario sedí od úterka v domě nápravy v depu. Ten dům je jejich. Hledali člověka, kterého už měli.') },
    { who: 'theo', mood: 'smile', when: 'darioGone', say: t('Dario left the city on Tuesday. It was in your verdict. Everybody on the street knew it, except the ones with the torches.', 'Dario v úterý odešel z města. Stálo to ve vašem verdiktu. Věděla to celá ulice, jen ne ti s baterkami.') },
    { who: 'theo', mood: 'angry', say: t('The name is on the door. In letters this big. I made it myself.', 'Na dveřích je jméno. Takhle velkými písmeny. Dělal jsem ho sám.') },
    { who: 'magnus', mood: 'nervous', when: 'courtsOpen', say: t('On Sunday you hung a sheet about us on your door. We lost customers over it. I hope today you’ll be reasonable.', 'Od neděle visí na vašich dveřích list o nás. Přišli jsme kvůli němu o zákazníky. Věřím, že dnes budete rozumní.') },
    { who: 'magnus', mood: 'smile', when: ['vanRule', '!courtsOpen'], say: t('First you told us where we may park. I expect today I’ll learn where we may walk.', 'Nejdřív jste nám říkali, kde smíme parkovat. Dneska se asi dozvím, kudy smíme chodit.') },
    { who: 'magnus', mood: 'smile', when: ['!vanRule', '!courtsOpen'], say: t('We have always respected your verdicts. Most of them. I’m sure you’ll be reasonable today too.', 'Vaše verdikty jsme vždycky ctili. Většinu. Věřím, že i dnes budete rozumní.') },
  ],
  terms: t('Now the agency itself is on trial. It pays you, it is the strongest one on the street, and if it says no, nobody can make it obey on their own.', 'Tentokrát soudíš samotnou agenturu. Platí tě, je nejsilnější v ulici, a když řekne ne, nikdo ji sám nepřinutí.'),
  documents: [
    { id: 'lock', at: [122, 80], spot: t('The door', 'Dveře'), title: t('The door from the inside', 'Dveře zevnitř'), rows: [
      t('[[forced|The lock is torn out with the wood]].', '[[forced|Zámek je vyrvaný i se dřevem]].'), t('Outside there is a nameplate: [[plate|THEO, flat 8]].', 'Zvenku je jmenovka: [[plate|THEO, byt 8]].')] },
    { id: 'dust', at: [262, 92], spot: t('The empty table', 'Prázdný stůl'), title: t('The table by the window', 'Stůl u okna'), rows: [
      t('A square in the dust where a computer stood. Next to it lies [[old|a receipt from six years ago: 9,000 nokts]].', 'Čtverec v prachu, kde stál počítač. Vedle leží [[old|šest let stará účtenka: 9 000 noktů]].')] },
    { id: 'report', by: 'magnus', title: t('Ironhold’s report', 'Hlášení Ironholdu'), rows: [
      t('Order: Dario, [[target|flat 3]].', 'Příkaz: Dario, [[target|byt 3]].'), t('[[ajar|The door was open]], our men went in.', '[[ajar|Dveře byly otevřené]], hlídka vešla.'), t('Flat 3 was opened first. Empty. Nobody has complained.', 'Napřed byl otevřen byt 3. Prázdný. Stížnost nikdo nepodal.'), t('[[morning|The mistake was found in the morning]].', '[[morning|Omyl se zjistil až ráno]].')] },
    { id: 'claim', by: 'theo', title: t('Theo’s bill', 'Theův účet'), rows: [
      t('Door and lock: 4,000', 'Dveře a zámek: 4 000'), t('[[fresh|A nearly new computer]]: 17,000', '[[fresh|Skoro nový počítač]]: 17 000')] },
    { id: 'abel', when: 'abelPaid', title: t('What Abel saw', 'Co viděl Abel'), rows: [
      t('He came up by himself. He says he owes you one.', 'Přišel sám od sebe. Prý ti to dluží.'), t('“At three I walk to the market. [[read|One of them shone at the nameplate and read it out loud]]. Then they kicked the door.”', '„Ve tři chodím na trh. [[read|Jeden si posvítil na jmenovku a přečetl ji nahlas]]. Pak ty dveře vykopli.“')] },
    { id: 'radio', paid: 1000, sale: t('Somebody who used to work for Ironhold has a tape from that night. 1,000 nokts, and you don’t know the name.', 'Někdo, kdo dřív dělal pro Ironhold, má pásku z té noci. 1 000 noktů a jméno neznáš.'), title: t('Tape from the Ironhold radio', 'Páska z vysílačky Ironholdu'), rows: [
      t('3:04. “This isn’t him. It says Theo here.”', '3:04. „To není on. Je tu napsáno Theo.“'), t('3:05. [[anyway|“Take the machine anyway. We’re here now.”]]', '3:05. [[anyway|„Stejně to vemte. Už tu jsme.“]]')] },
  ],
  links: [
    { id: 'broke', against: 'magnus', a: 'forced', b: 'ajar', text: t('The report says the door was open. The lock is torn out of the wood.', 'Podle hlášení bylo otevřeno. Zámek je vyrvaný ze dřeva.') },
    { id: 'number', against: 'magnus', a: 'plate', b: 'target', text: t('The order was for flat 3. This is flat 8 and it says Theo on it.', 'Příkaz byl na byt 3. Tohle je byt 8 a je na něm napsáno Theo.') },
    { id: 'price', against: 'theo', a: 'old', b: 'fresh', text: t('Theo bills a nearly new computer. It is six years old.', 'Theo účtuje skoro nový počítač. Je šest let starý.') },
    { id: 'knew', against: 'magnus', a: 'morning', b: 'anyway', text: t('They didn’t find out in the morning. They knew it on the spot.', 'Nezjistili to ráno. Věděli to na místě.') },
    { id: 'seen', against: 'magnus', a: 'morning', b: 'read', text: t('Ironhold says it found out in the morning. Abel heard them read the name at the door.', 'Podle Ironholdu se to zjistilo až ráno. Abel slyšel, jak to jméno čtou už u dveří.') },
  ],
  questions: [
    { id: 't-lost', who: 'theo', mood: 'nervous', ask: t('What was on the computer?', 'Co na tom počítači bylo?'),
      say: t('Other people’s accounts. Forty small businesses. They have been ringing me since the morning and I don’t know what to tell them.', 'Cizí účetnictví. Čtyřicet malých firem. Od rána mi volají a já nevím, co jim říct.'),
      then: { who: 'magnus', mood: 'calm', say: t('We haven’t looked at anything.', 'Do ničeho jsme se nedívali.') } },
    { id: 'm-libra', who: 'magnus', mood: 'smile', when: 'courtLibra', ask: t('Who judged the man you were looking for?', 'Kdo odsoudil toho, koho jste hledali?'),
      say: t('Libra. And you, after them. Your signature is under it. We only went to collect.', 'Libra. A po ní vy. Je pod tím váš podpis. My jsme si jen šli pro peníze.'),
      then: { who: 'theo', mood: 'nervous', say: t('For his money. To my flat.', 'Pro jeho peníze. Do mého bytu.') } },
    { id: 'm-candor', who: 'magnus', mood: 'away', when: 'courtCandor', ask: t('I ruled that he owes nothing. Why were you looking for him?', 'Podle mého verdiktu nedluží nic. Proč jste ho hledali?'),
      say: t('We noted your opinion. The client was still without a window.', 'Váš názor jsme vzali na vědomí. Klientka byla pořád bez výlohy.'),
      then: { who: 'theo', mood: 'angry', say: t('So a verdict is an opinion, when you lose.', 'Takže když prohrajete, je verdikt názor.') } },
    { id: 'm-who', who: 'magnus', mood: 'calm', when: ['!courtLibra', '!courtCandor'], ask: t('Who judged the man you were looking for?', 'Kdo odsoudil toho, koho jste hledali?'),
      say: t('He owes money. We keep records. Not everything has to go through a desk like yours.', 'Dluží peníze. Vedeme si záznamy. Všechno nemusí projít přes stůl, jako je ten váš.'),
      then: { who: 'theo', mood: 'nervous', say: t('So you would have broken down his door too.', 'Takže jemu byste ty dveře vyrazili taky.') } },
    { id: 'm-broke', who: 'magnus', mood: 'angry', needs: 'broke', ask: t('The door was open? Look at the lock.', 'Dveře byly otevřené? Podívejte se na ten zámek.'),
      say: t('Our people write reports at five in the morning. You would write “open” too. It was, afterwards.', 'Hlášení se u nás píše v pět ráno. Taky byste napsali otevřené. Potom už byly.'),
      then: { who: 'theo', mood: 'angry', say: t('That’s how you talk about it.', 'Takhle vy o tom mluvíte.') } },
    { id: 't-price', who: 'theo', mood: 'away', needs: 'price', ask: t('The computer cost 9,000 six years ago. Why do you want 17,000?', 'Počítač stál před šesti lety 9 000. Proč chcete 17 000?'),
      say: t('Because a new one costs that. And because I don’t sleep. That isn’t on any receipt.', 'Protože tolik stojí nový. A protože nespím. Na to účtenka není.'),
      then: { who: 'magnus', mood: 'smile', say: t('Thank you. I knew we’d come to numbers.', 'Děkuji. Věděl jsem, že dojdeme k číslům.') } },
    { id: 'm-seen', who: 'magnus', mood: 'away', needs: 'seen', ask: t('Somebody heard your men read out Theo’s name. Why did they go in?', 'Někdo slyšel, jak vaši lidé čtou Theovo jméno. Proč šli dovnitř?'),
      say: t('Who? The one with the crates? He hasn’t even got an agency.', 'Kdo? Ten s bednami? Vždyť nemá ani agenturu.'),
      then: { who: 'theo', mood: 'smile', say: t('He’s got ears.', 'Uši má.') } },
    { id: 'm-knew', who: 'magnus', mood: 'nervous', needs: 'knew', ask: t('Your men knew it was the wrong flat. Why did they take the computer?', 'Vaši lidé věděli, že jsou ve špatném bytě. Proč vzali počítač?'),
      say: t('Where did you get that tape? … Because empty hands look bad. Is that what you want to hear?', 'Kde jste vzali tu pásku? … Protože s prázdnou se nechodí. Chcete slyšet tohle?'),
      then: { who: 'theo', mood: 'smile', say: t('Yes. Actually, yes.', 'Ano. Vlastně ano.') } },
  ],
  offer: { who: 'magnus', mood: 'angry', aside: t('He has closed the broken door behind him. It doesn’t hold.', 'Zavřel za sebou vylomené dveře. Nedrží.'),
    say: t('Let’s speak plainly. More than half of the people who climb your stairs are sent by us. We don’t have to break anything. It’s enough if we stop recommending you.', 'Řekněme si to rovnou. Víc než půlku lidí, co k vám lezou po schodech, posíláme my. Nemusíme nic rozbíjet. Stačí, když vás přestaneme doporučovat.'),
    options: { later: t('I understand.', 'Rozumím.'), no: t('Then stop.', 'Tak přestaňte.'), tell: t('Say that again, in front of Theo.', 'Řekněte to ještě jednou, před Theem.') } },
  parts: [
    { id: 'sum', name: t('Ironhold pays Theo', 'Ironhold zaplatí Theovi'), options: [
      { id: 6500, text: t('6,500: half, it was a mistake', '6 500: půlku, byl to omyl') }, { id: 13000, text: t('13,000: the door and the computer at its price', '13 000: dveře a počítač podle účtenky') },
      { id: 21000, text: t('21,000: as Theo asks', '21 000: jak žádá Theo') }, { id: 26000, text: t('26,000: the damage twice', '26 000: škodu dvakrát') }] },
    { id: 'duty', name: t('And besides that', 'A k tomu'), options: [
      { id: 'none', text: t('nothing more', 'už nic') }, { id: 'sorry', text: t('returns the computer and apologises on its own door', 'vrátí počítač a omluví se na vlastních dveřích') },
      { id: 'face', needs: 'talk-door', text: t('sends the four who were there, and each of them tells Theo his name', 'pošle ty čtyři, co tam byli, a každý řekne Theovi svoje jméno') },
      { id: 'rule', text: t('won’t enter anybody’s home without a verdict', 'nevstoupí nikomu do bytu bez verdiktu') }] },
  ],
  summary: (v) => t(`Ironhold pays ${v.sum} nokts.`, `Ironhold zaplatí ${v.sum} noktů.`),
  reasons: [
    { id: 'cause', p: 'cause', fits: (v) => v.sum === 13000, proof: ['broke', 'price', 'dust'], text: t('Whoever caused the damage puts it right. No less and no more.', 'Kdo škodu způsobil, ten ji napraví. Ani míň, ani víc.') },
    { id: 'equal', p: 'equal', fits: (v) => v.sum !== 6500, proof: ['number', 'm-who', 'm-libra', 'm-candor', 'broke'], text: t('An agency answers like anybody else.', 'Agentura odpovídá jako kdokoli jiný.') },
    { id: 'deter', p: 'deter', fits: (v) => v.sum >= 21000, proof: ['knew', 'm-knew', 'seen', 'm-seen', 'broke'], text: t('Whoever uses force pays more than they broke. Otherwise it’s only a matter of price.', 'Kdo použije sílu, zaplatí víc, než kolik rozbil. Jinak je to jen otázka ceny.') },
    { id: 'mistake', p: 'rule', fits: (v) => v.sum <= 13000, proof: ['report', 'price', 't-price'], text: t('Whoever protects others can make a mistake. Only the real damage counts.', 'Kdo chrání druhé, může se splést. Počítá se jen skutečná škoda.') },
  ],
  sound: (v, has) => (v.sum === 21000 ? !has('price') : v.sum === 6500 ? !has('knew') && !has('seen') && !has('broke') : v.sum === 26000 ? has('knew') || has('seen') || has('broke') : true),
  settle(k) {
    const v = k.v, tr = k.trust; k.earn(1500); k.vars({ sum: v.sum });
    const odds = .5 + .07 * k.why.points + (tr.people - 50) / 130 + (tr.ironhold - 50) / 300 + (k.flags.courtsOpen ? .06 : 0) - (v.sum >= 21000 ? .16 : 0) - (v.duty === 'rule' ? .22 : v.duty === 'sorry' || v.duty === 'face' ? .08 : 0);
    if (v.sum === 6500 && v.duty === 'none') { k.ev('half-paid', 'theo-leaves'); k.flag('theoOut'); k.world('theo', 'dark'); k.move('ironhold', 8); k.move('sureguard', -8); k.move('people', -9); }
    else if (k.roll('obey') < odds) { k.ev('iron-pays'); k.flag('ironPaid'); k.move('people', 9); k.move('sureguard', 6); k.move('ironhold', -3); if (v.duty === 'rule') { k.ev('rule-signed'); k.flag('ruleSigned'); } if (v.duty === 'sorry') k.ev('sorry'); if (v.duty === 'face') k.ev('four-names'); }
    else if (tr.people >= 54 || tr.sureguard >= 58) { k.ev('iron-no', 'boycott'); k.flag('boycott'); k.move('people', 6); k.move('sureguard', 5); k.move('ironhold', -14); }
    else { k.ev('iron-no', 'racket'); k.flag('racket'); k.world('theo', 'guards'); k.move('people', -6); k.move('ironhold', -4); }
    if (k.offer === 'later') { if (v.sum <= 13000 && v.duty !== 'rule') { k.ev('files'); k.earn(2000); k.flag('bound'); k.move('ironhold', 4); } else k.ev('no-files'); }
    if (k.offer === 'no') { k.ev('no-files'); k.move('people', 2); }
    if (k.offer === 'tell') { k.ev('said-again'); k.move('people', 6); k.move('ironhold', -6); k.move('sureguard', 4); }
    if (k.flags.treeCut && (v.sum !== 6500 || v.duty !== 'none')) k.ev('light');
    k.ev(k.has('radio') ? 'truth-tape' : 'truth-list');
  },
  refuse(k) { k.ev('refused'); k.flag('racket'); k.flag('unjudged'); k.flag('theoOut'); k.world('theo', 'dark'); k.move('people', -10); k.move('sureguard', -6); },
  events: {
    'half-paid': { from: 'Ironhold', text: t('We have sent {sum} nokts and consider the matter closed. A pleasure, as always.', 'Poslali jsme {sum} noktů a považujeme věc za uzavřenou. Bylo nám potěšením, jako vždy.') },
    'theo-leaves': { from: 'Theo', text: t('I’m moving across the river. I’ve left the door as it is. Somebody will make a new one, if they can afford it.', 'Stěhuju se za řeku. Dveře nechávám, jak jsou. Nové si udělá někdo, kdo na ně bude mít.') },
    'iron-pays': { from: 'Theo', text: t('They brought {sum} nokts. In an envelope, two men, at three in the afternoon. They rang the bell.', 'Přinesli {sum} noktů. V obálce, dva chlapi, ve tři odpoledne. Zazvonili.') },
    'rule-signed': { from: 'Ironhold', text: t('From today we enter homes only with a verdict. We point out that others may not be so particular.', 'Ode dneška vstupujeme do bytů jen s verdiktem. Upozorňujeme, že jiní tak úzkostliví být nemusí.') },
    sorry: { from: t('Street News', 'Pouliční noviny'), text: t('On Ironhold’s door hangs a sheet with one sentence: “We were in the wrong flat.” People go to look at it as if to a museum.', 'Na dveřích Ironholdu visí list s jednou větou: „Byli jsme ve špatném bytě.“ Lidé na něj chodí jako do muzea.') },
    'four-names': { from: 'Theo', text: t('Four of them came and each said his name. One of them lives two houses down. I took my shoes off that night.', 'Přišli čtyři a každý řekl, jak se jmenuje. Jeden bydlí o dva domy dál. Tu noc jsem se zul.') },
    'iron-no': { from: 'Ironhold', text: t('We have read your verdict. We are not going to follow it. If you have anybody to send after us, send them.', 'Váš verdikt jsme četli. Řídit se jím nebudeme. Jestli máte koho na nás poslat, pošlete ho.') },
    boycott: { from: t('Street News', 'Pouliční noviny'), text: t('Eleven shops left Ironhold in one day, the bakery first. Sureguard lowered its prices. Before midnight Ironhold paid Theo {sum} nokts and didn’t comment.', 'Za jediný den odešlo od Ironholdu jedenáct obchodů, pekařství první. Sureguard zlevnil. Před půlnocí Ironhold Theovi zaplatil {sum} noktů a nijak to nekomentoval.') },
    racket: { from: t('Street News', 'Pouliční noviny'), text: t('Ironhold has a new service: for 200 nokts a month nothing happens to you. It’s being bought even by people who never had an agency.', 'Ironhold má novou službu: za 200 noktů měsíčně se vám nic nestane. Kupují si ji i lidé, kteří agenturu nikdy neměli.') },
    files: { from: 'Magnus', text: t('Twenty new files and 2,000 nokts in advance. You see, we understand each other.', 'Dvacet nových spisů a 2 000 noktů předem. Vidíte, že si rozumíme.') },
    'no-files': { from: t('The postman', 'Listonoš'), text: t('Nothing for you today. Ironhold’s boxes go to Libra now, I carry them past your door.', 'Dneska pro vás nic nemám. Krabice od Ironholdu teď nosím do Libry, chodím s nimi kolem vás.') },
    'said-again': { from: 'Theo', text: t('He said it again, word for word, looking at me. I’ve never been so scared and so glad that somebody was in the room.', 'Zopakoval to slovo od slova a díval se přitom na mě. Nikdy jsem se tak nebál a nebyl tak rád, že tam ještě někdo je.') },
    light: { from: 'Theo', text: t('With the tree gone I have light all day. I can see the door from every corner now.', 'Co tu není ten strom, mám celý den světlo. Na ty dveře teď vidím z každého kouta.') },
    'truth-tape': { late: true, from: t('No signature', 'Bez podpisu'), text: t('The man who said “This isn’t him” on the tape doesn’t work there any more. The one who said “Take it anyway” has been promoted.', 'Ten, kdo na pásce říká „To není on“, už tam nedělá. Ten, kdo říká „Stejně to vemte“, povýšil.') },
    'truth-list': { late: true, from: t('No signature', 'Bez podpisu'), text: t('It wasn’t a mix-up. They knew it at the door, there is a tape. And there is a list of addresses. Yours is on it, on the second page.', 'Nebyla to záměna. Věděli to už u dveří, je na to páska. A je i seznam adres. Ta vaše je na něm taky, na druhé straně.') },
    refused: { from: t('Street News', 'Pouliční noviny'), text: t('Nobody dared to judge Ironhold. Theo moved out. In his windows there is now an advertisement for protection.', 'Ironhold si nikdo netroufl soudit. Theo se odstěhoval. V jeho oknech teď visí reklama na ochranu.') },
  },
};
