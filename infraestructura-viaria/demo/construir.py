"""Monta demo/index.html en un solo archivo. python3 infraestructura-viaria/demo/construir.py infraestructura-viaria/fuente/ortofoto_pnoa.jpg   (6200×5760 a 0,15 m/px, origen E 612620, N 4834980)"""
import sys,json,base64,subprocess,re
from pathlib import Path
import numpy as np,cv2
AQ=Path('infraestructura-viaria');sys.path.insert(0,str(AQ/'fuente'))
import geometria as G
b=lambda a:base64.b64encode(a.tobytes()).decode()
M=cv2.imread(sys.argv[1]);m=(abs(M.astype(int)-40)<=2).all(2);M[m]=(206,212,205)
M=cv2.resize(M,(3100,2880),interpolation=cv2.INTER_AREA);ok,j=cv2.imencode('.jpg',M,[cv2.IMWRITE_JPEG_QUALITY,74])
P=3;W=930//P+1;H=864//P+1;E,N=np.meshgrid(620+np.arange(W)*P,980+np.arange(H)*P);xz=[G.juego(e,n) for e,n in zip(E.ravel(),N.ravel())]
S={}
sup=json.load(open('viario20.json'))['surfaces'];Q=list(xz)
for t,_,h,p in sup:S.setdefault(t,[]).append((h/1000,np.array(p,float).reshape(-1,2)/1000))
off={}
for t,L in S.items():
    for h,p in L:off.setdefault(t,[]).append((len(Q),h,p));Q+=p.tolist()
json.dump(dict(puntos=[[float(a),float(c)] for a,c in Q]),open('/tmp/d_in.json','w'));subprocess.run(['node',str(AQ/'fuente/cotas.mjs'),'/tmp/d_in.json','/tmp/d_out.json'],check=True)
Y=np.array(json.load(open('/tmp/d_out.json'))['y'])
pos=np.array([[x,y,z] for (x,z),y in zip(xz,Y)],np.float32);uv=np.stack([(E.ravel()-620)/930,(N.ravel()-980)/864],1).astype(np.float32)
i=np.arange((H-1)*W).reshape(H-1,W)[:,:-1].ravel();idx=np.stack([i,i+W,i+1,i+1,i+W,i+W+1],1).ravel()
a,c,d=pos[idx[0]],pos[idx[1]],pos[idx[2]]
if np.cross(c-a,d-a)[1]<0:idx=idx.reshape(-1,3)[:,[0,2,1]].ravel()
jg={}
for t,L in off.items():
    A=np.concatenate([np.stack([p[:,0],Y[k:k+len(p)]+h,p[:,1]],1) for k,h,p in L]).astype(np.float32);T=A.reshape(-1,3,3);n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0])[:,1]<0;T[n]=T[n][:,[0,2,1]];jg[t]=dict(pos=b(T))
cat=json.load(open(AQ/'catalogo/infraestructura.json'))
usa={c['modelo'] for s in cat['semaforos'] for c in s['cabezas']}|{'FAROLA_BACULO','BANCO','FUENTE','REGISTRO','CONTENEDOR_VERDE','CONTENEDOR_AMARILLO'}|{'SENAL_'+q['codigo'].replace('-','') for q in cat['senales_pendientes']}
glb={f'glb/kit/{n}.glb':base64.b64encode((AQ/f'glb/kit/{n}.glb').read_bytes()).decode() for n in usa}
glb|={f'glb/{f.name}':base64.b64encode(f.read_bytes()).decode() for f in (AQ/'glb').glob('marcas_*.glb')}
D=dict(catalogo=cat,foto='data:image/jpeg;base64,'+base64.b64encode(j.tobytes()).decode(),terreno=dict(pos=b(pos),uv=b(uv),idx=b(idx.astype(np.uint32))),juego=jg,glb=glb)
js=subprocess.run(['npx','esbuild',str(AQ/'demo/pagina.js'),'--bundle','--format=esm','--minify','--log-level=error','--alias:three/addons=three/examples/jsm'],capture_output=True,text=True,check=True).stdout
h=(AQ/'demo/pagina.html').read_text().replace('/*DATOS*/',json.dumps(D,ensure_ascii=False).replace('</','<\\/')).replace('/*CODIGO*/',js.replace('</script','<\\/script'))
(AQ/'demo/index.html').write_text(h);print(len(h)//1024,'KB')
