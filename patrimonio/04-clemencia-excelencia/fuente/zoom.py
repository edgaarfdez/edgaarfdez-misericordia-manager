
import sys;from views import *
X=np.load(sys.argv[1])['X'];part=sys.argv[2];rows=[]
K={'boca':(['ml','mr','sn'],1.0,'m'),'nariz':(['all','alr','sn','prn'],1.0,0),'ojo':(['eir','eor'],1.1,0),'ojod':(['eil','eol'],1.1,0)}[part]
for v in ('L6','A','C','L5'):
    im=cv2.imread(f'v/{v}.png');h,w=im.shape[:2];k=2.5;P=proj(C[v],X[[LM[q] for q in K[0]]]);c=P.mean(0);r=np.ptp(P,0).max()*K[1]*.95
    if part=='boca': c=c+[0,r*.25]
    M=np.array([[300/r,0,300-c[0]*300/r],[0,300/r,300-c[1]*300/r]]);z=C[v].copy();z[3]*=300/r;z[4]=z[4]*300/r+M[0,2];z[5]=z[5]*300/r+M[1,2]
    a=cv2.warpAffine(im,M,(600,600),flags=cv2.INTER_CUBIC);b=clay(X,z,600,600);rows.append(np.vstack([a,b]))
cv2.imwrite('zo.jpg',np.hstack(rows))
