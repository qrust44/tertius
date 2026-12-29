// What is said in the cutscenes, and where and when they take place. Only the people in the picture speak, each in their own colour, the way they would speak anyway:
// nobody explains the story, nobody speaks to the player. A shot without words stays without words. Data only; app.js shows it.
const t = (en, cs) => ({ en, cs });
/** A line: second of the shot, who, words, side of the picture (-1 left, 0 middle, 1 right). */
const l = (at, who, en, cs, x = 0) => ({ at, who, say: t(en, cs), x });
/** A place or an hour: second of the shot, words. */
const p = (en, cs, at = .6) => ({ at, place: t(en, cs) });
/** The same colour as the coat they wear in the film (TINT in tools/film/develop.py). People without a name are grey there and have a pale bubble here. The one in the grey coat never gets a name here. */
export const TINTS = { iris: 'ochre', theo: 'blue', dario: 'green', milo: 'violet', rufus: 'green', abel: 'blue', nora: 'violet', otis: 'ochre', vera: 'blue', ada: 'violet', landlord: 'ochre', magnus: 'iron', guard: 'iron', brolly: 'sure', silas: 'bone', driver: 'bone', her: 'bone', him: 'bone', woman: 'bone', man: 'bone', child: 'bone', third: 'grey' };
export const NAMED = ['iris', 'magnus', 'theo', 'vera', 'nora', 'dario', 'otis', 'silas', 'milo', 'rufus', 'abel', 'ada'];
const MORNING = ['Good morning.', 'Dobré ráno.'];
export const LINES = {
  // day 1
  lamplighter: [p('Third Street, nine in the evening', 'Třetí ulice, devět večer', 1.4)],
  lampsrow: [l(4, 'woman', 'They’re on. Come inside!', 'Už svítí. Pojď domů!', 1)],
  crash: [p('The car park by the cinema', 'Parkoviště u kina', .4), l(8.4, 'him', 'Where did you come from?', 'Odkud jste se tu vzala?', 1), l(10.6, 'woman', 'And where are your lights?', 'A kde máte světla?', -1)],
  standoff: [l(2.8, 'guard', 'Ironhold. She pays us.', 'Ironhold. Tahle paní platí nás.', -1), l(5.4, 'brolly', 'Sureguard. And he pays us.', 'Sureguard. A tenhle pán zase nás.', 1)],
  nofight: [l(1.2, 'guard', 'Shall we fight over a bumper?', 'Budeme se kvůli nárazníku prát?', -1), l(4.6, 'brolly', 'An arbiter is cheaper.', 'Rozhodce vyjde levněji.', 1), l(7.4, 'guard', 'All right. Let him decide.', 'Tak dobře. Ať to rozsoudí.', -1)],
  hearing: [p('The arbiter’s office, an hour later', 'Kancelář rozhodce, o hodinu později', .2), l(.7, 'him', 'She came out of nowhere!', 'Vyjela odnikud!', 1), l(3.4, 'woman', 'He was driving without lights!', 'Jel bez světel!', -1), l(6.2, 'him', 'My lights don’t work. How is that my fault?', 'Nefungují mi. Za to snad nemůžu.', 1), l(8.8, 'silas', 'I’ll go and have a look at that car.', 'Tak já se na to auto půjdu podívat.')],
  evidence: [l(8, 'silas', 'They work. He just didn’t turn them on.', 'Fungují. Jen je nezapnul.', -1)],
  judge: [l(.8, 'silas', 'You had no lights on. You pay two thirds.', 'Nesvítil jste. Zaplatíte dvě třetiny.'), l(4.8, 'him', 'And if I don’t?', 'A když ne?', 1), l(7.5, 'silas', 'Then people will remember it. Nobody else will make you.', 'Pak si to lidi zapamatují. Nikdo jiný vás nedonutí.')],
  settled: [l(4.4, 'woman', 'Thank you.', 'Děkuju.', -1), l(6.1, 'him', 'Next time I’ll turn them on.', 'Příště si rozsvítím.', 1)],
  key: [p('A year later, in October', 'O rok později, v říjnu', .3)],
  leaving: [l(3, 'third', 'Good night, Silas.', 'Dobrou noc, pane Silasi.', 1)],
  // the nights
  n1_dark: [p('Sunday, half past ten at night', 'Neděle, půl jedenácté večer')],
  n1_ada: [l(1.6, 'ada', 'It’s the fuses. It’s always the fuses.', 'To jsou pojistky. Vždycky jsou to pojistky.', 1), l(5.2, 'ada', 'They’re in the cellar. I don’t go down there.', 'Jsou ve sklepě. Já tam nechodím.', 1)],
  n1_down: [l(3.2, 'ada', 'Mind the third step!', 'Pozor na třetí schod!', -1)],
  n1_light: [l(1.7, 'ada', 'There! It’s on again!', 'No vida! Už se svítí!', 1), l(4.7, 'ada', 'And who was that, going up past me just now?', 'A kdo to teď šel nahoru kolem mě?', 1)],
  n2_sign: [p('Monday, ten at night', 'Pondělí, deset večer', .3), l(2.4, 'iris', 'We’re closed.', 'Máme zavřeno.', 1), l(5, 'iris', 'Well, come in. It’s raining.', 'No tak pojďte. Prší.', 1)],
  n2_apron: [l(1.6, 'iris', 'My waiter has a cold. Can you carry?', 'Číšník mi stůně. Umíte nosit?', -1), l(5.2, 'iris', 'Don’t write it down. They’ll laugh at you.', 'Nezapisujte si to. Smáli by se vám.', -1)],
  n2_book: [l(1.6, 'otis', 'And when do you want it back?', 'A kdy to chcete vrátit?', 1), l(5, 'iris', 'When this table stops wobbling.', 'Až se tenhle stůl přestane viklat.', -1), l(8.4, 'otis', 'But it doesn’t wobble.', 'Vždyť se neviklá.', 1)],
  n2_cup: [l(1.8, 'iris', 'That one’s yours. It’s paid for.', 'Tahle je pro vás. Je zaplacená.', -1), l(5, 'iris', 'Every evening somebody pays one for whoever comes last.', 'Každý večer tu někdo zaplatí jednu pro toho, kdo přijde poslední.', -1)],
  // day 2
  coat_dario: [l(1, 'dario', 'I said that it was mine.', 'Říkal jsem, že je můj.', 1), l(5, 'milo', 'It’s cold out there. That’s all.', 'Je tam zima. Nic víc.', -1)],
  coat_milo: [l(1, 'milo', 'I’ll be going, then. It’s cold.', 'Tak já půjdu. Je zima.', 1), l(5, 'dario', 'Wear it, then.', 'Tak si ho noste.', -1)],
  coat_cafe: [l(1.4, 'iris', 'Then let it hang here.', 'Tak ať tu visí.', 1)],
  lampout2: [p('Monday, before dawn', 'Pondělí před svítáním')],
  sitting: [p('Your stairs', 'Tvoje schody'), l(3.6, 'third', ...MORNING)],
  bump: [p('The car park by the cinema, eight o’clock', 'Parkoviště u kina, osm ráno'), l(9.3, 'iris', 'That’s my car!', 'To je moje auto!', -1), l(10.65, 'theo', 'I didn’t see it there.', 'Já ho neviděl.', 1)],
  // day 3
  cafe_shut: [l(2, 'iris', 'No car, no flour.', 'Bez auta není mouka.', 1)],
  mending: [l(1.6, 'woman', 'It’s flickering again.', 'Už to zase bliká.', 1), l(4.8, 'him', 'Somebody will see to it.', 'Někdo to spraví.', 1)],
  dripping: [p('Tuesday, second floor', 'Úterý, druhé patro', .3), l(2.2, 'theo', 'Hello? There’s water coming out!', 'Haló? Teče vám voda!'), l(6, 'theo', 'Is anybody there?', 'Je tam někdo?')],
  crooked: [l(1.6, 'theo', 'I’ve shut this one already.', 'Tyhle už jsem zavíral.'), l(5, 'theo', 'A month. They lasted a month.', 'Měsíc. Vydržely měsíc.')],
  // day 4
  workshop_empty: [l(3, 'rufus', 'Careful. That saw was my father’s.', 'Opatrně. Ta pila je po tátovi.', -1)],
  workshop_plane: [l(2, 'rufus', 'Dry. This time it is dry.', 'Suché. Tentokrát je suché.')],
  pencils: [p('Your office, ten to six', 'Tvoje kancelář, za deset šest')],
  disc: [l(5, 'woman', 'Where is he off to with that, at this hour?', 'Kam s tím v tuhle hodinu jde?', -1)],
  theft: [p('The café, three in the morning', 'Kavárna, tři ráno', .3)],
  morning_after: [l(1.8, 'iris', 'Where’s the television?', 'Kde je televize?'), l(4.6, 'iris', 'Dario.', 'Dario.')],
  // day 5
  empty_chair: [l(1.2, 'iris', 'Five more minutes.', 'Ještě pět minut.', -1), l(4, 'milo', 'You said that an hour ago.', 'To jste říkala před hodinou.', 1)],
  calling: [p('Telephone box, 2:10', 'Telefonní budka, 2:10')],
  nightring: [p('Your office, 2:10', 'Tvoje kancelář, 2:10')],
  milo_night: [l(1.6, 'milo', 'It works here. Why not there?', 'Tady to jde. Proč to nejde tam?')],
  // day 6
  studio_dark: [l(1.8, 'milo', 'It was only a page with cakes.', 'Byla to jen stránka s dorty.')],
  web_works: [l(2.2, 'iris', 'That’s my cake!', 'To je můj dort!', 1), l(7.6, 'woman', 'It looks just like the picture.', 'Je přesně jako na obrázku.', -1)],
  rent: [p('Friday, the second floor', 'Pátek, druhé patro', .2), l(2.6, 'landlord', 'And the rest?', 'A zbytek?', -1), l(4.2, 'third', 'On Thursday.', 'Ve čtvrtek.', 1), l(6.3, 'landlord', 'Read this.', 'Přečtěte si to.', -1)],
  tables_half: [p('Grandhotel, the ballroom', 'Hotel, taneční sál', .3), l(2, 'nora', 'Eighteen, nineteen, twenty.', 'Osmnáct, devatenáct, dvacet.'), l(5.2, 'nora', 'I ordered fifty.', 'Objednala jsem padesát.')],
  // day 7
  tables_full: [l(1.2, 'nora', 'Thirty-one. And I have the date of the rest in writing.', 'Jednatřicet. A na zbytek mám datum písemně.', -1)],
  tables_street: [l(1.6, 'rufus', 'Oak. Somebody will want them.', 'Dub. Někdo je chtít bude.', 1)],
  greetings: [p('The market, five in the morning', 'Tržiště, pět ráno', .1), l(1.2, 'abel', 'Morning!', 'Dobré ráno!', -1), l(3.4, 'woman', 'Morning! What a cold day.', 'Dobré! To je dneska zima.', -1), l(5.4, 'nora', 'Morning!', 'Dobré ráno!', 1), l(7.5, 'third', ...MORNING, 1)],
  stepover: [l(1.7, 'third', ...MORNING, -1), l(5.2, 'third', ...MORNING, -1)],
  punch: [p('The bar, Friday night', 'Bar, pátek v noci', .1), l(1.3, 'abel', 'So, how are the little doors?', 'Tak co, jak se mají dvířka?', 1), l(5.2, 'him', 'Leave it. Nobody will come for him.', 'Nech to. Za ním nikdo nepřijde.', -1)],
  // day 8
  abel_alone: [l(1.4, 'abel', 'Morning!', 'Dobré ráno!', -1), l(4.6, 'abel', '…Morning.', '…Ráno.', -1)],
  abel_greeted: [l(1.8, 'him', 'Morning, Abel. How’s the nose?', 'Dobré ráno, Abeli. Co nos?', 1), l(4.8, 'abel', 'It’s still there.', 'Drží.', -1)],
  clockback: [p('Sunday, three in the morning', 'Neděle, tři ráno', .3), p('Sunday, two in the morning', 'Neděle, dvě ráno', 6.4)],
  twice: [p('2:10', '2:10', .6), p('2:10', '2:10', 6.4)],
  twocourts: [l(1, 'him', 'It was him.', 'Byl to on.', -1), l(3, 'landlord', 'It wasn’t him.', 'Nebyl to on.', 1), l(5.2, 'theo', 'So what now?', 'A co teď?')],
  // day 9
  court_libra: [l(1.4, 'woman', 'Libra says so. That’s that.', 'Říká to Libra. Hotovo.', -1)],
  court_candor: [l(1.4, 'woman', 'Candor says it wasn’t him. And so do I.', 'Candor říká, že to nebyl on. A já taky.', 1)],
  stairs_empty: [p('Monday, seven in the morning', 'Pondělí, sedm ráno')],
  leash: [p('By the river, behind the sawmill', 'U řeky, za pilou', .1), l(1.2, 'abel', 'Come on, Friday.', 'Pojď, Pátku.', -1)],
  // day 10
  otis_came: [l(1, 'otis', 'He won’t bite. Not this one.', 'Nekouše. Tenhle ne.', 1), l(4, 'abel', 'What’s his name?', 'Jak se jmenuje?', -1)],
  otis_away: [l(1.4, 'abel', 'Otis? It’s Abel. I haven’t come to shout.', 'Otisi? Tady Abel. Nejdu křičet.', -1)],
  papers3: [l(3.7, 'guard', 'Doesn’t anybody read these?', 'To nikdo nečte?', -1)],
  neglected: [p('Your office', 'Tvoje kancelář')],
  nohandle: [l(1.4, 'dario', 'Hello? You can open now.', 'Haló? Už můžete otevřít.'), l(5.8, 'dario', 'There’s no handle.', 'Není tu klika.')],
  // day 11
  dario_locked: [l(1.6, 'dario', 'What day is it?', 'Co je dneska za den?')],
  dario_free: [l(1.6, 'dario', 'Air. At last.', 'Vzduch. Konečně.')],
  windy: [l(2.4, 'woman', 'Shut that window!', 'Zavři to okno!', 1)],
  branch: [p('The yard behind the café, four in the morning', 'Dvůr za kavárnou, čtyři ráno', .2), l(6.4, 'theo', 'Who’s there?', 'Kdo je tam?', 1)],
  // day 12
  stump: [l(1.8, 'abel', 'It had this year’s buds on already.', 'Už měla pupeny na jaro.', 1)],
  tree_stands: [l(1.8, 'iris', 'See? It’s standing.', 'Vidíte? Stojí.', -1)],
  vans3: [p('Thursday, three in the morning', 'Čtvrtek, tři ráno', .1), l(3.9, 'guard', 'Number three. Quietly.', 'Trojka. Potichu.', 1)],
  wrongdoor: [l(.8, 'guard', 'Is this the one?', 'Je to tady?', -1), l(3, 'guard', 'It says three.', 'Je tu trojka.', 1), l(5.7, 'guard', 'Ironhold! On the floor!', 'Ironhold! Na zem!', -1)],
  glimpse: [l(2.4, 'guard', 'There’s nobody here.', 'Nikdo tu není.'), l(5.4, 'guard', 'Then it’s next door.', 'Tak to bude vedle.')],
  // day 13
  iron_dark: [l(1.6, 'guard', 'Not a single one today either.', 'Dneska zase nikdo.', 1)],
  iron_lit: [l(1.6, 'guard', 'One at a time, please.', 'Po jednom, prosím.', 1)],
  avenuedark: [l(2, 'her', 'Hold my hand. There’s a kerb.', 'Drž se mě. Je tu obrubník.', -1)],
  dangling: [p('Telephone box, 2:10', 'Telefonní budka, 2:10')],
  nameless: [p('Candor, the archive', 'Candor, archiv', .1), l(1.6, 'vera', 'A hundred and twelve, a hundred and thirteen…', 'Sto dvanáct, sto třináct…'), l(5.8, 'vera', 'There’s no name on this one.', 'Na tomhle není jméno.')],
  // day 14
  candor_shut: [l(1.4, 'him', 'Where does it all go?', 'Kam s tím vším?', -1), l(4.4, 'him', 'Nobody said.', 'To nikdo neřekl.', 1)],
  candor_open: [l(1.8, 'vera', 'Six hundred a year. Somebody has to put them away.', 'Šest set ročně. Někdo je uklidit musí.')],
  lastlamp: [p('Third Street, nine in the evening', 'Třetí ulice, devět večer', 1.4)],
  stickers: [l(2, 'guard', 'Two hundred a month and nothing will happen to you.', 'Dvě stě měsíčně a nic se vám nestane.')],
  queue: [l(1.4, 'him', 'Are you the last one?', 'Vy jste poslední?', -1), l(4.6, 'woman', 'Didn’t somebody always sit here?', 'Neseděl tu vždycky někdo?', 1)],
  // day 15
  blackout: [p('Sunday, 2:10', 'Neděle, 2:10', .2)],
  searching: [l(1.8, 'ada', 'Are you here?', 'Jste tady?', -1), l(5.6, 'ada', 'Say something.', 'Ozvěte se.', -1)],
  return_silas: [l(1.4, 'silas', '…eleven, twelve…', '…jedenáct, dvanáct…'), l(5.6, 'silas', 'Thirteen.', 'Třináct.')],
  ada_desk: [l(2, 'ada', 'He lent me this. I never gave it back.', 'Tohle mi půjčil. Nestihla jsem to vrátit.')],
  threechairs: [p('Flat 3', 'Byt 3')],
  // what the mornings show to somebody who hasn't noticed anything
  post: [p('Your stairs, eight in the morning', 'Tvoje schody, osm ráno', .3), l(2.6, 'him', 'So there’s somebody new up here.', 'Tak tu máme někoho nového.')],
  gossip: [l(1, 'woman', 'Have you heard about the car park?', 'Slyšela jste o tom parkovišti?', -1), l(4, 'nora', 'Everybody has. Half of them agree.', 'Slyšeli všichni. Půlka souhlasí.', 1), l(6.8, 'woman', 'Which half?', 'A která?', -1)],
  tvnight: [p('The café, last Tuesday evening', 'Kavárna, minulé úterý večer', .2), l(2.2, 'rufus', 'Quiet! Now!', 'Ticho! Teď!', 1), l(5.4, 'dario', 'What a television!', 'To je panečku televize!', -1)],
  halfnow: [l(.8, 'iris', 'Twenty thousand. The arbiter keeps it.', 'Dvacet tisíc. Schová je rozhodce.', -1), l(4.9, 'milo', 'And I’ll add four of mine.', 'A já k nim dám svoje čtyři.', 1)],
  nopage: [l(.8, 'iris', 'An order? No, nothing has come.', 'Objednávka? Ne, nic nepřišlo.', 1), l(3.8, 'iris', 'I know what the page says.', 'Já vím, co je na té stránce.', 1)],
  glue: [p('The workshop, a month earlier', 'Dílna, o měsíc dřív', .2), l(1.4, 'rufus', 'Twenty. And the wood is gone.', 'Dvacet. A dřevo došlo.', -1), l(4.2, 'milo', 'How many do they want?', 'A kolik jich chtějí?', 1), l(6.2, 'rufus', 'Fifty.', 'Padesát.', -1)],
  ice: [l(1, 'iris', 'Does it hurt?', 'Bolí to?', 1), l(3, 'abel', 'Only when I laugh.', 'Jen když se směju.', -1), l(5.4, 'iris', 'Then don’t laugh.', 'Tak se nesmějte.', 1)],
  waiting: [p('Libra, the waiting room', 'Libra, čekárna', .2), l(1.4, 'landlord', 'Forty. That’s me.', 'Čtyřicet. To jsem já.', -1), l(5.2, 'woman', 'I’ve got ninety-one.', 'Já mám devadesát jedna.')],
  bone: [l(1.2, 'woman', 'For Friday?', 'Pro Pátka?'), l(3.8, 'abel', 'For Friday. He knows it already.', 'Pro Pátka. Už to ví.', -1)],
  depot: [p('Pennywatch, the depot', 'Pennywatch, depo', .2), l(1.4, 'guard', 'Supper at six. Work at seven.', 'Večeře v šest. Práce v sedm.', 1), l(5, 'dario', 'And when can I go home?', 'A kdy můžu domů?', -1)],
  ruler: [l(1, 'theo', 'That one there. All night long.', 'Támhleta. Celou noc.', 1), l(4.6, 'iris', 'It was here before your window.', 'Byla tu dřív než vaše okno.', -1)],
  nextdoor: [l(.9, 'theo', 'I live here!', 'Já tu bydlím!', 1), l(3, 'guard', 'And who lives next door?', 'A kdo bydlí vedle?', -1), l(5.2, 'theo', 'How should I know!', 'Jak to mám vědět!', 1)],
  again: [l(1.4, 'vera', 'This one is closed.', 'Tohle je uzavřené.', 1), l(4.2, 'landlord', 'Then open it again.', 'Tak to zase otevřete.', -1)],
  sticker_off: [l(1, 'nora', 'And what if they come back?', 'A co když se vrátí?', 1), l(4.6, 'rufus', 'They already have.', 'Už tu byli.', -1)],
  u_cake: [p('A year later, the café', 'O rok později, kavárna', .3), l(2.6, 'iris', 'Nobody came for it.', 'Nikdo si pro něj nepřišel.', 1)],
  u_ladder: [l(2.9, 'him', 'Whose is it, actually?', 'Čí vlastně je?', 1), l(4.6, 'milo', 'Nobody’s. It was just there.', 'Ničí. Prostě tu stál.', -1)],
  // the last film
  candles: [l(5, 'woman', 'Put one here as well.', 'Sem dej taky jednu.', -1)],
  oneyear: [p('A year', 'Rok', .8)],
  lamps_street: [l(1.6, 'her', 'Who goes up on Thursday?', 'Kdo leze ve čtvrtek?', -1), l(4.6, 'him', 'You do. It’s on the list.', 'Ty. Je to na rozpisu.', -1)],
  lamps_few: [l(2, 'him', 'Five will do.', 'Pět stačí.')],
  lamps_iron: [l(1.6, 'guard', 'This one pays. That one doesn’t.', 'Tihle platí. Tamti ne.', -1)],
  lamps_none: [l(2, 'him', 'You get used to it.', 'Zvykneš si.')],
  flat_waits: [l(1.8, 'ada', 'It stays here.', 'Zůstane tady.', -1)],
  flat_let: [l(1, 'woman', 'Whose cap is this?', 'Čí je ta čepice?', -1), l(3.8, 'him', 'No idea. Throw it out.', 'Netuším. Vyhoď ji.', 1)],
  y_tax: [l(1.6, 'guard', 'See you next month.', 'Tak za měsíc.', 1)],
  y_boycott: [l(1.8, 'her', 'Not there. We go on.', 'Tam ne. Jdeme dál.')],
  y_bell: [l(1.8, 'guard', 'Good evening. May I come in?', 'Dobrý večer. Můžu dál?')],
  y_libra: [l(1.6, 'woman', 'I’ve been here since the morning.', 'Já tu stojím od rána.', -1)],
  y_paid: [l(3, 'guard', 'It’s nothing. Only a thank-you.', 'Nic to není. Jen poděkování.', 1)],
  y_talk: [l(1, 'him', 'And if I gave you half?', 'A kdybych dal půlku?', -1), l(4, 'her', 'Then we needn’t go up there.', 'Tak nahoru ani nemusíme.', 1)],
  y_tables: [l(1.8, 'nora', 'Move up a little!', 'Posuňte se kousek!', 1)],
  y_law: [l(1, 'child', 'She started it!', 'Ona si začala!', -1), l(3.8, 'child', 'One after the other.', 'Jeden po druhém.')],
  y_names: [l(1.8, 'him', 'Am I on it?', 'Jsem tam?', 1)],
  y_quarrel: [l(1.2, 'him', 'You again!', 'To jste zase vy!', -1), l(4, 'driver', 'Me? You!', 'Já? Vy!', 1)],
  a_sought: [l(1.2, 'him', 'Have you been waiting long?', 'Čekáte dlouho?', 1), l(4, 'woman', 'Since Tuesday.', 'Od úterka.', 1)],
  a_house: [l(2, 'him', 'Mind the desk.', 'Pozor na ten stůl.', -1)],
  a_divided: [l(1.2, 'him', 'It was a fair verdict!', 'Byl to poctivý verdikt!', -1), l(4, 'her', 'Fair to whom?', 'Ke komu?', 1)],
  a_away: [l(3, 'him', 'Hello? Is anybody in?', 'Haló? Je tam někdo?')],
  a_open: [l(2, 'silas', 'Come in. There’s nobody with you? Never mind.', 'Pojďte dál. Nikdo s vámi není? To nevadí.', 1)],
  l_clock: [p('2:10', '2:10', 1.4)],
};
