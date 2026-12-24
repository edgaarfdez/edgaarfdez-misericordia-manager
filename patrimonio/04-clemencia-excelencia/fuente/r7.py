from final import *
hd=build_all('max',ctx=True);usa_orm()
bpy.data.objects['Clemencia_Manto'].name='CONTEXTO_Manto_altar';bpy.data.objects['Clemencia_Saya'].name='CONTEXTO_Saya_altar'
z=np.load('align.npz');M_=lambda c:c
CV_={'frente':((-.03,-2.1,1.30),(-.004,-.05,1.455),130),'tres-cuartos-izquierda':((-1.35,-1.55,1.32),(-.004,-.05,1.455),130),'tres-cuartos-derecha':((1.35,-1.55,1.32),(-.004,-.05,1.455),130),'contrapicado-procesional':((-.25,-1.9,.72),(-.004,-.05,1.46),125)}
cams={k:lookcam(p,t,l,k) for k,(p,t,l) in CV_.items()}
def neutra(): world((1,1,1),.42);return [light((-.5,-1,.7),1.0,22,(1,1,1),(0,0,1.45),2.),light((.8,-1,.1),1.0,10,(1,1,1),(0,0,1.45),2.)]
def velas(): world((.30,.38,.62),.07);return [light((-.3,-1,-.7),.3,8,(1,.60,.28),(0,0,1.45),1.3),light((.4,-1,-.55),.3,6,(1,.64,.32),(0,0,1.45),1.3),light((.6,-1,.8),.5,3,(1,.85,.68),(0,0,1.45),2.5)]
which=os.environ.get('WH','');SP=int(os.environ.get('SP','64'))
if which=='blend':
    neutra();
    for f in ('BaseColor.png',): pass
    bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(OUT+'/blend/clemencia-procesional-maestro.blend'),compress=True)
else:
    for k in which.split(','):
        L=neutra() if not k.startswith('v:') else velas();c=cams[k.replace('v:','')];render(c,1000,1250,f'{OUT}/renders/{"luz-velas" if k.startswith("v:") else "luz-neutra"}-{k.replace("v:","")}.png',SP);[bpy.data.objects.remove(l) for l in L];print('REN',k,flush=True)
