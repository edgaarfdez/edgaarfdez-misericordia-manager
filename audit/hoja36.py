"""Miniaturas de la ejecución. Los JPG completos quedan en Actions."""
from PIL import Image
from pathlib import Path
import base64,io
root=Path('revision360')
for file in root.glob('*.jpg'):
    if file.stem not in ["0360-"+k for k in "escalera templo valla jardines estacion abside nave bancos plaza hora0 hora3 puente2 capilla".split()]:continue
    im=Image.open(file)
    im.thumbnail((960,844))
    buf=io.BytesIO()
    im.save(buf,'JPEG',quality=74)
    enc=base64.b64encode(buf.getvalue()).decode()
    for i in range(0,len(enc),4000):print('VISTA35',file.stem,i,enc[i:i+4000])
