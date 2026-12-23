import pickle,sys,cv2
from bl import *; from mhb import *; sys.path.insert(0,'/home/claude/prev/patrimonio/01-altar-mayor/fuente'); import mh
YAW={'mag':40.,'sj':-50.}
CFG={'mag':dict(torso=(6,2,0),  # cabeceo, balanceo, giro. Munecas (abs) trianguladas entre mag_frente y 3644
   R=dict(abs=(-.108,-.232,.192),pole=(-.40,.10,.80),f=(.62,.02,.76),n=(.05,1,-.05),curl=(.12,.14,.18,.22),spread=5,thumb=(0,.1)),
   L=dict(abs=(.190,-.205,.184),pole=(.42,.12,.78),f=(-.93,-.32,.08),n=(.0,.90,-.32),curl=(.48,.62,.68,.70),spread=1,thumb=(.35,.45))),
 'sj':dict(torso=(-2,-5,0),       # trianguladas entre sanjuan, 3636 y 3644
   R=dict(abs=(-.217,-.277,.319),pole=(-.42,.04,.80),f=(.84,-.42,.30),n=(.42,.90,.05),curl=(.06,.50,.66,.78),spread=3,thumb=(.0,.05)),
   L=dict(abs=(.184,-.193,.303),pole=(.60,.04,.98),f=(-.82,-.15,.50),n=(.05,1,.12),curl=(.08,.10,.14,.20),spread=5,thumb=(0,.05)))}
def pose(who,cfg='trono'):
    C=CFG[who]; D=pickle.load(open(f'/home/claude/sjm/fit_{who}.pkl','rb')); W=pickle.load(open('/home/claude/sjm/orient.pkl','rb'))['W'][who]; b=mh.Base(); P=D['P']; v=np.array(b.v); raw=np.stack([P[:,0],P[:,2],-P[:,1]],1)*10; b.delta=(raw-v).tolist(); o,arm=b.build('Cuerpo_'+who,keep=('body',)); bones=arm.pose.bones; e0=D['eyes']
    rest={k:bones[k].bone.matrix_local.copy() for k in bones.keys()}
    p,r,g=C['torso']
    for bn,k in(('spine05',.25),('spine04',.25),('spine03',.2),('spine02',.15),('spine01',.15)): mh.rotate(arm,bn,(1,0,0),p*k); mh.rotate(arm,bn,(0,1,0),r*k)
    Rl=Matrix(Ro.from_euler('z',-YAW[who],degrees=True).as_matrix()@W); 
    def setrot(bn,R):
        pb=bones[bn]; bpy.context.view_layer.update(); h=pb.matrix.translation.copy(); m=(R@rest[bn].to_3x3()).to_4x4(); m.translation=h; pb.matrix=m; bpy.context.view_layer.update()
    cur=(bones['neck01'].matrix.to_3x3()@rest['neck01'].to_3x3().inverted()).to_quaternion(); tg=Rl.to_quaternion()
    for bn,k in(('neck01',.25),('neck02',.5),('neck03',.75),('head',1.)): setrot(bn,cur.slerp(tg,k).to_matrix())
    bpy.context.view_layer.update(); Mh=bones['head'].matrix@rest['head'].inverted(); eR=Mh@Vector(P[b.gi_('helper-r-eye')].mean(0)) if hasattr(b,'gi_') else Mh@Vector(b.group_mean('helper-r-eye'))
    print(who,'ojo dcho local',[round(x,3) for x in eR])
    for s,a in(('L',1),('R',-1)): mh.rotate(arm,'upperleg01.'+s,(0,1,0),a*5.2); mh.rotate(arm,'foot.'+s,(0,1,0),-a*4.)
    for s in 'RL':
        c=C[s]; sg=-1 if s=='R' else 1; T=Vector(c['abs']) if 'abs' in c else eR+Vector(c['w']); 
        pole=Vector((c['pole'][0],c['pole'][1],c['pole'][2]-.82)); clav='clavicle.'+s; 
        if who=='sj' and s=='L': mh.rotate(arm,'shoulder01.'+s,(0,1,0),-8)
        mh.ik2(arm,'upperarm01.'+s,'lowerarm01.'+s,T,pole,'upperarm02.'+s,'lowerarm02.'+s)
        # orientacion de la mano
        wr='wrist.'+s; mh.aim(arm,wr,c['f']); bpy.context.view_layer.update(); H=lambda n:bones[n].head.copy()
        n=(H(f'finger2-1.{s}')-H(wr)).cross(H(f'finger5-1.{s}')-H(wr)); n=(n if s=='R' else -n).normalized(); f=Vector(c['f']).normalized(); t=Vector(c['n']); t=(t-f*t.dot(f)).normalized(); n=(n-f*n.dot(f)).normalized(); an=math.degrees(math.atan2(f.dot(n.cross(t)),n.dot(t))); print('  giro muneca',s,round(an))
        mh.rotate(arm,'lowerarm02.'+s,tuple(mh.bone_dir(arm,'lowerarm02.'+s)),an*.45); mh.aim(arm,wr,c['f']); bpy.context.view_layer.update()
        n=(H(f'finger2-1.{s}')-H(wr)).cross(H(f'finger5-1.{s}')-H(wr)); n=(n if s=='R' else -n).normalized(); n=(n-f*n.dot(f)).normalized(); an=math.degrees(math.atan2(f.dot(n.cross(t)),n.dot(t))); mh.rotate(arm,wr,tuple(f),an)
        bpy.context.view_layer.update(); ax=(H(f'finger5-1.{s}')-H(f'finger2-1.{s}')).normalized(); n=t; 
        for k,fi in enumerate((2,3,4,5)):
            mh.rotate(arm,f'finger{fi}-1.{s}',tuple(n),(1 if s=='R' else -1)*(1.5-k)*c['spread'])
            for ph,w in((1,.8),(2,1.1),(3,.8)):
                q=mh.bone_dir(arm,f'finger{fi}-{ph}.{s}'); a=q.cross(n); mh.rotate(arm,f'finger{fi}-{ph}.{s}',tuple(a),62*c['curl'][k]*w)
        for ph,w in((2,c['thumb'][0]),(3,c['thumb'][1])): q=mh.bone_dir(arm,f'finger1-{ph}.{s}'); a=q.cross((n+f*.3-Vector((0,0,0))).normalized()); mh.rotate(arm,f'finger1-{ph}.{s}',tuple(a),50*w)
    bpy.context.view_layer.update(); J={k:np.array(bones[k].head) for k in bones.keys()}; JT={k:np.array(bones[k].tail) for k in bones.keys()}
    M={k:np.array(bones[k].matrix@rest[k].inverted()) for k in bones.keys()}
    return o,arm,b,D,J,JT,M
def partes(o,b):   # manos y pies en alta, cuerpo bajo
    subsurf(o,0) if False else None
from mhb import DATA
if __name__=='__main__':
    ims=[]
    for who in('mag','sj'):
        reset(); o,arm,b,D,J,JT,M=pose(who); import json; wj=json.load(open(DATA+'/rigs/standard/weights.default.json'))['weights']; dom={}
        for bn,l in wj.items():
            for vi,w in l:
                if w>dom.get(vi,(0,0))[0]: dom[vi]=(w,bn)
        dm=[dom.get(i,(0,''))[1] for i in b.used]; WT=wj
        mh.bake_pose(o,arm); v=V(o); HM=.86 if who=='mag' else .755   # mano medida en tres fotos: ~.145 m de muneca a punta
        for s in 'RL':
            w0=J['wrist.'+s].copy(); k=np.array([d.endswith(s) and any(q in d for q in('wrist','finger','metacarpal')) for d in dm]); v[k]=w0+(v[k]-w0)*HM
            for Q in(J,JT):
                for n in Q:
                    if n.endswith(s) and ('finger' in n or 'metacarpal' in n or (Q is JT and 'wrist' in n)): Q[n]=w0+(Q[n]-w0)*HM
        if who=='sj':   # piernas medidas en el altar: ojos de las dos imagenes a la misma altura
            q_=lambda z:np.where(z>-.06,z,np.where(z>-.70,-.06+(z+.06)*(.555/.64),z+.085)); L_=np.array([any(k in d for k in('leg','foot','toe','pelvis')) for d in dm]); v[L_,2]=q_(v[L_,2])
            for Q in(J,JT):
                for n in Q:
                    if any(k in n for k in('leg','foot','toe')): Q[n][2]=float(q_(np.array(Q[n][2])))
        setV(o,v); z0=v[:,2].min(); print(who,'suelo',round(z0,3),'alto',round(v[:,2].max()-z0,3)); pickle.dump(dict(V=v,F=[tuple(p.vertices) for p in o.data.polygons],J=J,JT=JT,M=M,z0=z0,used=b.used,dom=dm),open(f'cuerpo_{who}.pkl','wb')); subsurf(o,1)
        setmat(o,mat('c',(200,185,170),.5)); world(s=.4); light((-1,-2,2.5),(0,0,1),1,60); 
        for loc in((0,-3.4,z0+1.1),(-3.2,-1.2,z0+1.1)): look(loc,(0,0,z0+.85),60,420,760); render('t/k.png',420,760,12); ims.append(cv2.imread('t/k.png')[...,:3])
        w=J['wrist.R']+[0,0,.03]; look((w[0]-.1,w[1]-.8,w[2]+.1),tuple(w),75,420,380); render('t/k.png',420,380,12); a=cv2.imread('t/k.png')[...,:3]; w=J['wrist.L']+[-.05,0,.02]; look((w[0]-.1,w[1]-.8,w[2]+.1),tuple(w),75,420,380); render('t/k.png',420,380,12); ims.append(np.vstack([a,cv2.imread('t/k.png')[...,:3]]))
    cv2.imwrite('t/cuerpo.jpg',np.hstack(ims))
