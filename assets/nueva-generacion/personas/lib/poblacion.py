# Cuarenta rostros. Fichas propias: ninguna parte de la fotografía o identidad de una persona.
import numpy as np
from persona_glb import *
RANGO={'nose/nose-hump':(-.5,.7),'nose/nose-scale-horiz':(-.5,.6),'nose/nose-scale-vert':(-.6,.4),'nose/nose-scale-depth':(-.7,.4),'nose/nose-point-width':(-.6,.6),'nose/nose-point':(-.5,.6),'nose/nose-width1':(-.5,.5),'nose/nose-width3':(-.6,.6),'nose/nose-flaring':(-.5,.5),'nose/nose-volume':(-.6,.3),'nose/nose-base':(-.4,.5),
 'mouth/mouth-scale-horiz':(-.6,.6),'mouth/mouth-lowerlip-volume':(-.4,.7),'mouth/mouth-upperlip-volume':(-.3,.7),'mouth/mouth-angles':(.25,.85),'mouth/mouth-trans':(-.35,.35),'mouth/mouth-cupidsbow':(-.5,.5),'mouth/mouth-philtrum-volume':(-.5,.5),
 'chin/chin-width':(-.6,.6),'chin/chin-height':(-.5,.4),'chin/chin-prominent':(-.5,.5),'chin/chin-bones':(-.6,.6),'chin/chin-cleft':(-.3,.5),'cheek/cheek-bones':(-.6,.7),'cheek/cheek-volume':(-.7,.7),'cheek/cheek-inner':(-.4,.4),
 'eyes/eye-scale':(-.35,.35),'eyes/eye-height2':(-.4,.5),'eyes/eye-corner2':(-.5,.5),'eyes/eye-eyefold':(-.5,.5),'eyes/eye-bag':(-.5,.3),'eyebrows/eyebrows-trans':(-.5,.5),'eyebrows/eyebrows-angle':(-.5,.5),'forehead/forehead-scale-vert':(-.4,.4),'forehead/forehead-temple':(-.5,.5),'forehead/forehead-nubian':(-.4,.4),'ears/ear-scale':(-.5,.4),'ears/ear-wing':(-.5,.5)}
FORMAS=['head-oval','head-round','head-rectangular','head-square','head-triangular','head-diamond','head-invertedtriangular']
CAST=['#17110e','#241812','#2f1f15','#3a271a','#4a3020','#5e3e28','#77532f','#94703f','#6a3420']; CANAS=['#8d8882','#b5b0a8','#d3cfc8','#6f6a64']
def ficha(i):
    """Reparto: 12 hombres, 12 mujeres, 5 y 5 mayores, 3 y 3 menores de 12 a 17 y niños."""
    g=np.random.default_rng(700+i); gr=(['hombre']*9+['robusto']*3+['mujer']*12+['mayor']*5+['mayora']*5+['adolescente']*3+['nino']*3)[i]; fem=gr in('mujer','mayora') or (gr=='adolescente' and i==35) or (gr=='nino' and i==38)
    ed={'hombre':g.uniform(.50,.74),'robusto':g.uniform(.56,.76),'mujer':g.uniform(.50,.74),'mayor':g.uniform(.82,.95),'mayora':g.uniform(.80,.94),'adolescente':g.uniform(.36,.42),'nino':g.uniform(.18,.25)}[gr]; am=.55 if gr=='nino' else .7 if gr=='adolescente' else 1.
    ra={k:round(float(g.uniform(a,b)*am),3) for k,(a,b) in RANGO.items() if g.random()<.72 or k=='mouth/mouth-angles'}; ra['head/'+FORMAS[g.integers(0,7)]]=round(float(g.uniform(.25,.75)*am),3)
    or_,mz,pi=('caucasian',1.,g.choice(['porcelana','clara','clara','rosada','media','oliva'])); 
    if i in(4,19): or_,mz,pi='african',.85,g.choice(['morena','oscura'])
    if i in(7,16): or_,mz,pi='asian',.85,'media'
    if i in(10,21): or_,mz,pi='african',.30,'tostada'
    pelo=CAST[g.integers(0,len(CAST))] if mz==1. and or_=='caucasian' else CAST[g.integers(0,2)]
    if gr in('mayor','mayora'): pelo=CANAS[g.integers(0,4)] if gr=='mayor' or g.random()<.65 else '#5a3a28'
    elif ed>.68 and not fem and g.random()<.5: pelo='#5b534c'
    co=dict(hombre=['corto_clasico','corto_punta','rapado','peinado_atras','rizado_corto','corona','flequillo','calvo','corto_clasico'],robusto=['corto_clasico','corona','rapado'],mujer=['media_melena','bob','largo_liso','largo_ondulado','moño','cola','pixie','largo_ondulado','bob','moño','media_melena','cola'],mayor=['corona','corto_clasico','calvo','peinado_atras','corona'],mayora=['corto_mayor','bob','moño','corto_mayor','pixie'],adolescente=['corto_punta','flequillo','cola'],nino=['flequillo','corto_punta','media_melena'])[gr]
    base_=dict(hombre=0,robusto=9,mujer=12,mayor=24,mayora=29,adolescente=34,nino=37)[gr]; co=co[(i-base_)%len(co)]
    if i==4: co='rapado'
    if i==19: co='moño'
    f=dict(id=f'MM-CAR-{i+1:02d}',talla=gr,genero=(g.uniform(0,.08) if fem else g.uniform(.9,1.)) if gr not in('adolescente','nino') else (.15 if fem else .85),edad=round(float(ed),3),peso=round(float({'robusto':g.uniform(.75,1.)}.get(gr,g.uniform(.35,.72))),3),musculo=.5,origen=or_,mezcla=mz,piel=str(pi),pelo=pelo,corte=co,iris=str(g.choice(['castano','castano','castano','miel','verde','gris','azul'])) if or_=='caucasian' else 'negro',rasgos=ra,asim=.35,cejas=round(float(g.uniform(.75,1.2)),2),arco=round(float(g.uniform(.2,.9)),2),pecas=round(float(max(0,g.uniform(-.8,.7))),2),sombra=round(float(g.uniform(.25,1.1)),2),labios=bool(fem and ed>.45 and g.random()<.45),entradas=round(float(g.uniform(0,.9)),2),calva=1. if co in('corona','calvo') else 0.,cubre=.75 if co=='calvo' and ed<.7 else 1.,sem=700+i)
    if co=='calvo' and ed>.7: f['cubre']=.25
    if not fem and ed>.48 and g.random()<.42: f['barba']=round(float(g.uniform(.35,1.)),2)
    return f
if __name__=='__main__':
    import sys,os,json,time
    from multiprocessing import Pool
    sal=sys.argv[1]; N=int(sys.argv[2]); ids=[int(x) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else range(40); os.makedirs(sal,exist_ok=True)
    def uno(i): f=ficha(i); g=PG(f['talla']); g.esqueleto(f['talla']); n,_=cabeza_glb(g,f['talla'],f,N); b=g.guarda(f"{sal}/{f['id']}.glb"); return dict(f,tri=int(n),kb=b//1024)
    with Pool(2) as p: R=p.map(uno,ids,chunksize=1)
    json.dump(R,open(f'{sal}/rostros.json','w'),ensure_ascii=False,indent=1); print(len(R),sum(r['kb'] for r in R)//1024,'MB',max(r['tri'] for r in R))
