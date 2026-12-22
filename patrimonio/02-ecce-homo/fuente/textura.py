from color import *; import time,sys; from luz import ganancias; T0=time.time()
S=int(sys.argv[1]) if len(sys.argv)>1 else 8192; DT='tex8' if S>4096 else 'tex'; __import__('os').makedirs(DT,exist_ok=True)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def dif(x,it):
    for _ in range(it): x=L@x
    return x
VV=['P1130680','P1130619','P1130624','P1130625','P1130685','P1130684','DSC0285','P1130668','ecce-homo-rostro']; PREF={'P1130668':.02,'ecce-homo-rostro':.02,'DSC0285':.25,'P1130684':.05,'P1130685':.4}
d=dict(np.load('mvs/h5.npz'));V,F,piel,cav=d['V'],d['F'],d['piel'],d['cav'];n=len(V);L=lap(F,n);Vn=taubin(V,L,np.ones(n),60);N=d['Ns'];N=N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12);h0_=np.load('mvs/h5_antes.npz');s0=escena(h0_['V'],h0_['F']);s=escena(V,F);VS=d['Vs'];sue=(np.arange(n)>=int(d['n0']))&~d['patch']; print('parche izquierdo',d['patch'].sum()); A=dict(np.load('mvs/lodA.npz'))
import os
CA='mvs/cache_tex.npz'; vig=os.path.exists(CA) and os.path.getmtime(CA)>os.path.getmtime('mvs/h5.npz') and '--nuevo' not in sys.argv
if vig:
    z=np.load(CA,allow_pickle=True); gl,ao,has,esc,mp=z['gl'],z['ao'],z['has'],z['esc'],z['mp']; G={k:z['G_'+k] for k in VV}; lo={k:z['lo_'+k] for k in VV}; esc=esc*np.array([.93,1.0,1.08]); del h0_; import gc; gc.collect(); print('reutilizo cálculos previos')
else:
    C={}
    for k in VV: LIN.clear(); c,cs,ok=muestra(k,VS,N,s0,lineal(k),tolv=.012,cosm=.10); C[k]=(c.astype(np.float32),cs.astype(np.float32),ok)
    G=ganancias(C,VV); [print(k,G[k].round(2)) for k in VV]
    # luz del foco sobre la forma final
    lz=np.load('mvs/luz.npz'); l,cc=lz['l'],lz['c']; vis=np.zeros(n)
    for a in np.linspace(-.03,.03,3):
        for b in np.linspace(-.03,.03,3): q=l+np.array([a,0,b]);q/=np.linalg.norm(q); vis+=~np.isfinite(s0.cast_rays(o3d.core.Tensor(np.c_[VS+N*.02,np.broadcast_to(q,V.shape)].astype(np.float32)))['t_hit'].numpy())/9
    E=cc[0]+cc[1]*np.clip(N@l,0,1)*dif(vis,6); E/=cc.sum(); np.save('mvs/E.npy',E); print('luz',round(time.time()-T0))
    # oclusión ambiental
    NV=normv(Vn,F); rng=np.random.default_rng(3); ao=np.zeros(n)
    for i in range(48):
        q=rng.normal(size=(n,3));q/=np.linalg.norm(q,axis=1,keepdims=True);q=NV+q*.98;q/=np.linalg.norm(q,axis=1,keepdims=True); t=s.cast_rays(o3d.core.Tensor(np.c_[V+NV*.004,q].astype(np.float32)))['t_hit'].numpy(); ao+=np.clip(t/.55,0,1)
    ao=dif(ao/48,2); print('oclusión',round(time.time()-T0))
    # frecuencias bajas por vista y consenso
    lo={}; acc=[]; IT=150
    for k in VV:
        c,cs,ok=C[k]; m=(ok&(c.max(1)<.97)&(cs>.14)).astype(np.float32); lg=np.log(c*G[k].astype(np.float32)+.0018); dn=dif(m,IT); lo[k]=(dif(lg*m[:,None],IT)/np.maximum(dn,1e-3)[:,None]).astype(np.float32); acc.append((np.where((dn>.25)[:,None],lo[k],np.nan),m*np.clip(cs,0,1)**2*{'ecce-homo-rostro':.05,'P1130668':.05}.get(k,1.)*(dn>.25)))
    X=np.stack([a for a,_ in acc]);W=np.stack([w for _,w in acc])
    with np.errstate(all='ignore'): md=np.nanpercentile(X.mean(2),42,axis=0)
    Wd=dif(W.T,30).T*np.exp(-np.nan_to_num(np.maximum(X.mean(2)-md,0)/.22,nan=9)**2)+1e-9*np.isfinite(X[...,0]); ds=Wd.sum(0); gl=(np.nan_to_num(X)*Wd[...,None]).sum(0)/np.maximum(ds,1e-12)[:,None]; has=ds>1e-8
    gl=gl-np.log(np.maximum(E,.16))[:,None]*np.where(piel>.5,1,.85)[:,None]
    # sin foto: simétrico o media de su clase
    j=cKDTree(V[has]).query(V[~has]*[-1,1,1],distance_upper_bound=.25); src=gl[has]; hp=piel<.3; mh=np.median(gl[has&hp&(E>.3)],0); mp=np.median(gl[has&(piel>.8)],0); fill=np.where(np.isfinite(j[0])[:,None],src[np.minimum(j[1],len(src)-1)],np.where((piel[~has]>.5)[:,None],mp,mh)); gl[~has]=fill
    # el pelo en zona de penumbra no pierde su castaño: se acerca a la mediana del pelo iluminado
    dk=hp&(gl.mean(1)<mh.mean()-.25); gl[dk]=gl[dk]*.45+(mh-.08)*.55; gl=dif(gl,40); print('piel',np.exp(mp).round(3),'pelo',np.exp(mh).round(3),'sin foto',(~has).mean().round(3),round(time.time()-T0))
    # el foco no baña el rostro por igual: se resta su caída espacial (polinomio suave ajustado a la piel); la mancha y la barba afeitada quedan
    def pol(X): x,y,z=(X-np.array([0,0,-.4])).T; x,z=np.clip(x,-1.1,1.1),np.clip(z,-1.4,1.8); return np.stack([np.ones(len(x)),x,z,y,x*x,z*z,x*z,y*y,x*y,z*y,x**3,z**3,x*x*z,x*z*z],1)
    sk=has&(piel>.85)&(V[:,1]>-.5)&(cav<.01)&(d['rasgo']<.4); i=np.where(sk)[0][::7]; Ax=pol(VS[i]); lm=gl.mean(1); PV=pol(VS)
    def ajp(b):
        w=np.ones(len(i))
        for _ in range(14): p_=np.linalg.lstsq((Ax.T@(Ax*w[:,None]))+1e-3*np.eye(Ax.shape[1]),Ax.T@(w*b),rcond=None)[0]; r_=b-Ax@p_; w=1/(1+(r_/.15)**2)
        return np.clip(PV@p_,b.min(),b.max())-np.median(b)
    cor=np.stack([ajp(gl[i,c]) for c in range(3)],1); cL=cor.mean(1); print('caída del foco (log) p5-p95',np.percentile(cL[sk],[5,95]).round(2))
    # fuera de la piel vale la caída medida en la piel más próxima (sin extrapolar) y no se toca el tono
    ks=np.where(sk)[0][::60]; jn=cKDTree(VS[ks]).query(VS,k=1,eps=.2,workers=2)[1]; cL=dif(cL[ks][jn],60); sp=dif(sm(.4,.85,piel),20)
    gl=gl-cL[:,None]*(.75+.25*sp)[:,None]-.35*(cor-cor.mean(1)[:,None])*(sp*(piel>.02))[:,None]
    md_=np.median(gl[sk].mean(1)); q=gl.mean(1)-md_; gl+=(np.where(q>0,.20*np.tanh(q/.20),q)-q)[:,None]; q=gl.mean(1)-md_; gl+=(np.where(q<0,.62*q,q)-q)[:,None]*(sp*(piel>.5)*(d['rasgo']<.4))[:,None]
    # misma regla para todo: los tonos muy oscuros se abren un poco (sin máscara de clase, sin costuras)
    q=gl.mean(1)-md_; gl+=(np.where(q<-1.2,-1.2+(q+1.2)*.93,q)-q)[:,None]+sm(1.1,2.2,-q)[:,None]*np.array([-.16,-.02,.12]); mh=np.median(gl[has&hp],0)
    ex=np.maximum(gl.mean(1)-(mh.mean()+.6),0)*(piel<.2)*(sue|(V[:,1]<-.8)); ex_=sm(0,.35,ex)[:,None]; gl=gl*(1-ex_)+mh*ex_; gl=dif(gl,12); uf=dif(((~has)&hp).astype(float),200)[:,None]; gg=dif(gl,900); uf=np.clip(uf*1.6,0,1)*(1-sm(.1,.4,piel))[:,None]; gl=gl*(1-uf)+gg*uf
    c_,cs_,ok_=C['P1130619']; m_=ok_&(piel>.9)&(c_.max(1)<.85)&(c_.mean(1)>.15); tono=np.median(c_[m_]/c_[m_].mean(1,keepdims=True),0); mp=np.median(gl[sk],0); tono=tono/tono.mean(); esc=.60*(tono*.45+np.array([.93,.99,1.08])*.55)/np.exp(mp); print('tono 619 BGR',tono.round(3),'escala',esc.round(2),'pelo final',(np.exp(np.median(gl[has&hp],0))*esc).round(3))
    np.savez(CA,gl=gl,ao=ao,has=has,esc=esc,mp=mp,**{'G_'+k:G[k] for k in VV},**{'lo_'+k:lo[k] for k in VV})
np.savez('mvs/bajas.npz',gl=gl.astype(np.float32),ao=ao.astype(np.float32),has=has)
# --- téxeles
uv=A['uv'];Fa=A['F'];Va=A['V'];np.concatenate([np.array([len(Fa),S],np.int32).tobytes() and np.frombuffer(np.array([len(Fa),S],np.int32).tobytes(),np.uint8),np.frombuffer(uv[Fa].astype(np.float32).tobytes(),np.uint8)]).tofile('mvs/r.bin'); subprocess_=__import__('subprocess').run(['./ras','mvs/r.bin','mvs/ro.bin'],check=True)
idm=np.memmap('mvs/ro.bin',np.int32,'r',shape=(S,S)); bam=np.memmap('mvs/ro.bin',np.float32,'r',offset=4*S*S,shape=(S,S,2)); V0=A['V0'];F0=A['F0'];Na0=normv(V0,F0);Na=Na0[A['vm']]
e1=Va[Fa[:,1]]-Va[Fa[:,0]];e2=Va[Fa[:,2]]-Va[Fa[:,0]];du1=uv[Fa[:,1]]-uv[Fa[:,0]];du2=uv[Fa[:,2]]-uv[Fa[:,0]];det=du1[:,0]*du2[:,1]-du2[:,0]*du1[:,1];det=np.where(np.abs(det)<1e-14,1e-14,det); Tf=(e1*du2[:,1:2]-e2*du1[:,1:2])/det[:,None]; Tv=np.zeros_like(Va)
for i in range(3):
    for c in range(3): Tv[:,c]+=np.bincount(Fa[:,i],Tf[:,c],len(Va))
np.savez('mvs/tan.npz',Tv=Tv)
col=np.zeros((S,S,3),np.uint8);nrm=np.full((S,S,3),(255,128,128),np.uint8);orm=np.zeros((S,S,3),np.uint8);dsp=np.full((S,S),32768,np.uint16);msk=np.zeros((S,S,3),np.uint8); B=192; res={k:CAM[k]['K'][0]/np.linalg.norm(centro(k)) for k in VV}; H_={k:foto(k) for k in VV}; LIN.clear(); N2=normv(V,F)
for y0 in range(0,S,B):
    idd=np.asarray(idm[y0:y0+B]); yy,xx=np.where(idd>=0)
    if len(yy)==0: continue
    f=idd[yy,xx]; b=np.asarray(bam[y0:y0+B])[yy,xx]; w=np.c_[1-b.sum(1),b]; P=(Va[Fa[f]]*w[...,None]).sum(1); m=(Na[Fa[f]]*w[...,None]).sum(1); m/=np.linalg.norm(m,axis=1,keepdims=True)
    o=P+m*.05; q=s.cast_rays(o3d.core.Tensor(np.c_[o,-m].astype(np.float32))); t=q['t_hit'].numpy(); q2=s.cast_rays(o3d.core.Tensor(np.c_[P-m*.05,m].astype(np.float32))) if False else None; pi=q['primitive_ids'].numpy().astype(np.int64); u=q['primitive_uvs'].numpy(); mal=~(t<.10); 
    if mal.any(): c_=s.compute_closest_points(o3d.core.Tensor(P[mal].astype(np.float32))); pi[mal]=c_['primitive_ids'].numpy(); u[mal]=c_['primitive_uvs'].numpy(); t[mal]=.05
    vi=F[pi]; bw=np.c_[1-u.sum(1),u]; at=lambda X_:(X_[vi]*(bw[...,None] if X_.ndim==2 else bw)).sum(1); Q=at(V); QS=at(VS); Nq=at(N2);Nq/=np.linalg.norm(Nq,axis=1,keepdims=True); Ns=at(N); Ns/=np.linalg.norm(Ns,axis=1,keepdims=True); pl=at(piel);cv=at(cav); num=np.zeros((len(Q),3),np.float32);den=np.zeros(len(Q),np.float32)
    for k in VV:
        c,cs,ok=muestra(k,QS,Ns,s0,H_[k],tolv=.012,cosm=.12)
        c=c/255; c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); lk=lo[k]; r=np.log(c*G[k]+.0018)-at(lk); sat=c.max(1)<.98; mx=np.where(pl>.5,.16,.8)[:,None]; r=np.where(r>mx,mx+(r-mx)*.15,r); r=np.maximum(r,-1.2); w_=np.where(ok&sat,np.clip(cs,0,1)**5*(res[k]/1000)**4*PREF.get(k,1),0).astype(np.float32); num+=r*w_[:,None]; den+=w_
    hf=num/np.maximum(den,1e-9)[:,None]; hf[den<=0]=0; lgc=at(gl)+hf*np.where(pl>.5,1.,.6)[:,None]; al=np.exp(lgc)
    al=al*esc; al=al*(1-cv[:,None])+np.where((Q[:,2]>-.98)[:,None],np.array([.050,.062,.095]),np.array([.010,.013,.040]))*cv[:,None]
    sr=np.where(al<=.0031308,al*12.92,1.055*np.clip(al,0,1)**(1/2.4)-.055); Y=yy+y0; col[Y,xx]=np.clip(sr*255+.5,0,255).astype(np.uint8)
    tg=at.__call__ if False else None; T_=(Tv[Fa[f]]*w[...,None]).sum(1); T_-=m*(T_*m).sum(1)[:,None]; T_/=np.linalg.norm(T_,axis=1,keepdims=True)+1e-12; sg=np.sign(np.einsum('ij,ij->i',np.cross(e1[f],e2[f]),m)); 
    Bf=(e2[f]*du1[f][:,:1]-e1[f]*du2[f][:,:1])/det[f][:,None]; Bt=np.cross(m,T_); Bt*=-np.sign((Bt*Bf).sum(1))[:,None]; tn=np.stack([(Nq*T_).sum(1),(Nq*Bt).sum(1),(Nq*m).sum(1)],1); tn/=np.linalg.norm(tn,axis=1,keepdims=True)+1e-9; nrm[Y,xx]=np.clip(tn[:,::-1]*127.5+128,0,255).astype(np.uint8)
    lum=np.log(np.maximum(sr.mean(1),.02)); ro=np.where(pl>.5,.34-.10*np.clip(hf.mean(1)*2,-1,1),.46-.14*np.clip(hf.mean(1),-1,1)); ro=np.where(cv>.4,.75,ro); orm[Y,xx]=np.stack([np.zeros(len(ro)),ro*255,at(ao)*255],1).astype(np.uint8); dsp[Y,xx]=np.clip(32768+(.05-t)/.06*32767,0,65535).astype(np.uint16); msk[Y,xx]=np.stack([cv*255,(1-pl)*255,pl*255],1).astype(np.uint8)
    if y0%2048==0: print(y0,round(time.time()-T0),flush=True)
# sangrado de bordes
ok=np.asarray(idm)>=0; 
def sangra(im,o):
    o=o.copy(); 
    for _ in range(10):
        k=np.ones((3,3),np.uint8); d_=cv2.dilate(im if im.ndim==2 else im,k); g=(cv2.dilate(o.astype(np.uint8),k)>0)&~o; im[g]=d_[g]; o|=g
    return im
import os; os.makedirs('tex',exist_ok=True)
base=np.zeros_like(col); base[...]=(30,34,42); col[~ok]=0; nrm[~ok]=0; orm[~ok]=0; dsp[~ok]=0
for nm,im in(('BaseColor',col),('Normal',nrm),('ORM',orm),('Desplazamiento',dsp),('Mascaras',msk)): cv2.imwrite(f'{DT}/EcceHomo_Cabeza_{nm}.png',sangra(im,ok),[cv2.IMWRITE_PNG_COMPRESSION,3])
print('fin',round(time.time()-T0)); cv2.imwrite('/home/claude/ref/k.jpg',cv2.resize(col,(1400,1400),interpolation=cv2.INTER_AREA)); cv2.imwrite('/home/claude/ref/k2.jpg',cv2.resize(nrm,(1000,1000),interpolation=cv2.INTER_AREA))
