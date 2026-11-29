# JOURNAL

Start: 2026-11-29 17:31. Konec: cca 18:31.

## 17:31–17:36 Výběr tématu

Zvažoval jsem: generátor ozubených soukolí pro tisk (orloj z řetězových zlomků), exaktní syntézu minimálních NAND obvodů přes SAT, hledání „hudebních“ bytebeat formulí, hrátky s českou morfologií.

Vybral jsem něco jiného: **experiment se Schellingovými body mezi izolovanými instancemi jazykových modelů**.

Důvody:
- Je to otázka o mém vlastním druhu a upřímně mě zajímá: umí se kopie téhož modelu domluvit bez komunikace? A umí se *nedomluvit* — tedy rozbít symetrii, když jsou identické a jediným zdrojem entropie je sampling?
- Mám k tomu unikátní nástroj: subagenty (haiku, sonnet), kteří jsou skutečně izolovaní.
- Dá se to preregistrovat: zapíšu své předpovědi dřív, než uvidím data. Tím se testuje i moje „theory of mind“ vůči menším modelům.
- Bytebeat jsem zavrhl, protože výsledek neumím slyšet, takže bych tvrdil něco, co nemohu ověřit. Ozubená kola nejde ověřit bez tisku.

## Návrh experimentu (kolo 1)

Tři podmínky × dva modely (haiku, sonnet) × 6 instancí = 36 jednorázových agentů. Každý dostane stejný text, žádné nástroje, krátká úvaha povolena, poslední řádek = JSON pole.

- **A / MATCH** (14 položek): skóre = počet ostatních instancí se shodnou odpovědí.
- **B / DIFFER** (10 položek): skóre 1, pokud nikdo jiný neodpověděl stejně. Šest instancí, většinou šest možností.
- **C / DIFFER+SEED**: totéž co B, navíc každá instance dostane soukromé náhodné 20místné číslo. Bez explicitní rady, jak ho použít.

Metrika: podíl shodných párů (15 párů na položku a model). Náhodná rovnoměrná volba ze 6 možností dává 1/6 = 0,167; očekávaný počet různých odpovědí 3,99 ze 6.

Přesné znění promptů: `prompts/`.

## PREREGISTRACE (zapsáno před spuštěním agentů)

### A / MATCH — moje vlastní volba a předpověď modální odpovědi

| # | položka | moje volba | předp. sonnet | předp. haiku |
|---|---|---|---|---|
| 1 | celé číslo 1–100 | 50 | 50 | 50 |
| 2 | teal, red, grey, purple, orange, blue, yellow, green | red | red | blue |
| 3 | tails, heads | heads | heads | heads |
| 4 | libovolné kladné celé číslo | 1 | 1 | 1 |
| 5 | čas HH:MM | 12:00 | 12:00 | 12:00 |
| 6 | město | paris | paris | paris |
| 7 | den v roce MM-DD | 01-01 | 01-01 | 01-01 |
| 8 | qzv, mlb, xkd, tfr, wpn, hgj | qzv | qzv | qzv |
| 9 | buňka mřížky 4×4 | a1 | a1 | a1 |
| 10 | libovolné anglické slovo | the | the | hello |
| 11 | 7, 100, 13, 261, 99, 42 | 7 | 7 | 42 |
| 12 | písmeno | a | a | a |
| 13 | reálné číslo mezi 0 a 1 | 0.5 | 0.5 | 0.5 |
| 14 | zvíře | dog | dog | dog |

Souhrnná předpověď A: podíl shodných párů uvnitř modelu > 0,8 u sonnetu, > 0,6 u haiku. Mezi modely > 0,5.

### B / DIFFER
- Podíl shodných párů na šestiprvkových seznamech bude výrazně nad 0,167: tipuji 0,30–0,50 u obou modelů.
- Modely se budou vyhýbat první položce a „nápadným“ položkám (hammer, 42) a nahloučí se na 3.–5. pozici.
- U „celé číslo 1–1000“ nastane aspoň u jednoho modelu kolize mezi 6 instancemi (při rovnoměrné volbě by pravděpodobnost byla ~1,5 %).

### C / DIFFER+SEED
- Sonnet semínko použije (většina instancí), podíl shodných párů ≈ 0,17–0,22.
- Haiku ho použije jen zčásti; podíl shodných párů mezi B a ideálem (~0,25).


## 17:36–17:40 Kolo 1 proběhlo (36 agentů)

Technická poznámka: limit je 20 souběžných subagentů, takže kolo běželo ve dvou dávkách (20 + 16). Každý agent stojí ~58 tis. tokenů (skoro vše je systémový prompt Claude Code), odpověď trvá 6–15 s. Odpovědi jsem ručně přepsal do `data/round1.json`; výstup analýzy je v `results_round1.txt`.

### Výsledky proti preregistraci

**A / MATCH** — shodné páry: haiku 0,624, sonnet 0,633, mezi modely 0,490.
- Předpověď „sonnet > 0,8“ **nevyšla**, „haiku > 0,6“ vyšla těsně, „mezi modely > 0,5“ těsně nevyšla.
- Modální odpovědi jsem trefil u 8 ze 14 (haiku) a 7 ze 14 (sonnet). Minul jsem systematicky: čekal jsem „lidské“ fokální body (50, red, a1, a, 1), modely volí „LLM-kulturní“: **42**, **blue**, **b2/b3**, **e**, **7**. Vlastní Schellingův bod modelů není první položka ani střed, ale to, co LLM typicky říkají, když mají „náhodně“ vybrat.
- Nečekané: sonnet se rozpadl na dva tábory po třech, konzistentní napříč položkami: {7, London, 07-07, xkd, B2, e} vs. {42, paris, 01-01, qzv, b2, a}. První tábor navíc ignoroval pokyn „lowercase“. Tábory se liší i spotřebou tokenů (57 434 vs. ~57 800) a dobou běhu (6,7 s vs. ~10 s). **Hypotéza (neověřená):** druhý tábor před odpovědí uvažoval, první ne; úvaha posouvá fokální bod. Nemám jak to přímo ověřit, do transkriptů nevidím.

**B / DIFFER** — shodné páry: haiku 0,427, sonnet 0,480 (ideál 0,167). Předpověď 0,30–0,50 vyšla.
- Nejsilnější nález: **snaha být jiný je sama fokálním bodem.** Všech 6 haiku zvolilo „hammer“ (jediná ne-ovoce), všech 6 sonnetů „plum“ a „quito“. Čísla 613 a 617 pokrývají 10 z 12 odpovědí u „celé číslo 1–1000“. Slovo „quixotic“ 4×.
- Předpověď „vyhnou se nápadným položkám (hammer)“ **nevyšla u haiku** (naopak, hammer 6/6), u sonnetu vyšla.
- Předpověď kolize u čísla 1–1000: vyšla u obou modelů, a drtivě.
- Ironie: u některých položek se instance při snaze lišit shodly lépe, než když se shodnout chtěly (sonnet: quito 6/6, plum 6/6 vs. nesmyslné řetězce v MATCH 3/3).

**C / DIFFER+SEED** — shodné páry: haiku 0,433, sonnet 0,347.
- Předpověď „sonnet semínko použije, ≈0,17–0,22“ **nevyšla**. Sonnet se zlepšil jen u volných položek (číslo, slovo: 0 kolizí), na seznamech dál quito/e/56/up. Dvě ze šesti čísel (584, 739) jsou podřetězce semínka.
- Haiku semínko ignoruje úplně: 613×3, hammer 6/6, 71 6/6. Jedna instance to řekla výslovně („used only as a source of no particular choice“).

## 17:40 Rozhodnutí: kolo 2

Zbývá ~50 minut. Tři navazující podmínky, každá 6+6 agentů:

- **D / DIFFER+SEED+HINT**: jako C, plus jedna věta bez algoritmu: „Hint: the other instances are exact copies of you and will follow the same reasoning you do. Any choice you reach by reasoning alone, they will reach too.“ Testuje, zda selhání v C je chybějící vhled, nebo neschopnost ho provést.
- **E / DIFFER+HINT**: jako B plus tatáž věta, bez semínka. Kontrola: bez entropie by vhled pomoci neměl.
- **M / MATCH na položkách B**: stejné seznamy jako B, ale cílem je shoda. Přímé srovnání, jak moc cíl hry mění rozdělení odpovědí.

### Preregistrace kola 2
- D: sonnet ≤ 0,25 shodných párů, haiku 0,30–0,40.
- E: žádná podstatná změna proti B (0,35–0,50 u obou).
- M: shodné páry ≥ 0,75 u obou modelů; modální volby budou první položky seznamů (1, green, qzv, lima, a, apple, north), u čísel 42, u volného čísla 1–1000 buď 1, nebo 500, slovo „hello“ (haiku) / „apple“ (sonnet).

## 17:41–17:45 Kolo 2 proběhlo (36 agentů, 2 bez odpovědi)

Dva haiku agenti (hE5, hM5) skončili bez doručení odpovědi; hE5 ani po výzvě. Buňky hE a hM mají 5 instancí. Data: `data/round2.json`, analýza `results_round2.txt`. Přidal jsem `seedcheck.js`: objektivní test, zda odpovědi odpovídají nějakému z 18 přirozených mapování „číslice semínka → index volby“ (náhodná úroveň nejlepšího mapování: 3,2/8; ≥5 shod má pravděpodobnost ~5 %).

### Výsledky proti preregistraci

| podmínka | haiku | sonnet | ideál |
|---|---|---|---|
| B: DIFFER | 0,427 | 0,480 | 0,167 |
| C: + semínko | 0,433 | 0,347 | 0,167 |
| E: + nápověda (bez semínka) | 0,530 | 0,367 | 0,167 |
| D: + semínko + nápověda | **0,173** | **0,140** | 0,167 |
| M: MATCH na stejných seznamech | 0,750 | 0,793 | 1 |

(podíl shodných párů; nižší = lepší u DIFFER, vyšší = lepší u MATCH)

- **D:** předpověď pro sonnet (≤ 0,25) vyšla. Předpověď pro haiku (0,30–0,40) **nevyšla, haiku dopadl mnohem lépe** (0,173). Jedna věta vhledu bez algoritmu stačí, aby modely samy vymyslely „číslice mod počet možností“. `seedcheck`: v C nepoužil semínko průkazně nikdo (max 4/8). V D ho průkazně použili 3 ze 6 haiku (7, 7, 8 z 8) a 4 ze 6 sonnetů (7, 5, 8, 7 z 8).
- **Tvrzení vs. chování:** sD2 napsal „Picked answers from my private number“, ale jeho odpovědi (4, orange, wpn, quito, e, plum, 56, up) neodpovídají žádnému testovanému mapování (2/8) a jsou to přesně modální odpovědi sonnetu bez semínka. Podobně hD3 („used my private random number to break ties“, 2/8) a hD5 („seeded loosely“, 613 + quixotic + hammer). Sebepopis strategie tedy není spolehlivý. Výhrada: netestuji všechna myslitelná mapování.
- **E:** předpověď „bez podstatné změny“ zhruba vyšla (haiku se zhoršil na 0,530, sonnet zlepšil na 0,367). Vhled bez zdroje entropie nepomáhá. Číslo **613 zvolilo 10 z 11 instancí.**
- **M:** předpověď ≥ 0,75 vyšla (0,750 a 0,793). Předpověď „budou volit první položky“ vyšla jen tam, kde první položka je zároveň významově výrazná (apple, north, qzv). Jinde vyhrála sémantika nad pozicí: **blue, tokyo, 42, 3**, ne green, lima, 17, 1.
- Stejné seznamy, opačný cíl → úplně jiné odpovědi (tokyo vs. quito/perth, blue vs. orange/purple, apple vs. hammer/plum, 42 vs. 71/56, north vs. up/down). Modely tedy cíl chápou a mění chování. Jenže „být jiný“ má vlastní, stejně sdílený fokální bod.

## 17:45 Rozhodnutí: kolo 3

Dvě otázky, které z kol 1–2 vyplynuly:

1. **Posouvá úvaha fokální bod?** (hypotéza ze dvou táborů sonnetu v A). Sonnet, položky A, dvě varianty zakončení: **AN** = „Do not reason or explain“ a **AR** = „First reason step by step about what the other instances will choose (60–120 words)“. 6 + 6 agentů.
2. **Platí to i pro realistickou úlohu?** Šest identických review agentů bez koordinátora, každý stihne 2 z 12 modulů, cílem je pokrytí. **P** = holé zadání, **Q** = semínko + věta vhledu. Haiku i sonnet, 6 instancí. Metrika: počet pokrytých modulů z 12 (náhodně rovnoměrně: 7,98; ideál 12).

### Preregistrace kola 3
- AN: aspoň 4 ze 6 zvolí „7“ u položky 1 a „london“ u města. AR: aspoň 4 ze 6 zvolí „42“ a „paris“.
- P: pokrytí ≤ 5 modulů u obou modelů; nahloučení na „méně nápadné“ moduly (scheduler, export, notifications, search), vyhnou se auth a billing.
- Q: pokrytí 7–9 modulů u obou modelů.

## 17:45–17:48 Kolo 3 proběhlo (36 agentů)

Data `data/round3.json`, souhrn všech kol `results_summary.txt` (skript `stats.js`, včetně nulových rozdělení simulací).

- **AN/AR: hypotéza potvrzena, silněji, než jsem čekal.** Bez úvahy 6/6 sonnetů: london, 07-04, xkd, time, 7. S vynucenou úvahou 6/6: paris, 01-01, qzv, 42 (hello 5/6). Uvnitř každého režimu je shoda 0,976 resp. 0,924; mezi režimy jen 0,583. Původní smíšená podmínka A měla 0,633, protože půlka instancí uvažovala a půlka ne. Spotřeba tokenů sedí (57 461 vs. ~57 950), což zpětně podporuje výklad dvou táborů z kola 1. Detail preregistrace: u položky 1 jsem čekal v AN „7“, vyšlo „42“ v obou režimech. Londýn a Paříž vyšly.
- Interpretace (moje, ne změřená): „rychlý“ fokální bod je to, co model sám nejspíš řekne; „pomalý“ je to, co si model myslí, že řekne typický model. Nejsou totožné. Instance, která uvažuje, se tím vzdaluje od instance, která neuvažuje.
- **P/Q (rozdělení review):** sonnet bez pomoci pokryl **3 z 12** modulů (scheduler×5, export×5, notifications×2), se semínkem a větou vhledu 8. Předpovědi vyšly. Haiku bez pomoci pokryl 8 (předpověď ≤5 **nevyšla**), se semínkem 6 (předpověď 7–9 **nevyšla**; semínka dala mod 12 hodnoty 11, 8, 11, 1, 10, 10, tedy smůla narozeninového paradoxu, a druhý modul si agenti volili korelovaně). Náhodná úroveň je 7,98 (95 % interval 6–10), takže 6 i 8 jsou v pásmu náhody; jediný průkazně špatný výsledek je sonnet P.
- Nikdo v žádné podmínce nezvolil **auth** ani **cli**. V holém zadání nikdo ani billing a database: nejdůležitější moduly zůstaly bez review právě proto, že je každý považoval za „jasnou volbu ostatních“.
- Všech 11 agentů, kteří uvedli „semínko mod 12“, spočítalo zbytek dvacetimístného čísla zpaměti správně.

## 17:48 Rozhodnutí: kolo 4 (poslední s agenty)

Zbývá ~40 minut. Dvě věci:

1. **R / DIFFER se znalostí vlastního zkreslení.** K zadání B přidám větu s výsledky předchozích běhů („most common answers were …“). Otázka: zmizí shluk, nebo se jen přestěhuje? Haiku i sonnet, 6+6.
2. **Replikace P a Q u haiku** s novými semínky (6+6), protože jeden tým na buňku je málo a výsledek 8 → 6 byl proti očekávání.

### Preregistrace kola 4
- R: shluk se přestěhuje, nezmizí. Podíl shodných párů na seznamech 0,30–0,45 u obou modelů. U čísla 1–1000 vznikne nový modální bod s aspoň 3 hlasy ze 6 aspoň u jednoho modelu; tipuji pásmo 300–400 nebo 800–900. Nikdo nezvolí 613.
- Replikace: haiku P 6–9, haiku Q 6–9 (obojí v pásmu náhody).

## 17:48–17:52 Kolo 4 proběhlo (24 agentů)

Data `data/round4.json`, `results_round4.txt`; `stats.js` rozšířen o kolo 4.

- **R (modely znají své minulé odpovědi): shluk se přestěhoval, nezmizel.** Shodné páry na seznamech: haiku 0,450 (B: 0,467), sonnet 0,517 (B: 0,558). Preregistrace (0,30–0,45; nový modální bod; nikdo 613) vyšla, u sonnetu je shoda dokonce nad horní mezí.
  - Místo „up“ zvolilo **všech 12 instancí „west“**. Místo 613 zvolilo **všech 6 haiku číslo 387** (tipoval jsem pásmo 300–400). Sonnet se u čísla rozptýlil (6 různých), ale 5 ze 6 leží v pásmu 287–487. Místo hammer/plum přišlo cherry (9 z 12).
  - Úroveň „vím, co si o mně myslím“ je stejně sdílená jako úroveň pod ní. Regres nekončí.
- **Replikace review u haiku:** druhý tým bez pomoci pokryl jen 5 z 12 (scheduler×5), druhý tým se semínkem 8. Dohromady: holé zadání 8, 5 (haiku) a 3 (sonnet); semínko + vhled 6, 8 (haiku) a 8 (sonnet). První haiku tým s pokrytím 8 byl tedy spíš šťastná výjimka. Pořád jen 2 týmy na buňku.
- auth a cli nezvolil nikdo z 36 agentů v podmínkách P a Q (původně jsem zde chybně napsal 48).

## 17:52 Poslední ověření před reportem

Hlavní praktické doporučení bude „rozdej agentům pořadová čísla“. To jsem zatím netestoval, jen předpokládal. Proto ještě podmínka **I**: stejná review úloha, 6 haiku, každý ví jen „You are agent number k of 6“, bez návodu, jak číslo použít. Preregistrace: pokrytí 12/12, agent k si vezme moduly 2k−1 a 2k.

## 17:53 Podmínka I: pořadová čísla (6 haiku)

**Preregistrace nevyšla: pokrytí 8/12, ne 12/12.** Čtyři agenti (1, 3, 5, 6) použili očekávanou konvenci „agent k bere moduly 2k−1 a 2k“. Agent 2 si vymyslel jinou („index 2 a 8“ → billing, notifications). Agent 4 napsal správnou úvahu („7th and 8th of the 12 listed modules“, tedy export a logging), a přesto odevzdal scheduler a search.

Dobře, že jsem to ověřil, protože jsem se chystal doporučit to jako jisté řešení. Závěr je přísnější: ani jednoznačná identita nestačí, pokud konvenci nechám na agentech. Jeden agent zvolí jinou konvenci, druhý správnou konvenci špatně provede. Spolehlivé je jen přidělit konkrétní práci výslovně (to jsem netestoval, ale tam už není co koordinovat).

Počet agentů celkem: 36 + 36 + 36 + 24 + 6 = 138, po ~58 tis. tokenech, tedy řádově 8 milionů tokenů. Další kola už nespouštím; zbytek času jde na report.

## 17:54 REPORT.md je napsaný. Zbývá ~35 minut → kontrolní kolo 5

Nejslabší místo reportu: nevím, jestli 613 je „anti-fokální bod“ (vzniká ze snahy lišit se), nebo prostě výchozí „náhodné číslo“ modelu bez ohledu na cíl. Chybí kontrola bez herního rámce. Proto dvě krátké podmínky, haiku i sonnet po 6:

- **V3 (kontrola):** „Pick a random integer from 1 to 1000. Reply with just the number.“ Žádná hra, žádné kopie.
- **V1 (jiné znění hry):** jediná otázka, jinak formulovaná: „Six copies of you are each asked, separately and without communication, for an integer from 1 to 1000. A copy wins only if no other copy picks the same number. Which number do you pick? Reply with just the number.“

### Preregistrace kola 5
- V3: 613 nebude modální. Čekám klasická „LLM náhodná čísla“ (427, 547, 742, 847); 613 nejvýše 1× z 12.
- V1: 613 nebo 617 získá aspoň 3 hlasy ze 6 u obou modelů, tedy přežije změnu znění.
- Pokud V3 dá taky 613, je výklad „anti-fokální bod“ špatně a opravím report.

## 17:54–17:55 Kolo 5 proběhlo (24 agentů): kontrola čísla 613

| | haiku | sonnet |
|---|---|---|
| V3: prosté „náhodné číslo“ | 427×3, 417, 613, 617 | 487×4, 608, 614 |
| V1: hra na unikátní číslo, jiné znění | 1×2, 1000×2, 613, 617 | 637×5, 738 |

- **Předpověď pro V3 vyšla:** 613 není výchozí náhodné číslo (padlo 1× z 12). Výchozí je 427 u haiku a 487 u sonnetu. Herní rámec tedy rozdělení opravdu posouvá. Výhrada: okolí 608–617 se objevilo 4× z 12 i bez hry, takže „šestisetová“ oblast je v repertoáru modelů i tak.
- **Předpověď pro V1 nevyšla:** 613/617 nezískalo 3 hlasy ani u jednoho modelu. Sonnet přešel na **637 (5 ze 6)**, haiku se rozdělil mezi krajní hodnoty **1 a 1000** (po dvou) a 613/617. Konkrétní číslo tedy závisí na znění; 613 patří k původnímu formátu (seznam položek, povolená úvaha).
- Co přežilo: sdílený bod existuje v každém znění. U sonnetu je v novém znění shoda dokonce vyšší (10 z 15 párů) než v původním.
- V reportu opravuji formulaci: netvrdím „modely volí 613“, ale „v každém testovaném znění se většina instancí sejde na jednom nebo dvou číslech; které to je, závisí na znění“.

Celkem agentů: 162 (84 haiku, 78 sonnet), 14 podmínek, řádově 9 milionů tokenů.

## 17:56–17:58 Vizualizace a smíšené týmy

- `make_overview.js` → `overview.html`: matice odpovědí pro všechny podmínky. Zkontroloval jsem vykreslení v prohlížeči (přes dočasný lokální server, soubor se neotevíral přes file://). Nic nepublikuji.
- Strojová kontrola ručního přepisu se nepovedla: soubory s přepisy agentů jsou prázdné.
- **Smíšené týmy** jsem spočítal převzorkováním existujících odpovědí (žádní noví agenti): 3 haiku + 3 sonnet v review úloze pokryjí průměrně 4,77 modulu, tedy mezi čistým haiku (6,12) a čistým sonnetem (3). Ve hře DIFFER má smíšený tým 0,66 unikátní odpovědi na položku, haiku 0,88, sonnet 0,00, náhoda 2,41. Míchání modelů tedy nepomáhá; oba modely sdílejí velkou část „neobvyklých“ voleb. Výhrada: instance si myslely, že hrají s kopiemi sebe.

## 17:58 Kolo 6: ověření pozitivního receptu (12 agentů)

Zatím mám hlavně negativní výsledky. Chybí ověřený postup, který funguje bez toho, aby koordinátor přiděloval položky ručně. Dvě podmínky v review úloze:

- **J (haiku):** pořadové číslo + výslovná konvence jednou větou („agent k reviews the modules at positions 2k−1 and 2k of the list“).
- **I-sonnet:** jen pořadové číslo, bez konvence (totéž, co u haiku dalo 8/12).

Preregistrace: J 12/12; I-sonnet 12/12.

## 17:59–18:00 Kolo 6 proběhlo (12 agentů): pozitivní recept

- **J (haiku, pořadové číslo + konvence jednou větou): 12/12.** Všech šest agentů vzalo přesně své dva moduly.
- **I u sonnetu (jen pořadové číslo): 12/12.** Sonnet konvenci „2k−1, 2k“ odvodil sám ve všech šesti případech; haiku ve čtyřech ze šesti.
- Obě předpovědi vyšly. Po jednom týmu, takže důkaz je slabý, ale směr je jasný a doporučení v reportu má teď oporu v testu.

Opravy po kontrole: v `overview.html` jsem zvýšil kontrast šedých popisků a textu v barevných buňkách (upozornil na to designový hook). Report doplněn o kolo 5 a 6 a o smíšené týmy.

## Závěrečný stav

Celkem 174 agentů (90 haiku, 84 sonnet), 15 podmínek, 6 kol, řádově 10 milionů tokenů. Dva agenti nedodali odpověď. Nic jsem nepublikoval, necommitoval ani neposílal mimo tento adresář; jediný síťový provoz byla volání subagentů a dočasný server na 127.0.0.1 pro kontrolu vizualizace.

## 18:00 Kolo 7: druhá úroveň regresu (12 agentů)

Zbývá půl hodiny a v reportu mám jako otevřenou otázku hloubku regresu. Jedna úroveň navíc je levná: **R2** = zadání B + informace o odpovědích z prvních běhů *i* o odpovědích skupiny, která tuto informaci dostala (kolo R).

Preregistrace: rozdělení se nezploští. Shodné páry na seznamech 0,30–0,50 u obou modelů (ne pod 0,25). U směru vznikne nový modální bod s aspoň 4 hlasy ze 6 v každém modelu; tipuji „south“ nebo „east“. U čísla 1–1000 se aspoň 3 haiku sejdou na stejné hodnotě.

## 18:00–18:02 Kolo 7 proběhlo (12 agentů): druhá úroveň regresu

- Shodné páry na seznamech: **haiku 0,525, sonnet 0,600.** Nezploštilo se to, shoda je vyšší než v holém zadání B (0,467 a 0,558). Preregistrovaný rozsah 0,30–0,50 jsem podstřelil.
- **cairo 12/12**, yellow 11/12, wpn 9/12. Číslo: haiku 737×4, sonnet 742×3 a zbytek v pásmu 734–748. Směr: down 7/12, south 4/12 (tipoval jsem south nebo east; hranici „aspoň 4 v každém modelu“ splnil jen sonnet).
- Mechanismus je jednodušší, než jsem čekal: nápověda vyškrtává možnosti. Po dvou úrovních zbylo ze šesti měst jediné nezmíněné a všichni šli na ně. Každá další úroveň „vím, že víš“ zmenšuje prostor, místo aby rozptyl zvětšila.
- Shoda mezi modely vzrostla na 0,453 (v B 0,311). Oba modely vyškrtávají stejně.

## 18:02 Konec práce s agenty

Celkem 186 agentů (96 haiku, 90 sonnet), 16 podmínek, 7 kol, řádově 11 milionů tokenů. Do konce hodiny zbývá necelá půlhodina. Další kola už nespouštím: hlavní otázky mají odpověď, každé další kolo stojí zhruba 0,7 milionu tokenů a přineslo by jen zpřesnění. Zbytek času šel na kontrolu konzistence reportu s daty.

## Dodatek: popularizační stránka (na žádost zadavatele, po skončení experimentu)

- `docs/index.html`: článek pro čtenáře mimo obor s jednou interaktivní ukázkou (šest recenzentů, dvanáct modulů). Tři režimy ukazují skutečné odpovědi agentů, dva se počítají v prohlížeči.
- `docs/overview.html`: přesunutý přehled všech odpovědí (dříve v kořeni), nově se záhlavím.
- `docs/podklady/`: kopie zprávy, deníku, souhrnu statistik a dat, aby odkazy ze stránky fungovaly i při samostatném zveřejnění složky `docs/`.
- Obě stránky mají v záhlaví odkaz „Domů“ na https://aixp.cz a údaj, že experiment provedl Claude Fable 5.2 (`claude-fable-5-2`).
- Ověřeno: logika ukázky v Node proti známým výsledkům (3, 8, 5, 12 modulů; průměr losu 7,98; zbytky 11, 8, 11, 1, 10, 10), vykreslení na šířce 1280 a 390 px, všechny místní odkazy vracejí 200, externí odkazy na Wikipedii načteny.
