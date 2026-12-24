# comparativas en el encuadre exacto de cada foto, con la luz estimada de la propia foto
from scene import *
from shlight import shworld
from views import mask
import cv2
SP=int(os.environ.get('SP','48'));vs=os.environ.get('VS','L6,L4,L5,A,C,R').split(',');zp=np.load('photo.npz')
FL={'C':((-.12,-1,-.42),.05,5),'A':((-.1,-1,.6),.06,4),'L6':((.05,-1,1.),.35,5),'L4':((0,-1,.4),.1,3.2),'L5':((.25,-1,1.),.35,5),'R':((.55,-1,-.25),.05,1.2)}
build();rows=[]
for v in vs:
    im=cv2.imread(f'v/{v}.png');h,w=im.shape[:2];cam=photocam(v,w,h);sh=zp['sh_'+v];shworld(sh/np.abs(sh[0]).mean()*.35,name='sh_'+v);d,s,p=FL[v];l=light(d,s,p,(1,.97,.92))
    render(cam,w,h,f'r_{v}.png',SP);bpy.data.objects.remove(l);r=cv2.imread(f'r_{v}.png');mk=cv2.erode(mask(v,w,h),np.ones((25,25)))>200;md=lambda q:np.array([np.median(((q/255.)**2.2)[...,k][mk]) for k in range(3)]);g=md(im)/md(r);r=np.clip(np.clip((r/255.)**2.2*g,0,1)**(1/2.2)*255,0,255).astype(np.uint8);cv2.imwrite(f'm_{v}.png',r);print(v,g.round(2));rows+=[im[:,:900],r[:,:900]]
rows=[cv2.resize(r,(675,900),interpolation=3) for r in rows];cv2.imwrite('ov.jpg',np.vstack([np.hstack(rows[i:i+4]) for i in range(0,len(rows),4)]))
