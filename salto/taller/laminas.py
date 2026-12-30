# Atlas de láminas (vistas capturadas en el juego y abstractos propios) y de vistas tras las ventanas. python laminas.py capturas tex
import sys,numpy as np
from PIL import Image,ImageFilter,ImageEnhance,ImageOps
from scipy.ndimage import gaussian_filter
D,T=sys.argv[1:3];r=np.random.default_rng(4);N=512
def abstracto(sem,K,modo):
    q=np.random.default_rng(sem);y,x=np.mgrid[0:N,0:N]/N;im=np.ones((N,N,3))*np.array(K[0]);n=lambda s,k:gaussian_filter(np.random.default_rng(sem*31+k).standard_normal((N,N)),s,mode='wrap')*s*3.5
    if modo=='mar':
        h=.42
        for i,k in enumerate(K[1:]):h+=q.uniform(.07,.16);m=np.clip((y-h-.05*n(40,i)-.012*n(7,i+9))*90,0,1)[...,None];im=im*(1-m)+np.array(k)*(1+.05*n(3,i+20))[...,None]*m
        m=np.clip((.085-np.hypot(x-.66,y-.25))*200,0,1)[...,None];im=im*(1-m)+np.array(K[-1])*m
    else:
        for i,k in enumerate(K[1:]):cx,cy,a,b=q.uniform(.25,.75),q.uniform(.2,.8),q.uniform(.16,.34),q.uniform(.16,.34);d=((np.abs(x-cx)/a)**2.6+(np.abs(y-cy)/b)**2.6)+.12*n(30,i);m=np.clip((1-d)*22,0,1)[...,None]*.94;im=im*(1-m)+np.array(k)*(1+.04*n(2.5,i+20))[...,None]*m
    return Image.fromarray((np.clip(im*(1+.018*r.standard_normal((N,N,1))),0,1)*255).astype(np.uint8))
def foto(f,ar,caja=None,bn=False):
    i=Image.open(f'{D}/{f}.jpg').convert('RGB');W,H=i.size;c=caja or(.5,.5,1);h=H*c[2];w=h*ar
    if w>W:w=W;h=w/ar
    x=min(max(c[0]*W-w/2,0),W-w);y=min(max(c[1]*H-h/2,0),H-h);i=i.crop((int(x),int(y),int(x+w),int(y+h)));i=ImageEnhance.Color(i).enhance(.72);i=ImageEnhance.Contrast(i).enhance(1.05)
    if bn:i=ImageOps.colorize(ImageOps.grayscale(i),(24,20,18),(243,236,224))
    return i
MAR=[(.93,.90,.84),(.55,.66,.68),(.27,.42,.48),(.12,.23,.29),(.80,.52,.26)];TIE=[(.93,.90,.84),(.72,.40,.28),(.20,.29,.31),(.80,.66,.42),(.45,.52,.46)]
L={0:('l_muelle',1.35/.76),1:abstracto(3,MAR,'mar'),2:abstracto(8,TIE,'f'),3:('l_praza',1.15/.7),4:('l_porta',.72/.92,(.62,.5,1)),5:('l_calle',.75,(.35,.5,1)),6:('l_smaria',.75,(.75,.5,1)),7:abstracto(12,TIE,'f'),8:abstracto(21,MAR,'mar'),9:('l_porta',.56/.74,(.6,.45,.8),True),10:('l_praza',.75,(.3,.5,1),True),11:abstracto(33,TIE,'f'),12:('l_ria',1.15/.66),13:('l_ria',.62/.46),14:abstracto(41,[(.94,.90,.86),(.84,.62,.54),(.66,.38,.32),(.30,.26,.28),(.93,.80,.62)],'mar'),15:abstracto(52,TIE,'f')}
A=Image.new('RGB',(4*N,4*N),'white')
for n,q in L.items():
    p=q if isinstance(q,Image.Image) else foto(*q);t=Image.new('RGB',(N,N),(244,241,234));ar=q[1] if isinstance(q,tuple) else .76;mx,my=(.09,.09*ar) if ar>1 else(.09/ar*.8,.09)
    t.paste(p.resize((int(N*(1-2*mx)),int(N*(1-2*my))),Image.LANCZOS),(int(N*mx),int(N*my)));A.paste(t,((n%4)*N,(n//4)*N))
A.save(T+'/laminas.jpg',quality=88);V=Image.new('RGB',(2048,1152))
for i,k in enumerate('fdbi'):V.paste(Image.open(f'{D}/v_{k}.jpg').resize((1024,576),Image.LANCZOS),((i%2)*1024,(i//2)*576))
V.save(T+'/vistas.jpg',quality=86)
