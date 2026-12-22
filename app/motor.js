// Cálculos puros: sin pantalla y sin almacenamiento. Todo se prueba con node.
export const COMIDAS = [
  { id: 'desayuno', nombre: 'Desayuno', hora: '7:00', kcal: .25, prot: .25 },
  { id: 'media', nombre: 'Merienda de la mañana', hora: '10:00', kcal: .11, prot: .11 },
  { id: 'almuerzo', nombre: 'Almuerzo', hora: '12:30', kcal: .28, prot: .28 },
  { id: 'tarde', nombre: 'Merienda de la tarde', hora: '15:30', kcal: .11, prot: .11 },
  { id: 'cena', nombre: 'Cena', hora: '18:30', kcal: .25, prot: .25 },
];
export const esMerienda = id => id === 'media' || id === 'tarde';
export const ACTIVIDAD = { tranquila: 1.4, movida: 1.55, muy: 1.7 };
export const PISO = 1200;
const lim = (x, a, b) => Math.min(b, Math.max(a, x));

// ---------- Alimentos ----------
// grupo: V verdura, H harina, L legumbre, P proteína, D lácteo, F fruta,
//        G grasa, N nuez, S dulce o preparado, B bebida, X condimento
const LIMITES = { V: [40, 350, 10], H: [20, 220, 5], L: [40, 220, 10], P: [30, 150, 5], D: [30, 250, 10],
  F: [50, 250, 10], G: [2, 15, 1], N: [5, 30, 1], S: [10, 150, 5], B: [50, 350, 10], X: [1, 10, 1] };
export function limites(a) {
  let [min, max, paso] = LIMITES[a.grupo] || LIMITES.S;
  if (a.grupo === 'D' && a.kcal > 120) [min, max, paso] = [15, 50, 5];
  if (a.grupo === 'B' && a.kcal > 150) [min, max, paso] = [5, 30, 1];
  if (a.grupo === 'G' && a.kcal < 400) [min, max, paso] = [10, 60, 5];
  if (a.max) max = a.max;
  if (a.min) min = a.min;
  return { min, max, paso };
}
export const carbDisp = a => Math.max(0, a.c - (a.f || 0));
export const nivelKcal = a => a.kcal < 100 ? 'poco' : a.kcal <= 250 ? 'medio' : 'mucho';
// Azúcar desconocida nunca se trata como cero.
export function nivelAzucar(a) {
  const [x, y] = a.grupo === 'B' ? [2.5, 11.25] : [5, 22.5];
  if (a.a == null) return carbDisp(a) <= x ? { nivel: 'poco', texto: `máx. ${carbDisp(a).toFixed(1)} g` } : { nivel: 'nd', texto: 'sin dato' };
  return { nivel: a.a <= x ? 'poco' : a.a <= y ? 'medio' : 'mucho', texto: `${a.a.toFixed(1)} g` };
}

// ---------- Meta de calorías ----------
export const imc = p => p.peso / (p.talla / 100) ** 2;
export const mantenimientoInicial = p =>
  (10 * p.peso + 6.25 * p.talla - 5 * p.edad + (p.sexo === 'h' ? 5 : -161)) * ACTIVIDAD[p.actividad];

const dia = f => Math.round(Date.parse(f + 'T00:00:00Z') / 864e5);
export function diaCompleto(r) { return !!r && COMIDAS.every(c => r.comidas?.[c.id]); }
export function kcalDia(r) {
  return Object.values(r.comidas || {}).reduce((s, c) => s + (c.kcal || 0), 0) + (r.extras || []).reduce((s, e) => s + e.kcal, 0);
}
/** Corrige la fórmula con lo comido y la tendencia del peso (últimos 28 días). */
export function mantenimiento(perfil, registros, hoy) {
  const base = mantenimientoInicial(perfil), h = dia(hoy);
  const R = Object.entries(registros).map(([f, r]) => ({ d: dia(f), r })).filter(x => x.d <= h && x.d > h - 28).sort((a, b) => a.d - b.d);
  const P = R.filter(x => x.r.peso > 0), C = R.filter(x => diaCompleto(x.r));
  const tramo = P.length > 1 ? P.at(-1).d - P[0].d : 0;
  const falta = { pesajes: Math.max(0, 4 - P.length), dias: Math.max(0, 5 - C.length) };
  if (falta.pesajes || falta.dias || tramo < 6) return { kcal: Math.round(base), fuente: 'formula', falta, tramo };
  const mx = P.reduce((s, x) => s + x.d, 0) / P.length, my = P.reduce((s, x) => s + x.r.peso, 0) / P.length;
  const m = P.reduce((s, x) => s + (x.d - mx) * (x.r.peso - my), 0) / P.reduce((s, x) => s + (x.d - mx) ** 2, 0);
  const medido = C.reduce((s, x) => s + kcalDia(x.r), 0) / C.length - 7700 * m;
  const tope = tramo < 14 ? 150 : 400; // la primera semana casi todo el cambio es agua
  return { kcal: Math.round(base + lim(medido - base, -tope, tope)), fuente: tramo < 14 ? 'semana' : 'tendencia', falta, tramo };
}
export function meta(perfil, mant, ajuste) {
  let pct = lim(ajuste, -15, 10), aviso = null;
  if (pct < 0 && imc(perfil) < 20) { pct = 0; aviso = 'peso'; }
  let kcal = mant * (1 + pct / 100);
  if (kcal < PISO) { kcal = PISO; aviso = 'piso'; }
  return { kcal: Math.round(kcal), pct, aviso };
}
/** Peso de referencia: con sobrepeso no se pide proteína para todo el peso. */
export function proteinaDia(p) {
  const sano = 25 * (p.talla / 100) ** 2;
  return 1.1 * (p.peso > sano ? sano + .25 * (p.peso - sano) : p.peso);
}
export function metaComida(id, kcalDiaria, protDiaria) {
  const c = COMIDAS.find(x => x.id === id), mer = esMerienda(id);
  // Meriendas pequeñas siempre (máx. 220 kcal); lo que sobra pasa a las 3 comidas principales.
  const km = Math.min(220, kcalDiaria * .11), kcal = mer ? km : (kcalDiaria - 2 * km) * c.kcal / .78, prot = protDiaria * c.prot;
  return { kcal, carb: mer ? 20 : lim(kcal * .40 / 4, 35, 70), pmin: prot * (mer ? .5 : .85), pmax: mer ? 14 : Math.min(38, prot * 1.3) };
}

// ---------- Ajuste de gramos ----------
export function sumar(items, db) {
  const t = { kcal: 0, p: 0, g: 0, c: 0, f: 0, cd: 0, a: 0, masa: 0, sinAzucar: 0 };
  for (const it of items) {
    const a = db.get(it.id), k = it.g / 100;
    t.kcal += a.kcal * k; t.p += a.p * k; t.g += a.g * k; t.c += a.c * k; t.f += (a.f || 0) * k;
    t.cd += carbDisp(a) * k; t.masa += it.g;
    if (a.a == null) { if (carbDisp(a) > .5) t.sinAzucar++; } else t.a += a.a * k;
  }
  return t;
}
const RIGIDEZ = { V: 2, H: 3, L: 3, P: 2, D: 2, F: 3, G: 4, N: 5, S: 4, B: 4, X: 99 };
/** items: [{id, base, fijo?}] -> mismos items con g ajustado a la meta. */
export function ajustar(items, m, db) {
  const X = items.map(it => {
    const a = db.get(it.id), l = limites(a), libre = !it.fijo && a.grupo !== 'X';
    const g = libre ? lim(Math.round(it.base / l.paso) * l.paso, l.min, l.max) : it.base;
    return { it, a, l, libre, g, cd: carbDisp(a), w: RIGIDEZ[a.grupo] ?? 4 };
  });
  const costo = () => {
    let k = 0, p = 0, c = 0, e = 0;
    for (const x of X) {
      k += x.a.kcal * x.g / 100; p += x.a.p * x.g / 100; c += x.cd * x.g / 100;
      if (x.libre) e += x.w * Math.log(x.g / x.it.base) ** 2;
    }
    e += ((k - m.kcal) / m.kcal / .015) ** 2;
    if (p < m.pmin) e += ((m.pmin - p) / 2) ** 2;
    if (p > m.pmax) e += (p - m.pmax) ** 2;
    if (c > m.carb) e += 4 * (c - m.carb) ** 2 + 2;
    return e;
  };
  const L = X.filter(x => x.libre), S = [1, -1, 4, -4];
  const mover = (x, s) => { const v = lim(x.g + s * x.l.paso, x.l.min, x.l.max), d = v !== x.g; x.g = v; return d; };
  for (let it = 0, e = costo(); it < 300; it++) {
    let mejor = e - 1e-9, plan = null;
    for (const x of L) for (const s of S) {
      const gx = x.g; if (!mover(x, s)) continue;
      let c = costo(); if (c < mejor) { mejor = c; plan = [[x, x.g]]; }
      for (const y of L) if (y !== x) for (const t of S) {
        const gy = y.g; if (!mover(y, t)) continue;
        c = costo(); if (c < mejor) { mejor = c; plan = [[x, x.g], [y, y.g]]; }
        y.g = gy;
      }
      x.g = gx;
    }
    if (!plan) break;
    for (const [x, g] of plan) x.g = g;
    e = mejor;
  }
  const sal = X.map(x => ({ ...x.it, g: x.g }));
  const t = sumar(sal, db), desvio = t.kcal / m.kcal - 1;
  const motivo = desvio > .05 ? 'kcal+' : desvio < -.05 ? 'kcal-' : t.cd > m.carb + 1.5 ? 'carb' : t.p < m.pmin - 3 ? 'prot' : null;
  return { items: sal, total: t, desvio, ok: !motivo, motivo };
}
/** Cambia un ingrediente por otro con las mismas calorías y reajusta el plato. */
export function cambiar(items, i, nuevoId, m, db) {
  const v = db.get(items[i].id), n = db.get(nuevoId), l = limites(n);
  const g = items[i].g ?? items[i].base;
  const base = lim(n.kcal > 0 ? g * v.kcal / n.kcal : g, l.min, l.max);
  return ajustar(items.map((it, j) => j === i ? { id: nuevoId, base } : it), m, db);
}

// ---------- Buscador ----------
export const plano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function buscar(lista, texto, { grupo = null, orden = 'kcal', max = 60 } = {}) {
  const q = plano(texto).split(/[^a-z0-9%]+/).filter(Boolean).map(w => w.length > 4 ? w.replace(/(es|s)$/, '') : w);
  const R = [];
  for (const a of lista) {
    if (grupo && a.grupo !== grupo) continue;
    const t = a.busca, n = a.plano;
    if (!q.every(w => t.includes(w))) continue;
    let r = a.local ? 0 : 3;
    if (q.length) { r += n.startsWith(q[0]) ? 0 : new RegExp('\\b' + q[0]).test(n) ? 1 : 2; }
    if (nivelAzucar(a).nivel === 'nd') r += 6;
    R.push([r, a]);
  }
  const v = orden === 'azucar' ? a => a.a ?? 999 : a => a.kcal;
  R.sort((x, y) => x[0] - y[0] || v(x[1]) - v(y[1]) || x[1].nombre.length - y[1].nombre.length);
  return { total: R.length, items: R.slice(0, max).map(x => x[1]) };
}
export function preparar(json) {
  const lista = json.filas.map(f => {
    const a = Object.fromEntries(json.campos.map((c, i) => [c, f[i]]));
    a.plano = plano(a.nombre); a.busca = a.plano + ' ' + plano((a.alias || '') + ' ' + (a.en || ''));
    return a;
  });
  return { lista, db: new Map(lista.map(a => [a.id, a])) };
}
