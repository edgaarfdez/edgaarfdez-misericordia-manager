"""Aplicar bloques de copia del HTML base, comprobando la identidad antes de probar."""
from pathlib import Path
import zlib,struct,hashlib,base64
def git(b):return hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()
original=Path('base300/Misericordia.html').read_bytes()
assert git(original)=='b6a5639bab90c19304b67d1caecc9df60b9bb592'
delta=zlib.decompress(base64.b64decode(Path('audit/0310.delta').read_bytes()))
data=bytearray()
i=0
while i<len(delta):
    n,j,k=struct.unpack_from('<III',delta,i)
    i+=12
    data+=delta[i:i+n]+original[j:j+k]
    i+=n
assert git(data)=='4b88cb0c1f9e2455c95060ff9300af2f6b292bd4'
print('HTML de entrega',git(data))
Path('Misericordia.html').write_bytes(data)
