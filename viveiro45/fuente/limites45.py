"""Prolongación visible de las carreteras que salen del mapa, asentada en el relieve lejano. Rumbo: el del último tramo dentro del mapa;
trazado exterior: se corrige hacia la traza clara que muestra la ortofoto PNOA cuando la hay (si no, recto y provisional).
python3 viveiro45/fuente/limites45.py orto9.png"""
import json,os,sys,base64
import numpy as np,cv2
from scipy.interpolate import LinearNDInterpolator
from shapely.geometry import Polygon,Point
R=os.path.dirname(os.path.abspath(__file__))+'/../../';d=json.load(open(R+'city.json'));e=Polygon(d['edge'])
D=json.load(open(R+'viveiro45/relieve45.json'));P=np.frombuffer(base64.b64decode(D['p']),'<f4').reshape(-1,3).astype(float);cota=LinearNDInterpolator(P[:,[0,2]],P[:,1])
O=cv2.imread(sys.argv[1]);H,W=O.shape[:2];L=cv2.cvtColor(O,cv2.COLOR_BGR2GRAY).astype(np.float32);cla=cv2.morphologyEx(L,cv2.MORPH_TOPHAT,np.ones((7,7)));cla=cv2.GaussianBlur(cla,(0,0),.8)
def claro(x,z):
    u=(D['u'][0]*x+D['u'][1]*z+D['u'][2])*W;v=(1-(D['v'][0]*x+D['v'][1]*z+D['v'][2]))*H;return float(cla[int(np.clip(v,0,H-1)),int(np.clip(u,0,W-1))])
S=[]
for r in d['roads']:
    if r[0]=='107488968':continue   # puente de la variante: cruza la esquina sobre la ría, no continúa por tierra
    if r[1] in('footway','path','steps','cycleway'):continue
    for q,o in ((r[3][0],r[3][1]),(r[3][-1],r[3][-2])):
        if e.exterior.distance(Point(q))>4:continue
        a=np.arctan2(q[1]-o[1],q[0]-o[0]);p=np.array(q,float)
        if e.contains(Point(*(p+4*np.array([np.cos(a),np.sin(a)])))):continue
        L0=[[round(p[0],2),round(p[1],2)]];sig=0
        for k in range(26):
            c=[(claro(*(p+8*np.array([np.cos(a+t),np.sin(a+t)])))+claro(*(p+15*np.array([np.cos(a+t),np.sin(a+t)])))-abs(t)*26,t) for t in np.linspace(-.24,.24,13)]
            b,t=max(c);t=t if b>16 else 0;sig+=b>16;a+=t*.6;p=p+8*np.array([np.cos(a),np.sin(a)]);h=cota(*p)
            if e.buffer(-1).contains(Point(p)) or np.isnan(h) or h<-4.3:break
            L0.append([round(p[0],2),round(p[1],2)])
        if len(L0)>3:S.append(dict(n=r[4],c=r[1],w=r[2],p=L0,h=[round(float(np.nan_to_num(cota(*x))),2) for x in L0],foto=round(sig/max(1,len(L0)-1),2)));print(r[1],r[4],q,len(L0),'traza en ortofoto',S[-1]['foto'])
json.dump(S,open(R+'viveiro45/limites45.json','w'),separators=(',',':'),ensure_ascii=False)
