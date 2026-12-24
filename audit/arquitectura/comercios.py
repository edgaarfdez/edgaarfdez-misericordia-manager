"""Asocia los comercios de OpenStreetMap a los escaparates dibujados.
python3 audit/arquitectura/comercios.py osm.json nivel2.json   (nivel2.json sale de nivel2.mjs)
Solo nombres, en letra genérica: no se reproducen logotipos."""
import json,sys,math,re
from pyproj import Transformer
T=Transformer.from_crs(4326,25829,always_xy=True)
osm=json.load(open(sys.argv[1]));esc=json.load(open(sys.argv[2]))['escaparates']
ok_am={'pharmacy','bank','restaurant','bar','pub','cafe','fast_food','veterinary','driving_school','ice_cream','cinema','food_court','nightclub','car_rental'}
V=[(i,k,e) for i,l in esc.items() for k,e in enumerate(l)]
C=[]
for e in osm:
    t=e['tags'];n=t.get('name','').strip()
    if not n or n.startswith('disused') or not (t.get('shop') or t.get('amenity') in ok_am or t.get('office') in('insurance','estate_agent','company') or t.get('healthcare') in('physiotherapist',)): continue
    if t.get('shop')=='vending_machine': continue
    la,lo=(e.get('lat'),e.get('lon')) if 'lat' in e else (e['center']['lat'],e['center']['lon'])
    E,N=T.transform(lo,la);a,b=E-612721.259,N-4835578.943
    C.append(dict(n=n,x=.362*a+.93218*b,z=.93218*a-.362*b,t=t.get('shop') or t.get('amenity') or t.get('office') or t.get('healthcare'),id=f"{e['type'][0]}{e['id']}"))
P=[]
for c in C:
    for i,k,e in V:
        d=math.hypot(c['x']-e['x'],c['z']-e['z'])
        if d<11:
            # el punto de OSM suele caer dentro del local: se penaliza estar delante de la fachada contraria
            dentro=(c['x']-e['x'])*e['nx']+(c['z']-e['z'])*e['nz'];P.append((d+(1.5 if dentro>1 else 0),c['id'],i,k))
P.sort();usa=set();hecho={}
for d,cid,i,k in P:
    if cid in hecho or (i,k) in usa: continue
    hecho[cid]=(i,k,d);usa.add((i,k))
out=[]
for c in C:
    if c['id'] not in hecho: continue
    i,k,d=hecho[c['id']];e=esc[i][k]
    out.append([c['n'],c['t'],i,*(round(e[q],2) for q in ('x','y','z','nx','nz','w','alto')),round(d,1),c['id']])
json.dump(out,open('comercios39.json','w'),ensure_ascii=False,separators=(',',':'))
dentro=[c for c in C if -330<c['x']<480 and -170<c['z']<900]
print(len(C),'comercios con nombre ·',len(dentro),'dentro del mapa ·',len(out),'rotulados ·',len(V),'escaparates');print([c['n'] for c in dentro if c['id'] not in hecho][:60])
