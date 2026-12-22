import * as M from './motor.js';
import { grupos, SEMANA, plato, itemsDe } from './menu.js';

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
function comidaDe(f, c, P) {
  const r = E.dias[f] || {}, hecho = r.comidas?.[c], mod = r.platos?.[c];
  const id = mod?.plato ?? (mod ? null : SEMANA[(aFecha(f).getDay() + 6) % 7][M.COMIDAS.findIndex(x => x.id === c)]);
  const pl = id ? plato(id) : null, items = (mod?.items ?? itemsDe(pl)).filter(x => db.has(x.id));
  const nombre = mod?.nombre ?? pl?.nombre ?? 'Mi comida';
  if (hecho?.items) { const it = hecho.items.filter(x => db.has(x.id)); return { nombre, pl, hecho, items: it, total: M.sumar(it, db), ok: true }; }
  return { nombre, pl, hecho, ...(items.length ? M.ajustar(items, metaDe(c, P), db) : { items: [], total: M.sumar([], db), ok: false, motivo: 'vacia' }) };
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
const plural = m => { let ya = false; return m.split(' ').map(w => { if (ya || /^(de|en|con|\()/.test(w)) { ya = true; return w; } return /[aeiouéáó]$/.test(w) ? w + 's' : /s$/.test(w) ? w : w + 'es'; }).join(' ').replace('porciónes', 'porciones').replace('limónes', 'limones'); };
function medida(a, g) { if (!a.med || !a.medG) return ''; const q = g / a.medG; if (q < .2) return ''; const r = q < .38 ? '¼' : q < .63 ? '½' : q < .88 ? '¾' : null;
  if (r) return `${r} ${a.med}`; const e = Math.round(q * 2) / 2, t = (e % 1 ? `${Math.floor(e)}½` : e); return `${t} ${e > 1 ? plural(a.med) : a.med}`; }

// ---------- Pantallas ----------
function pintar(arriba) {
  $('#nav').hidden = $('#bajon').hidden = !E.perfil;
  $('#nav').innerHTML = [['hoy', 'Hoy'], ['progreso', 'Progreso'], ['alimentos', 'Alimentos'], ['ajustes', 'Ajustes']].map(([i, t]) => `<button data-v="${i}" ${vista === i ? 'aria-current="page"' : ''}>${t}</button>`).join('');
  $('#vista').innerHTML = !E.perfil ? vPerfil(true) : { hoy: vHoy, progreso: vProgreso, alimentos: vAlimentos, ajustes: vAjustes }[vista]();
  if (vista === 'alimentos' && E.perfil) resultados();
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
function vHoy() {
  const P = plan(), r = E.dias[dia] || {}, C = M.COMIDAS.map(c => [c, comidaDe(dia, c.id, P)]), comido = M.kcalDia(r);
  const nom = dia === hoy() ? 'Hoy' : dia === mover(hoy(), 1) ? 'Mañana' : dia === mover(hoy(), -1) ? 'Ayer' : '';
  return `<section class="meta"><div class="fecha"><button data-dia="-1" aria-label="Día anterior">‹</button><b>${nom ? nom + ', ' : ''}${aFecha(dia).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })}</b><button data-dia="1" aria-label="Día siguiente">›</button></div>
  <div class="gran"><b>${n0(P.m.kcal)}</b><span>kcal es tu meta del día</span></div>
  <div class="prog" role="img" aria-label="Has comido ${n0(comido)} de ${n0(P.m.kcal)} kcal"><i style="width:${Math.min(100, comido / P.m.kcal * 100)}%"></i></div>
  <p class="s">${comido > P.m.kcal * 1.02 ? `Has comido ${n0(comido)} kcal, ${n0(comido - P.m.kcal)} sobre la meta. No saltes la próxima comida.` : `Has comido ${n0(comido)} kcal. Quedan ${n0(Math.max(0, P.m.kcal - comido))}.`}</p></section>
  <section class="sec">${vSlider(P)}</section>
  ${dia <= hoy() ? `<section class="sec"><form class="linea" id="pesar"><label>Peso de este día (kg)<input id="pesodia" inputmode="decimal" autocomplete="off" value="${esc(r.peso ?? '')}" placeholder="En ayunas"></label><button class="pri">${r.peso ? 'Corregir' : 'Anotar'}</button></form></section>` : ''}
  <div style="padding-top:12px"><p class="s">Los colores y los números entre paréntesis son por cada 100 gramos.</p>${LEYENDA(P.dias <= 2)}</div>
  <div class="comidas">${C.map(([c, x]) => vComida(c, x, r)).join('')}
  <section class="comida"><h3>¿Comiste algo más?</h3>${(r.extras || []).length ? `<ul class="lista">${r.extras.map((e, i) => `<li><button class="fila" data-qe="${i}"><b>${esc(e.nombre)}</b><span class="g">${n0(e.kcal)} kcal</span><small>${e.g} g. Toca para quitar</small></button></li>`).join('')}</ul>` : '<p class="s">Anota lo que no estaba en el menú. Así el cálculo queda bien.</p>'}<div class="bot"><button data-a="extra">Anotar algo más</button></div></section></div>`;
}
function vSlider(P) {
  if (E.perfil.riesgo) return `<h2>Primero, tu médico</h2><p>Por lo que marcaste en tus datos, el menú se queda en mantener tu peso. Tu médico debe decidir si puedes bajar calorías.</p>`;
  if (P.evaluando) { const f = P.mant.falta;
    return `<h2>${P.dias <= 7 ? `Evaluación: día ${P.dias} de 7` : 'Falta un poco para terminar tu evaluación'}</h2><p>Esta semana comes para mantener tu peso. Pésate en ayunas y marca cada comida.</p>
    <p class="s">${f.pesajes || f.dias ? `Falta${f.pesajes + f.dias > 1 ? 'n' : ''}: ${[f.pesajes && `${f.pesajes} pesaje${f.pesajes > 1 ? 's' : ''}`, f.dias && `${f.dias} día${f.dias > 1 ? 's' : ''} con las 5 comidas marcadas`].filter(Boolean).join(' y ')}.` : 'Ya tengo los datos que necesito.'} Al terminar podrás elegir si bajar, mantener o subir de peso.</p>
    ${P.dias > 7 ? '<div><button data-a="saltar">Seguir con el cálculo estimado</button></div>' : ''}`; }
  return `<h2 id="obj">${textoMeta(P.m.pct, P.m, P.mant.kcal)}</h2><input class="rango" id="ajuste" type="range" min="-15" max="10" step="1" value="${E.ajuste ?? -10}" aria-label="Bajar, mantener o subir de peso" aria-valuetext="${textoMeta(P.m.pct, P.m, P.mant.kcal)}">
  <div class="puntas"><span>Bajar</span><button class="lk" data-a="mantener" style="min-height:0;padding:0">Mantener</button><span>Subir</span></div>
  <p class="s" id="objs">Mantienes tu peso con unas ${n0(P.mant.kcal)} kcal al día.${P.m.aviso === 'piso' ? ' No bajo de 1.200 kcal: menos que eso necesita control médico.' : ''}${P.m.aviso === 'peso' ? ' Tu peso ya es bajo para tu estatura, así que no reduzco calorías.' : ''}</p>`;
}
const POR = { 'kcal-': 'Este plato se queda corto de calorías. Agrega un ingrediente.', 'kcal+': 'Este plato se pasa de calorías. Quita o cambia un ingrediente.', carb: 'Este plato tiene muchos carbohidratos para una sola comida. Cambia una harina o fruta por verdura.', prot: 'A este plato le falta proteína. Agrega huevo, pollo, pescado o granos.', vacia: 'Agrega ingredientes para armar tu comida.' };
function vComida(c, x, r) {
  const t = x.total, d = t.masa ? t.kcal / t.masa * 100 : 0, h = x.hecho;
  return `<section class="comida" id="c-${c.id}"><div class="cab"><span>${c.nombre}</span><span class="n">${c.hora}</span></div><h2>${esc(x.nombre)}</h2>
  ${t.masa ? `<div class="tot"><b>${n0(t.kcal)} kcal</b><span>${n0(t.masa)} g de comida</span>${kM(M.nivelKcal({ kcal: d }), d < 100 ? 'Mucho volumen, pocas calorías' : PAL[M.nivelKcal({ kcal: d })])}</div>
  <p class="s">Proteína ${n0(t.p)} g, carbohidratos sin fibra ${n0(t.cd)} g, azúcar ${t.sinAzucar ? 'al menos ' : ''}${n0(t.a)} g.</p>` : ''}
  ${!h && x.motivo ? `<div class="nota"><p>${POR[x.motivo]}</p></div>` : ''}
  <ul class="lista">${x.items.map((it, i) => { const a = db.get(it.id); const md = medida(a, it.g);
    return `<li><button class="fila" data-ing="${c.id}:${i}" ${h ? 'disabled style="opacity:1"' : ''}><b>${esc(a.nombre)}</b><span class="g">${n0(it.g)} g${it.fijo ? ' (fijo)' : ''}</span>${a.grupo === 'X' ? '<span></span>' : marcas(a)}<span class="med">${esc(md)}</span></button></li>`; }).join('')}</ul>
  ${h ? `<div class="bot" style="align-items:center"><span class="hecha">${h.saltada ? 'No comiste esta comida' : '✓ Comida anotada'}</span><button data-des="${c.id}">Deshacer</button></div>`
    : `<div class="bot">${dia <= hoy() ? `<button class="pri" data-comi="${c.id}" ${x.items.length ? '' : 'disabled'}>Ya comí esto</button>` : ''}<button data-otra="${c.id}">Cambiar comida</button><button data-mas="${c.id}">Agregar ingrediente</button></div>
    <details><summary>Más opciones</summary>${x.pl ? `<p>${esc(x.pl.prep)}</p>` : ''}<div class="bot" style="padding-top:10px">${dia <= hoy() ? `<button data-salto="${c.id}">No comí esto</button>` : ''}${r.platos?.[c.id] ? `<button data-orig="${c.id}">Volver al menú original</button>` : ''}</div></details>`}</section>`;
}
const PASOS = `<details><summary>Qué hacer en un bajón</summary><ol class="pasos"><li>Siéntate y toma 10 a 15 g de azúcar rápida: medio vaso de jugo de naranja o gaseosa normal (100 a 150 ml), o 3 cucharaditas de azúcar en agua.</li><li>Espera 10 a 15 minutos. Si tienes glucómetro, mídete: está baja si marca menos de 63 mg/dL.</li><li>Si sigues mal, repite la misma cantidad.</li><li>Cuando mejores, come tu próxima comida o una fruta con queso.</li></ol><p>Llama al <a href="tel:123">123</a> si no mejoras después de repetir, hay confusión, convulsión o desmayo. A una persona inconsciente no se le da nada por la boca.</p></details>`;
function vProgreso() {
  const P = plan(), W = Object.entries(E.dias).filter(([, r]) => r.peso > 0).sort().slice(-60), B = Object.entries(E.dias).filter(([, r]) => r.bajones?.length).sort().reverse().slice(0, 20);
  const fu = { formula: 'Es un estimado con tu edad, estatura, peso y movimiento.', semana: 'Ya lo corregí con tu semana de evaluación.', tendencia: 'Lo corrijo con lo que comes y tu peso de las últimas semanas.' }[P.mant.fuente];
  let g = '<p class="s">Anota tu peso dos días para ver la gráfica.</p>';
  if (W.length > 1) { const v = W.map(w => w[1].peso), a = Math.min(...v) - .5, b = Math.max(...v) + .5, t0 = aFecha(W[0][0]), t1 = aFecha(W.at(-1)[0]), X = f => 8 + (aFecha(f) - t0) / (t1 - t0) * 584, Y = k => 160 - (k - a) / (b - a) * 140;
    g = `<svg class="peso" viewBox="0 0 600 180" preserveAspectRatio="none" role="img" aria-label="Peso de ${v[0]} a ${v.at(-1)} kg"><path d="M0 170H600" stroke="var(--line)" vector-effect="non-scaling-stroke"/><polyline fill="none" stroke="var(--accent)" stroke-width="3" vector-effect="non-scaling-stroke" points="${W.map(w => `${X(w[0]).toFixed(1)},${Y(w[1].peso).toFixed(1)}`).join(' ')}"/></svg><div class="cab"><span>${aFecha(W[0][0]).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}: ${v[0]} kg</span><span>${aFecha(W.at(-1)[0]).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}: ${v.at(-1)} kg</span></div><p class="s">El peso cambia de un día a otro por el agua. Mira la tendencia, no un solo día.</p>`; }
  return `<section class="sec"><h1>Tu progreso</h1><div class="gran"><b style="color:var(--accent)">${n0(P.mant.kcal)}</b><span>kcal al día para mantener tu peso</span></div><p>${fu}</p>
  <p class="s">Días con las 5 comidas anotadas: ${Object.values(E.dias).filter(M.diaCompleto).length}. Pesajes: ${W.length}.</p></section><section class="sec"><h2>Peso</h2>${g}</section>
  <section class="sec"><h2>Bajones de azúcar</h2>${B.length ? `<table class="tabla">${B.flatMap(([f, r]) => r.bajones.map((x, i) => `<tr><td>${aFecha(f).toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' })}</td><td>${esc(x)} <button data-qb="${f}:${i}" aria-label="Quitar">Quitar</button></td></tr>`)).join('')}</table><p class="s">Muéstrale esta lista a tu médico.</p>` : '<p>No has anotado ninguno.</p>'}${PASOS}</section>`;
}
let filtro = { q: '', grupo: null, orden: 'kcal' };
const chips = (g, orden) => `<div class="chips" role="group" aria-label="Tipo de alimento"><button data-g="" aria-pressed="${!g}">Todos</button>${Object.entries(GRUPOS).map(([k, t]) => `<button data-g="${k}" aria-pressed="${g === k}">${t}</button>`).join('')}</div><div class="chips" role="group" aria-label="Orden"><button data-o="kcal" aria-pressed="${orden === 'kcal'}">Menos calorías primero</button><button data-o="azucar" aria-pressed="${orden === 'azucar'}">Menos azúcar primero</button></div>`;
const vAlimentos = () => `<section class="sec" style="border:0"><h1>Alimentos</h1><p>${n0(lista.length)} alimentos. Los números son por cada 100 gramos.</p><input id="q" type="search" placeholder="Busca: mojarra, ñame, patilla…" aria-label="Buscar alimento" value="${esc(filtro.q)}" autocomplete="off"><div id="ch">${chips(filtro.grupo, filtro.orden)}</div>${LEYENDA()}<div id="res"></div></section>`;
const filaAl = (a, extra = '') => `<li><button class="fila" data-al="${a.id}"><b>${esc(a.nombre)}</b><span class="g">${extra || n0(a.kcal) + ' kcal'}</span>${marcas(a)}</button></li>`;
function resultados() { const r = M.buscar(lista, filtro.q, filtro); $('#res').innerHTML = r.total ? `<p class="s">${n0(r.total)} resultados${r.total > r.items.length ? `. Se ven los primeros ${r.items.length}` : ''}.</p><ul class="lista">${r.items.map(a => filaAl(a)).join('')}</ul>` : '<p>No encontré ese alimento. Prueba con otro nombre o quita el filtro.</p>'; }
const vAjustes = () => `${vPerfil(false)}<section class="sec"><h2>Copia de seguridad</h2><p>Tus datos viven solo en este celular. Guarda una copia de vez en cuando.</p><div class="bot"><button data-a="exportar">Guardar copia</button><button data-a="importar">Recuperar copia</button></div><input type="file" id="archivo" accept=".json,application/json" hidden></section>
  <section class="sec"><h2>Instalar en el celular</h2><p>iPhone: en Safari toca Compartir y luego «Agregar a inicio». Android: en Chrome abre el menú y toca «Instalar app».</p></section>
  <section class="sec"><h2>De dónde salen los datos</h2><p>Alimentos: USDA FoodData Central, SR Legacy. Los nombres están traducidos y los valores son promedios.</p>
  <p>Hipoglicemia reactiva: <a href="https://media.cuh.nhs.uk/documents/Reactive_Hypoglycaemia_v2_Mar_22.pdf">guía del hospital de Cambridge (NHS)</a>. Proteína: <a href="https://doi.org/10.1016/j.clnu.2014.04.007">recomendaciones ESPEN</a>. Volumen y saciedad: <a href="https://doi.org/10.1093/ajcn/82.1.236S">Ello-Martin y otros</a>.</p>
  <p>El tope de carbohidratos de las comidas principales y los cortes de color son criterios de esta app, no normas médicas.</p><p>Esta app no reemplaza a un médico ni a una nutricionista.</p></section>
  <section class="sec" style="border:0"><button data-a="borrar">Borrar todos mis datos</button></section>`;

// ---------- Hojas ----------
const H = $('#hoja'); let ctx = null;
function abrir(t, cuerpo, cab = '') { H.innerHTML = `<div class="hc"><div><h2 id="hoja-t">${t}</h2><button data-a="cerrar">Cerrar</button></div>${cab}</div><div class="hb">${cuerpo}</div>`; if (!H.open) H.showModal(); H.scrollTop = 0; }
const cerrar = () => { if (H.open) H.close(); ctx = null; };
H.addEventListener('close', () => { ctx = null; });
function hojaIng(c, i) { const P = plan(), x = comidaDe(dia, c, P), it = x.items[i], a = db.get(it.id); ctx = { c, i, x };
  if (a.grupo === 'X') return abrir(esc(a.nombre), '<div class="bot"><button data-a="quitar">Quitar del plato</button></div>');
  abrir(esc(a.nombre), `<form class="linea" id="gramos"><label>Gramos<input id="gr" inputmode="numeric" value="${it.g}" autocomplete="off"></label><button class="pri">Fijar cantidad</button>${it.fijo ? '<button type="button" data-a="soltar">Ajuste automático</button>' : ''}</form><p class="s">Si fijas la cantidad, los demás ingredientes se ajustan solos.</p><div class="bot"><button data-a="quitar">Quitar del plato</button></div><h3>Cambiar por otro alimento</h3><p class="s">La cantidad en gramos ya está calculada para tu meta.</p><input id="hq" type="search" placeholder="Buscar en toda la lista" aria-label="Buscar reemplazo" autocomplete="off"><div id="hch">${chips(a.grupo, 'kcal')}</div><div id="hres"></div>`);
  ctx.f = { q: '', grupo: a.grupo, orden: 'kcal' }; ctx.modo = 'cambiar'; hojaRes(); }
function hojaBuscar(modo, c) { const P = plan(); ctx = { modo, c, x: c && comidaDe(dia, c, P), f: { q: '', grupo: null, orden: 'kcal' } };
  abrir(modo === 'extra' ? 'Anotar algo más' : 'Agregar ingrediente', `<input id="hq" type="search" placeholder="Escribe el alimento" aria-label="Buscar alimento" autocomplete="off"><div id="hch">${chips(null, 'kcal')}</div><div id="hres"></div>`); hojaRes(); }
function probar(id) { const m = metaDe(ctx.c, plan()); if (ctx.modo === 'cambiar') return { r: M.cambiar(ctx.x.items, ctx.i, id, m, db), i: ctx.i };
  const a = db.get(id), l = M.limites(a), base = Math.max(l.min, Math.min(l.max, a.grupo === 'V' ? 100 : a.kcal ? 80 / a.kcal * 100 : l.min)); return { r: M.ajustar([...ctx.x.items, { id, base }], m, db), i: ctx.x.items.length }; }
function hojaRes() { const r = M.buscar(lista, ctx.f.q, { ...ctx.f, max: 25 }), usados = new Set(ctx.x?.items.map(x => x.id));
  $('#hres').innerHTML = r.total ? `<p class="s">${n0(r.total)} resultados${r.total > 25 ? '. Se ven los primeros 25' : ''}.</p><ul class="lista">${r.items.filter(a => ctx.modo === 'extra' || !usados.has(a.id)).map(a => { if (ctx.modo === 'extra') return filaAl(a); const { r: q, i } = probar(a.id); return filaAl(a, q.ok ? `${n0(q.items[i].g)} g` : 'No cabe bien'); }).join('')}</ul>` : '<p>No encontré ese alimento. Prueba con otro nombre o toca «Todos».</p>'; }
function elegir(id) { const a = db.get(id);
  if (!ctx) return abrir(esc(a.nombre), `${marcas(a)}<table class="tabla">${[['Calorías por gramo', a.kcal / 100, 2, 'kcal'], ['Calorías por 100 g', a.kcal, 0, 'kcal'], ['Azúcar por 100 g', a.a, 1, 'g'], ['Carbohidratos por 100 g', a.c, 1, 'g'], ['Fibra por 100 g', a.f, 1, 'g'], ['Proteína por 100 g', a.p, 1, 'g'], ['Grasa por 100 g', a.g, 1, 'g']].map(([t, v, d, u]) => `<tr><td>${t}</td><td>${v == null ? 'sin dato' : `${v.toFixed(d)} ${u}`}</td></tr>`).join('')}</table><p class="s">Nombre original: ${esc(a.en)} (USDA ${a.id}).</p><p>Para usarlo, ve a «Hoy», toca un ingrediente y búscalo.</p>`);
  if (ctx.modo === 'extra') { ctx.ex = id; return abrir(esc(a.nombre), `${marcas(a)}<form class="linea" id="fextra"><label>¿Cuántos gramos?<input id="ge" inputmode="numeric" autocomplete="off" value="${a.medG && a.medG >= 5 ? Math.round(a.medG) : 100}"></label><button class="pri">Anotar</button></form>${a.med ? `<p class="s">1 ${esc(a.med)} pesa unos ${n0(a.medG)} g.</p>` : ''}`); }
  const { r } = probar(id); if (r.ok) return aplicar(r);
  ctx.r = r; abrir('No cabe bien en este plato', `<p>${POR[r.motivo]}</p><p>Con ${esc(a.nombre)} el plato quedaría en ${n0(r.total.kcal)} kcal y ${n0(r.total.cd)} g de carbohidratos.</p><div class="bot"><button class="pri" data-a="volver">Elegir otro</button><button data-a="igual">Usarlo de todos modos</button></div>`); }
function aplicar(r) { const { c, x, modo } = ctx; fijarPlato(dia, c, { nombre: /\(a mi gusto\)$/.test(x.nombre) || !x.pl ? x.nombre : `${x.nombre} (a mi gusto)`, items: r.items.map(({ id, base, g, fijo }) => fijo ? { id, base: g, fijo } : { id, base }) }); cerrar(); pintar(); avisar(modo === 'mas' ? 'Ingrediente agregado. Ajusté los demás.' : 'Cambio hecho. Ajusté los gramos del plato.'); }
const TIPOS = { desayuno: 'Desayunos', merienda: 'Meriendas', almuerzo: 'Almuerzos', cena: 'Cenas' }, NOCUADRA = { 'kcal+': 'Pasa tu meta de calorías', 'kcal-': 'Queda corta en calorías', carb: 'Pasa los carbohidratos de esta hora', prot: 'Queda corta en proteína' };
const FUENTE = { mar: ['Pescado y mariscos', [175177, 173699, 175124, 173674, 173714, 173709, 175180, 174205]], ave: ['Pollo y pavo', [171477, 171478, 174516]], carne: ['Res y cerdo', [168250, 173114]], huevo: ['Huevo', [172187, 173424, 172183]], grano: ['Granos', [172421, 175194, 173735, 170517, 168526, 173757]], lacteo: ['Yogur y ricota', [171248, 173417, 171284, 170903, 170904]] };
function hojaPlatos(c) { const P = plan(), m = metaDe(c, P), act = comidaDe(dia, c, P).pl?.id;
  const L = grupos(c).flatMap(([t, ps]) => ps.filter(p => p.id !== act).map(p => ({ tipo: t, p, r: M.ajustar(itemsDe(p), m, db) })));
  for (const x of L) { x.d = x.r.total.kcal / x.r.total.masa * 100; x.t = M.plano(x.p.nombre + ' ' + x.p.ing.map(([id]) => db.get(id).nombre + ' ' + db.get(id).alias).join(' ')); }
  L.sort((a, b) => b.r.ok - a.r.ok || a.d - b.d); // el orden de los grupos lo pone platosRes
  abrir('Elige otra comida', '<div id="pres"></div><button data-a="propia">Armar mi propia comida</button>', '<input id="pq" type="search" placeholder="Busca: mojarra, sopa, batata…" aria-label="Buscar comida" autocomplete="off"><div id="pch"></div>'); ctx = { c, L, q: '', fu: '' }; platosRes(); }
function platosRes() { const { L, q, fu } = ctx, w = M.plano(q).split(/\s+/).filter(Boolean).map(x => x.length > 4 ? x.replace(/s$/, '') : x), ids = fu && new Set(FUENTE[fu][1]);
  $('#pch').innerHTML = `<div class="chips" role="group" aria-label="Con qué"><button data-f="" aria-pressed="${!fu}">Todas</button>${Object.entries(FUENTE).filter(([, [, x]]) => L.some(l => l.p.ing.some(([i]) => x.includes(i)))).map(([k, [t]]) => `<button data-f="${k}" aria-pressed="${fu === k}">${t}</button>`).join('')}</div>`;
  const V = L.filter(x => w.every(y => x.t.includes(y)) && (!ids || x.p.ing.some(([i]) => ids.has(i))));
  const fila = ({ p, r, d }) => `<li><button class="fila" data-plato="${p.id}"><b>${esc(p.nombre)}</b><span class="g">${n0(r.total.kcal)} kcal</span><span class="marcas">${kM(M.nivelKcal({ kcal: d }), `${n0(d)} kcal por 100 g`)}${zM(M.nivelAzucar({ a: r.total.a / r.total.masa * 100 }).nivel)}${r.ok ? '' : `<span class="s">${NOCUADRA[r.motivo]}</span>`}</span><span class="med">${n0(r.total.masa)} g</span></button></li>`;
  const G = grupos(ctx.c).map(([t], i) => [t, i, V.filter(x => x.tipo === t)]).filter(g => g[2].length);
  $('#pres').innerHTML = `<p class="s">${V.length} comidas. Los gramos ya están ajustados a tu meta.</p>` + (G.length ? G.map(([t, i, X]) => `<h3>${i ? TIPOS[t] : 'Recomendadas: ' + TIPOS[t].toLowerCase()}</h3><ul class="lista">${X.map(fila).join('')}</ul>`).join('') : '<p>No hay comidas con esa búsqueda. Prueba otra palabra o arma la tuya.</p>'); }
function preguntar(t, p, si, fn) { ctx = { fn }; abrir(t, `<p>${p}</p><div class="bot"><button class="pri" data-a="cerrar">No, volver</button><button data-a="si">${si}</button></div>`); }
let tAv; function avisar(t, b, fn) { clearTimeout(tAv); const d = document.createElement('div'); d.textContent = t; if (b) { const x = document.createElement('button'); x.textContent = b; x.onclick = () => { $('#aviso').replaceChildren(); fn(); }; d.append(x); } $('#aviso').replaceChildren(d); if (!b) tAv = setTimeout(() => $('#aviso').replaceChildren(), 4500); }

// ---------- Acciones ----------
const A = {
  cerrar, extra: () => hojaBuscar('extra'),
  mantener() { E.ajuste = 0; guardar(); pintar(); avisar('Listo. Tu menú ahora mantiene tu peso.'); },
  saltar() { E.saltada = true; E.ajuste ??= 0; guardar(); pintar(true); },
  quitar() { const m = metaDe(ctx.c, plan()), it = ctx.x.items.filter((_, i) => i !== ctx.i); ctx.modo = 'quitar'; aplicar(it.length ? M.ajustar(it, m, db) : { items: [] }); },
  soltar() { const it = ctx.x.items.map((x, i) => i === ctx.i ? { id: x.id, base: x.g } : x); aplicar(M.ajustar(it, metaDe(ctx.c, plan()), db)); },
  volver: () => ctx.modo === 'cambiar' ? hojaIng(ctx.c, ctx.i) : hojaBuscar(ctx.modo, ctx.c), igual: () => aplicar(ctx.r),
  propia() { const c = ctx.c; fijarPlato(dia, c, { nombre: 'Mi comida', items: [] }); pintar(); hojaBuscar('mas', c); },
  exportar() { const u = URL.createObjectURL(new Blob([JSON.stringify(E)], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = `mi-menu-${hoy()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); },
  importar: () => $('#archivo').click(), si: () => { const f = ctx.fn; cerrar(); f(); },
  borrar: () => preguntar('¿Borrar todos tus datos?', 'Se borran tu peso, tus comidas y tus cambios. No se puede deshacer.', 'Sí, borrar todo', () => { localStorage.removeItem(CLAVE); E = leer(); vista = 'hoy'; pintar(true); }),
};
document.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset, enH = H.contains(b);
  if (b.id === 'bajon') { const h = new Date().toLocaleTimeString('es-CO', { hour: 'numeric', minute: '2-digit' }); (reg(hoy()).bajones ??= []).push(h); guardar(); b.textContent = `Anotado, ${h}`; b.disabled = true; setTimeout(() => { b.textContent = 'Bajón de azúcar'; b.disabled = false; }, 2500); if (vista === 'progreso') pintar(); return; }
  if (d.qb) { const [f, i] = d.qb.split(':'); reg(f).bajones.splice(+i, 1); guardar(); return pintar(); }
  if (d.f !== undefined) { const z = b.closest('.chips').scrollLeft; ctx.fu = d.f; platosRes(); $('#pch').firstChild.scrollLeft = z; return; }
  if (d.a) return A[d.a](); if (d.v) { vista = d.v; if (vista === 'hoy') dia = hoy(); return pintar(true); }
  if (d.dia) { dia = mover(dia, +d.dia); return pintar(); }
  if (d.ing) { const [c, i] = d.ing.split(':'); return hojaIng(c, +i); } if (d.otra) return hojaPlatos(d.otra); if (d.mas) return hojaBuscar('mas', d.mas);
  if (d.plato) { fijarPlato(dia, ctx.c, { plato: d.plato, items: itemsDe(plato(d.plato)) }); cerrar(); return pintar(); }
  if (d.orig) { delete reg(dia).platos[d.orig]; guardar(); return pintar(); }
  if (d.comi) { const x = comidaDe(dia, d.comi, plan()); (reg(dia).comidas ??= {})[d.comi] = { kcal: x.total.kcal, items: x.items.map(({ id, g }) => ({ id, g })) }; guardar(); return pintar(); }
  if (d.salto) { (reg(dia).comidas ??= {})[d.salto] = { kcal: 0, saltada: true }; guardar(); pintar(); return avisar('Anotado. Con hipoglicemia es mejor no saltarse comidas.'); }
  if (d.des) { delete reg(dia).comidas[d.des]; guardar(); return pintar(); }
  if (d.qe) { reg(dia).extras.splice(+d.qe, 1); guardar(); return pintar(); }
  if (d.g !== undefined || d.o) { const f = enH ? ctx.f : filtro; if (d.o) f.orden = d.o; else f.grupo = d.g || null; const z = b.closest('.chips').scrollLeft, k = enH ? '#hch' : '#ch'; $(k).innerHTML = chips(f.grupo, f.orden); $(k).firstChild.scrollLeft = z; return enH ? hojaRes() : resultados(); }
  if (d.al) return elegir(+d.al); });
let tq; document.addEventListener('input', ev => { const t = ev.target;
  if (t.id === 'q') { filtro.q = t.value; clearTimeout(tq); tq = setTimeout(resultados, 120); }
  if (t.id === 'pq') { ctx.q = t.value; platosRes(); }
  if (t.id === 'hq') { ctx.f.q = t.value; if (t.value.length > 1 && ctx.f.grupo) { ctx.f.grupo = null; $('#hch').innerHTML = chips(null, ctx.f.orden); } clearTimeout(tq); tq = setTimeout(() => ctx && hojaRes(), 160); }
  if (t.id === 'ajuste') { E.ajuste = Math.abs(+t.value) <= 1 ? 0 : +t.value; const P = plan(); $('#obj').textContent = textoMeta(P.m.pct, P.m, P.mant.kcal); $('.gran b').textContent = n0(P.m.kcal); t.setAttribute('aria-valuetext', $('#obj').textContent); } });
document.addEventListener('change', async ev => { const t = ev.target; if (t.id === 'ajuste') { guardar(); pintar(); $('#ajuste')?.focus({ preventScroll: true }); }
  if (t.id === 'archivo' && t.files[0]) { try { const x = JSON.parse(await t.files[0].text()); if (!valido(x) || !x.perfil) throw 0; preguntar('¿Recuperar esta copia?', 'Reemplaza lo que hay ahora en este celular.', 'Sí, recuperar', () => { E = x; guardar(); vista = 'hoy'; pintar(true); }); } catch { avisar('Ese archivo no es una copia de Mi menú.'); } t.value = ''; } });
document.addEventListener('submit', ev => { ev.preventDefault(); const f = ev.target.id, v = i => num($('#' + i).value);
  if (f === 'perfil') { for (const i of ['edad', 'talla', 'peso']) { const el = $('#' + i); let x = num(el.value); if (i === 'talla' && x > 1 && x < 2.3) el.value = x = Math.round(x * 100); if (!(x >= +el.dataset.min && x <= +el.dataset.max)) { $('#err').textContent = `Revisa ${{ edad: 'la edad', talla: 'la estatura', peso: 'el peso' }[i]}: debe estar entre ${el.dataset.min} y ${el.dataset.max}.`; return el.focus(); } }
    const nuevo = !E.perfil; E.perfil = { edad: v('edad'), talla: v('talla'), peso: v('peso'), sexo: $('#sexo').value, actividad: $('#actividad').value, riesgo: $('#riesgo').checked };
    if (nuevo) { E.inicio = hoy(); reg(hoy()).peso = E.perfil.peso; navigator.storage?.persist?.().catch(() => { }); } guardar(); vista = 'hoy'; pintar(true); if (!nuevo) avisar('Datos guardados.'); }
  if (f === 'pesar') { const x = v('pesodia'); if (!(x >= 35 && x <= 220)) return avisar('Escribe tu peso en kilos, por ejemplo 65,4.'); reg(dia).peso = x; guardar(); pintar(); avisar('Peso anotado.'); }
  if (f === 'gramos') { const g = Math.round(v('gr')); if (!(g > 0 && g <= 1000)) return avisar('Escribe los gramos con un número.'); const it = ctx.x.items.map((x, i) => i === ctx.i ? { id: x.id, base: g, fijo: true } : x); aplicar(M.ajustar(it, metaDe(ctx.c, plan()), db)); }
  if (f === 'fextra') { const g = Math.round(v('ge')); if (!(g > 0 && g <= 3000)) return; const a = db.get(ctx.ex); (reg(dia).extras ??= []).push({ id: a.id, nombre: a.nombre, g, kcal: a.kcal * g / 100 }); guardar(); cerrar(); pintar(); avisar('Anotado.'); } });
let ult = hoy(); document.addEventListener('visibilitychange', () => { if (!document.hidden && hoy() !== ult) { if (dia === ult) dia = hoy(); ult = hoy(); if (E.perfil && !H.open) pintar(); } });

// ---------- Inicio ----------
try { const r = await fetch('data/alimentos.json'); if (!r.ok) throw 0; ({ lista, db } = M.preparar(await r.json())); pintar(); }
catch (e) { console.error(e); $('#vista').innerHTML = '<p class="carga">No pude cargar los alimentos. Conéctate a internet y vuelve a abrir la app.</p>'; }
if ('serviceWorker' in navigator) { const r = await navigator.serviceWorker.register('sw.js').catch(() => null);
  if (r) { const listo = w => avisar('Hay una versión nueva.', 'Actualizar', () => w.postMessage('ya')); if (r.waiting && navigator.serviceWorker.controller) listo(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing; w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) listo(w); }); });
    let ya = !navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (ya) { ya = false; return; } location.reload(); }); } }
