import io,struct,json
import numpy as np,cv2
from PIL import Image
from glb import GLB,CV
from cabeza import *
sys.path.insert(1,'/home/claude/mm/ng/lib')
from malla import simplifica
def png(a,q=None):
    b=io.BytesIO(); Image.fromarray(a).save(b,'PNG' if q is None else 'JPEG',**({} if q is None else dict(quality=q,subsampling=0))); return b.getvalue()
class PG(GLB):
    def imagen(s,d,mime):
        s.b+=b'\0'*(-len(s.b)%4); s.j['bufferViews'].append(dict(buffer=0,byteOffset=len(s.b),byteLength=len(d))); s.b+=d; s.j.setdefault('images',[]).append(dict(bufferView=len(s.j['bufferViews'])-1,mimeType=mime)); s.j.setdefault('samplers',[dict(magFilter=9729,minFilter=9987,wrapS=10497,wrapT=10497)]); s.j.setdefault('textures',[]).append(dict(source=len(s.j['images'])-1,sampler=0)); return len(s.j['textures'])-1
    def mat(s,n,col=None,nor=None,orm=None,factor=(1,1,1,1),rug=1.,met=0.,corte=None,doble=False,mezcla=False,barniz=None,escala=1.):
        d=dict(name=n,pbrMetallicRoughness=dict(baseColorFactor=[float(x) for x in factor],metallicFactor=met,roughnessFactor=rug))
        if col is not None: d['pbrMetallicRoughness']['baseColorTexture']=dict(index=col)
        if orm is not None: d['pbrMetallicRoughness']['metallicRoughnessTexture']=dict(index=orm)
        if nor is not None: d['normalTexture']=dict(index=nor,scale=escala)
        if corte: d['alphaMode']='MASK'; d['alphaCutoff']=corte
        if mezcla: d['alphaMode']='BLEND'
        if doble: d['doubleSided']=True
        if barniz: d['extensions']=dict(KHR_materials_clearcoat=dict(clearcoatFactor=barniz,clearcoatRoughnessFactor=.05)); s.j['extensionsUsed']=['KHR_materials_clearcoat']
        s.j.setdefault('materials',[]).append(d); return len(s.j['materials'])-1
    red=1.
    def skin(s,nombre,partes,extra=None):
        P=[]
        for p in partes:
            if s.red<1 and nombre not in('PELO','PESTANAS','OJOS') and len(p['T'])>300:       # reduce sin mover vértices: pesos y UV intactos
                T=simplifica(p['V'],p['T'],int(len(p['T'])*s.red),.006); u,i=np.unique(T,return_inverse=True); p=dict(p,T=i.reshape(-1,3),**{q:np.asarray(p[q])[u] for q in('V','N','UV','C','W') if p.get(q) is not None})
            s.cuenta=getattr(s,'cuenta',0)+len(p['T'])
            V=p['V']@CV.T; W=p['W']; ix=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,ix,1); w=np.round(w/w.sum(1,keepdims=True)*65535); w[:,0]+=65535-w.sum(1); ix=np.where(w>0,ix,0)
            a=dict(POSITION=s.dato(V.astype('<f4'),'VEC3',5126,destino=34962,mm=True),NORMAL=s.dato((p['N']@CV.T).astype('<f4'),'VEC3',5126,destino=34962))
            if p.get('UV') is not None: a['TEXCOORD_0']=s.dato(np.asarray(p['UV']).astype('<f4'),'VEC2',5126,destino=34962)
            if p.get('C') is not None: C=np.asarray(p['C']); C=np.repeat(C[:,None],3,1) if C.ndim==1 else C; a['COLOR_0']=s.dato((np.c_[C,np.ones(len(C))]*65535).clip(0,65535).astype('<u2'),'VEC4',5123,True,34962)
            a.update(JOINTS_0=s.dato(ix.astype('<u1'),'VEC4',5121,destino=34962),WEIGHTS_0=s.dato(w.astype('<u2'),'VEC4',5123,True,34962)); g=len(V)>65535
            P.append(dict(attributes=a,indices=s.dato(p['T'].astype('<u4' if g else '<u2').ravel(),'SCALAR',5125 if g else 5123,destino=34963),material=p['mat']))
        s.j.setdefault('meshes',[]).append(dict(name=nombre,primitives=P)); s.j['nodes'].append(dict(name=nombre,mesh=len(s.j['meshes'])-1,skin=0,**({'extras':extra} if extra else {}))); s.j['scenes'][0]['nodes'].append(len(s.j['nodes'])-1)
def en_cabeza(n): W=np.zeros((n,len(HUESOS))); W[:,IH['head']]=1; return W
def cabeza_glb(g,talla,f,N=1024,dens=1.):
    top=topologia(talla); P=forma(talla,f); c=top['c']; col,nor,orm,dat=piel(top,P,f,N); V=P[top['vi']]; tri=0
    mp=g.mat('PIEL_ROSTRO',g.imagen(png(col,88),'image/jpeg'),g.imagen(png(nor,88),'image/jpeg'),g.imagen(png(cv2.resize(orm,(N//2,N//2),interpolation=cv2.INTER_AREA),88),'image/jpeg'),escala=.8)
    # normales sin costura en la nuca
    q=np.unique(top['vi'],return_inverse=True); Nn=normales(V,top['T']); g.skin('CABEZA',[dict(V=V,N=Nn,UV=top['uv'],T=top['T'],W=c['W'][top['vi']],mat=mp)],dict(rostro=f.get('id'),tono_piel=[round(float(x),4) for x in s2l(PIEL[f.get('piel','clara')][0])])); tri+=len(top['T'])
    if top['boca']:
        bi=np.unique(np.concatenate([np.array(x) for x in top['boca']])); r=dict(zip(bi,range(len(bi)))); T=np.array([[r[x[0]],r[x[j]],r[x[j+1]]] for x in top['boca'] for j in range(1,len(x)-1)]); v=P[bi]; g.skin('BOCA',[dict(V=v,N=normales(v,T),T=T,W=c['W'][bi],mat=g.mat('BOCA',factor=(.09,.018,.016,1),rug=.5))]); tri+=len(T)
    mo=g.mat('OJOS',g.imagen(png(ojo(f),92),'image/jpeg'),rug=.12,barniz=1.); L=[]
    for s_ in 'lr':
        o=P[top['ojos'][s_]]; ce=o.mean(0); r=(o[:,2].max()-o[:,2].min())/2; ce=(o.max(0)+o.min(0))/2; ce[1]=o[:,1].min()+r*1.0; v,n,u,t=malla_ojo(ce,r*.995); L.append(dict(V=v,N=n,UV=u,T=t,W=en_cabeza(len(v)),mat=mo)); tri+=len(t)
    g.skin('OJOS',L); mt=g.mat('PESTANAS',g.imagen(png(tex_pest()),'image/png'),rug=.8,corte=.4,doble=True); L=[]
    for (ff,tf,cual) in top['pest']:
        vi=np.unique(np.concatenate([np.array(x) for x in ff])); r=dict(zip(vi,range(len(vi)))); T=np.array([[r[x[0]],r[x[j]],r[x[j+1]]] for x in ff for j in range(1,len(x)-1)]); uv=np.zeros((len(vi),2)); [uv.__setitem__(r[a],top['vt'][t]) for x,y in zip(ff,tf) for a,t in zip(x,y)]
        v=P[vi]; uv=(uv-uv.min(0))/np.ptp(uv,axis=0); dy=np.corrcoef(uv[:,1],v[:,1])[0,1]; uv[:,1]=uv[:,1] if dy>0 else 1-uv[:,1]; corto=(.55 if cual==1 else .92)*(1. if f.get('genero',1)<.5 else .72); ra=uv[:,1]>.8; ro=np.flatnonzero(ra); j=ro[np.abs(uv[:,0][:,None]-uv[ro,0][None]).argmin(1)]; v=np.where(ra[:,None],v,v[j]+(v-v[j])*corto); L.append(dict(V=v,N=np.tile([0,-1.,0],(len(v),1)),UV=uv,T=T,W=en_cabeza(len(v)),mat=mt)); tri+=len(T)
    g.skin('PESTANAS',L); h=pelo(top,P,f,dat,dens)
    if h:
        co=s2l(f.get('pelo','#3a271b')); hm=g.mat('PELO',g.imagen(png(tex_pelo(512,2,ESTILOS[f['corte']].get('rizo',0))),'image/png'),factor=(*np.clip(co*2.5,0,1),1),rug=.55,corte=.42,doble=True); W=en_cabeza(len(h['V'])); zz=h['V'][:,2]; nk=top['nk'][2]; w=sm(nk+.02,nk-.10,zz); W[:,IH['head']]=1-w*.8; W[:,IH['neck_01']]=w*.4; W[:,IH['spine_03']]=w*.4
        L=[dict(V=h['V'],N=h['N'],UV=h['UV'],T=h['T'],C=np.clip(h['C'],0,1),W=W,mat=hm)]; st=ESTILOS[f['corte']]
        if st.get('bola') or st.get('cola'): x=recogido(top,dat,st,f); L.append(dict(x,W=en_cabeza(len(x['V'])),mat=hm))
        g.skin('PELO',L,dict(corte=f['corte'])); tri+=sum(len(x['T']) for x in L)
    return tri,dat
def recogido(top,dat,st,f):
    """Moño o coleta con mechones."""
    e,k=dat['e'],dat['k']; c=top['cen']; o=np.array([0,c[1]+.098*k,e[2]+st['moño']*k]); g=np.random.default_rng(4); V=[];N=[];U=[];T=[];C=[]; n=150 if st.get('bola') else 170; m=9
    for i in range(n):
        if st.get('bola'):
            a=g.uniform(0,2*np.pi); R=g.uniform(.020,.034)*k; t=np.linspace(0,g.uniform(2.2,4.),m+1)+a; b=g.uniform(-.9,.9); X=o+np.c_[R*np.cos(t)*np.cos(b*.6),np.full(m+1,.012*k)+R*.62*np.sin(b)+R*.25,R*np.sin(t)]; NN=X-o-[0,.010*k,0]
        else:
            a=g.uniform(0,2*np.pi); r=g.uniform(.2,1)*.017*k; L=g.uniform(.14,.20)*k; t=np.linspace(0,1,m+1); X=o+np.c_[r*np.cos(a)*(1+.5*np.sin(np.pi*t))*(1-.4*t),.004*k+.040*k*np.sin(np.pi*.55*np.minimum(t*2.2,1))+r*np.sin(a)*.6,-L*t**1.25+.012*k*np.sin(np.pi*t)]; NN=np.c_[np.full(m+1,np.cos(a)),np.full(m+1,.4+.6*np.sin(a)),np.full(m+1,.1)]
        D=np.gradient(X,axis=0); D/=np.linalg.norm(D,axis=1,keepdims=True); NN=NN/np.linalg.norm(NN,axis=1,keepdims=True); s=np.cross(D,NN); s/=np.maximum(np.linalg.norm(s,axis=1,keepdims=True),1e-9); w=.007*k; z=len(V)*0+sum(len(x) for x in V); V.append(np.stack([X-s*w,X+s*w],1).reshape(-1,3)); N.append(np.repeat(NN,2,0)); q=g.integers(0,3); u=np.zeros((m+1,2,2)); u[:,0,0]=q/4+.012; u[:,1,0]=q/4+.238; u[...,1]=np.linspace(.02,.98 if not st.get('bola') else .6,m+1)[:,None]; U.append(u.reshape(-1,2)); C.append(np.full(2*(m+1),g.uniform(.7,1.05)))
        for j in range(m): T+=[(z+2*j,z+2*j+1,z+2*j+2),(z+2*j+1,z+2*j+3,z+2*j+2)]
    return dict(V=np.vstack(V),N=np.vstack(N),UV=np.vstack(U),T=np.array(T),C=np.clip(np.concatenate(C),0,1))
if __name__=='__main__':
    import sys,time
    F=[dict(id='R01',talla='hombre',genero=1.,edad=.56,piel='media',pelo='#2c1d15',corte='corto_clasico',iris='castano',sem=1),dict(id='R02',talla='mujer',genero=0.,edad=.54,piel='clara',pelo='#4a2c1a',corte='media_melena',iris='verde',sem=2),dict(id='R03',talla='mayor',genero=1.,edad=.92,piel='rosada',pelo='#b9b4ab',corte='corona',calva=1.,iris='gris',sem=3),dict(id='R04',talla='nino',genero=.6,edad=.20,piel='clara',pelo='#6b4529',corte='flequillo',iris='castano',pecas=.7,sem=4)]
    for f in F: t=time.time(); g=PG(f['talla']); g.esqueleto(f['talla']); n,_=cabeza_glb(g,f['talla'],f); print(f['id'],n,g.guarda(f"/tmp/{f['id']}.glb")//1024,'KB',round(time.time()-t,1))
