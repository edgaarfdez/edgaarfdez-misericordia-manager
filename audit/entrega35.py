"""Parche de transporte del HTML compilado respecto a la versión 0340 ya distribuida."""
import base64,zlib,sys,struct,hashlib
from pathlib import Path
src=Path('base340/Misericordia.html').read_bytes()
dest=Path('Misericordia.html').read_bytes()
assert hashlib.sha256(src).hexdigest()=='a624059c4ee906c82ddf4f0f32f4a6b2d3446924f92f1617b7a7c52bf88ba852'
full=dest
for f in Path('modules/capilla-interior/modelos').glob('*.bin'):
 value=base64.b64encode(f.read_bytes())
 assert dest.count(value)==1
 dest=dest.replace(value,('@@'+f.stem+'@@').encode())
idx={src[i:i+48]:i for i in range(0,len(src)-48,64)}
b=bytearray()
i=0;last=0;n=0
while i<len(dest):
 j=idx.get(dest[i:i+48])
 if j is None:i+=1;continue
 l=48
 while src[j+l:j+l+8192]==dest[i+l:i+l+8192] and i+l<len(dest):l+=8192
 while i+l<len(dest) and src[j+l:j+l+1]==dest[i+l:i+l+1]:l+=1
 b+=struct.pack('<III',i-last,j,min(len(dest)-i,l))+dest[last:i]
 i+=l;last=i;n+=1
if last<len(dest):b+=struct.pack('<III',len(dest)-last,0,0)+dest[last:]
enc=base64.b64encode(zlib.compress(b,9))
print('EJECUTABLE',len(full),hashlib.sha256(full).hexdigest(),len(enc))
for i in range(0,len(enc),4000):print('DIF35',i,enc[i:i+4000].decode())
