"""Bóveda pintada de la nave (redibujada a partir de fotografía, dos tramos) y sillería de la cabecera.
python3 capilla45/fuente/texturas45.py → capilla45/boveda45.webp, capilla45/silleria45.webp"""
import numpy as np,cv2,os
from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.abspath(__file__))+'/../';rng=np.random.default_rng(45)
def ruido(h,w,e,s):
    a=np.zeros((h,w),np.float32)
    for k,p in e:a+=cv2.resize(rng.standard_normal((max(2,h//k),max(2,w//k))).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)*p
    return a*s
# --- bóveda: planta de un tramo, 6,70 × 3,66 m ---
W,H=1024,560;E=W/6.70;PARDO=(134,117,94);BLANCO=(229,225,215)
def tramo(letras,estrella):
    S=3;im=Image.new('RGB',(W*S,H*S),BLANCO);d=ImageDraw.Draw(im);cx,cy=W*S/2,H*S/2;e=E*S
    P=lambda x,z:(cx+x*e,cy+z*e)
    a,b=3.35,H/2/E
    def banda(p,q,w):
        p,q=np.array(p,float),np.array(q,float);n=q-p;n/=np.linalg.norm(n);n=np.array([-n[1],n[0]])*w/2;d.polygon([P(*(p+n)),P(*(q+n)),P(*(q-n)),P(*(p-n))],fill=PARDO)
    def dentro(pts,m):
        # reduce el polígono hacia dentro una distancia m
        from shapely.geometry import Polygon
        g=Polygon(pts).buffer(-m,join_style=2)
        return [] if g.is_empty else list((g if g.geom_type=='Polygon' else max(g.geoms,key=lambda q:q.area)).exterior.coords)
    D=.30
    for sx in (-1,1):
        for sz in (-1,1):
            banda((0,0),(sx*a,sz*b),D)
            # casetón entre el eje longitudinal y la arista
            t=dentro([(sx*.0,sz*.42),(0,sz*b),(sx*a*.985,sz*b)],.16);t=dentro([(0,sz*.35),(0,sz*b),(sx*a,sz*b)],.27)
            if t:
                d.polygon([P(*q) for q in t],fill=PARDO)
                if estrella:
                    c=np.mean(np.array(t[:-1]),0);r=.30;q=[c+np.array([np.cos(k*np.pi/4+np.pi/4),np.sin(k*np.pi/4+np.pi/4)])*(r if k%2==0 else r*.42) for k in range(8)]
                    d.rectangle([*P(c[0]-r*.86,c[1]-r*.86),*P(c[0]+r*.86,c[1]+r*.86)],fill=BLANCO,outline=PARDO,width=6);d.polygon([P(*v) for v in q],fill=PARDO)
            # triángulos del luneto
            t=dentro([(sx*.5,0),(sx*a,0),(sx*a,sz*b)],.27)
            if t:d.polygon([P(*q) for q in t],fill=PARDO)
            t=dentro([(sx*.5,0),(sx*a,0),(sx*a,sz*b)],.40)
            if t:d.polygon([P(*q) for q in t],fill=BLANCO if estrella else PARDO)
        banda((0,0),(sx*a,0),.24)
    for sz in (-1,1):banda((0,0),(0,sz*b),.26);d.rectangle([*P(-a,sz*b-(.13 if sz>0 else 0)),*P(a,sz*b+(.0 if sz>0 else .13))],fill=PARDO)
    ro,ri=.52,.36
    d.ellipse([*P(-ro,-ro*.86),*P(ro,ro*.86)],fill=PARDO);d.ellipse([*P(-ri,-ri*.84),*P(ri,ri*.84)],fill=BLANCO)
    f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',int(.40*e));k=Image.new('L',(int(e),int(e)),0);kd=ImageDraw.Draw(k)
    if letras=='JHS':
        for i,c in enumerate('JHS'):kd.text((e*(.29+.21*i),e*.5),c,font=f,fill=255,anchor='mm')
    else:
        kd.text((e*.5,e*.5),'M',font=f,fill=255,anchor='mm');kd.text((e*.5,e*.5),'A',font=f,fill=255,anchor='mm')
    k=k.rotate(90) ;im.paste(PARDO,(int(cx-e/2),int(cy-e/2)),k)
    return np.array(im.resize((W,H),Image.LANCZOS)).astype(np.float32)
B=np.vstack([tramo('JHS',False),tramo('MA',True)]);B*=(1+ruido(*B.shape[:2],((64,1),(16,.6),(5,.35)),.022))[...,None]
cv2.imwrite(R+'boveda45.webp',np.clip(B,0,255).astype(np.uint8)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,84])
# --- sillería: 4 × 4 m, hiladas de 0,33 ---
n=1024;m=n/4;A=np.zeros((n,n,3),np.float32);J=np.zeros((n,n),np.uint8);hil=9
for i in range(hil):
    y0,y1=int(i*n/hil),int((i+1)*n/hil);x=rng.uniform(0,.5)*m;xs=[]
    while x<n:xs.append(int(x));x+=rng.uniform(.5,1.0)*m
    xs=[q for q in xs if q<n-40]or[0];c=np.array([rng.normal(1,.055) for _ in xs]);t=[rng.normal(0,4) for _ in xs]
    for j,x0 in enumerate(xs):
        x1=xs[(j+1)%len(xs)]+(n if j==len(xs)-1 else 0)
        for o in (0,-n):A[y0:y1,max(0,x0+o):max(0,min(n,x1+o))]=np.array([162+t[j],147,124-t[j]])*c[j]
        cv2.line(J,(x0,y0),(x0,y1),255,5)
    cv2.line(J,(0,y0),(n,y0),255,5)
g=ruido(n,n,((128,1),(40,.8),(12,.6),(4,.7),(2,.6)),.05);A*=(1+g)[...,None];j=cv2.GaussianBlur(J,(0,0),1.3).astype(np.float32)[...,None]/255;A=A*(1-j)+np.array([128,120,108])*(1+g[...,None])*j
cv2.imwrite(R+'silleria45.webp',np.clip(A,0,255).astype(np.uint8)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,80])
for f in ('boveda45.webp','silleria45.webp'):print(f,os.path.getsize(R+f)//1024,'KB')
# --- madera pintada y muy envejecida del portalón: vetas verticales, 1 × 1 m ---
n=512;v=cv2.resize(rng.standard_normal((9,128)).astype(np.float32),(n,n),interpolation=cv2.INTER_CUBIC)*.5+cv2.resize(rng.standard_normal((24,512)).astype(np.float32),(n,n),interpolation=cv2.INTER_CUBIC)*.5
v+=ruido(n,n,((90,.9),(30,.4)),1);v=(v-v.mean())/v.std();M=np.clip(1+.13*v,.55,1.6)[...,None]*np.array([205,206,204.]);g=(v>1.55)[...,None];M=np.where(g,M*np.array([1.05,1.02,.95]),M)
cv2.imwrite(R+'madera45.webp',np.clip(M,0,255).astype(np.uint8)[...,::-1],[cv2.IMWRITE_WEBP_QUALITY,78])
import json,base64
json.dump({k:'data:image/webp;base64,'+base64.b64encode(open(R+k+'45.webp','rb').read()).decode() for k in ('boveda','silleria','madera')},open(R+'texturas45.json','w'))
for k in ('boveda','silleria','madera'):os.remove(R+k+'45.webp')
print('texturas45.json',os.path.getsize(R+'texturas45.json')//1024,'KB')
