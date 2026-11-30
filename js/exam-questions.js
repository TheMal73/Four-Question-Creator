/*
 * Exam-style (3-mark) contextual questions, in the style of GCSE Maths papers.
 * Each topic gets topic.exam = { F, H }: Foundation and Higher generators.
 * Every generator returns { q, a } as HTML; answers include brief working.
 */
(function (global) {
  'use strict';

  const L = global.GCSE_LIB;
  const {
    R, RNZ, pick, chance, shuffle, gcd, sum, M, TIMES, DIV, LE, it, X, Y, sq, num, nb, dp, money,
    fracHTML, fr, frAns, properFrac, poly, co, surd, signed, hrsStr, svg, stroke, lbl,
    rightTri, figure, prism, shape, depthVec, mid, VOL_PAD,
  } = L;
  const TOP = new Map(global.GCSE_TOPICS.map((t) => [t.id, t]));
  const lcm = (a, b) => (a / gcd(a, b)) * b;

  const NAMES = ['Amir', 'Bethan', 'Cerys', 'Dafydd', 'Ella', 'Femi', 'Gwen', 'Harri', 'Isla', 'Jac',
    'Kai', 'Leah', 'Megan', 'Nia', 'Owen', 'Priya', 'Rhys', 'Sam', 'Tomos', 'Zara'];
  const who = () => pick(NAMES);
  const mx = (s) => `<span class="mx">${s}</span>`;
  const many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
  const pad3 = (b) => `${String(b).padStart(3, '0')}°`;
  const clock = (mins) => {
    const t = ((mins % 1440) + 1440) % 1440, h = Math.floor(t / 60), m = t % 60;
    return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
  };
  const sfOf = (v) => {
    const [m, e] = Number(v.toPrecision(10)).toExponential().split('e');
    return `${num(+m)} ${TIMES} 10<sup>${num(+e)}</sup>`;
  };
  const mixed = (w, n, d) => `${w}${fracHTML(n, d)}`;

  // Question: paragraphs, optional figure, mark allocation.
  const EQ = (paras, fig = '') =>
    `<div class="cq">${paras.filter(Boolean).map((p) => `<p>${p}</p>`).join('')}${fig}</div><div class="marks">[3 marks]</div>`;
  // Answer: final answer plus working steps.
  const EA = (final, steps = []) =>
    `<span class="final">${final}</span>${steps.length ? `<span class="working">${steps.filter(Boolean).join('<br>')}</span>` : ''}`;

  function exam(id, F, H) {
    const t = TOP.get(id);
    if (!t) throw new Error(`Unknown topic ${id}`);
    t.exam = { F, H };
  }

  // ===================== NUMBER =====================
  exam('addFrac', () => {
    let a, b, c, d;
    do { [a, b] = properFrac(2, 6); [c, d] = properFrac(3, 9); } while (d === b || a * d + c * b >= b * d);
    const n = who(), uN = a * d + c * b, D = b * d;
    return {
      q: EQ([`${n} spends ${fr(a, b)} of their pocket money on clothes and ${fr(c, d)} of it on food.`, `${n} saves the rest.`, 'What fraction of the pocket money is saved?']),
      a: EA(fr(D - uN, D), [`${fr(a, b)} + ${fr(c, d)} = ${fr(uN, D)}`, `1 ${M} ${fr(uN, D)} = ${fr(D - uN, D)}`]),
    };
  }, () => {
    let a, b, c, d, p, q;
    do { [a, b] = properFrac(2, 7); [c, d] = properFrac(2, 9); p = b * d - a * d - c * b; q = b * d; } while (d === b || p <= 0);
    const g = gcd(p, q); p /= g; q /= g;
    let k = 2; while (q * k < 60) k++;
    k += R(0, 6);
    const T = q * k, car = p * k;
    return {
      q: EQ([`In a survey, ${fr(a, b)} of the students walk to school and ${fr(c, d)} of them come by bus.`, 'The rest come by car.', `${car} students come by car.`, 'How many students took part in the survey?']),
      a: EA(`${T} students`, [`1 ${M} ${fr(a, b)} ${M} ${fr(c, d)} = ${fr(p, q)}`, `${fr(p, q)} of the students = ${car}`, `${car} ${DIV} ${p} ${TIMES} ${q} = ${T}`]),
    };
  });

  exam('mulFrac', () => {
    const [b, d] = pick([[2, 4], [2, 5], [4, 5], [5, 8], [2, 10], [4, 10], [5, 10], [4, 2], [8, 5], [10, 4], [5, 4]]);
    let a, c;
    do { a = R(1, b - 1); } while (gcd(a, b) !== 1);
    do { c = R(1, d - 1); } while (gcd(c, d) !== 1);
    const ml = (1000 * a * c) / (b * d);
    return {
      q: EQ([`A jug contains ${fr(a, b)} of a litre of juice.`, `${who()} pours ${fr(c, d)} of the juice into a glass.`, 'How many millilitres of juice are in the glass?']),
      a: EA(`${num(ml)} ml`, [`${fr(c, d)} ${TIMES} ${fr(a, b)} = ${fr(a * c, b * d)} litre`, `${fr(a * c, b * d)} ${TIMES} 1000 = ${num(ml)} ml`]),
    };
  }, () => {
    const [a, b] = properFrac(2, 4), [c, d] = properFrac(2, 5), w1 = R(1, 4), w2 = R(2, 5), cost = R(3, 9) * 4;
    const P1 = w1 * b + a, P2 = w2 * d + c, aN = P1 * P2, aD = b * d;
    return {
      q: EQ([`A rectangular patio measures ${mixed(w1, a, b)} m by ${mixed(w2, c, d)} m.`, `Paving costs £${cost} per m².`, 'Work out the cost of paving the whole patio.']),
      a: EA(money((aN * cost) / aD), [`${fracHTML(P1, b)} ${TIMES} ${fracHTML(P2, d)} = ${frAns(aN, aD)} m²`, `${fr(aN, aD)} ${TIMES} ${cost} = ${money((aN * cost) / aD)}`]),
    };
  });

  exam('divFrac', () => {
    const b = pick([3, 4, 5, 8]); let a;
    do { a = R(1, b - 1); } while (gcd(a, b) !== 1);
    const W = R(2, 6), n = Math.floor((W * b) / a), left = W * b - n * a;
    return {
      q: EQ([`${who()} has ${W} m of ribbon.`, `Each bow needs ${fr(a, b)} m of ribbon.`, 'How many bows can be made, and how much ribbon is left over?']),
      a: EA(`${n} bows, ${left ? `${fr(left, b)} m` : 'no ribbon'} left over`, [`${W} ${DIV} ${fr(a, b)} = ${W} ${TIMES} ${fr(b, a)} = ${frAns(W * b, a)}`, `${n} whole bows`, `${W} ${M} ${n} ${TIMES} ${fr(a, b)} = ${left ? fr(left, b) : 0} m`]),
    };
  }, () => {
    const [a, b] = properFrac(2, 5), d = pick([2, 3, 4, 8]); let c;
    do { c = R(1, d - 1); } while (gcd(c, d) !== 1);
    const w = R(4, 9), TN = w * d + c, n = Math.floor((TN * b) / (d * a)), left = TN * b - n * a * d;
    return {
      q: EQ([`A bakery has ${mixed(w, c, d)} kg of flour.`, `The flour is put into bags that each hold ${fr(a, b)} kg.`, 'How many bags can be completely filled, and how much flour is left over?']),
      a: EA(`${n} bags, ${left ? `${fr(left, d * b)} kg` : 'no flour'} left over`, [`${fracHTML(TN, d)} ${DIV} ${fr(a, b)} = ${fracHTML(TN, d)} ${TIMES} ${fr(b, a)} = ${frAns(TN * b, d * a)}`, `${n} full bags`, `${fracHTML(TN, d)} ${M} ${n} ${TIMES} ${fr(a, b)} = ${left ? fr(left, d * b) : 0} kg`]),
    };
  });

  exam('mixedNum', () => {
    const [a, b] = properFrac(2, 6), [c, d] = properFrac(2, 6), w1 = R(1, 3), w2 = R(1, 3);
    const sN = (w1 * b + a) * d + (w2 * d + c) * b, sD = b * d;
    return {
      q: EQ([`${who()} walks ${mixed(w1, a, b)} km to the shop and then ${mixed(w2, c, d)} km to the park.`, 'The walk home is the same distance, along the same route.', 'How far is the walk there and back altogether?']),
      a: EA(`${frAns(2 * sN, sD)} km`, [`${mixed(w1, a, b)} + ${mixed(w2, c, d)} = ${frAns(sN, sD)} km`, `${TIMES} 2 = ${frAns(2 * sN, sD)} km`]),
    };
  }, () => {
    let a, b, c, d, e, f, w, w1, w2, left, cut;
    do {
      [a, b] = properFrac(2, 4); [c, d] = properFrac(2, 5); [e, f] = properFrac(2, 6);
      w = R(4, 8); w1 = R(1, 2); w2 = R(1, 2);
      cut = (w1 * b + a) * d + (w2 * d + c) * b;
      left = (w * f + e) * b * d - cut * f;
    } while (left <= 0);
    return {
      q: EQ([`A plank of wood is ${mixed(w, e, f)} m long.`, `Two pieces of length ${mixed(w1, a, b)} m and ${mixed(w2, c, d)} m are cut from it.`, 'How much of the plank is left? Give your answer as a mixed number.']),
      a: EA(`${frAns(left, b * d * f)} m`, [`${mixed(w1, a, b)} + ${mixed(w2, c, d)} = ${frAns(cut, b * d)} m`, `${mixed(w, e, f)} ${M} ${fr(cut, b * d)} = ${frAns(left, b * d * f)} m`]),
    };
  });

  exam('fracAmount', () => {
    let N, a, d, e, boys;
    do { [a, d] = properFrac(2, 5); e = pick([2, 3, 4]); N = d * R(3, 12); boys = N - (N * a) / d; }
    while (boys % e !== 0 || N > 36 || N < 15 || boys === 0);
    return {
      q: EQ([`There are ${N} students in a class.`, `${fr(a, d)} of the students are girls.`, `${fr(1, e)} of the boys wear glasses.`, 'How many boys wear glasses?']),
      a: EA(`${boys / e}`, [`girls: ${N} ${DIV} ${d} ${TIMES} ${a} = ${(N * a) / d}`, `boys: ${N} ${M} ${(N * a) / d} = ${boys}`, `${boys} ${DIV} ${e} = ${boys / e}`]),
    };
  }, () => {
    const [a, b] = properFrac(2, 5), [c, d] = properFrac(2, 5); let k = 1;
    while (b * d * k < 900) k++;
    k += R(0, 20);
    const E = b * d * k, rent = (E * a) / b, rem = E - rent, food = (rem * c) / d, n = who();
    return {
      q: EQ([`${n} earns ${money(E)} each month.`, `${fr(a, b)} of this is spent on rent.`, `${fr(c, d)} of what is left is spent on food.`, 'How much money is left after paying for rent and food?']),
      a: EA(money(rem - food), [`rent: ${money(E)} ${TIMES} ${fr(a, b)} = ${money(rent)}`, `left: ${money(rem)}`, `food: ${money(rem)} ${TIMES} ${fr(c, d)} = ${money(food)}`, `${money(rem)} ${M} ${money(food)} = ${money(rem - food)}`]),
    };
  });

  exam('fdp', () => {
    let vals;
    do {
      const d = pick([4, 5, 8, 20, 25]); let n;
      do { n = R(1, d - 1); } while (gcd(n, d) !== 1);
      const p = R(10, 90), d2 = R(10, 90), d1 = R(1, 9);
      vals = [{ v: n / d, s: fr(n, d) }, { v: p / 100, s: `${p}%` }, { v: d2 / 100, s: num(d2 / 100) }, { v: d1 / 10, s: num(d1 / 10) }];
    } while (vals.some((x, i) => vals.some((y, j) => i < j && Math.abs(x.v - y.v) < 0.01)));
    const sorted = vals.slice().sort((x, y) => x.v - y.v);
    return {
      q: EQ(['Write these numbers in order of size, starting with the smallest.', mx(shuffle(vals).map((x) => x.s).join(', &nbsp; '))]),
      a: EA(sorted.map((x) => x.s).join(', '), vals.map((x) => `${x.s} = ${num(x.v)}`)),
    };
  }, () => {
    let a, b, c, d, p1, p2;
    do {
      b = pick([20, 25, 40, 50, 80]); d = pick([20, 25, 40, 50, 80]);
      a = R(Math.ceil(b * 0.55), b - 1); c = R(Math.ceil(d * 0.55), d - 1);
      p1 = (a / b) * 100; p2 = (c / d) * 100;
    } while (b === d || Math.abs(p1 - p2) < 0.5);
    const n = who();
    return {
      q: EQ([`In a maths test, ${n} scored ${a} out of ${b}.`, `In a science test, ${n} scored ${c} out of ${d}.`, `In which test did ${n} do better? You must show your working.`]),
      a: EA(p1 > p2 ? 'Maths' : 'Science', [`Maths: ${a} ${DIV} ${b} ${TIMES} 100 = ${num(p1)}%`, `Science: ${c} ${DIV} ${d} ${TIMES} 100 = ${num(p2)}%`]),
    };
  });

  exam('negatives', () => {
    const t0 = -R(2, 9), r = R(8, 15), f = R(3, 12), mid1 = t0 + r;
    return {
      q: EQ([`At 6 am the temperature was ${num(t0)}°C.`, `By midday the temperature had risen by ${r} degrees.`, `By midnight it had fallen by ${f} degrees from the midday temperature.`, 'What was the temperature at midnight?']),
      a: EA(`${num(mid1 - f)}°C`, [`midday: ${num(t0)} + ${r} = ${num(mid1)}°C`, `midnight: ${num(mid1)} ${M} ${f} = ${num(mid1 - f)}°C`]),
    };
  }, () => {
    let a, b; do { a = -R(3, 15); b = R(1, 15); } while ((a + b) % 2 !== 0);
    const c1 = pick(['Oslo', 'Moscow', 'Helsinki', 'Reykjavik']), c2 = pick(['Cardiff', 'Swansea', 'Bristol', 'Newport']);
    return {
      q: EQ([`The temperature in ${c1} is ${num(a)}°C. The temperature in ${c2} is ${b}°C.`, '(a) Work out the difference between the two temperatures.', `(b) The temperature in Paris is exactly halfway between the temperatures in ${c1} and ${c2}. Work out the temperature in Paris.`]),
      a: EA(`(a) ${b - a} degrees &nbsp; (b) ${num((a + b) / 2)}°C`, [`${b} ${M} ${nb(a)} = ${b - a}`, `${b - a} ${DIV} 2 = ${(b - a) / 2}`, `${num(a)} + ${(b - a) / 2} = ${num((a + b) / 2)}`]),
    };
  });

  exam('bidmas', () => {
    const a = R(2, 9), b = R(2, 9), c = R(2, 9), n = who();
    return {
      q: EQ([`${n} says that ${mx(`${a} + ${b} ${TIMES} ${c} = ${(a + b) * c}`)}`, `Is ${n} correct? Explain your answer and give the correct value.`]),
      a: EA(`No. The answer is ${a + b * c}`, ['Multiplication must be done before addition.', `${b} ${TIMES} ${c} = ${b * c}`, `${a} + ${b * c} = ${a + b * c}`, `${n} worked out (${a} + ${b}) ${TIMES} ${c} instead.`]),
    };
  }, () => {
    for (;;) {
      const a = R(2, 9), b = R(2, 9), c = R(3, 9), d = R(1, c - 1);
      const opts = [[`(${a} + ${b}) ${TIMES} ${c} ${M} ${d}`, (a + b) * c - d], [`${a} + ${b} ${TIMES} (${c} ${M} ${d})`, a + b * (c - d)], [`(${a} + ${b}) ${TIMES} (${c} ${M} ${d})`, (a + b) * (c - d)]];
      const plain = a + b * c - d, k = R(0, 2), tv = opts[k][1];
      if (tv === plain || opts.some((o, j) => j !== k && o[1] === tv)) continue;
      return {
        q: EQ(['Insert brackets to make each side equal.', mx(`${a} + ${b} ${TIMES} ${c} ${M} ${d} = ${tv}`), 'Show that your answer is correct.']),
        a: EA(`${opts[k][0]} = ${tv}`, [`Without brackets the value is ${plain}.`, ...opts.map((o) => `${o[0]} = ${o[1]}`)]),
      };
    }
  });

  exam('hcfLcm', () => {
    let p, q;
    do { p = pick([6, 8, 9, 10, 12, 15, 16, 18, 20]); q = pick([6, 8, 9, 10, 12, 15, 16, 18, 20, 24]); }
    while (p === q || lcm(p, q) > 120 || lcm(p, q) === Math.max(p, q));
    const start = R(7, 10) * 60 + pick([0, 15, 30, 45]), Lm = lcm(p, q);
    return {
      q: EQ([`Buses to Cardiff leave a bus station every ${p} minutes.`, `Buses to Swansea leave the same bus station every ${q} minutes.`, `A bus to each city leaves at ${clock(start)}.`, 'When will buses to both cities next leave at the same time?']),
      a: EA(clock(start + Lm), [`LCM of ${p} and ${q} = ${Lm} minutes`, `${clock(start)} + ${Lm} minutes = ${clock(start + Lm)}`]),
    };
  }, () => {
    let p, q;
    do { p = pick([6, 8, 10, 12, 15, 16, 18, 20, 24]); q = pick([6, 8, 10, 12, 15, 16, 18, 20, 24]); }
    while (p === q || lcm(p, q) > 240 || lcm(p, q) === Math.max(p, q));
    const Lm = lcm(p, q);
    return {
      q: EQ([`Sausages are sold in packs of ${p}. Bread rolls are sold in packs of ${q}.`, `${who()} wants to buy exactly the same number of sausages and bread rolls.`, 'What is the smallest number of packs of each that can be bought?']),
      a: EA(`${Lm / p} packs of sausages, ${Lm / q} packs of rolls`, [`LCM of ${p} and ${q} = ${Lm}`, `${Lm} ${DIV} ${p} = ${Lm / p}`, `${Lm} ${DIV} ${q} = ${Lm / q}`]),
    };
  });

  const indexForm = (counts) => Object.keys(counts).map(Number).filter((p) => counts[p]).sort((a, b) => a - b)
    .map((p) => (counts[p] > 1 ? `${p}<sup>${counts[p]}</sup>` : `${p}`)).join(` ${TIMES} `);
  exam('primeFactors', () => {
    let fs, N;
    do {
      fs = []; const k = R(4, 6);
      for (let i = 0; i < k; i++) fs.push(pick([2, 2, 2, 3, 3, 3, 5, 5, 7]));
      N = fs.reduce((a, b) => a * b, 1);
    } while (N < 100 || N > 1000);
    const counts = {}; fs.forEach((p) => { counts[p] = (counts[p] || 0) + 1; });
    const steps = []; let v = N;
    fs.slice().sort((a, b) => a - b).forEach((p) => { steps.push(`${v} ${DIV} ${p} = ${v / p}`); v /= p; });
    return {
      q: EQ([`Write ${N} as a product of its prime factors.`, 'Give your answer in index form.']),
      a: EA(`${N} = ${indexForm(counts)}`, steps),
    };
  }, () => {
    const primes = [2, 3, 5, 7], val = (e) => primes.reduce((s, p, i) => s * p ** e[i], 1);
    let ea, eb;
    do { ea = primes.map(() => R(0, 3)); eb = primes.map(() => R(0, 3)); }
    while (ea.filter(Boolean).length < 2 || eb.filter(Boolean).length < 2 || !primes.some((_, i) => ea[i] && eb[i])
      || val(ea) > 5000 || val(eb) > 5000 || ea.join() === eb.join());
    const toC = (e) => Object.fromEntries(primes.map((p, i) => [p, e[i]]));
    const mn = primes.map((_, i) => Math.min(ea[i], eb[i])), mxE = primes.map((_, i) => Math.max(ea[i], eb[i]));
    return {
      q: EQ([`${mx(`A = ${indexForm(toC(ea))}`)} &nbsp; and &nbsp; ${mx(`B = ${indexForm(toC(eb))}`)}`, 'Find the highest common factor (HCF) and the lowest common multiple (LCM) of A and B.']),
      a: EA(`HCF = ${num(val(mn))}, LCM = ${num(val(mxE))}`, [`HCF = ${indexForm(toC(mn))} = ${num(val(mn))}`, `LCM = ${indexForm(toC(mxE))} = ${num(val(mxE))}`]),
    };
  });

  exam('rounding', () => {
    let A1, B1, C1;
    do { A1 = R(2, 9) * 10; B1 = R(2, 9); C1 = R(2, 9); } while ((A1 * B1) % C1 !== 0);
    let nA; do { nA = R(-40, 40); } while (nA === 0);
    const A = (A1 + nA / 10).toFixed(1), B = (B1 + RNZ(-35, 35) / 100).toFixed(2), C = (C1 + RNZ(-30, 30) / 100).toFixed(2);
    return {
      q: EQ(['Use approximations to estimate the value of', mx(fracHTML(`${A} ${TIMES} ${B}`, C)), 'You must show all your working.']),
      a: EA(`${(A1 * B1) / C1}`, [`${A} ≈ ${A1}, &nbsp;${B} ≈ ${B1}, &nbsp;${C} ≈ ${C1}`, `${fracHTML(`${A1} ${TIMES} ${B1}`, C1)} = ${fracHTML(A1 * B1, C1)} = ${(A1 * B1) / C1}`]),
    };
  }, () => {
    const A1 = R(2, 9) * 100, B1 = R(2, 9), C1 = pick([0.2, 0.5]);
    let nA; do { nA = R(-450, 450); } while (nA === 0);
    const A = (A1 + nA / 10).toFixed(1), B = (B1 + RNZ(-35, 35) / 100).toFixed(2), C = (C1 + RNZ(-4, 4) / 100).toFixed(2);
    const est = Math.round((A1 * B1) / C1);
    return {
      q: EQ(['Use approximations to estimate the value of', mx(fracHTML(`${A} ${TIMES} ${B}`, C)), 'You must show all your working.']),
      a: EA(num(est), [`${A} ≈ ${A1}, &nbsp;${B} ≈ ${B1}, &nbsp;${C} ≈ ${C1}`, `${A1} ${TIMES} ${B1} = ${A1 * B1}`, `${A1 * B1} ${DIV} ${C1} = ${num(est)}`]),
    };
  });

  exam('errorIntervals', () => {
    const l = R(5, 20), w = R(3, l - 1), small = 2 * (l - 0.5 + w - 0.5);
    return {
      q: EQ([`A rectangle has length ${l} cm and width ${w} cm.`, 'Both measurements are correct to the nearest centimetre.', 'Work out the smallest possible perimeter of the rectangle.']),
      a: EA(`${num(small)} cm`, [`lower bounds: ${num(l - 0.5)} cm and ${num(w - 0.5)} cm`, `2 ${TIMES} (${num(l - 0.5)} + ${num(w - 0.5)}) = ${num(small)} cm`]),
    };
  }, () => {
    const d = R(8, 30) * 10, t = R(15, 40) / 10, ub = (d + 5) / (t - 0.05);
    return {
      q: EQ([`A car travels ${d} km, correct to the nearest 10 km.`, `The journey takes ${num(t)} hours, correct to the nearest 0.1 hour.`, 'Work out the upper bound for the average speed of the car. Give your answer to 2 decimal places.']),
      a: EA(`${dp(ub, 2)} km/h`, [`upper bound of distance = ${d + 5} km`, `lower bound of time = ${num(t - 0.05)} h`, `${d + 5} ${DIV} ${num(t - 0.05)} = ${dp(ub, 2)} km/h`]),
    };
  });

  exam('standardForm', () => {
    const m1 = R(11, 99) / 10, m2 = R(11, 99) / 10, diff = (Math.round(m1 * 100) - Math.round(m2 * 10)) * 1e5;
    return {
      q: EQ([`The population of country P is ${num(m1)} ${TIMES} 10<sup>7</sup>.`, `The population of country Q is ${num(m2)} ${TIMES} 10<sup>6</sup>.`, 'How many more people live in country P than in country Q? Give your answer in standard form.']),
      a: EA(sfOf(diff), [`${num(m1)} ${TIMES} 10<sup>7</sup> = ${num(m1 * 1e7)}`, `${num(m2)} ${TIMES} 10<sup>6</sup> = ${num(m2 * 1e6)}`, `difference = ${num(diff)}`]),
    };
  }, () => {
    const a = pick([2, 2.5, 4, 5, 8]), c = pick([1.5, 2, 3, 4, 5, 6]), p = R(6, 8), len = c * a;
    return {
      q: EQ([`A bacterium is ${num(a)} ${TIMES} 10<sup>${M}${p}</sup> m long.`, `How many of these bacteria, placed end to end, would make a line ${num(len)} cm long?`, 'Give your answer in standard form.']),
      a: EA(`${num(c)} ${TIMES} 10<sup>${p - 2}</sup>`, [`${num(len)} cm = ${sfOf(len / 100)} m`, `${sfOf(len / 100)} ${DIV} (${num(a)} ${TIMES} 10<sup>${M}${p}</sup>) = ${num(c)} ${TIMES} 10<sup>${p - 2}</sup>`]),
    };
  });

  exam('sfCalc', () => {
    const r = R(2, 9), d = pick([20, 25, 30, 40, 50, 60]);
    return {
      q: EQ([`A factory makes ${r} ${TIMES} 10<sup>4</sup> bolts each day.`, `How many bolts does it make in ${d} days?`, 'Give your answer in standard form.']),
      a: EA(sfOf(r * d * 1e4), [`${r} ${TIMES} ${d} = ${r * d}`, `${r * d} ${TIMES} 10<sup>4</sup> = ${sfOf(r * d * 1e4)}`]),
    };
  }, () => {
    const D = R(11, 99) / 10, p = pick([8, 9]), sec = (D * 10 ** p) / 3e5;
    return {
      q: EQ([`The distance from the Sun to a planet is ${num(D)} ${TIMES} 10<sup>${p}</sup> km.`, `Light travels at 3 ${TIMES} 10<sup>5</sup> km per second.`, 'How many minutes does light take to travel from the Sun to the planet? Give your answer to 1 decimal place.']),
      a: EA(`${dp(sec / 60, 1)} minutes`, ['time = distance ÷ speed', `${num(D)} ${TIMES} 10<sup>${p}</sup> ${DIV} (3 ${TIMES} 10<sup>5</sup>) = ${dp(sec, 1)} seconds`, `${dp(sec, 1)} ${DIV} 60 = ${dp(sec / 60, 1)} minutes`]),
    };
  });

  exam('indexNumbers', () => {
    const k = pick([2, 3, 5]); let a, b, c, e;
    do { a = R(2, 8); b = R(2, 8); c = R(2, 9); e = a + b - c; } while (e < 2 || k ** e > 1000);
    return {
      q: EQ([`Write ${mx(`${k}<sup>${a}</sup> ${TIMES} ${k}<sup>${b}</sup> ${DIV} ${k}<sup>${c}</sup>`)} as a single power of ${k}.`, 'Hence work out its value.']),
      a: EA(`${k}<sup>${e}</sup> = ${num(k ** e)}`, [`${a} + ${b} ${M} ${c} = ${e}`, `${k}<sup>${e}</sup> = ${num(k ** e)}`]),
    };
  }, () => {
    const r = pick([2, 3]), p = r === 2 ? pick([1, 3]) : pick([1, 2]); let k1, k2;
    do { k1 = R(2, r === 2 ? 6 : 4); k2 = R(2, r === 2 ? 7 : 5); } while (gcd(k1, k2) !== 1 || k1 ** p > 400 || k2 ** p > 400);
    const A = k1 ** r, B = k2 ** r;
    return {
      q: EQ(['Work out the exact value of', mx(`(${fracHTML(A, B)})<sup>${M}${p}/${r}</sup>`), 'Give your answer as a fraction.']),
      a: EA(frAns(k2 ** p, k1 ** p), [`negative power: (${fracHTML(B, A)})<sup>${p}/${r}</sup>`, `${r === 2 ? 'square' : 'cube'} root: ${fracHTML(k2, k1)}`, p > 1 ? `power ${p}: ${fr(k2 ** p, k1 ** p)}` : '']),
    };
  });

  exam('surds', () => {
    const s = pick([2, 3, 5, 6, 7]); let u, v;
    do { u = R(1, 5); v = R(1, 5); } while (u === v || u * u * s > 200 || v * v * s > 200);
    return {
      q: EQ([`A rectangle has length ${surd(u * u * s)} cm and width ${surd(v * v * s)} cm.`, '(a) Work out the area of the rectangle.', '(b) Work out the perimeter, giving your answer in its simplest surd form.']),
      a: EA(`(a) ${s * u * v} cm² &nbsp; (b) ${2 * (u + v)}${surd(s)} cm`, [`${surd(u * u * s)} = ${co(u)}${surd(s)}, &nbsp;${surd(v * v * s)} = ${co(v)}${surd(s)}`, `area = ${co(u * v)}${surd(s)} ${TIMES} ${surd(s)} = ${s * u * v}`, `perimeter = 2(${u + v}${surd(s)}) = ${2 * (u + v)}${surd(s)}`]),
    };
  }, () => {
    if (chance(0.5)) {
      const s = pick([2, 3, 5, 6, 7]), m = R(2, 6), t = R(2, 5);
      return {
        q: EQ(['Simplify', mx(`${fracHTML(s * m, surd(s))} + ${surd(s * t * t)}`), `Give your answer in the form ${it('a')}${surd(it('b'))}, where ${it('a')} and ${it('b')} are integers.`]),
        a: EA(`${m + t}${surd(s)}`, [`${fracHTML(s * m, surd(s))} = ${fracHTML(`${s * m}${surd(s)}`, s)} = ${m}${surd(s)}`, `${surd(s * t * t)} = ${t}${surd(s)}`, `${m}${surd(s)} + ${t}${surd(s)} = ${m + t}${surd(s)}`]),
      };
    }
    const a = R(2, 7), b = pick([2, 3, 5, 6, 7]);
    return {
      q: EQ(['Expand and simplify', mx(sq(`(${a} + ${surd(b)})`)), `Give your answer in the form ${it('p')} + ${it('q')}${surd(b)}.`]),
      a: EA(`${a * a + b} + ${2 * a}${surd(b)}`, [`(${a} + ${surd(b)})(${a} + ${surd(b)}) = ${a * a} + ${a}${surd(b)} + ${a}${surd(b)} + ${b}`, `= ${a * a + b} + ${2 * a}${surd(b)}`]),
    };
  });

  // ===================== ALGEBRA =====================
  function triSides(xMin) {
    let s, x;
    do {
      s = [0, 1, 2].map(() => [R(1, 5), RNZ(-6, 9)]);
      x = R(xMin, xMin + 5);
    } while (s.some(([a, b]) => a * x + b <= 0));
    return { s, x };
  }
  exam('collectLike', () => {
    const { s, x } = triSides(3);
    const A = sum(s.map((t) => t[0])), B = sum(s.map((t) => t[1]));
    return {
      q: EQ(['The lengths of the sides of a triangle, in centimetres, are', mx(s.map(([a, b]) => `(${poly([[a, X], [b, '']])})`).join(', &nbsp;')), '(a) Write an expression for the perimeter. Give your answer in its simplest form.', `(b) Work out the perimeter when ${X} = ${x}.`]),
      a: EA(`(a) ${poly([[A, X], [B, '']])} &nbsp; (b) ${A * x + B} cm`, [`${X} terms: ${s.map((t) => t[0]).join(' + ')} = ${A}${X}`, `numbers: ${s.map((t) => num(t[1])).join(', ')} → ${num(B)}`, `${A} ${TIMES} ${x} ${B < 0 ? M : '+'} ${Math.abs(B)} = ${A * x + B}`]),
    };
  }, () => {
    const { s, x } = triSides(4);
    const A = sum(s.map((t) => t[0])), B = sum(s.map((t) => t[1])), P = A * x + B;
    const lens = s.map(([a, b]) => a * x + b);
    return {
      q: EQ(['The lengths of the sides of a triangle, in centimetres, are', mx(s.map(([a, b]) => `(${poly([[a, X], [b, '']])})`).join(', &nbsp;')), `The perimeter of the triangle is ${P} cm.`, 'Work out the length of the longest side.']),
      a: EA(`${Math.max(...lens)} cm`, [`${poly([[A, X], [B, '']])} = ${P}`, `${A}${X} = ${P - B}, so ${X} = ${x}`, `sides: ${lens.join(', ')} cm`]),
    };
  });

  exam('substitution', () => {
    const c1 = pick([30, 40]), c2 = pick([20, 25, 30]), m = pick([2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6]), T = c1 * m + c2;
    const ready = R(34, 39) * 30;
    return {
      q: EQ(['The time, T minutes, needed to cook a turkey is given by the formula', mx(`${it('T')} = ${c1}${it('w')} + ${c2}`), `where ${it('w')} is the weight of the turkey in kilograms.`, `A ${num(m)} kg turkey must be cooked by ${clock(ready)}. What is the latest time it can go into the oven?`]),
      a: EA(clock(ready - T), [`${it('T')} = ${c1} ${TIMES} ${num(m)} + ${c2} = ${T} minutes = ${hrsStr(T / 60)}`, `${clock(ready)} ${M} ${hrsStr(T / 60)} = ${clock(ready - T)}`]),
    };
  }, () => {
    const u = R(2, 15), t = R(2, 8), a = RNZ(-4, 6), s = u * t + (a * t * t) / 2;
    return {
      q: EQ(['The distance, s metres, travelled by an object is given by', mx(`${it('s')} = ${it('ut')} + ${fracHTML(1, 2)}${it('at')}<sup>2</sup>`), `Work out the value of ${it('s')} when ${it('u')} = ${u}, ${it('a')} = ${num(a)} and ${it('t')} = ${t}.`]),
      a: EA(`${it('s')} = ${num(s)}`, [`${it('ut')} = ${u} ${TIMES} ${t} = ${u * t}`, `${fracHTML(1, 2)} ${TIMES} ${nb(a)} ${TIMES} ${t}<sup>2</sup> = ${num((a * t * t) / 2)}`, `${u * t} + ${nb((a * t * t) / 2)} = ${num(s)}`]),
    };
  });

  exam('expandSingle', () => {
    const A = R(2, 4), C = R(2, 5), c = R(2, 6);
    return {
      q: EQ([`At a cinema, an adult ticket costs £${X} and a child ticket costs £(${X} ${M} ${c}).`, `${who()} buys ${A} adult tickets and ${C} child tickets.`, 'Write an expression, in its simplest form, for the total cost in pounds.']),
      a: EA(`£(${poly([[A + C, X], [-C * c, '']])})`, [`${A}${X} + ${C}(${X} ${M} ${c})`, `= ${A}${X} + ${C}${X} ${M} ${C * c}`, `= ${poly([[A + C, X], [-C * c, '']])}`]),
    };
  }, () => {
    let k, a, b, m, c, d, p;
    do { k = R(2, 6); a = R(1, 5); b = RNZ(-9, 9); m = R(2, 5); c = R(1, 5); d = RNZ(-9, 9); p = k * a - m * c; } while (p === 0);
    const q = k * b + m * d, target = poly([[p, X], [q, '']]);
    return {
      q: EQ(['Show that', mx(`${k}(${poly([[a, X], [b, '']])}) ${M} ${m}(${poly([[c, X], [-d, '']])})`), `simplifies to ${mx(target)}.`]),
      a: EA('Shown', [`${k}(${poly([[a, X], [b, '']])}) = ${poly([[k * a, X], [k * b, '']])}`, `${M}${m}(${poly([[c, X], [-d, '']])}) = ${poly([[-m * c, X], [m * d, '']])}`, `${poly([[k * a, X], [k * b, ''], [-m * c, X], [m * d, '']])} = ${target}`]),
    };
  });

  exam('expandDouble', () => {
    const a = R(1, 9), b = R(1, 9);
    const target = poly([[1, sq(X)], [a + b, X], [a * b, '']]);
    return {
      q: EQ([`A rectangle has length (${X} + ${a}) cm and width (${X} + ${b}) cm.`, `Show that the area of the rectangle is (${target}) cm².`]),
      a: EA('Shown', [`area = (${X} + ${a})(${X} + ${b})`, `= ${sq(X)} + ${b}${X} + ${a}${X} + ${a * b}`, `= ${target}`]),
    };
  }, () => {
    const a = RNZ(-5, 5), b = RNZ(-5, 5), c = RNZ(-5, 5);
    const f = (k) => `(${poly([[1, X], [k, '']])})`;
    const two = [[1, sq(X)], [a + b, X], [a * b, '']];
    return {
      q: EQ(['Expand and simplify', mx(`${f(a)}${f(b)}${f(c)}`)]),
      a: EA(poly([[1, `${X}<sup>3</sup>`], [a + b + c, sq(X)], [a * b + b * c + c * a, X], [a * b * c, '']]), [`${f(a)}${f(b)} = ${poly(two)}`, `(${poly(two)})${f(c)}`, `= ${poly([[1, `${X}<sup>3</sup>`], [c, sq(X)], [a + b, sq(X)], [(a + b) * c, X], [a * b, X], [a * b * c, '']])}`]),
    };
  });

  exam('factoriseSingle', () => {
    let h, b, c;
    do { h = R(2, 9); b = R(1, 6); c = R(1, 9); } while (gcd(b, c) !== 1);
    return {
      q: EQ([`The area of a rectangle is (${poly([[h * b, X], [h * c, '']])}) cm².`, `The width of the rectangle is ${h} cm.`, '(a) Find an expression for the length.', '(b) Find an expression for the perimeter, in its simplest form.']),
      a: EA(`(a) (${poly([[b, X], [c, '']])}) cm &nbsp; (b) (${poly([[2 * b, X], [2 * c + 2 * h, '']])}) cm`, [`${poly([[h * b, X], [h * c, '']])} = ${h}(${poly([[b, X], [c, '']])})`, `perimeter = 2(${poly([[b, X], [c, '']])}) + 2 ${TIMES} ${h}`]),
    };
  }, () => {
    let h, p, q, r;
    do { h = R(2, 9); p = R(1, 6); q = RNZ(-6, 6); r = RNZ(-6, 6); } while (gcd(gcd(p, Math.abs(q)), Math.abs(r)) !== 1);
    const XY = `${X}${Y}`;
    return {
      q: EQ(['Factorise fully', mx(poly([[h * p, `${sq(X)}${Y}`], [h * q, `${X}${sq(Y)}`], [h * r, XY]]))]),
      a: EA(`${h}${XY}(${poly([[p, X], [q, Y], [r, '']])})`, [`common factor of ${h * p}, ${Math.abs(h * q)} and ${Math.abs(h * r)} is ${h}`, `each term contains ${XY}`]),
    };
  });

  exam('factoriseQuad', () => {
    let a, b; do { a = R(1, 9); b = R(1, 9); } while (a === b);
    return {
      q: EQ([`The area of a rectangle is (${poly([[1, sq(X)], [a + b, X], [a * b, '']])}) cm².`, `One side of the rectangle is (${X} + ${a}) cm.`, 'Find an expression for the length of the other side.', `Work out the area when ${X} = 5.`]),
      a: EA(`(${X} + ${b}) cm; ${(5 + a) * (5 + b)} cm²`, [`${poly([[1, sq(X)], [a + b, X], [a * b, '']])} = (${X} + ${a})(${X} + ${b})`, `area = ${5 + a} ${TIMES} ${5 + b} = ${(5 + a) * (5 + b)}`]),
    };
  }, () => {
    let a, b; do { a = R(1, 9); b = RNZ(-9, 9); } while (b === a || b === -a);
    const f = (k) => `(${poly([[1, X], [k, '']])})`;
    return {
      q: EQ(['Simplify fully', mx(fracHTML(poly([[1, sq(X)], [a + b, X], [a * b, '']]), poly([[1, sq(X)], [-a * a, '']])))]),
      a: EA(fracHTML(poly([[1, X], [b, '']]), poly([[1, X], [-a, '']])), [`numerator = ${f(a)}${f(b)}`, `denominator = ${f(a)}${f(-a)}`, `cancel ${f(a)}`]),
    };
  });

  exam('solveLinear', () => {
    const n0 = R(3, 20), k = R(2, 9), c = RNZ(-15, 15), res = n0 * k + c, n = who();
    return {
      q: EQ([`${n} thinks of a number.`, `${n} multiplies it by ${k} and then ${c > 0 ? `adds ${c}` : `subtracts ${-c}`}.`, `The answer is ${res}.`, `What number did ${n} think of?`]),
      a: EA(`${n0}`, [`${k}${it('n')} ${c > 0 ? '+' : M} ${Math.abs(c)} = ${res}`, `${k}${it('n')} = ${res - c}`, `${it('n')} = ${n0}`]),
    };
  }, () => {
    let x, p, q, r, ang;
    do {
      x = R(25, 45); p = R(5, 40); q = R(5, 40); r = 360 - 7 * x - p + q;
      ang = [x, 2 * x + p, 3 * x - q, x + r];
    } while (r <= 0 || ang.some((a) => a <= 10 || a >= 180));
    return {
      q: EQ(['The angles of a quadrilateral, in degrees, are', mx(`${X}, &nbsp;${poly([[2, X], [p, '']])}, &nbsp;${poly([[3, X], [-q, '']])} &nbsp;and&nbsp; ${poly([[1, X], [r, '']])}`), 'Work out the size of the largest angle.']),
      a: EA(`${Math.max(...ang)}°`, [`${poly([[7, X], [p - q + r, '']])} = 360`, `7${X} = ${360 - (p - q + r)}, &nbsp;${X} = ${x}`, `angles: ${ang.join('°, ')}°`]),
    };
  });

  exam('solveBothSides', () => {
    let a, c; do { a = R(3, 8); c = R(1, 5); } while (c >= a);
    const x = R(4, 15), b = R(1, 12), d = (a - c) * x + b, [n1, n2] = shuffle(NAMES).slice(0, 2);
    return {
      q: EQ([`${n1} has ${a} full bags of sweets and ${b} loose sweets.`, `${n2} has ${c} full bags of sweets and ${d} loose sweets.`, `Every bag contains the same number of sweets, ${X}. ${n1} and ${n2} have the same number of sweets.`, 'How many sweets are in each bag?']),
      a: EA(`${x} sweets`, [`${a}${X} + ${b} = ${c}${X} + ${d}`, `${a - c}${X} = ${d - b}`, `${X} = ${x}`]),
    };
  }, () => {
    let m, n, x, p, q;
    do { m = R(2, 6); n = R(2, 6); x = RNZ(-6, 12); p = RNZ(-9, 9); q = x - (n * (x + p)) / m; }
    while (m === n || !Number.isInteger(q) || q === 0);
    return {
      q: EQ(['Solve', mx(`${fracHTML(poly([[1, X], [p, '']]), m)} = ${fracHTML(poly([[1, X], [-q, '']]), n)}`)]),
      a: EA(`${X} = ${num(x)}`, [`${n}(${poly([[1, X], [p, '']])}) = ${m}(${poly([[1, X], [-q, '']])})`, `${poly([[n, X], [n * p, '']])} = ${poly([[m, X], [-m * q, '']])}`, `${poly([[n - m, X]])} = ${num(-m * q - n * p)}`]),
    };
  });

  exam('inequalities', () => {
    const f = R(2, 5), p = pick([1.5, 2, 2.5, 3]), B = R(15, 40), miles = Math.floor((B - f) / p + 1e-9);
    return {
      q: EQ([`A taxi company charges £${f} plus ${money(p)} for each mile.`, `${who()} has £${B}.`, 'What is the greatest number of whole miles that can be travelled?']),
      a: EA(`${miles} miles`, [`${f} + ${num(p)}${it('m')} ${LE} ${B}`, `${num(p)}${it('m')} ${LE} ${B - f}`, `${it('m')} ${LE} ${dp((B - f) / p, 2)}, so ${miles} whole miles`]),
    };
  }, () => {
    let b, c, a, d, ints;
    do {
      b = R(2, 5); c = RNZ(-9, 9); a = R(-12, 8); d = a + R(6, 20);
      const lo = (a - c) / b, hi = (d - c) / b;
      ints = []; for (let n = Math.floor(lo) + 1; n <= Math.floor(hi); n++) ints.push(n);
    } while (ints.length < 2 || ints.length > 6);
    return {
      q: EQ([`${X} is an integer.`, mx(`${num(a)} &lt; ${poly([[b, X], [c, '']])} ${LE} ${num(d)}`), `Find all the possible values of ${X}.`]),
      a: EA(ints.map(num).join(', '), [`subtract ${nb(c)}: ${num(a - c)} &lt; ${b}${X} ${LE} ${num(d - c)}`, `divide by ${b}: ${dp((a - c) / b, 2)} &lt; ${X} ${LE} ${dp((d - c) / b, 2)}`]),
    };
  });

  exam('rearrange', () => {
    const f = R(10, 30), p = R(3, 12), h = R(2, 9), C = f + p * h, H = it('h'), Cc = it('C');
    return {
      q: EQ([`The cost, £${Cc}, of hiring a bike for ${H} hours is given by`, mx(`${Cc} = ${f} + ${p}${H}`), `(a) Make ${H} the subject of the formula.`, `(b) ${who()} paid £${C}. For how many hours was the bike hired?`]),
      a: EA(`(a) ${H} = ${fracHTML(`${Cc} ${M} ${f}`, p)} &nbsp; (b) ${h} hours`, [`${Cc} ${M} ${f} = ${p}${H}`, `(${C} ${M} ${f}) ${DIV} ${p} = ${h}`]),
    };
  }, () => {
    const a = R(1, 9), b = R(1, 9);
    return {
      q: EQ([`Make ${X} the subject of`, mx(`${Y} = ${fracHTML(`${X} + ${a}`, `${X} ${M} ${b}`)}`)]),
      a: EA(`${X} = ${fracHTML(`${b}${Y} + ${a}`, `${Y} ${M} 1`)}`, [`${Y}(${X} ${M} ${b}) = ${X} + ${a}`, `${X}${Y} ${M} ${b}${Y} = ${X} + ${a}`, `${X}${Y} ${M} ${X} = ${b}${Y} + ${a}`, `${X}(${Y} ${M} 1) = ${b}${Y} + ${a}`]),
    };
  });

  exam('nthTerm', () => {
    const d = R(2, 6), a = R(d + 1, d + 8), N = it('n');
    const terms = [0, 1, 2, 3].map((i) => a + i * d), k = R(15, 40), isTerm = chance(0.5);
    const target = a + d * (k - 1) + (isTerm ? 0 : R(1, d - 1));
    const nth = poly([[d, N], [a - d, '']]), pos = (target - (a - d)) / d;
    return {
      q: EQ(['Here are the first four terms of a sequence.', mx(`${terms.join(', &nbsp;')}, …`), `(a) Write down an expression for the ${N}th term.`, `(b) Is ${target} a term in this sequence? Explain your answer.`]),
      a: EA(`(a) ${nth} &nbsp; (b) ${isTerm ? `Yes, it is term ${k}` : 'No'}`, [`difference = ${d}`, `${nth} = ${target} → ${N} = ${isTerm ? pos : `${dp(pos, 2)}, not a whole number`}`]),
    };
  }, () => {
    const a = pick([1, 1, 2, 3]), b = RNZ(-5, 5), c = R(-6, 6), N = it('n');
    const t = [1, 2, 3, 4, 5].map((n) => a * n * n + b * n + c);
    return {
      q: EQ(['Here are the first five terms of a quadratic sequence.', mx(`${t.map(num).join(', &nbsp;')}, …`), `Find an expression for the ${N}th term.`]),
      a: EA(poly([[a, sq(N)], [b, N], [c, '']]), [`second difference = ${2 * a}, so ${co(a)}${sq(N)}`, `subtract ${co(a)}${sq(N)}: ${[1, 2, 3, 4, 5].map((n) => num(b * n + c)).join(', ')}`, `this linear part is ${poly([[b, N], [c, '']])}`]),
    };
  });

  exam('straightLines', () => {
    const m = RNZ(-4, 4), c = R(-6, 8), p = R(1, 4), q = m * p + c;
    return {
      q: EQ([`A straight line passes through the points (0, ${num(c)}) and (${p}, ${num(q)}).`, 'Find the equation of the line.']),
      a: EA(`${Y} = ${poly([[m, X], [c, '']])}`, [`gradient = ${fracHTML(`${num(q)} ${M} ${nb(c)}`, `${p} ${M} 0`)} = ${num(m)}`, `${Y}-intercept = ${num(c)}`]),
    };
  }, () => {
    const m = pick([2, -2, 3, -3, 4, -4, 5]), c1 = RNZ(-6, 6), p = m * R(-2, 3), q = R(-6, 8), c = q + p / m;
    const g = `${m > 0 ? M : ''}${fracHTML(1, Math.abs(m))}`;
    return {
      q: EQ([`Line L has equation ${mx(`${Y} = ${poly([[m, X], [c1, '']])}`)}`, `Find the equation of the line that is perpendicular to L and passes through the point (${num(p)}, ${num(q)}).`]),
      a: EA(`${Y} = ${g}${X}${c ? signed(c) : ''}`, [`perpendicular gradient = ${g}`, `${num(q)} = ${g} ${TIMES} ${nb(p)} + ${it('c')}`, `${it('c')} = ${num(c)}`]),
    };
  });

  exam('indexLaws', () => {
    const a = R(2, 6), b = R(2, 6), p = R(2, 7), q = R(1, 5), r = R(2, 6), s = R(1, 4);
    const pw2 = (v, e) => (e === 1 ? v : `${v}<sup>${e}</sup>`);
    return {
      q: EQ(['Simplify fully', mx(`(${a}${pw2(X, p)}${pw2(Y, q)})(${b}${pw2(X, r)}${pw2(Y, s)})`)]),
      a: EA(`${a * b}${pw2(X, p + r)}${pw2(Y, q + s)}`, [`${a} ${TIMES} ${b} = ${a * b}`, `${X}: ${p} + ${r} = ${p + r}`, `${Y}: ${q} + ${s} = ${q + s}`]),
    };
  }, () => {
    const k = R(2, 4), n = R(2, 3), p = R(2, 5), q = R(1, 4);
    const divs = []; for (let d = 2; d <= k ** n; d++) if (k ** n % d === 0) divs.push(d);
    const m = pick(divs), r = R(1, p * n - 1), s = R(1, q * n);
    const pw2 = (v, e) => (e === 0 ? '' : e === 1 ? v : `${v}<sup>${e}</sup>`);
    const coef = k ** n / m;
    return {
      q: EQ(['Simplify fully', mx(fracHTML(`(${k}${pw2(X, p)}${pw2(Y, q)})<sup>${n}</sup>`, `${m}${pw2(X, r)}${pw2(Y, s)}`))]),
      a: EA(`${co(coef)}${pw2(X, p * n - r)}${pw2(Y, q * n - s)}` || '1', [`numerator = ${k ** n}${pw2(X, p * n)}${pw2(Y, q * n)}`, `${k ** n} ${DIV} ${m} = ${coef}; &nbsp;${X}: ${p * n} ${M} ${r}; &nbsp;${Y}: ${q * n} ${M} ${s}`]),
    };
  });

  exam('solveQuad', () => {
    const r = R(3, 12), k = R(1, 6), A = r * (r + k);
    return {
      q: EQ([`A rectangle has width ${X} cm and length (${X} + ${k}) cm.`, `The area of the rectangle is ${A} cm².`, `Show that ${mx(`${poly([[1, sq(X)], [k, X], [-A, '']])} = 0`)} and solve it to find the length of the rectangle.`]),
      a: EA(`length = ${r + k} cm`, [`${X}(${X} + ${k}) = ${A} → ${poly([[1, sq(X)], [k, X], [-A, '']])} = 0`, `(${X} + ${r + k})(${X} ${M} ${r}) = 0`, `${X} = ${r} (a length must be positive)`]),
    };
  }, () => {
    let a, b, c, disc;
    do { a = R(1, 3); b = RNZ(-9, 9); c = RNZ(-9, 9); disc = b * b - 4 * a * c; } while (disc <= 0 || Number.isInteger(Math.sqrt(disc)));
    const r1 = (-b - Math.sqrt(disc)) / (2 * a), r2 = (-b + Math.sqrt(disc)) / (2 * a);
    return {
      q: EQ(['Solve', mx(`${poly([[a, sq(X)], [b, X], [c, '']])} = 0`), 'Give your answers correct to 2 decimal places.']),
      a: EA(`${X} = ${dp(r1, 2)} or ${X} = ${dp(r2, 2)}`, [`${X} = ${fracHTML(`${num(-b)} ± √(${nb(b)}<sup>2</sup> ${M} 4 ${TIMES} ${a} ${TIMES} ${nb(c)})`, `2 ${TIMES} ${a}`)}`, `= ${fracHTML(`${num(-b)} ± √${disc}`, 2 * a)}`]),
    };
  });

  exam('simultaneous', () => {
    let A, C, a1, c1, a2, c2;
    do { A = R(6, 14); C = R(3, A - 1); a1 = R(1, 3); c1 = R(1, 4); a2 = R(1, 3); c2 = R(1, 4); } while (a1 * c2 - a2 * c1 === 0);
    return {
      q: EQ([`${many(a1, 'adult ticket', 'adult tickets')} and ${many(c1, 'child ticket', 'child tickets')} for a museum cost £${a1 * A + c1 * C}.`, `${many(a2, 'adult ticket', 'adult tickets')} and ${many(c2, 'child ticket', 'child tickets')} cost £${a2 * A + c2 * C}.`, 'Work out the cost of an adult ticket and the cost of a child ticket.']),
      a: EA(`adult £${A}, child £${C}`, [`${poly([[a1, it('a')], [c1, it('c')]])} = ${a1 * A + c1 * C}`, `${poly([[a2, it('a')], [c2, it('c')]])} = ${a2 * A + c2 * C}`, `solve simultaneously: ${it('a')} = ${A}, ${it('c')} = ${C}`]),
    };
  }, () => {
    let p, q, a1, b1, a2, b2;
    do { p = R(36, 70) * 5; q = R(30, 60) * 5; a1 = R(2, 5); b1 = R(1, 5); a2 = R(1, 5); b2 = R(2, 5); } while (p === q || a1 * b2 - a2 * b1 === 0);
    const P = (v) => money(v / 100);
    return {
      q: EQ([`${many(a1, 'coffee', 'coffees')} and ${many(b1, 'tea', 'teas')} cost ${P(a1 * p + b1 * q)}.`, `${many(a2, 'coffee', 'coffees')} and ${many(b2, 'tea', 'teas')} cost ${P(a2 * p + b2 * q)}.`, 'Work out the cost of one coffee and the cost of one tea.']),
      a: EA(`coffee ${P(p)}, tea ${P(q)}`, [`${poly([[a1, it('c')], [b1, it('t')]])} = ${a1 * p + b1 * q} (in pence)`, `${poly([[a2, it('c')], [b2, it('t')]])} = ${a2 * p + b2 * q}`, `solve simultaneously: ${it('c')} = ${p}, ${it('t')} = ${q}`]),
    };
  });

  // ===================== RATIO & PROPORTION =====================
  exam('percentOf', () => {
    const P = R(8, 30) * 5, p = pick([10, 15, 20, 25, 30, 40]), sale = P * (1 - p / 100), note = P > 50 ? 100 : 50;
    return {
      q: EQ([`A coat normally costs £${P}.`, `In a sale, the price is reduced by ${p}%.`, `${who()} buys the coat in the sale and pays with a £${note} note. How much change is given?`]),
      a: EA(money(note - sale), [`${p}% of £${P} = ${money((P * p) / 100)}`, `sale price = ${money(sale)}`, `£${note} ${M} ${money(sale)} = ${money(note - sale)}`]),
    };
  }, () => {
    const P = R(20, 90) * 5, inc = P * 1.2, fin = inc * 0.9;
    return {
      q: EQ([`A television costs £${P} before VAT.`, 'VAT at 20% is added to this price.', 'Members of a shopping club get 10% off the price including VAT.', 'How much does a member pay for the television?']),
      a: EA(money(fin), [`£${P} ${TIMES} 1.2 = ${money(inc)}`, `${money(inc)} ${TIMES} 0.9 = ${money(fin)}`]),
    };
  });

  exam('percentChange', () => {
    const S = R(18, 40) * 1000, p = pick([2, 2.5, 3, 4, 5]), newS = S * (1 + p / 100);
    return {
      q: EQ([`${who()} earns ${money(S)} per year.`, `After a ${num(p)}% pay rise, how much will this be per month?`]),
      a: EA(money(newS / 12), [`${money(S)} ${TIMES} ${num(1 + p / 100)} = ${money(newS)}`, `${money(newS)} ${DIV} 12 = ${money(newS / 12)}`]),
    };
  }, () => {
    const P = R(12, 30) * 10000, a = pick([5, 8, 10, 12, 15]), b = pick([3, 4, 5, 6, 10]), v = P * (1 + a / 100) * (1 - b / 100);
    return {
      q: EQ([`A house was bought for ${money(P)}.`, `In the first year its value increased by ${a}%.`, `In the second year its value decreased by ${b}%.`, 'Work out the value of the house at the end of the second year.']),
      a: EA(money(v), [`${money(P)} ${TIMES} ${num(1 + a / 100)} = ${money(P * (1 + a / 100))}`, `${TIMES} ${num(1 - b / 100)} = ${money(v)}`]),
    };
  });

  exam('percentChangeFind', () => {
    const C = R(5, 20) * 20, p = R(1, 8) * 5, S = C * (1 - p / 100);
    return {
      q: EQ([`${who()} bought a bike for £${C} and later sold it for £${S}.`, 'Work out the percentage loss.']),
      a: EA(`${p}%`, [`loss = £${C} ${M} £${S} = £${C - S}`, `${C - S} ${DIV} ${C} ${TIMES} 100 = ${p}%`]),
    };
  }, () => {
    let A0, A1, B0, B1, pa, pb;
    do {
      A0 = R(40, 150) * 100; B0 = R(40, 150) * 100;
      A1 = Math.round(A0 * (1 + R(20, 150) / 1000)); B1 = Math.round(B0 * (1 + R(20, 150) / 1000));
      pa = ((A1 - A0) / A0) * 100; pb = ((B1 - B0) / B0) * 100;
    } while (Math.abs(pa - pb) < 0.3);
    return {
      q: EQ([`The population of Town A increased from ${num(A0)} to ${num(A1)}.`, `The population of Town B increased from ${num(B0)} to ${num(B1)}.`, 'Which town had the greater percentage increase? You must show your working.']),
      a: EA(pa > pb ? 'Town A' : 'Town B', [`A: ${num(A1 - A0)} ${DIV} ${num(A0)} ${TIMES} 100 = ${dp(pa, 1)}%`, `B: ${num(B1 - B0)} ${DIV} ${num(B0)} ${TIMES} 100 = ${dp(pb, 1)}%`]),
    };
  });

  exam('reversePercent', () => {
    const O = R(4, 30) * 5, p = pick([10, 20, 25, 30, 40]), S = O * (1 - p / 100);
    return {
      q: EQ([`In a sale, all prices are reduced by ${p}%.`, `The sale price of a jacket is ${money(S)}.`, 'Work out the price of the jacket before the sale.']),
      a: EA(money(O), [`${100 - p}% = ${money(S)}`, `1% = ${money(S / (100 - p))}`, `100% = ${money(O)}`]),
    };
  }, () => {
    const O = R(2, 15) * 200, p = pick([10, 15, 20, 25]), q = pick([10, 15, 20, 25]), Xv = O * (1 - p / 100) * (1 + q / 100);
    return {
      q: EQ([`The price of a laptop was reduced by ${p}%.`, `The new price was then increased by ${q}%.`, `The final price is ${money(Xv)}.`, 'Work out the original price of the laptop.']),
      a: EA(money(O), [`multiplier = ${num(1 - p / 100)} ${TIMES} ${num(1 + q / 100)} = ${num((1 - p / 100) * (1 + q / 100))}`, `${money(Xv)} ${DIV} ${num((1 - p / 100) * (1 + q / 100))} = ${money(O)}`]),
    };
  });

  exam('compoundInterest', () => {
    const P = R(5, 40) * 100, r = R(2, 6), n = R(2, 5), I = (P * r * n) / 100;
    return {
      q: EQ([`${who()} invests £${num(P)} in a savings account that pays ${r}% simple interest per year.`, `How much money will be in the account after ${n} years?`]),
      a: EA(money(P + I), [`interest per year = ${money((P * r) / 100)}`, `${TIMES} ${n} = ${money(I)}`, `£${num(P)} + ${money(I)} = ${money(P + I)}`]),
    };
  }, () => {
    let P, n, r1, r2, s, c;
    do {
      P = R(10, 50) * 100; n = R(3, 6); r1 = pick([2, 2.5, 3, 3.5, 4]); r2 = r1 - pick([0.25, 0.5]);
      s = P * (1 + (r1 * n) / 100); c = P * (1 + r2 / 100) ** n;
    } while (Math.abs(s - c) < 1);
    const [n1, n2] = shuffle(NAMES).slice(0, 2);
    return {
      q: EQ([`${n1} invests £${num(P)} at ${num(r1)}% simple interest per year.`, `${n2} invests £${num(P)} at ${num(r2)}% compound interest per year.`, `Who has more money after ${n} years, and by how much?`]),
      a: EA(`${s > c ? n1 : n2}, by ${money(Math.abs(s - c))}`, [`${n1}: £${num(P)} + ${n} ${TIMES} ${money((P * r1) / 100)} = ${money(s)}`, `${n2}: £${num(P)} ${TIMES} ${num(1 + r2 / 100)}<sup>${n}</sup> = ${money(c)}`]),
    };
  });

  exam('ratioShare', () => {
    let a, b; do { a = R(1, 9); b = R(1, 9); } while (a === b || gcd(a, b) !== 1);
    const k = R(2, 8);
    return {
      q: EQ([`In a school choir, the ratio of boys to girls is ${a}&nbsp;:&nbsp;${b}.`, `There are ${b * k} girls in the choir.`, 'How many students are in the choir altogether?']),
      a: EA(`${(a + b) * k}`, [`${b} parts = ${b * k}, so 1 part = ${k}`, `${a + b} parts = ${(a + b) * k}`]),
    };
  }, () => {
    let a, b, c; do { a = R(1, 9); b = R(1, 9); c = R(2, 12); } while (c <= b || gcd(gcd(a, b), c) !== 1);
    const k = R(3, 15) * pick([1, 5]), [n1, n2, n3] = shuffle(NAMES).slice(0, 3);
    return {
      q: EQ([`${n1}, ${n2} and ${n3} share some money in the ratio ${a}&nbsp;:&nbsp;${b}&nbsp;:&nbsp;${c}.`, `${n3} gets £${(c - b) * k} more than ${n2}.`, 'How much money was shared altogether?']),
      a: EA(`£${(a + b + c) * k}`, [`${c} ${M} ${b} = ${c - b} parts = £${(c - b) * k}`, `1 part = £${k}`, `${a + b + c} parts = £${(a + b + c) * k}`]),
    };
  });

  exam('ratioSimplify', () => {
    const s = pick([2, 4, 5, 6]), t = pick([3, 8, 9, 10, 12]), f = s * R(20, 60), g = s * R(10, 40), n = who();
    return {
      q: EQ([`A recipe for ${s} people uses ${f} g of flour and ${g} g of sugar.`, `${n} wants to make the recipe for ${t} people.`, 'How much flour and sugar are needed?']),
      a: EA(`${(f / s) * t} g flour, ${(g / s) * t} g sugar`, [`for 1 person: ${f / s} g flour, ${g / s} g sugar`, `${TIMES} ${t}`]),
    };
  }, () => {
    let a, b, c, d;
    do { a = R(1, 9); b = R(1, 9); c = R(1, 9); d = R(1, 9); } while (gcd(a, b) !== 1 || gcd(c, d) !== 1 || b === c || a === b || c === d);
    const xz = [a * c, b * d], g = gcd(xz[0], xz[1]);
    const [x, y, z] = [it('x'), it('y'), it('z')];
    return {
      q: EQ([mx(`${x} : ${y} = ${a} : ${b}`), mx(`${y} : ${z} = ${c} : ${d}`), `Find ${x} : ${z}. Give your answer in its simplest form.`]),
      a: EA(`${xz[0] / g} : ${xz[1] / g}`, [`${x} : ${y} = ${a * c} : ${b * c}`, `${y} : ${z} = ${b * c} : ${b * d}`, `${x} : ${y} : ${z} = ${a * c} : ${b * c} : ${b * d}`]),
    };
  });

  exam('compoundMeasures', () => {
    const s = R(10, 20) * 4, t = pick([0.75, 1.25, 1.5, 2.25, 2.5]), d = s * t;
    return {
      q: EQ([`${who()} drives ${num(d)} km in ${hrsStr(t)}.`, 'Work out the average speed in km/h.']),
      a: EA(`${s} km/h`, [`${hrsStr(t)} = ${num(t)} hours`, `${num(d)} ${DIV} ${num(t)} = ${s} km/h`]),
    };
  }, () => {
    const s1 = pick([30, 40, 48, 50, 60]), t1 = pick([0.5, 1, 1.5, 2]), s2 = pick([40, 60, 70, 80, 90]), t2 = pick([0.5, 1, 1.5, 2]);
    const d1 = s1 * t1, d2 = s2 * t2, avg = (d1 + d2) / (t1 + t2);
    return {
      q: EQ([`A car travels ${d1} km at an average speed of ${s1} km/h.`, `It then travels a further ${d2} km at an average speed of ${s2} km/h.`, 'Work out the average speed for the whole journey. Give your answer to 1 decimal place if necessary.']),
      a: EA(`${num(Math.round(avg * 10) / 10)} km/h`, [`times: ${d1} ${DIV} ${s1} = ${num(t1)} h, &nbsp;${d2} ${DIV} ${s2} = ${num(t2)} h`, `${d1 + d2} km ${DIV} ${num(t1 + t2)} h = ${num(Math.round(avg * 10) / 10)} km/h`]),
    };
  });

  // ===================== GEOMETRY & MEASURES =====================
  exam('angleFacts', () => {
    const x = R(20, 40), p = 180 - 4 * x, ang = [x, 2 * x, x + p];
    return {
      q: EQ(['The angles in a triangle are', mx(`${X}, &nbsp;2${X} &nbsp;and&nbsp; ${poly([[1, X], [p, '']])}`), 'Work out the size of the largest angle.']),
      a: EA(`${Math.max(...ang)}°`, [`${poly([[4, X], [p, '']])} = 180`, `4${X} = ${180 - p}, &nbsp;${X} = ${x}`, `angles: ${ang.join('°, ')}°`]),
    };
  }, () => {
    const gen = TOP.get('angleFacts').gen; let qa;
    do { qa = gen(); } while (!/transversal/.test(qa.q));
    const fig = qa.q.match(/<svg[\s\S]*<\/svg>/)[0];
    return {
      q: EQ(['The lines marked with arrows are parallel.', `Work out the size of angle ${X}.`, 'Give a reason for each stage of your working.', '<span class="small">Not drawn accurately</span>'], fig),
      a: qa.a.replace('<span class="reason">', '<span class="working">'),
    };
  });

  exam('polygons', () => {
    const n = pick([5, 6, 8, 9, 10, 12, 15, 18, 20]), e = 360 / n;
    return {
      q: EQ([`Each exterior angle of a regular polygon is ${e}°.`, 'Work out the sum of the interior angles of the polygon.']),
      a: EA(`${(n - 2) * 180}°`, [`number of sides = 360 ${DIV} ${e} = ${n}`, `(${n} ${M} 2) ${TIMES} 180 = ${(n - 2) * 180}°`]),
    };
  }, () => {
    const k = pick([2, 3, 4, 5, 8, 9]), e = 180 / (k + 1), n = 360 / e;
    return {
      q: EQ(['In a regular polygon, the ratio', mx(`interior angle : exterior angle = ${k} : 1`), 'How many sides does the polygon have?']),
      a: EA(`${n} sides`, [`interior + exterior = 180°`, `exterior = 180 ${DIV} ${k + 1} = ${e}°`, `360 ${DIV} ${e} = ${n}`]),
    };
  });

  exam('area', () => {
    const l = R(6, 15), w = R(4, 10), c = pick([2.5, 3, 3.5, 4, 4.5]), d = R(10, 25), tot = l * w * c + d;
    return {
      q: EQ([`A rectangular lawn measures ${l} m by ${w} m.`, `Turf costs ${money(c)} per square metre, and there is a delivery charge of £${d}.`, 'Work out the total cost of turfing the lawn.']),
      a: EA(money(tot), [`area = ${l} ${TIMES} ${w} = ${l * w} m²`, `${l * w} ${TIMES} ${money(c)} = ${money(l * w * c)}`, `+ £${d} = ${money(tot)}`]),
    };
  }, () => {
    const a = R(3, 6), b = R(a + 1, 10), h = R(2, 5), A = ((a + b) * h) / 2, C = pick([5, 6, 8, 10]), p = R(12, 25) + 0.99;
    const tins = Math.ceil(A / C - 1e-9);
    const s = `<polygon points="90,40 190,40 250,145 30,145" ${stroke}/><line x1="90" y1="40" x2="90" y2="145" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="6 5"/>`
      + lbl(140, 30, `${a} m`) + lbl(140, 170, `${b} m`) + lbl(98, 100, `${h} m`, 'start');
    return {
      q: EQ(['A wall is in the shape of a trapezium.', `One tin of paint covers ${C} m² and costs ${money(p)}.`, 'Work out the cost of the paint needed to cover the wall.'], svg(s, 'Trapezium-shaped wall')),
      a: EA(money(tins * p), [`area = ${fracHTML(`${a} + ${b}`, 2)} ${TIMES} ${h} = ${num(A)} m²`, `${num(A)} ${DIV} ${C} = ${dp(A / C, 2)} → ${tins} tins`, `${tins} ${TIMES} ${money(p)} = ${money(tins * p)}`]),
    };
  });

  exam('circles', () => {
    const r = R(2, 8), c = R(5, 15), circ = 2 * Math.PI * r, m = Math.ceil(circ);
    return {
      q: EQ([`A circular pond has a radius of ${r} m.`, `Fencing is sold in whole metres and costs £${c} per metre.`, 'Work out the cost of enough fencing to go all the way around the pond.']),
      a: EA(`£${m * c}`, [`circumference = 2 ${TIMES} π ${TIMES} ${r} = ${dp(circ, 2)} m`, `${m} metres needed`, `${m} ${TIMES} £${c} = £${m * c}`]),
    };
  }, () => {
    const l = R(6, 15), w = R(4, 10), per = 2 * l + w + (Math.PI * w) / 2;
    const s = `<path d="M 210 40 L 70 40 L 70 140 L 210 140 A 50 50 0 0 0 210 40" ${stroke}/>`
      + `<line x1="210" y1="40" x2="210" y2="140" fill="none" stroke="currentColor" stroke-width="1.5" stroke-dasharray="5 5"/>`
      + lbl(140, 30, `${l} cm`) + lbl(62, 95, `${w} cm`, 'end');
    return {
      q: EQ(['The shape is made from a rectangle and a semicircle.', 'Work out the perimeter of the shape. Give your answer to 1 decimal place.'], svg(s, 'Rectangle with a semicircle on one end')),
      a: EA(`${dp(per, 1)} cm`, [`semicircle arc = π ${TIMES} ${w} ${DIV} 2 = ${dp((Math.PI * w) / 2, 2)} cm`, `straight edges = ${l} + ${l} + ${w} = ${2 * l + w} cm`, `total = ${dp(per, 1)} cm`]),
    };
  });

  exam('volume', () => {
    const l = R(3, 8) * 10, w = R(2, 5) * 10, h = R(3, 6) * 10, dd = h - R(1, 2) * 5, lit = (l * w * dd) / 1000;
    return {
      q: EQ([`A fish tank is a cuboid measuring ${l} cm by ${w} cm by ${h} cm.`, `It is filled with water to a depth of ${dd} cm.`, 'How many litres of water are in the tank? (1 litre = 1000 cm³)']),
      a: EA(`${num(lit)} litres`, [`${l} ${TIMES} ${w} ${TIMES} ${dd} = ${num(l * w * dd)} cm³`, `${DIV} 1000 = ${num(lit)} litres`]),
    };
  }, () => {
    const r = R(5, 15), hc = R(10, 30), l = R(20, 40), w = R(15, 30), V = Math.PI * r * r * hc;
    return {
      q: EQ([`A cylinder of radius ${r} cm and height ${hc} cm is full of water.`, `All the water is poured into an empty cuboid tank with a base measuring ${l} cm by ${w} cm.`, 'Work out the depth of the water in the tank. Give your answer to 1 decimal place.']),
      a: EA(`${dp(V / (l * w), 1)} cm`, [`volume = π ${TIMES} ${r}<sup>2</sup> ${TIMES} ${hc} = ${dp(V, 1)} cm³`, `${dp(V, 1)} ${DIV} (${l} ${TIMES} ${w}) = ${dp(V / (l * w), 1)} cm`]),
    };
  });

  exam('bearings', () => {
    let th; do { th = R(20, 340); } while (Math.abs(th - 180) < 20);
    let phi; do { phi = R(10, 350); } while (Math.abs(phi - th) < 20 || Math.abs(phi - th) > 160);
    const back = (th + 180) % 360;
    return {
      q: EQ([`A ship sails from a port, P, on a bearing of ${pad3(th)} to a lighthouse, L.`, '(a) Work out the bearing of P from L.', `(b) A second ship sails from P on a bearing of ${pad3(phi)}. Work out the angle between the paths of the two ships.`]),
      a: EA(`(a) ${pad3(back)} &nbsp; (b) ${Math.abs(phi - th)}°`, [`${th} ${th < 180 ? '+' : M} 180 = ${back}`, `${Math.max(th, phi)} ${M} ${Math.min(th, phi)} = ${Math.abs(phi - th)}°`]),
    };
  }, () => {
    const d1 = R(4, 15), d2 = R(4, 15), m = Math.max(d1, d2), A = [0, 0], B = [d1 / m, 0], C = [d1 / m, d2 / m];
    const ang = (Math.atan(d2 / d1) * 180) / Math.PI, bear = Math.round(90 - ang);
    const f = figure().seg(A, B).seg(B, C).seg(A, C).seg(A, [0, 0.45]).arrow([0, 0.45], 90).label([0, 0.45], 'N', [0, -14])
      .arc(B, 90, 180, '').dot(A).dot(B).dot(C)
      .label(A, 'A', [-14, 6]).label(B, 'B', [14, 8]).label(C, 'C', [12, -8])
      .label(mid(A, B), `${d1} km`, [0, 16]).label(mid(B, C), `${d2} km`, [10, 0], 'start');
    return {
      q: EQ([`B is ${d1} km due east of A. C is ${d2} km due north of B.`, 'Work out the bearing of C from A. Give your answer to the nearest degree.'], f.render('Bearings diagram', [40, 26])),
      a: EA(pad3(bear), [`tan(angle CAB) = ${fracHTML(d2, d1)}, angle CAB = ${dp(ang, 1)}°`, `bearing = 90 ${M} ${dp(ang, 1)} = ${dp(90 - ang, 1)}° → ${pad3(bear)}`]),
    };
  });

  exam('pythagoras', () => {
    let Lm, d; do { Lm = R(40, 90) / 10; d = R(8, 25) / 10; } while (d >= Lm * 0.6);
    const h = Math.sqrt(Lm * Lm - d * d);
    return {
      q: EQ([`A ladder ${num(Lm)} m long leans against a vertical wall.`, `The foot of the ladder is on horizontal ground, ${num(d)} m from the wall.`, 'How far up the wall does the ladder reach? Give your answer to 1 decimal place.'], rightTri({ adj: `${num(d)} m`, hyp: `${num(Lm)} m`, opp: 'x' })),
      a: EA(`${dp(h, 1)} m`, [`${X}<sup>2</sup> = ${num(Lm)}<sup>2</sup> ${M} ${num(d)}<sup>2</sup> = ${num(Lm * Lm - d * d)}`, `${X} = √${num(Lm * Lm - d * d)} = ${dp(h, 1)} m`]),
    };
  }, () => {
    const l = R(4, 15), w = R(3, 10), h = R(3, 10), D = Math.sqrt(l * l + w * w + h * h);
    const P = [[0, 0], [shape(l), 0], [shape(l), shape(h)], [0, shape(h)]];
    const { f, B } = prism(P, depthVec(w));
    f.seg(P[0], B[2], 'stroke="currentColor" stroke-width="2.5"')
      .label(mid(P[0], P[1]), `${l} cm`, [0, 16]).label(mid(P[0], P[3]), `${h} cm`, [-8, 0], 'end').label(mid(P[1], B[1]), `${w} cm`, [8, 8], 'start');
    return {
      q: EQ(['The diagram shows a cuboid.', 'Work out the length of the diagonal shown. Give your answer to 1 decimal place.'], f.render('Cuboid with a diagonal', VOL_PAD)),
      a: EA(`${dp(D, 1)} cm`, [`base diagonal<sup>2</sup> = ${l}<sup>2</sup> + ${w}<sup>2</sup> = ${l * l + w * w}`, `d<sup>2</sup> = ${l * l + w * w} + ${h}<sup>2</sup> = ${l * l + w * w + h * h}`, `d = ${dp(D, 1)} cm`]),
    };
  });

  exam('trig', () => {
    const Lm = R(20, 60) / 10, th = R(8, 30), ht = Lm * Math.sin((th * Math.PI) / 180);
    return {
      q: EQ([`A ramp is ${num(Lm)} m long and makes an angle of ${th}° with the horizontal ground.`, `Work out the height, ${X}, of the top of the ramp. Give your answer to 2 decimal places.`], rightTri({ hyp: `${num(Lm)} m`, opp: 'x', ang: `${th}°` })),
      a: EA(`${dp(ht, 2)} m`, [`sin ${th}° = ${fracHTML(X, num(Lm))}`, `${X} = ${num(Lm)} ${TIMES} sin ${th}° = ${dp(ht, 2)} m`]),
    };
  }, () => {
    let h, d, a;
    do { h = R(20, 60) / 100; const t = (R(35, 70) / 10) * (Math.PI / 180); d = Math.round((h / Math.tan(t)) * 10) / 10; a = (Math.atan(h / d) * 180) / Math.PI; }
    while (Math.abs(a - 5) < 0.15);
    return {
      q: EQ([`A wheelchair ramp rises ${num(h)} m over a horizontal distance of ${num(d)} m.`, 'Building regulations say the angle of a ramp must be no more than 5°.', 'Does this ramp meet the regulations? You must show your working.'], rightTri({ adj: `${num(d)} m`, opp: `${num(h)} m`, ang: 'x' })),
      a: EA(a <= 5 ? `Yes (angle = ${dp(a, 1)}°)` : `No (angle = ${dp(a, 1)}°)`, [`tan ${X} = ${fracHTML(num(h), num(d))}`, `${X} = tan<sup>${M}1</sup>(${dp(h / d, 4)}) = ${dp(a, 2)}°`]),
    };
  });

  // ===================== STATISTICS & PROBABILITY =====================
  exam('averages', () => {
    let n, m, known, last;
    do { n = R(4, 6); m = R(6, 15); known = Array.from({ length: n - 1 }, () => R(2, 20)); last = n * m - sum(known); } while (last < 1 || last > 25);
    return {
      q: EQ([`${n} numbers have a mean of ${m}.`, `${n - 1} of the numbers are ${mx(known.join(', '))}.`, 'Work out the missing number.']),
      a: EA(`${last}`, [`total = ${n} ${TIMES} ${m} = ${n * m}`, `known total = ${sum(known)}`, `${n * m} ${M} ${sum(known)} = ${last}`]),
    };
  }, () => {
    const vals = [0, 1, 2, 3, 4, 5], fq = vals.map(() => R(1, 12)), tot = sum(fq), fx = sum(vals.map((v, i) => v * fq[i]));
    const table = `<table class="ptable"><tr><th>Goals</th>${vals.map((v) => `<td>${v}</td>`).join('')}</tr><tr><th>Frequency</th>${fq.map((f) => `<td>${f}</td>`).join('')}</tr></table>`;
    return {
      q: EQ(['The table shows the number of goals scored by a team in each match of a season.', 'Work out the mean number of goals per match. Give your answer to 1 decimal place.'], table),
      a: EA(dp(fx / tot, 1), [`Σ<i>fx</i> = ${fx}`, `Σ<i>f</i> = ${tot}`, `${fx} ${DIV} ${tot} = ${dp(fx / tot, 2)}`]),
    };
  });

  exam('probability', () => {
    const r = R(2, 8), b = R(2, 8), g = R(1, 6), T = r + b + g, k = R(3, 10), N = T * k;
    return {
      q: EQ([`A bag contains ${r} red, ${b} blue and ${g} green counters.`, '(a) A counter is taken at random. Work out the probability that it is not red.', `(b) A counter is taken at random and then replaced, ${N} times. How many times would you expect a red counter?`]),
      a: EA(`(a) ${fr(b + g, T)} &nbsp; (b) ${r * k}`, [`P(not red) = ${fr(b + g, T)}`, `${fr(r, T)} ${TIMES} ${N} = ${r * k}`]),
    };
  }, () => {
    const r = R(3, 9), b = R(3, 9), T = r + b, num1 = r * (r - 1) + b * (b - 1), den = T * (T - 1);
    return {
      q: EQ([`A bag contains ${r} red and ${b} blue counters.`, 'Two counters are taken at random, without replacement.', 'Work out the probability that both counters are the same colour.']),
      a: EA(fr(num1, den), [`P(RR) = ${fracHTML(r, T)} ${TIMES} ${fracHTML(r - 1, T - 1)} = ${fracHTML(r * (r - 1), den)}`, `P(BB) = ${fracHTML(b, T)} ${TIMES} ${fracHTML(b - 1, T - 1)} = ${fracHTML(b * (b - 1), den)}`, `sum = ${fracHTML(num1, den)} = ${fr(num1, den)}`]),
    };
  });

  // Shared with vocational-questions.js.
  global.GCSE_EXAM = { EQ, EA, who, clock, sfOf, mx, pad3, many, NAMES, lcm };
})(typeof window !== 'undefined' ? window : globalThis);
