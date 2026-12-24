from toca import *
ST=os.environ.get('ST','MSC03618,MSC03277,MSC03273').split(',')
hd=build();M=head_to_model();add_toca(hd);append(OLD,['Clemencia_Manto','Clemencia_Saya']);abre_manto();recorta(hd);pechera();crown()
z=np.load('align.npz');cm=np.load('camsM.npz')
world((.35,.42,.6),.12)
for o in bpy.context.scene.objects: pass
rows=[]
for v in ST:
    im=cv2.imread(f'ref/c_{v}.jpg');h,w=im.shape[:2];cam=photocam(cm[v],w,h,v);A=np.array(cam.matrix_world);A[:3,3]=(z['R']@(A[:3,3]*1000))*float(z['k'])+z['t'];A[:3,:3]=z['R']@A[:3,:3];cam.matrix_world=Matrix(A.tolist())
    L=[light((-.25,-1,-.75),.35,9,(1,.62,.30),(0,0,1.45),1.3),light((.35,-1,-.6),.3,6,(1,.66,.34),(0,0,1.45),1.3),light((.5,-1,.7),.5,3,(1,.85,.65),(0,0,1.45),2.5)]
    render(cam,int(w*900/h),900,f'r_{v}.png',40);[bpy.data.objects.remove(l) for l in L];r=cv2.imread(f'r_{v}.png');rows+=[cv2.resize(im,r.shape[1::-1],interpolation=2),r]
cv2.imwrite('ov.jpg',np.hstack([cv2.resize(r,None,fx=.72,fy=.72,interpolation=3) for r in rows]))
