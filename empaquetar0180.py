"""Empaquetar el proyecto desde GitHub. El ZIP de entrega ya incluye las mallas."""
from pathlib import Path
import zipfile,io,hashlib
import recomponer0180
root=Path(__file__).resolve().parent
def add(name,data):
 out.writestr(zipfile.ZipInfo(name,(2026,12,17,0,0,0)),data,compress_type=zipfile.ZIP_DEFLATED)
with zipfile.ZipFile(root/'Misericordia-0180.zip','w') as out:
 for name in (root/'entrega0180.txt').read_text().splitlines():
  add(name,(root/name).read_bytes())
 for folder in [root/'capturas-0130',root/'capturas-0140',root/'capturas-0141']:
  data=b''.join(p.read_bytes() for p in sorted(folder.glob('parte-*')))
  if hashlib.sha256(data).hexdigest()!=(folder/'sha256.txt').read_text().strip():raise SystemExit('Capturas incompletas')
  with zipfile.ZipFile(io.BytesIO(data)) as images:
   for name in sorted(images.namelist()):add(name,images.read(name))
