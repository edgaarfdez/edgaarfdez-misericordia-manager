from sup import *; from cam import *
d=np.load('mvs/cuerpo.npz'); h=np.load('mvs/h4.npz'); I=[]
sc={}
for n in ['Ecce_Homo_Talla','Ecce_Homo_Cordones','Ecce_Homo_Columna','Ecce_Homo_Cabello']: sc[n]=(d['V_'+n],d['F_'+n])
print('hombros cuello', d['V_Ecce_Homo_Talla'].min(0),d['V_Ecce_Homo_Talla'].max(0))
def trama(k,b,ms,st=3):
    W,H=(b[2]-b[0])//st,(b[3]-b[1])//st; yy,xx=np.mgrid[:H,:W]; C,r=rayo(k,np.c_[xx.ravel()*st+b[0],yy.ravel()*st+b[1]]); best=np.full(H*W,np.inf); im=cv2.resize(cv2.imread(f'ref/{k}.jpg')[b[1]:b[3],b[0]:b[2]],(W,H),interpolation=cv2.INTER_AREA).reshape(-1,3).astype(float); o=im.copy()
    for (V,F),c in ms:
        s=escena(V,F); t=s.cast_rays(o3d.core.Tensor(np.c_[np.broadcast_to(C,r.shape),r].astype(np.float32))); q=t['t_hit'].numpy(); m=q<best; n=t['primitive_normals'].numpy(); l=np.abs((n*r).sum(1)); o[m]=(np.array(c)*l[m][:,None]); best[m]=q[m]
    return np.uint8(im.reshape(H,W,3)),np.uint8(o.reshape(H,W,3))
if __name__=='__main__':
    ms=[(sc['Ecce_Homo_Talla'],(150,190,235)),((h['V'],h['F']),(230,190,150)),(sc['Ecce_Homo_Cordones'],(60,220,220))]
    for k,b,st in (('P1130619',(900,900,3456,4608),5),('P1130624',(900,900,3456,4608),5),('ecce-homo-columna',None,2),('DSC0285',(900,700,3000,2900),4)):
        if k not in CAM: print('sin cam',k); continue
        a,o=trama(k,b,ms,st); I.append(np.hstack([a,cv2.addWeighted(a,.45,o,.55,0)]))
    h_=max(len(i) for i in I); cv2.imwrite('/home/claude/ref/k3.jpg',np.hstack([np.pad(i,((0,h_-len(i)),(0,6),(0,0))) for i in I]))
