import sys;from dress import *;from build import *
O='/home/claude/out/'
def fresh(old):
    assemble(old=old);[bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type in('LIGHT','CAMERA')]
def photocam(v,W,H,sc):
    c=camera(v,W,H);R_,s,tx,ty,kk=CAM[v];w,h=W/sc,H/sc;f=s/kk;c.data.lens=f/w*36;c.data.shift_x=(w/2-tx)/w;c.data.shift_y=-(h/2-ty)/w;p=np.array(c.matrix_world.translation)*1000;c.matrix_world=Matrix.Translation(put(p[None])[0].tolist())@c.matrix_world.to_3x3().to_4x4();return c
D_={'A':(-.2,.32,0),'B':(.05,.28,0),'C':(.0,.3,0),'G':(.1,.38,0),'H':(.4,.2,0),'R':(-.25,.25,0),'D':(0,.3,0),'E':(.3,.3,0)}
T0=(-.0125,-.085,1.462)
VN=dict(frente=(0,-1,0),tres_cuartos_dcho=(-.64,-.77,0),tres_cuartos_izdo=(.64,-.77,0),perfil_dcho=(-1,0,0),perfil_izdo=(1,0,0),superior=(0,-.72,.69),inferior=(0,-.80,-.60))
def lights(kind):
    [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type=='LIGHT']
    if kind=='neutra': world((.5,.5,.51),.6);area('k',(-.7,-1.3,2.0),T0,.5,24,(1,.98,.95));area('f',(1.1,-1.2,1.5),T0,.9,10)
    if kind=='capilla': world((.30,.24,.18),.35);area('k',(.5,-1.1,2.5),T0,.35,30,(1,.80,.55));area('f',(-1.3,-1.4,1.3),T0,1.2,7,(1,.88,.72));area('v',(.0,-1.0,.8),T0,.25,3,(1,.62,.30))
    if kind=='noche': world((.03,.045,.09),.5);[area('c%d'%i,(x,-.75,1.02),T0,.08,2.6,(1,.55,.22)) for i,x in enumerate((-.55,-.2,.2,.55))];area('farol',(-1.7,-1.6,2.8),T0,.3,26,(1,.78,.50))
def ncam(k,W=600,H=760,dist=1.15,lens=105): d_=np.array(VN[k],float);d_/=np.linalg.norm(d_);return cam2(tuple(np.array(T0)+d_*dist),T0,lens)
if __name__=='__main__':
    job=sys.argv[1]
    if job in('fotos_old','fotos_new'):
        old=job.endswith('old');fresh(old)
        for v in 'ABCDGHR':
            im=cv2.imread(f'v/{v}.jpg');h,w=im.shape[:2];sc=.62;W,H=int(w*sc),int(h*sc);world((.5,.5,.52),.42);c=photocam(v,W,H,sc);p=c.matrix_world.translation;q=c.matrix_world.to_3x3();dl=(p-Vector(T0)).length;l=area('fl',p+q@(Vector(D_[v])*dl/.8),T0,.18*dl/.8,4.6*(dl/.6)**2,(1,.97,.93));render(f'cp_{v}_{"old" if old else "new"}.png',c,W,H,32);bpy.data.objects.remove(l)
    if job in('norm_old','norm_new'):
        old=job.endswith('old');fresh(old);lights('neutra')
        for k in VN: render(f'n_{k}_{"old" if old else "new"}.png',ncam(k),480,610,32)
    if job=='clay':
        fresh(False);lights('neutra');cm=mat('arcilla',(.52,.50,.47),.5)
        for o in list(bpy.data.objects):
            if o.type=='MESH':
                if o.name in('Clemencia_Pestanas','Clemencia_Lagrimas','Clemencia_Corona','Clemencia_Aro_de_Estrellas','Clemencia_Manto','Clemencia_Toca'): o.hide_render=True
                else: o.data.materials.clear();o.data.materials.append(cm);[setattr(p,'material_index',0) for p in o.data.polygons]
        for k in VN: render(f'n_{k}_clay.png',ncam(k),480,610,28)
    if job=='luz':
        fresh(False)
        for kd in[q for q,c in(('neutra','u'),('capilla','c'),('noche','n')) if c in sys.argv[2]]:
            lights(kd);render(O+f'renders/rostro-{kd}.png',cam2((-.42,-.98,1.40),T0,100),900,1160,28);render(O+f'renders/busto-{kd}.png',cam2((.45,-2.0,1.36),(0,-.06,1.42),85),900,1160,24)
        if 'd' not in sys.argv[2]: sys.exit()
        lights('neutra');EL=put(Ey['l'][0][None])[0];ER=put(Ey['r'][0][None])[0];M_=(EL+ER)/2
        render(O+'renders/detalle-ojos.png',cam2((M_[0]-.05,-.62,M_[2]-.05),(M_[0],M_[1],M_[2]),175),1200,560,32)
        render(O+'renders/detalle-boca.png',cam2((-.10,-.60,1.39),(-.012,-.12,1.435),190),1000,760,32)
        [bpy.data.objects.remove(o) for o in list(bpy.data.objects) if o.type=='LIGHT'];world((.45,.45,.47),.6);area('k',(-1.6,-3.,2.6),(0,0,1),.8,130,(1,.96,.91));area('f',(2.4,-2.6,1.6),(0,0,1),1.6,45);render(O+'renders/imagen-completa.png',cam2((0,-4.6,1.05),(0,-.05,.93),70),1000,1400,24)
