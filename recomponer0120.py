"""Reconstruye el Blender 0.12.0 desde partes verificadas. Python 3."""
import hashlib
from pathlib import Path
root=Path(__file__).resolve().parent
target=root/'Misericordia-0120.blend'
folder=root/'blender-0120'
expected=(folder/'sha256.txt').read_text().strip()
data=b''.join(p.read_bytes() for p in sorted(folder.glob('parte-*')))
if hashlib.sha256(data).hexdigest()!=expected:
    raise SystemExit('Las partes están incompletas o dañadas')
if target.exists():
    if target.read_bytes()!=data:
        raise SystemExit('Se conserva el Blender local modificado')
else:
    with target.open('xb') as f:
        f.write(data)
print('Blender verificado',expected)
