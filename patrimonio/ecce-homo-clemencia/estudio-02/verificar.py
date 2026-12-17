import os,json,struct,base64,hashlib
from pathlib import Path
from PIL import Image
h=Path('entrega/Visor-Patrimonio-02.html').read_text()
d=json.JSONDecoder().raw_decode(h.split('window.data=',1)[1])[0]
for k,p in zip('EAC',['entrega/Ecce-Homo-Estudio-02.glb','../../patr/entrega/Ecce-Homo-Estudio.glb','../../patr/entrega/Clemencia-Estudio.glb']):
 b=Path(p).read_bytes()
 assert base64.b64decode(d[k])==b
 assert struct.unpack_from('<4sII',b)==(b'glTF',2,len(b))
 j=json.loads(b[20:20+struct.unpack_from('<I',b,12)[0]])
 assert not j.get('animations') and 'bufferView' in j['images'][0]
 print(k,j['nodes'][0]['name'],len(d['views'][k]),hashlib.sha256(b).hexdigest())
for f in Path('entrega').glob('*.jpg'):
 im=Image.open(f);print(f,im.size);im.verify()
