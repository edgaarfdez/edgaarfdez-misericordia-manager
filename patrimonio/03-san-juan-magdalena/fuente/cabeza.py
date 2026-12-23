import pickle, cv2, sys
from bl import *; from mhb import *; from lm import *; import pintar, talla
BOX={'mag':(60,120,560,960),'sj':(680,150,1179,960)}
def eyes_fit(D,V,b):
    P,mir=D['P'],D['mir']; out={}
    for s,g_ in(('R','helper-r-eye'),('L','helper-l-eye')):
        f=(lambda ch:[int(i) for i in ch]) if s=='R' else (lambda ch:[int(mir[i]) for i in ch]); L=P[f(EU+EL)]; c0=P[b.gi(g_)].mean(0)
        from scipy.optimize import least_squares
        o=least_squares(lambda c:np.r_[(np.linalg.norm(L-c[:3],axis=1)-c[3]-.0005)/.0005,(c[:3]-c0-[0,.0025,0])/.004,(c[3]-.0150)/.0008],np.r_[c0+[0,.003,0],.0148]); out[s]=(o.x[:3],o.x[3]); print('globo',s,o.x.round(4),'resid mm',(np.abs(np.linalg.norm(L-o.x[:3],axis=1)-o.x[3]-.0005)*1000).round(1))
    return out
def build(who,lev=2,res=4096,outdir='/home/claude/sjm/tex'):
    os.makedirs(outdir,exist_ok=True); D=pickle.load(open(f'/home/claude/sjm/fit_{who}.pkl','rb')); V_={'mag':M,'sj':J}[who]; b=B(); P=D['P'].copy(); eyes=D['eyes']
    if who=='sj':   # orejas separadas del craneo, como en la foto frontal
        for i0,sg in((5439,-1),(int(D['mir'][5439]),1)):
            d_=np.linalg.norm((P-P[i0])*[1,1,.75],axis=1); w_=np.clip((.036-d_)/.014,0,1)*np.clip((P[:,1]-(P[i0,1]-.022))/.018,0,1)*(np.abs(P[:,0])>.045); P[:,0]+=sg*.012*w_*w_*(3-2*w_)
    keep=[(a,t) for a,t in faces(b,'body') if P[a,2].mean()>eyes[2]-.36 and abs(P[a,0].mean())<.235]
    from collections import defaultdict
    NB=defaultdict(set)
    for a,_ in faces(b,'body'):
        for i in range(4): NB[a[i]].add(a[(i+1)%4]); NB[a[(i+1)%4]].add(a[i])
    ring=[i for i in range(6756,6784)]; mg={0,1,6,9,12,15,18,21,24,27,30,33,36,41,44,47,50,53,54,57,60,63,66,69,72,102,5080,5078}; inn=set(ring); st=list(ring)
    while st:
        i=st.pop()
        for j in NB[i]:
            if j not in inn and j not in mg: inn.add(j); st.append(j)
    print('interior parpado',len(inn)); assert len(inn)<400; inn|={int(D['mir'][i]) for i in inn}; keep=[(a,t) for a,t in keep if not any(i in inn for i in a)]
    E=eyes_fit(D,V_,b)
    ids=sorted({i for a,_ in keep for i in a}); rm={i:k for k,i in enumerate(ids)}; uv=np.array([b.vt[j] for _,t in keep for j in t])
    # la isla de la cara llena la textura
    hm=np.array([P[a,2].mean()>eyes[2]-.16 for a,_ in keep]); lp=np.repeat(hm,4); lo,hi=uv[lp].min(0),uv[lp].max(0); print('uv cabeza',lo,hi)
    o=mesh('Cabeza_'+who,P[ids],[[rm[i] for i in a] for a,_ in keep],uv)
    # suavizado de zonas sin rasgos (contornos medidos con ruido)
    pv=V(o); nb=[[] for _ in ids]
    for e_ in o.data.edges: a_,c_=e_.vertices; nb[a_].append(c_); nb[c_].append(a_)
    feat=P[[*EU,*EL,*CR,*OU,*OL,*IU,*IL,288,350,297,353,132,164]]; feat=np.vstack([feat,P[D['mir'][[*EU,*EL,*CR,*OU,*OL,*IU,*IL,288,350,353]]]]); from scipy.spatial import cKDTree
    dd=cKDTree(feat).query(pv)[0]; earm=(np.abs(pv[:,0])>.056)&(pv[:,1]>-.062)&(pv[:,1]<.03)&(pv[:,2]<eyes[2]+.03)&(pv[:,2]>eyes[2]-.06); w=np.clip((dd-.012)/.012,0,1)*(~earm)*np.clip((pv[:,2]-eyes[2]+.2)/.03,0,1)
    for _ in range(60):
        av=np.array([pv[n_].mean(0) if n_ else pv[i_] for i_,n_ in enumerate(nb)]); pv=pv+(av-pv)*(w*(.5 if _%2==0 else -.515))[:,None]
    can=(P[60]+P[int(D['mir'][60])])/2; x_=np.abs(pv[:,0]-can[0]); dl=cKDTree(P[[*EU,*EL,*[int(D['mir'][i]) for i in (*EU,*EL)]]]).query(pv)[0]; wz=np.clip((dl-.0025)/.004,0,1)*np.clip((.034-x_)/.008,0,1)*np.clip((pv[:,2]-(can[2]-.038))/.012,0,1)*np.clip((can[2]+.022-pv[:,2])/.010,0,1)*(pv[:,1]<can[1]+.012)*.9
    for _ in range(24 if who=='sj' else 14):   # raiz de la nariz y lagrimal: sin aristas de la malla base
        av=np.array([pv[n_].mean(0) if n_ else pv[i_] for i_,n_ in enumerate(nb)]); pv=pv+(av-pv)*(wz*(.5 if _%2==0 else -.505))[:,None]
    setV(o,pv)
    at=o.data.attributes.new('mh','INT','POINT'); at.data.foreach_set('value',np.array(ids,np.int32))
    subsurf(o,lev); v=V(o); n=Nn(o)
    # talla fina en el plano de la foto
    cc=D['c']['a']; Rm=Ro.from_rotvec(cc[:3]); 
    def proj(v,n): Y=Rm.apply(v-eyes); z=1+cc[6]*Y[:,1]; q=np.stack([cc[4]+cc[3]*Y[:,0]/z,cc[5]-cc[3]*Y[:,2]/z],1); vd=Y+np.array([0,1/cc[6],0]); vd/=np.linalg.norm(vd,axis=1)[:,None]; return q,-(Rm.apply(n)*vd).sum(1),vd
    bx=BOX[who]; Z,Nr=talla.relief(who,bx); q,fc,vd=proj(v,n); mp=((q-np.array(bx[:2]))*talla.S).astype(np.float32); pad=lambda a:np.pad(a,(0,-len(a)%256),constant_values=-99).reshape(-1,256); smp=lambda I:cv2.remap(I,pad(mp[:,0]),pad(mp[:,1]),cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT).ravel()[:len(mp)]
    dep=Rm.apply(v-eyes)[:,1]<.035; h=smp(Z)*np.clip((fc-.05)/.25,0,1)*dep; v=v+n*(h*.001)[:,None]; nr=smp(Nr)*dep*(fc>-.3); up=Rm.inv().apply(np.array([[0,.8,.6]]))[0]; v=v+up*(nr*.0055)[:,None]; setV(o,v); n=Nn(o)
    # parpados fuera del globo
    for s,(c,r) in E.items():
        d=v-c; l=np.linalg.norm(d,axis=1); m=(l<r+.0009)&(d[:,1]<.004); lim=r+.0005; k=m&(l>r-.0035); v[k]=c+d[k]/l[k][:,None]*np.maximum(l[k],lim)[:,None]
    setV(o,v)
    return o,D,E,V_,P,b,(lo,hi)
def globo(who,E,D,V_):
    c=D['c']['a']; eyes=D['eyes']; Rm=Ro.from_rotvec(c[:3]).as_matrix(); obs=[]; d=1/c[6]; cp=eyes+Rm.T@np.array([0,-d,0])
    for s,(ce,r) in E.items():
        u=V_['a']['iris'][s]; ray=Rm.T@np.array([(u[0]-c[4])/c[3],d,-(u[1]-c[5])/c[3]]); ray/=np.linalg.norm(ray); w=cp-ce; bq=w@ray; q=bq*bq-(w@w-r*r); hit=cp+ray*(-bq-math.sqrt(max(q,0))); g=(hit-ce)/np.linalg.norm(hit-ce); print('mirada',who,s,g.round(3),'q',q>0)
        nu,nv=48,32; Vv=[(0,0,1.)]; Uv=[(.5,.5)]
        for i in range(1,nv+1):
            th=math.pi*(i/nv)**1.25
            for j in range(nu): a=2*math.pi*j/nu; Vv.append((math.sin(th)*math.cos(a),math.sin(th)*math.sin(a),math.cos(th))); Uv.append((.5+.5*th/math.pi*math.cos(a),.5+.5*th/math.pi*math.sin(a)))
        Fc=[(0,1+j,1+(j+1)%nu) for j in range(nu)]+[(1+(i-1)*nu+j,1+i*nu+j,1+i*nu+(j+1)%nu,1+(i-1)*nu+(j+1)%nu) for i in range(1,nv) for j in range(nu)]
        Vv=np.array(Vv); z=g; x=np.cross([0,0,1.],z); x/=np.linalg.norm(x); y=np.cross(z,x); Vv=ce+r*(Vv[:,:1]*x+Vv[:,1:2]*y+Vv[:,2:]*z); e=mesh(f'Ojo_{s}_{who}',Vv,Fc,np.array(Uv)); obs.append(e)
    return obs
def pestanas(who,o,D,E):
    P,mir=D['P'],D['mir']; Vv=[];Fc=[]; rng=np.random.default_rng(2); vo=V(o); no=Nn(o); from scipy.spatial import cKDTree; T=cKDTree(vo)
    for s in 'RL':
        ch=EU if s=='R' else [int(mir[i]) for i in EU]; ce,r=E[s]; c=P[ch]; t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]; t/=t[-1]; tt=np.linspace(0,1,49); c=np.stack([np.interp(tt,t,c[:,k]) for k in range(3)],1); c=cv2.GaussianBlur(c.astype(np.float32),(1,0),2.) if False else c
        for _ in range(3): c[1:-1]=(c[:-2]+2*c[1:-1]+c[2:])/4
        d=c-ce; d/=np.linalg.norm(d,axis=1)[:,None]; c=ce+d*(np.maximum(np.linalg.norm(c-ce,axis=1),r)+.0004)[:,None]; tg=np.gradient(c,axis=0); tg/=np.linalg.norm(tg,axis=1)[:,None]; dn=np.array([0,0,-1.])
        L=(.0042 if who=='mag' else .0030); n0=len(Vv)
        for i in range(49):      # borde grueso del parpado
            w=(.00062 if who=='mag' else .0005)*(.45+.55*math.sin(math.pi*(tt[i]*.8+.12))); b1=np.cross(tg[i],d[i]); b1/=np.linalg.norm(b1)
            for a in range(6): an=a*math.pi/3; Vv.append(c[i]+w*(math.cos(an)*b1+.8*math.sin(an)*d[i]))
        Fc+=[(n0+i*6+a,n0+i*6+(a+1)%6,n0+i*6+6+(a+1)%6,n0+i*6+6+a) for i in range(48) for a in range(6)]
        for k in range(64):      # pelos en abanico
            u=rng.uniform(.03,.93); i=int(u*48); base=c[i]+d[i]*.0003; out=1-u; dr=d[i]*1.0+dn*(.75 if who=='mag' else .1)-tg[i]*(.9*out-.25); dr/=np.linalg.norm(dr); l=L*(.75+.55*out)*rng.uniform(.8,1.1); up=np.array([0,0,1.]); mid=base+dr*l*.55; tip=base+dr*l+up*l*.28; q=len(Vv); hw=.00013
            Vv+=[base-tg[i]*hw,base+tg[i]*hw,mid+tg[i]*hw*.8,mid-tg[i]*hw*.8,tip]; Fc+=[(q,q+1,q+2,q+3),(q+3,q+2,q+4)]
    return mesh('Pestanas_'+who,np.array(Vv),Fc)
def dientes(who,D,b):
    P,mir=D['P'],D['mir']; R=[]
    for nm,ch,back,h0,h1 in(('Dientes_',IU,.0042,.004,-.0014 if who=='sj' else -.0004),('Lengua_',IL,.0060,-.004,.0016 if who=='sj' else .0008)):
        c=np.vstack([P[ch],P[[int(mir[i]) for i in ch]][::-1][1:]]); t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]; t/=t[-1]; tt=np.linspace(.04,.96,41); c=np.stack([np.interp(tt,t,c[:,k]) for k in range(3)],1); sc=np.abs(np.sin(tt*math.pi*9))**.35 if nm[0]=='D' else 1.
        bk=back+.004*(2*tt-1)**2; top=c+np.stack([0*tt,bk,0*tt+h0],1); bot=c+np.stack([0*tt,bk-.0006,h1*np.sin(tt*math.pi)**.5*sc],1); bk2=c+np.stack([0*tt,bk+.02,0*tt+(h1 if nm[0]=='L' else h0)-(.006 if nm[0]=='L' else 0)],1); n=41; V3=np.vstack([top,bot,bk2]); F3=[(i,i+1,n+i+1,n+i) for i in range(40)]+[(n+i,n+i+1,2*n+i+1,2*n+i) for i in range(40)]
        o=mesh(nm+who,V3,F3); setmat(o,mat('Dientes',(206,190,164),.3) if nm[0]=='D' else mat('Lengua',(120,48,46),.4)); R.append(o)
    return R
def tex_ojo(who,path):
    n=1024; Y,X=np.mgrid[0:n,0:n]; r=np.hypot(X-n/2,Y-n/2)/(n/2); a=np.arctan2(Y-n/2,X-n/2); R=(.116 if who=='sj' else .094); rng=np.random.default_rng(5)
    im=np.ones((n,n,3),np.float32)*np.array((196,176,164) if who=='mag' else (208,200,192)); im+=(np.clip((r-R)/.25,0,1)[...,None])*np.array((-4,-26,-26)); 
    f=np.interp(a,np.linspace(-np.pi,np.pi,400),cv2.GaussianBlur(rng.normal(0,1,(1,400)).astype(np.float32),(0,0),1.2)[0]*1.8); t=np.clip(r/R,0,1)
    cs={'sj':[(0,(20,17,12)),(.36,(34,28,19)),(.55,(92,80,52)),(.72,(72,64,44)),(.86,(36,32,24)),(1,(12,10,8))],'mag':[(0,(24,23,20)),(.4,(44,42,36)),(.6,(92,88,74)),(.8,(56,54,46)),(1,(14,13,12))]}[who]
    ir=np.stack([np.interp(t,[c[0] for c in cs],[c[1][k] for c in cs]) for k in range(3)],2)*(1+.07*f)[...,None]; m=np.clip((R-r)/.008,0,1)[...,None]; im=im*(1-m)+ir*m; lb=np.exp(-((r-R)/.012)**2)[...,None]; im=im*(1-.6*lb)+np.array((36,32,30))*.6*lb
    pu=np.clip((R*(.40 if who=='sj' else .42)-r)/(.022),0,1)[...,None]; im=im*(1-pu)+np.array((9,7,7))*pu; som=np.clip((r/.30),0,1)*0+np.clip(((n/2-Y)/(n/2)+(.02 if who=='mag' else -.045))/(.08),0,1); som=np.where(r<.35,som,1.); im=im*(1-(.75 if who=='mag' else .70)*som)[...,None]; cv2.imwrite(path,np.clip(im,0,255)[...,::-1].astype(np.uint8))
def bake(o,D,who,lohi,res,outdir):
    lo,hi=lohi; sc=(hi-lo).max()*1.02; mid=(lo+hi)/2; T,Lp=tris(o); uv=(UV(o)-mid)/sc+.5; ins=((uv[Lp]>-.001)&(uv[Lp]<1.001)).all((1,2)); v=V(o); n=Nn(o); box=BOX[who]; im=pintar.paint(who,box); cv2.imwrite(f't/pint_{who}.jpg',im[...,::-1])
    c=D['c']['a']; e=D['eyes']; Rm=Ro.from_rotvec(c[:3]); Y=Rm.apply(v-e); z=1+c[6]*Y[:,1]; px=np.stack([c[4]+c[3]*Y[:,0]/z,c[5]-c[3]*Y[:,2]/z],1); vd=Y+np.array([0,1/c[6],0]); vd/=np.linalg.norm(vd,axis=1)[:,None]; fc=-(Rm.apply(n)*vd).sum(1)
    A=np.concatenate([px,fc[:,None],v],1); g,cov=ras(np.stack([uv[Lp][...,0]*res,(1-uv[Lp][...,1])*res],2)[ins],A[T][ins],res,res)
    mx=(g[...,0]-box[0])*pintar.S; my=(g[...,1]-box[1])*pintar.S; P=cv2.remap(im.astype(np.float32),mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    a=np.clip((g[...,2]-.02)/.40,0,1)[...,None]; base=np.array(pintar.PAL[who]['base'],np.float32); out=P*a+base*(1-a); k=(~cov).astype(np.uint8); _,lab=cv2.distanceTransformWithLabels(k,cv2.DIST_L2,3,labelType=cv2.DIST_LABEL_PIXEL); ii=np.zeros(lab.max()+1,np.int64); zz=np.where(k.ravel()==0)[0]; ii[lab.ravel()[zz]]=zz; out=out.reshape(-1,3)[ii[lab.ravel()]].reshape(res,res,3)
    np_=D['P'][[353,int(D['mir'][353])]]; dn_=np.min([np.linalg.norm(g[...,3:6]-q,axis=-1) for q in np_],axis=0); mn=np.clip((.0056-dn_)/.0022,0,1)*np.clip((.45-g[...,2])/.25,0,1)*cov; out=out*(1-mn[...,None]*.93)+np.array((34,14,12))*mn[...,None]*.93; cv2.imwrite(f'{outdir}/{who}_rostro_col.png',np.clip(out,0,255)[...,::-1].astype(np.uint8)); L=o.data.uv_layers[0]; L.data.foreach_set('uv',np.clip(uv,.001,.999).astype(np.float32).ravel())
if __name__=='__main__':
    who=sys.argv[1]; reset(); o,D,E,V_,P,b,lh=build(who,2); bake(o,D,who,lh,2048,'/home/claude/sjm/tex'); setmat(o,mat('Policromia_'+who,tex=f'/home/claude/sjm/tex/{who}_rostro_col.png',rough=.34,coat=.4,coatr=.14))
    tex_ojo(who,f'/home/claude/sjm/tex/{who}_ojo_col.png'); [setmat(x,mat('Ojo_'+who,tex=f'/home/claude/sjm/tex/{who}_ojo_col.png',rough=.08,coat=1,coatr=.02)) for x in globo(who,E,D,V_)]
    setmat(pestanas(who,o,D,E),mat('Pestanas',(22,14,12),.5)); dientes(who,D,b)
    world(s=.42); e=D['eyes']; c=D['c']['a']; Rm=Ro.from_rotvec(c[:3]).as_matrix(); L=lambda p:tuple(e+Rm.T@np.array(p)); light(L([-.5,-.9,.7]),tuple(e),.35,6); light(L([.7,-.8,.3]),tuple(e),.5,2.6)
    bx=(BOX[who][0],BOX[who][1],BOX[who][2],BOX[who][1]+620); cm,W,H=head_cam(c,e,bx,1.6); render(f't/r_{who}.png',W,H,40); f=cv2.imread('/home/claude/ref/rostros.jpg')[bx[1]:bx[3],bx[0]:bx[2]]; f=cv2.resize(f,(W,H)); cv2.imwrite(f't/cmp_{who}.jpg',np.hstack([f,cv2.imread(f't/r_{who}.png')[...,:3]]))
