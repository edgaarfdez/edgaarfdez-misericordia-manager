import sys;from views import *
from PIL import Image,ImageDraw,ImageFont
import os
X=np.load('final.npz')['X'].astype(float);O=np.load('v4_anterior/final.npz')['X'].astype(float);F0=np.load('v4_anterior/fit.npz');C0={str(v):c for v,c in zip(F0['Vw'],F0['C'])}
ft=lambda s:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',s);OUT='entrega5/comparativas';os.makedirs(OUT,exist_ok=True)
def sil(X,c,w=900,h=1200):
    P=proj(c,X);i,_,_,_=raster(np.c_[P,-(X@Rc(c).T)[:,2]+5000],T,w,h);return cv2.morphologyEx((i>=0).astype(np.uint8)*255,cv2.MORPH_GRADIENT,np.ones((3,3)))
def nivel(im,r,m):
    md=lambda q:np.array([np.median(((q/255.)**2.2)[...,k][m]) for k in range(3)]);g=md(im)/md(r);return np.clip(np.clip((r/255.)**2.2*g,0,1)**(1/2.2)*255,0,255).astype(np.uint8)
TIT={'L6':('1-frente','Frente','La Hornacina, tras la restauración'),'L4':('2-frente-completo','Frente completo','La Hornacina, tras la restauración'),'A':('3-tres-cuartos-derecho','Tres cuartos, lado derecho de la Virgen','Blog de la Cofradía, 2013'),'L5':('4-tres-cuartos-izquierdo','Tres cuartos, lado izquierdo de la Virgen','La Hornacina, tras la restauración'),'C':('5-vista-inferior','Vista inferior','Blog de la Cofradía, 2010'),'R':('6-casi-perfil-izquierdo','Casi perfil izquierdo desde abajo','Web oficial')}
for v,(fn,tt,fu) in TIT.items():
    im=cv2.imread(f'v/{v}.png')[:1200,:900];r=cv2.imread(f'm_{v}.png')[:1200,:900];o=cv2.imread(f'v4_anterior/m_{v}.png')[:1200,:900];ne=cv2.imread(f'n_{v}.png')
    c=C[v];ov=cv2.addWeighted(im,.5,r,.5,0);ct=im.copy();ct[sil(X,c)>0]=(0,235,255);P=proj(c,X)
    for f in CH.values(): cv2.polylines(ct,[np.round(P[f]*8).astype(np.int32)],False,(60,255,60),2,cv2.LINE_AA,3)
    m=mask(v,900,1200);lb=lambda q:cv2.cvtColor(cv2.GaussianBlur(q,(0,0),4),cv2.COLOR_BGR2LAB).astype(np.float32);d=np.linalg.norm((lb(im)-lb(r))*[100/255.,1,1],axis=2);dm=cv2.applyColorMap(np.clip(d*255/50,0,255).astype(np.uint8),cv2.COLORMAP_INFERNO);dm[m<128]=60
    W=np.full((60+2*1270,3660,3),245,np.uint8);cl=clay(X,c,900,1200)
    ts=[('Foto: '+fu,im),('Modelo anterior (v4)',o),('Modelo corregido, luz aproximada de la foto',r),('Superposición al 50 %',ov),('Contornos del modelo sobre la foto',ct),(f'Diferencia de color (media {d[m>128].mean():.0f}, escala 0-50)',dm),('Material neutro, solo forma',cl),('Policromía final, luz neutra',ne if ne is not None else r)]
    for i,(t,q) in enumerate(ts): y=60+(i//4)*1270+60;x=(i%4)*920;W[y:y+1200,x:x+900]=q
    I=Image.fromarray(W[...,::-1]);dr=ImageDraw.Draw(I);dr.text((10,6),tt,fill=(25,25,25),font=ft(42))
    for i,(t,_) in enumerate(ts): dr.text(((i%4)*920+8,60+(i//4)*1270+14),t,fill=(60,60,60),font=ft(28))
    I.save(f'{OUT}/{fn}.jpg',quality=90)
# siete vistas ortogonales: anterior y corregido, y mapa izquierda/derecha
from shade import ncam
AL=float(np.load('align.npz')['k'])*1000;b_=S@V0;MF=cKDTree(b_).query(b_*[-1,1,1])[1]
def plano(X):
    f=(X[:,1]<40)&(np.abs(X[:,0])<70);A=np.r_[X[f]];B=X[MF][f];
    # mejor plano sagital por mínimos cuadrados
    n=(A-B);n=n[np.abs(n[:,0])>5];s=np.sign(n[:,0]);n=(n*s[:,None]).sum(0);n/=np.linalg.norm(n);m=((A+B)/2@n).mean();return X-2*((X@n)-m)[:,None]*n
def dev(X): return np.abs(((X-plano(X)[MF])*normals(X,T)).sum(1))*AL
do,dn=dev(O),dev(X)
N_=[('Frente',0,0),('Perfil izquierdo',90,0),('Perfil derecho',-90,0),('3/4 izquierdo',42,0),('3/4 derecho',-42,0),('Desde abajo',0,-45),('Desde arriba',0,45)]
from R import interp
def heat(X,c,d,w,h):
    P=proj(c,X);i,_,u,vv=raster(np.c_[P,-(X@Rc(c).T)[:,2]+5000],T,w,h);q=interp(d[:,None].repeat(3,1),T,i,u,vv)[...,0];g=clay(X,c,w,h);h_=cv2.applyColorMap(np.clip(q*255/3.,0,255).astype(np.uint8),cv2.COLORMAP_TURBO);o=(h_*.75+g*.25).astype(np.uint8);o[i<0]=60;return o
rows=[[],[],[]];tl=[]
for n_,y,p in N_:
    for r_,(Z,) in enumerate(((O,),(X,))): rows[r_].append(clay(Z,ncam(y,p,Z,s=4.4,w=620,h=860,cz=np.array([0,20,-5.])),620,860,light=(-.6 if y<0 else .6,-.7,.6) if y else (0,-.8,.75)))
W=np.full((1840,7*630,3),245,np.uint8)
for r_ in(0,1):
    for i,q in enumerate(rows[r_]): W[60+r_*890+20:60+r_*890+880,i*630:i*630+620]=q
I=Image.fromarray(W[...,::-1]);dr=ImageDraw.Draw(I);dr.text((10,6),'Forma en material neutro. Arriba: modelo anterior. Abajo: corregido.',fill=(25,25,25),font=ft(40))
for i,(n_,_,_) in enumerate(N_): dr.text((i*630+8,85),n_,fill=(255,255,140),font=ft(28));dr.text((i*630+8,975),n_,fill=(255,255,140),font=ft(28))
I.save(f'{OUT}/7-siete-vistas-anterior-corregido.jpg',quality=90)
vis=(X[:,1]<40)&(X[:,2]>-95)&(X[:,2]<85)
W=np.full((1000,4*720,3),245,np.uint8);j=0
for Z,d in((O,do),(X,dn)):
    for y in(0,42): W[90:950,j*720:j*720+700]=heat(Z,ncam(y,0,Z,s=4.6,w=700,h=860,cz=np.array([0,20,-5.])),d,700,860);j+=1
I=Image.fromarray(W[...,::-1]);dr=ImageDraw.Draw(I);dr.text((10,6),'Diferencia de relieve entre lado derecho e izquierdo (azul 0 mm, rojo 3 mm o más)',fill=(25,25,25),font=ft(36));dr.text((10,54),f'Anterior: mediana {np.median(do[vis]):.2f} mm, máximo {do[vis].max():.1f} mm',fill=(60,60,60),font=ft(26));dr.text((1450,54),f'Corregido: mediana {np.median(dn[vis]):.2f} mm, máximo {dn[vis].max():.2f} mm',fill=(60,60,60),font=ft(26));I.save(f'{OUT}/8-mapa-izquierda-derecha.jpg',quality=92)
print('ASIM',np.median(do[vis]).round(2),np.percentile(do[vis],95).round(2),do[vis].max().round(2),'->',dn[vis].max().round(3))
