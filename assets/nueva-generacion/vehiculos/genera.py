import sys,os,json,time; sys.path[:0]=['/home/claude/mm/ng/lib','/home/claude/mm/ng/vehiculos']
from fichas import *
def genera(cod,niveles=(0,1,2,3),sal='/home/claude/mm/ng/vehiculos/glb'):
    os.makedirs(sal,exist_ok=True); F=FICHAS[cod](); o={}
    for k in niveles:
        t=time.time(); P=(F['constructor'] if 'constructor' in F else construye)(F,k); g,tri=P.glb(F.get('mats',{}),dict(id=F['id'],nombre=F['nombre'],lod=k,unidad='m',frente='+Z'),F['matricula'] if k<2 else None)
        ru=f"{sal}/{F['id']}_LOD{k}.glb"; b=g.guarda(ru); o[k]=dict(tri=int(tri),kb=round(b/1024),nodos=len(g.j['nodes']),mats=len(g.j['materials']),prims=sum(len(m['primitives']) for m in g.j['meshes'])); print(cod,k,o[k],round(time.time()-t,1),flush=True)
    return F,o
if __name__=='__main__':
    for c in sys.argv[2:]: genera(c,[int(x) for x in sys.argv[1]])
