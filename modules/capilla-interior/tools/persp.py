# Rectilinear view from equirectangular panorama: persp.py pano.jpg out.jpg yaw pitch fov [w h]
import sys, numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
src, out = sys.argv[1], sys.argv[2]
yaw, pitch, fov = map(float, sys.argv[3:6])
W = int(sys.argv[6]) if len(sys.argv)>6 else 1400
H = int(sys.argv[7]) if len(sys.argv)>7 else 1000
im = np.asarray(Image.open(src).convert('RGB'))
h, w = im.shape[:2]
f = (W/2)/np.tan(np.radians(fov)/2)
x, y = np.meshgrid(np.arange(W)-W/2+0.5, np.arange(H)-H/2+0.5)
d = np.stack([x, -y, np.full_like(x, f)], -1); d /= np.linalg.norm(d, axis=-1, keepdims=True)
p, q = np.radians(pitch), np.radians(yaw)
Rx = np.array([[1,0,0],[0,np.cos(p),np.sin(p)],[0,-np.sin(p),np.cos(p)]])
Ry = np.array([[np.cos(q),0,np.sin(q)],[0,1,0],[-np.sin(q),0,np.cos(q)]])
d = d @ Rx.T @ Ry.T
lon = np.arctan2(d[...,0], d[...,2]); lat = np.arcsin(np.clip(d[...,1],-1,1))
u = ((lon/np.pi+1)/2*w) % w; v = (0.5-lat/np.pi)*h
u0=np.floor(u).astype(int)%w; v0=np.clip(np.floor(v).astype(int),0,h-1)
u1=(u0+1)%w; v1=np.clip(v0+1,0,h-1); fu=(u-np.floor(u))[...,None]; fv=(v-np.floor(v))[...,None]
o = im[v0,u0]*(1-fu)*(1-fv)+im[v0,u1]*fu*(1-fv)+im[v1,u0]*(1-fu)*fv+im[v1,u1]*fu*fv
Image.fromarray(o.astype(np.uint8)).save(out, quality=90)
