"""Puntos de fachada pegados a un colindante más alto. python3 tapados.py informe.json -> tapados.json [x,z,cota hasta la que está tapado]"""
import json,sys
d=json.load(open(sys.argv[1]));alto={r['id']:r['cima'] for r in d['inmuebles']};P={}
for r in d['inmuebles']:
    if r['protegido']:continue
    for v,x,z,y0,y1,*_ in r['contra']:
        k=(round(x,1),round(z,1));P[k]=max(P.get(k,-99),round(alto[v]-1.6,1))
prev=[]
try:prev=json.load(open('tapados.json'))
except Exception:pass
for x,z,y in prev:P.setdefault((x,z),y)
json.dump([[x,z,y] for (x,z),y in sorted(P.items())],open('tapados.json','w'),separators=(',',':'));print(len(P),'puntos')
