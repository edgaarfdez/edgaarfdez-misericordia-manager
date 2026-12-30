"""Traslada banda33.json a la red nueva: python3 red45_banda.py validadaA.json validadaB.json banda_base.json banda_nueva.json
Los índices son los de la red VALIDADA. Donde la nivelación no toca, se conserva lo validado; donde toca, lo que calcula audit/peatones33.mjs."""
import json,sys
A,B,V,W=(json.load(open(f)) for f in sys.argv[1:5]);ya={n[0]:n[3] for n in A['nodos']};ia={n[0]:i for i,n in enumerate(A['nodos'])}
toca={n[0] for n in B['nodos'] if n[0] not in ya or abs(ya[n[0]]-n[3])>.03};ea={tuple(e[:3]):i for i,e in enumerate(A['aristas'])};exV,exW=set(V['excluir']),set(W['excluir']);pts={};exc=[]
for j,n in enumerate(B['nodos']):
    v=W['puntos'].get(str(j)) if n[0] in toca else V['puntos'].get(str(ia[n[0]]))
    if v is not None:pts[str(j)]=v
for j,e in enumerate(B['aristas']):
    i=ea.get(tuple(e[:3]))
    if (j in exW) if i is None or e[0] in toca or e[1] in toca else (i in exV):exc.append(j)
json.dump({'puntos':pts,'excluir':exc},open('banda33.json','w'),separators=(',',':'));print('banda: tocados',len(toca),'puntos',len(V['puntos']),'→',len(pts),'excluidas',len(exV),'→',len(exc))
