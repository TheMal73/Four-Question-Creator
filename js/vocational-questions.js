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
      freq: { label: 'Days absent', start: 0 },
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
          ans: `${Math.floor(t / 60)} min ${Math.round(t % 60)} s`, work: [`${it('t')} = 8 ${TIMES} ${size} ${DIV} ${speed} = ${num(t)} seconds`],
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
          ans: `${num(halves)} tablets`, work: [`dose = ${w} ${TIMES} ${num(mgkg)} = ${num(dose)} mg`, `${num(dose)} ${DIV} ${tab} = ${dp(tabs, 2)} → ${num(halves)}`],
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

  // ===================== THEMED GENERATORS =====================
  const V = {};

  V.fracAmount = (P, T) => {
    const s = P.stock;
    for (let tries = 0; tries < 200; tries++) {
      const [a, d] = properFrac(2, 6), [b, e] = properFrac(2, 8);
      if (T === 'F') {
        if (d === e) continue;
        const N = lcm(d, e) * R(1, 60), left = N - (N * a) / d - (N * b) / e;
        if (N < s.range[0] || N > s.range[1] || left <= 0) continue;
        return {
          q: VQ(P, [`A ${s.container} holds ${N} ${s.items}.`, `${person(P)} uses ${fr(a, d)} of them on Monday and ${fr(b, e)} of them on Tuesday.`, `How many ${s.items} are left?`]),
          a: EA(`${left}`, [`Monday: ${N} ${DIV} ${d} ${TIMES} ${a} = ${(N * a) / d}`, `Tuesday: ${N} ${DIV} ${e} ${TIMES} ${b} = ${(N * b) / e}`, `${N} ${M} ${(N * a) / d} ${M} ${(N * b) / e} = ${left}`]),
        };
      }
      const N = d * e * R(1, 30), rem = N - (N * a) / d, used2 = (rem * b) / e;
      if (N < s.range[0] || N > s.range[1] || rem - used2 <= 0) continue;
      return {
        q: VQ(P, [`A ${s.container} holds ${N} ${s.items}.`, `${fr(a, d)} of them are used on Monday.`, `${fr(b, e)} of the remaining ${s.items} are used on Tuesday.`, `How many ${s.items} are left at the end of Tuesday?`]),
        a: EA(`${rem - used2}`, [`Monday: ${(N * a) / d} used, ${rem} left`, `Tuesday: ${rem} ${DIV} ${e} ${TIMES} ${b} = ${used2}`, `${rem} ${M} ${used2} = ${rem - used2}`]),
      };
    }
    return null;
  };

  V.addFrac = (P, T) => {
    const [i1, i2] = shuffle(P.buy).slice(0, 2);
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
    const s = P.stock;
    let k = 1; while (lD * k < s.range[0] / 2) k++;
    k += R(0, 3);
    const N = lD * k, left = lN * k;
    return {
      q: VQ(P, [`A delivery of ${s.items} arrives.`, `${fr(a, b)} of them are used in the first week and ${fr(c, d)} of them in the second week.`, `There are ${left} ${s.items} left.`, `How many ${s.items} were in the delivery?`]),
      a: EA(`${N}`, [`fraction left = 1 ${M} ${fr(a, b)} ${M} ${fr(c, d)} = ${fr(lN, lD)}`, `${fr(lN, lD)} = ${left}`, `${left} ${DIV} ${lN} ${TIMES} ${lD} = ${N}`]),
    };
  };

  V.percentOf = (P, T) => {
    const i = pick(P.buy), q = R(5, 20), p = price(i.price), d = pick([10, 15, 20, 25]);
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
    if (T === 'F') {
      const r = price(P.pay.rate), p = pick([2, 3, 4, 5, 6, 8]), h = R(16, 40), nr = Math.round(r * (1 + p / 100) * 100) / 100;
      const n = who();
      return {
        q: VQ(P, [`${n} is ${an(P.pay.role)} ${P.pay.role} and earns ${money(r)} per hour.`, `${n} is given a ${p}% pay rise.`, `How much will ${n} now earn for a ${h}-hour week?`]),
        a: EA(money(nr * h), [`${money(r)} ${TIMES} ${num(1 + p / 100)} = ${money(nr)} per hour`, `${money(nr)} ${TIMES} ${h} = ${money(nr * h)}`]),
      };
    }
    const i = pick(P.buy), p0 = price(i.price), a = pick([5, 8, 10, 12, 15]), b = pick([3, 4, 5, 6, 10]);
    const v = p0 * (1 + a / 100) * (1 - b / 100);
    return {
      q: VQ(P, [`Two years ago, the price of ${an(i.one)} ${i.one} was ${money(p0)}.`, `Last year the price increased by ${a}%. This year it decreased by ${b}%.`, `Work out the price of ${an(i.one)} ${i.one} now, to the nearest penny.`]),
      a: EA(money(v), [`${money(p0)} ${TIMES} ${num(1 + a / 100)} ${TIMES} ${num(1 - b / 100)} = ${dp(v, 4)}`]),
    };
  };

  V.percentChangeFind = (P, T) => {
    const c = P.change;
    if (T === 'F') {
      const p = R(1, 8) * 5, up = chance(0.5), a = Math.round(step(c.range, 20) / 20) * 20 || 100, b = a * (1 + ((up ? 1 : -1) * p) / 100);
      return {
        q: VQ(P, [`${c.what} changed from ${num(a)} to ${num(b)}.`, `Work out the percentage ${up ? 'increase' : 'decrease'}.`]),
        a: EA(`${p}%`, [`change = ${num(Math.abs(b - a))}`, `${num(Math.abs(b - a))} ${DIV} ${num(a)} ${TIMES} 100 = ${p}%`]),
      };
    }
    let i1, i2, o1, n1, o2, n2, p1, p2;
    do {
      [i1, i2] = shuffle(P.buy).slice(0, 2);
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
    const i = pick(P.buy);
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
    const d = P.depreciate, v = step(d.value, 500), r = R(d.rate[0], d.rate[1]);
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
  const amt = (m, v, part) => (m.unit === '' ? `${num(v)} ${part}` : m.unit === '£' ? `${money(v)} on ${part}` : `${qty(m.unit, v)} of ${part}`);
  const totalLine = (P, m, v) => (m.unit === '' ? `${cap(m.what)} contains ${num(v)} ${m.items} in total.` : m.unit === '£' ? `${cap(m.what)} is ${money(v)} in total.` : `${person(P)} makes ${qty(m.unit, v)} of ${mixWhat(m)}.`);
  const askBoth = (m) => (m.unit === '' ? `How many ${m.a} and how many ${m.b} are there?` : m.unit === '£' ? `How much is spent on ${m.a} and how much on ${m.b}?` : `How much ${m.a} and how much ${m.b} are needed?`);
  const moreLine = (m, v, more, less) => (m.unit === '' ? `There are ${num(v)} more ${more} than ${less}.` : m.unit === '£' ? `${money(v)} more is spent on ${more} than on ${less}.` : `There is ${qty(m.unit, v)} more ${more} than ${less}.`);
  const useLine = (P, m, v) => (m.unit === '' ? `There are ${num(v)} ${m.a}.` : m.unit === '£' ? `${money(v)} is spent on ${m.a}.` : `${person(P)} uses ${qty(m.unit, v)} of ${m.a}.`);
  const askB = (m) => (m.unit === '' ? `(a) How many ${m.b} are there?` : m.unit === '£' ? `(a) How much is spent on ${m.b}?` : `(a) How much ${m.b} is needed?`);

  const mixOf = (P) => (Array.isArray(P.mix) ? pick(P.mix) : P.mix);

  V.ratioShare = (P, T) => {
    const m = mixOf(P), [ra, rb] = pick(m.ratios), k = m.unit === '£' ? R(2, 20) * 100 : m.unit === 'ml' || m.unit === 'g' ? R(2, 30) * 10 : R(2, 25);
    if (T === 'F') {
      const tot = (ra + rb) * k;
      return {
        q: VQ(P, [`In ${m.what}, the ratio of ${m.a} to ${m.b} is ${ra}&nbsp;:&nbsp;${rb}.`, totalLine(P, m, tot), askBoth(m)]),
        a: EA(`${amt(m, ra * k, m.a)}, ${amt(m, rb * k, m.b)}`, [`${ra} + ${rb} = ${ra + rb} parts`, `1 part = ${qty(m.unit, tot)} ${DIV} ${ra + rb} = ${qty(m.unit, k)}`]),
      };
    }
    if (ra === rb) return V.ratioShare(P, T);
    const diff = Math.abs(ra - rb) * k, more = ra > rb ? m.a : m.b, less = ra > rb ? m.b : m.a;
    return {
      q: VQ(P, [`In ${m.what}, the ratio of ${m.a} to ${m.b} is ${ra}&nbsp;:&nbsp;${rb}.`, moreLine(m, diff, more, less), 'Work out the total.']),
      a: EA(qty(m.unit, (ra + rb) * k), [`difference = ${Math.abs(ra - rb)} part${Math.abs(ra - rb) === 1 ? '' : 's'} = ${qty(m.unit, diff)}`, `1 part = ${qty(m.unit, k)}`, `${ra + rb} parts = ${qty(m.unit, (ra + rb) * k)}`]),
    };
  };

  V.ratioSimplify = (P, T) => {
    const m = mixOf(P);
    if (T === 'F') {
      const [ra, rb] = pick(m.ratios), k = m.unit === '£' ? R(2, 20) * 100 : m.unit === 'ml' || m.unit === 'g' ? R(2, 30) * 10 : R(2, 25);
      return {
        q: VQ(P, [`In ${m.what}, the ratio of ${m.a} to ${m.b} is ${ra}&nbsp;:&nbsp;${rb}.`, useLine(P, m, ra * k), askB(m), '(b) Work out the total.']),
        a: EA(`(a) ${qty(m.unit, rb * k)} &nbsp; (b) ${qty(m.unit, (ra + rb) * k)}`, [`${qty(m.unit, ra * k)} ${DIV} ${ra} = ${qty(m.unit, k)} per part`, `${m.b}: ${rb} ${TIMES} ${qty(m.unit, k)} = ${qty(m.unit, rb * k)}`]),
      };
    }
    const i = pick(P.buy), n1 = pick([5, 6, 8, 10, 12]), n2 = n1 * pick([2, 3]) + pick([0, 2, 4]), u = price(i.price);
    let p1 = Math.round(n1 * u * 20) / 20, p2 = Math.round(n2 * u * (1 + (R(-8, 8) || 3) / 100) * 20) / 20;
    if (Math.abs(p1 / n1 - p2 / n2) < 0.005) p2 += 0.5;
    const a = p1 / n1, b = p2 / n2;
    return {
      q: VQ(P, [`Supplier A sells ${n1} ${i.many} for ${money(p1)}.`, `Supplier B sells ${n2} ${i.many} for ${money(p2)}.`, 'Which supplier gives better value? You must show your working.']),
      a: EA(`Supplier ${a < b ? 'A' : 'B'}`, [`A: ${money(p1)} ${DIV} ${n1} = £${dp(a, 3)} each`, `B: ${money(p2)} ${DIV} ${n2} = £${dp(b, 3)} each`]),
    };
  };

  V.compoundMeasures = (P, T) => {
    const r = P.rate;
    if (T === 'F') {
      const per = R(r.per[0], r.per[1]), t = pick([1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5]), N = per * t;
      if (!Number.isInteger(N)) return V.compoundMeasures(P, T);
      return {
        q: VQ(P, [`${cap(an(r.worker))} ${r.worker} can ${r.verb} ${per} ${r.unit} per hour.`, `How long will it take to ${r.verb} ${N} ${r.unit}? Give your answer in hours and minutes.`]),
        a: EA(hrsStr(t), [`${N} ${DIV} ${per} = ${num(t)} hours`, `= ${hrsStr(t)}`]),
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
    const c = P.rect, A = pick(c.packArea), pp = price(c.price);
    if (T === 'F') {
      const l = step([2.5, 7], 0.5), w = step([2, 5], 0.5), area = l * w, packs = Math.ceil(area / A - 1e-9);
      return {
        q: VQ(P, [`${cap(c.what)} is a rectangle ${num(l)} m long and ${num(w)} m wide.`, `It is to be covered with ${c.cover}. One ${c.pack} covers ${num(A)} m² and costs ${money(pp)}.`, `Work out the cost of the ${c.cover} needed.`]),
        a: EA(money(packs * pp), [`area = ${num(l)} ${TIMES} ${num(w)} = ${num(area)} m²`, `${num(area)} ${DIV} ${num(A)} = ${dp(area / A, 2)} → ${packs} ${pl(c.pack, packs)}`, `${packs} ${TIMES} ${money(pp)} = ${money(packs * pp)}`]),
      };
    }
    const Lt = R(6, 10), Wt = R(4, 7), L1 = R(3, Lt - 2), W1 = R(2, Wt - 1);
    const area = Lt * Wt - (Lt - L1) * (Wt - W1), need = area * 1.1, packs = Math.ceil(need / A - 1e-9);
    return {
      q: VQ(P, [`The plan shows the shape of ${c.what}.`, `It is to be covered with ${c.cover}. One ${c.pack} covers ${num(A)} m² and costs ${money(pp)}.`, 'An extra 10% is needed to allow for waste. Work out the total cost.'], lShapeSvg(L1, W1, Lt, Wt, 'm')),
      a: EA(money(packs * pp), [`area = ${Lt} ${TIMES} ${Wt} ${M} ${Lt - L1} ${TIMES} ${Wt - W1} = ${area} m²`, `+ 10% = ${dp(need, 2)} m²`, `${dp(need, 2)} ${DIV} ${num(A)} → ${packs} ${pl(c.pack, packs)}`, `${packs} ${TIMES} ${money(pp)} = ${money(packs * pp)}`]),
    };
  };

  V.circles = (P, T) => {
    const c = P.circle;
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
      const b = P.box; if (!b) return null;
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
    const c = P.cyl; if (!c) return null;
    const r = step(c.r, 0.05), h = step(c.h, 0.1), lit = Math.PI * r * r * h * 1000, rate = R(c.rate[0], c.rate[1]), mins = lit / rate;
    return {
      q: VQ(P, [`${cap(c.what)} has a radius of ${num(r)} m and a height of ${num(h)} m.`, `It is filled with water at a rate of ${rate} litres per minute. (1 m³ = 1000 litres)`, 'How long does it take to fill? Give your answer to the nearest minute.']),
      a: EA(`${Math.round(mins)} minutes`, [`volume = π ${TIMES} ${num(r)}<sup>2</sup> ${TIMES} ${num(h)} = ${dp(lit / 1000, 3)} m³ = ${dp(lit, 1)} litres`, `${dp(lit, 1)} ${DIV} ${rate} = ${dp(mins, 1)} minutes`]),
    };
  };

  function rectDiagSvg(a, b, d) {
    const s = `<rect x="50" y="30" width="190" height="115" ${stroke}/><line x1="50" y1="145" x2="240" y2="30" stroke="currentColor" stroke-width="2.5"/>`
      + lbl(145, 168, a) + lbl(248, 92, b, 'start') + lbl(136, 78, d, 'end');
    return svg(s, 'Rectangle with a diagonal');
  }
  V.pythagoras = (P, T) => {
    const g = P.diag, u = g.unit;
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
    const s = P.slope; if (!s) return null;
    const u = s.unit, isM = u === 'm';
    if (T === 'F') {
      const Lv = isM ? step(s.Lr, 0.1) : R(s.Lr[0], s.Lr[1]), th = R(isM ? 10 : 15, 40), h = Lv * Math.sin((th * Math.PI) / 180);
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
      q: VQ(P, [`${s.riseWord} ${num(h)} ${u} ${s.overWord} ${num(d)} ${u}.`, s.limitText, 'Does it meet this requirement? You must show your working.'], rightTri({ adj: `${num(d)} ${u}`, opp: `${num(h)} ${u}`, ang: 'x' })),
      a: EA(`${ok ? 'Yes' : 'No'} (angle = ${dp(ang, 1)}°)`, [`tan ${it('x')} = ${fracHTML(num(h), num(d))}`, `${it('x')} = tan<sup>${M}1</sup>(${dp(h / d, 4)}) = ${dp(ang, 2)}°`]),
    };
  };

  V.averages = (P, T) => {
    if (T === 'F') {
      const d = P.data, n = R(6, 8); let list;
      do { list = Array.from({ length: n }, () => R(d.range[0], d.range[1])); } while ((sum(list) * 10) % n !== 0);
      const mean = sum(list) / n, rng = Math.max(...list) - Math.min(...list);
      return {
        q: VQ(P, [`The list shows ${d.what}.`, mx(list.join(', &nbsp;')), 'Work out (a) the mean and (b) the range.']),
        a: EA(`(a) ${num(mean)} &nbsp; (b) ${rng}`, [`total = ${sum(list)}, ${sum(list)} ${DIV} ${n} = ${num(mean)}`, `range = ${Math.max(...list)} ${M} ${Math.min(...list)} = ${rng}`]),
      };
    }
    const f = P.freq, vals = [0, 1, 2, 3, 4, 5].map((v) => v + f.start), fq = vals.map(() => R(1, 12)), tot = sum(fq), fx = sum(vals.map((v, i) => v * fq[i]));
    const table = `<table class="ptable"><tr><th>${f.label}</th>${vals.map((v) => `<td>${v}</td>`).join('')}</tr><tr><th>Frequency</th>${fq.map((x) => `<td>${x}</td>`).join('')}</tr></table>`;
    return {
      q: VQ(P, ['The table shows some data collected at work.', 'Work out the mean. Give your answer to 1 decimal place.'], table),
      a: EA(dp(fx / tot, 1), [`Σ<i>fx</i> = ${fx}`, `Σ<i>f</i> = ${tot}`, `${fx} ${DIV} ${tot} = ${dp(fx / tot, 2)}`]),
    };
  };

  V.probability = (P, T) => {
    const p = P.prob;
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
    const t = P.tol, n = t.nearest;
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
      const s = P.sched; let p, q;
      do { p = pick(s.pool); q = pick(s.pool); } while (p === q || lcm(p, q) === Math.max(p, q) || lcm(p, q) > (s.unit === 'hours' ? 24 : 120));
      const Lm = lcm(p, q);
      if (s.unit === 'hours') {
        const start = R(6, 9) * 60;
        return {
          q: VQ(P, [`${s.a} every ${p} hours, and ${s.b} every ${q} hours.`, `Both happen at ${clock(start)}.`, 'When will they next happen at the same time?']),
          a: EA(clock(start + Lm * 60), [`LCM of ${p} and ${q} = ${Lm}`, `${clock(start)} + ${Lm} hours = ${clock(start + Lm * 60)}`]),
        };
      }
      return {
        q: VQ(P, [`${s.a} every ${p} ${s.unit}, and ${s.b} every ${q} ${s.unit}.`, 'Both happen today.', `In how many ${s.unit} will they next happen on the same day?`]),
        a: EA(`${Lm} ${s.unit}`, [`multiples of ${p}: ${[1, 2, 3, 4].map((k) => p * k).join(', ')}, …`, `multiples of ${q}: ${[1, 2, 3, 4].map((k) => q * k).join(', ')}, …`, `LCM = ${Lm}`]),
      };
    }
    const pr = P.pairs; let p, q;
    do { p = pick([6, 8, 10, 12, 15, 16, 20, 24, 25, 30]); q = pick([6, 8, 10, 12, 15, 16, 20, 24, 25, 30]); } while (p === q || lcm(p, q) > 300 || lcm(p, q) === Math.max(p, q));
    const Lm = lcm(p, q);
    return {
      q: VQ(P, [`${cap(pr.a)} are sold in packs of ${p}. ${cap(pr.b)} are sold in packs of ${q}.`, `${person(P)} wants to buy exactly the same number of ${pr.a} and ${pr.b}.`, 'What is the smallest number of packs of each that can be bought?']),
      a: EA(`${Lm / p} packs of ${pr.a}, ${Lm / q} packs of ${pr.b}`, [`LCM of ${p} and ${q} = ${Lm}`, `${Lm} ${DIV} ${p} = ${Lm / p}; ${Lm} ${DIV} ${q} = ${Lm / q}`]),
    };
  };

  V.negatives = (P, T) => {
    if (T !== 'F' || !P.temp) return null;
    const t = P.temp();
    return { q: VQ(P, t.paras), a: EA(t.ans, t.work) };
  };

  V.substitution = (P, T) => {
    if (T === 'F') {
      const s = P.service, f = R(s.fixed[0], s.fixed[1]), r = R(s.rate[0], s.rate[1]), n = R(2, 6), n2 = n + R(1, 4);
      return {
        q: VQ(P, [`${s.who} works out the cost of a job using the formula`, mx(`${it('C')} = ${f} + ${r}${it('n')}`), `where ${it('C')} is the cost in pounds and ${it('n')} is the number of ${s.unit}s.`, `(a) Work out the cost when ${it('n')} = ${n}.`, `(b) A customer pays £${f + r * n2}. Work out the value of ${it('n')}.`]),
        a: EA(`(a) £${f + r * n} &nbsp; (b) ${it('n')} = ${n2}`, [`${f} + ${r} ${TIMES} ${n} = ${f + r * n}`, `${f + r * n2} ${M} ${f} = ${r * n2}; ${r * n2} ${DIV} ${r} = ${n2}`]),
      };
    }
    if (!P.formulaH) return null;
    const g = P.formulaH();
    return { q: VQ(P, g.paras), a: EA(g.ans, g.work) };
  };

  V.straightLines = (P, T) => {
    const s = P.service, f = R(s.fixed[0], s.fixed[1]), r = R(s.rate[0], s.rate[1]);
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
    const i = pick(P.buy), p = price(i.price), del = R(5, 15), B = R(10, 40) * 10;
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
    const [i1, i2] = shuffle(P.buy).slice(0, 2);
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
      const s = P.service, f = R(s.fixed[0], s.fixed[1]), r = R(s.rate[0], s.rate[1]), n = R(2, 8);
      return {
        q: VQ(P, [`${s.who} charges a ${s.fee} of £${f} plus £${r} per ${s.unit}.`, `A customer's bill is £${f + r * n}.`, `How many ${s.unit}s were charged for?`]),
        a: EA(`${n}`, [`${f} + ${r}${it('n')} = ${f + r * n}`, `${r}${it('n')} = ${r * n}`, `${it('n')} = ${n}`]),
      };
    }
    const [i1, i2] = shuffle(P.buy).slice(0, 2), p1 = Math.round(price(i1.price)) || 2, p2 = Math.round(price(i2.price)) || 3, x = R(3, 15), k = R(2, 6);
    const tot = p1 * x + p2 * (x + k);
    return {
      q: VQ(P, [`${person(P)} buys some ${i1.many} at £${p1} each.`, `${cap(i2.many)} cost £${p2} each, and ${k} more ${i2.many} than ${i1.many} are bought.`, `The total cost is £${tot}. How many ${i1.many} are bought?`]),
      a: EA(`${x}`, [`${p1}${it('x')} + ${p2}(${it('x')} + ${k}) = ${tot}`, `${p1 + p2}${it('x')} + ${p2 * k} = ${tot}`, `${it('x')} = ${x}`]),
    };
  };

  V.solveBothSides = (P, T) => {
    const s = P.service;
    let f1, r1, f2, r2, n;
    do { f1 = R(s.fixed[0], s.fixed[1]); r1 = R(s.rate[0], s.rate[1]); r2 = r1 + R(3, 12); n = R(2, 8); f2 = f1 - (r2 - r1) * n; } while (f2 < 0);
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
    const [i1, i2] = shuffle(P.buy).slice(0, 2);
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

  V.standardForm = (P, T) => (P.sf ? (() => { const g = P.sf(T); return g ? { q: VQ(P, g.paras), a: EA(g.ans, g.work) } : null; })() : null);

  const hrsStr = L.hrsStr;

  global.GCSE_CONTEXTS = CONTEXTS;
  global.GCSE_VOCATIONAL = V;
})(typeof window !== 'undefined' ? window : globalThis);
