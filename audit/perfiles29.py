"""Lámina de perfiles del juego. En cada gráfica la abscisa es la distancia acumulada en planta."""
import math,json,sys
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
src=Path(sys.argv[1]);dst=Path(sys.argv[2])
profiles=json.load(open(src/'perfiles.json'))
W,H=2400,2510
im=Image.new('RGB',(W,H),'#f4f2ec');d=ImageDraw.Draw(im)
ink='#182635';muted='#465968';gold='#916224';sea='#006e6a'
def text(x,y,s,size=28,c=ink,b=False,anchor='la'):
    font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',size)
    d.text((x,y),s,font=font,fill=c,anchor=anchor)
d.rectangle((0,0,W,245),fill=ink)
text(77,38,'MISERICORDIA MANAGER     /     VIVEIRO     /     0.29.0',26,'#e6c690',True)
text(74,97,'Perfiles de la superficie transitable',67,'white',True)
text(78,191,'Altitudes ortométricas en metros   ·   ETRS89 / UTM 29N   ·   Distancias en planta   ·   Muestras cada 25 cm o menos',27,'#e3e7e9')
def draw(box,key,label):
    x,y,w,h=box;s=profiles[key];L=s[-1][0];a=[r[1] for r in s]
    text(x,y,label,36,ink,True)
    text(x,y+59,('%.1f m    /    inicio %.2f m    /    final %.2f m    /    desnivel %+.2f m'%(L,a[0],a[-1],a[-1]-a[0])).replace('.',','),25,muted)
    lo=math.floor(min(a)-.08);hi=math.ceil(max(a)+.08)
    step=max(.5,math.ceil((hi-lo)/2)/2)
    hi=lo+step*4
    x+=83;w-=116;y+=127;h-=205
    X=lambda u:x+w*u/L
    Y=lambda v:y+h*(hi-v)/(hi-lo)
    for i in range(5):
        v=lo+i*step
        d.line((x,Y(v),x+w,Y(v)),fill='#c7cfd0',width=2)
        text(x-16,Y(v),('%g'%v).replace('.',','),24,muted,anchor='rm')
        u=L*i/4
        text(X(u),y+h+22,('%.0f'%u)+' m',23,muted,anchor='ma')
    pts=[(X(r[0]),Y(r[1])) for r in s]
    d.line(pts,fill=sea,width=6,joint='curve')
    for u,v in [pts[0],pts[-1]]:
        d.ellipse((u-8,v-8,u+8,v+8),fill=gold)
draw((79,302,2230,555),'Procesión','Recorrido procesional completo')
keys=[(next(k for k in profiles if k.startswith('Tablero')),'Eje del puente'),('Rúa Pastor Díaz','Rúa Pastor Díaz'),('Avenida de Cervantes','Avenida de Cervantes'),('Praza Maior','Praza Maior'),('Rúa da Misericordia','Rúa da Misericordia'),('Travesía da Marina','Travesía da Marina')]
for i,(k,label) in enumerate(keys):draw((79+(i%2)*1160,891+i//2*483,1060,448),k,label)
d.line((78,2355,W-78,2355),fill='#b5bfc2',width=2)
text(78,2385,'Fuente   ·   Modelo del juego a partir del MDT50cm y MDT02 del IGN / CNIG. Cota de referencia del juego + 4,37 m.',26,muted)
text(78,2430,'Los ejes verticales tienen escalas independientes. El perfil del puente sigue el recorrido superior. No representa el fondo de la ría.',25,muted)
im.save(dst/'Perfiles-Altimetricos-0290.jpg',quality=95,subsampling=0)
