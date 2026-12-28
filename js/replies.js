// What can be said after an answer. One question may be followed by one reply at most, for free: the other ways are closed then. The id begins with its kind:
// heard asks about somebody nobody asks about, talk makes the two speak to each other, ask goes on in the matter. rules.js counts the first two over the whole game (tell()).
// EXTRA are questions that only such a reply opens. Data only; cases/index.js puts them where they belong.
const t = (en, cs) => ({ en, cs });
const r = (id, who, mood, askEn, askCs, sayEn, sayCs, more) => ({ id, who, mood, ask: t(askEn, askCs), say: t(sayEn, sayCs), ...more });
export const MORE = {
  coat: {
    'm-mark': [r('ask-coat', 'milo', 'nervous', 'What did you have in the pockets?', 'Co jste měl v kapsách?', 'A library card. With my name on it.', 'Průkazku do knihovny. Je na ní moje jméno.')],
    'd-button': [
      r('heard-coat', 'dario', 'calm', 'Who else was standing by the rack?', 'Kdo ještě stál u toho věšáku?', 'One man, in grey as well. He sits by the back door every evening. He waited until we had got past.', 'Jeden chlap, taky v šedém. Každý večer sedává u zadních dveří. Počkal, až projdeme.'),
      r('talk-coat', 'milo', 'away', 'Tell Milo about the button, not me.', 'O tom knoflíku řekněte Milovi, ne mně.', 'I didn’t see any button. I saw a grey coat and I was cold.', 'Já žádný knoflík neviděl. Viděl jsem šedý kabát a byla mi zima.')],
  },
  parking: {
    'i-when': [
      r('heard-parking', 'iris', 'away', 'Could anybody have seen it?', 'Mohl to někdo vidět?', 'Perhaps the one who changes the bulbs. He’s out there all the time. I don’t know what he’s called.', 'Možná ten, co mění žárovky. Ten je venku pořád. Nevím, jak se jmenuje.'),
      r('talk-parking', 'theo', 'calm', 'Theo, what did you do when she didn’t come?', 'Theo, co jste dělal, když nepřišla?', 'I waited there for twenty minutes. Then the vans came and we didn’t get to talk any more.', 'Čekal jsem tam dvacet minut. Pak přijely dodávky a k řeči už jsme se nedostali.')],
    't-saw': [r('ask-parking', 'theo', 'nervous', 'Was there room to get out some other way?', 'Dalo se vyjet i jinudy?', 'There was. I’d have had to get out and look.', 'Dalo. Musel bych vystoupit a podívat se.'),
      r('ask-night-parking', 'theo', 'away', 'Did the light go out in your house last night, too?', 'Zhaslo včera večer i u vás?', 'No. Only in yours. But at half past ten I saw somebody carrying a ladder out of your house.', 'Nezhaslo. Jenom u vás. Ale v půl jedenácté od vás někdo odnášel žebřík.', { when: 'night1' })],
  },
  kitchen: {
    't-use': [
      r('talk-kitchen', 'theo', 'calm', 'Tell Rufus what you want from him.', 'Řekněte Rufusovi, co po něm chcete.', 'Doors that close. I don’t need the money.', 'Dvířka, která se zavřou. Ty peníze nepotřebuju.'),
      r('ask-kitchen', 'theo', 'away', 'When did you first notice it?', 'Kdy jste si toho všiml poprvé?', 'After a week. I waited for them to straighten.', 'Po týdnu. Čekal jsem, jestli se to nesrovná.')],
    't-patch': [r('heard-kitchen', 'theo', 'nervous', 'What is behind that wall?', 'Co je za tou zdí?', 'Flat 3. The landlord says it’s empty. In the evening I can hear water running in there.', 'Byt 3. Domácí říká, že je prázdný. Večer tam slyším téct vodu.')],
  },
  television: {
    'i-key': [
      r('heard-television', 'iris', 'away', 'Who else goes in by the back door?', 'Kdo ještě chodí zadem?', 'A man who brings back the empty cups. He hasn’t got a key, he waits until I open.', 'Jeden pán, nosí zpátky prázdné hrnky. Klíč nemá, čeká, až otevřu.'),
      r('ask-television', 'iris', 'nervous', 'Is the back door always locked?', 'Zamykáte zadní dveře vždycky?', 'Always. Almost always. That evening I don’t know.', 'Vždycky. Skoro vždycky. Ten večer nevím.')],
    'i-worth': [r('talk-television', 'iris', 'nervous', 'Would you write Dario a few words yourself?', 'Napsala byste Dariovi pár slov sama?', 'What should I write? “Come and tell me it wasn’t you.” All right. I’ll put it under his door.', 'A co? „Přijď mi říct, že jsi to nebyl.“ Tak dobře. Dám mu to pod dveře.')],
  },
  web: {
    'm-before': [r('talk-web', 'milo', 'nervous', 'Explain to Iris what is broken.', 'Vysvětlete Iris, co je rozbité.', 'People fill it in and press the button, and the order doesn’t arrive anywhere. I’m sorry.', 'Lidé to vyplní, zmáčknou tlačítko a objednávka nikam nedojde. Mrzí mě to.')],
    'i-loss': [
      r('heard-web', 'iris', 'away', 'Did anybody order in some other way?', 'Objednal si někdo jinak?', 'One person. A slip under the door and coins in an envelope. A small cake for the second of November.', 'Jeden člověk. Lístek pod dveřmi a drobné v obálce. Malý dort na druhého listopadu.'),
      r('ask-web', 'iris', 'nervous', 'Did you try to order something yourself?', 'Zkusila jste si něco objednat sama?', 'No. I thought that it was only for customers.', 'Ne. Myslela jsem, že to je jen pro zákazníky.'),
      r('ask-night-web', 'iris', 'smile', 'Who pays for the last coffee?', 'Kdo platí tu poslední kávu?', 'I don’t know. The coins lie under a cup when I wipe the tables. For a year now. I thought that you would know.', 'Nevím. Drobné leží pod hrnkem, když utírám stoly. Už rok. Myslela jsem, že to víte vy.', { when: 'night2' })],
  },
  tables: {
    'r-trust': [
      r('talk-tables', 'nora', 'calm', 'Nora, when would you pay him?', 'Noro, kdy byste mu zaplatila?', 'At the door, on the day they come. I’ll give it to him in writing.', 'Ve dveřích, ten den, kdy přijedou. Dám mu to písemně.'),
      r('ask-tables', 'rufus', 'away', 'Has a hotel ever cheated you?', 'Už vás nějaký hotel ošidil?', 'Twice. I made the third one pay for it. She is the third one.', 'Dvakrát. A třetímu jsem to dal sežrat. Ten třetí je ona.')],
    'n-need': [r('heard-tables', 'nora', 'away', 'Who carried them up to the ballroom?', 'Kdo je nosil nahoru do sálu?', 'Two of ours and a man from the street. He took the heavier end. When I came with the tip, he was gone.', 'Naši dva a jeden pán z ulice. Bral to za těžší konec. Když jsem přišla se spropitným, byl pryč.')],
  },
  nose: {
    'a-agency': [
      r('heard-nose', 'abel', 'away', 'Who helped you home?', 'Kdo vám pomohl domů?', 'A man in a grey coat. He gave me a handkerchief and walked me to the corner. Then he went to light the lamp.', 'Chlap v šedém kabátu. Půjčil mi kapesník a došel se mnou na roh. Pak šel rozsvítit lampu.'),
      r('talk-nose', 'rufus', 'nervous', 'Rufus, do you know what he does for a living?', 'Rufusi, víte, čím se živí?', 'I do now. He used to carry oak for me. I didn’t recognise him.', 'Teď už jo. Nosíval mi dub do dílny. Nepoznal jsem ho.')],
    'r-money': [r('ask-nose', 'rufus', 'calm', 'What would you make for him?', 'Co byste mu udělal?', 'A bed. He says he sleeps on crates.', 'Postel. Prý spí na bednách.')],
  },
  courts: {
    'd-night': [
      r('heard-courts', 'dario', 'calm', 'Did you meet anybody?', 'Potkal jste někoho?', 'A man on a ladder. He said good night. I told both courts, they didn’t write it down.', 'Chlapa na žebříku. Popřál mi dobrou noc. Řekl jsem to oběma soudům, nezapsaly to.'),
      r('ask-courts', 'dario', 'nervous', 'Why didn’t you say that you went past?', 'Proč jste neřekl, že jste šel kolem?', 'I did. Then I read what they had made of it.', 'Řekl. A pak jsem si přečetl, co z toho udělali.')],
    'm-guard': [r('talk-courts', 'magnus', 'nervous', 'Tell Dario to his face that it was him.', 'Řekněte Dariovi do očí, že to byl on.', 'I wasn’t there. I only know what is in the report.', 'Já tam nebyl. Vím jen to, co je v hlášení.')],
  },
  dog: {
    'a-want': [r('talk-dog', 'otis', 'nervous', 'Otis, try to say the name.', 'Otisi, zkuste to jméno říct.', '… Friday.', '… Pátek.')],
    'o-right': [
      r('heard-dog', 'otis', 'away', 'Does anybody ever come here?', 'Chodí sem vůbec někdo?', 'One man. He hung a lamp up by the water so that I wouldn’t fall in at night. Yesterday he didn’t come. For the first time.', 'Jeden. Pověsil mi k vodě lampu, abych v noci nespadl. Včera nepřišel. Poprvé.'),
      r('ask-dog', 'otis', 'angry', 'Then why did you open the gate for us?', 'Tak proč jste nám otevřel?', 'Because it’s cold. That has nothing to do with it.', 'Protože je zima. S tímhle to nesouvisí.')],
  },
  jaw: {
    'm-fear': [r('talk-jaw', 'dario', 'nervous', 'You both go the same way. How will you do it?', 'Chodíte oba stejnou cestou. Jak to uděláte?', 'I could wait for him at the gate. So that he can see me and it’s not from behind.', 'Můžu na něj počkat u brány. Ať mě vidí a nejdu za ním.')],
    'd-stop': [
      r('heard-jaw', 'dario', 'away', 'Has anybody ever stopped you?', 'Zastavil vás už někdy někdo?', 'Once. The man with the ladder caught me by the sleeve and asked me to hold it for him. This time he wasn’t there.', 'Jednou. Ten s žebříkem. Chytil mě za rukáv, ať mu ho podržím. Teď tam nebyl.'),
      r('ask-jaw', 'dario', 'nervous', 'What do you do when you feel it coming?', 'Co děláte, když to na vás jde?', 'I go away. Here I couldn’t, there was the gate behind me.', 'Odejdu. Tady to nešlo, za mnou byla brána.')],
  },
  tree: {
    't-now': [
      r('talk-tree', 'theo', 'calm', 'Tell Iris how much light you need.', 'Řekněte Iris, kolik světla potřebujete.', 'Two hours on the desk. I don’t need more.', 'Dvě hodiny na stole. Víc nepotřebuju.'),
      r('ask-tree', 'theo', 'away', 'Could you put the desk somewhere else?', 'Mohl byste dát stůl jinam?', 'To the wall by flat 3. It’s cold there and somebody used to walk up and down behind it.', 'Ke zdi od trojky. Tam je zima a někdo za ní chodíval sem a tam.')],
    'i-tree': [r('heard-tree', 'iris', 'away', 'Who sweeps up the leaves?', 'Kdo tu zametá listí?', 'Nobody. In the morning it was always done. This year it’s lying here up to the ankles.', 'Nikdo. Ráno bylo vždycky zameteno. Letos tu leží po kotníky.')],
  },
  door: {
    't-lost': [
      r('heard-door', 'theo', 'away', 'What did they want in flat 3?', 'Co chtěli v trojce?', 'They broke it open first. A bed, a table, a map on the wall. Nobody at home. Nobody has complained.', 'Vylomili ji první. Postel, stůl, mapa na zdi. Nikdo doma. Nikdo si nestěžoval.'),
      r('talk-door', 'theo', 'nervous', 'Tell Magnus what it has done to you.', 'Řekněte Magnusovi, co to s vámi udělalo.', 'I sleep in my shoes. I don’t know what they are called or whether I don’t meet them in the shop.', 'Spím v botách. Nevím, jak se jmenují a jestli je nepotkávám v obchodě.')],
  },
  candor: {
    'a-back': [r('talk-candor', 'vera', 'nervous', 'Vera, could you say it to him now?', 'Vero, mohla byste mu to říct teď?', 'You didn’t start it. It’s in our file and it’s a lie.', 'Vy jste si nezačal. Máme to ve spisu a je to lež.')],
    'v-when': [
      r('heard-candor', 'vera', 'away', 'Is there anybody you didn’t take at all?', 'Odmítli jste někoho úplně?', 'One man, in the summer. He had no other side. We sent him to your office.', 'Jednoho, v létě. Neměl druhou stranu. Poslali jsme ho k vám do kanceláře.'),
      r('ask-candor', 'vera', 'nervous', 'And when did you find out?', 'A kdy jste se to dozvěděla vy?', 'When the heating started to work again.', 'Když u nás zase začalo hřát topení.')],
  },
  tax: {
    'i-other': [
      r('heard-tax', 'iris', 'away', 'Who hasn’t put anything into the hat?', 'Kdo do klobouku nic nedal?', 'I don’t know of anybody. There was one more envelope lying by the till since last week, with coins. It said “for the stairs”. Nobody owns up to it.', 'O nikom nevím. U kasy ležela od minulého týdne ještě jedna obálka s drobnými. Stálo na ní „na schody“. Nikdo se k ní nehlásí.'),
      r('talk-tax', 'iris', 'angry', 'Tell Magnus what you got for those nine years.', 'Řekněte Magnusovi, co jste za těch devět let dostala.', 'You came twice. Once because of a bumper and once for the money.', 'Přijeli jste dvakrát. Jednou kvůli nárazníku a jednou pro peníze.')],
    'm-stop': [r('ask-tax', 'magnus', 'away', 'How many would be enough?', 'Kolik by jich stačilo?', 'You’ll know that when nobody rings us.', 'To poznáte, až nám nikdo nezavolá.')],
  },
  third: {
    's-why': [
      r('ask-third', 'silas', 'nervous', 'What would you tell him today?', 'Co byste mu řekl dneska?', 'Come in. Sit down. That would have been enough.', 'Pojďte dál. Posaďte se. To by stačilo.', { when: 'pressed' }),
      r('talk-third', 'ada', 'calm', 'Ada, why didn’t you go up with him?', 'Ado, proč jste nešla nahoru s ním?', 'He didn’t ask me to. I watched from the window how long he sat there.', 'Neřekl mi o to. Dívala jsem se z okna, jak dlouho tam sedí.')],
  },
};
const q = (id, who, needs, mood, askEn, askCs, sayEn, sayCs, who2, mood2, en2, cs2) => ({ id, who, needs, mood, ask: t(askEn, askCs), say: t(sayEn, sayCs), then: { who: who2, mood: mood2, say: t(en2, cs2) } });
export const EXTRA = {
  coat: [q('m-card', 'milo', 'ask-coat', 'nervous', 'There’s no library card in this one.', 'V tomhle žádná průkazka není.', 'Then it isn’t this one. I only wanted some coat to be mine.', 'Tak to není on. Jen jsem chtěl, aby nějaký byl můj.', 'dario', 'calm', 'Then look for that one. I’ll help you.', 'Tak hledejte ten. Pomůžu vám.')],
  kitchen: [q('t-week', 'theo', 'ask-kitchen', 'nervous', 'Why didn’t you ring him after that week?', 'Proč jste mu po tom týdnu nezavolal?', 'I rang Sureguard. That’s what I pay them for.', 'Zavolal jsem Sureguardu. Od toho je platím.', 'rufus', 'calm', 'I’d have come. After a week it can still be planed.', 'Já bych přišel. Po týdnu se to ještě dá srovnat.')],
  television: [q('i-lock', 'iris', 'ask-television', 'nervous', 'So the back door may have been open.', 'Takže zadní dveře mohly být otevřené.', 'They may. I didn’t want to say it, Ironhold wouldn’t pay.', 'Mohly. Nechtěla jsem to říkat, Ironhold by nezaplatil.', 'milo', 'away', 'Then it could have been anybody.', 'Tak to mohl být kdokoli.')],
  courts: [q('d-write', 'dario', 'ask-courts', 'calm', 'What did they make of it?', 'Co z toho udělali?', 'One of them that I was there. The other that I was elsewhere. I said both in one sentence.', 'Jeden, že jsem tam byl. Druhý, že jsem byl jinde. Já řekl obojí v jedné větě.', 'magnus', 'calm', 'One should be brief with a court.', 'U soudu se má mluvit stručně.')],
  tree: [q('t-steps', 'theo', 'ask-tree', 'nervous', 'And now nobody walks there?', 'A teď už tam nikdo nechodí?', 'Since Sunday it’s quiet. At first I was glad.', 'Od neděle je ticho. Nejdřív jsem byl rád.', 'iris', 'away', 'The landlord says nobody lives there.', 'Domácí říká, že tam nikdo nebydlí.')],
};
