"""Miniaturas de la ejecución. Los JPG completos quedan en Actions."""
from PIL import Image
from pathlib import Path
import base64,io
root=Path('revision340')
for file in root.glob('*.jpg'):
    im=Image.open(file)
    im.thumbnail((1056,660))
    buf=io.BytesIO()
    im.save(buf,'JPEG',quality=84)
    enc=base64.b64encode(buf.getvalue()).decode()
    for i in range(0,len(enc),4000):print('VISTA34',file.stem,i,enc[i:i+4000])
