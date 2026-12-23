import pickle,numpy as np; from scipy.spatial.transform import Rotation as Ro
np.set_printoptions(precision=3,suppress=True)
def ray(FD,vw,p):
    c=FD['c'][vw]; Rm=Ro.from_rotvec(c[:3]).as_matrix(); d=1/c[6]; o=FD['eyes']+Rm.T@np.array([0,-d,0]); r=Rm.T@np.array([(p[0]-c[4])/c[3],d,-(p[1]-c[5])/c[3]]); return o,r/np.linalg.norm(r)
def tri(L):
    A=np.zeros((3,3));b=np.zeros(3)
    for o,r in L: P=np.eye(3)-np.outer(r,r); A+=P; b+=P@o
    x=np.linalg.solve(A,b); return x,[np.linalg.norm((np.eye(3)-np.outer(r,r))@(x-o)) for o,r in L]
PT={'mag':dict(wR=dict(c=(405,793),b=(918,2560)),iR=dict(c=(443,729),b=(965,2480)),lR=dict(c=(465,760),b=(975,2592)),wL=dict(c=(583,800),b=(1060,2885)),cruz=dict(c=(534,724),b=(1160,2635)),vaso=dict(c=(534,755),b=(1110,2700)),tallo=dict(c=(534,783),b=(1080,2745)),neck=dict(c=(475,640),b=(900,2350))),
 'sj':dict(wL=dict(b=(1060,1215),c=(2715,2980)),iL=dict(b=(865,1045),c=(2540,2915)),lL=dict(b=(843,1165),c=(2575,3003)),tL=dict(b=(955,1022),c=(2625,2890)),pecho=dict(b=(695,1300),c=(2515,2985)),cuello=dict(b=(670,820),c=(2465,2760)))}
if __name__=='__main__':
    for w in PT:
        FD=pickle.load(open(f'fit_{w}.pkl','rb')); D=pickle.load(open(f'cuerpo_{w}.pkl','rb')); W=np.array(D['M']['head']); J=D['J']; g=lambda x:W[:3,:3]@x+W[:3,3]; er=g(FD['eyes'])
        print(w,'ojos',er,'J wR',J['wrist.R'],'wL',J['wrist.L'],'iR',D['JT']['finger2-3.R'],'iL',D['JT']['finger2-3.L'])
        for k,v in PT[w].items(): x,e=tri([ray(FD,a,p) for a,p in v.items()]); print('  ',k,g(x),'err mm',np.round(np.array(e)*1000))
        if w=='sj':
            for k,p in dict(wR=(195,1240),thR=(350,1055),iR=(437,1130),mR=(410,1190),lR=(355,1290),wL=(1060,1215),iL=(865,1045),punta=(695,1300)).items():
                o,r=ray(FD,'b',p); o=g(o); r=W[:3,:3]@r; print('  b',k,[(y,(o+r*(y-o[1])/r[1]).round(3).tolist()) for y in(-.12,-.20,-.28,-.34)])
