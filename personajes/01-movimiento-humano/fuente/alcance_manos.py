# Auditoría de contacto: distancia en mm entre la muñeca y su objetivo cuando la mano sujeta algo (lista lo que pasa de 12 mm).
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import base, anim
from base import *
O=anim.mano; reg={}; act=[None]
def m2(s,l,muneca,f,n,polo,w=1.,arco=0.,clav=.25):
    r=O(s,l,muneca,f,n,polo,w,arco,clav); W=np.broadcast_to(np.asarray(w,float),(s.F,)); e=np.linalg.norm(s.cab(f"hand_{l}")-np.broadcast_to(np.asarray(muneca,float),(s.F,3)),axis=1)*1000; e=e[W>.97]
    if len(e): k=(act[0][0],l); reg.setdefault(k,{})[act[0][1]]=round(float(e.max()))
    return r
import clips_captura, clips_autor
for m in (anim,base,clips_captura,clips_autor): m.mano=m2
from esqueleto import TALLAS
for t in TALLAS:
    for n,r in REG.items():
        if r["tallas"] and t not in r["tallas"]: continue
        act[0]=(n,t); haz(n,t)
for k,v in reg.items():
    if max(v.values())>12: print(k,v)
