import sys,re
from comun import cargar
F=cargar(sys.argv[1])
for q in sys.argv[2:]:
    print('==',q)
    m=[f for f in F if re.search(q,f['en'],re.I)]
    for f in sorted(m,key=lambda f:len(f['en']))[:7]: print(f"  {f['id']} {f['en'][:85]} | {f.get('kcal')} p{f.get('p')} g{f.get('g')} c{f.get('c')} f{f.get('f')} a{f.get('a')}")
