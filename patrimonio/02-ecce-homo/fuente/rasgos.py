from color import *; from marcas import *; from matplotlib.path import Path; from scipy.optimize import least_squares; from scipy.ndimage import gaussian_filter1d; import time; T0=time.time()
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
d=np.load('mvs/h3.npz'); M=o3d.geometry.TriangleMesh(o3d.utility.Vector3dVector(d['V']),o3d.utility.Vector3iVector(d['F'])); M=M.subdivide_loop(1); V=np.asarray(M.vertices).copy();F=np.asarray(M.triangles).copy(); j=cKDTree(d['V']).query(V)[1]; piel=d['piel'][j];rasgo=d['rasgo'][j]; L=lap(F,len(V)); print(V.shape)
def cierra(c,n=240,s=1.5):
    c=np.vstack([c,c[:1]]);t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))];u=np.linspace(0,t[-1],n,endpoint=False);q=np.stack([np.interp(u,t,c[:,i]) for i in range(3)],1);return gaussian_filter1d(q,s,axis=0,mode='wrap')
def dentro(V,k,poli,caja):
    r=np.zeros(len(V),bool);i=np.where(np.linalg.norm(V-caja[0],axis=1)<caja[1])[0];u,_=proy(k,V[i]);r[i]=Path(poli).contains_points(u);return r
def ajusta(V,c3,k,ancho):
    """lleva al contorno los vértices más próximos para que el borde quede nítido"""
    t=cKDTree(c3);C=centro(k);i=np.where(np.linalg.norm(V-c3.mean(0),axis=1)<.6)[0];dr=V[i]-C;dr/=np.linalg.norm(dr,axis=1,keepdims=True); dd,j=t.query(V[i]);e=c3[j]-V[i];e-=dr*(e*dr).sum(1)[:,None];m=np.linalg.norm(e,axis=1)<ancho; V=V.copy();V[i[m]]+=e[m]*.9;return V
sal={}
def arcos(cb):
    a,b=sorted((cb[:,0].argmin(),cb[:,0].argmax())); m=np.zeros(len(cb),bool); m[a+3:b-2]=True; n=~m; n[[*range(max(a-2,0),a+3),*range(b-2,min(b+3,len(cb)))]]=False
    return m if cb[m,2].mean()<cb[n,2].mean() else n
# poros espurios de la piel
suave=V.copy()
for _ in range(60): suave=suave+.5*(L@suave-suave)
des=np.linalg.norm(V-suave,axis=1); pz=(piel>.7)&(rasgo<.35)&(des>.0035); mz=pz.astype(float)
for _ in range(14): mz=np.maximum(mz,L@mz*1.02)
mz=sm(.12,.5,mz)*(piel>.5)*(1-rasgo); print('poros',pz.sum()); V=V*(1-mz[:,None])+suave*mz[:,None]
# --- ojos: mirada paralela común a los dos globos
R=.225
IR={e:triang([('P1130680',O['iris']),('P1130619',IRIS619[e])]) for e,O in(('R',OJO_R),('L',OJO_L))}; CO={e:cierra(d['c_o'+e]) for e in 'RL'}
def gz(p): g=np.array([p[0],1,p[1]]); return g/np.linalg.norm(g)
pg=least_squares(lambda p:np.concatenate([np.linalg.norm(CO[e]-(IR[e]-gz(p)*R),axis=1)-R-.004 for e in 'RL']),[0,0]).x; print('mirada común',gz(pg).round(3))
for e,O,K in(('R',OJO_R,'oR'),('L',OJO_L,'oL')):
    c3=cierra(d['c_'+K]); ir=IR[e]; g=gz(pg); c=ir-g*R; print('ojo',e,'centro',c.round(3),'mirada',g.round(3),'desajuste',np.abs(np.linalg.norm(c3-c,axis=1)-R).mean().round(4))
    # borde sobre la esfera; interior hundido; párpados siempre por fuera
    cs=c+(c3-c)/np.linalg.norm(c3-c,axis=1,keepdims=True)*(R+.006); pol=proy('P1130680',cs)[0]; V=ajusta(V,cs,'P1130680',.0045); ins=dentro(V,'P1130680',pol,(cs.mean(0),.32)); rad=np.linalg.norm(V-c,axis=1); un=(V-c)/rad[:,None]; dd=np.minimum(cKDTree(cs).query(V,distance_upper_bound=.3)[0],.3)
    V[ins]=(c+un*(R+.006-.05*sm(0,.018,dd))[:,None])[ins]; prox=(~ins)&(dd<.16)&(rad<R+.012+.10*dd); V[prox]=(c+un*(R+.007+.10*dd)[:,None])[prox]
    dd=np.minimum(cKDTree(cs).query(V,distance_upper_bound=.3)[0],.3); un=(V-c); rad=np.linalg.norm(un,axis=1); un/=rad[:,None]; k_=(1-sm(.018,.055,dd))*(~ins)*(dd<.06); rr=rad*(1-k_)+(R+.010+.30*dd)*k_; V=np.where((k_>0)[:,None],c+un*rr[:,None],V)
    sal['ojo'+e]=np.r_[c,g,R,ir]; sal['cont'+e]=cs
# --- boca
cb=cierra(d['c_boca'],300,2); u=proy('P1130619',cb)[0]; print('boca en 619',u.min(0).round(),u.max(0).round(),'marcada',np.min(BOCA619,0),np.max(BOCA619,0)); V=ajusta(V,cb,'P1130680',.0045); ins=dentro(V,'P1130680',proy('P1130680',cb)[0],(cb.mean(0),.45)); dd=np.minimum(cKDTree(cb).query(V,distance_upper_bound=.4)[0],.4); inn=np.array([0,-1.,.10]); inn/=np.linalg.norm(inn); 
i=np.where(ins)[0]
# membrana limpia tendida desde el borde de los labios; luego labio inferior con grueso y cavidad detrás
sub=L[i]
for _ in range(1500): V[i]=sub@V
u6=proy('P1130680',V[i])[0]; t=cKDTree(cb); dq,jq=t.query(V[i]); esinf=arcos(cb); dinf=cKDTree(cb[esinf]).query(V[i])[0]; dsup=cKDTree(cb[~esinf]).query(V[i])[0]; bajo=sm(.35,.65,dsup/(dsup+dinf+1e-9))
prof=(1-bajo)*.34*sm(0,.05,dq)+bajo*(.055*sm(0,.022,dq)+.285*sm(.030,.075,dq)); V[i]+=np.array([0,-1.,0])*prof[:,None]; V[i,2]+=-.05*bajo*sm(.03,.08,dq)+.02*(1-bajo)*sm(.0,.05,dq); cav=np.zeros(len(V)); cav[i]=(1-bajo)*sm(.006,.03,dq)+bajo*sm(.030,.050,dq)
for _ in range(6): V[i]=.5*V[i]+.5*(sub@V)
labio=np.zeros(len(V)); labio[i]=bajo*(1-cav[i])
# --- fosas nasales
for K,s_ in(('nR',-1),('nL',1)):
    cn=cierra(d['c_'+K],120,1.5); V=ajusta(V,cn,'P1130680',.004); ins=dentro(V,'P1130680',proy('P1130680',cn)[0],(cn.mean(0),.2)); dd=np.minimum(cKDTree(cn).query(V,distance_upper_bound=.2)[0],.2); w=np.array([-s_*.10,-.45,.85]); V[ins]+=(w*(.17*sm(0,.045,dd))[:,None])[ins]; cav=np.maximum(cav,ins*sm(0,.03,dd))
# piel pulida: fuera el grano de la medida, conservando bordes de párpados, labios y fosas
bor=np.vstack([sal['contR'],sal['contL'],cb,cierra(d['c_nR'],120,1.5),cierra(d['c_nL'],120,1.5)]); db=np.minimum(cKDTree(bor).query(V,distance_upper_bound=.2)[0],.2); ore=sm(.88,.98,np.abs(V[:,0]))*(V[:,1]<0); pg=np.where((np.abs(V[:,0])<.85)&(V[:,2]>.02)&(V[:,2]<.95)&(V[:,1]>.05),1.,piel); ws=np.maximum(sm(.35,.8,pg),sm(.05,.3,pg)*.6)*sm(.008,.045,db)*(cav<.01)*(1-.75*ore)
for _ in range(70): V=V+.75*ws[:,None]*(L@V-V)
de=np.minimum(cKDTree(np.vstack([sal['contR'],sal['contL']])).query(V,distance_upper_bound=.4)[0],.4); wl=ws*sm(.10,.26,de)
for _ in range(170): V=V+.75*wl[:,None]*(L@V-V)
# zonas con brillo especular: el estéreo las abolla; la talla es lisa
bl=lambda x0,x1,z0,z1,s_: sm(x0-s_,x0,V[:,0])*(1-sm(x1,x1+s_,V[:,0]))*sm(z0-s_,z0,V[:,2])*(1-sm(z1,z1+s_,V[:,2]))*(V[:,1]>.0)
wb=np.clip(np.maximum(bl(-.20,.20,.16,.55,.10),np.maximum(bl(-.72,.72,.50,1.12,.15),bl(-.24,.24,-1.56,-1.36,.08))),0,1)*sm(.06,.14,np.minimum(db,.2))*sm(.2,.7,pg)
for _ in range(520): V=V+.75*wb[:,None]*(L@V-V)
wf=sm(.35,.8,piel)*sm(.004,.02,db)*(cav<.01)
for _ in range(16): V=V+.6*wf[:,None]*(L@V-V)
for e in 'RL':
    c,cs=sal['ojo'+e][:3],sal['cont'+e]; pol=proy('P1130680',cs)[0]; ins=dentro(V,'P1130680',pol,(cs.mean(0),.32)); dd=np.minimum(cKDTree(cs).query(V,distance_upper_bound=.3)[0],.3); un=V-c; rad=np.linalg.norm(un,axis=1); lim_=R+.004-.06*sm(.002,.016,dd); m=ins&(rad>lim_); V[m]=c+un[m]/rad[m][:,None]*lim_[m][:,None]; print('globo despejado',e,m.sum())
sal['tongue']=triang([('P1130680',(2015,3200)),('P1130619',(2531,2328))]); sal['lab_inf']=np.array([triang([('P1130680',a),('P1130619',b)]) for a,b in(((1760,3365),(2430,2352)),((1990,3268),(2530,2365)),((2200,3262),(2590,2367)),((2350,3290),(2645,2372)))]); print('lengua',sal['tongue'].round(3),'labio',sal['lab_inf'].round(3))
np.savez('mvs/h4.npz',V=V,F=F,piel=piel,rasgo=rasgo,esinf=esinf,cav=cav,labio=labio,cb=cb,**sal); ver(V,F,'/home/claude/ref/k.jpg',W=900,H=700,sc=520,cz=-.45,az=((0,0),(-35,0),(0,-32),(30,-10))); print(round(time.time()-T0))
