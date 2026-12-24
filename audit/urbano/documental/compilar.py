"""Convierte fachadas.txt en fachadas_doc.json, que lee fachadas_doc.js. python3 audit/urbano/documental/compilar.py"""
import json,re,csv,math,glob
from collections import Counter,defaultdict
ids={}
for f in glob.glob('registro*.csv')+['Edificios-0280.csv','Atlas-0320.csv','Atlas-0310.csv']:
    for l in open(f,encoding='utf-8-sig'):
        a=re.findall(r'\b(r?\d{6,11})\b',l);r=re.findall(r'(\d{7})PJ133\d[NS]',l)
        for i in a:
            if r: ids.setdefault(i,Counter()).update(r)
lad=json.load(open('lados.json'));cuerpos={}
for f in ['siete','centro15','f6','fg17','fg18','fg19','fg20']:
    for k,v in json.load(open(f+'.json')).items():
        cuerpos[k]=[dict(p=r['p'],s=[lad.get(k,{}).get(str(n),{}).get(str(j),x) for j,x in enumerate(r['s'])],h=r['h'],f=f) for n,r in enumerate(v if isinstance(v,list) else [v])]
# 0.39: resto de generadores (norte, este, Lodeiro y avenida de la Misericordia), con los lados tal como los recorre cada uno
for f in ['norte22','este27','lodeiro28']:
    for k,v in json.load(open(f+'.json'))['models'].items():
        cuerpos.setdefault(k,[dict(p=[e[:2] for e in r['s']],s=[e[4] for e in r['s']],h=r['h'],f=f) for r in v['b']])
for k,v in json.load(open('tramos.json')).items():
    cuerpos.setdefault(k,[dict(p=r['p'],s=r['s'],h=r['h'],f='tramos') for r in v])
for k,v in json.load(open('ribeira14.json'))['build'].items():
    if k!='151347627': cuerpos.setdefault(k,[dict(p=v['p'],s=v['s'],h=v['h'],f='ribeira14')])
# 0.39: inmuebles partidos en cuerpos según el Catastro (audit/arquitectura/cuerpos.py)
for k,v in json.load(open('cuerpos39.json')).items():
    cuerpos[k]=[dict(p=r['p'],s=r['s'],h=r['h'],f='cuerpos39') for r in v]
parcela={k:v[0][:7] for k,v in json.load(open('catastro39.json')).items()}
porref=defaultdict(list)
for i,c in ids.items():
    if i in cuerpos: porref[c.most_common(1)[0][0]].append(i)
vistos={i for l in porref.values() for i in l}
for i,q in parcela.items():
    if i in cuerpos and i not in vistos: porref[q].append(i)
largo=lambda p,j:math.hypot(p[(j+1)%len(p)][0]-p[j][0],p[(j+1)%len(p)][1]-p[j][1])
CARP=dict(w='f1efe8',m='6e4530',n='33343a',g='3c6b50',z='3a62a8',b='3a62a8',r='8f2f28',t='4f9a92',a='8fa8b5')
hx=lambda s:int(s,16)
sal={};aviso=[];muros=set();lineas=[l.split() for l in open('audit/urbano/documental/fachadas.txt') if l.strip() and l[0]!='#']
for a in lineas:
    muros.add(hx(a[2][:6]))
    for e in a[6:]:
        q,_,v=e.partition('=')
        if q in ('pb','zoc','marco','gal','alero','reja','ult') and len(v)==6: muros.add(hx(v))
PZ={}
def propio(s):
    """Color de puerta o persiana distinto de cualquier muro, para que el validador reconozca el hueco."""
    c=hx(s)
    if c not in PZ:
        d=c
        while d in muros or d in PZ.values(): d+= -1 if d&255 else 257
        PZ[c]=d
    return PZ[c]
for a in lineas:
    ref,_,uno=a[0].partition(':');ex=dict(e.split('=',1) if '=' in e else (e,1) for e in a[6:]);ref=ex.get('ref',ref)[:7]
    if uno: L=[uno]
    else: L=porref.get(ref,[])
    if a[0]=='3455809' or 'ref' in ex: L=porref.get(a[0][:7],[])
    if len(L)!=1:
        # varias huellas en la parcela: solo si el lado pedido existe y es frente en una de ellas
        if a[1]=='*':
            G=[i for i in L if any(x==2 for c in cuerpos[i] for x in c['s'])]
            if len(G)==1: L=G
        else:
            n,j=map(int,a[1].split('.'));L=[i for i in L if n<len(cuerpos[i]) and j<len(cuerpos[i][n]['p']) and cuerpos[i][n]['s'][j]]
        if len(L)!=1: aviso.append((a[0],a[1],'huellas',len(L)));continue
    i=L[0];C=cuerpos[i]
    if a[4]=='-':
        sal.setdefault(i,dict(ref=ref,c=hx(a[2][:6]),l=[],o=a[5]));continue
    if a[1]=='*':
        op=[(c['s'][j]==2,largo(c['p'],j),n,j) for n,c in enumerate(C) for j in range(len(c['p'])) if c['s'][j]]
        if not op: aviso.append((a[0],'sin frente'));continue
        n,j=max(op)[2:]
    else: n,j=map(int,a[1].split('.'))
    if n>=len(C) or j>=len(C[n]['p']): aviso.append((a[0],a[1],'lado inexistente'));continue
    if largo(C[n]['p'],j)<1.3: aviso.append((a[0],a[1],'corto'));continue
    m=hx(a[2][:6]);d=dict(n=n,j=j,c=m,a=a[2][6],k=hx(CARP[a[3]]),f=a[4].split('/'),o=a[5])
    if '?' in ex: d['duda']=1
    for q in ('marco','zoc','pb','reja','gal','alero','carpc','ult'):
        if q in ex: d['k' if q=='carpc' else q]=hx(CARP[ex[q]] if ex[q] in CARP else 'c8813f' if ex[q]=='o' else ex[q])
    for q in ('puerta','persiana'):
        if q in ex: d[q]=propio(ex[q])
    if 'pbn' in ex: d['pbn']=int(ex['pbn'])
    if 'arcos' in ex: d['arcos']=1
    if 'plantas' in ex: d['plantas']=int(ex['plantas'])   # número de plantas comprobado en la calle (fase II)
    if 'mans' in ex: d['mans']=int(ex['mans'])
    e=sal.setdefault(i,dict(ref=ref,c=m,l=[],o=a[5]))
    if any(q['n']==n and q['j']==j for q in e['l']): aviso.append((a[0],a[1],'repetido'));continue
    e['l'].append(d)
# 0.42: el granito del casco es menos amarillo de lo que se transcribió (fotografías CC BY-SA de la Porta de Carlos V y Street View).
# Solo al sur de la ría (z > 500): la orilla de la Misericordia no cambia.
import colorsys
def granito(k,m=.55):
    h,l,v=colorsys.rgb_to_hls((k>>16)/255,(k>>8&255)/255,(k&255)/255);return sum(round(c*255)<<d for c,d in zip(colorsys.hls_to_rgb(h,l,v*m),(16,8,0)))
SUR={i for i,C in cuerpos.items() if all(q[1]>500 for r in C for q in r['p'])}
for i,e in sal.items():
    if i not in SUR: continue
    for q in e['l']:
        if q['a'] in 'PR': q['c']=granito(q['c'])
        for m in ('marco','pb','zoc'):
            if m in q and colorsys.rgb_to_hls((q[m]>>16)/255,(q[m]>>8&255)/255,(q[m]&255)/255)[2]>.12 and .05<colorsys.rgb_to_hls((q[m]>>16)/255,(q[m]>>8&255)/255,(q[m]&255)/255)[0]<.16: q[m]=granito(q[m])
        if q['a'] in 'PSR' and 'marco' not in q: q['marco']=granito(0xb0a18a if q['a']=='S' else 0xa8967c)
# Un color compartido por dos acabados impediría distinguir piedra, ladrillo y revoco: el segundo se desplaza 1/255 de azul.
usos={}
for e in sal.values():
    for q in e['l']:
        t=q['a'] if q['a'] in 'PRL' else '-'
        while usos.setdefault(q['c'],t)!=t: q['c']+=1 if q['c']&255<255 else -9
# plantas por cuerpo: la foto manda si la fachada se ve entera y solo difiere en una planta del dato oficial
disc=[]
for i,e in sal.items():
    e['h']={}
    for n in {q['n'] for q in e['l']}:
        q=max((q for q in e['l'] if q['n']==n),key=lambda q:largo(cuerpos[i][n]['p'],q['j'])*(3 if q['o']=='foto' else 1))
        N,h=len(q['f']),cuerpos[i][n]['h']
        fija=next((q['plantas'] for q in e['l'] if q['n']==n and 'plantas' in q),0)
        if fija: N=fija
        if N==h: continue
        cambia=fija or q['o']=='foto' and 'duda' not in q and abs(N-h)==1
        disc.append(dict(id=i,ref=e['ref'],cuerpo=n,catastro=h,foto=N,aplicada=N if cambia else h))
        if cambia: e['h'][n]=N
    # fachada que fija la cota de la planta baja: la documentada con puerta y más larga
    g=[(largo(cuerpos[i][q['n']]['p'],q['j'])*(2 if re.search('[PDAEKR]',q['f'][0]) else 1)*(1 if q['o']=='foto' else .3),q['n'],q['j']) for q in e['l']]
    if g: e['frente']=max(g)[1:]
json.dump(sal,open('fachadas_doc.json','w'),separators=(',',':'))
json.dump(disc,open('audit/urbano/documental/plantas.json','w'),indent=0)
print(len(lineas),'líneas ·',len(sal),'inmuebles ·',sum(len(e['l']) for e in sal.values()),'fachadas ·',sum(any(q['o']=='foto' for q in e['l']) or e['o']=='foto' for e in sal.values()),'con foto propia')
print('plantas distintas',len(disc),'aplicadas',sum(d['aplicada']==d['foto'] for d in disc));print(len(aviso),aviso)
