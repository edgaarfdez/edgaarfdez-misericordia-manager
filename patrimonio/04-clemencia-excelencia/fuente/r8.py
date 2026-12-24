
import os
from final import *
hd=build_all(os.environ.get('LV','max') if os.environ.get('LV','max')=='max' else int(os.environ['LV']),ctx=True,cr=False);usa_orm();z=np.load('align.npz');Q3=lambda k:X[LM[k]]@z['R'].T*z['k']+z['t']
ojo=(Q3('eil')+Q3('eol'))/2;oji=(Q3('eir')+Q3('eor'))/2;bo=(Q3('ml')+Q3('mr'))/2;na=(Q3('all')+Q3('alr'))/2+[0,-.012,.008];md=(ojo+oji)/2
world((1,1,1),.38);light((-.5,-1,.8),.8,22,(1,1,1),(0,0,1.45),2.);light((.8,-1,.1),1.0,8,(1,1,1),(0,0,1.45),2.)
def cam(t,d,dist,l): d=np.array(d,float);d/=np.linalg.norm(d);return lookcam(tuple(t+d*dist),tuple(t),l)
V={'ojos':(md,(0,-1,-.05),.8,200),'ojo-derecho':(ojo,(-.25,-1,-.1),.5,300),'ojo-izquierdo':(oji,(.25,-1,-.1),.5,300),'nariz-frente':(na,(0,-1,0),.6,300),'nariz-inferior':(na,(0,-.75,-1),.6,300),'boca':(bo,(0,-1,-.05),.6,270),'mandibula':(bo+[0,.02,-.01],(-.9,-1,-.25),.9,230),'cara':(md+[0,.02,-.03],(0,-1,-.02),1.3,215)}
for k in os.environ.get('WH','ojos,ojo-derecho,nariz-frente,nariz-inferior,boca,cara').split(','):
    t,d,di,l=V[k];render(cam(t,d,di,l),1000,800,f'{OUT}/renders/detalle-{k}.png',int(os.environ.get('SP','40')));print('REN',k,flush=True)
