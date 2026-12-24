# Registro único: identificador estable, estado real y archivos. Nada figura como integrado.
import json,csv,sys,os,glob,hashlib
sys.path[:0]=['../lib','../vehiculos']; os.chdir('/home/claude/mm/ng/registro')
from fichas import FICHAS
import numpy as np
val=json.load(open('validacion.json')); R=[]
def arch(d,p,lods): return [dict(lod=k,archivo=f'{d}/{p}_LOD{k}.glb',kb=round(os.path.getsize(f'../{D[d]}/{p}_LOD{k}.glb')/1024),triangulos=val[f'{p}_LOD{k}.glb']['tri'],llamadas=val[f'{p}_LOD{k}.glb']['draw']) for k in lods]
D={'vehiculos':'vehiculos/glb','urbano':'urbano/glb','personas/rostros':'personas/glb/rostros','personas/conjuntos':'personas/glb/conjuntos','personas/protagonista':'personas/glb/protagonista'}
import struct
def nodos(f): b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; return json.loads(b[20:20+n])
VEH=[]
for c,f in FICHAS.items():
    F=f(); id=F['id']; g=nodos(f'../vehiculos/glb/{id}_LOD0.glb'); mn=np.full(3,9.);mx=-mn; pos={}
    pad={ch:i for i,q in enumerate(g['nodes']) for ch in q.get('children',[])}
    def w(i): t=np.array(g['nodes'][i].get('translation',[0,0,0]),float); return t+(w(pad[i]) if i in pad else 0)
    for i,q in enumerate(g['nodes']):
        pos[q['name']]=np.round(w(i),4).tolist()
        if 'mesh' in q:
            for p in g['meshes'][q['mesh']]['primitives']: a=g['accessors'][p['attributes']['POSITION']]; mn=np.minimum(mn,np.array(a['min'])+w(i)); mx=np.maximum(mx,np.array(a['max'])+w(i))
    med=np.round(mx-mn,3).tolist(); an=F.get('ancho')
    if 'zf' in F: W=F['ancho']; col=[dict(nombre='inferior',forma='caja',centro=[0,round((F['ymin']+F['ybelt'])/2,3),round((F['zf']+F['zr'])/2,3)],medidas=[W,round(F['ybelt']-F['ymin'],3),round(F['zf']-F['zr'],3)])]; col.append(dict(nombre='superior',forma='caja',centro=[0,round((F['ybelt']+F['ytecho'])/2,3),{'T01':-.75,'F01':-.65,'B01':0}[c]],medidas=[round(W*.88,3),round(F['ytecho']-F['ybelt'],3),{'T01':2.3,'F01':3.6,'B01':10.2}[c]]))
    else: col=[dict(nombre='cuerpo',forma='caja',centro=[0,.55,0],medidas=[.42,1.0,2.05]),dict(nombre='manillar',forma='caja',centro=[0,1.05,.36],medidas=[.80,.16,.20])]
    VEH.append(dict(id=id,nombre=F['nombre'],clase=F['clase'],medidas_xyz=med,ancho_sin_retrovisores=an,batalla=round(F['ejes'][0]-F['ejes'][1],3),radio_rueda=F['r'],matricula_ficticia=F['matricula'],variantes=F['variantes'],materiales_tintables=['PINTURA']+(['PINTURA_3'] if c=='B01' else []),colision=col,nodos=[dict(nombre=q['name'],posicion=pos[q['name']],**({'datos':q['extras']} if 'extras' in q else {})) for q in g['nodes'] if q['name'] not in('VEHICULO','CARROCERIA')]))
    R.append(dict(id=id,bloque='C',nombre=F['nombre']+' · '+F['clase'],categoria='vehiculo',estado='piloto validado; pendiente de aprobación',procedencia='propio, 24-12-2026',medidas=med,maestro=f'maestros/{id}.blend',archivos=arch('vehiculos',id,range(4))))
json.dump(dict(unidad='m',ejes='X izquierda, Y arriba, Z frente',origen='suelo, centro del vehículo',vehiculos=VEH),open('vehiculos.json','w'),ensure_ascii=False,indent=1)
K=json.load(open('../urbano/kit.json'))
for k,q in K.items(): R.append(dict(id='MM-URB-'+k,bloque='A',nombre=q['nombre'],categoria=q['zona'],estado='validado; pendiente de aprobación',procedencia='propio, 24-12-2026',medidas=q['medidas'],apoyo=q['apoyo'],modulo=q['modulo'],nodos=[n for n in q['nodos'] if n!='PIEZA'],maestro='maestros/MM-URB-kit.blend',archivos=arch('urbano','MM-URB-'+k,range(3))))
P=json.load(open('../personas/personas.json'))
ROJ={'MM-CAR-03','MM-CAR-12'}
for k,q in P.items():
    c=q['clase']; d={'rostro':'personas/rostros','conjunto':'personas/conjuntos','protagonista':'personas/protagonista'}[c]; f=q.get('ficha',{})
    nom={'rostro':f"Rostro {k[-2:]} · {f.get('talla')} · {f.get('corte','').replace('_',' ')}",'conjunto':f"Conjunto {k[-2:]} · {q.get('talla')} · {q['conjunto']['arriba'][0]+' y '+q['conjunto']['abajo'][0] if 'conjunto' in q else ''}",'protagonista':'Protagonista, primera propuesta'}[c]
    m='maestros/MM-CAR-01-20.blend' if c=='rostro' and int(k[-2:])<=20 else 'maestros/MM-CAR-21-40.blend' if c=='rostro' else 'maestros/MM-ROP-conjuntos.blend' if c=='conjunto' else 'maestros/MM-PRO-01.blend'
    R.append(dict(id=k,bloque='B',nombre=nom,categoria=c,cuerpo=q.get('talla') or f.get('talla'),estado='candidato validado; pendiente de aprobación',procedencia='propio sobre MakeHuman (CC0), 24-12-2026',maestro=m,archivos=arch(d,k,(0,1))))
# --- existentes: se catalogan, no se rehacen ---
E=[('MM-VIA-'+k,'A',v,'mobiliario viario','existente; reutilizable') for k,v in {}.items()]
via=json.load(open('/home/claude/mm/via/infraestructura-viaria/catalogo/modelos.json'))
for k,v in via.items(): R.append(dict(id='MM-VIA-'+k,bloque='A',nombre=k.replace('_',' ').capitalize(),categoria='mobiliario viario',estado='existente, reutilizado; pendiente de aprobación',procedencia='claude/assets/infraestructura-viaria · bd29ff1',medidas=v['dimensiones'],nodos=v['nodos'],archivos=[dict(lod=i,archivo='infraestructura-viaria/'+v[f'LOD{i}']['archivo'],kb=v[f'LOD{i}']['kb'],triangulos=v[f'LOD{i}']['triangulos']) for i in range(3)]))
for t in('hombre','mujer','robusto','mayor','mayora','adolescente','nino'): R.append(dict(id='MM-CUE-'+t.upper(),bloque='B',nombre=f'Cuerpo base · {t}',categoria='cuerpo',estado='existente, reutilizado',procedencia='claude/assets/animaciones-humanas · c517291',archivos=[dict(lod=i,archivo=f'personajes/01-movimiento-humano/modelos/{t}-LOD{i}.glb') for i in range(3)]))
for id,b,n,c,e,p in [
 ('MM-ANI-BIBLIOTECA','B','143 animaciones humanas','animacion','existente, reutilizado; no se rehace','claude/assets/animaciones-humanas · c517291'),
 ('MM-PAT-TUNICAS','D','Túnicas de la Cofradía','vestimenta','existente; no se rehace; pendiente de aprobación','claude/assets/tunicas-cofradia · 15ee68e'),
 ('MM-PAT-ECCE-V4','D','Santísimo Ecce-Homo v4','imagen','existente; maestro editable NO localizado; pendiente de aprobación','claude/assets-capilla · e12cdc6'),
 ('MM-PAT-TRONO-ECCE','D','Trono del Santísimo Ecce-Homo v1.1','trono','existente; ancla de la imagen resuelta; varales por medir','claude/assets-trono-ecce-homo · 390afdf'),
 ('MM-PAT-TRONO-CLEMENCIA','D','Trono de la Clemencia','trono','existente; pendiente de aprobación','claude/assets/trono-clemencia · f35196c'),
 ('MM-PAT-CORONA','D','Corona procesional de la Clemencia','orfebreria','existente; se conserva','claude/assets/corona-clemencia · 219a6ef'),
 ('MM-PAT-CLEMENCIA-A','D','Clemencia, vestimenta procesional (23-12)','imagen','BLOQUEADO: archivos no localizados','entrega por chat'),
 ('MM-PAT-CLEMENCIA-B','D','Clemencia, rostro posterior a 2009 (24-12)','imagen','BLOQUEADO: archivos no localizados','entrega por chat'),
 ('MM-PAT-SANJUAN-V2','D','San Juan Evangelista v2','imagen','BLOQUEADO: archivos no localizados','entrega por chat'),
 ('MM-PAT-MAGDALENA-V2','D','Santa María Magdalena v2','imagen','BLOQUEADO: archivos no localizados','entrega por chat'),
 ('MM-PAT-SANJUAN-MAGDALENA-V1','D','San Juan y Magdalena v1','imagen','EXCLUIDO: versión rechazada','claude/assets/san-juan-magdalena · b1958b6'),
 ('MM-PAT-ECCE-SENTADO','D','Ecce-Homo sentado de Capilla 2.0','imagen','EXCLUIDO: postura errónea; sigue en el juego','claude/capilla-interior-hiperrealista · 05d3bcf')]: R.append(dict(id=id,bloque=b,nombre=n,categoria=c,estado=e,procedencia=p,archivos=[]))
assert len({r['id'] for r in R})==len(R)
json.dump(dict(version='NG-1.0',fecha='2026-12-24',recursos=R),open('ASSET_REGISTRY.json','w'),ensure_ascii=False,indent=1)
with open('ASSET_REGISTRY.csv','w',newline='',encoding='utf-8-sig') as f:
    w=csv.writer(f,delimiter=';'); w.writerow(['id','bloque','nombre','categoria','estado','procedencia','medidas_m','tri_LOD0','tri_LOD1','tri_LOD2','tri_LOD3','maestro'])
    for r in R: t={a['lod']:a.get('triangulos','') for a in r['archivos']}; w.writerow([r['id'],r['bloque'],r['nombre'],r['categoria'],r['estado'],r['procedencia'],' x '.join(map(str,r.get('medidas',[]))),*[t.get(i,'') for i in range(4)],r.get('maestro','')])
import collections; print(len(R),collections.Counter((r['bloque'],r['categoria'] if r['bloque']!='A' else 'urbano') for r in R)); [print(v['id'],v['medidas_xyz'],v['batalla']) for v in VEH]
print({q['id']:[(a['triangulos'],a['llamadas']) for a in q['archivos']] for q in R if q['categoria'] in('vehiculo','protagonista')})
