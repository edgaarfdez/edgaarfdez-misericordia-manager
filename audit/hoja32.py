"""Hoja de control del navegador. Los JPG sin reducir quedan en el artefacto."""
from PIL import Image,ImageDraw
from pathlib import Path
import base64,io
root=Path('revision320')
if not root.exists():quit()
pares='general granate puerta noriega capilla puente plaza santa-maria san-francisco valado ameixoa lodeiro oeste tunel sur noche'.split()
for k in [v+'-'+n for v in ('0310','0320') for n in pares]+['0320-origen','0320-cruce','0320-llegada','0320-movil-peaton','0320-lluvia','0320-santa-maria0','0320-capilla0','0320-claustros-sf0','0320-alta','0320-baja']:
    file=root/(k+'.jpg')
    if not file.exists():continue
    im=Image.open(file)
    im.thumbnail((768,480))
    buf=io.BytesIO()
    im.save(buf,'JPEG',quality=84)
    enc=base64.b64encode(buf.getvalue()).decode()
    for i in range(0,len(enc),4000):print('VISTA32',k,i,enc[i:i+4000])
