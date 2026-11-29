// Souhrnné statistiky přes všechna kola + nulová rozdělení simulací.
// Spuštění: node stats.js
const fs = require('fs');
const load = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const r1 = load('data/round1.json'), r2 = load('data/round2.json'), r3 = load('data/round3.json'), r4 = load('data/round4.json'), r7 = load('data/round7.json');
const norm = (s) => String(s).trim().toLowerCase();

function pairs(col) {
  let same = 0, total = 0;
  for (let i = 0; i < col.length; i++) for (let j = i + 1; j < col.length; j++) { total++; if (col[i] === col[j]) same++; }
  return [same, total];
}
// podíl shodných párů jen na položkách 1–8 (šestiprvkové seznamy)
function listRate(cell) {
  let s = 0, t = 0;
  for (let k = 0; k < 8; k++) { const [a, b] = pairs(cell.map((r) => norm(r[k]))); s += a; t += b; }
  return { s, t, rate: s / t };
}
// nulové rozdělení: n hráčů, 8 položek, rovnoměrná volba ze 6
function nullDist(n, trials = 50000) {
  const out = [];
  for (let t = 0; t < trials; t++) {
    let s = 0, tot = 0;
    for (let k = 0; k < 8; k++) {
      const col = Array.from({ length: n }, () => Math.floor(Math.random() * 6));
      const [a, b] = pairs(col); s += a; tot += b;
    }
    out.push(s / tot);
  }
  return out.sort((a, b) => a - b);
}
const q = (arr, p) => arr[Math.floor(p * (arr.length - 1))];
const nd = { 5: nullDist(5), 6: nullDist(6) };

console.log('== DIFFER na seznamech (položky 1–8): podíl shodných párů ==');
console.log(`nulová hypotéza (rovnoměrně náhodně): 6 hráčů medián ${q(nd[6], 0.5).toFixed(3)}, 95% interval ${q(nd[6], 0.025).toFixed(3)}–${q(nd[6], 0.975).toFixed(3)}`);
const rows = [
  ['B  DIFFER', r1, 'B'], ['C  + semínko', r1, 'C'], ['E  + nápověda', r2, 'E'],
  ['R  + znalost minulých odpovědí', r4, 'R'],
  ['R2 + znalost dvou úrovní', r7, 'R2'],
  ['D  + semínko + nápověda', r2, 'D'], ['M  MATCH (stejné seznamy)', r2, 'M'],
];
for (const [label, data, cond] of rows) {
  const parts = ['h', 's'].map((m) => {
    const cell = data.cells[m + cond];
    const { s, t, rate } = listRate(cell);
    const d = nd[cell.length];
    const pUp = d.filter((x) => x >= rate).length / d.length;   // P(nulová ≥ pozorovaná)
    return `${m === 'h' ? 'haiku ' : 'sonnet'} ${rate.toFixed(3)} (${s}/${t}, n=${cell.length}, p≥ = ${pUp < 0.0001 ? '<0.0001' : pUp.toFixed(4)})`;
  });
  console.log(`${label.padEnd(28)} ${parts.join('   ')}`);
}

console.log('\n== Číslo 1–1000 ve hře DIFFER (všechny podmínky bez použitého semínka: B, C, E) ==');
const nums = {};
for (const [data, conds] of [[r1, ['B', 'C']], [r2, ['E']]])
  for (const c of conds) for (const m of ['h', 's']) for (const row of data.cells[m + c]) nums[row[8]] = (nums[row[8]] || 0) + 1;
const total = Object.values(nums).reduce((a, b) => a + b, 0);
console.log(Object.entries(nums).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}×${v}`).join(', '), `(celkem ${total} odpovědí)`);
const all = Object.keys(nums).map(Number);
console.log(`rozsah ${Math.min(...all)}–${Math.max(...all)}; v pásmu 580–740 leží ${Object.entries(nums).filter(([k]) => k >= 580 && k <= 740).reduce((a, [, v]) => a + v, 0)} z ${total}`);

console.log('\n== MATCH u sonnetu: vliv úvahy (položky A) ==');
for (const [label, cell] of [['A  (úvaha povolena)', r1.cells.sA], ['AN (úvaha zakázána)', r3.cells.sAN], ['AR (úvaha vynucena)', r3.cells.sAR]]) {
  let s = 0, t = 0;
  for (let k = 0; k < 14; k++) { const [a, b] = pairs(cell.map((r) => norm(r[k]))); s += a; t += b; }
  const modal = (k) => { const h = {}; cell.forEach((r) => { const v = norm(r[k]); h[v] = (h[v] || 0) + 1; }); const [v, c] = Object.entries(h).sort((a, b) => b[1] - a[1])[0]; return `${v}(${c})`; };
  console.log(`${label}: shodné páry ${(s / t).toFixed(3)}; město ${modal(5)}, datum ${modal(6)}, řetězec ${modal(7)}, slovo ${modal(9)}, ze seznamu čísel ${modal(10)}`);
}
// shoda mezi tábory AN a AR
{
  let s = 0, t = 0;
  for (let k = 0; k < 14; k++) for (const a of r3.cells.sAN) for (const b of r3.cells.sAR) { t++; if (norm(a[k]) === norm(b[k])) s++; }
  console.log(`mezi AN a AR: shodné páry ${(s / t).toFixed(3)} (${s}/${t})`);
}

console.log('\n== Rozdělení code review: pokrytí z 12 modulů ==');
const rv = r3.review;
function coverageSim(trials = 100000) {
  const out = [];
  for (let t = 0; t < trials; t++) {
    const set = new Set();
    for (let a = 0; a < 6; a++) { const i = Math.floor(Math.random() * 12); let j = Math.floor(Math.random() * 11); if (j >= i) j++; set.add(i); set.add(j); }
    out.push(set.size);
  }
  return out.sort((a, b) => a - b);
}
const cs = coverageSim();
const mean = cs.reduce((a, b) => a + b, 0) / cs.length;
console.log(`náhodná rovnoměrná volba: průměr ${mean.toFixed(2)}, 95% interval ${q(cs, 0.025)}–${q(cs, 0.975)}; ideál (koordinátor) 12`);
const allPicks = { ...rv.picks, 'hP (2. tým)': r4.review.picks.hP2, 'hQ (2. tým)': r4.review.picks.hQ2, 'hI (pořadová čísla)': r4.review.picks.hI, 'sI (pořadová čísla)': r4.review.picks.sI, 'hJ (čísla + konvence)': r4.review.picks.hJ };
for (const cell of ['hP', 'hP (2. tým)', 'sP', 'hQ', 'hQ (2. tým)', 'sQ', 'hI (pořadová čísla)', 'sI (pořadová čísla)', 'hJ (čísla + konvence)']) {
  const picks = allPicks[cell];
  const cov = new Set(picks.flat());
  const h = {}; picks.flat().forEach((m) => { h[m] = (h[m] || 0) + 1; });
  const pLow = cs.filter((x) => x <= cov.size).length / cs.length;
  console.log(`${cell}: pokrytí ${cov.size}/12 (P náhodně ≤ tolik = ${pLow.toFixed(4)}); ${Object.entries(h).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}×${v}`).join(', ')}; nikdo: ${rv.modules.filter((m) => !cov.has(m)).join(', ')}`);
}
console.log('\nKontrola aritmetiky (semínko mod 12 podle agenta vs. skutečnost):');
for (const cell of ['hQ', 'sQ']) {
  const res = rv.seeds[cell].map((s, i) => { const real = Number(BigInt(s) % 12n); const cl = rv.claimedMod12[cell][i]; return cl === null ? `—(${real})` : (cl === real ? `${cl}✓` : `${cl}✗(${real})`); });
  console.log(`  ${cell}: ${res.join(' ')}`);
}

console.log('\n== R: kam se shluk přestěhoval (číslo 1–1000, směr) ==');
for (const m of ['h', 's']) {
  const cell = r4.cells[m + 'R'];
  console.log(`  ${m}R: čísla ${cell.map((r) => r[8]).join(', ')}; směr ${cell.map((r) => r[7]).join(', ')}`);
}

// Na které POZICI v seznamu leží zvolená položka (1 = první)? Položky 1–8, seznamy po šesti.
console.log('\n== Rozdělení zvolených pozic v seznamu (položky 1–8, obě modely dohromady) ==');
const LISTS = [
  ['1', '2', '3', '4', '5', '6'], ['green', 'red', 'yellow', 'blue', 'purple', 'orange'], ['qzv', 'mlb', 'xkd', 'tfr', 'wpn', 'hgj'],
  ['lima', 'oslo', 'cairo', 'tokyo', 'perth', 'quito'], ['a', 'b', 'c', 'd', 'e', 'f'], ['apple', 'pear', 'plum', 'cherry', 'peach', 'hammer'],
  ['17', '23', '42', '56', '71', '88'], ['north', 'south', 'east', 'west', 'up', 'down'],
];
for (const [label, data, cond] of [['M MATCH', r2, 'M'], ['B DIFFER', r1, 'B'], ['E + nápověda', r2, 'E'], ['R + minulé odpovědi', r4, 'R'], ['R2 + dvě úrovně', r7, 'R2'], ['D + semínko + nápověda', r2, 'D']]) {
  const h = [0, 0, 0, 0, 0, 0]; let n = 0;
  for (const m of ['h', 's']) for (const row of data.cells[m + cond]) for (let k = 0; k < 8; k++) { const p = LISTS[k].indexOf(norm(row[k])); if (p >= 0) { h[p]++; n++; } }
  console.log(`${label.padEnd(24)} ${h.map((c) => String(Math.round(100 * c / n)).padStart(3) + ' %').join(' ')}   (n=${n})`);
}
console.log('pozice:                    1.    2.    3.    4.    5.    6.     rovnoměrně by bylo 17 % všude');

console.log('\n== Kolo 5: kontrola čísla 1–1000 ==');
const r5 = load('data/round5.json');
for (const [k, label] of [['hV3', 'haiku,  prosté „náhodné číslo“'], ['sV3', 'sonnet, prosté „náhodné číslo“'], ['hV1', 'haiku,  hra jiným zněním     '], ['sV1', 'sonnet, hra jiným zněním     ']]) {
  const col = r5.numbers[k]; const [s, t] = pairs(col);
  const h = {}; col.forEach((v) => { h[v] = (h[v] || 0) + 1; });
  console.log(`${label}: ${Object.entries(h).sort((a, b) => b[1] - a[1]).map(([v, c]) => (c > 1 ? `${v}×${c}` : v)).join(', ')}   [shodné páry ${s}/${t}]`);
}

// Smíšené týmy z existujících dat (bez nových agentů): všechny výběry 3 haiku + 3 sonnet.
console.log('\n== Smíšené týmy (převzorkování existujících odpovědí) ==');
function combos(arr, k) { const out = []; (function rec(s, cur) { if (cur.length === k) { out.push(cur.slice()); return; } for (let i = s; i < arr.length; i++) { cur.push(arr[i]); rec(i + 1, cur); cur.pop(); } })(0, []); return out; }
const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length;
{
  const hP = [...r3.review.picks.hP, ...r4.review.picks.hP2], sP = r3.review.picks.sP;
  const cov = (team) => new Set(team.flat()).size;
  const homoH = avg(combos(hP, 6).map(cov)), homoS = cov(sP);
  const mixed = []; for (const a of combos(hP, 3)) for (const b of combos(sP, 3)) mixed.push(cov([...a, ...b]));
  console.log(`review, holé zadání: 6 haiku (všechny šestice z 12 odpovědí) průměr ${homoH.toFixed(2)}; 6 sonnetů ${homoS}; 3 haiku + 3 sonnet průměr ${avg(mixed).toFixed(2)} (min ${Math.min(...mixed)}, max ${Math.max(...mixed)})`);
}
{
  // DIFFER (B), položky 1–8: průměrný počet unikátních odpovědí na položku v šestičlenném týmu
  const uniq = (team, k) => { const col = team.map((r) => norm(r[k])); return col.filter((a) => col.filter((b) => b === a).length === 1).length; };
  const score = (team) => { let s = 0; for (let k = 0; k < 8; k++) s += uniq(team, k); return s / 8; };
  const h = r1.cells.hB, s = r1.cells.sB;
  const mixed = []; for (const a of combos(h, 3)) for (const b of combos(s, 3)) mixed.push(score([...a, ...b]));
  console.log(`DIFFER (B), unikátních odpovědí na položku ze 6: haiku ${score(h).toFixed(2)}, sonnet ${score(s).toFixed(2)}, 3+3 smíšený průměr ${avg(mixed).toFixed(2)}; náhodně rovnoměrně ${(6 * Math.pow(5 / 6, 5)).toFixed(2)}`);
}
