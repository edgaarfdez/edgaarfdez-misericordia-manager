from color import *; from luz import ganancias,CAP; import time; T0=time.time()
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def dif(L,x,it):
    for _ in range(it): x=L@x
    return x
def peina(l,px):
    """filtra a lo largo del mechón (tensor de estructura): conserva el surco y quita el grano"""
    g=cv2.GaussianBlur(l,(0,0),max(px*.0070,.8)); gx,gy=cv2.Sobel(g,cv2.CV_32F,1,0),cv2.Sobel(g,cv2.CV_32F,0,1); si=max(px*.018,1.5); a,b,c=[cv2.GaussianBlur(q,(0,0),si) for q in(gx*gx,gx*gy,gy*gy)]; th=.5*np.arctan2(2*b,a-c)+np.pi/2; tx,ty=np.cos(th).astype(np.float32),np.sin(th).astype(np.float32); H,W=l.shape; yy,xx=np.mgrid[:H,:W].astype(np.float32); st=max(px*.0050,.7); ac=g.copy();w=np.ones_like(g)
    for sg in(1,-1):
        x,y=xx.copy(),yy.copy(); dx,dy=tx*sg,ty*sg
        for i in range(8):
            x+=dx*st;y+=dy*st; nx,ny=cv2.remap(tx,x,y,1),cv2.remap(ty,x,y,1); f=np.where(nx*dx+ny*dy<0,-1,1).astype(np.float32); dx,dy=nx*f,ny*f; k=np.float32(np.exp(-(i/6.)**2)); ac+=k*cv2.remap(g,x,y,1,borderMode=cv2.BORDER_REPLICATE); w+=k
    return ac/w
d=dict(np.load('mvs/h4b.npz'));V,F=d['V'],d['F'];L=lap(F,len(V));
# la base del pelo se alisa a la escala en que la medida es ruido; donde no hay medida, más
pq=np.load('mvs/nube_c.npz')['P'];Dm=cKDTree(pq).query(V,distance_upper_bound=.3)[0];Dm[~np.isfinite(Dm)]=.3;d['dm']=Dm;Q=V.copy()
for _ in range(90): Q=L@Q
Q2=Q.copy()
for _ in range(1400): Q2=L@Q2
pw=dif(L,1-sm(.1,.5,d['piel']),10); pw=np.clip(pw,0,1)*(np.arange(len(V))<int(d['n0']))*(1-sm(0,.05,d['cav'])); N0=normv(Q2,F); dv=((Q-Q2)*N0).sum(1); ex=np.abs(dv)-.045; Q=Q-N0*(np.sign(dv)*np.maximum(ex,0))[:,None]; uw=dif(L,sm(.018,.045,Dm),60)*pw; V=V*(1-pw[:,None])+(Q*(1-uw[:,None])+Q2*uw[:,None])*pw[:,None]; d['V']=V; print('base',round(time.time()-T0),flush=True); u1=np.ones(len(V)); Vn=taubin(V,L,u1,40); N=normv(Vn,F); s=escena(V,F); lz=np.load('mvs/luz.npz'); G=dict(zip(lz['k'],lz['G'])); 
num=np.zeros(len(V));den=np.zeros(len(V))
for k in ['P1130680','P1130619','P1130624','P1130625','P1130685','DSC0285','P1130668','ecce-homo-rostro']:
    LIN.clear(); cam=CAM[k]; res=cam['K'][0]/np.linalg.norm(centro(k)); im=lineal(k); u,_=proy(k,V); x0,y0=np.maximum(u.min(0)-20,0).astype(int); x1,y1=np.minimum(u.max(0)+20,[im.shape[1],im.shape[0]]).astype(int); l=np.zeros(im.shape[:2],np.float32); q=np.log((im[y0:y1,x0:x1]*G[k].astype(np.float32)).mean(2)+.0025); l[y0:y1,x0:x1]=peina(q.astype(np.float32),res); c,cs,ok=muestra(k,V,N,s,l,tolv=.012,cosm=.12); w=np.where(ok,np.clip(cs,0,1)**4*(res/1000)**4,0)*({'P1130668':.3,'ecce-homo-rostro':.15}.get(k,1.)); l=c[:,0]
    # se resta el nivel local de cada vista para que las luces distintas no creen escalones
    m=(w>0).astype(float); bl=dif(L,l*m,160)/np.maximum(dif(L,m,160),.05); num+=w*(l-bl); den+=w; print(k,ok.sum(),round(time.time()-T0),flush=True)
e=num/np.maximum(den,1e-9); e[den<=0]=0; f1=dif(L,e,5); f2=dif(L,f1,14); f3=dif(L,f2,130); b1,b2=f1-f2,f2-f3
f4=dif(L,f3,300); B=[f1-f2,f2-f3,f3-f4]; hr=(d['piel']<.15)&(den>0)&(d['cav']<.01); z=hr&(V[:,1]>-1.0)&(V[:,2]<-.6)
S2=V.copy()
for _ in range(390): S2=L@S2
S1=V.copy()
for _ in range(100): S1=L@S1
med=((S1-S2)*N).sum(1); r=np.corrcoef(B[2][z],med[z])[0,1]; print('banda media: relieve medido rms',med[z].std().round(4),'correlación foto-medida',r.round(3))
# izquierda y nuca sin foto: relieve simétrico
sin=den<=0; j=cKDTree(V).query(V[sin]*[-1,1,1],distance_upper_bound=.2); 
for q in B: v=np.where(np.isfinite(j[0]),q[np.minimum(j[1],len(V)-1)],0); q[sin]=v
A=.0085/B[1][z].std(); h=np.clip(A*B[1],-.020,.017)+np.clip(.0018/B[0][z].std()*B[0],-.004,.004)+np.clip(.007/B[2][z].std()*B[2],-.014,.014)*(d['piel']<.3)*np.where((V[:,2]>.9)|(V[:,1]<-1.2),1,.3)
h*=(1-sm(.15,.6,d['piel']))*(1-sm(0,.05,d['cav'])); pass
V2=V+N*h[:,None]; V2=taubin(V2,L,u1*.8,1); d['V']=V2; d['h']=h; np.savez('mvs/h5.npz',**d)
ver(V2,F,'/home/claude/ref/k.jpg',W=900,H=1080,sc=235,cz=-.35,az=((0,0),(-40,0),(40,0),(-88,0))); print(round(time.time()-T0))
