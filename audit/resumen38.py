"""Indicadores brutos. FPS son de rAF durante las transiciones, no de paseo."""
from pathlib import Path
import math,statistics,json
carpeta=Path(__file__).parent
def cargar(nombre):
 return json.loads((carpeta/nombre).read_text())
def medidas(a):
 t=sorted(a)
 def p(q):return t[math.ceil(q*len(t))-1]
 fps=[1000/x for x in t if x>0]
 return dict(n=len(t),media_ms=statistics.mean(t),p50_ms=p(.5),p95_ms=p(.95),p99_ms=p(.99),fps_medios=1000/statistics.mean(t),fps_min=min(fps),fps_p05=sorted(fps)[math.ceil(.05*len(fps))-1],fps_p50=statistics.median(fps))
def navegador(f):
 datos=[json.loads(linea) for linea in (carpeta/f).read_text().splitlines()]
 assert len(datos)==4
 salida=[]
 for a,b in [datos[:2],datos[2:]]:
  assert b['estados']==['base','modulo','base','modulo'] and b['patrimonio']=='completo'
  salida.append({**a,**medidas(b['tiempos']), 'heap_mb':b['heap']/1e6,'reaperturas':b['aperturas'][1::2],'glb_ms':next(m[2] for m in b['marcas'] if m[0]=='GLB capilla')})
 return salida
m=cargar('perfil38.json')
assert len(set(i['n'] for i in m))==1
informe=dict(aperturas=navegador('apertura38.jsonl'),cpu_consultas_ms=[statistics.median(a['cpu'] for a in m if a['nuevo']==v) for v in [False,True]])
for file in carpeta.glob('ejecucion-*.json'):
 d=cargar(file.name)
 informe[file.name]={k:d.get(k) for k in ['seed','min','factor','cantidad','flota','asfalto','parados','salto','recargas','parking','maxParado','maxPaso','retencion','causaCola','trafico','segundos']}
 informe[file.name].update(casa_03=[n['casa'] for n in d['noches']],vueltas=d['bus']['vueltas'],subidas=d['bus']['subidas'],bajadas=d['bus']['bajadas'],**{k:d['dias'][-1].get(k) for k in ['viajes','fallos','desvios','esperasLargas','resueltas','maxRecuperacion','conversaciones']})
(carpeta/'resumen38.json').write_text(json.dumps(informe,ensure_ascii=False,indent=2))
