// Biblioteca de platos. Formato: nombre | preparación | código gramos, ...
// Los gramos son la base: el motor los ajusta a la meta de cada persona. Sin cebolla.
export const COD = { HR: 172187, HC: 173424, CL: 172183, PP: 171477, PD: 171478, PV: 174516, MJ: 175177, PA: 173699, LI: 175124, SI: 173674, BA: 173714, AT: 173709, CM: 175180, JA: 174205, CE: 168250, CR: 173114,
  RI: 171248, RQ: 173417, YE: 171284, YG: 170903, LB: 170872, KF: 170904, NA: 170072, PL: 168216, BT: 168484, MZ: 169999, AV: 173905, QN: 168917, LN: 172421, FR: 175194, FN: 173735, GU: 170517, CN: 168526, GA: 173757,
  AH: 170526, CB: 169292, ZA: 170393, ZC: 170394, PE: 168409, LE: 169249, RE: 169975, TO: 170457, PI: 170108, PG: 170427, BE: 169229, HA: 169141, BR: 169967, CO: 170397, CA: 169261, CI: 170403, ES: 168462, RM: 169146,
  AG: 171707, AC: 171413, PY: 169926, GY: 173044, GB: 167761, NJ: 169097, MD: 169105, BN: 173944, FS: 167762, MA: 171688, MG: 169910, MC: 169108, AJ: 169230, CT: 169997, LM: 168156, CN2: 171320 };
const T = {
desayuno: `
Huevos con ahuyama y plátano verde|Saltea la ahuyama cocida con pimentón, agrega el huevo y sirve con plátano verde y aguacate.|HR 110, AH 150, PI 40, PL 90, AG 40
Ñame majado con huevo y ensalada|Maja el ñame cocido con un poco de su agua. Sirve con huevo, tomate, pepino y aguacate.|NA 130, HC 100, TO 120, PE 100, AG 45
Batata con huevo y espinaca|Saltea la espinaca con ajo, agrega el huevo y sirve con batata cocida y aguacate.|BT 170, HR 110, ES 70, AG 45, AJ 2
Mazorca con requesón, tomate y aguacate|Desgrana la mazorca y mézclala con tomate, aguacate y limón. Sirve con requesón y huevo.|MZ 140, RQ 80, HC 50, TO 130, AG 60, LM 8
Arepitas de plátano verde con huevo|Maja el plátano verde cocido, forma arepitas y dóralas en sartén. Sirve con huevo y ensalada. Acompaña con aguacate.|PL 125, HR 100, TO 100, PE 100, AG 45, AC 3
Avena con guayaba y huevo cocido|Cocina la avena con canela, agrega la leche y la guayaba en trozos. Come aparte el huevo y el aguacate.|AV 190, LB 120, GY 90, HC 80, AG 40, CN2 1
Avena con manzana y ricota|Cocina la avena con la manzana picada y canela. Pon encima la ricota.|AV 210, LB 120, MA 80, RI 95, CN2 1
Yogur con papaya, avena fría y ricota|Mezcla el yogur con la avena fría. Agrega papaya y ricota. Come aparte el aguacate.|YE 130, AV 130, PY 120, RI 50, AG 70
Omelette de calabacín y tomate con ñame|Haz el omelette con calabacín y tomate. Sirve con ñame cocido y aguacate.|HR 110, CB 120, TO 80, NA 120, AG 45, AC 3
Omelette de brócoli con mazorca|Haz el omelette con brócoli picado. Sirve con mazorca y aguacate.|HR 110, BR 100, MZ 125, AG 45, AC 3
Huevos en salsa de tomate con plátano verde|Cocina el tomate con ajo y pimentón, rompe los huevos encima y tapa. Sirve con plátano verde. Acompaña con aguacate.|HC 110, TO 200, PI 60, PL 100, AG 40, AJ 3, AC 3
Fríjol negro con huevo y aguacate|Calienta el fríjol con ajo y cilantro. Sirve con huevo, tomate y aguacate.|FN 130, HR 90, TO 130, AG 60, AJ 2, CT 3
Pollo desmechado con ñame y tomate|Saltea el pollo con tomate, pimentón y ajo. Sirve con ñame y aguacate.|PD 60, TO 130, PI 50, NA 140, AG 70, AC 3, AJ 2
Atún con tomate y plátano verde|Mezcla el atún con tomate, pimentón y limón. Sirve con plátano verde y aguacate.|AT 70, TO 130, PI 50, PL 120, AG 70, LM 8
Revuelto de claras y huevo con batata|Revuelve las claras y el huevo con habichuela y zanahoria. Sirve con batata y aguacate.|HR 70, CL 60, HA 80, ZC 40, BT 150, AG 65, AC 3
Ensalada de fruta con requesón y huevo|Mezcla papaya, fresas y guayaba con requesón. Come aparte el huevo con aguacate.|PY 130, FS 120, GY 70, RQ 90, HC 80, AG 45
Berenjena guisada con huevo|Guisa la berenjena con tomate y ajo, agrega el huevo y sirve con plátano verde. Acompaña con aguacate.|BE 170, TO 120, HR 110, PL 85, AG 40, AJ 3, AC 3
Crema tibia de ahuyama con huevo y mazorca|Licúa la ahuyama con leche y sirve con huevo y mazorca. Acompaña con aguacate.|AH 220, LB 80, HC 90, MZ 90, AG 45
Mojarra con ñame y ensalada de mañana|Asa una porción pequeña de mojarra con limón. Sirve con ñame, tomate y aguacate.|MJ 65, NA 140, TO 130, PE 80, AG 70, LM 8, AC 3`,
merienda: `
Guayaba con yogur y ricota|Guayaba en trozos con yogur natural y ricota.|GY 90, YE 120, RI 45
Mango con requesón|Mango en cubos con requesón y aguacate.|MG 90, RQ 75, AG 60
Naranja y huevo cocido|La naranja entera, no en jugo, con huevo y aguacate.|NJ 120, HC 55, AG 45
Papaya con ricota y limón|Papaya en cubos con ricota y gotas de limón.|PY 160, RI 85, LM 5
Kéfir con fresas y ricota|Mezcla el kéfir con fresas picadas y ricota.|KF 160, FS 120, RI 60
Yogur griego con guayaba y aguacate|Licúa el yogur con guayaba y aguacate, sin azúcar.|YG 80, GY 100, AG 60
Maracuyá con yogur|Mezcla la pulpa de maracuyá con yogur y ricota, sin azúcar.|MC 70, YE 100, RI 55
Guineo pequeño con ricota|Medio guineo en rodajas con ricota y canela.|BN 50, RI 100, CN2 1
Aguacate relleno de camarón|Rellena el aguacate con camarón, tomate, pepino y limón.|AG 70, CM 35, TO 120, PE 80, LM 8
Aguacate relleno de pollo|Mezcla el pollo con tomate, pimentón y limón, y sírvelo sobre el aguacate.|AG 70, PD 30, TO 120, PI 50, LM 8
Aguacate con tomate y requesón|Aguacate en tajadas con tomate y requesón.|AG 70, TO 150, RQ 65
Dip de fríjol con zanahoria|Machaca el fríjol con ajo y limón. Come con bastones de zanahoria y pepino. Acompaña con aguacate.|FR 65, AG 50, ZA 60, PE 150, AJ 2, LM 8
Dip de berenjena con pimentón|Maja la berenjena asada con ajo, limón y ricota. Come con bastones de pimentón y pepino. Acompaña con aguacate.|BE 150, RI 60, AG 45, PI 80, PE 100, AJ 2, LM 8
Dip de aguacate con pepino y huevo|Maja el aguacate con limón y cilantro. Come con pepino y huevo.|AG 70, PE 200, HC 50, LM 8, CT 2
Ensalada fresca de garbanzo|Garbanzos con pepino, tomate, aguacate y limón.|GA 70, PE 130, TO 120, AG 50, LM 8
Ensalada de fríjol cabecita negra|Fríjol con tomate, pimentón, aguacate y limón.|CN 95, TO 100, PI 50, AG 60, LM 8
Ensalada de atún y repollo|Atún con repollo, zanahoria, aguacate y limón.|AT 40, RE 100, ZA 40, AG 70, LM 8
Tomates rellenos de ricota|Rellena los tomates con ricota, aguacate y cilantro.|TO 200, RI 75, AG 45, CT 2
Rollitos de lechuga con pollo|Envuelve pollo, zanahoria y aguacate en hojas de lechuga.|LE 60, PD 35, ZA 60, AG 70
Rollitos de lechuga con huevo|Envuelve huevo, tomate y aguacate en hojas de lechuga.|LE 60, HC 55, TO 100, AG 65
Batata tibia con ricota y canela|Batata cocida con ricota y canela.|BT 90, RI 90, CN2 1
Ñame con huevo y tomate|Un trozo pequeño de ñame con huevo, tomate y aguacate.|NA 45, HC 60, TO 120, AG 35
Crema fría de pepino y aguacate|Licúa pepino, aguacate, yogur y limón. Sirve fría con huevo.|PE 200, AG 70, YE 90, HC 30, LM 8
Tacita de crema de ahuyama con huevo|Una taza de crema de ahuyama con huevo picado. Acompaña con aguacate.|AH 180, LB 60, HC 65, AG 25
Tacita de sopa de lentejas|Una taza de lentejas con zanahoria, tomate y aguacate.|LN 90, ZC 40, TO 60, AG 60, AJ 2
Brócoli con huevo y aguacate|Brócoli al vapor con huevo, aguacate y limón.|BR 130, HC 55, AG 45, LM 8
Fresas con yogur griego y aguacate|Yogur con fresas. Come aparte el aguacate con limón.|FS 150, YG 90, AG 65
Manzana con yogur y ricota|Manzana picada con yogur, ricota y canela.|MA 80, YE 100, RI 60, CN2 1`,
almuerzo: `
Pargo asado con plátano verde y ensalada|Asa el pargo con ajo y limón. Sirve con plátano verde y ensalada. Acompaña con aguacate.|PA 90, PL 155, LE 70, TO 150, PE 120, AG 50, AC 7, AJ 3, LM 10
Bagre guisado con ñame|Guisa el bagre con tomate, pimentón y ajo. Sirve con ñame y ensalada. Acompaña con aguacate.|BA 110, TO 170, PI 60, NA 170, LE 60, AG 45, AC 7, AJ 3
Lisa asada con guandul|Asa la lisa con limón. Sirve con guandul guisado y ensalada de repollo. Acompaña con aguacate.|LI 65, GU 190, RE 120, TO 120, AG 45, AC 7, AJ 3, LM 10
Sancocho de pescado|Cocina el pescado con ñame, plátano verde, ahuyama, ajo y cilantro. Acompaña con aguacate.|PA 90, NA 90, PL 80, AH 180, ZC 60, AG 50, AC 7, AJ 3, CT 4
Sancocho de guandul|Cocina el guandul con cerdo magro, ahuyama, plátano verde y cilantro. Acompaña con aguacate.|GU 155, CE 55, AH 180, PL 65, ZC 50, AG 45, AC 7, AJ 3, CT 4
Pollo guisado con ahuyama y ñame|Guisa el pollo con ajo, tomate y pimentón. Sirve con ahuyama y ñame. Acompaña con aguacate.|PD 75, AH 200, NA 135, TO 120, PI 50, AG 50, AC 7, AJ 3
Pechuga con lentejas y ensalada|Sirve la pechuga asada con lentejas guisadas, plátano verde y ensalada. Acompaña con aguacate.|PP 35, LN 145, PL 90, LE 60, TO 130, PE 80, AG 50, AC 7, AJ 2
Pechuga con mazorca y repollo|Asa la pechuga. Sirve con mazorca y ensalada de repollo, zanahoria y limón. Acompaña con aguacate.|PP 65, MZ 200, RE 130, ZA 50, TO 100, AG 50, AC 7, LM 10
Pavo con batata y brócoli|Sirve el pavo asado con batata y brócoli salteado con ajo. Acompaña con aguacate. Agrega tomate en rodajas.|PV 65, BT 245, BR 160, TO 100, AG 50, AC 7, AJ 3
Bowl de quinua, pollo y verduras|Mezcla la quinua con verduras y pollo. Aliña con limón. Acompaña con aguacate. Agrega pepino y tomate.|QN 190, PP 55, PI 70, PE 120, TO 120, AG 50, AC 7, LM 10
Bowl de fríjol negro y mazorca|Mezcla fríjol, mazorca, tomate, lechuga y aguacate. Agrega huevo.|FN 155, MZ 100, HC 60, LE 60, TO 150, AG 40, AC 7, LM 10
Fríjoles rojos con carne magra y ensalada|Guisa el fríjol con ajo y ahuyama. Sirve con carne magra, plátano verde y ensalada. Acompaña con aguacate.|FR 125, CR 40, PL 80, AH 130, LE 60, TO 130, AG 45, AC 7, AJ 3
Garbanzos guisados con pollo y espinaca|Guisa los garbanzos con tomate, ajo, pollo y espinaca. Acompaña con aguacate.|GA 170, PD 40, TO 170, ES 70, ZC 50, AG 40, AC 7, AJ 3
Albóndigas magras con ñame|Forma albóndigas de carne magra y cocínalas en salsa de tomate. Sirve con ñame. Acompaña con aguacate.|CR 80, TO 200, NA 170, HA 120, AG 50, AC 7, AJ 3
Carne molida con ahuyama y plátano verde|Guisa la carne con ajo y tomate. Sirve con puré de ahuyama y plátano verde. Acompaña con aguacate.|CR 80, AH 200, PL 100, TO 120, AG 50, AC 7, AJ 3
Lomo de cerdo con batata y repollo|Asa el lomo con ajo y limón. Sirve con batata y ensalada de repollo. Acompaña con aguacate.|CE 75, BT 245, RE 130, ZA 40, TO 100, AG 50, AC 7, AJ 3, LM 10
Lomo de cerdo con fríjol cabecita negra|Sirve el lomo asado con fríjol cabecita negra guisado y ensalada. Acompaña con aguacate.|CE 70, CN 190, TO 150, PE 120, LE 50, AG 50, AC 7, AJ 3
Camarones al ajillo con ñame y calabacín|Saltea los camarones con ajo y calabacín. Sirve con ñame y ensalada. Acompaña con aguacate.|CM 80, CB 180, NA 190, TO 130, AG 50, AC 7, AJ 5, LM 10
Cazuela liviana de mariscos|Cocina camarón, jaiba y pescado en salsa de tomate con yogur al final, en lugar de crema. Sirve con plátano verde y aguacate.|CM 25, JA 25, PA 25, TO 160, PI 50, YE 50, PL 145, AG 50, AC 7, AJ 4
Ceviche costeño de camarón con plátano verde|Mezcla el camarón cocido con tomate, pepino, pimentón y limón. Sirve con plátano verde y aguacate.|CM 70, TO 140, PE 100, PI 50, PL 170, AG 50, LM 20, CT 4
Ensalada tibia de atún, fríjol y mazorca|Mezcla todo con limón y cilantro. Acompaña con aguacate.|AT 65, FR 125, MZ 100, TO 150, LE 60, AG 50, AC 7, LM 10, CT 3
Boronía con huevo y fríjol|Maja la berenjena con plátano verde y ajo. Sirve con huevo y fríjol. Acompaña con aguacate. Agrega tomate picado.|BE 200, PL 65, HC 80, FR 125, TO 120, AG 40, AC 7, AJ 3
Sopa de fríjol cabecita negra con pollo|Cocina el fríjol con ajo, ahuyama, candia y pollo desmechado. Acompaña con aguacate.|CN 190, PD 50, AH 150, CA 80, ZC 40, AG 50, AC 7, AJ 3, CT 3
Sopa de candia con pescado y ñame|Cocina la candia con ñame, ahuyama y ajo. Agrega el pescado al final. Acompaña con aguacate. Agrega tomate al guiso.|CA 160, PA 85, NA 155, AH 130, TO 80, AG 50, AC 7, AJ 3, LM 10`,
cena: `
Crema de calabacín con pollo|Licúa el calabacín con ajo y yogur. Agrega pollo y sirve con batata. Acompaña con aguacate.|CB 300, PD 60, YE 60, BT 125, AG 30, AC 7, AJ 3
Crema de brócoli con huevo|Licúa el brócoli con ajo y leche. Sirve con huevo y ñame. Acompaña con aguacate.|BR 250, LB 100, HC 80, NA 80, AG 20, AC 7, AJ 3
Crema de zanahoria y ahuyama con requesón|Licúa las verduras con ajo. Sirve con requesón y huevo. Acompaña con aguacate.|ZC 130, AH 220, RQ 80, HC 55, AG 30, AC 7, AJ 3
Crema de coliflor con camarón|Licúa la coliflor con ajo y yogur. Pon encima los camarones y sirve con mazorca. Acompaña con aguacate.|CO 280, CM 60, YE 80, MZ 110, AG 40, AC 7, AJ 3
Sopa de pollo con verduras|Cocina el pollo con habichuela, zanahoria, calabacín, mazorca y cilantro. Acompaña con aguacate.|PD 60, HA 100, ZC 60, CB 130, MZ 125, AG 40, AC 7, AJ 3, CT 3
Sopa de pescado con ahuyama|Cocina la ahuyama y el ñame con ajo y cilantro. Agrega el pescado al final. Acompaña con aguacate. Agrega tomate al caldo.|PA 75, AH 250, NA 90, TO 80, AG 40, AC 7, AJ 3, CT 3
Sopa de garbanzo y espinaca|Cocina los garbanzos con ajo, tomate y zanahoria. Agrega espinaca y huevo. Acompaña con aguacate.|GA 125, ES 70, TO 120, ZC 60, HC 60, AG 20, AC 7, AJ 3
Ensalada de pollo y mango|Mezcla lechuga, repollo, pollo y mazorca y un poco de mango. Aliña con limón. Acompaña con aguacate.|LE 60, RE 80, PP 55, MG 90, PE 100, MZ 100, AG 50, AC 7, LM 10
Ensalada de camarón y aguacate|Mezcla el camarón con lechuga, tomate, pepino, mazorca y aguacate.|CM 75, LE 80, TO 150, PE 150, MZ 125, AG 50, AC 7, LM 10
Ensalada de huevo, remolacha y fríjol|Mezcla la remolacha, el fríjol, el huevo y la lechuga con limón. Acompaña con aguacate.|HC 85, RM 90, FR 95, LE 80, PE 120, AG 30, AC 7, LM 10
Ensalada de quinua con atún|Mezcla la quinua con atún, pepino, tomate y limón. Acompaña con aguacate.|QN 155, AT 70, PE 150, TO 150, AG 40, AC 7, LM 10
Ensalada caliente de pescado y habichuela|Mezcla la habichuela tibia con pescado, batata y tomate. Acompaña con aguacate.|LI 70, HA 150, BT 145, TO 130, AG 30, AC 7, LM 10
Tacos de lechuga con carne magra|Guisa la carne con ajo, tomate y fríjol. Sirve en hojas de lechuga con aguacate.|LE 90, CR 55, FN 105, TO 150, PI 50, AG 35, AC 7, AJ 3
Tacos de repollo con pescado|Sirve el pescado asado en hojas de repollo con mango, mazorca y aguacate. Agrega tomate picado.|MJ 70, RE 150, MG 90, TO 120, MZ 65, AG 45, AC 7, LM 10
Tacos de lechuga con pollo y fríjol|Rellena las hojas con pollo, fríjol, tomate y aguacate.|LE 90, PD 50, FR 125, TO 150, PI 50, AG 40, AC 7, LM 10
Omelette de verduras con ensalada|Haz el omelette con espinaca, pimentón y tomate. Sirve con batata y ensalada. Acompaña con aguacate.|HR 120, ES 60, PI 50, TO 100, BT 145, LE 60, AG 20, AC 7
Tortilla de espinaca y ahuyama|Haz la tortilla con la espinaca y la ahuyama en cubos. Sirve con garbanzos y ensalada. Acompaña con aguacate.|HR 100, ES 80, AH 150, GA 75, TO 120, AG 25, AC 7
Pimentones rellenos de carne y quinua|Rellena los pimentones con carne magra, quinua y tomate. Hornea. Acompaña con aguacate.|PI 200, CR 60, QN 100, TO 130, AG 40, AC 7, AJ 3
Calabacines rellenos de atún|Rellena los calabacines con atún, tomate y mazorca. Hornea con ricota. Acompaña con aguacate.|CB 280, AT 50, TO 120, MZ 110, RI 45, AG 30, AC 7, AJ 3
Berenjena con pollo y tomate|Cocina la berenjena con tomate y ajo. Agrega el pollo y sirve con ñame. Acompaña con aguacate.|BE 220, TO 170, PD 60, NA 90, AG 40, AC 7, AJ 3
Pavo con puré de coliflor|Maja la coliflor con ajo y yogur. Sirve con pavo, batata y ensalada. Acompaña con aguacate.|PV 55, CO 250, YE 60, BT 135, TO 120, AG 40, AC 7, AJ 3
Cerdo salteado con repollo y pimentón|Saltea el cerdo con ajo, repollo y pimentón. Sirve con batata. Acompaña con aguacate.|CE 65, RE 170, PI 80, BT 145, AG 30, AC 7, AJ 3
Cidra guisada con pollo|Guisa la cidra con ajo, tomate y pollo. Sirve con plátano verde. Acompaña con aguacate.|CI 220, PD 65, TO 130, PL 95, AG 40, AC 7, AJ 3, CT 3
Bagre al vapor con candia y ñame|Cocina el bagre al vapor con limón. Sirve con candia, tomate y ñame. Acompaña con aguacate.|BA 95, CA 130, TO 130, NA 110, AG 40, AC 7, AJ 3, LM 10
Sierra con ensalada de repollo y mazorca|Asa la sierra con limón. Sirve con mazorca y ensalada. Acompaña con aguacate.|SI 70, RE 130, ZA 50, MZ 135, TO 100, AG 30, AC 7, LM 10`,
};
export const EXTRA = Object.fromEntries(Object.entries(T).map(([t, s]) => [t, s.trim().split('\n').map((l, i) => {
  const [nombre, prep, ing] = l.split('|');
  return { id: `${t[0]}x${i + 1}`, nombre, prep, ing: ing.split(',').map(x => { const [c, g] = x.trim().split(' '); if (!COD[c]) throw Error('código ' + c); return [COD[c], +g]; }) };
})]));
