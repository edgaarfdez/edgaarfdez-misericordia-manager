import numpy as np,cv2,json
N=3072;RM=3.22;yy,xx=np.mgrid[0:N,0:N].astype(np.float32);mx=(xx+.5-N/2)/(N/2)*RM;my=(yy+.5-N/2)/(N/2)*RM;r=np.hypot(mx,my);th=np.degrees(np.arctan2(mx,-my))%360
I={n:cv2.imread(f'm{n}.png').astype(np.float32) for n in ('697','698','699','700','701','702','704','705','706')}
REF=np.array([160,190,150],np.float32) # menta BGR objetivo se fija con la mediana de 701, algo más luminosa
def menta(a):
    l=cv2.cvtColor(np.clip(a,0,255).astype(np.uint8),cv2.COLOR_BGR2LAB).astype(int);return (l[...,1]<120)&(l[...,0]>85)&(l[...,2]>124)&(l[...,2]<150)&(np.abs(l[...,0]-cv2.GaussianBlur(l[...,0].astype(np.float32),(0,0),9))<9)
marco=((r>1.17)&(r<3.0)&(np.abs((th+22.5)%45-22.5-0)>14.5))|((r>2.9)&(r<3.02))|((r>1.0)&(r<1.1))
rad=lambda x,y:np.stack([np.ones_like(x),x,y,x*x,y*y,x*y],-1)
W={};med={}
for n,a in I.items():
    ok=(a.sum(2)>12).astype(np.uint8);ok=cv2.morphologyEx(ok,cv2.MORPH_CLOSE,np.ones((25,25)));ok[:2]=ok[-2:]=0;ok[:,:2]=ok[:,-2:]=0
    d=cv2.distanceTransform(ok,cv2.DIST_L2,5);W[n]=np.clip(d/90,0,1)
    m=menta(a)&marco&(d>25)&(r<3.05);m[(np.abs((th+180)%360-180)<30)&(r>2.0)]=False
    x,y=mx[m],my[m];s=np.random.RandomState(1).permutation(len(x))[:60000];v=np.log(a[m][s]+1);A=rad(x[s],y[s]) if n in('697','698','699') else np.stack([np.ones(len(s)),x[s],y[s]],-1)
    c=None
    for _ in range(4):
        w=np.ones(len(s)) if c is None else (np.abs(v-A@c).max(1)<.12).astype(float);c=np.linalg.lstsq(A*w[:,None],v*w[:,None],rcond=None)[0]
    F=(rad(mx,my) if A.shape[1]==6 else np.stack([np.ones_like(mx),mx,my],-1))@c
    obj=np.log(np.array([158,196,160],np.float32));g=np.exp(np.clip(obj-F,-.7,.9));I[n]=np.clip(a*g,0,255);print(n,m.sum(),'ganancia',g[ok>0].min(0).round(2),g[ok>0].max(0).round(2),flush=True)
base=(I['698']*W['698'][...,None]*.15+I['697']*W['697'][...,None])/(W['698']*.15+W['697']+1e-6)[...,None]
# lienzos: ángulo horario desde el altar → foto de cerca
out=base.copy();pref={0:'701',1:'702',2:'704',3:'705',4:'706',7:'700'}
def mezcla(o,a,w):return o*(1-w[...,None])+a*w[...,None]
for k,n in pref.items():
    da=np.abs((th-45*k+180)%360-180);w=np.clip((22.5+1.2-da)/2.4,0,1)*np.clip((r-1.12)/.06,0,1)*W[n];out=mezcla(out,I[n],w)
w=np.clip((1.18-r)/.06,0,1)*W['699'];out=mezcla(out,I['699'],w)
# rayos del retablo: líneas en el recorte (×.62, x0=850)
C=np.array([437,8.]);T=[(168,86),(205,68),(252,74),(300,92),(322,186),(343,194),(385,209),(412,216),(455,112),(470,131),(483,138),(521,106),(532,110),(541,197),(553,197),(612,72),(642,66),(672,152),(682,152),(150,60),(735,35)]
M=np.zeros((N,N),np.uint8)
for t in T:
    p0,p1=C/.62+[850,0],np.array(t)/.62+[850,0];u=(p1-p0)/np.linalg.norm(p1-p0);n=np.array([-u[1],u[0]]);p1=p1+u*9
    cv2.fillPoly(M,[np.array([p0+n*26,p1+n*15,p1-n*15,p0-n*26]).round().astype(np.int32)],255)
cv2.circle(M,tuple((C/.62+[850,0]).astype(int)),130,255,-1)
hsv=cv2.cvtColor(out.astype(np.uint8),cv2.COLOR_BGR2HSV)
s=4;pq=cv2.resize(out.astype(np.uint8),None,fx=1/s,fy=1/s,interpolation=cv2.INTER_AREA);mq=cv2.dilate(cv2.resize(M,None,fx=1/s,fy=1/s,interpolation=cv2.INTER_NEAREST),np.ones((3,3)))
# relleno neutro por coronas: cada zona toma la mediana de lo que se ve a su lado
f=cv2.inpaint(pq,mq,6,cv2.INPAINT_TELEA);f=cv2.bilateralFilter(cv2.GaussianBlur(f,(0,0),5),9,40,9)
sector=(np.abs((th+180)%360-180)<34)
for r0,r1 in ((3.0,3.19),(2.875,3.0)):   # inscripción y marco: color liso medido
    z=sector&(r>=r0)&(r<r1);vis=z&(M==0);L=out[vis].sum(1);c=np.median(out[vis][L>np.percentile(L,45)],0)
    zz=cv2.resize((z*255).astype(np.uint8),None,fx=1/s,fy=1/s,interpolation=cv2.INTER_AREA)>127;f[zz&(mq>0)]=c
fu=cv2.resize(f,(N,N),interpolation=cv2.INTER_CUBIC).astype(np.float32);wm=cv2.GaussianBlur(cv2.dilate(M,np.ones((9,9))),(0,0),4).astype(np.float32)/255
out=mezcla(out,fu,wm)
cv2.imwrite('cupula_master.png',np.clip(out,0,255).astype(np.uint8));cv2.imwrite('cupula_pendiente.png',M)
print('pendiente % del disco',100*(M>0)[r<3.19].mean().round(4));cv2.imwrite('v3.jpg',cv2.resize(np.clip(out,0,255).astype(np.uint8),(1500,1500),interpolation=cv2.INTER_AREA))
