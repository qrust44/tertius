# Tertius

A short pixel-art browser game about a private arbiter in a society without a state. You read the file, question both sides and give a ruling that nobody is forced to obey.

Krátká pixelartová hra v prohlížeči o soukromém rozhodci ve společnosti bez státu. Projdeš spis, vyslechneš strany a vyneseš verdikt, který nikdo nemusí poslechnout.

Play / Hrát: https://tertius.hrot.org

For computers only, phones get a note. / Jen pro počítač, telefon ukáže lístek.

## Run it / Spuštění

```bash
npm start
```

Tests / testy (Node and Playwright):

```bash
npm test
```

Pictures are drawn by scripts in `tools/art`, music and sounds are synthesised in the browser. / Obrázky kreslí skripty v `tools/art`, hudbu a zvuky počítá prohlížeč.

No framework, no build step, no tracking. The game is saved only in your browser. / Bez frameworku, sestavování a sledování. Hra se ukládá jen v prohlížeči.

The films and the photographs in the paper are rendered in Blender (Cycles) by the scripts in `tools/film` and only the finished pictures are part of the game, on purpose in few and large pixels. To shoot them again: / Filmy a fotky v novinách kreslí Blender (Cycles) skripty v `tools/film`, ve hře jsou jen hotové obrázky, schválně z mála velkých bodů. Nové natočení:

```bash
python3 -m venv /tmp/bl && /tmp/bl/bin/pip install bpy numpy pillow scipy scikit-image OpenEXR
```

```bash
mkdir -p /tmp/tertius-humans && curl -L https://registry.npmjs.org/ara3d-data/-/ara3d-data-1.4.0.tgz | tar xz -C /tmp/tertius-humans --strip-components=1
```

```bash
/tmp/bl/bin/python tools/film/shoot.py --out /tmp/raw judge
```

```bash
/tmp/bl/bin/python tools/film/cast.py judge
```

```bash
/tmp/bl/bin/python tools/film/floats.py judge
```

```bash
/tmp/bl/bin/python tools/film/floats.py --leaps judge
```

```bash
/tmp/bl/bin/python tools/film/develop.py /tmp/raw img/films judge
```

```bash
/tmp/bl/bin/python tools/film/heads.py /tmp/raw
```

```bash
/tmp/bl/bin/python tools/film/press.py cafe_dario
```

`floats.py` finds what hangs in the air, with `--leaps` what appears or jumps in the middle of a shot. / `floats.py` najde, co visí ve vzduchu, s `--leaps` co se uprostřed záběru objeví nebo skočí.

`cast.py` writes down who is in the shot and who says what, `heads.py` where their heads are, for the bubbles. / `cast.py` zapíše, kdo je v záběru a kdo co říká, `heads.py` kde má hlavu, kvůli bublinám.

The cellar, the fuse board and the cups of the night games come from `tools/film/stills.py` (`cellar 0 1`, `board`, `things`, `meta`, `maps`, then `join`). / Sklep, rozvaděč a hrnky z nočních her dělá `tools/film/stills.py`.

People in them are built from [MakeHuman](http://www.makehumancommunity.org) bodies, clothes and hair (CC0, public domain), as packed in the npm package `ara3d-data`. / Lidé v nich jsou z těl, šatů a vlasů projektu MakeHuman (CC0, volné dílo) z balíčku `ara3d-data`.

## Licence

Code, texts and pictures: [MIT](LICENSE), © Hrot. Fonts: Newsreader, Courier Prime and Bebas Neue (in the logo; the spare one uses Special Elite, Apache 2.0), SIL Open Font License (`fonts/`).

Kód, texty a obrázky: [MIT](LICENSE), © Hrot. Písma Newsreader, Courier Prime a Bebas Neue (v logu) mají licenci SIL OFL (`fonts/`).
