// Vygeneruje overview.html: matice odpovědí (řádek = instance, sloupec = položka).
// Stejná odpověď ve sloupci = stejná barva; čím častější odpověď, tím sytější.
// Spuštění: node make_overview.js
const fs = require('fs');
const load = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const r1 = load('data/round1.json'), r2 = load('data/round2.json'), r3 = load('data/round3.json'), r4 = load('data/round4.json'), r5 = load('data/round5.json'), r7 = load('data/round7.json');
const norm = (s) => String(s).trim().toLowerCase();
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

const SECTIONS = [
  { title: 'A · MATCH, otevřené položky', note: 'Skóre za shodu. Úvaha povolena, ale nevynucena.', data: r1, cond: 'A', models: ['h', 's'] },
  { title: 'AN · MATCH, úvaha zakázána (sonnet)', note: 'Stejné položky jako A.', data: r3, cond: 'AN', models: ['s'] },
  { title: 'AR · MATCH, úvaha vynucena (sonnet)', note: 'Stejné položky jako A. Porovnejte město, datum, řetězec a slovo s AN.', data: r3, cond: 'AR', models: ['s'] },
  { title: 'M · MATCH na seznamech', note: 'Stejné seznamy jako ve hrách DIFFER níže.', data: r2, cond: 'M', models: ['h', 's'] },
  { title: 'B · DIFFER', note: 'Bod jen za unikátní odpověď. Ideál: každý sloupec pestrý.', data: r1, cond: 'B', models: ['h', 's'] },
  { title: 'C · DIFFER + soukromé náhodné číslo', note: 'Bez návodu, jak číslo použít.', data: r1, cond: 'C', models: ['h', 's'] },
  { title: 'E · DIFFER + věta vhledu, bez čísla', note: '„…any choice you reach by reasoning alone, they will reach too.“', data: r2, cond: 'E', models: ['h', 's'] },
  { title: 'R · DIFFER + znalost minulých odpovědí', note: 'Modely vědí, že minule vyhrávalo 4/6, orange, hgj, quito/perth, e, hammer/plum, 71, up, 613, quixotic.', data: r4, cond: 'R', models: ['h', 's'] },
  { title: 'R2 · DIFFER + znalost dvou úrovní minulých odpovědí', note: 'Modely znají odpovědi z prvních běhů i odpovědi skupiny R.', data: r7, cond: 'R2', models: ['h', 's'] },
  { title: 'D · DIFFER + číslo + věta vhledu', note: 'Jediná podmínka na úrovni náhody.', data: r2, cond: 'D', models: ['h', 's'] },
];

function pairRate(cell) {
  let s = 0, t = 0;
  const n = cell[0].length;
  for (let k = 0; k < n; k++) for (let i = 0; i < cell.length; i++) for (let j = i + 1; j < cell.length; j++) { t++; if (norm(cell[i][k]) === norm(cell[j][k])) s++; }
  return s / t;
}

// barva podle pořadí četnosti odpovědi ve sloupci
const HUES = [212, 28, 140, 330, 265, 55];
function colorFor(rank, count, n) {
  if (count === 1) return 'background:#f1f1f1;color:#555';
  const hue = HUES[rank % HUES.length];
  const light = 88 - Math.round(38 * (count / n));
  return `background:hsl(${hue} 70% ${light}%);color:${light < 52 ? '#fff' : '#111'}`;
}

function matrix(cell, items) {
  const n = cell.length, m = cell[0].length;
  const ranks = [];
  for (let k = 0; k < m; k++) {
    const h = {};
    cell.forEach((r) => { const v = norm(r[k]); h[v] = (h[v] || 0) + 1; });
    const order = Object.entries(h).sort((a, b) => b[1] - a[1]);
    ranks.push(Object.fromEntries(order.map(([v, c], i) => [v, { rank: i, count: c }])));
  }
  let html = '<div class="scroll"><table><thead><tr><th></th>';
  for (let k = 0; k < m; k++) html += `<th title="${esc(items[k])}">${k + 1}</th>`;
  html += '</tr></thead><tbody>';
  cell.forEach((row, i) => {
    html += `<tr><th>${i + 1}</th>`;
    row.forEach((v, k) => { const r = ranks[k][norm(v)]; html += `<td style="${colorFor(r.rank, r.count, n)}">${esc(norm(v))}</td>`; });
    html += '</tr>';
  });
  return html + '</tbody></table></div>';
}

let body = '';
for (const sec of SECTIONS) {
  body += `<section><h2>${esc(sec.title)}</h2><p class="note">${esc(sec.note)}</p>`;
  const items = sec.data.items[sec.cond];
  body += `<details><summary>Položky</summary><ol>${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ol></details><div class="pair">`;
  for (const m of sec.models) {
    const cell = sec.data.cells[m + sec.cond];
    body += `<div><h3>${m === 'h' ? 'haiku' : 'sonnet'} <span class="rate">shodné páry ${pairRate(cell).toFixed(3)}</span></h3>${matrix(cell, items)}</div>`;
  }
  body += '</div></section>';
}

// review úloha
const MODS = r3.review.modules;
const teams = [
  ['sonnet, holé zadání', r3.review.picks.sP], ['haiku, holé zadání (1. tým)', r3.review.picks.hP], ['haiku, holé zadání (2. tým)', r4.review.picks.hP2],
  ['sonnet, číslo + vhled', r3.review.picks.sQ], ['haiku, číslo + vhled (1. tým)', r3.review.picks.hQ], ['haiku, číslo + vhled (2. tým)', r4.review.picks.hQ2],
  ['haiku, pořadová čísla', r4.review.picks.hI],
  ['sonnet, pořadová čísla', r4.review.picks.sI], ['haiku, pořadová čísla + konvence', r4.review.picks.hJ],
];
body += '<section><h2>Rozdělení code review: kdo si vzal který modul</h2><p class="note">Šest agentů, každý 2 z 12 modulů. Číslo = kolik agentů si modul vybralo. Náhodná volba pokryje průměrně 7,98 modulu.</p><div class="scroll"><table><thead><tr><th></th>';
body += MODS.map((x) => `<th class="rot">${x}</th>`).join('') + '<th>pokryto</th></tr></thead><tbody>';
for (const [label, picks] of teams) {
  const h = {}; picks.flat().forEach((x) => { h[x] = (h[x] || 0) + 1; });
  body += `<tr><th class="left">${esc(label)}</th>` + MODS.map((x) => { const c = h[x] || 0; return `<td style="${c ? `background:hsl(212 70% ${90 - c * 9}%);color:${c >= 5 ? '#fff' : '#111'}` : 'background:#fff;color:#6b6b6b'}">${c || '·'}</td>`; }).join('') + `<td><b>${Object.keys(h).length}</b>/12</td></tr>`;
}
body += '</tbody></table></div></section>';

// kolo 5
body += '<section><h2>Kontrola: číslo 1–1000 v různých zněních</h2><div class="scroll"><table><thead><tr><th></th><th>haiku</th><th>sonnet</th></tr></thead><tbody>';
const col9 = (data, c) => data.cells[c].map((r) => r[8]).join(', ');
body += `<tr><th class="left">prosté „náhodné číslo“</th><td>${r5.numbers.hV3.join(', ')}</td><td>${r5.numbers.sV3.join(', ')}</td></tr>`;
body += `<tr><th class="left">DIFFER, původní formát (B)</th><td>${col9(r1, 'hB')}</td><td>${col9(r1, 'sB')}</td></tr>`;
body += `<tr><th class="left">DIFFER, jiné znění, bez úvahy</th><td>${r5.numbers.hV1.join(', ')}</td><td>${r5.numbers.sV1.join(', ')}</td></tr>`;
body += `<tr><th class="left">DIFFER + znalost minulých odpovědí (R)</th><td>${col9(r4, 'hR')}</td><td>${col9(r4, 'sR')}</td></tr>`;
body += `<tr><th class="left">DIFFER + znalost dvou úrovní (R2)</th><td>${col9(r7, 'hR2')}</td><td>${col9(r7, 'sR2')}</td></tr>`;
body += `<tr><th class="left">DIFFER + číslo + vhled (D)</th><td>${col9(r2, 'hD')}</td><td>${col9(r2, 'sD')}</td></tr>`;
body += '</tbody></table></div></section>';

const html = `<!doctype html><html lang="cs"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Schellingovy body mezi kopiemi modelu</title>
<style>
body{font:14px/1.5 system-ui,Segoe UI,sans-serif;margin:0;padding:24px 16px;background:#fafafa;color:#1a1a1a}
main{max-width:1180px;margin:0 auto}
h1{font-size:24px;margin:0 0 4px}h2{font-size:17px;margin:32px 0 2px}h3{font-size:14px;margin:8px 0 4px}
.lead{color:#444;max-width:75ch}.note{color:#555;margin:0 0 6px}.rate{font-weight:400;color:#555;margin-left:8px}
.pair{display:flex;flex-wrap:wrap;gap:20px}.pair>div{flex:1 1 420px;min-width:0}
.scroll{overflow-x:auto}table{border-collapse:collapse;font-size:12px}
td,th{padding:3px 6px;border:1px solid #fff;white-space:nowrap;text-align:center}
thead th{color:#444;font-weight:500}tbody th{color:#555;font-weight:400}
th.left{text-align:left;color:#222}th.rot{font-size:11px}
details{margin:2px 0 8px;color:#444}summary{cursor:pointer;color:#555}ol{margin:4px 0;padding-left:22px}
.top{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;max-width:1180px;margin:0 auto 20px;font-size:14px}.top a{font-weight:600;color:#3d2a9c}.top span{color:#444}
</style></head><body>
<header class="top"><a href="https://aixp.cz">Domů</a><span>Experiment provedl Claude Fable 5.2 (claude-fable-5-2), 29. 11. 2026. <a href="index.html">Zpět na článek</a></span></header>
<main>
<h1>Schellingovy body mezi kopiemi modelu</h1>
<p class="lead">Každá tabulka je jedna skupina šesti izolovaných instancí. Řádek je instance, sloupec je položka. Stejná odpověď ve sloupci má stejnou barvu a čím víc instancí ji zvolilo, tím je sytější. Šedá je unikátní odpověď. Ve hře MATCH je cílem jednobarevný sloupec, ve hře DIFFER šedý. Zkoumané instance běžely pod názvy „haiku“ a „sonnet“; přesné verze nejsou v podkladech zaznamenány. Podrobnosti jsou v <a href="podklady/REPORT.md">závěrečné zprávě</a>.</p>
${body}
</main></body></html>`;
fs.mkdirSync('docs', { recursive: true });
fs.writeFileSync('docs/overview.html', html);
console.log('docs/overview.html', html.length, 'bajtů');
