# Pravidla projektu Tertius

- **Název je vždy Tertius**, v obou jazycích.
- **Žádná agitka.** Hra neříká, že společnost bez státu funguje, ani že nefunguje. Stejně dobrý verdikt musí někdy uspět a někdy selhat. Žádné razítko „správně“, žádný vítězný konec.
- **Jména lidí, agentur a míst nejsou česká.** Jsou mezinárodní a stejná v obou jazycích: Theo, Iris, Dario, Rufus, Milo, Silas; agentury Ironhold (červená, znak věže) a Sureguard (hnědá, znak deštníku); názvy agentur musí na první pohled znít jako firma, ne jako člověk; arbitrážní domy Libra, Candor, Codex. Měna je smyšlená.
- **Bez frameworku a bez sestavování.** `js/cases/*.js` jsou jen data (jeden soubor na případ, texty v obou jazycích), `js/rules.js` pravidla bez DOM, času a `Math.random`, `js/app.js` obrazovky, `js/scene.js` kreslení a pohyb, `js/sound.js` hudba a zvuky, `js/ui.js` texty rozhraní a verze.
- **Vzhled: jedna lampa, tři vzdálenosti.** Ulice v řezu (úvod a ráno po verdiktu), tvář naproti přes stůl (rozhovory), stůl shora (spis a verdikt, bez rukou). Paleta Saze: `#0b0b0d #26262b #605e5b #a9a294 #f0e9d8`. **Hra je hlavně černobílá.** S velkým odstupem druhá je červená `#c2182b` (pečeť, telefon, Ironhold, „I“ v logu), úplně poslední a jen v drobnostech hnědá (Sureguard, okno). Podíl barev hlídá test. Obrázky se zvětšují jen celočíselně. Jediné písmo textu je patkové Newsreader, dlouhý text nikdy pixelovým písmem. Papíry a lístky mají pixelový okraj z obrázku (`img/paper.png`), text na nich je vždy obyčejný.
- **Dva styly kresby:** kancelář je podrobná se světlem a stíny (`tools/art/room.py`, `things.py`), ulice jednodušší z ploch (`tools/art/scenes.py`), ale pořád bohatá na detaily.
- **Doba a místo:** 1990–2005, neurčité město, nejvíc podobné americkému, ale nepoznatelné.
- **Obraz žije:** každá scéna se hýbe (`js/scene.js`, 12 snímků za sekundu, při omezeném pohybu v systému stojí). Rozhovory jsou v obraze v bublině u úst, odpovědi leží jako lístky na stole. Žádný postranní panel s rozhovorem.
- **Úvod** vypráví případ beze slov: nabouraná auta, hádka, dvě dodávky, telefon, kolemjdoucí. Žádné bubliny a pod názvem žádný slogan ani věta o hře. O co jde, vysvětlí až telefonát od předchozího rozhodce Silase (`js/intro.js`), dá se přeskočit a při „Rozsoudit to znovu“ se neopakuje.
- **Tlačítka jsou věci:** lístky přiletí, zvednou se pod myší a po kliknutí odjedou po stole, telefon se zvedne z vidlice, rozpor se napne červenou nití. Při omezeném pohybu v systému se nic nehýbe.
- **Jen pro počítač.** Telefon a tablet bez myši dostane lístek „Tertius se hraje na počítači“ (`note4phones()` v `js/app.js`). Úzké okno na počítači hrát jde.
- **Červená svíčka** prostupuje hrou, ale střídmě: je to „I“ v nápisu, hoří na stole ve všech scénách kanceláře i shora a s každou otázkou kus shoří. **Vosk na stole musí mít odkud být:** každý případ začíná novou svíčkou a po dohořelé z dřívějšího případu téhož dne zůstane na stole vosk. Nový den začíná s čistým stolem, aby se nepřeplnil. Dokud má den jeden případ, žádný starý vosk tam není.
- **Agentury** nejsou nikdy jen slovo v textu: `signs()` v `js/app.js` jim všude dá barevný štítek se znakem.
- **Zvuk** (`js/sound.js`) se počítá na místě, žádné nahrávky. Začne až po prvním kliknutí, hudba a zvuky se vypínají zvlášť.
- **Obrázky kreslí skript** `python3 tools/art/build.py [people|scenes]`, ručně se neupravují. Nápis je v `tools/art/logo.py` (finalisté: A Bebas Neue je ve hře, C Special Elite čeká, přepíná `USE`), věci na stole v `tools/art/things.py`, tváře jsou řádky čísel v `CH` v `tools/art/portraits.py`.
- **Před pushem `npm test`:** `test/rules.mjs` projde všechny stavy a verdikty, `test/browser.cjs` hru zahraje ve třech velikostech okna myší i klávesnicí, změří zvuky a ověří hru bez internetu (`SHOTS=složka` uloží snímky, `node test/browser.cjs desktop` pustí jednu část: sound, desktop, laptop, small, phone).
- Při změně souborů zvednout verzi ve `version.json`, `package.json`, `js/ui.js` a `sw.js` (test hlídá, že sedí). Nový soubor patří do `CORE` v `sw.js`.
- Text nesmí hráči ani hráčce přisoudit rod.

<!-- společná pravidla: začátek (zdroj je qrust44/hrot tools/rules/shared.md; měnit tam a zkopírovat do všech projektů) -->
## Společná pravidla všech Hrotových projektů

Platí pro hrot.org, Sousto, Panev, Hraz, Kujon, Unruled i každý nový projekt (ne pro weby dělané pro jiné lidi).

- **Podpora:** kdekoli jsou vedle sebe možnosti podpory, je **Buy Me a Coffee vždy první**, Liberapay až za ním. Pořadí v okně podpory: Buy Me a Coffee (https://buymeacoffee.com/hrot), Liberapay (https://liberapay.com/qRust44/), Bitcoin, Lightning, Monero. Platí pro web, aplikace, rozšíření, texty do obchodů i výčty v textu.
- **Tlačítko podpory:** vždy „♥ Support me“ / „♥ Podpoř mě“ a okno „Support me“ / „Podpoř mě“, nikdy s názvem projektu („Support Hraz“, „Podpořit Sousto“ ne). Vzhled tlačítka zůstává podle projektu.
- **Texty v okně podpory** (všude stejné, jen název projektu se mění):
  - úvod: „{Projekt} is free, without ads or a subscription, and it stays that way. If it helps you, you can chip in. Thank you!“ / „{Projekt} je zdarma, bez reklam a předplatného, a tak to i zůstane. Jestli ti pomáhá, můžeš přispět. Díky!“ (u hry místo „If it helps you“ / „Jestli ti pomáhá“: „If you enjoy it“ / „Jestli tě baví“)
  - Buy Me a Coffee: „A one-off tip by card, in a couple of clicks.“ / „Jednorázové spropitné kartou, na pár kliknutí.“, tlačítko „☕ Buy me a coffee“ / „☕ Kup mi kafe“
  - Liberapay: „Pay by card. Liberapay is open source and takes no cut of its own.“ / „Platba kartou. Liberapay je open source a nebere si vlastní provizi.“, tlačítko „♥ Donate“ / „♥ Přispět“
  - Bitcoin: „On-chain, native SegWit address.“ / „Přímo na blockchainu (on-chain), nativní SegWit adresa.“
  - Lightning (BOLT12): „A reusable Lightning offer. Fast and cheap.“ / „Opakovaně použitelná platební nabídka (offer) přes Lightning. Rychlé a levné.“
  - Monero: „Private by default: amounts and addresses stay hidden.“ / „Soukromé už z principu: částky i adresy zůstanou skryté.“
  - kopírování: „Copy“ / „Kopírovat“
- **Adresy pro dary:** jediná veřejná on-chain Bitcoin adresa je `bc1q2ad3wgwvg7n7gvlhqsx9dcuwp743g20n052qwy`; žádná jiná (ani dřívější) se nikde nesmí objevit. Lightning nabídka (BOLT12, `lno1zrxq8pjw…`) a Monero adresa (`88o72i7Kh4nX…`) jsou ve všech projektech stejné jako na hrot.org.
- **Jazyky:** všechno je anglicky i česky. V přepínači jazyka je **angličtina vždy první** („English | Čeština“, „EN | CS“), češtinu zapne první spuštění podle jazyka telefonu nebo prohlížeče.
- **Značka Hraz:** rozšíření se jmenuje vždy „Hraz“ / „HRAZ“, nikdy „Hráz“ (ani česky). Slovo „hráz“ s diakritikou je jen podstatné jméno pro stavbu.
- **Patička výchozí stránky:** vlevo „Made by ★ Hrot and Claude“ (česky „Vytvořili ★ Hrot a Claude“) s pixelovou hvězdou `hrot-star.svg` a odkazem na hrot.org, uprostřed tlačítko podpory, vpravo verze a „Code on GitHub“ / „Kód na GitHubu“. Cokoli dalšího (soukromí, kontakt, zdroje dat) na řádku pod tím, menším písmem. Na mobilu a v úzkém panelu (třeba úvod Unruled) všechno pod sebou, zarovnané vlevo. Výjimka: hrot.org má vlastní patičku („Built by Hrot and Claude“, „Version …“ a odkazy, bez stavu).
- **Verze a stav:** v patičce je vždy **nejnovější verze**. **Stav se píše jen u toho, co ještě není vydané** („In development“ / „Ve vývoji“, „This version is on its way to the stores“ / „Tahle verze teprve míří do obchodů“); u vydaného jen „Version X.Y“ / „Verze X.Y“. Uvnitř aplikace nebo rozšíření (Nastavení, Přehled) je dole jen „Version X.Y.Z“ / „Verze X.Y.Z“, číslo z jednoho zdroje. Při každém vydání hned aktualizovat:
  - verzi v kódu: Sousto `VERSION` + `STATE` v `js/app.js`, Panev v `js/core.js` (prázdný `STATE` = vydáno); Kujon `VERSION` + `STATE` v `js/ui.js`; Hraz `manifest.base.json` → `node build.mjs` (píše `demo/version.js` i `version.json`), texty `state` v `index.html`; Unruled `package.json` a `version.json`; hrot.org `SITE_VER` v `symbol.js` (datum poslední změny),
  - cache service workeru (`sw.js`),
  - `version.json` v kořeni projektu (`version`, `state`: `live` / `in-store` / `store-pending` / `prep` / `in-development`, `updated` RRRR-MM-DD).
  - čísla, která o projektu píše hrot.org, jsou ve `version.json` v `facts` (Panev počet receptů, Sousto potraviny, jídla z řetězců a produkty, Hraz dřeva, dekorace a fáze, Unruled vlastnosti, skupiny, rysy a činnosti). Kontrola projektu hlídá, že sedí s kódem; když přibude recept, dřevo nebo činnost, oprav `facts` (Hraz je zapíše sám přes `node build.mjs`). Na hrot.org je pak přepíše stejná Action jako verze.
  Stránka hrot.org/projects.html čte `version.json` živě a GitHub Action v qrust44/hrot (`.github/workflows/versions.yml`) každé tři hodiny přepíše čísla i do HTML, takže tam není potřeba nic dělat ručně. Popisy novinek na hrot.org/web-development.html se ale píšou ručně. Nový projekt přidat na projects.html i web-development.html.
- **Změna patří vždy na oba weby:** při každé viditelné změně projektu (vzhled, barvy, ovládání, nová funkce) se ve stejném kroku, bez připomínání, upraví i **web projektu** (úvodní stránka, obrázky, ikony, `store/` snímky, případné další stránky) a **hrot.org** (snímky a logo v `assets/projects/<projekt>/`, popis na web-development.html, číslo na projects.html, zápis v changelog.html + `python3 tools/feed/make.py`, `V` v sw.js). Obojí commitnout a pushnout.
<!-- společná pravidla: konec -->
