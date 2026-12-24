"""Vuelve a posar el cuerpo (malla CC0 del generador) sobre contornos y puntos leídos en fotos calibradas. Unidades: distancia interpupilar, marco de la cabeza."""
import bpy,sys,math,numpy as np
sys.path.insert(0,'/home/claude/pat01/patrimonio/01-altar-mayor/fuente'); import ecce_homo as E, mh
from fig import Fig,REG; from encaja_cuerpo import K as KT,pc; from cam import *; from scipy.optimize import least_squares; from scipy.spatial import cKDTree
A=np.array; HU={"R":(-.0,-1,0),"L":(0,-1,0)}
def nueva():
    s=Fig("EcceHomo",1,gender=1.,age=.60,muscle=.62,weight=.17,height=.45,prop=.85,tg=E.TG,sub=0,ajuste=(E.SRC,E.DST,-6)); s.ir=.5; s.h=s.H; return s
N=['raiz_x','raiz_z','raiz_y','lumbar','dorsal','dorsal_z','dorsal_y','cuello','cuello_z','clavR_adel','clavR_sube','clavL_adel','clavL_sube','brR_az','brR_el','anR_az','anR_el','brL_az','brL_el','anL_az','anL_el','grosor_br','grosor_an','manR_az','manR_el','manL_az','manL_el']
X0=A([34,34,0,21,11,-9,6,-42,-16,0,0,0,0, -10,-72,60,5, 20,-28,-65,8, 75,95, 45,-35,-75,-20],float)
dirv=lambda az,el:A([math.cos(math.radians(el))*math.sin(math.radians(az)),-math.cos(math.radians(el))*math.cos(math.radians(az)),math.sin(math.radians(el))])   # az 0 = frente del juego (-Y); + hacia la izquierda de la figura
def posa(s,p,manos=True):
    a=s.arm
    for b in a.pose.bones: b.matrix_basis.identity()
    bpy.context.view_layer.update(); X=(1,0,0); g=s.gira
    g('root',X,p[0]); g('spine05',X,p[3]*.55);g('spine04',X,p[3]*.45);g('spine03',X,p[4]*.45);g('spine02',X,p[4]*.35);g('spine01',X,p[4]*.2)
    for b,k in (('neck01',.36),('neck02',.34),('neck03',.30)): g(b,X,p[7]*k)
    g('head',X,-20); g('root',(0,0,1),p[1]); g('root',(0,1,0),p[2])
    for b in('spine02','spine01'): g(b,(0,0,1),p[5]/2)
    g('spine03',(0,1,0),p[6]); 
    for b in('neck01','neck02','neck03'): g(b,(0,0,1),p[8]/3)
    s.orienta_cabeza((0,-.997,-.07))
    for sd,sg,i in(('R',1,9),('L',-1,11)): g('clavicle.'+sd,(0,0,1),sg*p[i]); g('clavicle.'+sd,(0,1,0),sg*p[i+1])
    for sd,i in(('R',13),('L',17)):
        u,f=dirv(p[i],p[i+1]),dirv(p[i+2],p[i+3]); mh.aim(a,'upperarm01.'+sd,u);mh.aim(a,'upperarm02.'+sd,u);mh.aim(a,'lowerarm01.'+sd,f);mh.aim(a,'lowerarm02.'+sd,f); m=dirv(p[23],p[24]) if sd=='R' else dirv(p[25],p[26]); mh.aim(a,'wrist.'+sd,m)
    bpy.context.view_layer.update()
def lee(s):
    dg=bpy.context.evaluated_depsgraph_get(); e=s.o.evaluated_get(dg).to_mesh(); co=np.empty(len(e.vertices)*3); e.vertices.foreach_get('co',co); co=co.reshape(-1,3)
    if not hasattr(s,'r0'):
        me=s.o.data; r=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',r); s.r0=r.reshape(-1,3); nm=[g.name for g in s.o.vertex_groups]; rg=[]
        for v in me.vertices:
            w={}
            for g_ in v.groups: n=nm[g_.group].lower(); q=next((q for q,ks in REG if any(n.startswith(k) or k in n for k in ks)),'torso'); w[q]=w.get(q,0)+g_.weight
            rg.append(max(w,key=w.get) if w else 'head')
        s.rg0=A(rg); pt=A([q.value for q in me.attributes['parte'].data]); vp=np.zeros(len(r)//3,int)
        for f,q in zip([tuple(q.vertices) for q in me.polygons],pt):
            for i in f: vp[i]=max(vp[i],q)
        s.vp0=vp; s.F0=[tuple(q.vertices) for q in me.polygons]; s.fp0=pt
    r0,vp=s.r0,s.vp0; ey=np.isin(vp,(1,2)); hm=(s.rg0=='head')&(r0[:,2]>r0[ey][:,2].mean()-.02); a,b=r0[hm]-r0[hm].mean(0),co[hm]-co[hm].mean(0); U,_,Vt=np.linalg.svd(a.T@b); D=np.diag([1,1,np.sign(np.linalg.det(U@Vt))]); R=(U@D@Vt).T
    x,f,u=R@A([1.,0,0]),R@A([0,-1.,0]),R@A([0,0,1.]); e1,e2=co[vp==1].mean(0),co[vp==2].mean(0); em=(e1+e2)/2; ed=np.linalg.norm(e1-e2); B=np.stack([x,f,u]); J={b.name:((A(b.head)-em)@B.T/ed,(A(b.tail)-em)@B.T/ed) for b in s.arm.pose.bones}; return (co-em)@B.T/ed,J,(B,em,ed)
C=[(k,pt,n,'tor',1.) for k,L in KT.items() for pt,n in L]
C+=[('P1130668',q,(0,-1),'t',1.) for q in((1000,2310),(1200,2300))]+[('P1130668',q,(1,0),'t',.8) for q in((1860,3100),(1870,2950))]+[('P1130668',q,(.35,.94),'t',.5) for q in((1300,3600),(1500,3480))]
C+=[('DSC0285',q,(-1,0),'aR',1.) for q in((1330,1900),(1300,2050))]+[('DSC0285',q,(1,.1),'uR',.8) for q in((1580,1750),(1540,1900))]
C+=[('P1130668',q,(1,0),'aR',.7) for q in((2460,3000),(2455,3400),(2470,3700))]+[('P1130668',q,(-1,0),'uR',.7) for q in((1980,3000),(1985,3400))]
C+=[('P1130624',q,(0,-1),'fR',1.) for q in((1400,3190),(1700,3195),(2000,3230),(2400,3280),(2800,3330))]+[('DSC0285',q,(0,-1),'fL',1.) for q in((2100,1850),(2200,1825))]
PJ=[('DSC0285','wrist.L',0,(1870,1905),1.),('DSC0285','finger3-1.L',0,(1590,2030),.8),('DSC0285','wrist.R',0,(1885,2100),1.),('DSC0285','finger3-1.R',0,(2020,2150),.8),('P1130624','wrist.R',0,(3440,3260),.7),('DSC0285','finger3-3.R',1,(2150,2375),.8),('DSC0285','finger3-3.L',1,(1365,2350),.8),('P1130624','finger3-3.L',1,(2370,2900),.7),('P1130668','lowerarm01.R',0,(2210,4230),.6),('P1130668','lowerarm01.L',0,(1920,4330),.5)]
def adelgaza(V,J,rg,lado,gb,ga):
    # reduce el grueso del brazo alrededor de su eje, con entrada gradual desde el hombro
    sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); V=V.copy()
    for sd,m in(('R',lado),('L',~lado)):
        S,EE,Wr=J['upperarm01.'+sd][0],J['lowerarm01.'+sd][0],J['wrist.'+sd][0]
        for P,Q,reg,g0,g1,e0,e1 in((S,EE,('upper',),1.,gb,.05,.42),(EE,Wr,('fore',),gb,ga,.0,.30)):
            i=np.where(np.isin(rg,reg)&m)[0]; d=Q-P; t=((V[i]-P)@d)/(d@d); c=P+np.clip(t,-.05,1.05)[:,None]*d; k=g0+(g1-g0)*sm(e0,e1,t); 
            if reg[0]=='fore': k=k+(1.-k)*sm(.75,1.,t)
            else: k=np.where(t<0,1.,k)
            V[i]=c+(V[i]-c)*k[:,None]
    return V
def regiones(s):
    rg=s.rg0; R=s.r0[:,0]<0; return {'tor':np.isin(rg,('torso','upper')),'t':rg=='torso','aR':np.isin(rg,('upper','fore'))&R,'uR':(rg=='upper')&R,'fL':(rg=='fore')&~R,'fR':(rg=='fore')&R}
SG=A([15,15,10,15,12,12,10,20,12,20,14,20,14,60,60,60,60,60,60,60,60,45,6.,40,40,40,40])
def res(p,s,det=False):
    posa(s,p); V,J,_=lee(s); M=regiones(s); V=adelgaza(V,J,s.rg0,s.r0[:,0]<0,p[21]/100,p[22]/100); r=[]; cache={}
    for k,pt,n,z,w in C:
        if (k,z) not in cache: cache[k,z]=proy(k,V[M[z]])
        u,zz=cache[k,z]; pe=CAM[k]['K'][0]/np.median(zz); n=A(n,float)/np.hypot(*n); d=u-A(pt); a=np.abs(d@A([-n[1],n[0]])); m=a<.30*pe; h=(d[m]@n).max() if m.sum()>2 else 2*pe; r.append(w*np.clip(h/pe,-2.5,2.5))
    for k,b,t,pt,w in PJ: u,zz=proy(k,J[b][t][None]); pe=CAM[k]['K'][0]/zz[0]; r+=list(w*np.clip((u[0]-A(pt))/pe,-4,4))
    dd=cKDTree(V[M['tor']]).query(pc[::5])[0]; r2=np.minimum(dd,2.)*.10
    s.Vf=V; return (A(r),dd,J) if det else np.r_[r,r2,.10*(p-X0)/SG]
if __name__=='__main__':
    import time; T=time.time(); s=nueva(); a,dd,J=res(X0,s,True); print('inicio',np.abs(a).mean().round(2),'pecho',np.median(dd).round(2),'t',round(time.time()-T,2)); T=time.time(); res(X0,s); print('eval',round(time.time()-T,3),flush=True)
    f=lambda z:res(z*SG,s)
    def jac(z): f0=f(z); return np.stack([(f(z+np.eye(len(z))[i]*.06)-f0)/.06 for i in range(len(z))],1)
    xi=X0.copy(); q=np.load('mvs/pose.npy'); xi[:len(q)]=q; b=least_squares(f,xi/SG,jac=jac,loss='soft_l1',f_scale=.3,max_nfev=int(sys.argv[1]) if len(sys.argv)>1 else 25); b.x=b.x*SG; np.save('mvs/pose.npy',b.x); a,dd,J=res(b.x,s,True)
    print('fin coste',b.cost.round(3),'medio',np.abs(a).mean().round(3),'pecho',np.median(dd).round(2)); print(dict(zip(N,b.x.round(1).tolist()))); n=len(C)
    for i,c in enumerate(C): print(c[0][-4:],c[3],a[i].round(2),end=' | ')
    print(); [print(c[0][-4:],c[1],a[n+2*i:n+2*i+2].round(2)) for i,c in enumerate(PJ)]
