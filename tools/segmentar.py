import sys, collections
from comun import cargar
F = cargar(sys.argv[1]); out = sys.argv[2]
ej, n = {}, collections.Counter()
for f in F:
    for i, s in enumerate(f['seg']):
        n[s] += 1; ej.setdefault(s, f"{f['cat']} | {f['en']}")
S = sorted(n, key=lambda s: (ej[s].split('|')[0], s.lower()))
k = -(-len(S)//4)
for i in range(4):
    with open(f'{out}/seg{i+1}.tsv', 'w', encoding='utf8') as h:
        for s in S[i*k:(i+1)*k]: h.write(f'{s}\t{ej[s][:110]}\n')
print(len(F), 'alimentos', len(S), 'segmentos', k, 'por archivo')
