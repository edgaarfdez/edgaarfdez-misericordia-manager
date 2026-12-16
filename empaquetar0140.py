"""Recomponer el archivo editable y la distribución desde la rama 0.14.0."""
import hashlib,io,zipfile
from pathlib import Path
import recomponer0140
root=Path(__file__).resolve().parent
def add(name,data):
 info=zipfile.ZipInfo(name,(2026,12,16,18,0,0))
 out.writestr(info,data,compress_type=zipfile.ZIP_DEFLATED,compresslevel=6)
with zipfile.ZipFile(root/'Misericordia-0140.zip','w') as out:
 for name in (root/'entrega0140.txt').read_text().splitlines():
  add(name,(root/name).read_bytes())
 for folder in [root/'capturas-0130',root/'capturas-0140']:
  data=b''.join(p.read_bytes() for p in sorted(folder.glob('parte-*')))
  if hashlib.sha256(data).hexdigest()!=(folder/'sha256.txt').read_text().strip():
   raise SystemExit('Capturas incompletas')
  with zipfile.ZipFile(io.BytesIO(data)) as images:
   for name in sorted(images.namelist()):add(name,images.read(name))
