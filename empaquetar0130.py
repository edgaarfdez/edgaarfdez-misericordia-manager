"""Recrear la distribución desde la raíz de la rama de GitHub con Python 3."""
import hashlib,io,zipfile
from pathlib import Path
import recomponer0130
root=Path(__file__).resolve().parent
folder=root/'capturas-0130'
data=b''.join(p.read_bytes() for p in sorted(folder.glob('parte-*')))
if hashlib.sha256(data).hexdigest()!=(folder/'sha256.txt').read_text().strip():
 raise SystemExit('Capturas incompletas')
def add(name,data):
 info=zipfile.ZipInfo(name,(2026,12,16,18,0,0))
 out.writestr(info,data,compress_type=zipfile.ZIP_DEFLATED,compresslevel=6)
with zipfile.ZipFile(root/'Misericordia-0130.zip','w') as out:
 for name in (root/'entrega0130.txt').read_text().splitlines():
  add(name,(root/name).read_bytes())
 with zipfile.ZipFile(io.BytesIO(data)) as images:
  for name in sorted(images.namelist()):add(name,images.read(name))
