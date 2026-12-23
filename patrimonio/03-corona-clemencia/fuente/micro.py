# microtexturas de metal (bruñido a mano) repetibles
import numpy as np,cv2
rng=np.random.default_rng(1); N=1024
def per(sx,sy): 
    n=np.fft.fft2(rng.normal(size=(N,N))); fx,fy=np.meshgrid(np.fft.fftfreq(N),np.fft.fftfreq(N)); g=np.exp(-2*np.pi**2*((fx*sx)**2+(fy*sy)**2)); a=np.real(np.fft.ifft2(n*g)); return a/a.std()
for nm,am,rb,rv in(('oro',.10,.17,.05),('plata',.08,.2,.05),('plata_ox',.16,.24,.09)):
    h=per(14,14)*1.+per(5,5)*.35+per(1,9)*.12; gx=(np.roll(h,-1,1)-np.roll(h,1,1))*am; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*am; n=np.stack([-gx,gy,np.ones_like(h)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); cv2.imwrite(f'out/texturas/{nm}_micro_nrm.png',((n*.5+.5)*255).round().astype(np.uint8)[...,::-1])
    r=np.clip(rb+rv*(per(22,22)*.6+per(2,2)*.3),.04,1); cv2.imwrite(f'out/texturas/{nm}_orm.png',np.stack([np.ones_like(r)*255,r*255,np.ones_like(r)*255],-1).round().clip(0,255).astype(np.uint8))
