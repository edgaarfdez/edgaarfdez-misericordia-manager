"""Hoja de control del navegador. Los JPG sin reducir quedan en el artefacto."""
from PIL import Image,ImageDraw
from pathlib import Path
import base64,io
root=Path('revision320')
if not root.exists():quit()
for k in ['0310-general','0320-general','0310-granate','0320-granate','0310-noriega','0320-noriega','0310-puerta','0320-puerta','0320-origen','0320-cruce','0320-llegada','0320-movil-peaton','0320-noche','0320-lluvia','0320-tunel','0320-santa-maria0']:
    file=root/(k+'.jpg')
    if not file.exists():continue
    im=Image.open(file)
    im.thumbnail((768,480))
    buf=io.BytesIO()
    im.save(buf,'JPEG',quality=84)
    enc=base64.b64encode(buf.getvalue()).decode()
    for i in range(0,len(enc),4000):print('VISTA32',k,i,enc[i:i+4000])
