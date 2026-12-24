import sys,os,json
from multiprocessing import Pool
from ropa import *
from poblacion import ficha
S='/home/claude/mm/ng/personas/glb'; [os.makedirs(f'{S}/{d}',exist_ok=True) for d in('rostros','conjuntos','protagonista')]
CONJ=[('hombre',('cazadora','#2b3a4a'),('vaquero','#27384f'),'#5b3f2b','#d6d0c4'),('hombre',('camisa','#dfe3e6'),('chino','#8a7a60'),'#3a2a20',None),('hombre',('jersey','#5d2a2e'),('pantalon','#3a3c40'),'#231c18',None),('robusto',('camisa','#c9c2b0','#7a3b32'),('vaquero','#2d4159'),'#4a3626',None),('robusto',('cazadora','#3f4638'),('chino','#5b5344'),'#2a2320',None),
 ('mujer',('camisa','#c9d3dc','#46648a'),('chino','#8a7a60'),'#dcdad4','#efeee9'),('mujer',('jersey','#a4492f'),('vaquero','#33506f'),'#4a332a',None),('mujer',('abrigo','#6b5a48'),('pantalon','#26272b'),'#1f1814',None),('mayor',('abrigo','#4a4239'),('pantalon','#2f3136'),'#1f1814',None),('mayora',('jersey','#5a4a6b'),('pantalon','#33323a'),'#241d1a',None),('adolescente',('sudadera','#59616b'),('vaquero','#3c5577'),'#c4c0b6','#f0efe9'),('nino',('sudadera','#b0532f'),('vaquero','#3c5577'),'#c4c0b6','#f0efe9')]
NIV={0:(1024,1.,1.),1:(512,.42,.30)}
def cj(i): t,a,b,z,s=CONJ[i]; return dict(arriba=a,abajo=b,calzado=z,suela=s,sem=30+i)
def uno(j):
    k,i,n=j; N,re,de=NIV[n]
    if k=='R': f=ficha(i); id=f['id']; t,kb=persona(f"{S}/rostros/{id}_LOD{n}.glb",f,None,N,None,re,de); return k,id,n,t,kb
    if k=='C': f=dict(talla=CONJ[i][0],piel='clara'); id=f'MM-ROP-{i+1:02d}'; t,kb=persona(f"{S}/conjuntos/{id}_LOD{n}.glb",f,cj(i),N,None,re,de,False); return k,id,n,t,kb
    t,kb=persona(f"{S}/protagonista/MM-PRO-01_LOD{n}.glb",PROTA,cj(0),2048 if n==0 else 1024,None,1. if n==0 else .45,1. if n==0 else .35); return k,'MM-PRO-01',n,t,kb
if __name__=='__main__':
    J=[('P',0,n) for n in(0,1)]+[('C',i,n) for i in range(12) for n in(0,1)]+[('R',i,n) for i in range(40) for n in(0,1)]
    with Pool(2) as p: R=p.map(uno,J,chunksize=2)
    o={}
    for k,id,n,t,kb in R: o.setdefault(id,dict(clase=dict(R='rostro',C='conjunto',P='protagonista')[k],lod={}))['lod'][n]=dict(tri=int(t),kb=int(kb))
    for i in range(40): f=ficha(i); o[f['id']]['ficha']=f
    for i in range(12): o[f'MM-ROP-{i+1:02d}'].update(talla=CONJ[i][0],conjunto=cj(i))
    o['MM-PRO-01']['ficha']=PROTA; json.dump(o,open(f'{S}/../personas.json','w'),ensure_ascii=False,indent=1); print(len(o),sum(x['kb'] for r in o.values() for x in r['lod'].values())//1024,'MB')
    for c in('rostro','conjunto','protagonista'):
        for n in(0,1): v=[r['lod'][n]['tri'] for r in o.values() if r['clase']==c]; print(c,n,min(v),max(v))
