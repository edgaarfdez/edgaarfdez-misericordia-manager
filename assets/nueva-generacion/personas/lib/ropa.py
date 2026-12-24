# Vestuario con textura propia sobre las prendas del paquete Movimiento Humano: pliegues, costuras, botones y tejido.
from persona_glb import *
import personajes as PJ
from personajes import *
from glb import GLB
def regiones(V,T,W,A,S):
    """UV por zonas: tronco, brazos y piernas desarrollados como cilindros. Devuelve malla con vértices duplicados y coordenadas de prenda."""
    c=V[T].mean(1); w=W[T].mean(1); s=lambda *n:sum(w[:,IH[k]] for k in n); R=np.zeros(len(T),int)
    bl,br=[s(f'upperarm_{l}',f'giro_brazo_{l}',f'lowerarm_{l}',f'giro_antebrazo_{l}',f'hand_{l}') for l in 'lr']; pl,pr=[s(f'thigh_{l}',f'calf_{l}',f'foot_{l}') for l in 'lr']; R[bl>.5]=1; R[br>.5]=2; ing=A['thigh_l'][0][2]-.07*S; R[(pl>.35)&(c[:,2]<ing)&(c[:,0]>0)]=3; R[(pr>.35)&(c[:,2]<ing)&(c[:,0]<0)]=4
    out=[];cel={0:(0,0,.5,.62),1:(.5,0,.25,.62),2:(.75,0,.25,.62),3:(0,.62,.5,.38),4:(.5,.62,.5,.38)}; VV=[];UV=[];TT=[];ID=[];k=0; Q=[]
    for r in range(5):
        t=T[R==r]
        if not len(t): continue
        P=V[t].reshape(-1,3); 
        if r==0: ax=np.zeros((len(P),2)); ax[:,1]=A['spine_02'][0][1]; th=np.arctan2(P[:,0],-(P[:,1]-ax[:,1])); v=P[:,2]; v0,v1=V[:,2].min(),V[:,2].max()
        elif r<3:
            l='lr'[r-1]; a,b,d=A[f'upperarm_{l}'][0],A[f'lowerarm_{l}'][0],A[f'hand_{l}'][0]; L1,L2=np.linalg.norm(b-a),np.linalg.norm(d-b); t1=((P-a)@(b-a))/L1; en=t1>L1; ce=np.where(en[:,None],b+np.clip(((P-b)@(d-b))/L2,0,L2*1.1)[:,None]*(d-b)/L2,a+np.clip(t1,-.1,L1)[:,None]*(b-a)/L1); v=np.where(en,L1+((P-b)@(d-b))/L2,t1); q=P-ce; e=(d-a)/np.linalg.norm(d-a); f=np.array([0,-1.,0]); u=np.cross(e,f); u/=np.linalg.norm(u); f=np.cross(u,e); th=np.arctan2(q@u*(1 if r==1 else -1),q@f); v=-v; v0,v1=v.min(),v.max()
        else:
            l='lr'[r-3]; a,d=A[f'thigh_{l}'][0],A[f'foot_{l}'][0]; t_=np.clip((a[2]-P[:,2])/(a[2]-d[2]),0,1.1); ce=a+(d-a)*t_[:,None]; q=P-ce; th=np.arctan2(q[:,0]*(1 if r==3 else -1),-q[:,1]); v=P[:,2]; v0,v1=v.min(),v.max()
        th=th.reshape(-1,3); m=(th.max(1)-th.min(1))>np.pi; th[m]=np.where(th[m]<0,th[m]+2*np.pi,th[m]); th=th.ravel(); x,y,wq,h=cel[r]; u_=x+wq*(.03+.94*(th+np.pi)/(2*np.pi)*.94); v_=y+h*(.02+.96*(v1-v)/(v1-v0)); VV.append(P); UV.append(np.c_[u_,v_]); ID.append(np.full(len(P),r)); Q.append(np.c_[th,v]); TT.append(np.arange(len(P)).reshape(-1,3)+k); k+=len(P)
    return np.vstack(VV),np.vstack(UV),np.vstack(TT),np.concatenate(ID),np.vstack(Q),np.concatenate([T[R==r].ravel() for r in range(5)])
def suelda(V,N,UV,W,T,orig):
    q=np.unique(np.c_[orig,np.round(UV*1e4)],axis=0,return_index=True,return_inverse=True); i=q[1]; return V[i],N[i],UV[i],W[i],q[2].ravel()[T]
TEJIDO=dict(punto=(.9,.9),algodon=(.5,.85),vaquero=(.75,.82),sarga=(.45,.86),felpa=(.65,.95),pano=(.55,.93),tecnico=(.30,.70))
def pinta(V,UV,T,ID,Q,A,S,tipo,color,N=1024,sem=0,color2=None):
    I,m=raster(UV,np.c_[V,ID,Q],T,N); p=I[...,:3]; r=np.round(I[...,3]); th,v=I[...,4],I[...,5]; g=np.random.default_rng(sem); x,y,z=p[...,0],p[...,1],p[...,2]; tej=dict(camisa='algodon',jersey='punto',sudadera='felpa',cazadora='tecnico',abrigo='pano',vaquero='vaquero',chino='sarga',camiseta='algodon',pantalon='sarga')[tipo]; am,rg=TEJIDO[tej]
    n1=ruido(p,9/S,sem); n2=ruido(p,26/S,sem+1); n3=ruido(p,70/S,sem+2); H=np.zeros((N,N),np.float32); fr=y<A['spine_02'][0][1]
    gz=lambda c,a:np.exp(-((v-c)/a)**2)
    # pliegues: compresión en codo, rodilla, cintura, ingle y bajos
    for q,l in((1,'l'),(2,'r')):
        a,b=A[f'upperarm_{l}'][0],A[f'lowerarm_{l}'][0]; c=-np.linalg.norm(b-a); d=c-np.linalg.norm(A[f'hand_{l}'][0]-b); f=(r==q)*(1.0*gz(c,.065*S)*(.55+.45*np.cos(th))+.8*gz(d+.03*S,.045*S)+.55*gz(-.03*S,.05*S)); H+=f*np.sin((v/S*170)+n2*4.5+th*1.3)*2.2
    for q,l in((3,'l'),(4,'r')):
        c=A[f'calf_{l}'][0][2]; d=A[f'foot_{l}'][0][2]; f=(r==q)*(.75*gz(c,.07*S)+1.15*gz(d+.055*S,.055*S)+.75*gz(A['thigh_l'][0][2]-.09*S,.055*S)); H+=f*np.sin(v/S*125+n2*5+th*1.6)*2.4
    zc=A['thigh_l'][0][2]; H+=(r==0)*(.9*gz(zc+.12*S,.06*S)*np.sin(v/S*120+n2*5+th*1.2)*(1 if tipo not in('vaquero','chino','pantalon') else .3)+.5*gz(zc+.26*S,.10*S)*np.sin(v/S*70+n2*6+3*th))*1.8
    H+=n1*3.0*S+n2*1.4; C=np.tile(np.array(lin(color)),(N,N,1)); C*=(1+.05*n1+.04*n2)[...,None]; C2=np.array(lin(color2)) if color2 else np.array(lin(color))*.72
    def cos(d,an=.0011,prof=1.6,puntada=None,tono=.8):
        nonlocal H,C
        k=np.exp(-(d/(an*S))**2); H=H-prof*k; C=C*(1-(1-tono)*k)[...,None]
        if puntada is not None:
            for o in(.004,-.004) if puntada[1] else (.004,): s_=np.exp(-((d-o*S)/(.0007*S))**2)*(np.sin((v if puntada[2] else th*.12*S)/S*2*np.pi/.0045)>-.35); C=C*(1-s_[...,None]*.85)+np.array(lin(puntada[0]))*s_[...,None]*.85; H=H+.5*s_
    ho=A['upperarm_l'][0][2]; bz=lambda q:(r==q)
    if tipo in('camisa','camiseta','jersey','sudadera','cazadora','abrigo'):
        zb=V[ID==0][:,2].min(); br=(r==1)|(r==2); vm=np.where(r==1,V[ID==1].shape[0]and Q[ID==1][:,1].min(),Q[ID==2][:,1].min() if (ID==2).any() else 0)
        cos(np.where(br,v+.012*S,9.),puntada=None); cos(np.where(r==0,z-zb-.022*S,9.),tono=.85)
        cos(np.where(br,v-vm-(.045 if tipo in('jersey','sudadera','cazadora') else .055)*S,9.),tono=.85)
        if tipo in('jersey','sudadera','cazadora'):
            ca=((r==0)&(z<zb+.05*S))|(br&(v<vm+.055*S)); H=np.where(ca,H*.35+1.3*np.sin(np.where(r==0,x+.6*y,th*.035*S)/S*2*np.pi/.0042),H)
        if tipo in('camisa','abrigo','cazadora'):
            t=(r==0)&fr; cos(np.where(t,np.abs(x-.0)-.016*S,9.),an=.0009,prof=1.1,tono=.9); 
            if tipo=='cazadora': k=t*np.exp(-(x/(.0035*S))**2); C=C*(1-k[...,None]*.8)+.35*k[...,None]*.8; H=H+k*1.5*np.sign(np.sin(z/S*2*np.pi/.004))
            else:
                bo=np.arange(zb+.05*S,A['neck_01'][0][2]-.02*S,(.085 if tipo=='camisa' else .12)*S); rb=(.0052 if tipo=='camisa' else .011)*S
                for q in bo: d=np.hypot(x-(.0 if tipo=='camisa' else .012*S),z-q); k=t*sm(rb*1.1,rb*.9,d); C=C*(1-k[...,None])+np.array(lin('#e4e0d4' if tipo=='camisa' else '#2a2320'))*(1-.6*(d<rb*.25))[...,None]*k[...,None]; H=H*(1-k)+k*(3-1.6*(d<rb*.6))
            for sg in((1,) if tipo=='camisa' else (1,-1)):
                cx,cz,aw,ah=(sg*.075*S,ho-.10*S,.048*S,.055*S) if tipo=='camisa' else (sg*.11*S,zb+.16*S,.055*S,.012*S); d=np.maximum(np.abs(x-cx)-aw,np.abs(z-cz)-ah); cos(np.where(t,np.abs(d),9.),an=.0009,prof=1.4,tono=.82)
        if tipo=='camisa' and color2:                        # cuadros
            f=.034*S; q=(np.where(br,th*.055*S,np.arctan2(x,-(y-A['spine_02'][0][1]))*.16*S)); a=sm(.42,.5,np.abs((q/f)%1-.5)); b=sm(.42,.5,np.abs((v/f)%1-.5)); a2=(np.abs((q/f)%1-.5)<.14); b2=(np.abs((v/f)%1-.5)<.14); C=C*(1-.42*(a2*1.+b2*1.)[...,None]*.5)+C2*.42*(a2*1.+b2*1.)[...,None]*.5
        if tipo=='sudadera': d=np.maximum(np.abs(x)-.115*S+.25*np.maximum(z-zb-.13*S,0),np.abs(z-zb-.13*S)-.065*S); cos(np.where((r==0)&fr,np.abs(d),9.),prof=2,tono=.8)
    else:
        zt=V[:,2].max(); pu={'vaquero':'#b5813f'}.get(tipo); lat=np.where((r==3)|(r==4),np.abs(np.abs(th)-np.pi/2)*.075*S,9.); lat=np.where((r>2)&(th>0),lat,9.); cos(lat,puntada=(pu,0,1) if pu else None,tono=.8); cos(np.where((r==0)&fr&(z<zt-.035*S),x-.004*S*sm(zt-.10*S,zt-.14*S,z),9.),tono=.75,puntada=(pu,1,1) if pu else None); cos(np.where(r==0,z-(zt-.036*S),9.),puntada=(pu,0,0) if pu else None,tono=.8)
        for sg in(1,-1): d=np.hypot((x-sg*.175*S)/1.25,z-(zt-.030*S))-.072*S; cos(np.where((r==0)&fr&(z<zt-.036*S),np.abs(d),9.),puntada=(pu,0,0) if pu else None,tono=.72)
        for sg in(1,-1): d=np.maximum(np.abs(x-sg*.085*S)-.058*S,np.abs(z-(zt-.135*S))-.062*S); cos(np.where(((r==0)|(r>2))&~fr,np.abs(d),9.),puntada=(pu,0,1) if pu else None,tono=.75)
        k=(r==0)&fr; d=np.hypot(x,z-(zt-.018*S)); q=k*sm(.0085*S,.0072*S,d); C=C*(1-q[...,None])+np.array([.30,.20,.10])*q[...,None]; H=H*(1-q)+3*q
        lo=np.where(r==3,V[ID==3][:,2].min(),V[ID==4][:,2].min()); cos(np.where(r>2,z-lo-.022*S,9.),puntada=(pu,0,0) if pu else None,tono=.8)
        if tipo=='vaquero':
            de=sm(.2,1.,np.cos(th))*(r>2)*(np.exp(-((z-(zc-.18*S))/(.16*S))**2)+.6*np.exp(-((z-A['calf_l'][0][2])/(.08*S))**2))*(.7+.5*n2); C=C*(1-.55*np.clip(de,0,1)[...,None])+np.array(lin('#8fa3b8'))*.55*np.clip(de,0,1)[...,None]; hv=np.clip(H*.05,-.2,.2)*(r>2); C=C*(1+hv[...,None])
    # tejido
    uu,vv=np.meshgrid(np.arange(N),np.arange(N)); t=g.random((N,N)).astype(np.float32)-.5
    if tej in('vaquero','sarga'): H=H+am*.6*np.sin((uu+vv)*2*np.pi/4.2)+t*.8*am; C=C*(1+.16*(t+.3*np.sin((uu+vv)*2*np.pi/4.2))*(1 if tej=='vaquero' else .4))[...,None]
    elif tej=='punto': H=H+am*1.0*np.sin(uu*2*np.pi/6)*np.abs(np.sin(vv*np.pi/5+np.abs((uu%6)-3)*.6)); C=C*(1+.06*np.sin(uu*2*np.pi/6))[...,None]
    else: H=H+t*1.1*am; C=C*(1+.05*t)[...,None]
    H=gaussian_filter(np.where(m,H,0),.7).astype(np.float32); hs=gaussian_filter(H,6); C=C*(1+np.clip(hs*.035,-.22,.12))[...,None]
    gx=cv2.Sobel(H,cv2.CV_32F,1,0,ksize=3)/8; gy=cv2.Sobel(H,cv2.CV_32F,0,1,ksize=3)/8; nn=np.stack([-gx*.55,gy*.55,np.ones_like(gx)],-1); nn/=np.linalg.norm(nn,axis=-1,keepdims=True)
    ii=distance_transform_edt(~m,return_distances=False,return_indices=True); C=np.clip(C[ii[0],ii[1]],0,1); nn=nn[ii[0],ii[1]]; C=np.where(C<=.0031308,12.92*C,1.055*C**(1/2.4)-.055); return (C*255).astype(np.uint8),((nn*.5+.5)*255).astype(np.uint8),rg
def lazo(V,T,cond):
    q=np.unique(np.round(V/1e-5).astype(np.int64),axis=0,return_index=True,return_inverse=True); X=V[q[1]]; T=q[2].ravel()[T]; E=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); k=E.max()+1; a=E[:,0]*k+E[:,1]; b=E[:,1]*k+E[:,0]; B=E[~np.isin(a,b)]; return X,B
def cuello(V,T,W,A,S,tipo):
    """Cuello de la prenda: anillo liso que tapa el corte del escote."""
    nk=A['neck_01'][0]; P=V[(V[:,2]>nk[2]-.02*S)]; c=np.array([0,nk[1]-.004*S,nk[2]+.012*S]); n=40; an=np.linspace(0,2*np.pi,n,endpoint=False); R=[]; 
    pr=dict(camisa=[(.0,-.018,1.),(.004,.012,.98),(.005,.026,.97),(.009,.028,1.0),(.020,.008,1.07),(.023,-.010,1.12)],jersey=[(.004,-.020,1.02),(.010,-.004,1.02),(.009,.010,1.),(.003,.014,.98),(-.003,.006,.98)]); pr=pr.get(tipo,pr['jersey'])
    if tipo in('cazadora','abrigo'): pr=[(.002,-.02,1.),(.012,.012,1.02),(.014,.045,1.02),(.010,.050,1.),(.004,.044,.98),(.002,.0,.98)]
    q=P; ra=np.array([np.percentile(np.linalg.norm((q-c)[:,:2],axis=1)[(np.abs(((np.arctan2(q[:,0],-(q[:,1]-c[1]))-a+np.pi)%(2*np.pi))-np.pi)<.25)&(q[:,2]>nk[2]+.0*S)],30) if ((np.abs(((np.arctan2(q[:,0],-(q[:,1]-c[1]))-a+np.pi)%(2*np.pi))-np.pi)<.25)&(q[:,2]>nk[2])).any() else .065*S for a in an]); ra=gaussian_filter(ra,2.5,mode='wrap')
    for (o,h,e) in pr: hz=h*S+.030*S*(1-np.cos(an))/2*1.0; R.append(np.c_[c[0]+(ra*e+o*S)*np.sin(an),c[1]-(ra*e+o*S)*np.cos(an),c[2]-.014*S+hz])
    X=np.array(R); k=len(R); VV=X.reshape(-1,3); TT=[]
    for i in range(k-1):
        for j in range(n): a,b=i*n+j,i*n+(j+1)%n; TT+=[(a,b,b+n),(a,b+n,a+n)]
    TT=np.array(TT); f=np.cross(VV[TT[:,1]]-VV[TT[:,0]],VV[TT[:,2]]-VV[TT[:,0]]); 
    if (f[:n*2]*(VV[TT[:n*2]].mean(1)-c)*[1,1,0]).sum()*(-1 if tipo=='camisa' else 1)<0: TT=TT[:,::-1]
    w=np.zeros((len(VV),len(HUESOS))); w[:,IH['spine_03']]=.62; w[:,IH['neck_01']]=.38; return VV,TT,w
TIPO_MALLA=dict(camisa='jersey',camiseta='jersey',jersey='jersey',sudadera='jersey',cazadora='chaqueta',abrigo='chaqueta')
def cuerpo_vestido(g,talla,f,conj,N=1024):
    """Cuerpo existente (manos, prendas y calzado) con la ropa pintada. La cabeza la pone cabeza_glb."""
    a0=dict(PJ.ASPECTO[talla]); PJ.ASPECTO[talla]=dict(a0,tipo=TIPO_MALLA[conj['arriba'][0]]); ps=partes(talla); PJ.ASPECTO[talla]=a0; c=cuerpo(talla); A,S=c['A'],c['S']; tri=0; nk=A['neck_01'][0]
    for q in ps:
        z=q['zona']
        if z in('pelo','ojos'): continue
        if z=='piel':
            t=q['F'][q['V'][q['F']].mean(1)[:,2]<nk[2]-.10*S]; u=np.unique(t,return_inverse=True); b=s2l(PIEL[f.get('piel','clara')][0]); V=q['V'][u[0]]; n2=ruido(V,120/S,3); ny=q['N'][u[0]]; C=np.clip(.94+.10*n2,0,1); g.skin('MANOS',[dict(V=V,N=ny,C=C,T=u[1].reshape(-1,3),W=q['W'][u[0]],mat=g.mat('PIEL_MANOS',factor=(*b,1),rug=.6))]); tri+=len(t); continue
        if z=='calzado':
            co=np.array(lin(conj['calzado'])); q2=np.array(q['C']); s_=np.abs(q2-np.array([.012,.010,.010])).max(1)<1e-4; C=np.where(s_[:,None],.02,co) if conj.get('suela') is None else np.where(s_[:,None],np.array(lin(conj['suela'])),co); g.skin('CALZADO_'+('I' if q['V'][:,0].mean()>0 else 'D'),[dict(V=q['V'],N=q['N'],C=C,T=q['F'],W=q['W'],mat=g.mat('CALZADO',rug=.6))]); tri+=len(q['F']); continue
        tipo,col,*c2=conj['arriba' if z=='superior' else 'abajo'];
        if z=='superior': v_=q['V']; h0=np.percentile(v_[v_[:,2]<v_[:,2].min()+.03*S][:,2],55); q['V']=np.c_[v_[:,:2],np.where(v_[:,2]<h0+.004*S,h0+(v_[:,2]-h0)*.12,v_[:,2])]
        V,UV,T,ID,Q,orig=regiones(q['V'],q['F'],q['W'],A,S); a,b,rg=pinta(V,UV,T,ID,Q,A,S,tipo,col,N,conj.get('sem',0),c2[0] if c2 else None); V,Nn,UV,W,T=suelda(V,q['N'][orig],UV,q['W'][orig],T,orig); L=[dict(V=V,N=Nn,UV=UV,W=W,T=T,mat=g.mat('PRENDA_'+z.upper(),g.imagen(png(a,90),'image/jpeg'),g.imagen(png(b,92),'image/jpeg'),rug=rg,doble=True))]
        if z=='superior' : v,t,w=cuello(q['V'],q['F'],q['W'],A,S,tipo); L.append(dict(V=v,N=normales(v,t),T=t,W=w,mat=g.mat('CUELLO',factor=(*(np.array(lin(col))*.92),1),rug=rg,doble=True))); tri+=len(t)
        g.skin('PRENDA_'+z.upper(),L,dict(tipo=tipo,color=col)); tri+=len(T)
    return tri
def persona(ru,f,conj,N=1024,NR=None,red=1.,dens=1.,cabeza=True):
    g=PG(f['talla']); g.red=red; g.esqueleto(f['talla']); cuerpo_vestido(g,f['talla'],f,conj,N) if conj else 0; cabeza_glb(g,f['talla'],f,NR or N,dens) if cabeza else 0; return g.cuenta,g.guarda(ru)//1024
PROTA=dict(id='MM-PRO-01',talla='hombre',genero=1.,edad=.545,peso=.48,musculo=.55,piel='clara',pelo='#33211a',corte='corto_clasico',iris='castano',barba=.55,sombra=.7,cejas=1.1,arco=.35,entradas=.35,asim=.25,sem=41,rasgos={'nose/nose-scale-vert':-.35,'nose/nose-scale-depth':-.35,'nose/nose-scale-horiz':-.2,'nose/nose-point-width':-.3,'mouth/mouth-angles':.6,'mouth/mouth-lowerlip-volume':.25,'chin/chin-width':.25,'chin/chin-prominent':.25,'chin/chin-bones':.25,'cheek/cheek-bones':.25,'eyes/eye-scale':.1,'head/head-oval':.45,'eyebrows/eyebrows-trans':-.2,'ears/ear-scale':-.2})
if __name__=='__main__':
    from poblacion import ficha
    J=[('/tmp/P0.glb',PROTA,dict(arriba=('cazadora','#2b3a4a'),abajo=('vaquero','#27384f'),calzado='#5b3f2b',suela='#d6d0c4',sem=3),2048),('/tmp/P1.glb',ficha(12),dict(arriba=('camisa','#c9d3dc','#46648a'),abajo=('chino','#8a7a60'),calzado='#dcdad4',suela='#efeee9',sem=4),1024),('/tmp/P2.glb',ficha(25),dict(arriba=('abrigo','#4a4239'),abajo=('pantalon','#2f3136'),calzado='#1f1814',sem=5),1024),('/tmp/P3.glb',ficha(37),dict(arriba=('sudadera','#b0532f'),abajo=('vaquero','#3c5577'),calzado='#c4c0b6',suela='#f0efe9',sem=6),1024)]
    for r,f,c,n in J: print(r,persona(r,f,c,n))
