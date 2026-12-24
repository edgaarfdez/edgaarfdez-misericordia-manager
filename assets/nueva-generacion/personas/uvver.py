import os,sys; os.environ['MH_DATA']='/home/claude/mm/mpfb2/src/mpfb/data'; sys.path.insert(0,'lib')
import numpy as np,cv2
from esqueleto import cuerpo
c=cuerpo('hombre'); b=c['base']; P=c['P']; A=c['A']; print('neck',A['neck_01'][0],'head',A['head'][0], 'top',P[:13380,2].max())
im=np.full((1400,1400,3),255,np.uint8); vt=np.array(b.vt); lips=set(c['grupo']('lips')) if 'lips' in b.groups else set(); print([k for k in b.groups if 'lip' in k or 'eye' in k or 'ear' in k or 'nose' in k or 'mouth' in k])
for g,f in b.faces:
    if g!='body': continue
    i=[a for a,_ in f]; z=P[i,2].mean()
    if z<A['neck_01'][0][2]-.08: continue
    u=(vt[[t for _,t in f]]*1400).astype(int); u[:,1]=1400-u[:,1]; y=P[i,1].mean(); h=int(np.clip((P[i,2].mean()-1.4)/.4*255,0,255)); cv2.polylines(im,[u],1,(h,0,255-h),1)
cv2.imwrite('/tmp/uv.png',im)
