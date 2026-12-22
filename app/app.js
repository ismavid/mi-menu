import * as M from './motor.js';
import { grupos, SEMANA, plato, itemsDe } from './menu.js';
import { HAY, NOMBRE, resumen, preparados, menus, semilla } from './dia.js';

const $ = s => document.querySelector(s), CLAVE = 'mi-menu-v1';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const n0 = x => Math.round(x).toLocaleString('es-CO');
const fechaISO = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const aFecha = f => { const [a, m, d] = f.split('-').map(Number); return new Date(a, m - 1, d); };
const mover = (f, n) => { const d = aFecha(f); d.setDate(d.getDate() + n); return fechaISO(d); };
const hoy = () => fechaISO(new Date());
const num = s => parseFloat(String(s).replace(',', '.'));
const GRUPOS = { V: 'Verduras', P: 'Proteínas', L: 'Granos y legumbres', H: 'Harinas y tubérculos', D: 'Lácteos', F: 'Frutas', G: 'Grasas', N: 'Nueces y semillas', B: 'Bebidas', S: 'Dulces y preparados', X: 'Condimentos' };

let E = leer(), lista, db, vista = 'hoy', dia = hoy(), guardaOk = true;
function valido(x) { return x && typeof x === 'object' && x.dias && typeof x.dias === 'object' && (!x.perfil || ['peso', 'talla', 'edad'].every(k => x.perfil[k] > 0) && M.ACTIVIDAD[x.perfil.actividad]); }
function leer() { try { const x = JSON.parse(localStorage.getItem(CLAVE)); if (valido(x)) return x; } catch { } return { v: 1, perfil: null, ajuste: null, inicio: null, dias: {} }; }
function guardar() { try { localStorage.setItem(CLAVE, JSON.stringify(E)); guardaOk = true; } catch { if (guardaOk) avisar('No se pudo guardar en este celular. Haz una copia en Ajustes.'); guardaOk = false; } }
const reg = f => E.dias[f] ??= {};

// ---------- Estado del plan ----------
function plan() {
  const pesos = Object.entries(E.dias).filter(([, r]) => r.peso > 0).sort(), p = { ...E.perfil, peso: pesos.at(-1)?.[1].peso || E.perfil.peso };
  const mant = M.mantenimiento(E.perfil, E.dias, hoy()), dias = Math.round((aFecha(hoy()) - aFecha(E.inicio)) / 864e5) + 1;
  const evaluando = !E.saltada && (dias <= 7 || mant.fuente === 'formula');
  const pct = E.perfil.riesgo || evaluando ? 0 : E.ajuste ?? -10;
  const m = M.meta(p, mant.kcal, E.perfil.riesgo ? Math.max(0, pct) : pct);
  return { p, mant, dias, evaluando, m, prot: M.proteinaDia(p) };
}
const metaDe = (c, P) => M.metaComida(c, P.m.kcal, P.prot);
const DEFECTO = f => SEMANA[(aFecha(f).getDay() + 6) % 7];
/** Nombre e ingredientes de una comida, sin calcular gramos (para la semana y los resúmenes). */
function queEs(f, i) {
  const c = M.COMIDAS[i].id, r = E.dias[f] || {}, hecho = r.comidas?.[c], mod = r.platos?.[c], pl = plato(mod ? mod.plato : DEFECTO(f)[i]) || (mod ? null : plato('d1'));
  return { pl, mod, hecho, nombre: hecho?.saltada ? 'No comida' : hecho?.nombre ?? mod?.nombre ?? pl?.nombre ?? 'Mi comida', items: (hecho?.items ?? mod?.items ?? (pl ? itemsDe(pl) : [])).filter(x => db.has(x.id)) };
}
const deQueVa = f => resumen(M.COMIDAS.map((_, i) => queEs(f, i).items.map(x => x.id)));
function comidaDe(f, c, P) {
  const x = queEs(f, M.COMIDAS.findIndex(k => k.id === c)), { items, hecho } = x;
  if (hecho) return { ...x, total: M.sumar(hecho.items ? items : [], db), ok: true };
  return { ...x, ...(items.length ? M.ajustar(items, metaDe(c, P), db) : { items: [], total: M.sumar([], db), ok: false, motivo: 'vacia' }) };
}
function fijarPlato(f, c, x) { (reg(f).platos ??= {})[c] = x; if (reg(f).comidas?.[c]) delete reg(f).comidas[c]; guardar(); }

// ---------- Marcas de color ----------
const PAL = { poco: 'Pocas calorías', medio: 'Calorías medias', mucho: 'Muchas calorías' }, AZ = { poco: 'Azúcar baja', medio: 'Azúcar media', mucho: 'Azúcar alta', nd: 'Azúcar: sin dato' };
const gota = k => `<svg viewBox="0 0 34 14" aria-hidden="true">${[0, 1, 2].map(i => `<path transform="translate(${i * 12})" d="M5 1C7 4 9 6 9 9a4 4 0 0 1-8 0C1 6 3 4 5 1Z" fill="${i < k ? '#2F5580' : 'none'}" stroke="#2F5580"/>`).join('')}</svg>`;
const kM = (niv, txt) => `<span class="k ${niv}">${txt ?? PAL[niv]}</span>`;
const zM = (niv, txt) => `<span class="z ${niv}">${gota({ poco: 1, medio: 2, mucho: 3, nd: 0 }[niv])}${txt ?? AZ[niv]}</span>`;
function marcas(a) { const z = M.nivelAzucar(a);
  return `<span class="marcas">${kM(M.nivelKcal(a), PAL[M.nivelKcal(a)] + ` (${n0(a.kcal)})`)}${zM(z.nivel, z.nivel === 'nd' ? null : `${AZ[z.nivel]} (${esc(z.texto)})`)}${a.rapido ? '<span class="ray">⚡ Sube rápido</span>' : ''}</span>`; }
const LEYENDA = ab => `<details ${ab ? 'open' : ''}><summary>¿Qué significan los colores?</summary><div class="marcas" style="display:grid">
 ${kM('poco', 'Pocas calorías: menos de 100 kcal en 100 g. Come con gusto.')}${kM('medio', 'Medias: de 100 a 250 kcal.')}${kM('mucho', 'Muchas: más de 250 kcal. Porción pequeña.')}
 ${zM('poco', 'Azúcar baja: hasta 5 g en 100 g')}${zM('medio', 'Media: hasta 22.5 g')}${zM('mucho', 'Alta: más de 22.5 g')}
 <span>En bebidas los límites de azúcar son la mitad.</span><span>⚡ Puede subir y bajar rápido el azúcar, aunque tenga poca azúcar (yuca, papa, arroz). Es una estimación.</span></div></details>`;
const plural = m => { let ya = false; return m.split(' ').map(w => { if (ya || /^(de|en|con|\()/.test(w)) { ya = true; return w; } return /[aeiouéáó]$/.test(w) ? w + 's' : /s$/.test(w) ? w : w + 'es'; }).join(' ').replace(/ó(n)es/g, 'o$1es'); };
const FR = { 0: '', .25: '¼', .5: '½', .75: '¾' }, CONTABLE = a => a.med && !/^(taza|porción|filete|trozo|cucharad|pedazo|torta|barra|unidad pe)/.test(a.med);
/** «2 huevos», «¾ taza»: la medida casera más cercana. */
function medida(a, g) { if (!a.med || !a.medG) return ''; const q = g / a.medG; if (q < .15 || q > 40) return ''; const p = q < 1 || (/^taza/.test(a.med) || a.medG > 100) && q < 3 ? .25 : .5, e = Math.max(.25, Math.round(q / p) * p), en = Math.floor(e);
  return `${en || ''}${FR[e - en]} ${e > 1 ? plural(a.med) : a.med}`; }
/** Cuánto sube o baja cada toque: medio huevo, una cucharada o 10 gramos. */
const pasoDe = (a, g) => CONTABLE(a) && a.medG <= 250 ? a.medG * (a.medG > 100 ? .25 : .5) : /^cucharad/.test(a.med) && a.medG <= 16 ? a.medG : g < 40 ? 5 : 10;
const mueve = (a, g, s) => { const p = pasoDe(a, g + (s > 0 ? 0 : -1)), n = s > 0 ? Math.floor(g / p + .02) * p + p : Math.ceil(g / p - .02) * p - p; return Math.min(1500, Math.max(Math.round(n), Math.round(Math.min(p, g)))); };
const corto = a => a.nombre.split(/[,(]/)[0].trim();
const lineaIng = x => x.items.filter(it => db.get(it.id).grupo !== 'X').map(it => { const a = db.get(it.id), m = medida(a, it.g); return `${corto(a)} ${n0(it.g)} g${m && CONTABLE(a) ? ` (${m})` : ''}`; }).join(', ');
const unidades = (a, sel) => `<select id="uni" aria-label="Medida"><option value="1">gramos</option>${a.meds.map(([t, g], i) => `<option value="${g}" ${sel && !i ? 'selected' : ''}>${esc(plural(t))}</option>`).join('')}</select>`;

// ---------- Pantallas ----------
function pintar(arriba) {
  $('#nav').hidden = $('#bajon').hidden = !E.perfil;
  $('#nav').innerHTML = [['hoy', 'Hoy'], ['semana', 'Semana'], ['alimentos', 'Alimentos'], ['progreso', 'Progreso']].map(([i, t]) => `<button data-v="${i}" ${vista === i || i === 'progreso' && vista === 'ajustes' ? 'aria-current="page"' : ''}>${t}</button>`).join('');
  $('#vista').innerHTML = !E.perfil ? vPerfil(true) : { hoy: vHoy, semana: vSemana, progreso: vProgreso, alimentos: vAlimentos, ajustes: vAjustes }[vista]();
  if (vista === 'alimentos' && E.perfil) resultados(); if ($('#vista #eleg')) pintaElegir();
  if (arriba) scrollTo(0, 0);
}
function vPerfil(nuevo) { const p = E.perfil || {}; const c = (id, t, a, b, v, paso = 1) => `<label>${t}<input id="${id}" name="${id}" inputmode="decimal" required data-min="${a}" data-max="${b}" value="${esc(v ?? '')}" autocomplete="off"></label>`;
  return `<form class="form" id="perfil">${nuevo ? '<h1>Tu menú, a tu medida</h1><p>Con estos datos calculo cuánto necesitas comer. Se guardan solo en este celular.</p>' : '<h2>Tus datos</h2>'}
  <div class="par">${c('edad', 'Edad (años)', 18, 100, p.edad)}${c('talla', 'Estatura (cm)', 120, 210, p.talla)}</div>
  <div class="par">${c('peso', 'Peso (kg)', 35, 220, p.peso)}<label>Sexo<select id="sexo"><option value="m" ${p.sexo !== 'h' ? 'selected' : ''}>Mujer</option><option value="h" ${p.sexo === 'h' ? 'selected' : ''}>Hombre</option></select></label></div>
  <label>¿Qué tanto te mueves?<select id="actividad">${[['tranquila', 'Poco: casi siempre sentada'], ['movida', 'Bastante: ejercicio suave a diario'], ['muy', 'Mucho: ejercicio fuerte o trabajo físico']].map(([k, t]) => `<option value="${k}" ${(p.actividad || 'movida') === k ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
  <label class="ck"><input type="checkbox" id="riesgo" ${p.riesgo ? 'checked' : ''}><span>Uso insulina o pastillas para la diabetes, tuve cirugía bariátrica, tengo enfermedad del riñón, o me he desmayado por un bajón de azúcar.</span></label>
  <p id="err" role="alert" style="color:var(--negative);font-weight:600"></p><button class="pri">${nuevo ? 'Empezar mi semana de evaluación' : 'Guardar cambios'}</button>
  ${nuevo ? '<small>Esta app es una guía de alimentación. No reemplaza al médico. Muéstrale el plan antes de intentar bajar de peso.</small>' : ''}</form>`; }

const textoMeta = (pct, m, mant) => pct === 0 ? 'Mantener mi peso' : pct < 0 ? `Bajar de peso: ${n0(mant - m.kcal)} kcal menos al día` : `Subir de peso: ${n0(m.kcal - mant)} kcal más al día`;
const fechaL = (f, o) => { const t = aFecha(f).toLocaleDateString('es-CO', o); return t[0].toUpperCase() + t.slice(1); };
const porElegir = f => { const r = E.dias[f] || {}; return f === hoy() && !r.menu && !Object.keys(r.platos || {}).length && !Object.keys(r.comidas || {}).length; };
const vPeso = r => `<form class="linea" id="pesar"><label>Peso ${dia === hoy() ? 'de hoy' : 'de este día'} (kg)<input id="pesodia" inputmode="decimal" autocomplete="off" value="${esc(r.peso ?? '')}" placeholder="En ayunas"></label><button class="${r.peso ? '' : 'pri'}">${r.peso ? 'Corregir' : 'Anotar'}</button></form>`;
function vHoy() {
  const P = plan(), r = E.dias[dia] || {}, comido = M.kcalDia(r), elige = porElegir(dia);
  const nom = dia === hoy() ? 'Hoy' : dia === mover(hoy(), 1) ? 'Mañana' : dia === mover(hoy(), -1) ? 'Ayer' : '';
  return `<section class="meta"><div class="fecha"><button data-dia="-1" aria-label="Día anterior">‹</button><b>${nom ? nom + ', ' : ''}${aFecha(dia).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })}</b><button data-dia="1" aria-label="Día siguiente">›</button></div>
  ${elige && !comido ? `<p class="s" style="text-align:center">${n0(P.m.kcal)} kcal para el día</p></section>` : `<div class="gran"><b>${n0(P.m.kcal)}</b><span>kcal para el día</span></div>
  <div class="prog" role="img" aria-label="Has comido ${n0(comido)} de ${n0(P.m.kcal)} kcal"><i style="width:${Math.min(100, comido / P.m.kcal * 100)}%"></i></div>
  <p class="s">${comido > P.m.kcal * 1.02 ? `Has comido ${n0(comido)} kcal, ${n0(comido - P.m.kcal)} sobre la meta. No saltes la próxima comida.` : `Has comido ${n0(comido)} kcal. Quedan ${n0(Math.max(0, P.m.kcal - comido))}.`}</p></section>`}
  ${dia <= hoy() && !r.peso && P.evaluando ? `<section class="sec">${vPeso(r)}<p class="s">${P.dias <= 7 ? `Evaluación, día ${P.dias} de 7.` : 'Evaluación.'} Pésate en ayunas.</p></section>` : ''}
  ${elige ? `<section class="sec" style="border:0"><h1>¿Qué quieres comer hoy?</h1><div id="eleg"></div></section>` : `<div class="deldia"><div><p class="s">Menú del día</p><h1>${esc(deQueVa(dia))}</h1></div>${M.COMIDAS.every(c => r.comidas?.[c.id]) ? '' : '<button data-a="todo">Cambiar todo el día</button>'}</div>
  <div class="comidas">${M.COMIDAS.map(c => vComida(c, comidaDe(dia, c.id, P))).join('')}</div>`}
  <section class="sec"><h3>¿Comiste algo más?</h3>${(r.extras || []).length ? `<ul class="lista">${r.extras.map((e, i) => `<li><button class="fila" data-qe="${i}"><b>${esc(e.nombre)}</b><span class="g">${n0(e.kcal)} kcal</span><small>${e.g} g. Toca para quitar</small></button></li>`).join('')}</ul>` : ''}<div class="bot"><button data-a="extra">Anotar algo más</button></div></section>
  ${dia <= hoy() && (r.peso || !P.evaluando) ? `<section class="sec">${vPeso(r)}</section>` : ''}
  <div style="padding-top:12px">${LEYENDA()}</div>`;
}
/** Tarjeta corta. Todo lo demás está al tocarla. */
function vComida(c, x) {
  const t = x.total, h = x.hecho, d = t.masa ? t.kcal / t.masa * 100 : 0;
  return `<section class="comida${h ? ' lista-ya' : ''}" id="c-${c.id}"><div class="cab"><span>${c.nombre}</span><span class="n">${c.hora}</span></div>
  <button class="abre" data-abre="${c.id}" ${h ? 'disabled' : ''}><h2>${esc(x.nombre)}</h2>${h ? '' : `<span class="s">${esc(lineaIng(x) || 'Toca para agregar ingredientes')}</span>`}</button>
  ${h ? `<div class="bot" style="align-items:center"><span class="hecha">${h.saltada ? 'No comiste esta comida' : `✓ Anotada, ${n0(h.kcal)} kcal`}</span><button data-des="${c.id}">Deshacer</button></div>`
    : `<div class="tot"><b>${n0(t.kcal)} kcal</b>${t.masa ? kM(M.nivelKcal({ kcal: d })) + zM(M.nivelAzucar({ a: t.a / t.masa * 100 }).nivel) : ''}</div>${x.motivo ? `<p class="s">${porque(x)}</p>` : ''}
    <div class="bot">${dia <= hoy() ? `<button class="pri" data-comi="${c.id}" ${x.items.length ? '' : 'disabled'}>Ya comí esto</button>` : ''}<button data-abre="${c.id}">Editar</button><button data-otra="${c.id}">Otra comida</button></div>`}</section>`;
}
const porque = x => x.motivo === 'vacia' ? 'Agrega ingredientes para armar tu comida.' : x.motivo === 'carb' ? 'Tiene muchos carbohidratos para una sola comida, y eso puede causar un bajón después. Baja la harina o la fruta.' : x.motivo === 'prot' ? 'Le falta proteína. Sube o agrega huevo, pollo, pescado o granos.'
  : x.desvio < 0 ? `Faltan ${n0(-x.desvio * x.total.kcal / (1 + x.desvio))} kcal para tu meta. Sube un ingrediente o agrega otro.` : `Sobran ${n0(x.desvio * x.total.kcal / (1 + x.desvio))} kcal. Baja o quita un ingrediente.`;

// ---------- Menú de todo el día ----------
let el = { dia: '', hay: [], vuelta: 0, mas: false }, prep = { k: '' };
function pintaElegir() {
  const D = $('#eleg'); if (!D) return; if (el.dia !== dia) el = { dia, hay: [], vuelta: 0, mas: false };
  const P = plan(), k = P.m.kcal + '/' + P.prot; if (prep.k !== k) prep = { k, L: preparados(M.COMIDAS.map(c => metaDe(c.id, P)), db) };
  const r = E.dias[dia] || {}, fijas = {}; M.COMIDAS.forEach((c, i) => { if (r.comidas?.[c.id]) fijas[i] = queEs(dia, i).pl?.id ?? null; });
  const act = M.COMIDAS.map((_, i) => queEs(dia, i).pl?.id), sug = !el.hay.length && !el.vuelta && !Object.keys(fijas).length && porElegir(dia);
  const recientes = [1, 2].flatMap(n => M.COMIDAS.map((_, i) => queEs(mover(dia, -n), i).pl?.id)).filter(Boolean);
  let L = menus(prep.L, { hay: el.hay, n: sug ? 2 : 3, seed: semilla(dia + el.vuelta), fijas, recientes, evitar: [...(sug ? DEFECTO(dia) : act)].filter(Boolean) });
  if (sug) L.unshift({ ids: DEFECTO(dia), kcal: P.m.kcal, falta: [], sug });
  el.L = L;
  const ch = o => `<div class="tags">${Object.keys(o).map(k => `<button data-hay="${k}" aria-pressed="${el.hay.includes(k)}">${o[k][0]}</button>`).join('')}</div>`;
  D.innerHTML = `<p>Marca lo que tienes o se te antoja.</p>${ch(HAY[0][1])}<details class="masing" ${el.mas ? 'open' : ''}><summary>Más ingredientes</summary>${HAY.slice(1).map(([t, o]) => `<p class="s">${t}</p>${ch(o)}`).join('')}</details>
  <div class="menus">${L.map((m, i) => `<article class="menu"><h3>${esc(resumen(m.ids.map((id, j) => j in fijas ? queEs(dia, j).items.map(x => x.id) : plato(id).ing.map(x => x[0]))))}</h3><dl>${M.COMIDAS.map((c, j) => `<dt>${c.nombre.split(' ')[0]}</dt><dd>${esc(j in fijas ? queEs(dia, j).nombre + ' (ya anotada)' : plato(m.ids[j]).nombre)}</dd>`).join('')}</dl>
  ${m.falta.length ? `<p class="s">No alcanzó a incluir: ${m.falta.map(k => NOMBRE[k].toLowerCase()).join(', ')}.</p>` : ''}<button class="pri" data-menu="${i}">Elegir este menú</button></article>`).join('')}</div>
  <div class="bot"><button data-a="otros">Ver otros menús</button></div><p class="s">Todos cuadran con tus ${n0(P.m.kcal)} kcal. Después puedes cambiar cualquier comida.</p>`;
}
function elegirMenu(i) { const m = el.L[i], r = reg(dia), f = dia, antes = JSON.stringify([r.platos ?? null, r.menu ?? null]); r.platos ??= {}; r.menu = true;
  M.COMIDAS.forEach((c, j) => { if (!r.comidas?.[c.id]) r.platos[c.id] = { plato: m.ids[j], items: itemsDe(plato(m.ids[j])) }; });
  guardar(); cerrar(); pintar(vista === 'hoy'); avisar('Listo. Ese es tu menú.', 'Deshacer', () => { const [p, n] = JSON.parse(antes); if (p) r.platos = p; else delete r.platos; if (n) r.menu = n; else delete r.menu; E.dias[f] = r; guardar(); pintar(); }, 8000); }

// ---------- Semana ----------
let lunes = null;
function vSemana() {
  lunes ??= mover(hoy(), -((aFecha(hoy()).getDay() + 6) % 7)); const F = [0, 1, 2, 3, 4, 5, 6].map(n => mover(lunes, n));
  return `<div class="fecha sem"><button data-sem="-7" aria-label="Semana anterior">‹</button><h1>${lunes === mover(hoy(), -((aFecha(hoy()).getDay() + 6) % 7)) ? 'Esta semana' : `${aFecha(F[0]).getDate()} al ${aFecha(F[6]).toLocaleDateString('es-CO', { day: 'numeric', month: 'long' })}`}</h1><button data-sem="7" aria-label="Semana siguiente">›</button></div>
  <div class="semana">${F.map(f => { const r = E.dias[f] || {}, n = M.COMIDAS.filter(c => r.comidas?.[c.id]).length, vac = f < hoy() && !n;
    return `<details name="sem" class="ds${f === hoy() ? ' es-hoy' : ''}"><summary><span class="dn">${f === hoy() ? 'Hoy' : fechaL(f, { weekday: 'long' })}<small>${aFecha(f).getDate()}</small></span><span class="dr">${vac ? '<span class="s">Sin anotar</span>' : esc(deQueVa(f))}</span><span class="s">${n === 5 ? '✓' : n ? `${n} de 5` : ''}</span></summary>
    <dl>${M.COMIDAS.map((c, i) => `<dt>${c.nombre.split(' ')[0]}</dt><dd>${esc(queEs(f, i).nombre)}</dd>`).join('')}</dl><div class="bot"><button class="pri" data-ir="${f}">Abrir día</button>${f >= hoy() && n < 5 ? `<button data-todo="${f}">Cambiar todo el día</button>` : ''}</div></details>`; }).join('')}</div>`;
}
function vSlider(P) {
  if (E.perfil.riesgo) return `<h2>Primero, tu médico</h2><p>Por lo que marcaste en tus datos, el menú se queda en mantener tu peso. Tu médico debe decidir si puedes bajar calorías.</p>`;
  if (P.evaluando) { const f = P.mant.falta;
    return `<h2>${P.dias <= 7 ? `Evaluación: día ${P.dias} de 7` : 'Falta un poco para terminar tu evaluación'}</h2><p>Esta semana comes para mantener tu peso. Pésate en ayunas y marca cada comida.</p>
    <p class="s">${f.pesajes || f.dias ? `Falta${f.pesajes + f.dias > 1 ? 'n' : ''}: ${[f.pesajes && `${f.pesajes} pesaje${f.pesajes > 1 ? 's' : ''}`, f.dias && `${f.dias} día${f.dias > 1 ? 's' : ''} con las 5 comidas marcadas`].filter(Boolean).join(' y ')}.` : 'Ya tengo los datos que necesito.'} Al terminar podrás elegir si bajar, mantener o subir de peso.</p>
    ${P.dias > 7 ? '<div><button data-a="saltar">Seguir con el cálculo estimado</button></div>' : ''}`; }
  return `<h2 id="obj">${textoMeta(P.m.pct, P.m, P.mant.kcal)}</h2><input class="rango" id="ajuste" type="range" min="-15" max="10" step="1" value="${E.ajuste ?? -10}" aria-label="Bajar, mantener o subir de peso" aria-valuetext="${textoMeta(P.m.pct, P.m, P.mant.kcal)}">
  <div class="puntas"><span>Bajar</span><button class="lk" data-a="mantener" style="min-height:0;padding:0">Mantener</button><span>Subir</span></div>
  <p class="s" id="objs">${P.m.aviso === 'piso' ? ' No bajo de 1.200 kcal: menos que eso necesita control médico.' : ''}${P.m.aviso === 'peso' ? ' Tu peso ya es bajo para tu estatura, así que no reduzco calorías.' : ''}</p>`;
}
const PASOS = `<details><summary>Qué hacer en un bajón</summary><ol class="pasos"><li>Siéntate y toma 10 a 15 g de azúcar rápida: medio vaso de jugo de naranja o gaseosa normal (100 a 150 ml), o 3 cucharaditas de azúcar en agua.</li><li>Espera 10 a 15 minutos. Si tienes glucómetro, mídete: está baja si marca menos de 63 mg/dL.</li><li>Si sigues mal, repite la misma cantidad.</li><li>Cuando mejores, come tu próxima comida o una fruta con queso.</li></ol><p>Llama al <a href="tel:123">123</a> si no mejoras después de repetir, hay confusión, convulsión o desmayo. A una persona inconsciente no se le da nada por la boca.</p></details>`;
function vProgreso() {
  const P = plan(), W = Object.entries(E.dias).filter(([, r]) => r.peso > 0).sort().slice(-60), B = Object.entries(E.dias).filter(([, r]) => r.bajones?.length).sort().reverse().slice(0, 20);
  const fu = { formula: 'Es un estimado con tu edad, estatura, peso y movimiento.', semana: 'Ya lo corregí con tu semana de evaluación.', tendencia: 'Lo corrijo con lo que comes y tu peso de las últimas semanas.' }[P.mant.fuente];
  let g = '<p class="s">Anota tu peso dos días para ver la gráfica.</p>';
  if (W.length > 1) { const v = W.map(w => w[1].peso), a = Math.min(...v) - .5, b = Math.max(...v) + .5, t0 = aFecha(W[0][0]), t1 = aFecha(W.at(-1)[0]), X = f => 8 + (aFecha(f) - t0) / (t1 - t0) * 584, Y = k => 160 - (k - a) / (b - a) * 140;
    g = `<svg class="peso" viewBox="0 0 600 180" preserveAspectRatio="none" role="img" aria-label="Peso de ${v[0]} a ${v.at(-1)} kg"><path d="M0 170H600" stroke="var(--line)" vector-effect="non-scaling-stroke"/><polyline fill="none" stroke="var(--accent)" stroke-width="3" vector-effect="non-scaling-stroke" points="${W.map(w => `${X(w[0]).toFixed(1)},${Y(w[1].peso).toFixed(1)}`).join(' ')}"/></svg><div class="cab"><span>${aFecha(W[0][0]).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}: ${v[0]} kg</span><span>${aFecha(W.at(-1)[0]).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}: ${v.at(-1)} kg</span></div><p class="s">El peso cambia de un día a otro por el agua. Mira la tendencia, no un solo día.</p>`; }
  return `<section class="sec"><h1>Tu progreso</h1><div class="gran"><b id="metak" style="color:var(--accent)">${n0(P.m.kcal)}</b><span>kcal es tu meta del día</span></div>${vSlider(P)}</section><section class="sec"><h2>Tu cálculo</h2><p>Mantienes tu peso con unas ${n0(P.mant.kcal)} kcal al día. ${fu}</p>
  <p class="s">Días con las 5 comidas anotadas: ${Object.values(E.dias).filter(M.diaCompleto).length}. Pesajes: ${W.length}.</p></section><section class="sec"><h2>Peso</h2>${g}</section>
  <section class="sec"><h2>Bajones de azúcar</h2>${B.length ? `<table class="tabla">${B.flatMap(([f, r]) => r.bajones.map((x, i) => `<tr><td>${aFecha(f).toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' })}</td><td>${esc(x)} <button data-qb="${f}:${i}" aria-label="Quitar">Quitar</button></td></tr>`)).join('')}</table><p class="s">Muéstrale esta lista a tu médico.</p>` : '<p>No has anotado ninguno.</p>'}${PASOS}</section><section class="sec" style="border:0"><button data-v="ajustes">Mis datos y ajustes</button></section>`;
}
let filtro = { q: '', grupo: null, orden: 'cerca' };
const chips = (g, orden) => `<div class="chips" role="group" aria-label="Tipo de alimento"><button data-g="" aria-pressed="${!g}">Todos</button>${Object.entries(GRUPOS).map(([k, t]) => `<button data-g="${k}" aria-pressed="${g === k}">${t}</button>`).join('')}</div>${orden ? `<div class="chips" role="group" aria-label="Orden">${[['cerca', 'Más parecido'], ['kcal', 'Menos calorías'], ['azucar', 'Menos azúcar']].map(([k, t]) => `<button data-o="${k}" aria-pressed="${orden === k}">${t}</button>`).join('')}</div>` : ''}`;
const vAlimentos = () => `<section class="sec" style="border:0"><h1>Alimentos</h1><p>${n0(lista.length)} alimentos. Los números son por cada 100 gramos.</p><input id="q" type="search" placeholder="Busca: mojarra, ñame, patilla…" aria-label="Buscar alimento" value="${esc(filtro.q)}" autocomplete="off"><div id="ch">${chips(filtro.grupo, filtro.orden)}</div>${LEYENDA()}<div id="res"></div></section>`;
const filaAl = (a, extra = '') => `<li><button class="fila" data-al="${a.id}"><b>${esc(a.nombre)}</b><span class="g">${extra || n0(a.kcal) + ' kcal'}</span>${marcas(a)}</button></li>`;
function resultados() { const r = M.buscar(lista, filtro.q, filtro); $('#res').innerHTML = r.total ? `<p class="s">${n0(r.total)} resultados${r.total > r.items.length ? `. Se ven los primeros ${r.items.length}` : ''}.</p><ul class="lista">${r.items.map(a => filaAl(a)).join('')}</ul>` : '<p>No encontré ese alimento. Prueba con otro nombre o quita el filtro.</p>'; }
const vAjustes = () => `<div style="padding-top:16px"><button data-v="progreso">‹ Volver</button></div>${vPerfil(false)}<section class="sec"><h2>Copia de seguridad</h2><p>Tus datos viven solo en este celular. Guarda una copia de vez en cuando.</p><div class="bot"><button data-a="exportar">Guardar copia</button><button data-a="importar">Recuperar copia</button></div><input type="file" id="archivo" accept=".json,application/json" hidden></section>
  <section class="sec"><h2>Instalar en el celular</h2><p>iPhone: en Safari toca Compartir y luego «Agregar a inicio». Android: en Chrome abre el menú y toca «Instalar app».</p></section>
  <section class="sec"><h2>De dónde salen los datos</h2><p>Alimentos: USDA FoodData Central, SR Legacy. Los nombres están traducidos y los valores son promedios.</p>
  <p>Hipoglicemia reactiva: <a href="https://media.cuh.nhs.uk/documents/Reactive_Hypoglycaemia_v2_Mar_22.pdf">guía del hospital de Cambridge (NHS)</a>. Proteína: <a href="https://doi.org/10.1016/j.clnu.2014.04.007">recomendaciones ESPEN</a>. Volumen y saciedad: <a href="https://doi.org/10.1093/ajcn/82.1.236S">Ello-Martin y otros</a>.</p>
  <p>El tope de carbohidratos de las comidas principales y los cortes de color son criterios de esta app, no normas médicas.</p><p>Esta app no reemplaza a un médico ni a una nutricionista.</p></section>
  <section class="sec" style="border:0"><button data-a="borrar">Borrar todos mis datos</button></section>`;

// ---------- Hojas ----------
const H = $('#hoja'); let ctx = null;
function abrir(t, cuerpo, cab = '', { volver = false, listo = 'Cerrar' } = {}) { H.innerHTML = `<div class="hc"><div><h2 id="hoja-t">${t}</h2>${volver ? '<button data-a="editor">Volver</button>' : `<button data-a="cerrar">${listo}</button>`}</div>${cab}</div><div class="hb">${cuerpo}</div>`; if (!H.open) H.showModal(); H.scrollTop = 0; }
const cerrar = () => { if (H.open) H.close(); ctx = ed = null; };
H.addEventListener('close', () => { ctx = ed = null; });
/** Editor de una comida: cada cambio se guarda y reparte las calorías entre los demás ingredientes. */
let ed = null;
function hojaComida(c, nuevo) {
  if (nuevo || ed?.c !== c) ed = { c, hist: [], antes: {}, cant: -1 };
  const P = plan(), x = comidaDe(dia, c, P), m = metaDe(c, P), t = x.total, y = H.open && $('#ed') ? H.scrollTop : 0, C = M.COMIDAS.find(k => k.id === c); ctx = { c, x };
  const fila = (it, i) => { const a = db.get(it.id);
    if (a.grupo === 'X') return `<li class="ing x"><b>${esc(a.nombre)}</b><button data-qi="${i}" aria-label="Quitar ${esc(a.nombre)}">Quitar</button></li>`;
    const md = medida(a, it.g), con = CONTABLE(a) && md, an = ed.antes[it.id], dif = an !== undefined && an !== it.g && !it.fijo;
    return `<li class="ing"><div class="i1"><b>${esc(a.nombre)}</b><span>${n0(a.kcal * it.g / 100)} kcal</span></div>${marcas(a)}
    ${ed.cant === i ? `<form class="linea" id="fcant"><label>Cantidad<input id="gr" inputmode="decimal" autocomplete="off" value="${con ? String(+(it.g / a.medG).toFixed(1)).replace('.', ',') : it.g}"></label><label>Medida${unidades(a, con)}</label><button class="pri">Listo</button></form><p class="s" id="eq"></p>`
      : `<div class="i2"><div class="paso"><button data-menos="${i}" aria-label="Menos ${esc(a.nombre)}">−</button><button class="cant" data-cant="${i}" aria-label="Escribir la cantidad de ${esc(a.nombre)}"><b>${con ? md : n0(it.g) + ' g'}</b><small>${con ? n0(it.g) + ' g' : md}</small></button><button data-masg="${i}" aria-label="Más ${esc(a.nombre)}">+</button></div><button data-camb="${i}">Cambiar</button><button class="eq" data-qi="${i}" aria-label="Quitar ${esc(a.nombre)}">✕</button></div>`}
    ${it.fijo ? `<p class="s">Cantidad elegida por ti. <button class="lk mini" data-suelta="${i}">Dejar automática</button></p>` : dif ? `<p class="dif">${it.g > an ? 'Subió' : 'Bajó'} de ${n0(an)} a ${n0(it.g)} g</p>` : ''}</li>`; };
  abrir(esc(x.nombre), `<div id="ed"></div><p class="s">Cambia una cantidad y las demás se ajustan para mantener tus calorías.</p><ul class="lista">${x.items.map(fila).join('')}</ul><div class="bot"><button class="pri" data-mas="${c}">Agregar ingrediente</button><button data-otra="${c}">Otra comida</button></div>
  ${x.pl ? `<div><h3>Preparación</h3><p>${esc(x.pl.prep)}</p></div>` : ''}<div class="bot">${x.mod && (x.mod.nombre || !x.pl) || x.items.some(k => k.fijo) ? `<button data-orig="${c}">Volver a la receta original</button>` : ''}${dia <= hoy() ? `<button data-salto="${c}">No comí esto</button>` : ''}</div>`,
  `<div class="ek"><span><b>${n0(t.kcal)}</b> de ${n0(m.kcal)} kcal</span>${ed.hist.length ? '<button data-a="atras">Deshacer</button>' : `<span class="s">${C.nombre}</span>`}</div>${x.motivo ? `<p class="nota" role="status">${porque(x)}</p>` : `<p class="s">Proteína ${n0(t.p)} g, carbohidratos ${n0(t.cd)} g, azúcar ${t.sinAzucar ? 'al menos ' : ''}${n0(t.a)} g</p>`}`, { listo: 'Listo' });
  H.scrollTop = y; if (ed.cant >= 0) { $('#gr').select(); equivale(); } }
function equivale() { const a = db.get(ctx.x.items[ed.cant]?.id), g = num($('#gr').value) * +$('#uni').value; $('#eq').textContent = g > 0 ? `Son ${n0(g)} g y ${n0(a.kcal * g / 100)} kcal.` : ''; }
/** Guarda los ingredientes nuevos de la comida y vuelve al editor. */
function aplicar(items, nombre) { const { c, x } = ctx, r = reg(dia);
  if (ed?.c !== c) ed = { c, hist: [], antes: {} }; ed.hist.push(JSON.stringify(r.platos?.[c] ?? null)); ed.antes = Object.fromEntries(x.items.map(k => [k.id, k.g])); ed.cant = -1;
  fijarPlato(dia, c, { ...(x.pl ? { plato: x.pl.id } : {}), nombre: nombre ?? (/\(a mi gusto\)$/.test(x.nombre) || !x.pl ? x.nombre : `${x.nombre} (a mi gusto)`), items: items.map(({ id, base, g, fijo }) => fijo ? { id, base: g ?? base, fijo } : { id, base }) }); hojaComida(c); pintar(); }
const ponerG = (i, g) => aplicar(ctx.x.items.map((k, j) => j === i ? { id: k.id, base: g, fijo: true } : k));
function hojaBuscar(modo, c, i) { const P = plan(), x = c && comidaDe(dia, c, P), a = modo === 'cambiar' && db.get(x.items[i].id); ctx = { modo, c, i, x, f: { q: '', grupo: a ? a.grupo : null, orden: 'cerca' } };
  abrir(modo === 'extra' ? 'Anotar algo más' : a ? `Cambiar ${esc(corto(a).toLowerCase())}` : 'Agregar ingrediente', '<div id="hres"></div>', `<input id="hq" type="search" placeholder="Escribe el alimento" aria-label="Buscar alimento" autocomplete="off"><div id="hch">${chips(ctx.f.grupo)}</div>`, { volver: modo !== 'extra' }); hojaRes(); }
function probar(id) { const m = metaDe(ctx.c, plan()); if (ctx.modo === 'cambiar') return { r: M.cambiar(ctx.x.items, ctx.i, id, m, db), i: ctx.i };
  const a = db.get(id), l = M.limites(a), base = Math.max(l.min, Math.min(l.max, a.grupo === 'V' ? 100 : a.kcal ? 80 / a.kcal * 100 : l.min)); return { r: M.ajustar([...ctx.x.items, { id, base }], m, db), i: ctx.x.items.length }; }
function hojaRes() { const r = M.buscar(lista, ctx.f.q, { ...ctx.f, max: 25 }), usados = new Set(ctx.x?.items.map(x => x.id));
  $('#hres').innerHTML = r.total ? `<ul class="lista">${r.items.filter(a => ctx.modo === 'extra' || !usados.has(a.id)).map(a => { if (ctx.modo === 'extra') return filaAl(a); const { r: q, i } = probar(a.id); return filaAl(a, `${n0(q.items[i].g)} g`); }).join('')}</ul>${r.total > 25 ? `<p class="s">Hay ${n0(r.total)} resultados. Escribe más para afinar.</p>` : ''}` : '<p>No encontré ese alimento. Prueba con otro nombre o toca «Todos».</p>'; }
function elegir(id) { const a = db.get(id);
  if (!ctx) return abrir(esc(a.nombre), `${marcas(a)}<table class="tabla">${[['Calorías por gramo', a.kcal / 100, 2, 'kcal'], ['Calorías por 100 g', a.kcal, 0, 'kcal'], ['Azúcar por 100 g', a.a, 1, 'g'], ['Carbohidratos por 100 g', a.c, 1, 'g'], ['Fibra por 100 g', a.f, 1, 'g'], ['Proteína por 100 g', a.p, 1, 'g'], ['Grasa por 100 g', a.g, 1, 'g']].map(([t, v, d, u]) => `<tr><td>${t}</td><td>${v == null ? 'sin dato' : `${v.toFixed(d)} ${u}`}</td></tr>`).join('')}</table><p class="s">Nombre original: ${esc(a.en)} (USDA ${a.id}).</p><p>Para usarlo, ve a «Hoy», toca «Editar» en una comida y luego «Agregar ingrediente».</p>`);
  if (ctx.modo === 'extra') { ctx.ex = id; return abrir(esc(a.nombre), `${marcas(a)}<form class="linea" id="fextra"><label>¿Cuánto?<input id="ge" inputmode="decimal" autocomplete="off" value="${a.med ? 1 : 100}"></label><label>Medida${unidades(a, true)}</label><button class="pri">Anotar</button></form>${a.med ? `<p class="s">1 ${esc(a.med)} pesa unos ${n0(a.medG)} g.</p>` : ''}`); }
  const { r } = probar(id); aplicar(r.items); }
const TIPOS = { desayuno: 'Desayunos', merienda: 'Meriendas', almuerzo: 'Almuerzos', cena: 'Cenas' }, NOCUADRA = { 'kcal+': 'Pasa tu meta de calorías', 'kcal-': 'Queda corta en calorías', carb: 'Pasa los carbohidratos de esta hora', prot: 'Queda corta en proteína' };
const FUENTE = { mar: ['Pescado y mariscos', [175177, 173699, 175124, 173674, 173714, 173709, 175180, 174205]], ave: ['Pollo y pavo', [171477, 171478, 174516]], carne: ['Res y cerdo', [168250, 173114]], huevo: ['Huevo', [172187, 173424, 172183]], grano: ['Granos', [172421, 175194, 173735, 170517, 168526, 173757]], lacteo: ['Yogur y ricota', [171248, 173417, 171284, 170903, 170904]] };
function hojaPlatos(c) { const P = plan(), m = metaDe(c, P), act = comidaDe(dia, c, P).pl?.id;
  const L = grupos(c).flatMap(([t, ps]) => ps.filter(p => p.id !== act).map(p => ({ tipo: t, p, r: M.ajustar(itemsDe(p), m, db) })));
  for (const x of L) { x.d = x.r.total.kcal / x.r.total.masa * 100; x.t = M.plano(x.p.nombre + ' ' + x.p.ing.map(([id]) => db.get(id).nombre + ' ' + db.get(id).alias).join(' ')); }
  L.sort((a, b) => b.r.ok - a.r.ok || a.d - b.d); // el orden de los grupos lo pone platosRes
  abrir('Elige otra comida', '<div id="pres"></div><button data-a="propia">Armar mi propia comida</button>', '<input id="pq" type="search" placeholder="Busca: mojarra, sopa, batata…" aria-label="Buscar comida" autocomplete="off"><div id="pch"></div>', { volver: !!ed }); ctx = { c, L, q: '', fu: '' }; platosRes(); }
function platosRes() { const { L, q, fu } = ctx, w = M.plano(q).split(/\s+/).filter(Boolean).map(x => x.length > 4 ? x.replace(/s$/, '') : x), ids = fu && new Set(FUENTE[fu][1]);
  $('#pch').innerHTML = `<div class="chips" role="group" aria-label="Con qué"><button data-f="" aria-pressed="${!fu}">Todas</button>${Object.entries(FUENTE).filter(([, [, x]]) => L.some(l => l.p.ing.some(([i]) => x.includes(i)))).map(([k, [t]]) => `<button data-f="${k}" aria-pressed="${fu === k}">${t}</button>`).join('')}</div>`;
  const V = L.filter(x => w.every(y => x.t.includes(y)) && (!ids || x.p.ing.some(([i]) => ids.has(i))));
  const fila = ({ p, r, d }) => `<li><button class="fila" data-plato="${p.id}"><b>${esc(p.nombre)}</b><span class="g">${n0(r.total.kcal)} kcal</span><span class="marcas">${kM(M.nivelKcal({ kcal: d }), `${n0(d)} kcal por 100 g`)}${zM(M.nivelAzucar({ a: r.total.a / r.total.masa * 100 }).nivel)}${r.ok ? '' : `<span class="s">${NOCUADRA[r.motivo]}</span>`}</span><span class="med">${n0(r.total.masa)} g</span></button></li>`;
  const G = grupos(ctx.c).map(([t], i) => [t, i, V.filter(x => x.tipo === t)]).filter(g => g[2].length);
  $('#pres').innerHTML = `<p class="s">${V.length} comidas. Los gramos ya están ajustados a tu meta.</p>` + (G.length ? G.map(([t, i, X]) => `<h3>${i ? TIPOS[t] : 'Recomendadas: ' + TIPOS[t].toLowerCase()}</h3><ul class="lista">${X.map(fila).join('')}</ul>`).join('') : '<p>No hay comidas con esa búsqueda. Prueba otra palabra o arma la tuya.</p>'); }
function hojaTodo() { abrir('Elige el menú del día', '<div id="eleg"></div>'); pintaElegir(); }
function preguntar(t, p, si, fn) { ctx = { fn }; abrir(t, `<p>${p}</p><div class="bot"><button class="pri" data-a="cerrar">No, volver</button><button data-a="si">${si}</button></div>`); }
let tAv; function avisar(t, b, fn, ms) { clearTimeout(tAv); tAv = null; const d = document.createElement('div'); d.textContent = t; if (b) { const x = document.createElement('button'); x.textContent = b; x.onclick = () => { $('#aviso').replaceChildren(); fn(); }; d.append(x); } $('#aviso').replaceChildren(d); if (!b || ms) tAv = setTimeout(() => $('#aviso').replaceChildren(), ms || 4500); }

// ---------- Acciones ----------
const A = {
  cerrar, extra: () => hojaBuscar('extra'),
  mantener() { E.ajuste = 0; guardar(); pintar(); avisar('Listo. Tu menú ahora mantiene tu peso.'); },
  saltar() { E.saltada = true; E.ajuste ??= 0; guardar(); pintar(true); },
  editor: () => ed ? hojaComida(ed.c) : cerrar(),
  atras() { const a = JSON.parse(ed.hist.pop()), P = reg(dia).platos; if (a) P[ed.c] = a; else delete P[ed.c]; ed.antes = {}; ed.cant = -1; guardar(); hojaComida(ed.c); pintar(); },
  todo: hojaTodo, otros() { el.vuelta++; pintaElegir(); $('#eleg .menus').scrollIntoView({ block: 'start' }); },
  propia() { const c = ctx.c; ed = null; fijarPlato(dia, c, { nombre: 'Mi comida', items: [] }); pintar(); hojaComida(c, true); hojaBuscar('mas', c); },
  exportar() { const u = URL.createObjectURL(new Blob([JSON.stringify(E)], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = `mi-menu-${hoy()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); },
  importar: () => $('#archivo').click(), si: () => { const f = ctx.fn; cerrar(); f(); },
  borrar: () => preguntar('¿Borrar todos tus datos?', 'Se borran tu peso, tus comidas y tus cambios. No se puede deshacer.', 'Sí, borrar todo', () => { localStorage.removeItem(CLAVE); E = leer(); vista = 'hoy'; pintar(true); }),
};
document.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset, enH = H.contains(b);
  if (b.id === 'bajon') { const h = new Date().toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }); (reg(hoy()).bajones ??= []).push(h); guardar(); b.textContent = `Anotado, ${h}`; b.disabled = true; setTimeout(() => { b.textContent = 'Bajón de azúcar'; b.disabled = false; }, 2500); if (vista === 'progreso') pintar(); return; }
  if (d.qb) { const [f, i] = d.qb.split(':'); reg(f).bajones.splice(+i, 1); guardar(); return pintar(); }
  if (d.f !== undefined) { const z = b.closest('.chips').scrollLeft; ctx.fu = d.f; platosRes(); $('#pch').firstChild.scrollLeft = z; return; }
  if (d.a) return A[d.a](); if (d.v) { if (tAv) $('#aviso').replaceChildren(); vista = d.v; if (vista === 'hoy') dia = hoy(); if (vista === 'semana') lunes = null; return pintar(true); }
  if (d.ir) { dia = d.ir; vista = 'hoy'; return pintar(true); } if (d.todo) { dia = d.todo; return hojaTodo(); } if (d.sem) { lunes = mover(lunes, +d.sem); return pintar(); }
  if (d.hay) { el.mas = !!$('#eleg .masing')?.open; el.hay = el.hay.includes(d.hay) ? el.hay.filter(k => k !== d.hay) : [...el.hay, d.hay]; el.vuelta = 0; pintaElegir(); return $(`[data-hay="${d.hay}"]`)?.focus({ preventScroll: true }); } if (d.menu) return elegirMenu(+d.menu);
  if (d.dia) { dia = mover(dia, +d.dia); return pintar(); }
  if (d.abre) return hojaComida(d.abre, true); if (d.cant) { ed.cant = +d.cant; return hojaComida(ed.c); } if (d.camb) return hojaBuscar('cambiar', ctx.c, +d.camb);
  if (d.menos || d.masg) { const i = +(d.menos ?? d.masg), k = ctx.x.items[i], s = d.menos ? -1 : 1, g = mueve(db.get(k.id), k.g, s); if (g !== k.g) { ponerG(i, g); H.querySelector(`[data-${s < 0 ? 'menos' : 'masg'}="${i}"]`)?.focus({ preventScroll: true }); } return; }
  if (d.qi) return aplicar(ctx.x.items.filter((_, i) => i !== +d.qi)); if (d.suelta) { const o = itemsDe(ctx.x.pl || { ing: [] }); return aplicar(ctx.x.items.map((k, i) => i === +d.suelta ? { id: k.id, base: o.find(z => z.id === k.id)?.base ?? k.g } : k)); }
  if (d.otra) return hojaPlatos(d.otra); if (d.mas) return hojaBuscar('mas', d.mas);
  if (d.plato) { const c = ctx.c, en = ed; fijarPlato(dia, c, { plato: d.plato, items: itemsDe(plato(d.plato)) }); if (en) hojaComida(c, true); else cerrar(); return pintar(); }
  if (d.orig) { const P = reg(dia).platos, p = ctx.x.pl; if (p) P[d.orig] = { plato: p.id, items: itemsDe(p) }; else delete P[d.orig]; guardar(); hojaComida(d.orig, true); return pintar(); }
  if (d.comi) { const x = comidaDe(dia, d.comi, plan()); (reg(dia).comidas ??= {})[d.comi] = { kcal: x.total.kcal, nombre: x.nombre, items: x.items.map(({ id, g }) => ({ id, g })) }; guardar(); return pintar(); }
  if (d.salto) { (reg(dia).comidas ??= {})[d.salto] = { kcal: 0, saltada: true }; guardar(); cerrar(); pintar(); return avisar('Anotado. Con hipoglicemia es mejor no saltarse comidas.'); }
  if (d.des) { delete reg(dia).comidas[d.des]; guardar(); return pintar(); }
  if (d.qe) { reg(dia).extras.splice(+d.qe, 1); guardar(); return pintar(); }
  if (d.g !== undefined || d.o) { const f = enH ? ctx.f : filtro; if (d.o) f.orden = d.o; else f.grupo = d.g || null; const z = b.closest('.chips').scrollLeft, k = enH ? '#hch' : '#ch'; $(k).innerHTML = chips(f.grupo, enH ? null : f.orden); $(k).firstChild.scrollLeft = z; return enH ? hojaRes() : resultados(); }
  if (d.al) return elegir(+d.al); });
let tq; document.addEventListener('input', ev => { const t = ev.target;
  if (t.id === 'q') { filtro.q = t.value; clearTimeout(tq); tq = setTimeout(resultados, 120); }
  if (t.id === 'gr' || t.id === 'uni') equivale();
  if (t.id === 'pq') { ctx.q = t.value; platosRes(); }
  if (t.id === 'hq') { ctx.f.q = t.value; if (t.value.length > 1 && ctx.f.grupo) { ctx.f.grupo = null; $('#hch').innerHTML = chips(null); } clearTimeout(tq); tq = setTimeout(() => ctx && hojaRes(), 160); }
  if (t.id === 'ajuste') { E.ajuste = Math.abs(+t.value) <= 1 ? 0 : +t.value; const P = plan(); $('#obj').textContent = textoMeta(P.m.pct, P.m, P.mant.kcal); $('#metak').textContent = n0(P.m.kcal); t.setAttribute('aria-valuetext', $('#obj').textContent); } });
document.addEventListener('change', async ev => { const t = ev.target; if (t.id === 'ajuste') { guardar(); pintar(); $('#ajuste')?.focus({ preventScroll: true }); }
  if (t.id === 'archivo' && t.files[0]) { try { const x = JSON.parse(await t.files[0].text()); if (!valido(x) || !x.perfil) throw 0; preguntar('¿Recuperar esta copia?', 'Reemplaza lo que hay ahora en este celular.', 'Sí, recuperar', () => { E = x; guardar(); vista = 'hoy'; pintar(true); }); } catch { avisar('Ese archivo no es una copia de Mi menú.'); } t.value = ''; } });
document.addEventListener('submit', ev => { ev.preventDefault(); const f = ev.target.id, v = i => num($('#' + i).value);
  if (f === 'perfil') { for (const i of ['edad', 'talla', 'peso']) { const el = $('#' + i); let x = num(el.value); if (i === 'talla' && x > 1 && x < 2.3) el.value = x = Math.round(x * 100); if (!(x >= +el.dataset.min && x <= +el.dataset.max)) { $('#err').textContent = `Revisa ${{ edad: 'la edad', talla: 'la estatura', peso: 'el peso' }[i]}: debe estar entre ${el.dataset.min} y ${el.dataset.max}.`; return el.focus(); } }
    const nuevo = !E.perfil; E.perfil = { edad: v('edad'), talla: v('talla'), peso: v('peso'), sexo: $('#sexo').value, actividad: $('#actividad').value, riesgo: $('#riesgo').checked };
    if (nuevo) { E.inicio = hoy(); reg(hoy()).peso = E.perfil.peso; navigator.storage?.persist?.().catch(() => { }); } guardar(); vista = 'hoy'; pintar(true); if (!nuevo) avisar('Datos guardados.'); }
  if (f === 'pesar') { const x = v('pesodia'); if (!(x >= 35 && x <= 220)) return avisar('Escribe tu peso en kilos, por ejemplo 65,4.'); reg(dia).peso = x; guardar(); pintar(); avisar('Peso anotado.'); }
  if (f === 'fcant') { const g = Math.round(v('gr') * +$('#uni').value); if (!(g > 0 && g <= 1500)) { $('#eq').textContent = 'Escribe una cantidad entre 1 y 1.500 gramos.'; return; } ponerG(ed.cant, g); }
  if (f === 'fextra') { const g = Math.round(v('ge') * +$('#uni').value); if (!(g > 0 && g <= 3000)) return; const a = db.get(ctx.ex); (reg(dia).extras ??= []).push({ id: a.id, nombre: a.nombre, g, kcal: a.kcal * g / 100 }); guardar(); cerrar(); pintar(); avisar('Anotado.'); } });
let ult = hoy(); document.addEventListener('visibilitychange', () => { if (!document.hidden && hoy() !== ult) { if (dia === ult) dia = hoy(); ult = hoy(); if (E.perfil && !H.open) pintar(); } });

// ---------- Inicio ----------
try { const r = await fetch('data/alimentos.json'); if (!r.ok) throw 0; ({ lista, db } = M.preparar(await r.json())); pintar(); }
catch (e) { console.error(e); $('#vista').innerHTML = '<p class="carga">No pude cargar los alimentos. Conéctate a internet y vuelve a abrir la app.</p>'; }
if ('serviceWorker' in navigator) { const r = await navigator.serviceWorker.register('sw.js').catch(() => null);
  if (r) { const listo = w => avisar('Hay una versión nueva.', 'Actualizar', () => w.postMessage('ya')); if (r.waiting && navigator.serviceWorker.controller) listo(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing; w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) listo(w); }); });
    let ya = !navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (ya) { ya = false; return; } location.reload(); }); } }
