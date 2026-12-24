import numpy as np,cv2
from scipy.spatial import cKDTree
from scipy.interpolate import splprep,splev,PchipInterpolator
class Lienzo:
    def __init__(s,x0,x1,y0,y1,st):
        s.st=st; s.X,s.Y=np.meshgrid(np.arange(x0,x1+1e-6,st,dtype=np.float32),np.arange(y1,y0-1e-6,-st,dtype=np.float32)); s.x0,s.y1=x0,y1; s.z=np.zeros_like(s.X); s.d=np.full_like(s.X,-9.)   # d: distancia interior (mm)
    def put(s,m,z,d,mode='max',zb=0):
        if mode=='max': s.z[m]=np.maximum(s.z[m],z)
        elif mode=='top': s.z[m]=np.where(d>0,np.maximum(z,s.z[m]*.0+z),s.z[m])
        elif mode=='add': s.z[m]+=z
        s.d[m]=np.maximum(s.d[m],d)
    def curve(s,P,n=None):
        P=np.asarray(P,float)
        if len(P)<3: t=np.linspace(0,1,max(2,int(np.hypot(*(P[1]-P[0])[:2])/.12))); return P[0][None]*(1-t)[:,None]+P[-1][None]*t[:,None]
        k=min(3,len(P)-1); tck,u=splprep(P[:,:2].T,s=0,k=k); L=np.hypot(*np.diff(P[:,:2],axis=0).T).sum()*1.1; uu=np.linspace(0,1,max(8,int(L/.1))); xy=np.array(splev(uu,tck)).T; rest=np.stack([PchipInterpolator(u,P[:,j])(uu) for j in range(2,P.shape[1])],1); return np.c_[xy,rest]
    def trazo(s,P,perf='caña',base=0.,tick=0,tw=.25,flut=3,tilt=0.,cap=True,mode='max'):
        """P: lista (x,y,semiancho,alto)"""
        C=s.curve(P); xy=C[:,:2]; T=np.gradient(xy,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]+1e-9; S=np.r_[0,np.cumsum(np.hypot(*np.diff(xy,axis=0).T))]; w=C[:,2]; h=C[:,3]; wm=w.max()+.3
        x0,y0=xy.min(0)-wm; x1,y1=xy.max(0)+wm; m=(s.X>x0)&(s.X<x1)&(s.Y>y0)&(s.Y<y1)
        if not m.any(): return
        Q=np.stack([s.X[m],s.Y[m]],1); dist,i=cKDTree(xy).query(Q); r=Q-xy[i]; v=(T[i,0]*r[:,1]-T[i,1]*r[:,0]); al=(T[i]*r).sum(1); end=((i==0)|(i==len(xy)-1)); dd=np.where(end,np.hypot(v,al),np.abs(v)); sg=np.sign(v); W=np.maximum(w[i],.05); u=dd/W; H=h[i]; uu=np.clip(u,0,1); se=sg*uu
        rnd=np.sqrt(np.clip(1-uu**2,0,1))
        if perf=='caña': z=H*rnd
        elif perf=='canal': # listel en ambos bordes y fondo rehundido
            rim=np.exp(-((uu-.8)/.13)**2); z=H*(.52+.48*rim)*np.clip((1-uu)/.12,0,1)**.5
            z=z-H*.10*np.cos(np.pi*np.clip(uu/.62,0,1))*(uu<.62)
            if tick: z=z+tw*.62*np.sin(2*np.pi*S[i]/tick)*np.clip((.6-uu)/.1,0,1)+.13*np.sin(2*np.pi*S[i]/.62)*(uu>.68)*(uu<.95)
        elif perf=='cinta': z=H*(.45+.55*np.clip((1-uu)/.3,0,1)*(1-.35*np.exp(-(uu/.35)**2)))*np.clip((1-uu)/.1,0,1)**.5
        elif perf=='hoja': z=H*rnd**.7*(.80+.20*np.cos(np.pi*flut*se*.9+.5))*(1+.0*se)
        elif perf=='mold': # moldura escalonada: 3 baquetones
            q=(se+1)/2; z=H*(.45+.55*np.maximum.reduce([.62*np.sqrt(np.clip(1-((q-.14)/.13)**2,0,1)),.85*np.sqrt(np.clip(1-((q-.42)/.15)**2,0,1)),1.*np.sqrt(np.clip(1-((q-.8)/.2)**2,0,1))]))*np.clip((1-uu)/.08,0,1)**.5
        elif perf=='plano': z=H*np.clip((1-uu)/.15,0,1)**.5
        z=z*(1+tilt*se)+base*(u<1); 
        if perf=='caña' and tick: z=z+tw*np.sin(2*np.pi*S[i]/tick+ (se*2.2))*(uu<.85)
        z=np.where(u<1,z,0); s.put(m,z,W-dd,mode)
    def voluta(s,c,r,giro=1,a0=0,vueltas=1.6,w=None,h=1.8,perf='caña',ojo=.34,base=.0,h1=None):
        """espiral hacia el centro; a0 angulo inicial (grados), giro +1 antihorario"""
        s.bola(c,r*1.02,h*.72,base*.5)
        n=26; t=np.linspace(0,1,n); a=np.radians(a0)+giro*t*vueltas*2*np.pi; R=r*(1-t)**.85*(1-ojo*.55)+r*ojo*.55; ww=(w or r*.30)*(1-.45*t); hh=h+( (h1 or h*1.35)-h)*t
        s.trazo(np.stack([c[0]+R*np.cos(a),c[1]+R*np.sin(a),ww,hh],1),perf,base); s.bola(c,r*ojo,(h1 or h*1.35)*1.12)
    def bola(s,c,r,h,base=0.):
        m=(np.abs(s.X-c[0])<r+.2)&(np.abs(s.Y-c[1])<r+.2); d=np.hypot(s.X[m]-c[0],s.Y[m]-c[1]); z=np.where(d<r,h*np.sqrt(np.clip(1-(d/r)**2,0,1))*.75+h*.25+base,0); s.put(m,z,r-d)
    def perlado(s,P,r,h,paso=None,base=0.):
        C=s.curve(P); S=np.r_[0,np.cumsum(np.hypot(*np.diff(C[:,:2],axis=0).T))]; k=int(round(S[-1]/(paso or 2.1*r)))
        for q in np.linspace(0,S[-1],k+1): s.bola((np.interp(q,S,C[:,0]),np.interp(q,S,C[:,1])),r,h,base)
    def poli(s,P,h,bis=.4,mode='max'):
        q=((np.asarray(P,float)-[s.x0,s.y1])*[1,-1]/s.st); M=np.zeros(s.X.shape,np.uint8); cv2.fillPoly(M,[np.round(q*16).astype(np.int32)],1,shift=4); d=cv2.distanceTransform(M,cv2.DIST_L2,5)*s.st; dn=cv2.distanceTransform(1-M,cv2.DIST_L2,5)*s.st; m=dn<1; s.put(m,(h*np.clip(d/bis,0,1)**.5)[m],np.where(M,d,-dn)[m],mode)
    def hueco(s,P):
        q=((np.asarray(P,float)-[s.x0,s.y1])*[1,-1]/s.st); M=np.zeros(s.X.shape,np.uint8); cv2.fillPoly(M,[np.round(q*16).astype(np.int32)],1,shift=4); d=cv2.distanceTransform(M,cv2.DIST_L2,5)*s.st; dn=cv2.distanceTransform(1-M,cv2.DIST_L2,5)*s.st; s.d=np.minimum(s.d,np.where(M,-d,dn))
    def acanto(s,tallo,lob,h=2.2,w=1.3,h1=None):
        """abanico de lobulos: tallo (x,y) comun -> puntos de cada lobulo [(x,y),..]"""
        w=w*1.42
        A=[tallo]+[p for L in lob for p in (L[len(L)//2:] if len(L)>2 else L)]; 
        for L1,L2 in zip(lob[:-1],lob[1:]):
            q=[tallo]+list(L1[:-1])+[((L1[-1][0]*.6+L1[-2][0]*.4 if len(L1)>1 else L1[-1][0]),(L1[-1][1]*.6+L1[-2][1]*.4 if len(L1)>1 else L1[-1][1]))]+[((L2[-1][0]*.6+(L2[-2][0] if len(L2)>1 else tallo[0])*.4),(L2[-1][1]*.6+(L2[-2][1] if len(L2)>1 else tallo[1])*.4))]+list(L2[:-1][::-1]); s.poli(q,h*.42,bis=.8)
        for k,L in enumerate(lob):
            n=len(L)+1; pts=[(tallo[0],tallo[1],w*.45,h*.5)]+[(x,y,w*(1.05 if j<len(L)-1 else .5),h*(.8+.35*(j+1)/len(L))) for j,(x,y) in enumerate(L)]; s.trazo(pts,'hoja',flut=2,tilt=.22 if k%2 else -.22)
            if len(L)>1: e=L[-1]; s.bola(e,w*.62,h*1.12)
