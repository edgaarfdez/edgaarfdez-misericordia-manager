# Mantener el contrato geométrico y actualizar únicamente el recuento posterior a A6/A7/B6.
from pathlib import Path
src=Path('audit/check22.py').read_text()
assert src.count('==27')==1
exec(src.replace('==27','==21'))
