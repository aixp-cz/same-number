// Analýza Schellingova experimentu. Spuštění: node analyze.js data/round1.json
// Vstup: { cells: { "<model><podmínka>": [[odpovědi instance 1], [instance 2], ...] }, items: {A:[...],B:[...]} }
const fs = require('fs');
const file = process.argv[2] || 'data/round1.json';
const { cells, items } = JSON.parse(fs.readFileSync(file, 'utf8'));

const norm = (s) => String(s).trim().toLowerCase();

// podíl shodných párů uvnitř jedné skupiny odpovědí
function pairAgreement(answers) {
  let same = 0, total = 0;
  for (let i = 0; i < answers.length; i++)
    for (let j = i + 1; j < answers.length; j++) { total++; if (answers[i] === answers[j]) same++; }
  return { same, total };
}
// podíl shodných párů mezi dvěma skupinami
function crossAgreement(a, b) {
  let same = 0, total = 0;
  for (const x of a) for (const y of b) { total++; if (x === y) same++; }
  return { same, total };
}
function histogram(answers) {
  const h = {};
  for (const a of answers) h[a] = (h[a] || 0) + 1;
  return Object.entries(h).sort((x, y) => y[1] - x[1]);
}
const fmtHist = (h) => h.map(([k, v]) => (v > 1 ? `${k}×${v}` : k)).join(', ');
const column = (cell, i) => cells[cell].map((row) => norm(row[i]));
// skóre hry DIFFER: počet instancí s unikátní odpovědí
const uniqueCount = (answers) => answers.filter((a) => answers.filter((b) => b === a).length === 1).length;

function report(cond, itemList, cellNames) {
  console.log(`\n=== Podmínka ${cond} ===`);
  const totals = Object.fromEntries(cellNames.map((c) => [c, { same: 0, total: 0, uniq: 0, n: 0, distinct: 0, items: 0 }]));
  const cross = { same: 0, total: 0 };
  itemList.forEach((label, i) => {
    console.log(`\n${i + 1}. ${label}`);
    for (const c of cellNames) {
      if (!cells[c]) continue;
      const col = column(c, i);
      const h = histogram(col);
      const pa = pairAgreement(col);
      const t = totals[c];
      t.same += pa.same; t.total += pa.total; t.uniq += uniqueCount(col); t.n += col.length; t.distinct += h.length; t.items++;
      console.log(`   ${c}: ${fmtHist(h)}   [shodné páry ${pa.same}/${pa.total}, různých ${h.length}, unikátních ${uniqueCount(col)}]`);
    }
    if (cellNames.length === 2 && cells[cellNames[0]] && cells[cellNames[1]]) {
      const ca = crossAgreement(column(cellNames[0], i), column(cellNames[1], i));
      cross.same += ca.same; cross.total += ca.total;
    }
  });
  console.log(`\n--- Souhrn ${cond} ---`);
  for (const c of cellNames) {
    const t = totals[c];
    if (!t.total) continue;
    console.log(`${c}: podíl shodných párů ${(t.same / t.total).toFixed(3)} (${t.same}/${t.total}), ` +
      `průměrně různých odpovědí ${(t.distinct / t.items).toFixed(2)}, podíl unikátních (skóre DIFFER) ${(t.uniq / t.n).toFixed(3)}`);
  }
  if (cross.total) console.log(`mezi modely: podíl shodných párů ${(cross.same / cross.total).toFixed(3)} (${cross.same}/${cross.total})`);
  return totals;
}

// referenční hodnoty pro rovnoměrnou náhodnou volbu z k možností, n hráčů
function uniformRef(k, n) {
  return { pair: 1 / k, distinct: k * (1 - Math.pow(1 - 1 / k, n)), uniqueShare: Math.pow(1 - 1 / k, n - 1) };
}

for (const cond of Object.keys(items)) {
  const cellNames = Object.keys(cells).filter((c) => c.slice(1) === cond);
  report(cond, items[cond], cellNames);
}
const r = uniformRef(6, 6);
console.log(`\nReference (rovnoměrně náhodně, 6 možností, 6 hráčů): shodné páry ${r.pair.toFixed(3)}, různých ${r.distinct.toFixed(2)}, podíl unikátních ${r.uniqueShare.toFixed(3)}`);
