import sys; sys.path.insert(0,'/home/claude/w'); from blend import *
from mathutils import Vector
import itertools
# colocacion: aro sobre toca/manto. Mide holgura del interior del aro (r=82.6 mm) respecto a la cabeza
P=np.load(W+'clem/pts.npz'); H=np.concatenate([P[k] for k in P if k.startswith(('Toca','Talla'))]); Mn=P['Manto']; H=H[H[:,2]>1.46]
def pose(z,x,y,inc,rol): return Matrix.Translation((x,y,z))@Matrix.Rotation(math.radians(rol),4,'Y')@Matrix.Rotation(math.radians(inc),4,'X')
def pen(M,Q,ri=.0826):
    I=np.array(M.inverted()); q=Q@I[:3,:3].T+I[:3,3]; m=(q[:,2]>0)&(q[:,2]<.043); r=np.hypot(q[m,0],q[m,1]); return (r-ri).max() if m.any() else -1
best=None
for inc,rol in itertools.product((-6,-3,0),(-3,)):
    for z in np.arange(1.50,1.62,.004):
        o=min(((pen(pose(z,x,y,inc,rol),H),x,y) for x in np.arange(-.03,.021,.005) for y in np.arange(-.07,.0,.005)))
        if o[0]<.004: print('inc',inc,'z %.3f'%z,'pen mm %.1f'%(o[0]*1000),np.round(o[1:],3),'manto %.1f'%(pen(pose(z,o[1],o[2],inc,rol),Mn)*1000)); break
