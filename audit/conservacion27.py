from pathlib import Path
import json,sys,hashlib
old=Path(sys.argv[1])
def digest(p):return hashlib.sha256(p.read_bytes()).digest()
changed={'start.js','package.json','package-lock.json','urban.js','editar.js'}
paths=[p for p in old.iterdir() if p.suffix in ('.js','.mjs','.json','.css') and p.name not in changed and 'diag' not in p.name and not p.name.endswith('.v25.js')]
for p in paths:assert digest(p)==digest(Path(p.name)),p
assert digest(old/'limite.geojson')==digest(Path('limite.geojson'))
print(len(paths),'archivos de base intactos. Perímetro idéntico.')
A,B=[json.load(open(p/'atlas.geojson'))['features'] for p in [old,Path('.')]]
assert len(A)==len(B)==64
ids=[]
for a,b in zip(A,B):
 assert a['geometry']==b['geometry']
 aa,bb=a['properties'],b['properties']
 assert aa['id']==bb['id'] and aa['edificios']==bb['edificios']
 ids+=bb['edificios']
 if a!=b:assert aa['id'] in ['D8','E8','A8'] and aa['estado']=='Pendiente'
assert len(ids)==len(set(ids))==752
assert sum(f['properties']['estado']!='Pendiente' for f in B)==40
print('Atlas con 752 registros únicos. Solo D8 E8 A8 cambian de estado.')
assert Path('Misericordia.html').read_bytes()==Path('Misericordia-0.27.0.html').read_bytes()
print('HTML compilado idéntico al distribuido.')
