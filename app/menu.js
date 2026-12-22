import { EXTRA } from './biblioteca.js';
// Platos propuestos. Gramos base para ~1750 kcal; el motor los ajusta a la meta de cada persona.
// Ninguno lleva cebolla, hogao ni sofrito con cebolla.
const AJO = [169230, 3], CIL = [169997, 3], LIM = [168156, 10], CAN = [171320, 1];
const ACE = g => [171413, g];
const p = (id, nombre, prep, ...ing) => ({ id, nombre, prep, ing });
export const PLATOS = {
  desayuno: [
    p('d1', 'Pericos con tomate, ñame y papaya', 'Revuelve los huevos con tomate y pimentón. Sirve con el ñame cocido y la ricota y termina con aguacate y papaya.',
      [172187, 100], [170457, 100], [170108, 40], [170072, 90], [169926, 120], [171707, 30], [171248, 40]),
    p('d2', 'Avena con canela y fresas, con huevo y ricota', 'Cocina la avena en agua, agrega la leche y la canela, sin azúcar. Pon encima las fresas. Come aparte el huevo con la ricota y el aguacate.',
      [173905, 220], [170872, 130], [167762, 120], [173424, 75], [171707, 25], [171248, 60], CAN),
    p('d3', 'Cayeye liviano con huevo y ensalada', 'Maja el plátano verde cocido con un poco de su agua y la ricota. Acompaña con huevo, aguacate, tomate y pepino.',
      [168216, 110], [171248, 60], [173424, 75], [170457, 120], [168409, 100], [171707, 30]),
    p('d4', 'Mazorca con huevo, aguacate y ensalada', 'Cocina la mazorca. Sirve con huevo revuelto, yogur natural, aguacate y mucho tomate y pepino.',
      [169999, 140], [172187, 100], [171707, 30], [171284, 100], [170457, 120], [168409, 120]),
    p('d5', 'Omelette de espinaca con batata', 'Haz el omelette con el huevo, las claras y la espinaca. Acompaña con batata cocida, ricota, aguacate y guayaba.',
      [172187, 80], [172183, 66], [168462, 60], [168484, 130], [173044, 70], [171707, 30], [171248, 30], ACE(3)),
    p('d6', 'Bowl de yogur con guayaba, fresas y avena', 'Mezcla el yogur con la avena cocida y fría y la ricota. Agrega la guayaba en trozos y las fresas.',
      [171284, 190], [173044, 90], [167762, 100], [173905, 90], [171248, 80]),
    p('d7', 'Revuelto costeño con habichuela y plátano verde', 'Saltea habichuela, zanahoria y pimentón. Agrega el huevo y sirve con plátano verde cocido, ricota y aguacate.',
      [172187, 110], [169141, 80], [170394, 50], [170108, 40], [168216, 85], [171707, 30], [171248, 40]),
  ],
  merienda: [
    p('m1', 'Guayaba con ricota', 'Una guayaba en cascos con ricota.', [173044, 150], [171248, 65]),
    p('m2', 'Yogur con ricota y fresas', 'Yogur natural sin azúcar con ricota y fresas picadas.', [171284, 170], [167762, 140], [171248, 40]),
    p('m3', 'Bastones de verdura con dip de garbanzo', 'Machaca los garbanzos y la ricota con limón y ajo. Come con la zanahoria y el pepino.',
      [173757, 65], [171248, 45], [170393, 60], [168409, 150], LIM),
    p('m4', 'Huevo cocido con ensalada de aguacate', 'Huevo cocido con pepino, tomate, aguacate y limón.', [173424, 75], [171707, 40], [168409, 150], [170457, 120], LIM),
    p('m5', 'Manzana con ricota y canela', 'La manzana en tajadas con ricota y canela.', [171688, 110], [171248, 90], CAN),
    p('m6', 'Papaya con yogur y ricota', 'Papaya en cubos con yogur natural y ricota.', [169926, 130], [171284, 110], [171248, 50]),
    p('m7', 'Mandarina y huevo cocido con pepino', 'La mandarina entera, no en jugo, con huevo y pepino.', [169105, 120], [173424, 80], [168409, 120]),
    p('m8', 'Rollitos de pepino con ricota y aguacate', 'Corta el pepino en láminas largas y rellénalas con ricota, aguacate y tomate.', [168409, 200], [171248, 65], [171707, 60], [170457, 80]),
    p('m9', 'Fresas con ricota y canela', 'Mezcla la ricota con canela y sirve sobre las fresas.', [167762, 200], [171248, 95], CAN),
    p('m10', 'Ensalada de pepino, aguacate y atún', 'Mezcla todo con limón y cilantro.', [173709, 40], [168409, 200], [171707, 90], [170457, 100], LIM),
    p('m11', 'Mazorca pequeña con ricota y tomate', 'Mazorca cocida con ricota, tomate y limón.', [169999, 85], [171248, 60], [170457, 120], LIM),
    p('m12', 'Leche tibia con canela y huevo cocido', 'Calienta la leche con canela, sin azúcar. Acompaña con el huevo y las fresas.', [170872, 190], [173424, 65], [167762, 90], CAN),
  ],
  almuerzo: [
    p('a1', 'Mojarra asada con ñame y ensalada grande', 'Adoba la mojarra con ajo, limón y cilantro y ásala. Sirve con ñame y mucha ensalada. Acompaña con aguacate. Báñala con salsa de yogur y limón.',
      [175177, 110], [170072, 145], [169249, 70], [170457, 150], [168409, 120], [171707, 40], [171284, 130], ACE(7), AJO, LIM),
    p('a2', 'Sancocho de pollo cargado de verdura', 'Cocina el pollo con ajo, cilantro y pimentón. Agrega ahuyama, plátano verde, zanahoria y habichuela. Acompaña con aguacate. Sirve con una cucharada grande de yogur natural.',
      [171478, 95], [170526, 200], [168216, 90], [170394, 80], [169141, 80], [171707, 50], [171284, 110], ACE(7), AJO, CIL),
    p('a3', 'Guandul guisado con cerdo y repollo', 'Guisa el guandul con ajo, tomate y pimentón. Sirve con lomo de cerdo y ensalada de repollo y zanahoria. Acompaña con aguacate. Sirve con yogur natural.',
      [170517, 180], [168250, 75], [169975, 120], [170393, 50], [170457, 100], [171707, 35], [171284, 80], ACE(7), AJO, LIM),
    p('a4', 'Pechuga con boronía y fríjol', 'Maja la berenjena cocida con un trozo de plátano verde, ajo y aceite. Sirve con pollo, fríjol, tomate y aguacate.',
      [171477, 65], [169229, 200], [168216, 55], [175194, 90], [170457, 120], [171707, 40], ACE(7), AJO),
    p('a5', 'Lentejas con verduras y huevo', 'Guisa las lentejas con ajo, tomate, zanahoria y ahuyama. Sirve con huevo y aguacate. Sirve con yogur natural.',
      [172421, 215], [173424, 75], [170526, 150], [170394, 60], [170457, 100], [171707, 40], [171284, 130], ACE(7), AJO, CIL),
    p('a6', 'Arroz de camarón con más verdura que arroz', 'Saltea camarón, pimentón, habichuela, zanahoria y calabacín con ajo. Mezcla con garbanzos en lugar de arroz. Acompaña con aguacate.',
      [175180, 110], [173757, 125], [170108, 80], [169141, 100], [170394, 60], [169292, 120], [171707, 50], ACE(7), AJO),
    p('a7', 'Carne molida magra con batata y habichuela', 'Guisa la carne con ajo, tomate y pimentón. Acompaña con batata y habichuela. Acompaña con aguacate. Sirve con salsa de yogur y ajo.',
      [173114, 90], [168484, 190], [169141, 140], [170457, 120], [170427, 60], [171707, 50], [171284, 110], ACE(7), AJO),
    p('a8', 'Sierra asada con fríjol cabecita negra', 'Asa la sierra con limón y ajo. Sirve con ensalada fría de fríjol cabecita negra, tomate y cilantro. Acompaña con aguacate.',
      [173674, 100], [168526, 170], [170457, 150], [168409, 120], [169249, 50], [171707, 35], ACE(7), AJO, LIM, CIL),
  ],
  cena: [
    p('c1', 'Crema de ahuyama con pollo desmechado', 'Licúa la ahuyama cocida con ajo y un poco de yogur. Agrega el pollo, la ricota y el aguacate. Acompaña con batata.',
      [170526, 330], [171478, 65], [171248, 40], [170886, 60], [168484, 100], [171707, 20], ACE(7), AJO),
    p('c2', 'Ensalada grande de atún y garbanzos', 'Mezcla todo con huevo cocido en un plato hondo con limón, aguacate y aceite.',
      [173709, 60], [173424, 50], [173757, 95], [169249, 80], [170457, 150], [168409, 150], [171707, 30], ACE(7), LIM),
    p('c3', 'Sopa de lentejas y verduras', 'Cocina las lentejas con ajo, zanahoria, calabacín y espinaca. Termina con huevo cocido, ricota y aguacate.',
      [172421, 180], [169292, 150], [170394, 70], [168462, 50], [171248, 40], [173424, 40], [171707, 30], ACE(7), AJO),
    p('c4', 'Berenjena gratinada con carne magra', 'Alterna la berenjena con carne guisada en tomate y cubre con ricota. Sirve con batata y aguacate.',
      [169229, 270], [173114, 65], [170457, 150], [171248, 45], [168484, 100], [171707, 30], ACE(7), AJO),
    p('c5', 'Wok de pollo con repollo y brócoli', 'Saltea el pollo con ajo. Agrega repollo, brócoli y zanahoria a fuego alto y termina con el huevo revuelto. Sirve con ñame y aguacate.',
      [171477, 50], [172187, 50], [169975, 150], [169967, 130], [170394, 60], [171707, 35], [170072, 100], ACE(7), AJO),
    p('c6', 'Pescado al limón con coliflor y ñame', 'Asa el pescado con limón y ajo. Sirve con coliflor, ñame y ensalada de tomate. Acompaña con aguacate.',
      [173699, 90], [170397, 200], [170072, 110], [170457, 120], [171707, 35], ACE(7), AJO, LIM),
    p('c7', 'Tortilla de calabacín y fríjol negro', 'Haz una tortilla con huevo y calabacín. Acompaña con fríjol negro, ensalada y aguacate.',
      [172187, 60], [169292, 200], [173735, 100], [170457, 120], [169249, 50], [171707, 40], ACE(7)),
    p('c8', 'Jaiba guisada con verduras y batata', 'Guisa la jaiba con ajo, tomate y pimentón. Sirve con batata y candia. Acompaña con aguacate.',
      [174205, 100], [170457, 150], [170108, 80], [169261, 120], [168484, 170], [171707, 40], ACE(7), AJO, CIL),
  ],
};
for (const t in EXTRA) PLATOS[t].push(...EXTRA[t]);
export const SEMANA = [ // lunes a domingo: desayuno, media, almuerzo, tarde, cena
  ['d1', 'm2', 'a1', 'm6', 'c3'], ['d2', 'm3', 'a2', 'm1', 'c2'], ['d5', 'm7', 'a3', 'm9', 'c1'], ['d6', 'm12', 'a4', 'm5', 'c6'],
  ['d4', 'm2', 'a5', 'm11', 'c5'], ['d3', 'm7', 'a6', 'm6', 'c4'], ['d7', 'm1', 'a7', 'm12', 'c7'],
];
export const tipoPlato = comida => comida === 'media' || comida === 'tarde' ? 'merienda' : comida;
/** Todas las comidas por grupos: primero las de esa hora del día. */
const ORDEN = { desayuno: ['desayuno', 'merienda', 'cena', 'almuerzo'], merienda: ['merienda', 'desayuno', 'cena', 'almuerzo'], almuerzo: ['almuerzo', 'cena', 'desayuno', 'merienda'], cena: ['cena', 'almuerzo', 'desayuno', 'merienda'] };
export const grupos = c => ORDEN[tipoPlato(c)].map(t => [t, PLATOS[t]]);
export const opciones = c => PLATOS[tipoPlato(c)];
export const plato = id => Object.values(PLATOS).flat().find(x => x.id === id);
export const itemsDe = pl => pl.ing.map(([id, base]) => ({ id, base }));
