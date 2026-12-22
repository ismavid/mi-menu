"""Lectura y limpieza de USDA SR Legacy (dominio público, CC0)."""
import csv, re
SKIP = {'Baby Foods', 'American Indian/Alaska Native Foods', 'Restaurant Foods'}
NUT = {'1008': 'kcal', '1003': 'p', '1004': 'g', '1005': 'c', '1079': 'f', '2000': 'a'}
DROP = re.compile(r'^(choice|select|prime|all grades|trimmed to .*fat|usda commodity|separable lean only|imported|new zealand|australian|domestic)$', re.I)

def rd(d, n):
    return csv.DictReader(open(f'{d}/{n}', encoding='utf8'))

def segmentos(desc):
    desc = re.sub(r"\s*\((?:Includes foods for|includes foods for)[^)]*\)", '', desc)
    segs = [re.sub(r'\s+', ' ', s).strip() for s in re.split(r',(?![^(]*\))', desc)]
    return [s for s in segs if s and not DROP.match(s)]

def cargar(d):
    cat = {r['id']: r['description'] for r in rd(d, 'food_category.csv')}
    foods = {}
    for r in rd(d, 'food.csv'):
        c = cat[r['food_category_id']]
        if c in SKIP or re.search(r'industrial|Alaska Native', r['description']): continue
        foods[r['fdc_id']] = {'id': int(r['fdc_id']), 'cat': c, 'en': r['description'], 'seg': segmentos(r['description'])}
    for r in rd(d, 'food_nutrient.csv'):
        if r['fdc_id'] in foods and r['nutrient_id'] in NUT:
            foods[r['fdc_id']][NUT[r['nutrient_id']]] = float(r['amount'])
    seen, out = set(), []
    for f in sorted(foods.values(), key=lambda f: ('a' not in f, 'all grades' not in f['en'], f['id'])):
        k = ','.join(f['seg']).lower()
        if k in seen: continue
        seen.add(k); out.append(f)
    return out
