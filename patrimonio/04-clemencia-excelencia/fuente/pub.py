# versión publicable: sin fotografías ni texturas derivadas de ellas, sin corona (pieza ya entregada aparte)
from final import *
D='pub';os.makedirs(D,exist_ok=True)
for lv in('max',0,1,2):
    build_all(lv,cr=False);swaptex(sizes({'max':1024,0:1024,1:512,2:512}[lv]))
    m=bpy.data.materials['Talla_Encarnacion'];nt=m.node_tree;b=nt.nodes['Principled BSDF']
    for i in('Base Color','Roughness','Metallic'):
        for l in list(b.inputs[i].links): nt.links.remove(l)
    b.inputs['Base Color'].default_value=(*(((np.array([211,169,141])/255)**2.2).tolist()),1);b.inputs['Roughness'].default_value=.43;b.inputs['Metallic'].default_value=0
    for n in list(nt.nodes):
        if n.type in('TEX_IMAGE','SEPARATE_COLOR'): nt.nodes.remove(n)
    
    if lv=='max': bpy.data.orphans_purge(do_recursive=True);bpy.ops.file.pack_all();bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(D+'/clemencia-maestro-sin-policromia.blend'),compress=True)
    f=f'{D}/clemencia-'+('maxima-calidad' if lv=='max' else f'LOD{lv}')+'-sin-policromia.glb';export(f);print('PUB',lv,round(os.path.getsize(f)/1e6,2))
