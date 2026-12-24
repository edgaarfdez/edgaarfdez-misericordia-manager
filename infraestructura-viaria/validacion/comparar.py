"""Láminas «ortofoto · juego actual · juego con la capa» en planta y con el mismo encuadre.
python3 infraestructura-viaria/validacion/comparar.py infraestructura-viaria/fuente/ortofoto_pnoa.jpg /tmp/visor.html /tmp/visor_limpio.html"""
import sys,json,subprocess,cv2,numpy as np
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
A=Path('infraestructura-viaria');sys.path.insert(0,str(A/'fuente'));import geometria as G
Z=[('muelle','Muelle y Avenida de Galicia',1205,1447,96),('estacion','Estación de autobuses',1270,1515,84),('puente','Ponte da Misericordia · paso semaforizado',958,1432,64),('cruz-roja','Cruz Roja',912,1492,72),('misericordia','Glorieta da Misericordia, sur',712,1500,72),('noriega','Jardines de Noriega Varela',1130,1212,72),('praza-de-lugo','Praza de Lugo',1150,1058,84),('san-francisco','San Francisco y Cervantes',1433,1468,72)]
W,H=760,570;M=cv2.imread(sys.argv[1]);v=[]
for i,_,e,n,w in Z:
    x,z=G.juego(e,n)
    for c in(0,1):v.append(dict(id=f'{i}_{c}',a=[x,z],de=[x,z],orto=w*H/W,tam=[W,H],capa=bool(c),radio=120))
for c in(0,1):json.dump([q for q in v if q['capa']==bool(c)],open('/tmp/cv.json','w'));subprocess.run([sys.executable,str(A/'validacion/fotos.py'),sys.argv[2+c],'/tmp/cv.json','/tmp/cmp'],check=True,capture_output=True)
f=lambda s,b=False:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',s)
for i,t,e,n,w in Z:
    p=W/w;m=cv2.warpAffine(M,np.float32([[1/(.15*p),0,(e-w/2-620)/.15],[0,1/(.15*p),(1844-(n+H/p/2))/.15]]),(W,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP);cv2.imwrite('/tmp/o.png',m)
    im=Image.new('RGB',(W*3+40,H+104),'#f7f8f5');d=ImageDraw.Draw(im);d.text((10,8),t,font=f(24,True),fill='#1d2628')
    for k,(src,l) in enumerate((('/tmp/o.png','Ortofoto PNOA'),(f'/tmp/cmp/{i}_0.jpg','Juego actual (0.38.0-alpha.1)'),(f'/tmp/cmp/{i}_1.jpg','Juego con la infraestructura reconstruida'))):
        x=10+k*(W+10);im.paste(Image.open(src).convert('RGB'),(x,70));d.text((x,44),l,font=f(17),fill='#5b686b')
    d.text((10,H+78),f'Norte arriba · {w} m de ancho · Ortofoto PNOA © Instituto Geográfico Nacional, CC BY 4.0 · Juego: datos © colaboradores de OpenStreetMap, ODbL',font=f(14),fill='#5b686b');im.save(A/f'comparativas/{i}.jpg',quality=88)
