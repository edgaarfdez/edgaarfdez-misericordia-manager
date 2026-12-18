"""Reúne Misericordia-0280.zip: juego 0.28.0, código fuente, datos topográficos procesados, scripts reproducibles,
Blender georreferenciado, comparativas, puntos de control, pruebas e informe. Excluye versiones antiguas del juego,
maestros anteriores y los MDT originales (se obtienen con geo/altimetria/recortar.py desde el CNIG)."""
import zipfile, subprocess, re
from pathlib import Path
tracked = subprocess.run(['git', 'ls-files'], capture_output=True, text=True, check=True).stdout.split('\n')
fuera = re.compile(r'^(Misericordia-0\.28\.0\.html|Misericordia-0\.(?!28)[0-9.]+\.html|Misericordia\.html|Atlas-.*\.html|blender-0\d\d0?/|blender-01\d\d/|.*\.blend1?$|.*\.glb$|capturas-0\d+/|Mapa-.*\.png|Comparativa-(?!Altimetria).*|Capturas-.*|Cenital-.*|Cruz-Roja-.*|Puente-0.*|audit/(?!alt28-|altimetria/|vistas28|pruebas28)[^/]+/|before/|after/|Misericordia-\d+\.zip|.*-0250\..*|.*-0240\..*|Misericordia-0100\.blend)')
n = 0
with zipfile.ZipFile('Misericordia-0280.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in tracked:
        if f and Path(f).is_file() and not fuera.match(f): z.write(f); n += 1
    for f in ['Misericordia-0.28.0.html', 'Viveiro-Altimetria-0280.blend']:
        z.write(f); n += 1
print('Misericordia-0280.zip', n, 'archivos')
