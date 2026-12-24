from scene import *
build();z=np.load('photo.npz')
for v in ('L6','L4','A','L5','C','R'):
    cam=photocam(v,900,1200);R_=Rc(C[v]);world((.8,.8,.8),.55);ls=[]
    f=-R_[2]
    for a,b,p in((-.7,.6,9),(.8,.1,4)): d=f+R_[0]*a-R_[1]*b;ls.append(light(d,.9,p))
    render(cam,900,1200,f'n_{v}.png',32);[bpy.data.objects.remove(l) for l in ls]
