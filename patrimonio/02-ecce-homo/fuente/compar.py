"""Comparativas foto / modelo anterior / modelo nuevo desde las cámaras calibradas; superposición y siluetas. También arcilla de la cabeza maestra."""
from renders import *
CC={'P1130619':(1500,850,3350,3150),'P1130680':(150,400,3456,4400),'P1130624':(1150,900,3050,3100),'DSC0285':(1500,740,2320,1800),'P1130668':(1200,1300,2700,2700)}
def luzc():
    l=np.load('mvs/luz.npz')['l']; return X.foco(l,5200)
def ver(k,W,n,sal,fa=.2):
    camara(k,CC[k],W); rinde(sal,n,fa=fa); return cv2.imread(sal)
def viejo():
    X.limpia(); bpy.ops.wm.open_mainfile(filepath='/home/claude/pat01/patrimonio/01-altar-mayor/modelos/ecce-homo.blend'); import addon_utils; addon_utils.enable('cycles',default_set=True); q=np.load('mvs/cuerpo.npz'); B,em,ed=q['B'],q['em'],float(q['ed']); M=np.eye(4); M[:3,:3]=(ESP@B)/ed; M[:3,3]=-(ESP@B@em)/ed; M=Matrix(M.tolist())
    for o in bpy.data.objects:
        if o.parent is None: o.matrix_world=M@o.matrix_world
def nuevo():
    LB.QL=1; s,n,T=monta(tex=D+'/texturas/8192'); I_=T.inverted()
    for o in bpy.data.objects:
        if o.parent is None: o.matrix_world=I_@o.matrix_world
def fotoc(k,W,g=1.35):
    b=CC[k]; f=cv2.imread(f'ref/{k}.jpg')[b[1]:b[3],b[0]:b[2]].astype(np.float32)/255; w=W; h=round(W*(b[3]-b[1])/(b[2]-b[0])); f=cv2.resize(f,(w,h),interpolation=cv2.INTER_AREA if b[2]-b[0]>W else cv2.INTER_CUBIC); return np.uint8(np.clip(f/np.percentile(f,98.5)*.93,0,1)**(1/g)*255)
def rot(im,t):
    im=im.copy(); cv2.rectangle(im,(0,0),(12+15*len(t),34),(20,20,20),-1); cv2.putText(im,t,(8,24),cv2.FONT_HERSHEY_SIMPLEX,.75,(255,255,255),2,cv2.LINE_AA); return im
if __name__=='__main__':
    W=800; V={}
    viejo(); luzc(); 
    for k in CC: V[k,'v']=ver(k,W,20,f'/tmp/v_{k}.png'); print('R viejo',k,flush=True)
    nuevo(); luzc()
    for k in CC: V[k,'n']=ver(k,W,28,f'/tmp/n_{k}.png'); print('R nuevo',k,flush=True)
    sc=bpy.context.scene; sc.render.film_transparent=True; sc.render.image_settings.color_mode='RGBA'
    for k in CC:
        f=fotoc(k,W); a,b=V[k,'v'],V[k,'n']; h=min(len(f),len(a),len(b)); f,a,b=f[:h],a[:h],b[:h]; cv2.imwrite(f'{OUT}/comparativa_{k}.jpg',np.hstack([rot(f,'FOTOGRAFIA'),rot(a,'MODELO ANTERIOR'),rot(b,'MODELO NUEVO')]),[1,93])
        d=np.load('mvs/h5.npz') if k=='P1130619' else d; bx=CC[k]; s=escena(d['V'],d['F']) if k=='P1130619' else s; st=(bx[2]-bx[0])/W; yy,xx=np.mgrid[:h,:W]; C_,r=rayo(k,np.c_[xx.ravel()*st+bx[0],yy.ravel()*st+bx[1]]); m=np.isfinite(s.cast_rays(o3d.core.Tensor(np.c_[np.broadcast_to(C_,r.shape),r].astype(np.float32)))['t_hit'].numpy()).reshape(h,W).astype(np.uint8); c,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); so=f.copy(); cv2.drawContours(so,c,-1,(60,255,255),3,cv2.LINE_AA)
        cv2.imwrite(f'{OUT}/superposicion_{k}.jpg',np.hstack([rot(so,'SILUETA MEDIDA SOBRE FOTO'),rot(cv2.addWeighted(f,.5,b,.5,0),'FOTO 50% + MODELO 50%')]),[1,93])
    print('R superposiciones',flush=True); sc.render.film_transparent=False; sc.render.image_settings.color_mode='RGB'
    # arcilla con la cabeza maestra de 5,6 M de triángulos
    X.limpia(); m=mat_tex('Arcilla',rough=.55,color=(.62,.59,.55)); o=malla('Maestra',d['V'],d['F'],None,m); ob=[o]+interior(d,2); [ (x.data.materials.clear(),x.data.materials.append(m)) for x in ob]; I=Matrix.Identity(4)
    class Q: ed=1.
    estudio(I,Q)
    for k,(a,e) in VIS.items(): orbita(I,Q,a,e,1200,1500); [setattr(c.data,'clip_end',500) for c in bpy.data.objects if c.type=='CAMERA']; rinde(f'{OUT}/geometria_{k}.jpg',16,amb=(.6,.6,.6),fa=.25); print('R arcilla',k,flush=True)
