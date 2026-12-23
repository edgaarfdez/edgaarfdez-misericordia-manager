import sys,pickle; from bl import *; import cv2; from mathutils import Matrix
V_={'mag':[('c','mag_frente',(330,190,700,790),1.6,2.2),('b','3644',(420,1600,1700,4400),.40,2.6)],'sj':[('b','sanjuan',(90,0,1110,1370),.75,2.2),('c','3644',(1700,1500,2700,3600),.42,2.6)]}
def luz(cam,to,k): 
    M=cam.matrix_world; o=M.translation; R=M.to_3x3(); d=2.6; f=lambda x,y,z:tuple(Vector(to)+R@Vector((x,y,z))); world((1,1,1),.16); light(f(-1.0,1.5,2.2),to,.7,70*k,(1,.96,.90)); light(f(1.6,.4,1.8),to,.9,24*k,(1,.93,.84)); light(f(.3,1.6,-1.4),to,.7,30*k)
N=int(sys.argv.pop()) if sys.argv[-1].isdigit() else 9
for who in sys.argv[1:]:
    P=pickle.load(open(f'fig_{who}.pkl','rb')); W=Matrix(P['W'].tolist()); FD=pickle.load(open(f'fit_{who}.pkl','rb')); out=[]
    for vw,foto,box,sc,k in V_[who][:N]:
        bpy.ops.wm.open_mainfile(filepath=f'/home/claude/sjm/fig_{who}.blend'); cm,w,h=head_cam(FD['c'][vw],FD['eyes'],box,sc); cm.matrix_world=Matrix.Translation((0,0,-P['z0']+.110))@W@cm.matrix_world; luz(cm,(0,0,1.15),1.); bpy.context.scene.world.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); render('t/c.png',w,h,32); f=cv2.imread('/home/claude/ref/'+foto+'.jpg')[box[1]:box[3],box[0]:box[2]]; f=cv2.resize(f,(w,h),interpolation=cv2.INTER_AREA if sc<1 else cv2.INTER_CUBIC); im=np.hstack([f,cv2.imread('t/c.png')[...,:3]]); cv2.imwrite(f't/par_{who}_{vw}.jpg',im,[1,94]); out.append(cv2.resize(im,(int(im.shape[1]*900/h),900)))
    cv2.imwrite(f't/par_{who}.jpg',np.hstack(out))
