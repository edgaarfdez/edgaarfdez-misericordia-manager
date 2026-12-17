"""Reúne y verifica las partes del Blender de la rama centro-f5-g5-0170."""
import hashlib
from pathlib import Path
root=Path(__file__).resolve().parent
parts=root/'blender-0170'
target=root/'Misericordia-0170.blend'
sha=(parts/'sha256.txt').read_text().strip()
data=b''.join(p.read_bytes() for p in sorted(parts.glob('parte-*')))
if hashlib.sha256(data).hexdigest()!=sha:raise SystemExit('Partes incompletas o dañadas')
if target.exists():
 if target.read_bytes()!=data:raise SystemExit('Se conserva la copia local modificada')
else:
 with target.open('xb') as f:f.write(data)
print('Blender verificado',sha)
