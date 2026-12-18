import json,hashlib
from pathlib import Path
from PIL import Image
fs=json.load(open('atlas.geojson'))['features']
done=[f['properties']['id'] for f in fs if f['properties']['estado']!='Pendiente']
assert len(set(done))==37 and len(fs)==64
ids=[i for f in fs for i in f['properties']['edificios']]
assert len(ids)==len(set(ids))==752
print('37/64',*done,'·',len(ids),'registros únicos')
a=Path('Misericordia.html').read_bytes()
assert a==Path('Misericordia-0.26.0.html').read_bytes()
print('HTML SHA256',hashlib.sha256(a).hexdigest())
for p in Path('.').glob('Comparativa-*-0260.jpg'):
 im=Image.open(p);im.verify();print(p,im.size)
r=json.load(open('audit/pruebas25.json'))
assert len(r)==9 and all(i['ok'] for i in r.values())
print('9/9 resultados del navegador y geometría')
