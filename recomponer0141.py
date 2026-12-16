"""Reúne y verifica las partes del Blender de la rama correccion-acceso-0141."""
import hashlib
from pathlib import Path
root=Path(__file__).resolve().parent
parts=root/'blender-0141'
target=root/'Misericordia-0141.blend'
sha=(parts/'sha256.txt').read_text().strip()
data=b''.join(p.read_bytes() for p in sorted(parts.glob('parte-*')))
if hashlib.sha256(data).hexdigest()!=sha:raise SystemExit('Partes incompletas o dañadas')
if target.exists():
 if target.read_bytes()!=data:raise SystemExit('Se conserva la copia local modificada')
else:
 with target.open('xb') as f:f.write(data)
print('Blender verificado',sha)
