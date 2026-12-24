"""Inventario de inmuebles: python3 audit/arquitectura/inventario.py auditoria.json modelo.json → docs-arquitectura/INVENTARIO.csv y RESUMEN-CUADRICULAS.csv
El grado describe la EVIDENCIA disponible y cotejada, no un porcentaje de parecido:
 A  fachada principal transcrita de la foto de su propia parcela, sin dudas de plantas y con las plantas de foto, Catastro y modelo concordantes (±1 bajo cubierta)
 B  fachada transcrita, pero con plantas dudosas o discordantes, o vista solo en la foto de una parcela vecina
 C  sin foto útil: huella, plantas y época del Catastro; ritmo de huecos inferido por tipología
 D  sin foto y sin parcela casada: volumen heredado del inventario anterior
 S  modelo singular propio (patrimonio o equipamiento) anterior a esta operación, no transcrito aquí"""
import json,csv,sys,math
from collections import Counter,defaultdict
aud=json.load(open(sys.argv[1]));mod=json.load(open(sys.argv[2]))
cat=json.load(open('catastro39.json'));doc=json.load(open('fachadas_doc.json'));com=json.load(open('comercios39.json'));par=json.load(open('cuerpos39.json'))
ntienda=Counter()
for q in com: ntienda[q[2]]+=1
ZONAS=[('1 Barrio de la Misericordia',lambda r:r['protegido']),('3 Porta de Carlos V',lambda r:math.hypot(r['x']+74,r['z']-512)<55),('4 Praza Maior',lambda r:math.hypot(r['x']+51,r['z']-575)<62),
 ('6 Santa María',lambda r:math.hypot(r['x']+88,r['z']-694)<55),('8 San Francisco',lambda r:math.hypot(r['x']-79,r['z']-645)<75),('5 Casco histórico',lambda r:-290<r['x']<30 and 505<r['z']<790)]
F=[];res=defaultdict(Counter)
for r in aud['inmuebles']:
    i=r['id'];c=cat.get(i);d=doc.get(i);b=mod.get(i,{}).get('b',[])
    hm=max((x['h'] or 0 for x in b),default=None);hc=max(map(int,c[3])) if c and c[3] else None
    fr=[(n,j) for n,x in enumerate(b) for j,s in enumerate(x.get('s') or []) if s==2 and math.dist(x['p'][j],x['p'][(j+1)%len(x['p'])])>2.5]
    L=d['l'] if d else [];dl={(l['n'],l['j']) for l in L};foto=[l for l in L if l['o']=='foto'];hf=max((len(l['f']) for l in foto),default=None)
    if foto and not any(l.get('duda') for l in foto) and hm and abs(hf-hm)<=1 and (hc is None or abs(hc-hm)<=1): g='A'
    elif L: g='B'
    elif not b or i.startswith('9000') or i in('151332265','187975700','206371442'): g='S'
    elif c: g='C'
    else: g='D'
    z=next((n for n,f in ZONAS if f(r)),'9 Ensanche y resto')
    pend=[]
    if not L and g!='S': pend.append('falta foto de fachada')
    sin=[f for f in fr if f not in dl]
    if L and sin: pend.append(f'{len(sin)} frentes a calle sin foto')
    if any(l.get('duda') for l in L): pend.append('plantas dudosas en la foto')
    if hf and hm and abs(hf-hm)>1: pend.append(f'plantas foto {hf} / modelo {hm}')
    if hc and hm and abs(hc-hm)>1: pend.append(f'plantas Catastro {hc} / modelo {hm}')
    r['celda']=r['celda'] or 'borde'
    if r['grado']!='Correcto': pend.append('terreno: '+(', '.join(r['incidencias']) or r.get('motivo','')))
    F.append([i,c[0] if c else '',r['celda'],z,c[1] if c else '',c[2] if c else '',hc or '',hf or '',hm or '',round(r['altura'],1),len(b) or 1,'por cuerpos (0.39)' if i in par else 'huella única' if len(b)<2 else 'por cuerpos',len(foto),len(L)-len(foto),len(sin),r['ventanas'],r['puertas'],ntienda.get(i,0),g,r['grado'],'; '.join(pend)])
    res[r['celda']][g]+=1;res[r['celda']]['n']+=1;res[r['celda']]['t']+=r['grado']!='Correcto'
F.sort(key=lambda f:(f[3],f[2],f[0]))
with open('docs-arquitectura/INVENTARIO.csv','w',encoding='utf-8-sig',newline='') as o:
    w=csv.writer(o);w.writerow('id OSM,parcela catastral,cuadrícula,zona prioritaria,año (Catastro),uso (Catastro),plantas Catastro,plantas foto,plantas modelo,altura modelo (m),cuerpos,volumetría,fachadas con foto propia,fachadas vistas desde vecina,frentes a calle sin foto,ventanas,puertas,comercios rotulados,grado de evidencia,asiento en el terreno,pendiente'.split(','));w.writerows(F)
celdas=[a+str(n) for a in 'ABCDEFGH' for n in range(1,9)]
with open('docs-arquitectura/RESUMEN-CUADRICULAS.csv','w',encoding='utf-8-sig',newline='') as o:
    w=csv.writer(o);w.writerow(['cuadrícula','inmuebles','A','B','C','D','S','con incidencia de asiento','observación'])
    for k in celdas+['borde']: q=res.get(k,Counter());w.writerow([k,q['n'],*[q[x] for x in 'ABCDS'],q['t'],'' if q['n'] else 'sin edificios en el inventario del juego'])
print(len(F),Counter(f[18] for f in F),{z:dict(Counter(f[18] for f in F if f[3]==z)) for z in sorted({f[3] for f in F})})
print('celdas con edificios',sum(1 for k in celdas if res.get(k)),'fuera',res['borde']['n'],'frentes sin foto',sum(f[14] for f in F),'rótulos',sum(f[17] for f in F))
