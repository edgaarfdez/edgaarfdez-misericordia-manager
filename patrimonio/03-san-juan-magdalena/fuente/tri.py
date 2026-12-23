import numpy as np
from medir import *
x=np.load('/tmp/ba.npy'); C={'18':x[10:16],'20':x[16:22],'00':x[22:28],'36':np.load('/tmp/c36_(0, 1, 2).npy')}
S=2.0/x[0]   # a unidades del modelo del trono
off=np.array([0,-1.47,.186])
def tri(ob):
    def r(p): return np.concatenate([pr(C[k],p)-np.array(u) for k,u in ob.items()])
    o=least_squares(r,[0,.8,1.8],loss='soft_l1'); return o.x*S+off, r(o.x).round(0)
if __name__=='__main__':
    Q={'mag_menton':{'18':(557,1034),'20':(579.5,1040),'36':(498,1052)},'mag_ojoD':{'18':(557,995),'20':(592,1001),'36':(504,1018)},'mag_pendiente':{'18':(530,1010),'20':(546,1012),'36':(477,1024)},
    'sj_perilla':{'18':(976,1057),'20':(1018.6,1054),'36':(843,1094)},'sj_ojoD':{'18':(962.6,1028.5),'20':(1003.5,1026),'36':(832.5,1067)},'sj_ojoI':{'18':(979,1018.6),'20':(1020,1016.5),'36':(846,1063)},
    'virgen_menton':{'18':(752,1062),'20':(792,1068),'36':(645,1070)}}
    for k,v in Q.items(): print(k,*[a.round(3) if i==0 else a for i,a in enumerate(tri(v))])
