import sys; sys.path.insert(0,'/home/claude/ext/LightGlue')
import torch,numpy as np,cv2,itertools,pickle,time
from lightglue import LightGlue,ALIKED,DISK,SIFT
from lightglue.utils import rbd
# recorte de cabeza por foto: x0,y0,x1,y1 (px originales) y giro previo para enderezar el rostro
R={'P1130619':(1700,980,3150,3400,0),'P1130623':(1150,1050,2850,3350,-25),'P1130624':(1350,1000,3000,3350,-25),'P1130625':(1300,1050,2900,3350,-25),
'P1130680':(150,500,3456,4250,0),'P1130681':(150,500,3456,4250,0),'P1130684':(456,1608,2256,3908,0),'P1130685':(556,1208,2456,3608,0),'P1130686':(556,1208,2456,3708,0),
'P1130682':(456,1608,2456,3808,0),'P1130683':(456,1608,2456,3708,0),'DSC0285':(1560,850,2260,1780,0),'DSC0286':(1580,860,2290,1790,0),'ecce-homo-rostro':(420,520,860,1080,0),'slide':(1090,330,1310,650,0),'P1130668':(1400,1600,2500,2400,0),'P1130669':(1350,1600,2450,2400,0)}
N=[k for k in R if k not in('P1130668','P1130669','slide')]
def carga(k,T=1150):
    im=cv2.imread(f'ref/{k}.jpg'); x0,y0,x1,y1,a=R[k]; c=im[y0:y1,x0:x1]
    s=min(T/max(c.shape[:2]),3.); g=c.astype(np.float32)/255; m=np.percentile(g,97); g=np.clip(g/max(m,.05),0,1)**.55; g=(g*255).astype(np.uint8)
    h,w=c.shape[:2]; M=cv2.getRotationMatrix2D((w/2,h/2),a,s); ca,sa=abs(M[0,0]),abs(M[0,1]); W,H=int(h*sa+w*ca),int(h*ca+w*sa); M[0,2]+=W/2-w/2; M[1,2]+=H/2-h/2
    g=cv2.warpAffine(g,M,(W,H),flags=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC); l=cv2.cvtColor(g,cv2.COLOR_BGR2LAB); l[...,0]=cv2.createCLAHE(2.,(8,8)).apply(l[...,0]); g=cv2.cvtColor(l,cv2.COLOR_LAB2RGB)
    Mi=cv2.invertAffineTransform(M); return torch.from_numpy(g).permute(2,0,1).float()/255,Mi,(x0,y0),g
if __name__=='__main__':
    torch.set_num_threads(2); out={}
    for nm,ex in(('aliked',ALIKED(max_num_keypoints=3000,detection_threshold=.005)),('sift',SIFT(max_num_keypoints=3000))):
        ex=ex.eval(); mt=LightGlue(features=nm).eval(); F={}
        with torch.no_grad():
            for k in N: t,Mi,o,g=carga(k); f=ex.extract(t,resize=None if nm=='aliked' else 1200); p=f['keypoints'][0].numpy(); q=p@Mi[:,:2].T+Mi[:,2]+np.array(o); F[k]=(f,q); cv2.imwrite(f'sfm/{k}.jpg',g[...,::-1])
            for a,b in itertools.combinations(N,2):
                m=rbd(mt({'image0':F[a][0],'image1':F[b][0]})); mm=m['matches'].numpy(); out[nm,a,b]=(F[a][1],F[b][1],mm,m['scores'].numpy()); 
                if len(mm)>15: print(nm,a,b,len(mm),flush=True)
        pickle.dump({k:v for k,v in out.items() if k[0]==nm},open(f'sfm/m_{nm}.pkl','wb')); print('GUARDADO',nm,flush=True)
