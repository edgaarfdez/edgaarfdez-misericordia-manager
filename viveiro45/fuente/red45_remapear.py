"""Pasa pasos32.json a la red nueva conservando lo validado: python3 red45_remapear.py redA.json redB.json pasos_completo.json
Las aristas que no toca la nivelación mantienen su estado; las tocadas o nuevas toman el del barrido con la geometría nueva (audit/barrer32.mjs)."""
import json,sys
A,B,F=(json.load(open(f)) for f in sys.argv[1:4]);P=json.load(open('pasos32.json'))
ya={n[0]:n[3] for n in A['nodos']};yb={n[0]:n[3] for n in B['nodos']};ia={n[0]:i for i,n in enumerate(A['nodos'])}
toca={k for k in yb if k not in ya or abs(ya[k]-yb[k])>.03};ea={(e[0],e[1],e[2]):i for i,e in enumerate(A['aristas'])};malA,malF=set(P['errores']),set(F['errores']);err=[];des={};mant=nuevo=0
for j,e in enumerate(B['aristas']):
    i=ea.get((e[0],e[1],e[2]))
    if i is None or e[0] in toca or e[1] in toca:
        nuevo+=1
        if j in malF:
            err.append(j)
            if str(j) in F['desvíos']:des[str(j)]=F['desvíos'][str(j)]
    else:
        mant+=1
        if i in malA:
            err.append(j)
            if str(i) in P['desvíos']:des[str(j)]=P['desvíos'][str(i)]
cot={}
for j,n in enumerate(B['nodos']):
    v=F['cotas'].get(str(j)) if n[0] in toca else P['cotas'].get(str(ia[n[0]]))
    if v is not None:cot[str(j)]=v
json.dump({'n':len(B['nodos']),'e':len(B['aristas']),'errores':err,'cotas':cot,'desvíos':des},open('pasos32.json','w'),separators=(',',':'),ensure_ascii=False)
print('mantenidas',mant,'revisadas',nuevo,'errores',len(malA),'→',len(err),[B['aristas'][j] for j in err if B['aristas'][j][0] in toca or B['aristas'][j][1] in toca][:20])
