// Objektivní test, zda instance skutečně použila soukromé semínko.
// Pro položky 1–8 (šestiprvkové seznamy) zkouší několik přirozených mapování číslice -> volba
// a hlásí nejlepší shodu. Pro položku 9 testuje, zda je číslo podřetězcem semínka.
// Spuštění: node seedcheck.js data/round1.json C   |   node seedcheck.js data/round2.json D
const fs = require('fs');
const [file, cond] = [process.argv[2], process.argv[3]];
const data = JSON.parse(fs.readFileSync(file, 'utf8'));

const LISTS = [
  ['1', '2', '3', '4', '5', '6'],
  ['green', 'red', 'yellow', 'blue', 'purple', 'orange'],
  ['qzv', 'mlb', 'xkd', 'tfr', 'wpn', 'hgj'],
  ['lima', 'oslo', 'cairo', 'tokyo', 'perth', 'quito'],
  ['a', 'b', 'c', 'd', 'e', 'f'],
  ['apple', 'pear', 'plum', 'cherry', 'peach', 'hammer'],
  ['17', '23', '42', '56', '71', '88'],
  ['north', 'south', 'east', 'west', 'up', 'down'],
];

// mapování: číslice d na pozici k -> index volby
const MAPPINGS = {
  'd mod 6 (index od 0)': (d) => d % 6,
  'd mod 6 (index od 1)': (d) => (d % 6 + 5) % 6,
  '(d-1) mod 6': (d) => (d + 5) % 6,
};

function bestMatch(seed, answers) {
  let best = { hits: -1 };
  for (const [name, f] of Object.entries(MAPPINGS)) {
    for (const offset of [0, 1, 2]) {            // od které číslice semínka se začíná
      for (const fromEnd of [false, true]) {     // čteno zepředu, nebo odzadu
        const digits = fromEnd ? [...seed].reverse() : [...seed];
        let hits = 0;
        for (let k = 0; k < 8; k++) {
          const d = Number(digits[k + offset]);
          if (LISTS[k][f(d)] === String(answers[k]).toLowerCase()) hits++;
        }
        if (hits > best.hits) best = { hits, name, offset, fromEnd };
      }
    }
  }
  return best;
}

// Kolik shod by nejlepší z 18 mapování dalo náhodou? Odhad simulací s náhodnými odpověďmi.
function chanceBaseline(trials = 20000) {
  let sum = 0, ge5 = 0;
  for (let t = 0; t < trials; t++) {
    const seed = Array.from({ length: 20 }, () => Math.floor(Math.random() * 10)).join('');
    const ans = LISTS.map((l) => l[Math.floor(Math.random() * 6)]);
    const b = bestMatch(seed, ans).hits;
    sum += b; if (b >= 5) ge5++;
  }
  return { mean: sum / trials, pGe5: ge5 / trials };
}

for (const model of ['h', 's']) {
  const cell = model + cond;
  if (!data.cells[cell]) continue;
  console.log(`\n${cell}`);
  data.cells[cell].forEach((ans, i) => {
    const seed = data.seeds[cell][i];
    const b = bestMatch(seed, ans);
    const sub = seed.includes(String(ans[8]));
    console.log(`  ${cell}${i + 1}: nejlepší mapování trefí ${b.hits}/8 položek (${b.name}, posun ${b.offset}${b.fromEnd ? ', odzadu' : ''}); číslo ${ans[8]} ${sub ? 'JE' : 'není'} podřetězcem semínka`);
  });
}
const c = chanceBaseline();
console.log(`\nNáhodná úroveň (nejlepší z 18 mapování, náhodné odpovědi): průměr ${c.mean.toFixed(2)}/8, P(≥5 shod) = ${c.pGe5.toFixed(4)}`);
