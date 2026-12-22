// Menús de día completo: combina platos que ya cuadran con la meta. Sin pantalla; se prueba con node.
import * as M from './motor.js';
import { opciones, plato, itemsDe } from './menu.js';

/** Lo que se puede marcar en «¿Qué tienes hoy?». */
export const HAY = [
  ['Proteínas', { huevo: ['Huevo', [172187, 173424, 172183]], pollo: ['Pollo', [171477, 171478]], pavo: ['Pavo', [174516]], atun: ['Atún', [173709]], pescado: ['Pescado', [175177, 173699, 175124, 173674, 173714]], mariscos: ['Mariscos', [175180, 174205]],
    res: ['Carne de res', [173114]], cerdo: ['Cerdo', [168250]], granos: ['Fríjoles y granos', [172421, 175194, 173735, 170517, 168526, 173757]], lacteo: ['Yogur y ricota', [171248, 173417, 171284, 170903, 170886, 170904]] }],
  ['Acompañantes', { name: ['Ñame', [170072]], platano: ['Plátano verde', [168216]], batata: ['Batata', [168484]], mazorca: ['Mazorca', [169999]], avena: ['Avena', [173905]], aguacate: ['Aguacate', [171707]] }],
  ['Verduras y frutas', { ahuyama: ['Ahuyama', [170526]], calabacin: ['Calabacín', [169292]], berenjena: ['Berenjena', [169229]], brocoli: ['Brócoli o coliflor', [169967, 170397]], repollo: ['Repollo', [169975]], habichuela: ['Habichuela', [169141]],
    guayaba: ['Guayaba', [173044]], papaya: ['Papaya', [169926]], fresas: ['Fresas', [167762]], mango: ['Mango', [169910]], manzana: ['Manzana', [171688]] }],
];
export const NOMBRE = Object.assign({}, ...HAY.map(([, o]) => Object.fromEntries(Object.entries(o).map(([k, [n]]) => [k, n]))));
const DE = new Map(HAY.flatMap(([, o]) => Object.entries(o).flatMap(([k, [, ids]]) => ids.map(id => [id, k]))));
const CARNES = ['huevo', 'pollo', 'pavo', 'atun', 'pescado', 'mariscos', 'res', 'cerdo'];
export const etiquetas = ids => new Set(ids.map(id => DE.get(id)).filter(Boolean));
const PRINCIPAL = [0, 2, 4];

/** «Huevo, pollo y atún»: de qué va el día, por las 3 comidas principales. ids: 5 listas de alimentos. */
export function resumen(ids) {
  const L = [], pon = k => { if (!L.includes(k)) L.push(k); };
  for (const i of PRINCIPAL) { const t = [...etiquetas(ids[i] || [])], c = t.filter(k => CARNES.includes(k)); if (c.length) c.forEach(pon); else { const k = ['avena', 'granos', 'lacteo'].find(k => t.includes(k)); if (k) pon(k); } }
  const N = L.map(k => k === 'granos' ? 'granos' : k === 'lacteo' ? 'yogur o ricota' : NOMBRE[k].toLowerCase()), s = N.length > 1 ? N.slice(0, -1).join(', ') + ' y ' + N.at(-1) : N[0] || 'menú propio';
  return s[0].toUpperCase() + s.slice(1);
}
const azar = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const semilla = s => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261);

/** Platos que cuadran en cada comida con la meta de hoy. Es lo único lento: se calcula una vez. */
export function preparados(metas, db) {
  return M.COMIDAS.map((c, i) => { const f = opciones(c.id).map(pl => { const r = M.ajustar(itemsDe(pl), metas[i], db), g = id => r.items.find(x => x.id === id)?.g || 0;
    return { id: pl.id, ok: r.ok, kcal: r.total.kcal, den: r.total.kcal / r.total.masa * 100, tags: etiquetas(pl.ing.map(x => x[0])), ag: g(171707), ri: g(171248) }; }); const ok = f.filter(x => x.ok); return ok.length >= 4 ? ok : f; });
}
/** n menús distintos. hay: claves marcadas; fijas: {posición: id} comidas que no se tocan; recientes: ids de estos días. */
export function menus(prep, { hay = [], n = 4, seed = 1, recientes = [], fijas = {}, evitar = [] } = {}) {
  const rnd = azar(seed), rec = new Set(recientes), usados = new Map(evitar.map(id => [id, 1])), H = new Set(hay), hc = hay.filter(k => CARNES.includes(k)), out = [];
  const libres = [0, 1, 2, 3, 4].filter(i => !(i in fijas)), vacia = { id: null, kcal: 0, den: 60, tags: new Set(), ag: 0, ri: 0 };
  const deFija = id => { const pl = id && plato(id); return pl ? { ...vacia, id, tags: etiquetas(pl.ing.map(x => x[0])) } : vacia; };
  const ruido = new Map();
  const nota = C => { let s = 0; const ids = new Set(), vistas = {}; if (H.has('huevo') && C[0].tags.has('huevo')) s += 5;
    for (const k of H) s += PRINCIPAL.some(i => C[i].tags.has(k)) ? 14 : C.some(x => x.tags.has(k)) ? 9 : 0;
    C.forEach((x, i) => { if (i in fijas) return; if (ids.has(x.id)) s -= 50; ids.add(x.id);
      s += (ruido.get(x.id) || 0) - x.den / 25 - (rec.has(x.id) ? 5 : 0) - (usados.get(x.id) || 0) * (i % 2 ? 4 : 9); });
    for (const i of PRINCIPAL) for (const k of C[i].tags) if (CARNES.includes(k)) { if (vistas[k]) s -= hc.length === 1 || k === 'huevo' ? 1 : 4; vistas[k] = 1; if (hc.length && !H.has(k)) s -= 10; }
    s -= Math.max(0, C.reduce((a, x) => a + x.ag, 0) - 140) / 3 + Math.max(0, C.reduce((a, x) => a + x.ri, 0) - 200) / 5; return s; };
  for (let v = 0; v < n; v++) { ruido.clear(); for (const L of prep) for (const x of L) ruido.set(x.id, rnd() * 5);
    let mejor = null, mn = -1e9;
    for (let ini = 0; ini < 4; ini++) { const C = prep.map((L, i) => i in fijas ? deFija(fijas[i]) : L[Math.floor(rnd() * L.length)]); let s = nota(C);
      for (let sube = true, k = 0; sube && k < 6; k++) { sube = false; for (const i of libres) for (const x of prep[i]) { const y = C[i]; if (x === y) continue; C[i] = x; const t = nota(C); if (t > s + 1e-9) { s = t; sube = true; } else C[i] = y; } }
      if (s > mn) { mn = s; mejor = [...C]; } }
    for (const i of libres) usados.set(mejor[i].id, (usados.get(mejor[i].id) || 0) + 1);
    out.push({ ids: mejor.map(x => x.id), kcal: mejor.reduce((a, x) => a + x.kcal, 0), ag: mejor.reduce((a, x) => a + x.ag, 0), ri: mejor.reduce((a, x) => a + x.ri, 0), falta: hay.filter(k => !mejor.some(x => x.tags.has(k))) }); }
  return out;
}
