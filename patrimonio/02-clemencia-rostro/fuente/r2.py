import sys;from build import *;import cv2
# r2.py vistas salida [clay] zoom x0 y0 x1 y1 (px de la vista)
vs=sys.argv[1];out=sys.argv[2];clay='clay' in sys.argv;P=float(next((a[4:] for a in sys.argv if a.startswith('pot=')),3.2));sc=float(next((a[3:] for a in sys.argv if a.startswith('sc=')),.75));tex=next((a[4:] for a in sys.argv if a.startswith('tex=')),'/home/claude/w/BaseColor2048.png')
clear();world((.5,.5,.52),.35)
sk=mat('MM_Clemencia_Carnes',rough=.45 if clay else .33,img=None if clay else tex,rimg=None if clay else '/home/claude/w/Roughness2048.png',col=(.5,.49,.47))
mesh('Clemencia_Cabeza',d['V'],d['F'],d['UV'],[sk]);eyes()
if not clay: lashes()
if 'extra' in sys.argv: import extra;extra.add()
D_={'A':(-.22,.32,0),'B':(.05,.25,0),'C':(.0,.28,0),'G':(.12,.35,-.05),'H':(.45,.18,-.1),'R':(-.25,.2,0),'D':(0,.3,0)}
L=[]
for v in vs:
    im=cv2.imread(f'v/{v}.jpg');h,w=im.shape[:2];W,H=int(w*sc),int(h*sc);c=camera(v,W,H);R,s,tx,ty,k=CAM[v];f=s/k;c.data.lens=f/w*36;c.data.shift_x=(w/2-tx)/w;c.data.shift_y=-(h/2-ty)/w
    p=c.matrix_world.translation;q=c.matrix_world.to_3x3();x=Vector(D_.get(v,(-.2,.3,0)));l=area('flash',p+q@(x*(p.length/.8)),(0,0,0),.18*(p.length/.8),P*(p.length/.6)**2,(1,.97,.93))
    render(f'/home/claude/w/r_{v}.png',c,W,H,40);bpy.data.objects.remove(l)
    a=cv2.resize(im,(W,H),interpolation=3);b=cv2.imread(f'r_{v}.png');L.append(np.hstack([a,b]))
H=max(x.shape[0] for x in L);cv2.imwrite(out,np.hstack([cv2.copyMakeBorder(x,0,H-x.shape[0],0,0,0) for x in L]))
