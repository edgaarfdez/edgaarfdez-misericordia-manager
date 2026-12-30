# Paso 2 de 3 · Oclusión y sombra de los focos por vértice, con rayos sobre la malla de cerca. python3 museo46/taller/sombras.py carpeta
# Escribe <pieza>-<nivel>.som.npz con un RGBA por vértice y primitiva: R oclusión ambiental, G/B/A visibilidad de los focos 1 a 3.
import sys,json,struct,subprocess,numpy as np,trimesh
D=sys.argv[1];rng=np.random.default_rng(46)
J=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {PIEZAS46,PRIVADAS46,sitio46} from './museo46/colocacion46.mjs';console.log(JSON.stringify([...PIEZAS46,...PRIVADAS46].map(p=>({...p,S:{giro:sitio46(p).giro,centro:sitio46(p).centro,pos:sitio46(p).pos}}))))"]))
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
def lee(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t=CT[a['componentType']];k=NC[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);s=v.get('byteStride',0) or t().itemsize*k
        r=np.ndarray((a['count'],k),t,B,o,(s,t().itemsize)).astype(np.float64 if t==np.float32 else np.int64);return r
    out=[]
    def anda(i,M,raiz):
        N=j['nodes'][i];L=np.eye(4)
        if 'matrix' in N:L=np.array(N['matrix']).reshape(4,4).T
        else:
            if 'scale' in N:L=np.diag([*N['scale'],1])
            if 'rotation' in N:
                x,y,z,w=N['rotation'];R=np.eye(4);R[:3,:3]=[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]];L=R@L
            if 'translation' in N:T=np.eye(4);T[:3,3]=N['translation'];L=T@L
        M=M@L;raiz=raiz or N.get('name','')
        if 'mesh' in N:
            for q,p in enumerate(j['meshes'][N['mesh']]['primitives']):
                P=acc(p['attributes']['POSITION'])@M[:3,:3].T+M[:3,3];Q=acc(p['attributes']['NORMAL'])@np.linalg.inv(M[:3,:3]);Q/=np.maximum(1e-9,np.linalg.norm(Q,axis=1))[:,None];mt=j['materials'][p['material']] if 'material' in p else {}
                out.append(dict(m=N['mesh'],p=q,raiz=raiz,P=P,N=Q,I=acc(p['indices']).reshape(-1,3),claro=mt.get('alphaMode')=='BLEND' or bool(__import__('re').search('Cristal|Encaje',mt.get('name','')))))
        for c in N.get('children',[]):anda(c,M,raiz)
    for i in j['scenes'][j.get('scene',0)]['nodes']:anda(i,np.eye(4),'')
    return out
def dirs(n):
    i=np.arange(n)+.5;z=1-i/n;r=np.sqrt(1-z*z);a=np.pi*(1+5**.5)*i;return np.c_[r*np.cos(a),r*np.sin(a),z]
import os
hechas={}
for p in J:
    fa=f"{D}/{p['glb']}-a.glb"
    if not os.path.exists(fa):continue
    S=p['S'];g=S['giro'];c,s=np.cos(g),np.sin(g);R=np.array([[c,0,s],[0,1,0],[-s,0,c]]);f=lambda X:(X-S['centro'])@R.T+S['pos']
    sel=lambda L:[q for q in L if not p.get('nodo') or q['raiz']==p['nodo']]
    A=sel(lee(fa));V=[];F=[];n=0
    for q in A:
        if q['claro']:continue
        V.append(f(q['P']));F.append(q['I']+n);n+=len(q['P'])
    k=float(p['pos'][2]);x0=p['pos'][0];z0=-p['pos'][1];h=4.;V.append(np.array([[x0-h,k-.004,z0-h],[x0+h,k-.004,z0-h],[x0+h,k-.004,z0+h],[x0-h,k-.004,z0+h]]));F.append(np.array([[0,2,1],[0,3,2]])+n)
    T=trimesh.Trimesh(np.vstack(V),np.vstack(F),process=False);E=trimesh.ray.ray_pyembree.RayMeshIntersector(T);tam=np.ptp(np.vstack(V[:-1]),axis=0).max();eps=8e-4*max(1,tam/2);H=dirs(96)
    for niv in 'ab':
        if not os.path.exists(f"{D}/{p['glb']}-{niv}.glb"):continue
        L=sel(lee(f"{D}/{p['glb']}-{niv}.glb"));O=hechas.setdefault((p['glb'],niv),{})
        for q in L:
            X=f(q['P']);N=q['N']@R.T;m=len(X);col=np.zeros((m,4));e=eps*(1 if niv=='a' else 4)
            for i in range(0,m,20000):
                a=slice(i,min(m,i+20000));K=a.stop-a.start;mejor=np.zeros((K,4));gana=np.full(K,-1.)
                for lado in (1,-1):   # tela de dos caras: vale la cara que mira hacia fuera, esté como esté la normal
                    M=N[a]*lado;t=np.where(np.abs(M[:,1:2])<.9,[[0,1,0]],[[1,0,0]]);u=np.cross(t,M);u/=np.maximum(1e-9,np.linalg.norm(u,axis=1))[:,None];w=np.cross(M,u)
                    d=(H[None,:,0:1]*u[:,None]+H[None,:,1:2]*w[:,None]+H[None,:,2:3]*M[:,None]);o=np.repeat(X[a]+M*e,len(H),0);hit=E.intersects_first(o,d.reshape(-1,3))>=0
                    ab=1-(hit.reshape(K,-1)*H[None,:,2]).sum(1)/H[:,2].sum()*.92;c=np.zeros((K,4));c[:,0]=ab
                    for r,fo in enumerate(p['focos']):
                        b=np.array([fo[0],fo[2],-fo[1]]);ac=0;ns=8
                        for _ in range(ns):
                            y=b+rng.normal(size=3)*.055;v=y-X[a];l=np.linalg.norm(v,axis=1);v/=l[:,None];ac=ac+(E.intersects_first(X[a]+M*e+v*e,v)<0)
                        c[:,1+r]=ac/ns
                    g_=ab+(.12 if lado==1 else 0);ok=g_>gana;mejor[ok]=c[ok];gana[ok]=g_[ok]
                col[a]=mejor
            O[f"{q['m']}_{q['p']}"]=(np.clip(col,0,1)*255+.5).astype(np.uint8)
        print(p['id'],niv,sum(len(q['P']) for q in L),'vértices, oclusión media',round(float(np.mean([O[f"{q['m']}_{q['p']}"][:,0].mean() for q in L])/255),2),flush=True)
for (k,n),O in hechas.items():np.savez(f'{D}/{k}-{n}.som.npz',**O);open(f'{D}/{k}-{n}.som.json','w').write(json.dumps({a:v.tolist() for a,v in O.items()}))
