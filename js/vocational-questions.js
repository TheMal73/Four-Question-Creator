/*
 * Vocational contexts for the exam-style questions, aimed at FE GCSE resit learners.
 *
 * CONTEXTS holds one data pack per vocational area (roles, supplies, ratios, ramps, schedules...).
 * VOCATIONAL[topicId](pack, tier) builds a 3-mark question for that topic in that area,
 * or returns null when the area has nothing suitable (the app then uses the standard exam question).
 */
(function (global) {
  'use strict';

  const L = global.GCSE_LIB, E = global.GCSE_EXAM;
  const { R, pick, chance, shuffle, gcd, sum, M, TIMES, DIV, LE, it, num, dp, money, fracHTML, fr, properFrac, poly, svg, stroke, lbl, rightTri } = L;
  const { EQ, EA, who, clock, mx, many, lcm, sfOf } = E;

  // ---------- helpers ----------
  const price = ([lo, hi]) => R(Math.round(lo * 20), Math.round(hi * 20)) / 20; // nearest 5p
  const step = ([lo, hi], s) => Math.round(R(Math.round(lo / s), Math.round(hi / s)) * s * 1000) / 1000;
  const an = (w) => (/^[aeiou]/i.test(w) ? 'an' : 'a');
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const pl = (w, n) => (n === 1 ? w : /(x|s|ch|sh)$/.test(w) ? `${w}es` : `${w}s`);
  const role = (P) => pick(P.roles);
  const person = (P) => `${who()}, ${role(P)},`;
  const VQ = (P, paras, fig) => `<div class="vtag">${P.label}</div>${EQ(paras, fig)}`;
  const qty = (u, v) => (u === '£' ? money(v) : `${num(v)}${u ? ` ${u}` : ''}`);

  // ===================== CONTEXT PACKS =====================
  const CONTEXTS = [
    {
      id: 'construction', label: 'Construction',
      roles: ['an apprentice bricklayer', 'a trainee joiner', 'a plastering apprentice', 'a site labourer', 'an apprentice plumber'],
      buy: [{ one: 'bag of cement', many: 'bags of cement', price: [4.5, 7.5] }, { one: 'bag of plaster', many: 'bags of plaster', price: [9, 14] },
        { one: 'length of timber', many: 'lengths of timber', price: [3, 8] }, { one: 'box of screws', many: 'boxes of screws', price: [4, 9] }],
      pay: { role: 'apprentice bricklayer', rate: [7, 12] },
      service: { who: 'A plumber', fee: 'call-out charge', fixed: [35, 70], rate: [30, 50], unit: 'hour' },
      mix: [{ what: 'mortar', a: 'sand', b: 'cement', unit: 'kg', ratios: [[3, 1], [4, 1], [5, 1], [6, 1]] }, { what: 'a floor screed mix', a: 'sharp sand', b: 'cement', unit: 'kg', ratios: [[3, 1], [4, 1], [5, 1]] }],
      stock: { container: 'pallet', items: 'bricks', range: [200, 600] },
      rect: { what: 'a kitchen floor', cover: 'floor tiles', pack: 'box', packArea: [1.2, 1.44, 1.5, 2], price: [18, 35] },
      circle: { what: 'a circular patio', unit: 'm', r: [1.5, 4], edge: 'edging stones', edgePrice: [8, 15], cover: 'resin-bound gravel', coverPrice: [45, 70] },
      box: { what: 'a concrete base for a garden shed', unit: 'm', l: [2, 4], w: [1.5, 3], d: [0.1, 0.2], fill: 'concrete', perM3: [95, 130] },
      cyl: { what: 'a cylindrical water butt', r: [0.25, 0.4], h: [0.8, 1.2], rate: [8, 15] },
      diag: { what: 'a rectangular door frame', a: 'width', b: 'height', find: 'a diagonal brace', unit: 'cm', aR: [76, 90], bR: [190, 210] },
      slope: { thing: 'A roof rafter', rise: 'the height of the roof ridge above the top of the wall', Lr: [3, 6], unit: 'm', limitText: 'Concrete roof tiles need a roof pitch of at least 22.5°.', limit: 22.5, min: true, h: [1.2, 3], d: [3, 6], riseWord: 'A roof rises', overWord: 'over a horizontal distance of' },
      data: { what: 'the number of bricks laid each day by an apprentice', range: [350, 650] },
      freq: { label: 'Days absent per apprentice', start: 0 },
      prob: { container: 'pallet', items: 'roof tiles', a: 'cracked', b: 'undamaged' },
      tol: { what: 'A length of skirting board', unit: 'mm', range: [1800, 2400], nearest: 10 },
      sched: { a: 'A skip is collected', b: 'a delivery of sand arrives', unit: 'working days', pool: [3, 4, 5, 6, 8, 9, 10, 12] },
      pairs: { a: 'screws', b: 'wall plugs' },
      temp: () => {
        const t0 = -R(2, 6), r = R(1, 3), need = R(3, 5), hrs = Math.ceil((need - t0) / r), start = R(5, 7) * 60;
        return {
          paras: ['Concrete should not be poured when the air temperature is below ' + need + '°C.', `At ${clock(start)} the temperature on a building site is ${num(t0)}°C.`, `The temperature rises by ${r} degree${r === 1 ? '' : 's'} every hour.`, 'What is the earliest time, on the hour, that the concrete can be poured?'],
          ans: clock(start + hrs * 60), work: [`${num(t0)} + ${r} ${TIMES} ${hrs} = ${num(t0 + r * hrs)}°C`, `after ${hrs} hours`],
        };
      },
      change: { what: 'The number of houses built by a company each year', range: [40, 200] },
      depreciate: { item: 'a works van', value: [12000, 30000], rate: [10, 20] },
      rate: { worker: 'bricklayer', verb: 'lay', unit: 'bricks', per: [50, 80] },
    },
    {
      id: 'hsc', label: 'Health & social care',
      roles: ['a care assistant', 'a healthcare support worker', 'a nursery practitioner', 'a support worker', 'a nursing assistant'],
      buy: [{ one: 'box of disposable gloves', many: 'boxes of disposable gloves', price: [4, 9] }, { one: 'pack of aprons', many: 'packs of aprons', price: [3, 7] },
        { one: 'bottle of hand sanitiser', many: 'bottles of hand sanitiser', price: [2, 5] }, { one: 'box of face masks', many: 'boxes of face masks', price: [5, 12] }],
      pay: { role: 'care assistant', rate: [10.5, 13] },
      service: { who: 'A home-care agency', fee: 'booking fee', fixed: [15, 30], rate: [18, 28], unit: 'hour' },
      mix: [{ what: 'a cleaning solution', a: 'water', b: 'disinfectant', unit: 'ml', ratios: [[9, 1], [19, 1], [4, 1], [24, 1]] }, { what: 'diluted squash', a: 'water', b: 'squash', unit: 'ml', ratios: [[4, 1], [5, 1], [6, 1], [9, 1]] }],
      stock: { container: 'store cupboard', items: 'pairs of gloves', range: [200, 600] },
      rect: { what: 'a day room floor', cover: 'non-slip flooring', pack: 'roll', packArea: [5, 6, 8, 10], price: [35, 70] },
      circle: { what: 'a circular sensory garden', unit: 'm', r: [2, 5], edge: 'timber edging', edgePrice: [6, 12], cover: 'soft play surfacing', coverPrice: [30, 55] },
      box: { what: 'a raised planting bed in a care home garden', unit: 'm', l: [1.5, 3], w: [0.8, 1.2], d: [0.3, 0.5], fill: 'compost', bag: 50, bagPrice: [4, 8] },
      cyl: { what: 'a cylindrical hydrotherapy pool', r: [1.5, 2.5], h: [1, 1.4], rate: [100, 200] },
      diag: { what: 'a rectangular hospital bed', a: 'width', b: 'length', find: 'the diagonal', unit: 'cm', aR: [90, 100], bR: [200, 220] },
      slope: { thing: 'A wheelchair ramp', rise: 'the height of the top of the ramp', Lr: [2, 6], unit: 'm', limitText: 'Building regulations say a wheelchair ramp must slope at no more than 5°.', limit: 5, min: false, h: [0.2, 0.6], d: [3, 8], riseWord: 'A wheelchair ramp rises', overWord: 'over a horizontal distance of' },
      data: { what: 'the resting pulse rates, in beats per minute, of some residents', range: [60, 100] },
      freq: { label: 'Falls reported per week', start: 0 },
      prob: { container: 'box', items: 'face masks', a: 'faulty', b: 'working' },
      tol: { what: 'A dose of liquid medicine', unit: 'ml', range: [5, 20], nearest: 0.5 },
      sched: { a: 'One resident needs medication', b: 'another resident needs repositioning', unit: 'hours', pool: [2, 3, 4, 6, 8] },
      pairs: { a: 'aprons', b: 'pairs of gloves' },
      temp: () => {
        const t = -R(1, 5), up = R(6, 12);
        return {
          paras: ['A vaccine fridge must be kept between 2°C and 8°C.', `A faulty fridge shows a temperature of ${num(t)}°C.`, `(a) By how many degrees must it rise to reach 2°C?`, `(b) After repair, the temperature rises by ${up} degrees from ${num(t)}°C. Is the fridge now within the safe range?`],
          ans: `(a) ${2 - t} degrees &nbsp; (b) ${t + up >= 2 && t + up <= 8 ? 'Yes' : 'No'} (${num(t + up)}°C)`, work: [`2 ${M} (${num(t)}) = ${2 - t}`, `${num(t)} + ${up} = ${num(t + up)}°C`],
        };
      },
      change: { what: 'The number of home visits made by a care team each week', range: [80, 300] },
      depreciate: { item: 'a mobility hoist', value: [2000, 6000], rate: [10, 25] },
      rate: { worker: 'healthcare assistant', verb: 'take', unit: 'blood pressure readings', per: [8, 15] },
      sf: (T) => {
        const d = 8, len = pick([2, 3, 4, 5, 6]), n = (len * 1e4) / d;
        return T === 'F'
          ? { paras: [`A red blood cell has a diameter of 0.000008 m.`, '(a) Write this number in standard form.', `(b) How many red blood cells, placed side by side, would make a line ${len} cm long? Give your answer in standard form.`], ans: `(a) ${d} ${TIMES} 10<sup>${M}6</sup> m &nbsp; (b) ${sfOf(n)}`, work: [`${len} cm = ${sfOf(len / 100)} m`, `${sfOf(len / 100)} ${DIV} (${d} ${TIMES} 10<sup>${M}6</sup>) = ${sfOf(n)}`] }
          : null;
      },
      formulaH: () => {
        const adult = pick([250, 300, 400, 500]), w = R(14, 40);
        const dose = (adult * w) / 70;
        return {
          paras: ["Clark's rule gives a child's dose of a medicine:", mx(`child dose = adult dose ${TIMES} ${fracHTML('weight in kg', 70)}`), `The adult dose is ${adult} mg. A child weighs ${w} kg.`, 'Work out the child dose. Give your answer to the nearest milligram.'],
          ans: `${Math.round(dose)} mg`, work: [`${adult} ${TIMES} ${w} ${DIV} 70 = ${dp(dose, 2)}`],
        };
      },
    },
    {
      id: 'it', label: 'IT',
      roles: ['an IT technician', 'an apprentice network engineer', 'a help-desk assistant', 'a software development apprentice'],
      buy: [{ one: 'USB memory stick', many: 'USB memory sticks', price: [4, 12] }, { one: 'network cable', many: 'network cables', price: [2, 6] },
        { one: 'laptop charger', many: 'laptop chargers', price: [15, 30] }, { one: 'wireless mouse', many: 'wireless mice', price: [6, 15] }],
      pay: { role: 'IT support apprentice', rate: [7.5, 12] },
      service: { who: 'A computer repair shop', fee: 'fixed charge', fixed: [25, 45], rate: [30, 60], unit: 'hour' },
      mix: [{ what: 'an order of new devices for a college', items: 'devices', a: 'laptops', b: 'tablets', unit: '', ratios: [[3, 2], [5, 3], [4, 1], [7, 3]] }, { what: 'a college computer suite', items: 'computers', a: 'desktop PCs', b: 'laptops', unit: '', ratios: [[2, 1], [3, 2], [5, 2]] }],
      stock: { container: 'delivery', items: 'laptops', range: [60, 240] },
      rect: { what: 'a server room floor', cover: 'anti-static floor tiles', pack: 'pack', packArea: [1, 2, 2.5], price: [40, 90] },
      circle: { what: 'a circular reception desk', unit: 'm', r: [1, 2], edge: 'LED strip lighting', edgePrice: [10, 20], cover: 'desk laminate', coverPrice: [25, 45] },
      box: { what: 'a water-cooling reservoir', unit: 'cm', l: [20, 40], w: [10, 20], d: [15, 30], fill: 'coolant', litres: true },
      cyl: { what: 'a cylindrical coolant tank', r: [0.3, 0.5], h: [0.8, 1.2], rate: [10, 20] },
      diag: { what: 'a rectangular computer monitor screen', a: 'width', b: 'height', find: 'the diagonal', unit: 'cm', aR: [48, 70], bR: [27, 40] },
      slope: { thing: 'A laptop stand', rise: 'the height of the back of the stand', Lr: [20, 35], unit: 'cm', limitText: 'An ergonomics guide says the stand should be angled at no more than 15°.', limit: 15, min: false, h: [4, 10], d: [20, 30], riseWord: 'A laptop stand rises', overWord: 'over a horizontal distance of' },
      data: { what: 'some download speeds, in Mbps, measured on a college network', range: [30, 80] },
      freq: { label: 'Help-desk calls per hour', start: 0 },
      prob: { container: 'batch', items: 'memory sticks', a: 'faulty', b: 'working' },
      tol: { what: 'A network cable', unit: 'cm', range: [150, 300], nearest: 5 },
      sched: { a: 'A full backup runs', b: 'a virus scan runs', unit: 'hours', pool: [3, 4, 6, 8, 12] },
      pairs: { a: 'cable ties', b: 'cable clips' },
      temp: () => {
        const out = -R(3, 9), inn = R(18, 24), rise = R(3, 7), o2 = out + rise;
        return {
          paras: [`On a winter morning, the temperature outside a data centre is ${num(out)}°C.`, `The temperature inside the server room is ${inn}°C.`, '(a) Work out the difference between the two temperatures.', `(b) The outside temperature then rises by ${rise} degrees. Work out the new difference.`],
          ans: `(a) ${inn - out} degrees &nbsp; (b) ${inn - o2} degrees`, work: [`${inn} ${M} (${num(out)}) = ${inn - out}`, `${num(out)} + ${rise} = ${num(o2)}; ${inn} ${M} (${num(o2)}) = ${inn - o2}`],
        };
      },
      change: { what: 'The number of help-desk tickets logged each month', range: [120, 600] },
      depreciate: { item: 'a set of classroom laptops', value: [8000, 20000], rate: [20, 35] },
      rate: { worker: 'IT technician', verb: 'set up', unit: 'laptops', per: [4, 10] },
      sf: (T) => {
        if (T === 'F') {
          const f = pick([2, 2.5, 4, 5, 8]), drv = pick([2, 4, 5, 8]), e = 9 + R(0, 2), n = (drv * 10 ** e) / (f * 1e6);
          return { paras: [`A video file is ${num(f)} ${TIMES} 10<sup>6</sup> bytes.`, `A memory stick holds ${drv} ${TIMES} 10<sup>${e}</sup> bytes.`, 'How many copies of the file will fit on the memory stick? Give your answer in standard form.'], ans: sfOf(n), work: [`${drv} ${TIMES} 10<sup>${e}</sup> ${DIV} (${num(f)} ${TIMES} 10<sup>6</sup>)`, `= ${num(drv / f)} ${TIMES} 10<sup>${e - 6}</sup> = ${sfOf(n)}`] };
        }
        return null;
      },
      formulaH: () => {
        const size = pick([150, 240, 300, 450, 600, 750, 900, 1200]), speed = pick([20, 25, 40, 50, 60, 80]);
        const t = (8 * size) / speed;
        return {
          paras: ['The time, <i>t</i> seconds, to download a file is', mx(`${it('t')} = ${fracHTML(`8${it('F')}`, it('S'))}`), `where ${it('F')} is the file size in megabytes (MB) and ${it('S')} is the download speed in megabits per second (Mbps).`, `A ${size} MB file is downloaded at ${speed} Mbps. How long does it take? Give your answer in minutes and seconds.`],
          ans: t < 60 ? `${num(t)} seconds` : `${Math.floor(t / 60)} min ${Math.round(t % 60)} s`, work: [`${it('t')} = 8 ${TIMES} ${size} ${DIV} ${speed} = ${num(t)} seconds`],
        };
      },
    },
    {
      id: 'engineering', label: 'Engineering',
      roles: ['an apprentice mechanical engineer', 'a CNC machinist', 'a maintenance technician', 'a welding apprentice'],
      buy: [{ one: 'box of steel bolts', many: 'boxes of steel bolts', price: [6, 15] }, { one: 'tub of grease', many: 'tubs of grease', price: [5, 12] },
        { one: 'pack of drill bits', many: 'packs of drill bits', price: [8, 25] }, { one: 'welding rod pack', many: 'welding rod packs', price: [10, 20] }],
      pay: { role: 'engineering apprentice', rate: [7.5, 13] },
      service: { who: 'A machine-repair company', fee: 'call-out charge', fixed: [50, 90], rate: [40, 65], unit: 'hour' },
      mix: [{ what: 'a machine coolant mix', a: 'water', b: 'coolant concentrate', unit: 'litres', ratios: [[19, 1], [9, 1], [14, 1], [24, 1]] }, { what: 'a two-part epoxy adhesive', a: 'resin', b: 'hardener', unit: 'ml', ratios: [[2, 1], [4, 1], [5, 1]] }],
      stock: { container: 'batch', items: 'components', range: [200, 800] },
      rect: { what: 'a workshop floor', cover: 'epoxy floor paint', pack: 'tin', packArea: [10, 12, 15], price: [40, 75] },
      circle: { what: 'a circular steel plate', unit: 'cm', r: [15, 40], edge: 'protective edging strip', edgePrice: [3, 8], cover: null },
      box: { what: 'a coolant tank on a lathe', unit: 'cm', l: [40, 80], w: [20, 40], d: [20, 35], fill: 'coolant', litres: true },
      cyl: { what: 'a cylindrical oil drum', r: [0.25, 0.3], h: [0.8, 0.9], rate: [5, 12] },
      diag: { what: 'a rectangular steel frame', a: 'width', b: 'height', find: 'a diagonal cross-brace', unit: 'cm', aR: [60, 120], bR: [80, 150] },
      slope: { thing: 'An inclined conveyor belt', rise: 'the vertical height it lifts parts', Lr: [3, 8], unit: 'm', limitText: 'Boxes slip on this conveyor if it is steeper than 20°.', limit: 20, min: false, h: [1, 3], d: [3, 8], riseWord: 'A conveyor belt rises', overWord: 'over a horizontal distance of' },
      data: { what: 'the number of parts made on each shift', range: [120, 200] },
      freq: { label: 'Defects per batch', start: 0 },
      prob: { container: 'batch', items: 'bolts', a: 'faulty', b: 'good' },
      tol: { what: 'A steel rod', unit: 'mm', range: [150, 400], nearest: 1 },
      sched: { a: 'Machine A is serviced', b: 'Machine B is serviced', unit: 'days', pool: [6, 8, 9, 10, 12, 15, 18, 20] },
      pairs: { a: 'bolts', b: 'nuts' },
      temp: () => {
        const start = R(15, 25), drop = R(30, 50), now = start - drop, minT = now - R(3, 8);
        return {
          paras: [`A component is tested in a cold chamber. It starts at ${start}°C.`, `The chamber cools it by ${drop} degrees.`, '(a) What is the temperature of the component now?', `(b) The component must not go below ${num(minT)}°C. How many more degrees can it be cooled?`],
          ans: `(a) ${num(now)}°C &nbsp; (b) ${now - minT} degrees`, work: [`${start} ${M} ${drop} = ${num(now)}`, `${num(now)} ${M} (${num(minT)}) = ${now - minT}`],
        };
      },
      change: { what: 'The number of parts made each week', range: [500, 2000] },
      depreciate: { item: 'a CNC machine', value: [20000, 60000], rate: [10, 20] },
      rate: { worker: 'CNC machine', verb: 'make', unit: 'parts', per: [12, 30] },
      sf: (T) => {
        if (T === 'F') {
          const t = pick([2, 2.5, 4, 5]), mm = pick([1, 2, 5]), n = (mm / 1000) / (t * 1e-5);
          return { paras: [`A layer of paint on a metal panel is ${num(t)} ${TIMES} 10<sup>${M}5</sup> m thick.`, `How many layers would make a coating ${mm} mm thick? Give your answer in standard form.`], ans: sfOf(n), work: [`${mm} mm = ${sfOf(mm / 1000)} m`, `${sfOf(mm / 1000)} ${DIV} (${num(t)} ${TIMES} 10<sup>${M}5</sup>) = ${sfOf(n)}`] };
        }
        return null;
      },
      formulaH: () => {
        const I = pick([0.5, 1.5, 2, 2.5, 3, 4]), Rr = R(4, 30);
        return {
          paras: ['The power, <i>P</i> watts, used by a resistor is', mx(`${it('P')} = ${it('I')}<sup>2</sup>${it('R')}`), `where ${it('I')} is the current in amps and ${it('R')} is the resistance in ohms.`, `(a) Work out ${it('P')} when ${it('I')} = ${num(I)} and ${it('R')} = ${Rr}.`, `(b) Work out ${it('R')} when ${it('P')} = ${num(I * I * (Rr + 2))} and ${it('I')} = ${num(I)}.`],
          ans: `(a) ${num(I * I * Rr)} W &nbsp; (b) ${Rr + 2} ohms`, work: [`${num(I)}<sup>2</sup> ${TIMES} ${Rr} = ${num(I * I * Rr)}`, `${it('R')} = ${num(I * I * (Rr + 2))} ${DIV} ${num(I * I)} = ${Rr + 2}`],
        };
      },
    },
    {
      id: 'animal', label: 'Animal care',
      roles: ['a kennel assistant', 'a veterinary care assistant', 'an animal care apprentice', 'a trainee zoo keeper'],
      buy: [{ one: 'bag of dog food', many: 'bags of dog food', price: [12, 35] }, { one: 'bag of cat litter', many: 'bags of cat litter', price: [4, 9] },
        { one: 'tub of fish flakes', many: 'tubs of fish flakes', price: [3, 8] }, { one: 'bag of rabbit pellets', many: 'bags of rabbit pellets', price: [6, 14] }],
      pay: { role: 'kennel assistant', rate: [9, 12] },
      service: { who: 'A dog groomer', fee: 'booking fee', fixed: [10, 20], rate: [25, 40], unit: 'hour' },
      mix: [{ what: 'a dog food mix', a: 'dry food', b: 'wet food', unit: 'g', ratios: [[3, 1], [2, 1], [3, 2], [4, 1]] }, { what: 'a seed mix for birds', a: 'sunflower seeds', b: 'millet', unit: 'g', ratios: [[3, 2], [2, 1], [5, 3]] }],
      stock: { container: 'delivery', items: 'tins of cat food', range: [48, 240] },
      rect: { what: 'a dog kennel run', cover: 'rubber matting', pack: 'roll', packArea: [2, 3, 4], price: [25, 60] },
      circle: { what: 'a circular rabbit enclosure', unit: 'm', r: [1, 3], edge: 'mesh fencing', edgePrice: [4, 9], cover: 'artificial grass', coverPrice: [12, 25] },
      box: { what: 'a fish tank', unit: 'cm', l: [60, 120], w: [30, 50], d: [40, 60], fill: 'water', litres: true },
      cyl: { what: 'a cylindrical water tank for an animal unit', r: [0.4, 0.7], h: [1, 1.5], rate: [10, 25] },
      diag: { what: 'a rectangular dog run', a: 'width', b: 'length', find: 'the diagonal', unit: 'm', aR: [2, 4], bR: [5, 10] },
      slope: { thing: 'A dog ramp into a van', rise: 'the height of the van floor', Lr: [1.2, 2.5], unit: 'm', limitText: 'Older dogs need a ramp angle of no more than 25°.', limit: 25, min: false, h: [0.4, 0.8], d: [1, 2], riseWord: 'A dog ramp rises', overWord: 'over a horizontal distance of' },
      data: { what: 'the weights, in grams, of the puppies in a litter', range: [300, 600] },
      freq: { label: 'Puppies per litter', start: 2 },
      prob: { container: 'litter', items: 'puppies', a: 'black', b: 'brown' },
      tol: { what: "A kitten's weight", unit: 'g', range: [300, 900], nearest: 10 },
      sched: { a: 'The cats are fed', b: 'the rabbits are checked', unit: 'hours', pool: [2, 3, 4, 6] },
      pairs: { a: 'chew toys', b: 'treat bags' },
      temp: () => {
        const day = R(26, 32), drop = R(6, 12), night = day - drop, min = R(18, 22);
        return {
          paras: [`A reptile vivarium is kept at ${day}°C during the day.`, `At night the temperature falls by ${drop} degrees.`, `The reptile needs a night temperature of at least ${min}°C.`, 'Is the night temperature high enough? Show how you decide.'],
          ans: `${night >= min ? 'Yes' : 'No'} (${night}°C)`, work: [`${day} ${M} ${drop} = ${night}°C`, `${night >= min ? '≥' : '&lt;'} ${min}°C`],
        };
      },
      change: { what: 'The number of dogs boarded at a kennels each month', range: [60, 240] },
      depreciate: { item: 'an animal ambulance', value: [15000, 35000], rate: [12, 20] },
      rate: { worker: 'kennel assistant', verb: 'clean', unit: 'kennels', per: [3, 6] },
      sf: null,
      formulaH: () => {
        const w = R(8, 40), mgkg = pick([2, 2.5, 5]), tab = pick([10, 25, 50]), dose = w * mgkg, tabs = dose / tab;
        const halves = Math.round(tabs * 2) / 2;
        return {
          paras: [`A vet prescribes a medicine at a dose of ${num(mgkg)} mg per kg of body weight.`, `A dog weighs ${w} kg. The medicine comes as ${tab} mg tablets, which can be cut in half.`, 'How many tablets should the dog be given, to the nearest half tablet?'],
          ans: `${num(halves)} tablet${halves === 1 ? '' : 's'}`, work: [`dose = ${w} ${TIMES} ${num(mgkg)} = ${num(dose)} mg`, `${num(dose)} ${DIV} ${tab} = ${dp(tabs, 2)} → ${num(halves)}`],
        };
      },
    },
    {
      id: 'equine', label: 'Equine',
      roles: ['a groom', 'a stable hand', 'an equine apprentice', 'a trainee riding instructor'],
      buy: [{ one: 'bale of hay', many: 'bales of hay', price: [5, 9] }, { one: 'bag of horse feed', many: 'bags of horse feed', price: [12, 22] },
        { one: 'bale of shavings', many: 'bales of shavings', price: [9, 14] }, { one: 'tub of hoof oil', many: 'tubs of hoof oil', price: [8, 15] }],
      pay: { role: 'stable hand', rate: [9, 12] },
      service: { who: 'A farrier', fee: 'call-out charge', fixed: [20, 40], rate: [70, 110], unit: 'horse' },
      mix: [{ what: 'a hard-feed mix for horses', a: 'chaff', b: 'pellets', unit: 'kg', ratios: [[2, 1], [3, 1], [3, 2], [5, 2]] }, { what: 'a stable bedding mix', a: 'wood shavings', b: 'straw', unit: 'kg', ratios: [[3, 1], [2, 1], [5, 2]] }],
      stock: { container: 'barn', items: 'bales of hay', range: [60, 240] },
      rect: { what: 'a stable floor', cover: 'rubber stable mats', pack: 'mat', packArea: [2, 2.2, 2.5], price: [35, 55] },
      circle: { what: 'a circular lunge pen', unit: 'm', r: [8, 12], edge: 'post-and-rail fencing', edgePrice: [15, 30], cover: 'rubber surface', coverPrice: [8, 15] },
      box: { what: 'a water trough', unit: 'cm', l: [120, 200], w: [40, 60], d: [40, 50], fill: 'water', litres: true },
      cyl: { what: 'a cylindrical water tank on a yard', r: [0.5, 0.9], h: [1, 1.6], rate: [15, 30] },
      diag: { what: 'a rectangular riding arena', a: 'width', b: 'length', find: 'the diagonal', unit: 'm', aR: [20, 30], bR: [40, 60] },
      slope: { thing: 'A horsebox ramp', rise: 'the height of the horsebox floor', Lr: [1.8, 2.8], unit: 'm', limitText: 'A yard rule says a horsebox ramp is only used if its angle is less than 25°.', limit: 25, min: false, h: [0.6, 1.1], d: [1.5, 2.6], riseWord: 'A horsebox ramp rises', overWord: 'over a horizontal distance of' },
      data: { what: 'the weights, in kilograms, of some horses on a yard', range: [450, 600] },
      freq: { label: 'Riding lessons per week', start: 0 },
      prob: { container: 'yard', items: 'horses', a: 'grey', b: 'bay' },
      tol: { what: "A horse's height", unit: 'cm', range: [150, 170], nearest: 1 },
      sched: { a: 'The horses are given hay', b: 'the water buckets are refilled', unit: 'hours', pool: [2, 3, 4, 6] },
      pairs: { a: 'hoof picks', b: 'grooming brushes' },
      temp: () => {
        const t0 = -R(3, 8), r = R(1, 3), hrs = Math.ceil((1 - t0) / r), start = R(5, 7) * 60;
        return {
          paras: [`At ${clock(start)} the temperature on a yard is ${num(t0)}°C and the water troughs are frozen.`, `The temperature rises by ${r} degree${r === 1 ? '' : 's'} every hour.`, 'The ice melts once the temperature is above 0°C.', 'At what time, on the hour, is the temperature first above 0°C?'],
          ans: clock(start + hrs * 60), work: [`${num(t0)} + ${r} ${TIMES} ${hrs} = ${num(t0 + r * hrs)}°C`],
        };
      },
      change: { what: 'The number of riding lessons booked each month', range: [80, 300] },
      depreciate: { item: 'a horsebox', value: [15000, 40000], rate: [10, 18] },
      rate: { worker: 'groom', verb: 'muck out', unit: 'stables', per: [2, 4] },
      sf: null,
      formulaH: () => {
        const g = R(170, 200), l = R(150, 180), w = (g * g * l) / 11877;
        return {
          paras: ["A horse's weight can be estimated using the formula", mx(`weight (kg) = ${fracHTML(`girth<sup>2</sup> ${TIMES} length`, '11 877')}`), 'where the girth and the length are measured in centimetres.', `A horse has a girth of ${g} cm and a length of ${l} cm. Estimate its weight, to the nearest kilogram.`],
          ans: `${Math.round(w)} kg`, work: [`${g}<sup>2</sup> = ${num(g * g)}`, `${num(g * g)} ${TIMES} ${l} ${DIV} 11 877 = ${dp(w, 1)}`],
        };
      },
    },
    {
      id: 'media', label: 'Creative media',
      roles: ['a video editor', 'a photography student', 'a graphic design apprentice', 'a sound technician', 'a games design student'],
      buy: [{ one: 'memory card', many: 'memory cards', price: [12, 35] }, { one: 'camera battery', many: 'camera batteries', price: [20, 45] },
        { one: 'pack of photo paper', many: 'packs of photo paper', price: [8, 20] }, { one: 'LED panel light', many: 'LED panel lights', price: [40, 90] }],
      pay: { role: 'junior video editor', rate: [9, 14] },
      service: { who: 'A wedding photographer', fee: 'booking fee', fixed: [50, 120], rate: [40, 80], unit: 'hour' },
      mix: [{ what: 'the budget for a short film', a: 'equipment', b: 'crew', unit: '£', ratios: [[3, 2], [2, 3], [5, 3], [3, 1]] }, { what: 'the budget for a photo shoot', a: 'equipment hire', b: 'printing', unit: '£', ratios: [[3, 2], [5, 1], [4, 3]] }],
      stock: { container: 'box', items: 'printed posters', range: [100, 400] },
      rect: { what: 'a studio wall', cover: 'green-screen paint', pack: 'tin', packArea: [8, 10, 12], price: [25, 50] },
      circle: { what: 'a circular ring light', unit: 'cm', r: [20, 45], edge: 'LED strip', edgePrice: [6, 12], cover: null },
      box: null,
      cyl: null,
      diag: { what: 'a rectangular TV screen', a: 'width', b: 'height', find: 'the diagonal', unit: 'cm', aR: [80, 120], bR: [45, 70] },
      slope: { thing: 'A camera crane arm', rise: 'the height of the camera above the pivot', Lr: [2, 5], unit: 'm', limitText: 'For this shot, the arm must be raised to at least 30°.', limit: 30, min: true, h: [0.8, 2.5], d: [1.5, 3.5], riseWord: 'A camera crane arm rises', overWord: 'over a horizontal distance of' },
      data: { what: 'the number of views, in hundreds, of a video on each day', range: [12, 60] },
      freq: { label: 'Retakes per scene', start: 0 },
      prob: { container: 'box', items: 'memory cards', a: 'faulty', b: 'working' },
      tol: { what: 'A video advert', unit: 'seconds', range: [20, 60], nearest: 1 },
      sched: { a: 'A social media post goes out', b: 'a newsletter is sent', unit: 'days', pool: [2, 3, 4, 5, 6, 7, 10] },
      pairs: { a: 'AA batteries', b: 'memory cards' },
      temp: null,
      change: { what: 'The number of followers on a video channel', range: [400, 2000] },
      depreciate: { item: 'a professional camera', value: [1500, 6000], rate: [15, 30] },
      rate: { worker: 'video editor', verb: 'edit', unit: 'minutes of finished video', per: [3, 8] },
      sf: (T) => {
        if (T === 'F') {
          const mb = pick([2, 2.5, 4, 5, 8]), e = 11 + R(0, 1), n = (5 * 10 ** e) / (mb * 1e6);
          return { paras: [`A photo is ${num(mb)} ${TIMES} 10<sup>6</sup> bytes.`, `A hard drive can store 5 ${TIMES} 10<sup>${e}</sup> bytes.`, 'How many photos can the hard drive store? Give your answer in standard form.'], ans: sfOf(n), work: [`5 ${TIMES} 10<sup>${e}</sup> ${DIV} (${num(mb)} ${TIMES} 10<sup>6</sup>) = ${sfOf(n)}`] };
        }
        return null;
      },
      formulaH: () => {
        const [w, h] = pick([[1920, 1080], [3840, 2160], [1280, 720], [2560, 1440]]), bytes = w * h * 3, mb = bytes / 1e6;
        return {
          paras: ['The size, in bytes, of an uncompressed image is', mx(`size = width ${TIMES} height ${TIMES} 3`), 'where the width and height are measured in pixels.', `An image is ${w} pixels wide and ${h} pixels high. Work out its size in megabytes (1 MB = 10<sup>6</sup> bytes). Give your answer to 1 decimal place.`],
          ans: `${dp(mb, 1)} MB`, work: [`${w} ${TIMES} ${h} ${TIMES} 3 = ${num(bytes)} bytes`, `${DIV} 10<sup>6</sup> = ${dp(mb, 2)} MB`],
        };
      },
    },
    {
      id: 'hair', label: 'Hair & beauty',
      roles: ['an apprentice hairdresser', 'a junior stylist', 'a beauty therapist', 'a nail technician', 'a trainee barber'],
      buy: [{ one: 'bottle of shampoo', many: 'bottles of shampoo', price: [6, 15] }, { one: 'tube of hair colour', many: 'tubes of hair colour', price: [5, 12] },
        { one: 'bottle of nail varnish', many: 'bottles of nail varnish', price: [3, 9] }, { one: 'pack of foils', many: 'packs of foils', price: [4, 10] }],
      pay: { role: 'apprentice hairdresser', rate: [7, 11] },
      service: { who: 'A mobile hairdresser', fee: 'travel charge', fixed: [5, 15], rate: [20, 40], unit: 'client' },
      mix: [{ what: 'a hair colour mix', a: 'colour', b: 'developer', unit: 'ml', ratios: [[1, 1], [1, 2], [2, 3]] }, { what: 'a lightener mix', a: 'developer', b: 'bleach powder', unit: 'g', ratios: [[2, 1], [3, 1]] }],
      stock: { container: 'delivery', items: 'bottles of conditioner', range: [48, 240] },
      rect: { what: 'a salon floor', cover: 'vinyl flooring', pack: 'pack', packArea: [2, 2.5, 3], price: [30, 60] },
      circle: { what: 'a circular salon mirror', unit: 'cm', r: [30, 50], edge: 'decorative trim', edgePrice: [5, 12], cover: null },
      box: null,
      cyl: null,
      diag: { what: 'a rectangular salon mirror', a: 'width', b: 'height', find: 'the diagonal', unit: 'cm', aR: [50, 90], bR: [100, 150] },
      slope: { thing: 'The backrest of a backwash chair', rise: 'the height of the top of the backrest above the seat', Lr: [70, 90], unit: 'cm', limitText: 'For a comfortable hair wash the backrest should be at no more than 40° to the horizontal.', limit: 40, min: false, h: [40, 70], d: [50, 80], riseWord: 'The backrest of a backwash chair rises', overWord: 'over a horizontal distance of' },
      data: { what: 'the number of clients seen by a salon each day', range: [8, 25] },
      freq: { label: 'Treatments booked per client', start: 1 },
      prob: { container: 'box', items: 'nail varnishes', a: 'red', b: 'pink' },
      tol: { what: "A client's hair", unit: 'cm', range: [15, 40], nearest: 0.5 },
      sched: { a: 'One client has a root touch-up', b: 'another client has a cut', unit: 'weeks', pool: [3, 4, 5, 6, 8] },
      pairs: { a: 'hair grips', b: 'hair bands' },
      temp: null,
      change: { what: 'The number of clients a salon sees each week', range: [60, 240] },
      depreciate: { item: 'a set of salon chairs', value: [2000, 8000], rate: [15, 25] },
      rate: { worker: 'nail technician', verb: 'complete', unit: 'manicures', per: [2, 3] },
      sf: null,
      formulaH: null,
    },
  ];

  // ===================== EXTRA SCENARIOS =====================
  // More situations for each area, merged into the packs above, so new questions vary.
  const EXTRA = {
    construction: {
      buy: [{ one: 'bag of sand', many: 'bags of sand', price: [3, 6] }, { one: 'sheet of plasterboard', many: 'sheets of plasterboard', price: [7, 12] },
        { one: 'tin of paint', many: 'tins of paint', price: [15, 30] }, { one: 'roll of insulation', many: 'rolls of insulation', price: [18, 30] }],
      pay: [{ role: 'apprentice joiner', rate: [7, 12] }, { role: 'site labourer', rate: [11, 14] }],
      service: [{ who: 'An electrician', fee: 'call-out charge', fixed: [40, 80], rate: [35, 55], unit: 'hour' },
        { who: 'A skip-hire firm', fee: 'delivery charge', fixed: [30, 60], rate: [25, 45], unit: 'day' }],
      mix: [{ what: 'a concrete mix', a: 'ballast', b: 'cement', unit: 'kg', ratios: [[4, 1], [5, 1], [6, 1]] }],
      stock: [{ container: 'pallet', items: 'concrete blocks', range: [72, 240] }, { container: 'van', items: 'lengths of copper pipe', range: [40, 160] },
        { container: 'delivery', items: 'roof tiles', range: [300, 900] }],
      rect: [{ what: 'a bathroom wall', cover: 'wall tiles', pack: 'box', packArea: [0.5, 1, 1.2], price: [15, 30], l: [2, 3.5], w: [2, 2.5] },
        { what: 'a living room ceiling', cover: 'ceiling paint', pack: 'tin', packArea: [10, 12, 15], price: [18, 32] },
        { what: 'a patio', cover: 'paving slabs', pack: 'pack', packArea: [2, 2.5, 3], price: [30, 55] }],
      circle: [{ what: 'a circular garden pond', unit: 'm', r: [1, 3], edge: 'paving edging', edgePrice: [10, 18], cover: 'pond liner', coverPrice: [6, 12] },
        { what: 'a circular flower bed', unit: 'm', r: [1, 2.5], edge: 'brick edging', edgePrice: [12, 20], cover: 'bark mulch', coverPrice: [4, 8] }],
      box: [{ what: 'a concrete footing for a garden wall', unit: 'm', l: [4, 8], w: [0.4, 0.6], d: [0.2, 0.4], fill: 'concrete', perM3: [95, 130] },
        { what: 'a trench for a drainage pipe', unit: 'm', l: [5, 12], w: [0.3, 0.5], d: [0.5, 0.8], fill: 'gravel', perM3: [40, 70] }],
      cyl: [{ what: 'a cylindrical mould for a concrete pillar', r: [0.15, 0.3], h: [1, 2], rate: [20, 40], liquid: 'concrete' }],
      diag: [{ what: 'a rectangular window', a: 'width', b: 'height', find: 'the diagonal', unit: 'cm', aR: [60, 120], bR: [90, 150] },
        { what: 'a rectangular shed base', a: 'width', b: 'length', find: 'the diagonal (used to check the corners are square)', unit: 'm', aR: [2, 3], bR: [3, 4] }],
      slope: [{ thing: 'A ladder', rise: 'how far up the wall the ladder reaches', Lr: [3, 7], unit: 'm', angle: [65, 80],
        limitText: 'Safety guidance says a ladder should make an angle of at least 70° with the ground.', limit: 70, min: true, h: [3, 6], d: [0.8, 2.5],
        hText: (h, d, u) => `A ladder reaches ${h} ${u} up a vertical wall. The foot of the ladder is ${d} ${u} from the wall.` }],
      data: [{ what: 'the number of hours worked by an apprentice each week', range: [30, 40] }, { what: 'the number of roof tiles fixed each day', range: [150, 300] }],
      freq: [{ label: 'Bricks damaged per pallet', start: 0 }, { label: 'Site visits per week', start: 1 }],
      prob: [{ container: 'stack', items: 'lengths of timber', a: 'warped', b: 'straight' }, { container: 'pallet', items: 'bricks', a: 'chipped', b: 'perfect' }],
      tol: [{ what: 'A wall', unit: 'm', range: [3, 8], nearest: 0.1 }, { what: 'A window opening', unit: 'mm', range: [900, 1500], nearest: 5 }],
      sched: [{ a: 'Scaffolding is inspected', b: 'the site first-aid kit is checked', unit: 'days', pool: [5, 7, 10, 14] },
        { a: 'The cement mixer is serviced', b: 'the site generator is serviced', unit: 'weeks', pool: [3, 4, 6, 8] }],
      pairs: [{ a: 'hinges', b: 'door handles' }, { a: 'nails', b: 'washers' }],
      change: [{ what: 'The price of a tonne of sand', range: [40, 80] }, { what: 'The number of apprentices working on a site', range: [20, 60] }],
      depreciate: [{ item: 'a cement mixer', value: [500, 1500], rate: [15, 25] }, { item: 'a mini digger', value: [15000, 30000], rate: [10, 18] }],
      rate: [{ worker: 'plasterer', verb: 'plaster', unit: 'square metres of wall', per: [8, 14] }, { worker: 'tiler', verb: 'lay', unit: 'tiles', per: [20, 40] }],
      journey: [{ who: 'A delivery lorry', from: "the builders' merchant", to: 'a building site' }, { who: 'A site van', from: 'the depot', to: 'a new housing estate' }],
      formulaH: [() => {
        const r = pick([0.15, 0.2, 0.25]), h = pick([2, 2.4, 2.5, 3]), n = R(4, 10), c = R(95, 130), V1 = Math.PI * r * r * h;
        return {
          paras: ['The volume of a cylinder is', mx(`${it('V')} = π${it('r')}<sup>2</sup>${it('h')}`), `A builder makes ${n} concrete pillars. Each is a cylinder with radius ${num(r)} m and height ${num(h)} m.`, `Concrete costs £${c} per m³. Work out the total cost of the concrete, to the nearest pound.`],
          ans: `£${num(Math.round(V1 * n * c))}`, work: [`one pillar: π ${TIMES} ${num(r)}<sup>2</sup> ${TIMES} ${num(h)} = ${dp(V1, 4)} m³`, `${n} pillars: ${dp(V1 * n, 4)} m³`, `${TIMES} £${c} = ${money(V1 * n * c)}`],
        };
      }, () => {
        const rise = R(150, 220), going = R(220, 300), val = 2 * rise + going, ok = val >= 550 && val <= 700;
        return {
          paras: ['For a staircase to be comfortable, building guidance says', mx(`550 ${LE} 2${it('R')} + ${it('G')} ${LE} 700`), `where ${it('R')} is the rise of each step and ${it('G')} is the going (depth), both in mm.`, `A staircase has a rise of ${rise} mm and a going of ${going} mm. Does it meet the guidance? Show your working.`],
          ans: `${ok ? 'Yes' : 'No'} (2${it('R')} + ${it('G')} = ${val})`, work: [`2 ${TIMES} ${rise} + ${going} = ${val}`, ok ? 'between 550 and 700' : 'not between 550 and 700'],
        };
      }],
    },
    hsc: {
      buy: [{ one: 'pack of incontinence pads', many: 'packs of incontinence pads', price: [6, 12] }, { one: 'bottle of liquid soap', many: 'bottles of liquid soap', price: [2, 5] },
        { one: 'roll of paper towel', many: 'rolls of paper towel', price: [2, 4] }, { one: 'pack of wet wipes', many: 'packs of wet wipes', price: [1, 3] }],
      pay: [{ role: 'nursery practitioner', rate: [10.5, 12.5] }, { role: 'healthcare support worker', rate: [11, 14] }],
      service: [{ who: 'A private physiotherapist', fee: 'assessment fee', fixed: [30, 60], rate: [40, 60], unit: 'session' },
        { who: 'A minibus company', fee: 'booking fee', fixed: [20, 40], rate: [15, 25], unit: 'hour' }],
      mix: [{ what: 'a fruit punch for a care home party', a: 'orange juice', b: 'lemonade', unit: 'ml', ratios: [[2, 3], [3, 2], [1, 2]] }],
      stock: [{ container: 'medicine trolley', items: 'tablets', range: [120, 480] }, { container: 'nursery cupboard', items: 'nappies', range: [96, 384] },
        { container: 'store room', items: 'packs of wipes', range: [60, 240] }],
      rect: [{ what: 'a nursery play area', cover: 'soft play tiles', pack: 'pack', packArea: [1, 2, 4], price: [25, 60] },
        { what: 'a care home lounge wall', cover: 'paint', pack: 'tin', packArea: [10, 12], price: [18, 30], w: [2.4, 2.8] }],
      circle: [{ what: 'a circular activity table', unit: 'm', r: [0.5, 1], edge: 'protective rubber edging', edgePrice: [5, 10], cover: 'wipe-clean vinyl', coverPrice: [12, 20] },
        { what: 'a circular nursery sandpit', unit: 'm', r: [0.8, 1.5], edge: 'timber edging', edgePrice: [6, 12], cover: 'safety matting', coverPrice: [20, 40] }],
      box: [{ what: 'a nursery sand tray', unit: 'cm', l: [60, 100], w: [40, 60], d: [10, 20], fill: 'play sand', litres: true },
        { what: 'a paddling pool for a nursery', unit: 'cm', l: [150, 250], w: [100, 150], d: [20, 40], fill: 'water', litres: true }],
      cyl: [{ what: 'a cylindrical water-cooler bottle', r: [0.13, 0.15], h: [0.4, 0.5], rate: [2, 4] }],
      diag: [{ what: 'a rectangular nursery play mat', a: 'width', b: 'length', find: 'the diagonal', unit: 'cm', aR: [100, 150], bR: [150, 200] },
        { what: 'a rectangular care home garden', a: 'width', b: 'length', find: 'a diagonal path across it', unit: 'm', aR: [8, 15], bR: [15, 25] }],
      slope: [{ thing: 'A hospital bed backrest', rise: 'the height of the top of the backrest above the mattress', Lr: [70, 90], unit: 'cm', angle: [20, 45],
        limitText: 'To reduce the risk of chest infections, the backrest should be raised to at least 30°.', limit: 30, min: true, h: [30, 50], d: [60, 80], riseWord: 'A hospital bed backrest rises', overWord: 'over a horizontal distance of' }],
      data: [{ what: 'the number of hours of sleep recorded for some residents', range: [5, 10] }, { what: 'the number of children attending a nursery each day', range: [18, 40] }],
      freq: [{ label: 'Hospital visits per month', start: 0 }, { label: 'Portions of fruit eaten per day', start: 0 }],
      prob: [{ container: 'nursery group', items: 'children', a: 'left-handed', b: 'right-handed' }, { container: 'ward', items: 'patients', a: 'diabetic', b: 'non-diabetic' }],
      tol: [{ what: "A baby's weight", unit: 'kg', range: [3, 9], nearest: 0.1 }, { what: "A patient's height", unit: 'cm', range: [150, 190], nearest: 1 }],
      sched: [{ a: 'Patient A has their blood pressure checked', b: 'Patient B has their dressing changed', unit: 'hours', pool: [2, 3, 4, 6] },
        { a: 'The nursery has a fire drill', b: 'a first-aid refresher session', unit: 'weeks', pool: [4, 6, 8, 12] }],
      pairs: [{ a: 'name badges', b: 'lanyards' }, { a: 'paper cups', b: 'lids' }],
      change: [{ what: 'The number of patients seen in a clinic each day', range: [40, 120] }, { what: 'The number of children on a nursery waiting list', range: [20, 60] }],
      depreciate: [{ item: 'a minibus with a wheelchair lift', value: [20000, 45000], rate: [10, 18] }, { item: 'an electric profiling bed', value: [1500, 4000], rate: [12, 20] }],
      rate: [{ worker: 'nursery practitioner', verb: 'change', unit: 'nappies', per: [6, 10] }, { worker: 'care assistant', verb: 'serve', unit: 'meals', per: [12, 20] }],
      journey: [{ who: 'A community nurse', from: 'the health centre', to: "a patient's home" }, { who: 'A patient transport minibus', from: 'a care home', to: 'the hospital' }],
      formulaH: [() => {
        const m = R(50, 110), hc = R(150, 195), h = hc / 100, bmi = m / (h * h), ok = bmi >= 18.5 && bmi < 25;
        return {
          paras: ['Body mass index (BMI) is worked out using', mx(`BMI = ${fracHTML('mass in kg', '(height in m)<sup>2</sup>')}`), 'A healthy BMI is from 18.5 up to 24.9.', `A patient has a mass of ${m} kg and a height of ${hc} cm. Is the patient's BMI in the healthy range?`],
          ans: `${ok ? 'Yes' : 'No'} (BMI = ${dp(bmi, 1)})`, work: [`height = ${num(h)} m`, `${m} ${DIV} ${num(h)}<sup>2</sup> = ${dp(bmi, 2)}`],
        };
      }],
    },
    it: {
      buy: [{ one: 'HDMI cable', many: 'HDMI cables', price: [3, 9] }, { one: 'keyboard', many: 'keyboards', price: [8, 25] },
        { one: 'printer cartridge', many: 'printer cartridges', price: [15, 40] }, { one: 'webcam', many: 'webcams', price: [20, 45] }],
      pay: [{ role: 'trainee web developer', rate: [8, 13] }, { role: 'help-desk assistant', rate: [10.5, 13] }],
      service: [{ who: 'A web designer', fee: 'set-up fee', fixed: [100, 250], rate: [25, 45], unit: 'page' },
        { who: 'A cloud storage company', fee: 'set-up fee', fixed: [10, 30], rate: [3, 8], unit: 'month' }],
      mix: [{ what: 'a help-desk team', items: 'staff', a: 'apprentices', b: 'qualified technicians', unit: '', ratios: [[1, 3], [2, 5], [1, 4]] }],
      stock: [{ container: 'box', items: 'network cables', range: [50, 200] }, { container: 'storeroom', items: 'USB sticks', range: [100, 400] },
        { container: 'help-desk queue', items: 'support tickets', range: [60, 240], did: 'resolved', does: 'resolves' }],
      rect: [{ what: 'an office floor', cover: 'carpet tiles', pack: 'box', packArea: [4, 5], price: [30, 60] },
        { what: 'a computer room wall', cover: 'whiteboard paint', pack: 'tin', packArea: [5, 8], price: [35, 60], w: [2.2, 2.6] }],
      circle: [{ what: 'a circular meeting table', unit: 'm', r: [0.6, 1.2], edge: 'cable-management trim', edgePrice: [8, 15], cover: 'anti-glare laminate', coverPrice: [30, 50] }],
      box: [{ what: 'a shipping box for a desktop computer', unit: 'cm', l: [45, 60], w: [20, 30], d: [40, 50], fill: 'packing space', litres: true }],
      diag: [{ what: 'a rectangular laptop screen', a: 'width', b: 'height', find: 'the diagonal', unit: 'cm', aR: [28, 36], bR: [17, 23] },
        { what: 'a rectangular interactive whiteboard', a: 'height', b: 'width', find: 'the diagonal', unit: 'cm', aR: [100, 130], bR: [150, 200] }],
      slope: [{ thing: 'A wheelchair ramp into a computer room', rise: 'the height of the top of the ramp', Lr: [2, 5], unit: 'm', angle: [3, 12],
        limitText: 'Building regulations say a wheelchair ramp must slope at no more than 5°.', limit: 5, min: false, h: [0.2, 0.5], d: [3, 7], riseWord: 'A wheelchair ramp rises', overWord: 'over a horizontal distance of' }],
      data: [{ what: 'the number of support tickets closed each day', range: [12, 40] }, { what: 'the file sizes, in MB, of some photos', range: [2, 9] }],
      freq: [{ label: 'Login failures per user', start: 0 }, { label: 'Devices per student', start: 0 }],
      prob: [{ container: 'server rack', items: 'hard drives', a: 'failed', b: 'healthy' }, { container: 'box', items: 'laptop chargers', a: 'faulty', b: 'working' }],
      tol: [{ what: "A laptop's battery life", unit: 'minutes', range: [200, 480], nearest: 10 }, { what: 'A desk', unit: 'cm', range: [120, 180], nearest: 1 }],
      sched: [{ a: 'Software updates are installed', b: 'passwords must be changed', unit: 'days', pool: [7, 14, 30, 45, 60] },
        { a: 'The printers are serviced', b: 'the projectors are checked', unit: 'weeks', pool: [3, 4, 6, 8] }],
      pairs: [{ a: 'screws', b: 'rack nuts' }, { a: 'HDMI cables', b: 'adapters' }],
      change: [{ what: 'The average download speed, in Mbps,', range: [40, 200] }, { what: 'The number of visitors to a website each day', range: [200, 1000] }],
      depreciate: [{ item: 'a network server', value: [3000, 9000], rate: [20, 30] }, { item: 'an interactive whiteboard', value: [1500, 4000], rate: [15, 25] }],
      rate: [{ worker: 'printer', verb: 'print', unit: 'pages', per: [600, 1200] }, { worker: 'help-desk assistant', verb: 'resolve', unit: 'support tickets', per: [4, 8] }],
      journey: [{ who: 'An IT engineer', from: 'the office', to: "a client's site" }],
      formulaH: [() => {
        const len = pick([4, 5, 6]), g = pick([500, 1000, 2000, 5000]), N = 26 ** len, hrs = N / g / 3600;
        return {
          paras: [`A password is made of ${len} lowercase letters. The number of possible passwords is`, mx(`26<sup>${len}</sup>`), `A computer can try ${num(g)} passwords per second.`, 'How many hours would it take to try every possible password? Give your answer to 1 decimal place.'],
          ans: `${dp(hrs, 1)} hours`, work: [`26<sup>${len}</sup> = ${num(N)}`, `${num(N)} ${DIV} ${num(g)} = ${dp(N / g, 1)} seconds`, `${DIV} 3600 = ${dp(hrs, 2)} hours`],
        };
      }],
    },
    engineering: {
      buy: [{ one: 'pack of washers', many: 'packs of washers', price: [2, 6] }, { one: 'cutting disc', many: 'cutting discs', price: [2, 5] },
        { one: 'litre of hydraulic oil', many: 'litres of hydraulic oil', price: [4, 9] }, { one: 'pair of safety gloves', many: 'pairs of safety gloves', price: [3, 8] }],
      pay: [{ role: 'CNC machinist', rate: [11, 15] }, { role: 'maintenance apprentice', rate: [7.5, 11] }],
      service: [{ who: 'A laser-cutting company', fee: 'set-up charge', fixed: [30, 60], rate: [2, 6], unit: 'part' },
        { who: 'A crane-hire firm', fee: 'delivery charge', fixed: [150, 300], rate: [60, 95], unit: 'hour' }],
      mix: [{ what: 'a brass alloy', a: 'copper', b: 'zinc', unit: 'kg', ratios: [[2, 1], [3, 2], [7, 3]] }],
      stock: [{ container: 'tray', items: 'machined parts', range: [100, 400] }, { container: 'box', items: 'bolts', range: [200, 1000] }],
      rect: [{ what: 'a factory loading bay floor', cover: 'anti-slip coating', pack: 'tin', packArea: [8, 10], price: [45, 80] }],
      circle: [{ what: 'a circular saw blade', unit: 'cm', r: [10, 20], edge: 'protective rubber guard', edgePrice: [4, 9], cover: null },
        { what: 'a circular tank lid', unit: 'm', r: [0.5, 1.5], edge: 'rubber seal', edgePrice: [6, 12], cover: 'anti-rust coating', coverPrice: [15, 30] }],
      box: [{ what: 'a hydraulic oil reservoir', unit: 'cm', l: [30, 60], w: [20, 40], d: [20, 40], fill: 'hydraulic oil', litres: true }],
      cyl: [{ what: 'a cylindrical hydraulic oil tank', r: [0.2, 0.35], h: [0.6, 1], rate: [4, 10], liquid: 'hydraulic oil' }],
      diag: [{ what: 'a rectangular machine guard', a: 'width', b: 'height', find: 'a diagonal support bar', unit: 'cm', aR: [50, 90], bR: [60, 120] },
        { what: 'a rectangular workbench top', a: 'width', b: 'length', find: 'the diagonal', unit: 'cm', aR: [60, 90], bR: [150, 240] }],
      slope: [{ thing: 'A loading ramp for a forklift', rise: 'the height of the loading bay', Lr: [4, 10], unit: 'm', angle: [4, 15],
        limitText: 'The forklift can only safely climb ramps of up to 8°.', limit: 8, min: false, h: [0.5, 1.4], d: [5, 12], riseWord: 'A loading ramp rises', overWord: 'over a horizontal distance of' }],
      data: [{ what: 'the times, in minutes, taken to complete a machine service', range: [35, 75] }, { what: 'the number of faulty parts found each day', range: [2, 15] }],
      freq: [{ label: 'Machine breakdowns per week', start: 0 }],
      prob: [{ container: 'tray', items: 'washers', a: 'damaged', b: 'perfect' }, { container: 'batch', items: 'circuit boards', a: 'faulty', b: 'working' }],
      tol: [{ what: 'The diameter of a shaft', unit: 'mm', range: [20, 60], nearest: 0.1 }, { what: 'A metal plate', unit: 'cm', range: [30, 90], nearest: 0.5 }],
      sched: [{ a: 'The conveyor belt is lubricated', b: 'the safety guards are inspected', unit: 'days', pool: [4, 5, 6, 8, 10] },
        { a: 'Robot A is recalibrated', b: 'robot B is recalibrated', unit: 'hours', pool: [3, 4, 6, 8] }],
      pairs: [{ a: 'rivets', b: 'washers' }, { a: 'springs', b: 'pins' }],
      change: [{ what: 'The price of a tonne of steel', range: [400, 900] }, { what: 'The number of faulty parts each month', range: [40, 160] }],
      depreciate: [{ item: 'a forklift truck', value: [12000, 30000], rate: [12, 20] }, { item: 'a 3D printer', value: [2000, 8000], rate: [20, 30] }],
      rate: [{ worker: 'welder', verb: 'weld', unit: 'joints', per: [8, 15] }, { worker: 'robot arm', verb: 'assemble', unit: 'units', per: [30, 60] }],
      journey: [{ who: 'A delivery lorry', from: 'the factory', to: 'a customer' }],
      formulaH: [() => {
        const din = pick([1200, 1440, 1500, 1800, 2400]), t1 = pick([12, 15, 18, 20, 24]), t2 = pick([30, 36, 40, 45, 48, 60]), out = (din * t1) / t2;
        return {
          paras: ['For two gears, the output speed is given by', mx(`output speed = input speed ${TIMES} ${fracHTML('teeth on driver gear', 'teeth on driven gear')}`), `The driver gear has ${t1} teeth and turns at ${num(din)} rpm. The driven gear has ${t2} teeth.`, 'Work out the speed of the driven gear, to the nearest rpm.'],
          ans: `${num(Math.round(out))} rpm`, work: [`${num(din)} ${TIMES} ${t1} ${DIV} ${t2} = ${dp(out, 2)}`],
        };
      }],
    },
    animal: {
      buy: [{ one: 'bag of bird seed', many: 'bags of bird seed', price: [4, 10] }, { one: 'bag of woodchip bedding', many: 'bags of woodchip bedding', price: [6, 12] },
        { one: 'bottle of pet shampoo', many: 'bottles of pet shampoo', price: [4, 9] }, { one: 'box of worming tablets', many: 'boxes of worming tablets', price: [8, 20] }],
      pay: [{ role: 'veterinary care assistant', rate: [10, 12.5] }, { role: 'dog walker', rate: [10, 14] }],
      service: [{ who: 'A dog walker', fee: 'booking fee', fixed: [5, 10], rate: [10, 15], unit: 'walk' },
        { who: 'A cattery', fee: 'admin fee', fixed: [10, 20], rate: [10, 18], unit: 'night' },
        { who: 'A vet', fee: 'consultation fee', fixed: [30, 55], rate: [15, 30], unit: 'injection' }],
      mix: [{ what: 'a guinea pig food mix', a: 'hay', b: 'pellets', unit: 'g', ratios: [[4, 1], [5, 1], [3, 1]] }],
      stock: [{ container: 'freezer', items: 'portions of frozen fish', range: [60, 240] }, { container: 'shelf', items: 'tins of dog food', range: [48, 180] }],
      rect: [{ what: 'a cattery floor', cover: 'vinyl flooring', pack: 'pack', packArea: [2, 2.5], price: [25, 45] },
        { what: 'a reptile room wall', cover: 'waterproof paint', pack: 'tin', packArea: [8, 10], price: [25, 40], w: [2.2, 2.6] }],
      circle: [{ what: 'a circular duck pond', unit: 'm', r: [2, 5], edge: 'wire fencing', edgePrice: [3, 7], cover: 'pond liner', coverPrice: [6, 12] },
        { what: 'a circular dog exercise ring', unit: 'm', r: [5, 10], edge: 'fencing', edgePrice: [8, 15], cover: 'grass seed', coverPrice: [1, 3] }],
      box: [{ what: 'a hamster cage base', unit: 'cm', l: [60, 100], w: [40, 50], d: [15, 25], fill: 'bedding', litres: true }],
      cyl: [{ what: 'a cylindrical pond filter tank', r: [0.3, 0.5], h: [0.6, 1], rate: [5, 15] }],
      diag: [{ what: 'a rectangular rabbit hutch', a: 'width', b: 'length', find: 'the diagonal', unit: 'cm', aR: [50, 70], bR: [120, 180] },
        { what: 'a rectangular paddock for goats', a: 'width', b: 'length', find: 'a diagonal path across it', unit: 'm', aR: [15, 30], bR: [30, 50] }],
      slope: [{ thing: 'A ramp into a chicken coop', rise: 'the height of the coop door', Lr: [60, 120], unit: 'cm', angle: [20, 45],
        limitText: 'Chickens manage ramps best at angles of no more than 35°.', limit: 35, min: false, h: [30, 60], d: [50, 100], riseWord: 'A ramp into a chicken coop rises', overWord: 'over a horizontal distance of' }],
      data: [{ what: 'the number of eggs collected each day', range: [8, 24] }, { what: 'the weights, in kilograms, of some dogs at a rescue centre', range: [6, 35] }],
      freq: [{ label: 'Kittens per litter', start: 2 }, { label: 'Walks per day', start: 1 }],
      prob: [{ container: 'hutch', items: 'rabbits', a: 'male', b: 'female' }, { container: 'tank', items: 'fish', a: 'orange', b: 'silver' }],
      tol: [{ what: "A dog's height at the shoulder", unit: 'cm', range: [30, 70], nearest: 1 }, { what: "A tortoise's shell length", unit: 'mm', range: [100, 250], nearest: 5 }],
      sched: [{ a: 'The fish tank filter is cleaned', b: 'the water is tested', unit: 'days', pool: [3, 4, 5, 6, 7, 10] },
        { a: 'Dog A is given worming tablets', b: 'dog B is given flea treatment', unit: 'weeks', pool: [4, 6, 8, 12] }],
      pairs: [{ a: 'collars', b: 'leads' }, { a: 'food bowls', b: 'water bowls' }],
      change: [{ what: 'The number of animals rehomed by a rescue centre each year', range: [100, 400] }, { what: 'The cost of a large sack of dog food', range: [40, 80] }],
      depreciate: [{ item: 'an X-ray machine at a vet clinic', value: [10000, 30000], rate: [10, 18] }],
      rate: [{ worker: 'dog groomer', verb: 'groom', unit: 'dogs', per: [1, 3] }, { worker: 'animal care apprentice', verb: 'feed', unit: 'animals', per: [15, 30] }],
      journey: [{ who: 'An animal ambulance', from: 'the rescue centre', to: 'the vet hospital' }],
      formulaH: [() => {
        const w = R(5, 40), rer = 70 * w ** 0.75;
        return {
          paras: ["Vets estimate a dog's resting energy requirement (RER), in kcal per day, using", mx(`RER = 70 ${TIMES} ${it('w')}<sup>0.75</sup>`), `where ${it('w')} is the dog's weight in kilograms.`, `Work out the RER of a dog that weighs ${w} kg. Give your answer to the nearest kcal.`],
          ans: `${num(Math.round(rer))} kcal`, work: [`${w}<sup>0.75</sup> = ${dp(w ** 0.75, 3)}`, `70 ${TIMES} ${dp(w ** 0.75, 3)} = ${dp(rer, 1)}`],
        };
      }],
    },
    equine: {
      buy: [{ one: 'bottle of fly spray', many: 'bottles of fly spray', price: [8, 15] }, { one: 'salt lick', many: 'salt licks', price: [4, 9] },
        { one: 'bag of sugar beet', many: 'bags of sugar beet', price: [10, 18] }, { one: 'horse rug', many: 'horse rugs', price: [40, 90] }],
      pay: [{ role: 'groom', rate: [9, 12] }, { role: 'riding instructor', rate: [12, 20] }],
      service: [{ who: 'A riding school', fee: 'registration fee', fixed: [15, 30], rate: [25, 40], unit: 'lesson' },
        { who: 'An equine dentist', fee: 'call-out charge', fixed: [25, 45], rate: [45, 70], unit: 'horse' },
        { who: 'A horse transport company', fee: 'booking fee', fixed: [30, 60], rate: [2, 4], unit: 'mile' }],
      mix: [{ what: 'a fibre feed', a: 'alfalfa', b: 'grass chop', unit: 'kg', ratios: [[1, 2], [1, 3], [2, 3]] }],
      stock: [{ container: 'feed room', items: 'bags of horse feed', range: [30, 120] }, { container: 'barn', items: 'bales of shavings', range: [60, 200] }],
      rect: [{ what: 'an indoor riding arena', cover: 'rubber surface chips', pack: 'tonne bag', packArea: [10, 12, 15], price: [150, 250], l: [30, 40], w: [15, 20], scale: 4 },
        { what: 'a tack room floor', cover: 'rubber matting', pack: 'mat', packArea: [1.8, 2.2], price: [30, 50] }],
      circle: [{ what: 'a circular horse walker', unit: 'm', r: [6, 9], edge: 'rubber kick-board', edgePrice: [20, 35], cover: 'rubber matting', coverPrice: [18, 30] },
        { what: 'a circular water trough', unit: 'cm', r: [40, 60], edge: 'protective rim', edgePrice: [5, 10], cover: null }],
      box: [{ what: 'a feed bin', unit: 'cm', l: [60, 100], w: [40, 60], d: [50, 80], fill: 'feed', litres: true }],
      cyl: [{ what: 'a cylindrical water butt on a yard', r: [0.3, 0.45], h: [0.9, 1.2], rate: [8, 15] }],
      diag: [{ what: 'a rectangular stable', a: 'width', b: 'length', find: 'the diagonal', unit: 'm', aR: [3, 4], bR: [3, 5] },
        { what: 'a rectangular show-jumping arena', a: 'width', b: 'length', find: 'the diagonal', unit: 'm', aR: [30, 45], bR: [50, 70] }],
      slope: [{ thing: 'A sloping field', rise: 'how much higher the top of the field is than the bottom', Lr: [60, 150], unit: 'm', angle: [4, 15],
        limitText: 'A riding school only uses fields for lessons if the slope is less than 10°.', limit: 10, min: false, h: [5, 20], d: [60, 150], riseWord: 'A field rises', overWord: 'over a horizontal distance of' }],
      data: [{ what: 'the times, in seconds, of some show-jumping rounds', range: [55, 80] }, { what: 'the number of hay nets filled each day', range: [10, 30] }],
      freq: [{ label: 'Poles knocked down per round', start: 0 }, { label: 'Hours ridden per week', start: 1 }],
      prob: [{ container: 'field', items: 'horses', a: 'shod', b: 'unshod' }, { container: 'tack room', items: 'saddles', a: 'leather', b: 'synthetic' }],
      tol: [{ what: "A horse's weight", unit: 'kg', range: [400, 650], nearest: 5 }, { what: 'A show jump', unit: 'cm', range: [80, 130], nearest: 5 }],
      sched: [{ a: 'The farrier visits', b: 'the vet does health checks', unit: 'weeks', pool: [4, 5, 6, 8, 12] },
        { a: 'The horses are wormed', b: 'their teeth are checked', unit: 'weeks', pool: [6, 8, 12, 26] }],
      pairs: [{ a: 'stable buckets', b: 'hay nets' }, { a: 'lead ropes', b: 'head collars' }],
      change: [{ what: 'The cost of a tonne of hay', range: [80, 200] }, { what: 'The number of horses at a livery yard', range: [20, 60] }],
      depreciate: [{ item: 'a horse trailer', value: [3000, 9000], rate: [10, 18] }, { item: 'an arena harrow', value: [2000, 6000], rate: [12, 20] }],
      rate: [{ worker: 'groom', verb: 'plait', unit: 'manes', per: [2, 4] }, { worker: 'stable hand', verb: 'fill', unit: 'hay nets', per: [10, 20] }],
      journey: [{ who: 'A horsebox', from: 'the yard', to: 'a show ground' }, { who: 'A farrier', from: 'the forge', to: 'a livery yard' }],
      formulaH: [() => {
        const w = R(9, 13) * 50, n = R(3, 8), bale = pick([15, 20, 25]), daily = 0.02 * w, week = daily * n * 7, bales = Math.ceil(week / bale - 1e-9);
        return {
          paras: ['A horse needs forage equal to 2% of its body weight each day.', `A yard has ${n} horses, each weighing about ${w} kg.`, `Hay comes in bales of ${bale} kg.`, 'How many bales of hay does the yard need for one week?'],
          ans: `${bales} bales`, work: [`per horse per day: 2% of ${w} = ${num(daily)} kg`, `${num(daily)} ${TIMES} ${n} ${TIMES} 7 = ${num(week)} kg`, `${num(week)} ${DIV} ${bale} = ${dp(week / bale, 2)} → ${bales} bales`],
        };
      }],
    },
    media: {
      buy: [{ one: 'tripod', many: 'tripods', price: [25, 60] }, { one: 'microphone', many: 'microphones', price: [30, 80] },
        { one: 'roll of gaffer tape', many: 'rolls of gaffer tape', price: [6, 12] }, { one: 'USB-C cable', many: 'USB-C cables', price: [5, 12] }],
      pay: [{ role: "photographer's assistant", rate: [10.5, 13] }, { role: 'runner on a film set', rate: [10.5, 12] }],
      service: [{ who: 'A recording studio', fee: 'booking fee', fixed: [30, 60], rate: [25, 50], unit: 'hour' },
        { who: 'A print shop', fee: 'set-up charge', fixed: [10, 25], rate: [2, 6], unit: 'poster' }],
      mix: [{ what: 'a photography portfolio', items: 'photos', a: 'colour photos', b: 'black-and-white photos', unit: '', ratios: [[3, 1], [5, 2], [2, 1]] }],
      stock: [{ container: 'box', items: 'flyers', range: [200, 800] }, { container: 'storage drive', items: 'video clips', range: [60, 240], did: 'edited', does: 'edits' }],
      rect: [{ what: 'a gallery wall', cover: 'paint', pack: 'tin', packArea: [10, 12], price: [20, 35], w: [2.4, 3] },
        { what: 'a recording booth wall', cover: 'acoustic foam panels', pack: 'pack', packArea: [1, 1.5, 2], price: [20, 45], w: [2.2, 2.6] }],
      circle: [{ what: 'a circular stage', unit: 'm', r: [2, 4], edge: 'LED strip', edgePrice: [8, 15], cover: 'stage flooring', coverPrice: [25, 45] },
        { what: 'a circular reflector', unit: 'cm', r: [40, 60], edge: 'protective trim', edgePrice: [4, 8], cover: null }],
      box: [{ what: 'a padded camera case', unit: 'cm', l: [40, 60], w: [30, 40], d: [15, 25], fill: 'foam padding', litres: true }],
      diag: [{ what: 'a rectangular photo print', a: 'width', b: 'height', find: 'the diagonal', unit: 'cm', aR: [20, 40], bR: [30, 60] },
        { what: 'a rectangular cinema screen', a: 'height', b: 'width', find: 'the diagonal', unit: 'm', aR: [5, 10], bR: [12, 20] }],
      slope: [{ thing: 'A camera slider', rise: 'how much higher the camera ends up', Lr: [80, 150], unit: 'cm', angle: [8, 30],
        limitText: 'The slider motor only works at angles of up to 20°.', limit: 20, min: false, h: [20, 50], d: [80, 140], riseWord: 'A camera slider rises', overWord: 'over a horizontal distance of' },
        { thing: "A drone's flight path", rise: 'the height the drone climbs', Lr: [50, 200], unit: 'm', angle: [10, 40],
        limitText: 'For a smooth shot, the climb angle must be no more than 30°.', limit: 30, min: false, h: [20, 80], d: [60, 150], riseWord: 'A drone climbs', overWord: 'while travelling a horizontal distance of' }],
      data: [{ what: 'the lengths, in seconds, of some short videos', range: [15, 60] }, { what: 'the number of likes on some posts', range: [40, 150] }],
      freq: [{ label: 'Photos edited per hour', start: 2 }, { label: 'Takes per shot', start: 1 }],
      prob: [{ container: 'box', items: 'camera batteries', a: 'charged', b: 'flat' }, { container: 'folder', items: 'photos', a: 'blurred', b: 'sharp' }],
      tol: [{ what: 'A photo print', unit: 'mm', range: [150, 300], nearest: 1 }, { what: 'A song', unit: 'seconds', range: [150, 240], nearest: 5 }],
      sched: [{ a: 'A podcast episode is released', b: 'a vlog is posted', unit: 'days', pool: [3, 4, 5, 6, 7, 10, 14] },
        { a: 'Camera A takes a time-lapse photo', b: 'camera B takes one', unit: 'minutes', pool: [4, 5, 6, 8, 10] }],
      pairs: [{ a: 'lens caps', b: 'lens cloths' }, { a: 'gel filters', b: 'clips' }],
      change: [{ what: 'The number of subscribers to a podcast', range: [200, 1000] }, { what: 'The price of a camera', range: [400, 1200] }],
      depreciate: [{ item: 'a drone', value: [800, 3000], rate: [20, 35] }, { item: 'a video editing computer', value: [1500, 4000], rate: [25, 35] }],
      rate: [{ worker: 'photographer', verb: 'edit', unit: 'photos', per: [10, 25] }, { worker: 'graphic designer', verb: 'design', unit: 'social media graphics', per: [2, 4] }],
      journey: [{ who: 'A film crew', from: 'the studio', to: 'a filming location' }],
      formulaH: [() => {
        const sr = pick([44100, 48000]), bits = pick([16, 24]), mins = R(2, 6), secs = mins * 60, mb = (sr * bits * 2 * secs) / 8 / 1e6;
        return {
          paras: ['The size, in bytes, of an uncompressed stereo audio file is', mx(`size = ${fracHTML(`sample rate ${TIMES} bit depth ${TIMES} 2 ${TIMES} time in seconds`, 8)}`), `A ${mins}-minute song is recorded at ${num(sr)} samples per second with a bit depth of ${bits}.`, 'Work out the file size in megabytes (1 MB = 10<sup>6</sup> bytes), to 1 decimal place.'],
          ans: `${dp(mb, 1)} MB`, work: [`time = ${secs} s`, `${num(sr)} ${TIMES} ${bits} ${TIMES} 2 ${TIMES} ${secs} ${DIV} 8 = ${num(mb * 1e6)} bytes`, `= ${dp(mb, 2)} MB`],
        };
      }],
    },
    hair: {
      buy: [{ one: 'can of hairspray', many: 'cans of hairspray', price: [3, 8] }, { one: 'tub of hair wax', many: 'tubs of hair wax', price: [5, 12] },
        { one: 'bottle of nail polish remover', many: 'bottles of nail polish remover', price: [2, 5] }, { one: 'pack of towels', many: 'packs of towels', price: [10, 25] }],
      pay: [{ role: 'junior stylist', rate: [10.5, 13] }, { role: 'beauty therapist', rate: [11, 14] }],
      service: [{ who: 'A salon', fee: 'booking deposit', fixed: [10, 20], rate: [15, 30], unit: 'treatment' },
        { who: 'A make-up artist', fee: 'travel charge', fixed: [15, 30], rate: [30, 50], unit: 'person' }],
      mix: [{ what: 'a toner mix', a: 'toner', b: 'developer', unit: 'ml', ratios: [[1, 2], [1, 1]] }],
      stock: [{ container: 'trolley', items: 'foils', range: [100, 500] }, { container: 'drawer', items: 'nail files', range: [40, 160] }],
      rect: [{ what: 'a treatment room wall', cover: 'paint', pack: 'tin', packArea: [10, 12], price: [18, 30], w: [2.4, 2.8] },
        { what: 'a barber shop floor', cover: 'laminate flooring', pack: 'pack', packArea: [1.5, 2], price: [20, 40] }],
      circle: [{ what: 'a circular nail-bar table', unit: 'm', r: [0.5, 0.9], edge: 'chrome trim', edgePrice: [6, 12], cover: 'marble-effect vinyl', coverPrice: [15, 30] },
        { what: 'a circular reception rug', unit: 'm', r: [0.8, 1.5], edge: 'binding tape', edgePrice: [2, 5], cover: 'rug fabric', coverPrice: [20, 40] }],
      box: [{ what: 'a foot spa basin', unit: 'cm', l: [40, 50], w: [30, 40], d: [12, 20], fill: 'warm water', litres: true }],
      cyl: [{ what: 'a cylindrical salon water heater', r: [0.2, 0.3], h: [0.6, 1], rate: [5, 12] }],
      diag: [{ what: 'a rectangular salon window', a: 'width', b: 'height', find: 'the diagonal', unit: 'cm', aR: [100, 180], bR: [120, 200] },
        { what: 'a rectangular treatment couch', a: 'width', b: 'length', find: 'the diagonal', unit: 'cm', aR: [60, 75], bR: [180, 200] }],
      slope: [{ thing: 'A treatment couch backrest', rise: 'the height of the top of the backrest above the couch', Lr: [60, 80], unit: 'cm', angle: [25, 60],
        limitText: 'For a facial, the backrest should be raised to at least 45°.', limit: 45, min: true, h: [40, 60], d: [40, 70], riseWord: 'A treatment couch backrest rises', overWord: 'over a horizontal distance of' }],
      data: [{ what: 'the tips, in pounds, received by a stylist each day', range: [8, 30] }, { what: 'the times, in minutes, taken for some haircuts', range: [25, 50] }],
      freq: [{ label: 'Hair washes per week', start: 1 }, { label: 'Products bought per client', start: 0 }],
      prob: [{ container: 'box', items: 'lipsticks', a: 'matte', b: 'gloss' }, { container: 'drawer', items: 'hairbrushes', a: 'round', b: 'flat' }],
      tol: [{ what: 'A fringe', unit: 'mm', range: [40, 90], nearest: 5 }, { what: 'A treatment', unit: 'minutes', range: [30, 90], nearest: 5 }],
      sched: [{ a: 'The salon orders shampoo', b: 'it orders hair colour', unit: 'days', pool: [6, 8, 9, 10, 12, 14] },
        { a: 'One client has their nails infilled', b: 'another client has their eyebrows shaped', unit: 'weeks', pool: [2, 3, 4, 6] }],
      pairs: [{ a: 'cotton pads', b: 'cotton buds' }, { a: 'combs', b: 'section clips' }],
      change: [{ what: 'The price of a cut and blow-dry', range: [40, 80] }, { what: 'The number of bookings made online each week', range: [60, 200] }],
      depreciate: [{ item: 'a set of hairdryers', value: [800, 2500], rate: [20, 30] }, { item: 'a nail-bar station', value: [1500, 4000], rate: [15, 25] }],
      rate: [{ worker: 'barber', verb: 'complete', unit: 'haircuts', per: [2, 4] }, { worker: 'beauty therapist', verb: 'complete', unit: 'eyebrow shapes', per: [4, 6] }],
      journey: [{ who: 'A mobile beauty therapist', from: 'home', to: "a client's house" }],
      formulaH: [() => {
        const L0 = R(8, 20), g = 1.25, target = L0 + g * R(4, 16), m = (target - L0) / g;
        return {
          paras: ["A client's hair length, <i>L</i> cm, after <i>m</i> months is modelled by", mx(`${it('L')} = ${L0} + 1.25${it('m')}`), `(a) Make ${it('m')} the subject of the formula.`, `(b) The client wants hair ${num(target)} cm long. How many months will this take?`],
          ans: `(a) ${it('m')} = ${fracHTML(`${it('L')} ${M} ${L0}`, '1.25')} &nbsp; (b) ${num(m)} months`, work: [`${it('L')} ${M} ${L0} = 1.25${it('m')}`, `(${num(target)} ${M} ${L0}) ${DIV} 1.25 = ${num(m)}`],
        };
      }],
    },
  };


  // Reusable templates for temperatures and large-number (standard form) questions.
  const tempQ = (place, lo, hi) => () => {
    const t1 = -R(lo[0], lo[1]), t2 = R(hi[0], hi[1]), f = R(3, 12), t3 = t2 - f;
    return {
      paras: [`The temperature ${place} was ${num(t1)}°C at 6 am and ${num(t2)}°C at midday.`, '(a) By how many degrees did the temperature rise?', `(b) By 9 pm it had fallen by ${f} degrees from the midday temperature. What was the temperature at 9 pm?`],
      ans: `(a) ${t2 - t1} degrees &nbsp; (b) ${num(t3)}°C`, work: [`${num(t2)} ${M} (${num(t1)}) = ${t2 - t1}`, `${num(t2)} ${M} ${f} = ${num(t3)}`],
    };
  };
  const sfCost = (text, pence) => (T) => {
    if (T !== 'F') return null;
    const m = pick([1.2, 1.5, 2, 2.4, 2.5, 3, 3.6, 4, 4.5, 5, 6, 8]), e = R(4, 7), p = R(pence[0], pence[1]), tot = (m * 10 ** e * p) / 100;
    const each = p >= 100 ? money(p / 100) : `${p}p`;
    return {
      paras: [text(`${num(m)} ${TIMES} 10<sup>${e}</sup>`), `Each one costs ${each}.`, 'Work out the total cost in pounds. Give your answer in standard form.'],
      ans: `£${sfOf(tot)}`, work: [p >= 100 ? '' : `${p}p = £${num(p / 100)}`, `${num(m)} ${TIMES} 10<sup>${e}</sup> ${TIMES} ${num(p / 100)} = ${num(tot)}`, `= ${sfOf(tot)}`],
    };
  };
  const EXTRA2 = {
    construction: {
      temp: [tempQ('on a building site', [2, 8], [3, 9])],
      sf: [sfCost((n) => `A housing development needs ${n} bricks.`, [40, 70]), sfCost((n) => `A builders' merchant sells ${n} screws in a year.`, [2, 6])],
      cyl: [{ what: 'a cylindrical rainwater tank', r: [0.5, 0.8], h: [1.2, 1.8], rate: [10, 25] }],
    },
    hsc: {
      temp: [tempQ('in a vaccine cold store after the door was left open', [18, 25], [-8, -2]), tempQ('outside a care home on a winter day', [2, 7], [2, 8])],
      sf: [sfCost((n) => `A hospital trust uses ${n} disposable gloves in a year.`, [3, 8])],
    },
    it: {
      temp: [tempQ("by a data centre's outdoor cooling unit", [3, 9], [4, 10])],
      sf: [sfCost((n) => `A company sells ${n} USB cables in a year.`, [80, 250])],
      cyl: [{ what: 'a cylindrical water tank for a cooling system', r: [0.4, 0.6], h: [1, 1.5], rate: [10, 20] }],
      box: [{ what: 'a cuboid fish tank in a server room reception', unit: 'cm', l: [60, 90], w: [30, 40], d: [35, 50], fill: 'water', litres: true }],
    },
    engineering: {
      temp: [tempQ('in a cold-storage warehouse', [15, 22], [-6, -1]), tempQ('in an unheated workshop', [2, 6], [4, 10])],
      sf: [sfCost((n) => `A factory makes ${n} bolts in a year.`, [3, 12])],
      circle: [{ what: 'a circular turntable on a machine', unit: 'm', r: [0.5, 1.2], edge: 'safety strip', edgePrice: [8, 14], cover: 'non-slip coating', coverPrice: [20, 35] }],
    },
    animal: {
      temp: [tempQ('in an outdoor rabbit hutch', [2, 8], [3, 9]), tempQ('in a freezer for frozen animal food after a power cut', [18, 22], [-8, -2])],
      sf: [sfCost((n) => `A pet food company sells ${n} tins of cat food in a year.`, [40, 90]), sfCost((n) => `A bird food supplier sells ${n} fat balls in a year.`, [8, 25])],
    },
    equine: {
      temp: [tempQ('in a stable yard', [3, 9], [2, 8])],
      sf: [sfCost((n) => `A feed company sells ${n} bags of horse feed in a year.`, [900, 1800]), sfCost((n) => `A tack shop chain sells ${n} hoof picks in a year.`, [150, 400])],
    },
    media: {
      temp: [tempQ('at an outdoor film location', [2, 7], [3, 9]), tempQ('at a snowy mountain location for a music video', [6, 14], [-3, 4])],
      sf: [sfCost((n) => `A music streaming service paid for ${n} plays of a song.`, [1, 3])],
      box: [{ what: 'a storage crate for stage props', unit: 'cm', l: [60, 100], w: [40, 60], d: [40, 60], fill: 'storage space', litres: true }],
      circle: [{ what: 'a circular projection screen', unit: 'm', r: [1, 2], edge: 'black border tape', edgePrice: [2, 5], cover: 'projection screen fabric', coverPrice: [15, 30] }],
    },
    hair: {
      temp: [tempQ('in the salon stock room after the heating failed', [1, 4], [8, 14]), () => {
        const tool = -R(3, 10), skin = R(31, 34), up = R(4, 8);
        return {
          paras: [`In a cryotherapy facial, a cooling tool is at ${num(tool)}°C.`, `The client's skin is at ${skin}°C.`, '(a) Work out the difference between the two temperatures.', `(b) The tool warms up by ${up} degrees. Is it still below 0°C?`],
          ans: `(a) ${skin - tool} degrees &nbsp; (b) ${tool + up < 0 ? 'Yes' : 'No'} (${num(tool + up)}°C)`, work: [`${skin} ${M} (${num(tool)}) = ${skin - tool}`, `${num(tool)} + ${up} = ${num(tool + up)}`],
        };
      }],
      sf: [sfCost((n) => `A hair-care company sells ${n} bottles of shampoo in a year.`, [250, 600]), sfCost((n) => `A salon supplier sells ${n} hair grips in a year.`, [1, 4])],
      formulaH: [() => {
        const a = pick([0.4, 0.5, 0.6]), b = R(3, 8), Lh = R(10, 45), t = a * Lh + b, L2 = R(10, 45), t2 = a * L2 + b;
        return {
          paras: ['A salon estimates the blow-dry time, <i>t</i> minutes, for hair of length <i>L</i> cm using', mx(`${it('t')} = ${num(a)}${it('L')} + ${b}`), `(a) Work out ${it('t')} when ${it('L')} = ${Lh}.`, `(b) A blow-dry took ${num(t2)} minutes. Work out the length of the client's hair.`],
          ans: `(a) ${num(t)} minutes &nbsp; (b) ${L2} cm`, work: [`${num(a)} ${TIMES} ${Lh} + ${b} = ${num(t)}`, `(${num(t2)} ${M} ${b}) ${DIV} ${num(a)} = ${L2}`],
        };
      }],
      cyl: [{ what: 'a cylindrical water tank for a salon', r: [0.3, 0.45], h: [0.8, 1.2], rate: [6, 12] }],
      box: [{ what: 'a cuboid wax pot', unit: 'cm', l: [15, 25], w: [15, 20], d: [10, 15], fill: 'wax', litres: true }],
    },
  };

  // ===================== SPORT AND BUSINESS STUDIES =====================
  CONTEXTS.push({
    id: 'sport', label: 'Sport',
    roles: ['a sports coaching student', 'an assistant fitness instructor', 'a leisure centre assistant', 'a trainee personal trainer', 'a groundskeeping apprentice'],
    buy: [{ one: 'football', many: 'footballs', price: [8, 20] }, { one: 'pack of training cones', many: 'packs of training cones', price: [6, 15] },
      { one: 'resistance band', many: 'resistance bands', price: [5, 12] }, { one: 'netball', many: 'netballs', price: [10, 25] },
      { one: 'first-aid kit', many: 'first-aid kits', price: [12, 30] }, { one: 'skipping rope', many: 'skipping ropes', price: [3, 8] },
      { one: 'tube of tennis balls', many: 'tubes of tennis balls', price: [3, 7] }, { one: 'set of bibs', many: 'sets of bibs', price: [15, 35] }],
    pay: [{ role: 'leisure centre assistant', rate: [10.5, 12.5] }, { role: 'assistant football coach', rate: [11, 16] }, { role: 'lifeguard', rate: [10.5, 13] }],
    service: [{ who: 'A personal trainer', fee: 'joining fee', fixed: [20, 50], rate: [25, 45], unit: 'session' },
      { who: 'A sports hall', fee: 'booking fee', fixed: [10, 25], rate: [30, 60], unit: 'hour' },
      { who: 'A minibus hire company', fee: 'booking fee', fixed: [25, 50], rate: [40, 70], unit: 'day' }],
    mix: [{ what: 'a sports drink', a: 'water', b: 'squash', unit: 'ml', ratios: [[4, 1], [5, 1], [6, 1]] },
      { what: 'a football squad', items: 'players', a: 'forwards', b: 'defenders', unit: '', ratios: [[2, 3], [3, 4], [1, 2]] },
      { what: 'a sports club budget', a: 'kit', b: 'coaching', unit: '£', ratios: [[2, 3], [3, 5], [1, 2]] }],
    stock: [{ container: 'store cupboard', items: 'tennis balls', range: [60, 240] }, { container: 'vending machine', items: 'sports drinks', range: [48, 180], did: 'sold', does: 'sells' },
      { container: 'equipment store', items: 'training cones', range: [40, 160] }],
    rect: [{ what: 'a gym floor', cover: 'rubber gym flooring', pack: 'pack', packArea: [1, 2, 2.5], price: [30, 70] },
      { what: 'a five-a-side pitch', cover: 'artificial turf', pack: 'roll', packArea: [20, 25, 40], price: [200, 400], l: [30, 40], w: [20, 25], scale: 4 },
      { what: 'a changing room wall', cover: 'waterproof paint', pack: 'tin', packArea: [8, 10], price: [25, 40], w: [2.4, 2.8] }],
    circle: [{ what: 'a circular trampoline', unit: 'm', r: [1.5, 2.5], edge: 'safety padding', edgePrice: [10, 20], cover: 'jumping-mat fabric', coverPrice: [15, 30] },
      { what: 'the centre circle on a football pitch', unit: 'm', r: [9, 9.5], edge: 'line-marking tape', edgePrice: [1, 3], cover: 'grass seed', coverPrice: [1, 3] },
      { what: 'a circular crash mat at a climbing wall', unit: 'm', r: [1.5, 3], edge: 'protective edging', edgePrice: [8, 15], cover: 'crash-mat foam', coverPrice: [40, 70] }],
    box: [{ what: 'a swimming pool', unit: 'm', l: [20, 25], w: [8, 12], d: [1.2, 1.8], fill: 'water', perM3: [2, 3] },
      { what: 'an ice bath', unit: 'cm', l: [100, 150], w: [50, 70], d: [40, 60], fill: 'cold water', litres: true }],
    cyl: [{ what: 'a cylindrical hot tub at a leisure centre', r: [0.9, 1.1], h: [0.8, 1], rate: [15, 30] },
      { what: 'a cylindrical water tank for watering a pitch', r: [0.8, 1.2], h: [1.5, 2], rate: [20, 40] }],
    diag: [{ what: 'a rectangular five-a-side pitch', a: 'width', b: 'length', find: 'the diagonal', unit: 'm', aR: [25, 30], bR: [35, 45] },
      { what: 'a rectangular badminton court', a: 'width', b: 'length', find: 'the diagonal', unit: 'cm', aR: [600, 620], bR: [1330, 1350] },
      { what: 'a rectangular gym mat', a: 'width', b: 'length', find: 'the diagonal', unit: 'cm', aR: [60, 100], bR: [150, 200] }],
    slope: [{ thing: 'A treadmill belt', rise: 'the height the belt rises', Lr: [140, 180], unit: 'cm', angle: [2, 10],
      limitText: 'For this training plan, the treadmill incline must be no more than 8°.', limit: 8, min: false, h: [10, 25], d: [130, 170], riseWord: 'A treadmill belt rises', overWord: 'over a horizontal distance of' },
    { thing: 'A dry ski slope', rise: 'the vertical height of the slope', Lr: [100, 300], unit: 'm', angle: [8, 30],
      limitText: "A beginners' slope should be less than 15°.", limit: 15, min: false, h: [20, 80], d: [100, 250], riseWord: 'A dry ski slope rises', overWord: 'over a horizontal distance of' },
    { thing: 'A skateboard ramp', rise: 'the height of the ramp', Lr: [2, 4], unit: 'm', angle: [10, 35],
      limitText: 'For beginners, the ramp angle should be no more than 20°.', limit: 20, min: false, h: [0.5, 1.5], d: [2, 4], riseWord: 'A skateboard ramp rises', overWord: 'over a horizontal distance of' }],
    data: [{ what: 'the times, in seconds, of some 400 m runners', range: [55, 75] }, { what: 'the number of people using a gym each hour', range: [12, 40] },
      { what: 'the resting heart rates, in beats per minute, of some athletes', range: [45, 70] }],
    freq: [{ label: 'Goals scored per match', start: 0 }, { label: 'Gym visits per week', start: 1 }, { label: 'Injuries per month', start: 0 }],
    prob: [{ container: 'kit bag', items: 'bibs', a: 'orange', b: 'green' }, { container: 'squad', items: 'players', a: 'left-footed', b: 'right-footed' },
      { container: 'box', items: 'tennis balls', a: 'flat', b: 'good' }],
    tol: [{ what: "A sprinter's time", unit: 'seconds', range: [10, 13], nearest: 0.1 }, { what: 'A long jump', unit: 'cm', range: [400, 650], nearest: 1 },
      { what: 'A javelin throw', unit: 'm', range: [30, 60], nearest: 0.1 }],
    sched: [{ a: 'The pitch is mowed', b: 'the pitch lines are repainted', unit: 'days', pool: [3, 4, 5, 6, 7, 10] },
      { a: 'Runner A completes a lap', b: 'runner B completes a lap', unit: 'seconds', pool: [60, 72, 75, 80, 90, 96], max: 1200 }],
    pairs: [{ a: 'cones', b: 'marker discs' }, { a: 'water bottles', b: 'bottle carriers' }],
    temp: [tempQ('at an outdoor athletics track', [2, 7], [3, 10]), tempQ('on the surface of an ice rink', [7, 9], [-5, -2])],
    change: [{ what: 'The number of members at a gym', range: [200, 800] }, { what: 'The cost of a season ticket', range: [200, 600] },
      { what: 'The attendance at a football match', range: [400, 2000] }],
    depreciate: [{ item: 'a rowing machine', value: [800, 2500], rate: [15, 25] }, { item: 'a club minibus', value: [15000, 35000], rate: [12, 20] },
      { item: 'a set of gym equipment', value: [10000, 30000], rate: [15, 25] }],
    rate: [{ worker: 'swimming teacher', verb: 'assess', unit: 'swimmers', per: [8, 15] }, { worker: 'kit manager', verb: 'wash', unit: 'kits', per: [10, 20] },
      { worker: 'fitness instructor', verb: 'carry out', unit: 'fitness tests', per: [3, 6] }],
    journey: [{ who: 'A team coach', from: 'the college', to: 'an away match' }, { who: 'A cyclist', from: 'home', to: 'the velodrome', speed: [20, 32] }],
    sf: [sfCost((n) => `A sports brand sells ${n} football shirts in a year.`, [2500, 6000]), sfCost((n) => `A stadium sells ${n} tickets in a season.`, [1500, 4500])],
    formulaH: [() => {
      const age = R(16, 45), max = 220 - age, lo = Math.round(max * 0.6), hi = Math.round(max * 0.7);
      return {
        paras: ['A person\'s maximum heart rate, in beats per minute, can be estimated using', mx('maximum heart rate = 220 − age'), 'A fat-burning training zone is from 60% to 70% of the maximum heart rate.', `Work out the training zone for a ${age}-year-old. Give each value to the nearest beat per minute.`],
        ans: `${lo} to ${hi} bpm`, work: [`maximum = 220 ${M} ${age} = ${max}`, `60% of ${max} = ${dp(max * 0.6, 1)}`, `70% of ${max} = ${dp(max * 0.7, 1)}`],
      };
    }, () => {
      const [act, met] = pick([['running', 10], ['cycling', 7.5], ['swimming', 6], ['brisk walking', 4.3]]), w = R(55, 90), mins = pick([30, 45, 60, 90]), kcal = met * w * (mins / 60);
      return {
        paras: ['The energy, in kcal, used during exercise can be estimated using', mx(`kcal = MET ${TIMES} weight in kg ${TIMES} time in hours`), `The MET value for ${act} is ${num(met)}.`, `A person weighing ${w} kg goes ${act} for ${mins} minutes. Work out the energy used, to the nearest kcal.`],
        ans: `${num(Math.round(kcal))} kcal`, work: [`${mins} minutes = ${num(mins / 60)} hours`, `${num(met)} ${TIMES} ${w} ${TIMES} ${num(mins / 60)} = ${dp(kcal, 1)}`],
      };
    }],
  }, {
    id: 'business', label: 'Business studies',
    roles: ['a business admin apprentice', 'a retail assistant', 'a trainee accountant', 'a marketing assistant', 'an office junior'],
    buy: [{ one: 'ream of printer paper', many: 'reams of printer paper', price: [3, 6] }, { one: 'box of envelopes', many: 'boxes of envelopes', price: [4, 9] },
      { one: 'ink cartridge', many: 'ink cartridges', price: [15, 35] }, { one: 'office chair', many: 'office chairs', price: [40, 120] },
      { one: 'pack of sticky notes', many: 'packs of sticky notes', price: [2, 5] }, { one: 'box of pens', many: 'boxes of pens', price: [3, 8] }],
    pay: [{ role: 'business admin apprentice', rate: [7, 10.5] }, { role: 'retail assistant', rate: [10.5, 12.5] }, { role: 'customer service adviser', rate: [11, 13.5] }],
    service: [{ who: 'A courier company', fee: 'collection charge', fixed: [5, 15], rate: [3, 8], unit: 'parcel' },
      { who: 'An accountant', fee: 'set-up fee', fixed: [50, 150], rate: [40, 80], unit: 'hour' },
      { who: 'A printing company', fee: 'design fee', fixed: [30, 80], rate: [2, 5], unit: 'poster' }],
    mix: [{ what: 'the profit of a business', a: 'Partner A', b: 'Partner B', unit: '£', to: true, ratios: [[3, 2], [2, 1], [5, 3], [4, 3]],
      intro: (ra, rb) => `Two partners, A and B, share the profit of their business in the ratio ${ra}&nbsp;:&nbsp;${rb}.`, total: (v) => `The profit this year is ${money(v)}.` },
    { what: 'a staff team', items: 'staff', a: 'full-time staff', b: 'part-time staff', unit: '', ratios: [[3, 2], [2, 1], [5, 3]] },
    { what: 'a marketing budget', a: 'online adverts', b: 'print adverts', unit: '£', ratios: [[3, 1], [5, 2], [2, 1]] }],
    stock: [{ container: 'warehouse', items: 'boxes of stock', range: [200, 800] }, { container: 'shop', items: 'T-shirts', range: [60, 240], did: 'sold', does: 'sells' },
      { container: 'stockroom', items: 'reams of paper', range: [50, 200] }],
    rect: [{ what: 'an office floor', cover: 'carpet tiles', pack: 'box', packArea: [4, 5], price: [30, 60] },
      { what: 'a shop floor', cover: 'vinyl flooring', pack: 'pack', packArea: [2, 2.5], price: [25, 45] },
      { what: 'a shop window', cover: 'printed window vinyl', pack: 'sheet', packArea: [1, 1.5, 2], price: [15, 30], w: [2, 2.5] }],
    circle: [{ what: 'a circular display table in a shop', unit: 'm', r: [0.6, 1.2], edge: 'LED trim', edgePrice: [8, 15], cover: 'branded vinyl', coverPrice: [20, 40] },
      { what: 'a circular logo sign', unit: 'cm', r: [30, 60], edge: 'chrome trim', edgePrice: [5, 10], cover: null }],
    box: [{ what: 'a cardboard shipping box', unit: 'cm', l: [30, 60], w: [20, 40], d: [20, 40], fill: 'packing space', litres: true },
      { what: 'a self-storage unit', unit: 'm', l: [2, 6], w: [2, 2.4], d: [2, 2.5], fill: 'storage', perM3: [5, 12] }],
    cyl: [{ what: 'a cylindrical water-cooler bottle for an office', r: [0.13, 0.15], h: [0.4, 0.5], rate: [2, 4] }],
    diag: [{ what: 'a rectangular shop sign', a: 'height', b: 'width', find: 'the diagonal', unit: 'cm', aR: [40, 80], bR: [150, 250] },
      { what: 'a rectangular office', a: 'width', b: 'length', find: 'the diagonal', unit: 'm', aR: [4, 8], bR: [6, 12] }],
    slope: [{ thing: 'An access ramp at a shop entrance', rise: 'the height of the step it covers', Lr: [1.5, 4], unit: 'm', angle: [3, 12],
      limitText: 'Building regulations say an access ramp must slope at no more than 5°.', limit: 5, min: false, h: [0.15, 0.4], d: [2, 5], riseWord: 'An access ramp rises', overWord: 'over a horizontal distance of' },
    { thing: 'A roller conveyor in a warehouse', rise: 'the height it lowers parcels by', Lr: [3, 6], unit: 'm', angle: [4, 15],
      limitText: 'Parcels move too fast if the conveyor is steeper than 10°.', limit: 10, min: false, h: [0.3, 1], d: [3, 6], riseWord: 'A roller conveyor drops', overWord: 'over a horizontal distance of' }],
    data: [{ what: 'the number of sales made each day', range: [12, 40] }, { what: 'the daily takings, in pounds, of a small café', range: [180, 420] },
      { what: 'the number of customer complaints each week', range: [2, 15] }],
    freq: [{ label: 'Items bought per customer', start: 1 }, { label: 'Sick days per employee', start: 0 }, { label: 'Complaints per day', start: 0 }],
    prob: [{ container: 'batch', items: 'orders', a: 'late', b: 'on-time' }, { container: 'box', items: 'returned items', a: 'damaged', b: 'undamaged' },
      { container: 'survey', items: 'customers', a: 'unhappy', b: 'happy' }],
    tol: [{ what: "A parcel's weight", unit: 'kg', range: [2, 20], nearest: 0.1 }, { what: 'A shelf', unit: 'cm', range: [80, 150], nearest: 1 }],
    sched: [{ a: 'Stock is delivered', b: 'stock is counted', unit: 'days', pool: [3, 4, 5, 6, 7, 10] },
      { a: 'Staff meetings are held', b: 'staff training sessions are held', unit: 'weeks', pool: [2, 3, 4, 6] }],
    pairs: [{ a: 'envelopes', b: 'stamps' }, { a: 'gift boxes', b: 'gift bags' }],
    temp: [tempQ('in an unheated warehouse', [2, 6], [3, 9]), tempQ('in a frozen-food storage unit after a fault', [18, 22], [-8, -2])],
    change: [{ what: 'The number of online orders each week', range: [100, 500] }, { what: 'The price of a share in a company, in pence,', range: [100, 400] },
      { what: 'The number of customers visiting a shop each day', range: [80, 300] }],
    depreciate: [{ item: 'a delivery van', value: [15000, 30000], rate: [15, 25] }, { item: 'a set of office computers', value: [5000, 15000], rate: [20, 35] },
      { item: 'a coffee machine for a café', value: [2000, 6000], rate: [15, 25] }],
    rate: [{ worker: 'warehouse operative', verb: 'pick', unit: 'orders', per: [20, 40] }, { worker: 'call-centre adviser', verb: 'answer', unit: 'calls', per: [8, 15] },
      { worker: 'cashier', verb: 'serve', unit: 'customers', per: [20, 35] }],
    journey: [{ who: 'A sales representative', from: 'head office', to: 'a client meeting' }, { who: 'A delivery driver', from: 'the warehouse', to: 'a customer' }],
    sf: [sfCost((n) => `A company sells ${n} phone cases in a year.`, [300, 900]), sfCost((n) => `An online shop posts ${n} parcels in a year.`, [150, 400])],
    formulaH: [() => {
      const q = R(5, 50) * 10, d = R(2, 10), F = q * d, v = R(2, 12), p = v + d;
      return {
        paras: ['A business works out its break-even point (the number of items it must sell to cover its costs) using', mx(`break-even point = ${fracHTML('fixed costs', 'selling price − variable cost per item')}`), `Fixed costs are £${num(F)}. Each item sells for £${p} and costs £${v} to make.`, 'How many items must be sold to break even?'],
        ans: `${num(q)} items`, work: [`£${p} ${M} £${v} = £${d} per item`, `${num(F)} ${DIV} ${d} = ${num(q)}`],
      };
    }, () => {
      const rev = R(20, 90) * 1000, cos = Math.round(rev * R(40, 80) / 100 / 100) * 100, gp = rev - cos, m = (gp / rev) * 100;
      return {
        paras: ['Gross profit margin is worked out using', mx(`gross profit margin = ${fracHTML('gross profit', 'revenue')} ${TIMES} 100`), 'where gross profit = revenue − cost of sales.', `A shop has revenue of ${money(rev)} and cost of sales of ${money(cos)}. Work out its gross profit margin, to 1 decimal place.`],
        ans: `${dp(m, 1)}%`, work: [`gross profit = ${money(rev)} ${M} ${money(cos)} = ${money(gp)}`, `${num(gp)} ${DIV} ${num(rev)} ${TIMES} 100 = ${dp(m, 2)}%`],
      };
    }],
  });

  // Merge the extra scenarios into each pack (every field becomes a list of options).
  for (const P of CONTEXTS) {
    for (const Xtra of [EXTRA[P.id] || {}, EXTRA2[P.id] || {}]) {
      for (const k of Object.keys(Xtra)) {
        const base = P[k] == null ? [] : Array.isArray(P[k]) ? P[k] : [P[k]];
        P[k] = base.concat(Xtra[k]);
      }
    }
  }

  // Pick an option for a field, avoiding the ones used most recently in that area,
  // so pressing "new question" moves to a different situation.
  const recent = new Map();
  function get(P, field) {
    const raw = P[field];
    if (raw == null) return null;
    const arr = Array.isArray(raw) ? raw.filter((x) => x != null) : [raw];
    if (!arr.length) return null;
    if (arr.length === 1) return arr[0];
    const key = `${P.id}:${field}`, hist = recent.get(key) || [];
    const fresh = arr.map((_, i) => i).filter((i) => !hist.includes(i));
    const i = pick(fresh.length ? fresh : arr.map((_, j) => j));
    hist.push(i);
    while (hist.length > Math.min(arr.length - 1, 4)) hist.shift();
    recent.set(key, hist);
    return arr[i];
  }
  // Two different items to buy, the first chosen freshly.
  function twoBuys(P) {
    const a = get(P, 'buy');
    let b; do { b = get(P, 'buy'); } while (b === a);
    return [a, b];
  }
  // Choose between alternative question templates for a topic, also avoiding repeats.
  function variant(P, id, n) {
    const key = `${P.id}:tmpl:${id}`, hist = recent.get(key) || [];
    const opts = [...Array(n).keys()], fresh = opts.filter((i) => !hist.includes(i));
    const i = pick(fresh.length ? fresh : opts);
    recent.set(key, [i]);
    return i;
  }

  // ===================== THEMED GENERATORS =====================
  const V = {};

  V.fracAmount = (P, T) => {
    const s = get(P, 'stock');
    for (let tries = 0; tries < 200; tries++) {
      const [a, d] = properFrac(2, 6), [b, e] = properFrac(2, 8);
      if (T === 'F') {
        if (d === e) continue;
        const N = lcm(d, e) * R(1, 60), left = N - (N * a) / d - (N * b) / e;
        if (N < s.range[0] || N > s.range[1] || left <= 0) continue;
        return {
          q: VQ(P, [`A ${s.container} holds ${N} ${s.items}.`, `${person(P)} ${s.does || 'uses'} ${fr(a, d)} of them on Monday and ${fr(b, e)} of them on Tuesday.`, `How many ${s.items} are left?`]),
          a: EA(`${left}`, [`Monday: ${N} ${DIV} ${d} ${TIMES} ${a} = ${(N * a) / d}`, `Tuesday: ${N} ${DIV} ${e} ${TIMES} ${b} = ${(N * b) / e}`, `${N} ${M} ${(N * a) / d} ${M} ${(N * b) / e} = ${left}`]),
        };
      }
      const N = d * e * R(1, 30), rem = N - (N * a) / d, used2 = (rem * b) / e;
      if (N < s.range[0] || N > s.range[1] || rem - used2 <= 0) continue;
      return {
        q: VQ(P, [`A ${s.container} holds ${N} ${s.items}.`, `${fr(a, d)} of them are ${s.did || 'used'} on Monday.`, `${fr(b, e)} of the remaining ${s.items} are ${s.did || 'used'} on Tuesday.`, `How many ${s.items} are left at the end of Tuesday?`]),
        a: EA(`${rem - used2}`, [`Monday: ${(N * a) / d} used, ${rem} left`, `Tuesday: ${rem} ${DIV} ${e} ${TIMES} ${b} = ${used2}`, `${rem} ${M} ${used2} = ${rem - used2}`]),
      };
    }
    return null;
  };

  V.addFrac = (P, T) => {
    const [i1, i2] = twoBuys(P);
    let a, b, c, d;
    do { [a, b] = properFrac(2, 6); [c, d] = properFrac(2, 8); } while (b === d || a * d + c * b >= b * d);
    const uN = a * d + c * b, D = b * d, g = gcd(D - uN, D), lN = (D - uN) / g, lD = D / g;
    if (T === 'F') {
      let B = lcm(b, d) * 10; while (B < 300) B += lcm(b, d) * 10;
      B += lcm(b, d) * 10 * R(0, 10);
      return {
        q: VQ(P, [`${person(P)} has a budget of £${num(B)} for supplies.`, `${fr(a, b)} of the budget is spent on ${i1.many} and ${fr(c, d)} is spent on ${i2.many}.`, 'What fraction of the budget is left, and how much money is this?']),
        a: EA(`${fr(lN, lD)} = £${num((B * lN) / lD)}`, [`${fr(a, b)} + ${fr(c, d)} = ${fr(uN, D)}`, `1 ${M} ${fr(uN, D)} = ${fr(lN, lD)}`, `£${num(B)} ${DIV} ${lD} ${TIMES} ${lN} = £${num((B * lN) / lD)}`]),
      };
    }
    const s = get(P, 'stock');
    let k = 1; while (lD * k < s.range[0] / 2 || lN * k < 4) k++;
    k += R(0, 3);
    const N = lD * k, left = lN * k;
    return {
      q: VQ(P, [`A delivery of ${s.items} arrives.`, `${fr(a, b)} of them are ${s.did || 'used'} in the first week and ${fr(c, d)} of them in the second week.`, `There are ${left} ${s.items} left.`, `How many ${s.items} were in the delivery?`]),
      a: EA(`${N}`, [`fraction left = 1 ${M} ${fr(a, b)} ${M} ${fr(c, d)} = ${fr(lN, lD)}`, `${fr(lN, lD)} = ${left}`, `${left} ${DIV} ${lN} ${TIMES} ${lD} = ${N}`]),
    };
  };

  V.percentOf = (P, T) => {
    if (T === 'F' && variant(P, 'pof', 2) === 1) {
      const st = get(P, 'stock'), p = pick([5, 10, 15, 20, 25, 30, 35, 40]);
      let N = Math.round(step(st.range, 20) / 20) * 20; if (N < 20) N = 20;
      const used = (N * p) / 100, q2 = pick([10, 20, 25, 50]), used2 = ((N - used) * q2) / 100;
      if (!Number.isInteger(used2)) return V.percentOf(P, T);
      return {
        q: VQ(P, [`A ${st.container} has ${N} ${st.items}.`, `${p}% of them are ${st.did || 'used'} on Monday.`, `${q2}% of the ones left are ${st.did || 'used'} on Tuesday.`, `How many ${st.items} are left at the end of Tuesday?`]),
        a: EA(`${N - used - used2}`, [`Monday: ${p}% of ${N} = ${used}, leaving ${N - used}`, `Tuesday: ${q2}% of ${N - used} = ${used2}`, `${N - used} ${M} ${used2} = ${N - used - used2}`]),
      };
    }
    const i = get(P, 'buy'), q = R(5, 20), p = price(i.price), d = pick([10, 15, 20, 25]);
    if (T === 'F') {
      const tot = q * p, after = tot * (1 - d / 100);
      return {
        q: VQ(P, [`${person(P)} orders ${q} ${i.many}.`, `Each ${i.one} costs ${money(p)}.`, `The supplier gives a ${d}% trade discount.`, 'How much does the order cost after the discount?']),
        a: EA(money(after), [`${q} ${TIMES} ${money(p)} = ${money(tot)}`, `${d}% of ${money(tot)} = ${money((tot * d) / 100)}`, `${money(tot)} ${M} ${money((tot * d) / 100)} = ${money(after)}`]),
      };
    }
    const tot = q * p, disc = tot * (1 - d / 100), fin = disc * 1.2;
    return {
      q: VQ(P, [`${q} ${i.many} cost ${money(p)} each, before VAT.`, `The supplier gives a ${d}% trade discount on the price before VAT.`, 'VAT at 20% is then added.', 'Work out the total cost of the order.']),
      a: EA(money(fin), [`${q} ${TIMES} ${money(p)} = ${money(tot)}`, `${TIMES} ${num(1 - d / 100)} = ${money(disc)}`, `${TIMES} 1.2 = ${money(fin)}`]),
    };
  };

  V.percentChange = (P, T) => {
    if (T === 'F' && variant(P, 'pch', 2) === 1) {
      const i = get(P, 'buy'), p0 = price(i.price), p = pick([4, 5, 8, 10, 12, 15, 20]), q = R(6, 25), np = Math.round(p0 * (1 + p / 100) * 100) / 100;
      return {
        q: VQ(P, [`${cap(an(i.one))} ${i.one} costs ${money(p0)}.`, `The supplier increases the price by ${p}%.`, `${person(P)} needs ${q} ${i.many}. How much will they cost at the new price?`]),
        a: EA(money(np * q), [`${money(p0)} ${TIMES} ${num(1 + p / 100)} = ${money(np)}`, `${money(np)} ${TIMES} ${q} = ${money(np * q)}`]),
      };
    }
    if (T === 'F') {
      const pay = get(P, 'pay'), r = price(pay.rate), p = pick([2, 3, 4, 5, 6, 8]), h = R(16, 40), nr = Math.round(r * (1 + p / 100) * 100) / 100;
      const n = who();
      return {
        q: VQ(P, [`${n} is ${an(pay.role)} ${pay.role} and earns ${money(r)} per hour.`, `${n} is given a ${p}% pay rise.`, `How much will ${n} now earn for a ${h}-hour week?`]),
        a: EA(money(nr * h), [`${money(r)} ${TIMES} ${num(1 + p / 100)} = ${money(nr)} per hour`, `${money(nr)} ${TIMES} ${h} = ${money(nr * h)}`]),
      };
    }
    const i = get(P, 'buy'), p0 = price(i.price), a = pick([5, 8, 10, 12, 15]), b = pick([3, 4, 5, 6, 10]);
    const v = p0 * (1 + a / 100) * (1 - b / 100);
    return {
      q: VQ(P, [`Two years ago, the price of ${an(i.one)} ${i.one} was ${money(p0)}.`, `Last year the price increased by ${a}%. This year it decreased by ${b}%.`, `Work out the price of ${an(i.one)} ${i.one} now, to the nearest penny.`]),
      a: EA(money(v), [`${money(p0)} ${TIMES} ${num(1 + a / 100)} ${TIMES} ${num(1 - b / 100)} = ${dp(v, 4)}`]),
    };
  };

  V.percentChangeFind = (P, T) => {
    const c = get(P, 'change');
    if (T === 'F') {
      const p = R(1, 8) * 5, up = chance(0.5), a = Math.round(step(c.range, 20) / 20) * 20 || 100, b = a * (1 + ((up ? 1 : -1) * p) / 100);
      return {
        q: VQ(P, [`${c.what} changed from ${num(a)} to ${num(b)}.`, `Work out the percentage ${up ? 'increase' : 'decrease'}.`]),
        a: EA(`${p}%`, [`change = ${num(Math.abs(b - a))}`, `${num(Math.abs(b - a))} ${DIV} ${num(a)} ${TIMES} 100 = ${p}%`]),
      };
    }
    let i1, i2, o1, n1, o2, n2, p1, p2;
    do {
      [i1, i2] = twoBuys(P);
      o1 = price(i1.price); n1 = Math.round(o1 * (1 + R(3, 25) / 100) * 20) / 20;
      o2 = price(i2.price); n2 = Math.round(o2 * (1 + R(3, 25) / 100) * 20) / 20;
      p1 = ((n1 - o1) / o1) * 100; p2 = ((n2 - o2) / o2) * 100;
    } while (Math.abs(p1 - p2) < 0.5 || n1 === o1 || n2 === o2);
    return {
      q: VQ(P, [`The price of ${an(i1.one)} ${i1.one} went up from ${money(o1)} to ${money(n1)}.`, `The price of ${an(i2.one)} ${i2.one} went up from ${money(o2)} to ${money(n2)}.`, 'Which had the greater percentage increase? You must show your working.']),
      a: EA(cap(p1 > p2 ? i1.one : i2.one), [`${i1.one}: ${money(n1 - o1)} ${DIV} ${money(o1)} ${TIMES} 100 = ${dp(p1, 1)}%`, `${i2.one}: ${money(n2 - o2)} ${DIV} ${money(o2)} ${TIMES} 100 = ${dp(p2, 1)}%`]),
    };
  };

  V.reversePercent = (P, T) => {
    const i = get(P, 'buy');
    if (T === 'F') {
      const O = price(i.price) * R(2, 4), p = pick([10, 20, 25, 30, 40]), Oc = Math.round(O * 20) / 20, S = Oc * (1 - p / 100);
      if (Math.round(S * 100) !== S * 100) return V.reversePercent(P, T);
      return {
        q: VQ(P, [`A supplier has a ${p}% off sale.`, `${person(P)} pays ${money(S)} for some ${i.many} in the sale.`, 'What was the price before the sale?']),
        a: EA(money(Oc), [`${100 - p}% = ${money(S)}`, `1% = ${money(S)} ${DIV} ${100 - p}`, `100% = ${money(Oc)}`]),
      };
    }
    const q = R(4, 20), each = price(i.price), tot = Math.round(q * each * 120) / 100;
    return {
      q: VQ(P, [`An invoice for ${q} ${i.many} shows a total of ${money(tot)}.`, 'This total includes VAT at 20%.', `Work out the price of one ${i.one} before VAT.`]),
      a: EA(money(each), [`${money(tot)} ${DIV} 1.2 = ${money(tot / 1.2)}`, `${money(tot / 1.2)} ${DIV} ${q} = ${money(each)}`]),
    };
  };

  V.compoundInterest = (P, T) => {
    const d = get(P, 'depreciate'), v = step(d.value, 500), r = R(d.rate[0], d.rate[1]);
    if (T === 'F') {
      const v1 = v * (1 - r / 100), v2 = v1 * (1 - r / 100);
      return {
        q: VQ(P, [`A business buys ${d.item} for ${money(v)}.`, `Its value goes down (depreciates) by ${r}% each year.`, 'Work out its value after 2 years.']),
        a: EA(money(v2), [`after 1 year: ${money(v)} ${TIMES} ${num(1 - r / 100)} = ${money(v1)}`, `after 2 years: ${money(v1)} ${TIMES} ${num(1 - r / 100)} = ${money(v2)}`]),
      };
    }
    const n = R(3, 6), fin = v * (1 - r / 100) ** n, target = Math.round((fin * (chance(0.5) ? 1.08 : 0.92)) / 100) * 100;
    return {
      q: VQ(P, [`A business buys ${d.item} for ${money(v)}.`, `It depreciates by ${r}% each year.`, `The business will replace it when its value falls below ${money(target)}.`, `Will it be replaced after ${n} years? You must show your working.`]),
      a: EA(`${fin < target ? 'Yes' : 'No'} (${money(fin)})`, [`${money(v)} ${TIMES} ${num(1 - r / 100)}<sup>${n}</sup> = ${money(fin)}`, `${fin < target ? 'below' : 'not below'} ${money(target)}`]),
    };
  };

  // Ratio wording that reads naturally for amounts of stuff, money, or counts of items.
  const mixWhat = (m) => m.what.replace(/^(a|an|the) /, '');
  const intro = (m, ra, rb) => (m.intro ? m.intro(ra, rb) : `In ${m.what}, the ratio of ${m.a} to ${m.b} is ${ra}&nbsp;:&nbsp;${rb}.`);
  const amt = (m, v, part) => (m.to ? `${money(v)} to ${part}` : m.unit === '' ? `${num(v)} ${part}` : m.unit === '£' ? `${money(v)} on ${part}` : `${qty(m.unit, v)} of ${part}`);
  const totalLine = (P, m, v) => (m.total ? m.total(v) : m.unit === '' ? `${cap(m.what)} contains ${num(v)} ${m.items} in total.` : m.unit === '£' ? `${cap(m.what)} is ${money(v)} in total.` : `${person(P)} makes ${qty(m.unit, v)} of ${mixWhat(m)}.`);
  const askBoth = (m) => (m.to ? `How much does ${m.a} get and how much does ${m.b} get?` : m.unit === '' ? `How many ${m.a} and how many ${m.b} are there?` : m.unit === '£' ? `How much is spent on ${m.a} and how much on ${m.b}?` : `How much ${m.a} and how much ${m.b} are needed?`);
  const moreLine = (m, v, more, less) => (m.to ? `${more} gets ${money(v)} more than ${less}.` : m.unit === '' ? `There are ${num(v)} more ${more} than ${less}.` : m.unit === '£' ? `${money(v)} more is spent on ${more} than on ${less}.` : `There is ${qty(m.unit, v)} more ${more} than ${less}.`);
  const useLine = (P, m, v) => (m.to ? `${m.a} gets ${money(v)}.` : m.unit === '' ? `There are ${num(v)} ${m.a}.` : m.unit === '£' ? `${money(v)} is spent on ${m.a}.` : `${person(P)} uses ${qty(m.unit, v)} of ${m.a}.`);
  const askB = (m) => (m.to ? `(a) How much does ${m.b} get?` : m.unit === '' ? `(a) How many ${m.b} are there?` : m.unit === '£' ? `(a) How much is spent on ${m.b}?` : `(a) How much ${m.b} is needed?`);

  const mixOf = (P) => get(P, 'mix');

  V.ratioShare = (P, T) => {
    const m = mixOf(P), [ra, rb] = pick(m.ratios), k = m.unit === '£' ? R(2, 20) * 100 : m.unit === 'ml' || m.unit === 'g' ? R(2, 30) * 10 : R(2, 25);
    if (T === 'F') {
      const tot = (ra + rb) * k;
      return {
        q: VQ(P, [intro(m, ra, rb), totalLine(P, m, tot), askBoth(m)]),
        a: EA(`${amt(m, ra * k, m.a)}, ${amt(m, rb * k, m.b)}`, [`${ra} + ${rb} = ${ra + rb} parts`, `1 part = ${qty(m.unit, tot)} ${DIV} ${ra + rb} = ${qty(m.unit, k)}`]),
      };
    }
    if (ra === rb) return V.ratioShare(P, T);
    const diff = Math.abs(ra - rb) * k, more = ra > rb ? m.a : m.b, less = ra > rb ? m.b : m.a;
    return {
      q: VQ(P, [intro(m, ra, rb), moreLine(m, diff, more, less), 'Work out the total.']),
      a: EA(qty(m.unit, (ra + rb) * k), [`difference = ${Math.abs(ra - rb)} part${Math.abs(ra - rb) === 1 ? '' : 's'} = ${qty(m.unit, diff)}`, `1 part = ${qty(m.unit, k)}`, `${ra + rb} parts = ${qty(m.unit, (ra + rb) * k)}`]),
    };
  };

  V.ratioSimplify = (P, T) => {
    const m = mixOf(P);
    if (T === 'F') {
      const [ra, rb] = pick(m.ratios), k = m.unit === '£' ? R(2, 20) * 100 : m.unit === 'ml' || m.unit === 'g' ? R(2, 30) * 10 : R(2, 25);
      return {
        q: VQ(P, [intro(m, ra, rb), useLine(P, m, ra * k), askB(m), '(b) Work out the total.']),
        a: EA(`(a) ${qty(m.unit, rb * k)} &nbsp; (b) ${qty(m.unit, (ra + rb) * k)}`, [`${qty(m.unit, ra * k)} ${DIV} ${ra} = ${qty(m.unit, k)} per part`, `${m.b}: ${rb} ${TIMES} ${qty(m.unit, k)} = ${qty(m.unit, rb * k)}`]),
      };
    }
    const i = get(P, 'buy'), n1 = pick([5, 6, 8, 10, 12]), n2 = n1 * pick([2, 3]) + pick([0, 2, 4]), u = price(i.price);
    let p1 = Math.round(n1 * u * 20) / 20, p2 = Math.round(n2 * u * (1 + (R(-8, 8) || 3) / 100) * 20) / 20;
    if (Math.abs(p1 / n1 - p2 / n2) < 0.005) p2 += 0.5;
    const a = p1 / n1, b = p2 / n2;
    return {
      q: VQ(P, [`Supplier A sells ${n1} ${i.many} for ${money(p1)}.`, `Supplier B sells ${n2} ${i.many} for ${money(p2)}.`, 'Which supplier gives better value? You must show your working.']),
      a: EA(`Supplier ${a < b ? 'A' : 'B'}`, [`A: ${money(p1)} ${DIV} ${n1} = £${dp(a, 3)} each`, `B: ${money(p2)} ${DIV} ${n2} = £${dp(b, 3)} each`]),
    };
  };

  V.compoundMeasures = (P, T) => {
    if (P.journey && variant(P, 'rates', 2) === 1) {
      const J = get(P, 'journey');
      if (T === 'F') {
        const sp = J.speed ? R(J.speed[0] / 4, J.speed[1] / 4) * 4 : R(8, 16) * 4, t = pick([0.5, 0.75, 1, 1.25, 1.5, 2]), d = sp * t, start = R(28, 40) * 15;
        return {
          q: VQ(P, [`${J.who} travels ${num(d)} km from ${J.from} to ${J.to}.`, `The average speed is ${sp} km/h.`, `The journey starts at ${clock(start)}. At what time does it arrive?`]),
          a: EA(clock(start + t * 60), [`time = ${num(d)} ${DIV} ${sp} = ${num(t)} h = ${hrsStr(t)}`, `${clock(start)} + ${hrsStr(t)} = ${clock(start + t * 60)}`]),
        };
      }
      const s1 = J.speed ? pick([16, 20, 24]) : pick([30, 40, 48, 50, 60]), t1 = pick([0.5, 0.75, 1, 1.5]), s2 = J.speed ? pick([12, 28, 32]) : pick([40, 60, 70, 80]), t2 = pick([0.25, 0.5, 1, 1.5]);
      const d1 = s1 * t1, d2 = s2 * t2, avg = (d1 + d2) / (t1 + t2);
      return {
        q: VQ(P, [`${J.who} travels from ${J.from} to ${J.to}.`, `The first ${num(d1)} km is at an average speed of ${s1} km/h. The remaining ${num(d2)} km is at ${s2} km/h.`, 'Work out the average speed for the whole journey. Give your answer to 1 decimal place.']),
        a: EA(`${dp(avg, 1)} km/h`, [`times: ${num(d1)} ${DIV} ${s1} = ${num(t1)} h, ${num(d2)} ${DIV} ${s2} = ${num(t2)} h`, `${num(d1 + d2)} km ${DIV} ${num(t1 + t2)} h = ${dp(avg, 2)} km/h`]),
      };
    }
    const r = get(P, 'rate');
    if (T === 'F') {
      const per = R(r.per[0], r.per[1]), t = pick([1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]), N = per * t;
      if (!Number.isInteger(N)) return V.compoundMeasures(P, T);
      return {
        q: VQ(P, [`${cap(an(r.worker))} ${r.worker} can ${r.verb} ${per} ${r.unit} per hour.`, `How long will it take to ${r.verb} ${N} ${r.unit}? Give your answer in hours and minutes.`]),
        a: EA(hrsStr(t), [`${N} ${DIV} ${per} = ${num(t)} hours`, Number.isInteger(t) ? '' : `= ${hrsStr(t)}`]),
      };
    }
    const r1 = R(r.per[0], r.per[1]), r2 = R(r.per[0], r.per[1]), t = pick([1.5, 2, 2.5, 3, 4]), N = (r1 + r2) * t, start = R(15, 19) * 30;
    if (!Number.isInteger(N)) return V.compoundMeasures(P, T);
    return {
      q: VQ(P, [`Two people share a job. One can ${r.verb} ${r1} ${r.unit} per hour and the other can ${r.verb} ${r2} ${r.unit} per hour.`, `Working together, they need to ${r.verb} ${N} ${r.unit}. They start at ${clock(start)}.`, 'At what time will they finish?']),
      a: EA(clock(start + t * 60), [`together: ${r1} + ${r2} = ${r1 + r2} per hour`, `${N} ${DIV} ${r1 + r2} = ${num(t)} hours`, `${clock(start)} + ${hrsStr(t)} = ${clock(start + t * 60)}`]),
    };
  };

  function lShapeSvg(L1, W1, Lt, Wt, u) {
    const s = `<polygon points="40,30 150,30 150,80 240,80 240,150 40,150" ${stroke}/>`
      + lbl(95, 22, `${num(L1)} ${u}`) + lbl(140, 172, `${num(Lt)} ${u}`) + lbl(32, 95, `${num(Wt)} ${u}`, 'end') + lbl(248, 120, `${num(W1)} ${u}`, 'start');
    return svg(s, 'L-shaped floor plan');
  }
  V.area = (P, T) => {
    const c = get(P, 'rect'), A = pick(c.packArea), pp = price(c.price);
    if (T === 'F') {
      const sp = (r) => (r[1] - r[0] > 2 ? 0.5 : 0.1);
      const lr = c.l || [2.5, 7], wr = c.w || [2, 5], l = step(lr, sp(lr)), w = step(wr, sp(wr)), area = Math.round(l * w * 100) / 100, packs = Math.ceil(area / A - 1e-9);
      return {
        q: VQ(P, [`${cap(c.what)} is a rectangle measuring ${num(l)} m by ${num(w)} m.`, `It is to be covered with ${c.cover}. One ${c.pack} covers ${num(A)} m² and costs ${money(pp)}.`, `Work out the cost of the ${c.cover} needed.`]),
        a: EA(money(packs * pp), [`area = ${num(l)} ${TIMES} ${num(w)} = ${num(area)} m²`, `${num(area)} ${DIV} ${num(A)} = ${dp(area / A, 2)} → ${packs} ${pl(c.pack, packs)}`, `${packs} ${TIMES} ${money(pp)} = ${money(packs * pp)}`]),
      };
    }
    const k = c.scale || 1, Lt = R(6, 10) * k, Wt = R(4, 7) * k, L1 = R(3, Lt / k - 2) * k, W1 = R(2, Wt / k - 1) * k;
    const area = Lt * Wt - (Lt - L1) * (Wt - W1), need = area * 1.1, packs = Math.ceil(need / A - 1e-9);
    return {
      q: VQ(P, [`The plan shows the shape of ${c.what}.`, `It is to be covered with ${c.cover}. One ${c.pack} covers ${num(A)} m² and costs ${money(pp)}.`, 'An extra 10% is needed to allow for waste. Work out the total cost.'], lShapeSvg(L1, W1, Lt, Wt, 'm')),
      a: EA(money(packs * pp), [`area = ${Lt} ${TIMES} ${Wt} ${M} ${Lt - L1} ${TIMES} ${Wt - W1} = ${area} m²`, `+ 10% = ${dp(need, 2)} m²`, `${dp(need, 2)} ${DIV} ${num(A)} → ${packs} ${pl(c.pack, packs)}`, `${packs} ${TIMES} ${money(pp)} = ${money(packs * pp)}`]),
    };
  };

  V.circles = (P, T) => {
    let c = get(P, 'circle');
    // Area questions need something to cover, so skip circles (like rims and blades) that have none.
    if (T === 'H' && !c.cover) { const withCover = [].concat(P.circle).filter((x) => x && x.cover); c = withCover.length ? pick(withCover) : c; }
    if (T === 'F') {
      const r = c.unit === 'm' ? step(c.r, 0.5) : R(c.r[0], c.r[1]), circ = 2 * Math.PI * r, metres = c.unit === 'm' ? circ : circ / 100;
      const buy = Math.ceil(metres - 1e-9), ep = price(c.edgePrice);
      return {
        q: VQ(P, [`${cap(c.what)} has a radius of ${num(r)} ${c.unit}.`, `${cap(c.edge)} is fitted all the way around the edge. It is sold in whole metres and costs ${money(ep)} per metre.`, `Work out the cost of the ${c.edge}.`]),
        a: EA(money(buy * ep), [`circumference = 2 ${TIMES} π ${TIMES} ${num(r)} = ${dp(circ, 2)} ${c.unit}${c.unit === 'cm' ? ` = ${dp(metres, 2)} m` : ''}`, `buy ${buy} m`, `${buy} ${TIMES} ${money(ep)} = ${money(buy * ep)}`]),
      };
    }
    if (!c.cover) return null;
    const r = step(c.r, 0.5), area = Math.PI * r * r, cp = price(c.coverPrice);
    return {
      q: VQ(P, [`${cap(c.what)} has a diameter of ${num(2 * r)} m.`, `It is covered with ${c.cover}, which costs ${money(cp)} per m².`, 'Work out the cost of covering it. Give your answer to the nearest pound.']),
      a: EA(`£${num(Math.round(area * cp))}`, [`radius = ${num(r)} m`, `area = π ${TIMES} ${num(r)}<sup>2</sup> = ${dp(area, 2)} m²`, `${dp(area, 2)} ${TIMES} ${money(cp)} = ${money(area * cp)}`]),
    };
  };

  V.volume = (P, T) => {
    if (T === 'F') {
      const b = get(P, 'box'); if (!b) return null;
      const s = b.unit === 'm' ? 0.1 : 5;
      const l = step(b.l, s), w = step(b.w, s), d = step(b.d, b.unit === 'm' ? 0.05 : 5), V3 = l * w * d;
      if (b.litres) {
        const lit = V3 / 1000;
        return {
          q: VQ(P, [`${cap(b.what)} is a cuboid measuring ${num(l)} cm by ${num(w)} cm by ${num(d)} cm.`, `How many litres of ${b.fill} does it hold when full? (1 litre = 1000 cm³)`]),
          a: EA(`${num(lit)} litres`, [`${num(l)} ${TIMES} ${num(w)} ${TIMES} ${num(d)} = ${num(V3)} cm³`, `${DIV} 1000 = ${num(lit)} litres`]),
        };
      }
      if (b.bag) {
        const lit = V3 * 1000, bags = Math.ceil(lit / b.bag - 1e-9), bp = price(b.bagPrice);
        return {
          q: VQ(P, [`${cap(b.what)} is a cuboid ${num(l)} m long, ${num(w)} m wide and ${num(d)} m deep.`, `It is filled with ${b.fill}, sold in ${b.bag}-litre bags costing ${money(bp)} each. (1 m³ = 1000 litres)`, `Work out the cost of the ${b.fill}.`]),
          a: EA(money(bags * bp), [`${num(l)} ${TIMES} ${num(w)} ${TIMES} ${num(d)} = ${num(V3)} m³ = ${num(lit)} litres`, `${num(lit)} ${DIV} ${b.bag} → ${bags} bags`, `${bags} ${TIMES} ${money(bp)} = ${money(bags * bp)}`]),
        };
      }
      const pm = R(b.perM3[0], b.perM3[1]);
      return {
        q: VQ(P, [`${cap(b.what)} is a cuboid ${num(l)} m long, ${num(w)} m wide and ${num(d)} m deep.`, `${cap(b.fill)} costs £${pm} per m³.`, `Work out the cost of the ${b.fill}.`]),
        a: EA(money(V3 * pm), [`volume = ${num(l)} ${TIMES} ${num(w)} ${TIMES} ${num(d)} = ${num(V3)} m³`, `${num(V3)} ${TIMES} £${pm} = ${money(V3 * pm)}`]),
      };
    }
    const c = get(P, 'cyl'); if (!c) return null;
    const r = step(c.r, 0.05), h = step(c.h, 0.1), lit = Math.PI * r * r * h * 1000, rate = R(c.rate[0], c.rate[1]), mins = lit / rate;
    return {
      q: VQ(P, [`${cap(c.what)} has a radius of ${num(r)} m and a height of ${num(h)} m.`, `It is filled with ${c.liquid || 'water'} at a rate of ${rate} litres per minute. (1 m³ = 1000 litres)`, 'How long does it take to fill? Give your answer to the nearest minute.']),
      a: EA(`${Math.round(mins)} minutes`, [`volume = π ${TIMES} ${num(r)}<sup>2</sup> ${TIMES} ${num(h)} = ${dp(lit / 1000, 3)} m³ = ${dp(lit, 1)} litres`, `${dp(lit, 1)} ${DIV} ${rate} = ${dp(mins, 1)} minutes`]),
    };
  };

  function rectDiagSvg(a, b, d) {
    const s = `<rect x="50" y="30" width="190" height="115" ${stroke}/><line x1="50" y1="145" x2="240" y2="30" stroke="currentColor" stroke-width="2.5"/>`
      + lbl(145, 168, a) + lbl(248, 92, b, 'start') + lbl(136, 78, d, 'end');
    return svg(s, 'Rectangle with a diagonal');
  }
  V.pythagoras = (P, T) => {
    const g = get(P, 'diag'), u = g.unit;
    const a = u === 'm' ? R(g.aR[0], g.aR[1]) : R(g.aR[0], g.aR[1]), b = R(g.bR[0], g.bR[1]);
    if (T === 'F') {
      const d = Math.sqrt(a * a + b * b);
      return {
        q: VQ(P, [`${cap(g.what)} has a ${g.a} of ${a} ${u} and a ${g.b} of ${b} ${u}.`, `Work out the length of ${g.find}. Give your answer to 1 decimal place.`], rectDiagSvg(`${a} ${u}`, `${b} ${u}`, 'x')),
        a: EA(`${dp(d, 1)} ${u}`, [`${X2()} = ${a}<sup>2</sup> + ${b}<sup>2</sup> = ${a * a + b * b}`, `${it('x')} = √${a * a + b * b} = ${dp(d, 1)} ${u}`]),
      };
    }
    const d = Math.round(Math.sqrt(a * a + b * b));
    const other = Math.sqrt(d * d - a * a);
    return {
      q: VQ(P, [`${cap(g.what)} has a ${g.a} of ${a} ${u}.`, `The diagonal is ${d} ${u} long.`, `Work out the area of the ${g.what.replace(/^(a|an) /, '')}. Give your answer to the nearest whole number.`], rectDiagSvg(`${a} ${u}`, g.b, `${d} ${u}`)),
      a: EA(`${num(Math.round(a * other))} ${u}²`, [`${g.b}<sup>2</sup> = ${d}<sup>2</sup> ${M} ${a}<sup>2</sup> = ${d * d - a * a}`, `${g.b} = ${dp(other, 2)} ${u}`, `area = ${a} ${TIMES} ${dp(other, 2)} = ${dp(a * other, 1)} ${u}²`]),
    };
  };
  const X2 = () => `${it('x')}<sup>2</sup>`;

  V.trig = (P, T) => {
    const s = get(P, 'slope'); if (!s) return null;
    const u = s.unit, isM = u === 'm';
    if (T === 'F') {
      const Lv = isM ? step(s.Lr, 0.1) : R(s.Lr[0], s.Lr[1]), th = s.angle ? R(s.angle[0], s.angle[1]) : R(isM ? 10 : 15, 40), h = Lv * Math.sin((th * Math.PI) / 180);
      return {
        q: VQ(P, [`${s.thing} is ${num(Lv)} ${u} long and makes an angle of ${th}° with the horizontal.`, `Work out ${s.rise}. Give your answer to 2 decimal places.`], rightTri({ hyp: `${num(Lv)} ${u}`, opp: 'x', ang: `${th}°` })),
        a: EA(`${dp(h, 2)} ${u}`, [`sin ${th}° = ${fracHTML(it('x'), num(Lv))}`, `${it('x')} = ${num(Lv)} ${TIMES} sin ${th}° = ${dp(h, 2)} ${u}`]),
      };
    }
    let h, d, ang;
    for (let tries = 0; tries < 200; tries++) {
      h = isM ? step(s.h, 0.05) : R(s.h[0], s.h[1]); d = isM ? step(s.d, 0.1) : R(s.d[0], s.d[1]);
      ang = (Math.atan(h / d) * 180) / Math.PI;
      if (Math.abs(ang - s.limit) > 0.3 && Math.abs(ang - s.limit) < 8) break;
    }
    const ok = s.min ? ang >= s.limit : ang <= s.limit;
    return {
      q: VQ(P, [s.hText ? s.hText(num(h), num(d), u) : `${s.riseWord} ${num(h)} ${u} ${s.overWord} ${num(d)} ${u}.`, s.limitText, 'Does it meet this requirement? You must show your working.'], rightTri({ adj: `${num(d)} ${u}`, opp: `${num(h)} ${u}`, ang: 'x' })),
      a: EA(`${ok ? 'Yes' : 'No'} (angle = ${dp(ang, 1)}°)`, [`tan ${it('x')} = ${fracHTML(num(h), num(d))}`, `${it('x')} = tan<sup>${M}1</sup>(${dp(h / d, 4)}) = ${dp(ang, 2)}°`]),
    };
  };

  V.averages = (P, T) => {
    if (T === 'F') {
      const d = get(P, 'data'), n = R(6, 8); let list;
      do { list = Array.from({ length: n }, () => R(d.range[0], d.range[1])); } while ((sum(list) * 10) % n !== 0);
      const mean = sum(list) / n, rng = Math.max(...list) - Math.min(...list);
      return {
        q: VQ(P, [`The list shows ${d.what}.`, mx(list.join(', &nbsp;')), 'Work out (a) the mean and (b) the range.']),
        a: EA(`(a) ${num(mean)} &nbsp; (b) ${rng}`, [`total = ${sum(list)}, ${sum(list)} ${DIV} ${n} = ${num(mean)}`, `range = ${Math.max(...list)} ${M} ${Math.min(...list)} = ${rng}`]),
      };
    }
    const f = get(P, 'freq'), vals = [0, 1, 2, 3, 4, 5].map((v) => v + f.start), fq = vals.map(() => R(1, 12)), tot = sum(fq), fx = sum(vals.map((v, i) => v * fq[i]));
    const table = `<table class="ptable"><tr><th>${f.label}</th>${vals.map((v) => `<td>${v}</td>`).join('')}</tr><tr><th>Frequency</th>${fq.map((x) => `<td>${x}</td>`).join('')}</tr></table>`;
    return {
      q: VQ(P, [`The table shows information about ${f.label.toLowerCase()}.`, `${/ per /.test(f.label) ? `Work out the mean number of ${f.label.toLowerCase().replace(/ per (.*)$/, ' per $1')}.` : 'Work out the mean.'} Give your answer to 1 decimal place.`], table),
      a: EA(dp(fx / tot, 1), [`Σ<i>fx</i> = ${fx}`, `Σ<i>f</i> = ${tot}`, `${fx} ${DIV} ${tot} = ${dp(fx / tot, 2)}`]),
    };
  };

  V.probability = (P, T) => {
    const p = get(P, 'prob');
    if (T === 'F') {
      const x = R(2, 8), y = R(10, 30), t = x + y, k = R(2, 6), N = t * k;
      return {
        q: VQ(P, [`A ${p.container} contains ${x} ${p.a} ${p.items} and ${y} ${p.b} ${p.items}.`, `(a) One is chosen at random. Work out the probability that it is ${p.a}.`, `(b) Another ${p.container} contains ${N} ${p.items}, in the same proportion. How many would you expect to be ${p.a}?`]),
        a: EA(`(a) ${fr(x, t)} &nbsp; (b) ${x * k}`, [`P(${p.a}) = ${fracHTML(x, t)}${gcd(x, t) > 1 ? ` = ${fr(x, t)}` : ''}`, `${fr(x, t)} ${TIMES} ${N} = ${x * k}`]),
      };
    }
    const x = R(2, 6), y = R(6, 14), t = x + y, num1 = y * (y - 1), den = t * (t - 1);
    return {
      q: VQ(P, [`A ${p.container} contains ${x} ${p.a} ${p.items} and ${y} ${p.b} ${p.items}.`, 'Two are chosen at random, without replacement.', `Work out the probability that at least one of them is ${p.a}.`]),
      a: EA(fr(den - num1, den), [`P(both ${p.b}) = ${fracHTML(y, t)} ${TIMES} ${fracHTML(y - 1, t - 1)} = ${fracHTML(num1, den)}`, `P(at least one ${p.a}) = 1 ${M} ${fracHTML(num1, den)} = ${fr(den - num1, den)}`]),
    };
  };

  V.errorIntervals = (P, T) => {
    const t = get(P, 'tol'), n = t.nearest;
    const v = Math.round(R(Math.round(t.range[0] / n), Math.round(t.range[1] / n)) * n * 10) / 10;
    const lo = v - n / 2, hi = v + n / 2, f = (x) => num(Math.round(x * 100) / 100);
    const desc = n === 1 ? `the nearest ${t.unit === 'seconds' ? 'second' : t.unit}` : `the nearest ${num(n)} ${t.unit}`;
    if (T === 'F') {
      return {
        q: VQ(P, [`${t.what} measures ${num(v)} ${t.unit}, correct to ${desc}.`, '(a) Write down the error interval for the measurement.', `(b) What is the largest possible difference between the actual and the stated measurement?`]),
        a: EA(`(a) ${f(lo)} ${LE} ${it('x')} &lt; ${f(hi)} &nbsp; (b) ${f(n / 2)} ${t.unit}`, [`half of ${num(n)} = ${f(n / 2)}`]),
      };
    }
    const q = R(3, 8);
    return {
      q: VQ(P, [`${t.what} measures ${num(v)} ${t.unit}, correct to ${desc}.`, `${q} of these are measured in the same way.`, `Work out the least possible total and the greatest possible total of the ${q} measurements.`]),
      a: EA(`least ${f(q * lo)} ${t.unit}, greatest ${f(q * hi)} ${t.unit}`, [`bounds: ${f(lo)} and ${f(hi)}`, `${q} ${TIMES} ${f(lo)} = ${f(q * lo)}`, `${q} ${TIMES} ${f(hi)} = ${f(q * hi)}`]),
    };
  };

  V.hcfLcm = (P, T) => {
    if (T === 'F') {
      const s = get(P, 'sched'); let p, q;
      do { p = pick(s.pool); q = pick(s.pool); } while (p === q || lcm(p, q) === Math.max(p, q) || lcm(p, q) > (s.max || (s.unit === 'hours' ? 24 : 120)));
      const Lm = lcm(p, q);
      if (s.unit === 'hours') {
        const start = R(6, 9) * 60;
        return {
          q: VQ(P, [`${s.a} every ${p} hours, and ${s.b} every ${q} hours.`, `Both happen at ${clock(start)}.`, 'When will they next happen at the same time?']),
          a: EA(clock(start + Lm * 60), [`LCM of ${p} and ${q} = ${Lm}`, `${clock(start)} + ${Lm} hours = ${clock(start + Lm * 60)}`]),
        };
      }
      return {
        q: VQ(P, [`${s.a} every ${p} ${s.unit}, and ${s.b} every ${q} ${s.unit}.`, `Both ${/minutes|seconds/.test(s.unit) ? 'start together now' : 'happen today'}.`, `After how many ${s.unit} will they next happen ${/minutes|seconds/.test(s.unit) ? 'at the same time' : 'on the same day'}?`]),
        a: EA(`${Lm} ${s.unit}`, [`multiples of ${p}: ${[1, 2, 3, 4].map((k) => p * k).join(', ')}, …`, `multiples of ${q}: ${[1, 2, 3, 4].map((k) => q * k).join(', ')}, …`, `LCM = ${Lm}`]),
      };
    }
    const pr = get(P, 'pairs'); let p, q;
    do { p = pick([6, 8, 10, 12, 15, 16, 20, 24, 25, 30]); q = pick([6, 8, 10, 12, 15, 16, 20, 24, 25, 30]); } while (p === q || lcm(p, q) > 300 || lcm(p, q) === Math.max(p, q));
    const Lm = lcm(p, q);
    return {
      q: VQ(P, [`${cap(pr.a)} are sold in packs of ${p}. ${cap(pr.b)} are sold in packs of ${q}.`, `${person(P)} wants to buy exactly the same number of ${pr.a} and ${pr.b}.`, 'What is the smallest number of packs of each that can be bought?']),
      a: EA(`${Lm / p} packs of ${pr.a}, ${Lm / q} packs of ${pr.b}`, [`LCM of ${p} and ${q} = ${Lm}`, `${Lm} ${DIV} ${p} = ${Lm / p}; ${Lm} ${DIV} ${q} = ${Lm / q}`]),
    };
  };

  V.negatives = (P, T) => {
    const tf = T === 'F' ? get(P, 'temp') : null;
    if (!tf) return null;
    const t = tf();
    return { q: VQ(P, t.paras), a: EA(t.ans, t.work) };
  };

  V.substitution = (P, T) => {
    if (T === 'F') {
      const s = get(P, 'service'), f = R(s.fixed[0], s.fixed[1]), r = R(s.rate[0], s.rate[1]), n = R(2, 6), n2 = n + R(1, 4);
      return {
        q: VQ(P, [`${s.who} works out the cost of a job using the formula`, mx(`${it('C')} = ${f} + ${r}${it('n')}`), `where ${it('C')} is the cost in pounds and ${it('n')} is the number of ${s.unit}s.`, `(a) Work out the cost when ${it('n')} = ${n}.`, `(b) A customer pays £${f + r * n2}. Work out the value of ${it('n')}.`]),
        a: EA(`(a) £${f + r * n} &nbsp; (b) ${it('n')} = ${n2}`, [`${f} + ${r} ${TIMES} ${n} = ${f + r * n}`, `${f + r * n2} ${M} ${f} = ${r * n2}; ${r * n2} ${DIV} ${r} = ${n2}`]),
      };
    }
    const fh = get(P, 'formulaH');
    if (!fh) return null;
    const g = fh();
    return { q: VQ(P, g.paras), a: EA(g.ans, g.work) };
  };

  V.straightLines = (P, T) => {
    const s = get(P, 'service'), f = R(s.fixed[0], s.fixed[1]), r = R(s.rate[0], s.rate[1]);
    if (T === 'F') {
      const n = R(2, 7);
      return {
        q: VQ(P, [`${s.who} charges a ${s.fee} of £${f} plus £${r} per ${s.unit}.`, `(a) Write a formula for the total cost, £${it('C')}, for ${it('n')} ${s.unit}s.`, `(b) Use your formula to work out the cost for ${n} ${s.unit}s.`]),
        a: EA(`(a) ${it('C')} = ${f} + ${r}${it('n')} &nbsp; (b) £${f + r * n}`, [`${f} + ${r} ${TIMES} ${n} = ${f + r * n}`]),
      };
    }
    const n1 = R(1, 3), n2 = n1 + R(2, 4);
    return {
      q: VQ(P, [`${s.who} charges a fixed ${s.fee} plus an amount per ${s.unit}.`, `A job for ${n1} ${s.unit}${n1 === 1 ? '' : 's'} costs £${f + r * n1}. A job for ${n2} ${s.unit}s costs £${f + r * n2}.`, `Find a formula for the cost, £${it('C')}, of a job for ${it('n')} ${s.unit}s.`]),
      a: EA(`${it('C')} = ${r}${it('n')} + ${f}`, [`gradient = ${fracHTML(`${f + r * n2} ${M} ${f + r * n1}`, `${n2} ${M} ${n1}`)} = ${r}`, `${f + r * n1} ${M} ${r} ${TIMES} ${n1} = ${f}`]),
    };
  };

  V.inequalities = (P, T) => {
    const i = get(P, 'buy'), p = price(i.price), del = R(5, 15), B = R(10, 40) * 10;
    if (T === 'F') {
      const n = Math.floor((B - del) / p + 1e-9);
      return {
        q: VQ(P, [`${person(P)} has £${B} to spend on ${i.many}.`, `Each ${i.one} costs ${money(p)} and there is a delivery charge of £${del}.`, `What is the greatest number of ${i.many} that can be bought?`]),
        a: EA(`${n}`, [`${num(del)} + ${num(p)}${it('n')} ${LE} ${B}`, `${it('n')} ${LE} ${dp((B - del) / p, 2)}`, `greatest whole number: ${n}`]),
      };
    }
    const pv = Math.round(p * 1.2 * 100) / 100, n = Math.floor((B - del) / pv + 1e-9);
    return {
      q: VQ(P, [`${i.many.charAt(0).toUpperCase() + i.many.slice(1)} cost ${money(p)} each plus VAT at 20%.`, `There is a delivery charge of £${del} (VAT already included).`, `${person(P)} has a budget of £${B}. What is the greatest number of ${i.many} that can be ordered?`]),
      a: EA(`${n}`, [`price with VAT = ${money(p)} ${TIMES} 1.2 = ${money(pv)}`, `${num(del)} + ${num(pv)}${it('n')} ${LE} ${B} → ${it('n')} ${LE} ${dp((B - del) / pv, 2)}`, `${n}`]),
    };
  };

  V.simultaneous = (P, T) => {
    const [i1, i2] = twoBuys(P);
    let x, y, a1, b1, a2, b2;
    do {
      x = T === 'F' ? Math.round(price(i1.price)) : price(i1.price); y = T === 'F' ? Math.round(price(i2.price)) : price(i2.price);
      a1 = R(1, 5); b1 = R(1, 5); a2 = R(1, 5); b2 = R(1, 5);
    } while (a1 * b2 - a2 * b1 === 0 || x === y || x < 1 || y < 1);
    const t1 = a1 * x + b1 * y, t2 = a2 * x + b2 * y;
    return {
      q: VQ(P, [`${many(a1, i1.one, i1.many)} and ${many(b1, i2.one, i2.many)} cost ${money(t1)}.`, `${many(a2, i1.one, i1.many)} and ${many(b2, i2.one, i2.many)} cost ${money(t2)}.`, `Work out the cost of one ${i1.one} and the cost of one ${i2.one}.`]),
      a: EA(`${i1.one}: ${money(x)}, ${i2.one}: ${money(y)}`, [`${poly([[a1, it('x')], [b1, it('y')]])} = ${num(t1)}`, `${poly([[a2, it('x')], [b2, it('y')]])} = ${num(t2)}`, `solve simultaneously: ${it('x')} = ${num(x)}, ${it('y')} = ${num(y)}`]),
    };
  };

  V.solveLinear = (P, T) => {
    if (T === 'F') {
      const s = get(P, 'service'), f = R(s.fixed[0], s.fixed[1]), r = R(s.rate[0], s.rate[1]), n = R(2, 8);
      return {
        q: VQ(P, [`${s.who} charges a ${s.fee} of £${f} plus £${r} per ${s.unit}.`, `A customer's bill is £${f + r * n}.`, `How many ${s.unit}s were charged for?`]),
        a: EA(`${n}`, [`${f} + ${r}${it('n')} = ${f + r * n}`, `${r}${it('n')} = ${r * n}`, `${it('n')} = ${n}`]),
      };
    }
    const [i1, i2] = twoBuys(P), p1 = Math.round(price(i1.price)) || 2, p2 = Math.round(price(i2.price)) || 3, x = R(3, 15), k = R(2, 6);
    const tot = p1 * x + p2 * (x + k);
    return {
      q: VQ(P, [`${person(P)} buys some ${i1.many} at £${p1} each.`, `${cap(i2.many)} cost £${p2} each, and ${k} more ${i2.many} than ${i1.many} are bought.`, `The total cost is £${tot}. How many ${i1.many} are bought?`]),
      a: EA(`${x}`, [`${p1}${it('x')} + ${p2}(${it('x')} + ${k}) = ${tot}`, `${p1 + p2}${it('x')} + ${p2 * k} = ${tot}`, `${it('x')} = ${x}`]),
    };
  };

  V.solveBothSides = (P, T) => {
    const s = get(P, 'service');
    let f1, r1, f2, r2, n;
    // Second business: lower fixed charge (at least £5), higher rate; the first business's fixed charge follows.
    r1 = R(s.rate[0], s.rate[1]); r2 = r1 + R(3, 12); n = R(2, 8); f2 = R(Math.max(5, s.fixed[0]), Math.max(10, s.fixed[1])); f1 = f2 + (r2 - r1) * n;
    const base = `${s.who} charges £${f1} plus £${r1} per ${s.unit}. A second business charges £${f2} plus £${r2} per ${s.unit}.`;
    if (T === 'F') {
      return {
        q: VQ(P, [base, `For how many ${s.unit}s do the two businesses charge the same amount?`]),
        a: EA(`${n} ${s.unit}s`, [`${f1} + ${r1}${it('n')} = ${f2} + ${r2}${it('n')}`, `${f1 - f2} = ${r2 - r1}${it('n')}`, `${it('n')} = ${n}`]),
      };
    }
    const n3 = n + R(2, 4);
    return {
      q: VQ(P, [base, `(a) For how many ${s.unit}s do they charge the same?`, `(b) Which business is cheaper for ${n3} ${s.unit}s, and by how much?`]),
      a: EA(`(a) ${n} &nbsp; (b) the first business, by £${f2 + r2 * n3 - (f1 + r1 * n3)}`, [`${f1} + ${r1}${it('n')} = ${f2} + ${r2}${it('n')} → ${it('n')} = ${n}`, `${n3} ${s.unit}s: £${f1 + r1 * n3} and £${f2 + r2 * n3}`]),
    };
  };

  V.rounding = (P, T) => {
    const [i1, i2] = twoBuys(P);
    // Values chosen so every one rounds the same way (up for Foundation, mixed check for Higher).
    const roundUp = T === 'H' ? chance(0.5) : true;
    const near = (v) => { const e = 10 ** Math.floor(Math.log10(v)); return Math.round(v / e) * e; };
    const mk = (lo, hi, isPrice) => {
      for (;;) {
        const v = isPrice ? price([lo, hi]) : R(lo, hi), r = near(v);
        if (v !== r && (roundUp ? r > v : r < v)) return [v, r];
      }
    };
    const [q1, Q1] = mk(11, 89, false), [p1, P1] = mk(Math.max(1.1, i1.price[0]), i1.price[1], true);
    const [q2, Q2] = mk(11, 89, false), [p2, P2] = mk(Math.max(1.1, i2.price[0]), i2.price[1], true);
    const est = Q1 * P1 + Q2 * P2;
    return {
      q: VQ(P, [`${person(P)} orders ${q1} ${i1.many} at ${money(p1)} each and ${q2} ${i2.many} at ${money(p2)} each.`, 'By rounding each number to 1 significant figure, estimate the total cost.', T === 'H' ? 'Is your answer an overestimate or an underestimate? Give a reason.' : '']),
      a: EA(`£${num(est)}${T === 'H' ? ` (an ${roundUp ? 'overestimate' : 'underestimate'})` : ''}`, [`${q1} ≈ ${Q1}, ${money(p1)} ≈ £${num(P1)}, ${q2} ≈ ${Q2}, ${money(p2)} ≈ £${num(P2)}`, `${Q1} ${TIMES} ${num(P1)} + ${Q2} ${TIMES} ${num(P2)} = ${num(est)}`, T === 'H' ? `every number was rounded ${roundUp ? 'up' : 'down'}` : '']),
    };
  };

  V.standardForm = (P, T) => {
    const f = get(P, 'sf'); if (!f) return null;
    const g = f(T);
    return g ? { q: VQ(P, g.paras), a: EA(g.ans, g.work) } : null;
  };

  const hrsStr = L.hrsStr;

  global.GCSE_CONTEXTS = CONTEXTS;
  global.GCSE_VOCATIONAL = V;
})(typeof window !== 'undefined' ? window : globalThis);
