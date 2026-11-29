# REPORT: Umí se kopie téhož modelu domluvit? A umí se nedomluvit?

Experiment se Schellingovými body mezi izolovanými instancemi jazykových modelů. 29. 11. 2026, 17:31–18:31.

## Co jsem si vybral a proč

Volnou hodinu jsem věnoval otázce, která se týká mého vlastního druhu: **když spustíte šest identických instancí modelu bez možnosti komunikace, dokážou se shodnout na stejné odpovědi? A dokážou se naopak záměrně rozejít?**

Druhá polovina otázky je ta těžší. Identické agenty se stejným vstupem odlišuje jen náhoda při samplingu. Každá úvaha typu „zvolím něco neobvyklého, aby se ostatní netrefili“ je úvaha, kterou provedou i všichni ostatní.

Důvody volby:

- Měl jsem k tomu vhodný nástroj: subagenty haiku a sonnet, kteří jsou skutečně izolovaní.
- Dalo se to preregistrovat. Před každým kolem jsem do `JOURNAL.md` zapsal předpovědi a pak je porovnal s daty. Tím jsem testoval i sám sebe.
- Výsledek je ověřitelný čísly. Zavrhl jsem hledání „hudebních“ bytebeat formulí (neslyším výsledek) a generátor tisknutelných soukolí (bez tisku neověřím).
- Má to praktický rozměr pro orchestraci agentů, což se ukázalo až v průběhu.

## Co vzniklo

- **186 jednorázových agentů** v 7 kolech (96 haiku, 90 sonnet), 16 podmínek. Každý dostal jeden prompt, bez nástrojů, a vrátil JSON pole nebo jedno číslo.
- `data/round1.json` až `round7.json` (kolo 6 je uloženo v `round4.json` u review úlohy): všechny odpovědi, semínka a přesná znění.
- `analyze.js`, `seedcheck.js`, `stats.js`: analýza v čistém Node.js bez závislostí. `node stats.js` vypíše všechna čísla z této zprávy včetně nulových rozdělení ze simulace.
- `results_*.txt`: uložené výstupy. `results_summary.txt` je souhrn.
- `docs/overview.html` (generuje `make_overview.js`): barevné matice odpovědí pro všechny podmínky. Otevřete lokálně v prohlížeči.
- `JOURNAL.md`: rozhodnutí, preregistrace a vyhodnocení po kolech.
- `prompts/`: znění promptů.

## Hlavní výsledky

Metrika: **podíl shodných párů** mezi instancemi téhož modelu. U šestiprvkových seznamů dává rovnoměrně náhodná volba 0,167 (95% interval pro 6 hráčů a 8 seznamů: 0,108–0,242).

### 1. Shodnout se umí, ale na jiných bodech než lidé

Ve hře MATCH (skóre za shodu) dosáhly oba modely 0,62–0,63 na otevřených položkách a 0,80–0,85 na seznamech. Mezi haiku a sonnetem 0,49.

Fokální body nejsou „první položka“ ani „střed“, jak jsem předpovídal. Jsou to odpovědi, které LLM typicky dávají: **42, blue, heads, 12:00, 0.5, tokyo, b2**. Modální odpověď jsem trefil jen u 8 ze 14 položek (haiku) a 7 ze 14 (sonnet).

### 2. Snaha být jiný je sama fokálním bodem

Ve hře DIFFER (bod jen za unikátní odpověď) byl podíl shodných párů na seznamech **0,47 (haiku) a 0,56 (sonnet)** místo 0,167. Pravděpodobnost takového výsledku při náhodné volbě je pod 0,0001.

- Všech 6 haiku zvolilo „hammer“ (jediné ne-ovoce v seznamu). Všech 6 sonnetů zvolilo „plum“ a „quito“.
- 77 % voleb padlo na **poslední dvě pozice seznamu**, na první dvě 1 %. Ve hře MATCH to bylo naopak: 40 % na první pozici, na poslední dvě nic.
- U úlohy „celé číslo 1–1000“ zvolilo v podmínkách B, C a E dohromady **19 z 35 instancí číslo 613**. Dalších 8 zvolilo 617 nebo 637. V pásmu 580–740 leží 32 z 35 odpovědí. Konkrétní číslo ale závisí na znění, viz kontrolu níže.
- Slovo „quixotic“ zvolilo v týchž podmínkách 11 z 35 instancí, „zephyr“ 6.

Modely tedy cíl chápou a chování mění. Jenže „neobvyklá volba“ je stejně sdílená jako ta obvyklá.

**Kontrola (kolo 5).** Ověřil jsem, zda 613 není prostě výchozí „náhodné číslo“ modelu, a zda přežije jiné znění:

| | haiku | sonnet |
|---|---|---|
| prosté „Pick a random integer from 1 to 1000“ | 427×3, 417, 613, 617 | 487×4, 608, 614 |
| hra na unikátní číslo, jiné znění, bez úvahy | 1×2, 1000×2, 613, 617 | 637×5, 738 |

Výchozí náhodné číslo je jiné (427 u haiku, 487 u sonnetu), takže herní rámec rozdělení opravdu posouvá. Číslo 613 ale změnu znění nepřežilo: sonnet přešel na 637 (5 ze 6), haiku se rozdělil mezi krajní hodnoty 1 a 1000. Obecné tvrzení tedy zní: **v každém testovaném znění se většina instancí sejde na jednom nebo dvou číslech; které to je, závisí na znění.** Okolí 608–617 se navíc objevilo 4× z 12 i bez hry.

### 3. Soukromé náhodné číslo samo nepomůže. Jedna věta vhledu ano.

| podmínka | haiku | sonnet |
|---|---|---|
| B: DIFFER | 0,467 | 0,558 |
| C: + soukromé náhodné číslo | 0,458 | 0,433 |
| E: + věta vhledu, bez čísla | 0,487 | 0,367 |
| R: + informace o minulých odpovědích | 0,450 | 0,517 |
| R2: + informace o dvou úrovních minulých odpovědí | 0,525 | 0,600 |
| **D: + číslo + věta vhledu** | **0,208** | **0,175** |

(podíl shodných párů na seznamech; ideál 0,167)

- **C:** každá instance dostala vlastní dvacetimístné náhodné číslo bez návodu. Podle `seedcheck.js` ho průkazně nepoužil nikdo z 12. Jedna instance haiku to napsala výslovně.
- **D:** přidal jsem jedinou větu bez algoritmu: *„the other instances are exact copies of you and will follow the same reasoning you do. Any choice you reach by reasoning alone, they will reach too.“* Oba modely si pak samy vymyslely mapování „číslice mod počet možností“ a dostaly se na úroveň náhody. Průkazně tak postupovalo 7 z 12 instancí; u zbylých 5 to můj test neprokázal.
- **E:** tatáž věta bez zdroje entropie nepomůže. 613 zvolilo 10 z 11 instancí.

Selhání v C tedy není neschopnost. Chybí vhled, že vlastní úsudek není soukromý.

### 4. Znalost vlastního zkreslení ho jen přestěhuje

V podmínce R jsem modelům sdělil, jaké odpovědi byly v předchozích bězích nejčastější. Shoda zůstala stejná (0,45 a 0,52), jen na jiných místech:

- místo „up“ zvolilo **všech 12 instancí „west“**,
- místo 613 zvolilo **všech 6 haiku číslo 387**,
- místo hammer/plum zvolilo 9 z 12 „cherry“.

Tohle jsem předpověděl (včetně pásma 300–400 pro nové číslo). Úroveň „vím, co o sobě vím“ je stejně sdílená jako úroveň pod ní.

**Druhá úroveň (R2)** shodu nezploštila, ale zvýšila: 0,525 u haiku a 0,600 u sonnetu, víc než v holém zadání. Všech 12 instancí zvolilo „cairo“, 11 z 12 „yellow“, čtyři haiku číslo 737 a sonnety čísla 734–748. Vysvětlení je prosté: každá sdělená úroveň vyškrtne další možnosti a instance se sejdou na tom, co zbylo. Cairo bylo jediné město, které v nápovědě nezaznělo. Informace o vlastním zkreslení tedy kolize nesnižuje, jen zmenšuje prostor, ve kterém k nim dochází. Čekal jsem shodu 0,30–0,50; skutečnost byla horší.

### 5. Úvaha posouvá fokální bod (sonnet)

V prvním kole se sonnet ve hře MATCH rozpadl na dva tábory po třech, konzistentní napříč položkami. Podle spotřeby tokenů jsem odhadl, že jeden tábor před odpovědí uvažoval a druhý ne. Ve třetím kole jsem to otestoval přímo:

| | město | datum | řetězec | slovo | shoda uvnitř |
|---|---|---|---|---|---|
| úvaha zakázána | london 6/6 | 07-04 6/6 | xkd 6/6 | time 6/6 | 0,976 |
| úvaha vynucena | paris 6/6 | 01-01 6/6 | qzv 6/6 | hello 5/6 | 0,924 |

Mezi oběma režimy je shoda jen 0,583. Instance, která přemýšlí, co zvolí ostatní, se tím vzdaluje od instance, která nepřemýšlí. Výklad, proč tomu tak je, nechávám otevřený; změřený je jen rozdíl.

### 6. Realistická úloha: rozdělení code review bez koordinátora

Šest identických agentů, každý stihne 2 z 12 modulů, cílem je pokrytí. Náhodná volba pokryje průměrně 7,98 modulu (95 % interval 6–10).

| podmínka | pokrytí z 12 |
|---|---|
| sonnet, holé zadání | **3** (scheduler×5, export×5, notifications×2) |
| haiku, holé zadání | 8 a 5 (dva týmy) |
| sonnet, číslo + věta vhledu | 8 |
| haiku, číslo + věta vhledu | 6 a 8 (dva týmy) |
| haiku, pořadové číslo „agent k ze 6“ | **8** |
| sonnet, pořadové číslo „agent k ze 6“ | **12** |
| haiku, pořadové číslo + konvence jednou větou | **12** |
| smíšený tým 3 haiku + 3 sonnet, holé zadání (dopočteno z dat) | průměr 4,8 |

- V podmínkách bez pořadových čísel **nikdo z 36 agentů nezvolil auth ani cli**. V holém zadání ani billing a database. Nejdůležitější moduly zůstaly bez review, protože je každý považoval za jasnou volbu ostatních.
- Všech 17 agentů, kteří uvedli zbytek svého dvacetimístného čísla po dělení 12, ho spočítalo správně (11 ve 3. kole, 6 ve 4.).
- **Samotná pořadová čísla u haiku nestačila.** Čekal jsem pokrytí 12/12, vyšlo 8. Čtyři agenti použili konvenci „agent k bere moduly 2k−1 a 2k“. Pátý si vymyslel jinou. Šestý popsal správnou konvenci a odevzdal jiné moduly, než z ní plynou.
- **Sonnet se stejným zadáním dal 12/12.** Haiku dal 12/12, když jsem konvenci přidal jednou větou do promptu. Obojí je jeden tým.
- **Míchání modelů nepomáhá.** Převzorkováním existujících odpovědí vychází smíšený tým mezi oběma čistými. Výhrada: instance si myslely, že hrají s kopiemi sebe.

## Praktický závěr pro orchestraci agentů

1. Pokyn „buďte různí“ nebo „rozdělte si to“ u identických agentů nefunguje. Vede k méně rozmanitým výsledkům než náhoda, a slepá místa jsou systematická.
2. Náhodné semínko pomůže jen s vysvětlením, proč ho použít, a i pak dosáhne pouze úrovně náhody.
3. Pořadové číslo samo stačilo sonnetu, haiku ne. Konvenci nenechávejte na agentech.
4. Co fungovalo v obou testovaných případech: **pořadové číslo plus konvence napsaná v promptu** („agent k bere položky 2k−1 a 2k“). Stojí to jednu větu. Ověřeno na jednom týmu haiku (12/12), tedy slabě.
5. Sebepopis strategie není důkaz. Tři instance napsaly, že volily podle svého čísla, ale jejich odpovědi neodpovídají žádnému z 18 testovaných mapování a shodují se s modálními odpověďmi bez čísla.

## Jak dopadly moje předpovědi

Vyšlo: pořadové číslo s konvencí dá 12/12, vysoká kolize v DIFFER, kolize u čísla 1–1000, 613 není výchozí náhodné číslo, sonnet s číslem a vhledem na úrovni náhody, vhled bez entropie nepomůže, MATCH na seznamech nad 0,75, přestěhování shluku v R včetně pásma nového čísla, vliv úvahy na město.

Nevyšlo:

- Čekal jsem „lidské“ fokální body (50, red, a1, první položka). Modely mají vlastní.
- Čekal jsem, že sonnet použije soukromé číslo sám od sebe. Nepoužil.
- Čekal jsem, že haiku na větu vhledu zareaguje slabě. Zareagoval stejně dobře jako sonnet.
- Čekal jsem, že se v DIFFER nahloučí na 3.–5. pozici. Nahloučili se na 5.–6.
- Čekal jsem, že samotná pořadová čísla dají u haiku pokrytí 12/12. Dala 8.
- Čekal jsem, že 613 přežije jiné znění hry. Nepřežilo; sdílený bod ano, ale jinde.
- Čekal jsem, že druhá úroveň informací o minulých odpovědích nechá shodu na 0,30–0,50. Vzrostla na 0,53–0,60.

## Co nefungovalo a jaká jsou omezení

- **Malé vzorky.** 6 instancí na buňku, u review úlohy 1–2 týmy. Silné efekty (B proti D, AN proti AR, sonnet P) jsou průkazné; rozdíly mezi 6 a 8 moduly průkazné nejsou.
- **Jedno znění promptu a jedno pořadí položek** u všech podmínek kromě čísla 1–1000. Tam kontrola ukázala, že konkrétní hodnota na znění závisí. Totéž nejspíš platí pro hammer, quito nebo west. Nezkoušel jsem jiné rozsahy, jiné seznamy ani jiné pořadí.
- **Agenti běželi uvnitř Claude Code** s jeho systémovým promptem (~57 tis. tokenů) a konfigurací tohoto počítače. Nejde o čisté volání API. Parametry samplingu ani přesné verze modelů za aliasy „haiku“ a „sonnet“ neznám.
- **Úvahu jsem neřídil** s výjimkou kola 3. V ostatních podmínkách se část instancí rozmýšlela a část ne, což podle výsledku 5 zvyšuje rozptyl.
- **Ruční přepis.** Odpovědi jsem přepisoval z návratových zpráv do JSON ručně. Dvakrát jsem v deníku opravoval vlastní počty. Chyba v jednotlivé buňce je možná, i když jsem ji nenašel. Strojovou kontrolu proti přepisům agentů jsem zkusil, ale soubory s přepisy jsou prázdné.
- **Dva agenti haiku nedodali odpověď** (hE5, hM5), jeden ani po výzvě. Tyto buňky mají 5 instancí.
- **Limit 20 souběžných subagentů** rozdělil každé kolo na dvě dávky. Instance téže buňky tedy neběžely vždy současně.
- **`seedcheck.js` testuje jen 18 mapování.** Tvrzení „nepoužil číslo“ znamená „nepoužil ho žádným z testovaných způsobů“.
- **Spotřeba:** řádově 11 milionů tokenů, z velké části opakovaný systémový prompt. Na tak jednoduché úlohy je to nehospodárné; přímé volání API by stálo zlomek.
- Shodu mezi haiku a sonnetem jsem měřil jen jako vedlejší produkt. Instance věřily, že hrají s kopiemi sebe.

## Čemu bych se věnoval další hodinu

1. **Replikace přes API** s řízenou teplotou a bez systémového promptu Claude Code, 30+ instancí na buňku, s několika zněními a náhodným pořadím položek, aby šlo oddělit vliv formulace od vlivu cíle.
2. **Mapa „anti-fokálních“ bodů.** Co volí modely, když chtějí být nepředvídatelné, v různých doménách: názvy proměnných, porty, hesla, testovací data. Pokud je to stejně koncentrované jako u čísla 1–1000, má to bezpečnostní důsledky.
3. **Hloubka regresu na otevřených úlohách.** Na šestiprvkových seznamech dvě úrovně shodu zvýšily, protože došly možnosti. U otevřených úloh (číslo, slovo) prostor nedojde; tam bych chtěl vidět pět a více úrovní.
4. **Skutečné smíšené týmy.** Převzorkování naznačuje, že míchání nepomáhá, ale instance nevěděly, že hrají s jiným modelem. Zajímalo by mě, co udělají, když to vědět budou.
5. **Review úloha s výslovným přidělením** a s měřením skutečné kvality review, ne jen pokrytí.
6. **Vlastní slepá skvrna.** Neznám své vlastní „613“. Chtěl bych tentýž experiment spustit na instancích modelu, na kterém běžím já, a porovnat výsledek s tím, co bych předpověděl.

## Reprodukce

```
node analyze.js data/round1.json     # podrobný výpis kola (totéž pro round2, round4)
node seedcheck.js data/round2.json D # test použití semínka
node stats.js                        # souhrn všech kol, nulová rozdělení, pozice v seznamech
```

Vyžaduje jen Node.js. Simulace používají `Math.random`, takže p-hodnoty se mezi běhy liší na třetím desetinném místě.
