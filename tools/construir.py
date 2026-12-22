"""Crea app/data/alimentos.json a partir de USDA SR Legacy + traducciones + locales.tsv"""
import sys, json, glob, re
from comun import cargar
R = 'tools/'
T = {}
for p in sorted(glob.glob(R+'cache/es*.tsv')):
    for l in open(p, encoding='utf8'):
        a = l.rstrip('\n').split('\t')
        if len(a) >= 2 and a[1].strip(): T[a[0]] = a[1].strip()
LOC = {}
for l in open(R+'locales.tsv', encoding='utf8'):
    if l.startswith('#') or not l.strip(): continue
    c = l.rstrip('\n').split('\t'); LOC[int(c[0])] = c
CAT = {'Beef Products':'P','Pork Products':'P','Poultry Products':'P','Lamb, Veal, and Game Products':'P','Finfish and Shellfish Products':'P','Sausages and Luncheon Meats':'P',
 'Dairy and Egg Products':'D','Fruits and Fruit Juices':'F','Legumes and Legume Products':'L','Cereal Grains and Pasta':'H','Baked Products':'H','Breakfast Cereals':'H',
 'Fats and Oils':'G','Nut and Seed Products':'N','Spices and Herbs':'X','Beverages':'B','Soups, Sauces, and Gravies':'S','Sweets':'S','Snacks':'S','Fast Foods':'S','Meals, Entrees, and Side Dishes':'S'}
def grupo(f, cd):
    c, e = f['cat'], f['en'].lower()
    if c == 'Vegetables and Vegetable Products': return 'V' if f['kcal'] <= 65 and cd <= 11 else 'H' if cd > 10 else 'S'
    if c == 'Dairy and Egg Products' and e.startswith('egg'): return 'P'
    if c == 'Fruits and Fruit Juices' and re.search(r'juice|nectar', e) and not re.search(r'juice pack|packed', e): return 'B'
    if c == 'Fruits and Fruit Juices' and 'avocado' in e: return 'G'
    if c == 'Legumes and Legume Products' and re.search(r'peanut', e): return 'N'
    if c == 'Legumes and Legume Products' and re.search(r'tofu|bacon|burger|sausage|meat', e): return 'P'
    return CAT[c]
def rapido(f, g, cd):
    a, fi, e = f.get('a'), f.get('f') or 0, f['en'].lower()
    if g == 'B': return cd >= 5 and (a is None or a >= 4)
    if g in 'PLDNGX' : return a is not None and a >= 25
    if a is not None and a >= 25: return True
    if re.search(r'potato(es)?,|cassava', e) and 'sweet' not in e: return True
    if g in 'HS' and cd >= 15 and fi < cd * .1 and not re.search(r'pasta|spaghetti|macaroni|barley|bulgur|quinoa', e): return True
    return False
# Medidas caseras de USDA que se pueden traducir sin duda. Gramos por UNA unidad.
UNI = [(r'^cups?\b(?!.*(package|yield))', 'taza'), (r'^(tbsp|tablespoons?)\b', 'cucharada'), (r'^(tsp|teaspoons?)\b', 'cucharadita'), (r'^slices?\b(?!.*(thin|large|oz))', 'tajada'),
 (r'^fillet', 'filete'), (r'^cookies?\b', 'galleta'), (r'^crackers?\b', 'galleta'), (r'^(medium|fruit)\b', 'unidad mediana'), (r'^large\b', 'unidad grande'), (r'^small\b', 'unidad pequeña'), (r'^tortilla', 'tortilla'), (r'^patty', 'torta'), (r'^link', 'salchicha'), (r'^pieces?$', 'pedazo'), (r'^bar\b', 'barra')]
def medidas(d):
    import csv
    R = {}
    for r in csv.DictReader(open(d+'/food_portion.csv', encoding='utf8')):
        try: g = float(r['gram_weight']) / float(r['amount'] or 1)
        except (ValueError, ZeroDivisionError): continue
        for rx, t in UNI:
            if re.search(rx, r['modifier'].lower()):
                L = R.setdefault(int(r['fdc_id']), {})
                if .5 <= g <= 600: L.setdefault(t, round(g, 1))
                break
    return R
MED = medidas(sys.argv[1])
out, falt = [], set()
for f in cargar(sys.argv[1]):
    cd = max(0, f['c'] - (f.get('f') or 0)); g = grupo(f, cd); loc = LOC.pop(f['id'], None)
    seg = []
    for s in f['seg']:
        if s not in T: falt.add(s)
        seg.append(T.get(s, s))
    nom = ', '.join(seg); nom = nom[:1].upper() + nom[1:]
    az = f.get('a')
    if az is None and f['c'] <= .5: az = 0  # sin carbohidratos no puede haber azúcar
    rap = rapido(f, g, cd); mx = mg = None; med = alias = ''
    if loc:
        alias = loc[2] + ' | ' + nom; nom, g, rap = loc[1], loc[3], loc[4] == '1'
        mx = float(loc[5]) if loc[5] else None; mg = float(loc[6]); med = loc[7]
    ms = [[t, g_] for t, g_ in MED.get(f['id'], {}).items() if t != med]
    if med: ms = [[med, mg]] + [m for m in ms if not (m[0].startswith('unidad') and med not in ('taza', 'cucharada', 'cucharadita'))]
    elif ms: med, mg = ms[0]
    out.append([f['id'], nom, f['en'], alias, g, f['kcal'], f['p'], f['g'], f['c'], f.get('f'), az, int(rap), int(bool(loc)), mx, mg, med, ms[:3]])
print(len(out), 'alimentos;', sum(o[10] is None for o in out), 'sin dato de azúcar;', len(falt), 'segmentos sin traducir; locales no hallados:', list(LOC))
campos = ['id','nombre','en','alias','grupo','kcal','p','g','c','f','a','rapido','local','max','medG','med','meds']
json.dump({'fuente':'USDA FoodData Central, SR Legacy (abril 2018), CC0','campos':campos,'filas':out}, open('app/data/alimentos.json','w',encoding='utf8'), ensure_ascii=False, separators=(',',':'))
