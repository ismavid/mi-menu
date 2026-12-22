import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as M from '../app/motor.js';
import { grupos, opciones, PLATOS, SEMANA, plato, itemsDe } from '../app/menu.js';
import { HAY, NOMBRE, menus, preparados, resumen, etiquetas } from '../app/dia.js';
const { lista, db } = M.preparar(JSON.parse(fs.readFileSync(new URL('../app/data/alimentos.json', import.meta.url))));
const P = (peso, x = {}) => ({ peso, talla: 162, edad: 50, sexo: 'm', actividad: 'movida', ...x });

test('biblioteca: más de 120 platos, sin nombres ni ids repetidos', () => { const T = Object.values(PLATOS).flat(); assert.ok(T.length > 120, T.length); assert.equal(new Set(T.map(x => x.id)).size, T.length); assert.equal(new Set(T.map(x => x.nombre)).size, T.length); });
test('datos: tamaño, campos y azúcar nunca inventada', () => {
  assert.ok(lista.length > 6000);
  for (const a of lista) for (const c of ['kcal', 'p', 'g', 'c']) assert.ok(Number.isFinite(a[c]), a.nombre + c);
  for (const a of lista) if (a.a == null) assert.ok(a.c > .5 && M.nivelAzucar(a).texto !== '0.0 g', a.nombre);
});
test('menú: ingredientes con azúcar conocida, sin cebolla, sin alimentos rápidos', () => {
  for (const pl of Object.values(PLATOS).flat()) for (const [id] of pl.ing) {
    const a = db.get(id); assert.ok(a, `${pl.id} ${id}`);
    assert.ok(a.a != null, 'sin azúcar ' + a.nombre); assert.ok(!a.rapido, 'rápido ' + a.nombre);
    assert.doesNotMatch(M.plano(a.nombre + pl.nombre + pl.prep), /cebolla|hogao|sofrito/);
  }
});
test('menú liviano: nada pasa de 170 kcal/100 g, salvo hasta 8 g de aceite y pizcas', () => {
  for (const pl of Object.values(PLATOS).flat()) for (const [id] of pl.ing) { const a = db.get(id);
    if (id === 171413) assert.ok(M.limites(a).max <= 8); else if (a.grupo !== 'X') assert.ok(a.kcal <= 170, `${pl.id} ${a.nombre} ${a.kcal}`); }
});
test('la receta nombra lo que lleva', () => {
  const K = { 171707: /aguacate/i, 170072: /ñame/i, 168216: /plátano|cayeye/i, 168484: /batata/i, 169999: /mazorca/i, 168917: /quinua/i, 172421: /lentej/i, 175194: /fr[ií]jol/i, 173735: /fr[ií]jol/i, 168526: /fr[ií]jol/i, 170517: /guandul/i, 173757: /garbanzo/i, 171248: /ricota/i, 173417: /requesón/i, 171284: /yogur/i, 170526: /ahuyama/i, 173424: /huevo/i, 172187: /huevo|omelet|tortilla|perico/i, 169249: /lechuga|ensalada/i, 168409: /pepino|ensalada/i, 170457: /tomate|ensalada|verdura/i };
  const mal = Object.values(PLATOS).flat().flatMap(pl => pl.ing.filter(([i]) => K[i] && !K[i].test(pl.nombre + ' ' + pl.prep)).map(([i]) => pl.id + ' ' + db.get(i).nombre)); assert.deepEqual(mal, []);
});
test('menú semanal variado: ni aguacate ni ricota de relleno todo el día', () => {
  const mal = [], N = { 171707: 'aguacate', 171248: 'ricota' };
  for (const peso of [55, 60, 68, 75]) for (const pct of [-15, -10, 0]) { const p = P(peso), m = M.meta(p, M.mantenimientoInicial(p), pct), tope = { 171707: pct ? 150 : 200, 171248: 220 };
    SEMANA.forEach((d, n) => { const t = { 171707: 0, 171248: 0 }; d.forEach((id, i) => { for (const x of M.ajustar(itemsDe(plato(id)), M.metaComida(M.COMIDAS[i].id, m.kcal, M.proteinaDia(p)), db).items) if (x.id in t) t[x.id] += x.g; });
      for (const k in t) if (t[k] > tope[k]) mal.push(`${N[k]} ${peso} ${pct} día ${n + 1}: ${t[k]}`); }); }
  assert.deepEqual(mal, []);
});
test('al cambiar comida se ven todas, primero las de esa hora', () => { const T = Object.values(PLATOS).flat().length;
  for (const c of M.COMIDAS) { const g = grupos(c.id); assert.equal(g.flatMap(x => x[1]).length, T); assert.equal(g[0][1], opciones(c.id)); } });
test('platos × slider × pesos: el menú semanal cuadra y siempre hay de dónde elegir', () => {
  const malos = [], min = {}; let n = 0, cabe = 0;
  for (const peso of [50, 55, 60, 68, 75, 85, 95]) for (const pct of [-15, -10, -5, 0, 5, 10]) {
    const p = P(peso), m = M.meta(p, M.mantenimientoInicial(p), pct), pr = M.proteinaDia(p);
    M.COMIDAS.forEach((c, i) => { const mc = M.metaComida(c.id, m.kcal, pr); let k = 0;
      for (const pl of opciones(c.id)) { const r = M.ajustar(itemsDe(pl), mc, db); n++; if (r.ok) { k++; cabe++; }
        if (r.ok) assert.ok(Math.abs(r.desvio) <= .05 && r.total.cd <= mc.carb + 1.5 && r.total.p >= mc.pmin - 3 && r.total.p <= 41, pl.id);
        if (SEMANA.some(d => d[i] === pl.id) && (m.kcal <= 2300 ? Math.abs(r.desvio) > .05 : !r.ok && !r.motivo)) malos.push(`${pl.id} ${peso} ${pct} ${r.desvio.toFixed(3)}`); }
      const q = m.kcal <= 2300 ? 'normal' : 'alta'; min[q + ' ' + c.id] = Math.min(min[q + ' ' + c.id] ?? 999, k); });
  }
  console.log(n, 'casos;', (cabe / n * 100).toFixed(0) + ' % cabe; mínimo de opciones:', JSON.stringify(min)); assert.deepEqual(malos, []);
  for (const k in min) if (k.startsWith('normal')) assert.ok(min[k] >= 15, k + min[k]);
});
test('el día entero queda a ±3 % de la meta, sin comidas de más de 30 g de proteína', () => {
  const p = P(68);
  for (const pct of [-15, 0, 10]) { const m = M.meta(p, M.mantenimientoInicial(p), pct), pr = M.proteinaDia(p);
    for (const d of SEMANA) { let k = 0, pt = 0; d.forEach((id, i) => { const t = M.ajustar(itemsDe(plato(id)), M.metaComida(M.COMIDAS[i].id, m.kcal, pr), db).total; k += t.kcal; pt += t.p; assert.ok(t.p <= 30, `${id} ${t.p}`); });
      assert.ok(Math.abs(k / m.kcal - 1) < .03); assert.ok(pt / 68 > .95 && pt / 68 < 1.7, `prot ${pt / 68}`); } }
});
test('cambios al azar: o cuadra o lo dice', () => {
  let s = 7; const az = n => (s = s * 16807 % 2147483647) % n; const loc = lista.filter(a => a.local && a.grupo !== 'X'); let ok = 0, n = 0;
  const mc = M.metaComida('almuerzo', 1750, 75);
  for (let i = 0; i < 500; i++) { const pl = PLATOS.almuerzo[az(8)], r0 = M.ajustar(itemsDe(pl), mc, db), j = az(5), v = db.get(r0.items[j].id);
    const cand = loc.filter(a => a.grupo === v.grupo), r = M.cambiar(r0.items, j, cand[az(cand.length)].id, mc, db); n++;
    if (r.ok) { ok++; assert.ok(Math.abs(r.desvio) <= .05 && r.total.cd <= mc.carb + 1.5); }
    for (const x of r.items) { const l = M.limites(db.get(x.id)); if (db.get(x.id).grupo !== 'X') assert.ok(x.g >= l.min && x.g <= l.max); } }
  console.log('cambios ok', ok, '/', n); assert.ok(ok / n > .9);
});
test('300 g de queso no pasa', () => assert.ok(M.limites(db.get(172224)).max <= 50));
test('gramos fijados a mano se respetan', () => {
  const mc = M.metaComida('almuerzo', 1750, 75), it = itemsDe(plato('a1')); it[1] = { ...it[1], base: 60, fijo: true };
  assert.equal(M.ajustar(it, mc, db).items[1].g, 60);
});
test('colores: cola no sale verde; aceite rojo; desconocida sin dato', () => {
  assert.equal(M.nivelAzucar({ grupo: 'B', a: 11, c: 11, f: 0 }).nivel, 'medio');
  assert.equal(M.nivelAzucar({ grupo: 'B', a: 12, c: 12, f: 0 }).nivel, 'mucho');
  assert.equal(M.nivelAzucar({ grupo: 'H', a: null, c: 40, f: 2 }).nivel, 'nd');
  assert.equal(M.nivelKcal({ kcal: 884 }), 'mucho');
  for (const x of [168878, 169985, 170440]) assert.equal(db.get(x).rapido, 1);
  const cola = lista.find(a => /carbonated, cola/i.test(a.en) && a.a > 8); assert.equal(cola.rapido, 1);
});
const reg = (n, kcal, peso) => Object.fromEntries(Array.from({ length: n }, (_, i) => [new Date(Date.UTC(2026, 11, 1 + i)).toISOString().slice(0, 10),
  { peso: peso(i), comidas: Object.fromEntries(M.COMIDAS.map(c => [c.id, { kcal: kcal / 5 }])) }]));
test('evaluación: pocos datos no cambia; agua no descontrola; tendencia corrige', () => {
  const p = P(68), b = Math.round(M.mantenimientoInicial(p));
  assert.deepEqual([M.mantenimiento(p, {}, '2026-12-07').kcal, M.mantenimiento(p, {}, '2026-12-07').fuente], [b, 'formula']);
  assert.equal(M.mantenimiento(p, reg(3, 1900, () => 68), '2026-12-03').fuente, 'formula');
  assert.equal(M.mantenimiento(p, reg(7, b, i => 68 - i / 6), '2026-12-07').kcal, b + 150);
  const t = M.mantenimiento(p, reg(28, b, i => 68 - i * 200 / 7700), '2026-12-28');
  assert.equal(t.fuente, 'tendencia'); assert.ok(Math.abs(t.kcal - b - 200) <= 2);
});
test('piso y peso bajo', () => {
  assert.equal(M.meta(P(52), 1700, -15).aviso, 'peso');
  assert.deepEqual(M.meta(P(60, { talla: 150 }), 1300, -15), { kcal: 1200, pct: -15, aviso: 'piso' });
  assert.equal(M.meta(P(52), 1700, -15).pct, 0);
});
test('buscador: tildes, nombres costeños e inglés', () => {
  const f = q => M.buscar(lista, q).items[0]?.nombre;
  assert.match(f('patilla'), /Patilla/); assert.match(f('guineo'), /guineo/i); assert.match(f('NAME'), /Ñame/); assert.match(f('auyama'), /Ahuyama/);
  assert.match(f('mojarras'), /Mojarra/); assert.match(f('platano verde'), /Plátano verde/); assert.ok(M.buscar(lista, 'papaya raw').total > 0);
  assert.equal(M.buscar(lista, 'zzzz').total, 0); assert.ok(M.buscar(lista, '(+*').total >= 0);
});

test('buscador: lo más parecido sale primero', () => {
  const T = { 'ajonjolí': 'Ajonjolí', ajonjoli: 'Ajonjolí', ajonj: 'Ajonjolí', huevo: /^Huevo/, huevos: /^Huevo/, papa: /^Papa /, papas: /^Papa/, pollo: /pollo/i, arroz: /^Arroz blanco/, leche: /^Leche/, 'leche entera': 'Leche entera', pan: /^Pan /, miel: /^Miel/, 'azúcar': /^Azúcar/, mantequilla: 'Mantequilla', carne: /^Carne de res/, res: /res/i, queso: /^Queso/, 'atún': /^Atún/, tomate: 'Tomate crudo', 'limón': 'Limón', coco: /^Coco/, linaza: 'Linaza', platano: /^Plátano/, 'frijoles': /^Fríjol/, nueces: 'Nueces', name: 'Ñame cocido', cebolla: 'Cebolla cruda', galletas: /^Galletas/, salmon: 'Salmón', mango: 'Mango maduro', patilla: 'Patilla', suero: /suero costeño/ };
  const mal = []; for (const q in T) { const n = M.buscar(lista, q).items[0]?.nombre; if (!(T[q] instanceof RegExp ? T[q].test(n) : T[q] === n)) mal.push(`${q} → ${n}`); }
  assert.deepEqual(mal, []);
  const r = M.buscar(lista, 'ajonjolí').items; assert.ok(r.length > 15 && r.findIndex(a => /^Bagel/.test(a.nombre)) > 8, 'los bagels siguen, pero abajo');
  const f = M.buscar(lista, 'res').items.slice(0, 20); assert.ok(!f.some(a => /^Fresa/.test(a.nombre)));
});
test('medidas caseras: gramos creíbles', () => { let n = 0; for (const a of lista) for (const [t, g] of a.meds) { n++; assert.ok(t && g >= .5 && g <= 600, a.nombre + t + g); } assert.ok(n > 2500, n);
  assert.deepEqual(db.get(172187).meds[0], ['huevo', 50]); });

const metas = (peso, pct) => { const p = P(peso), m = M.meta(p, M.mantenimientoInicial(p), pct); return [m.kcal, M.COMIDAS.map(c => M.metaComida(c.id, m.kcal, M.proteinaDia(p)))]; };
test('menús del día: cuadran, no se repiten e incluyen lo que hay', () => {
  for (const [w, pct] of [[60, -10], [68, -10], [68, 0], [75, -10]]) { const [kcal, me] = metas(w, pct), prep = preparados(me, db);
    for (const k of Object.keys(NOMBRE)) assert.ok(prep.some(L => L.some(x => x.tags.has(k))), 'sin platos con ' + k);
    for (const hay of [[], ['huevo', 'pollo', 'atun'], ...Object.keys(NOMBRE).map(k => [k])]) { const X = menus(prep, { hay, n: 3, seed: 9 });
      assert.equal(new Set(X.map(x => x.ids.join())).size, 3);
      for (const x of X) { assert.equal(new Set(x.ids).size, 5); assert.ok(Math.abs(x.kcal / kcal - 1) < .04, `${hay} ${x.kcal}/${kcal}`); assert.ok(x.ag <= 170 && x.ri <= 230, `${hay} ag ${x.ag} ri ${x.ri}`); }
      if (hay.length) assert.deepEqual(X[0].falta, [], w + ' ' + hay); } }
});
test('menús del día: lo ya comido no se toca y la misma semilla da lo mismo', () => { const prep = preparados(metas(68, -10)[1], db);
  const a = menus(prep, { seed: 3, fijas: { 0: 'd4', 1: null } }), b = menus(prep, { seed: 3, fijas: { 0: 'd4', 1: null } });
  assert.deepEqual(a, b); for (const x of a) { assert.equal(x.ids[0], 'd4'); assert.equal(x.ids[1], null); }
  assert.notDeepEqual(menus(prep, { seed: 4 }).map(x => x.ids), menus(prep, { seed: 5 }).map(x => x.ids)); });
test('resumen del día', () => { const ing = id => plato(id).ing.map(x => x[0]); assert.equal(resumen(['d1', 'm1', 'a4', 'm1', 'c2'].map(ing)), 'Huevo, pollo y atún'); });
test('bajar la carne reparte las calorías entre los demás', () => { const mc = metas(68, -10)[1][2], r = M.ajustar(itemsDe(plato('a7')), mc, db), i = r.items.findIndex(x => x.id === 173114);
  const q = M.ajustar(r.items.map((x, j) => j === i ? { id: x.id, base: 40, fijo: true } : x), mc, db); assert.equal(q.items[i].g, 40); assert.ok(r.items[i].g >= 50);
  assert.ok(Math.abs(q.desvio) < .05, q.desvio); assert.ok(q.items.some((x, j) => j !== i && x.g > r.items[j].g)); });
