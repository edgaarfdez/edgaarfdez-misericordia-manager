"""Blender de la Operación Viveiro Altimetría: Viveiro-Altimetria-0280.blend (+ .glb).
Uso (raíz): python3 audit/altimetria/blender28.py
Exporta desde el juego compilado y ejecutado (misma geometría que se ve en pantalla, ya asentada en el terreno):
  · Terreno_MDT: malla continua de la red del juego (3 m, bloques llanos de 12 m) sobre todo el perímetro.
  · Suelo_juego: superficies de suelo dibujadas (base, paseos, atrios, rampas del paso inferior).
  · Patrimonio y estructuras: capilla, puente, Porta de Carlos V, Santa María, San Francisco y convento,
    Concepcionistas y gruta, paso inferior, Noriega Varela, colegio, huerta.
  · Puntos de control (empties con propiedades) y perfiles de calles (curvas).
Coordenadas de Blender: X = x, Y = -z, Z = y (glTF), metros, sin escala; propiedades del archivo con la
transformación a ETRS89 / UTM 29N y Y0."""
import os, sys, json, csv, base64
from pathlib import Path
R = Path(__file__).resolve().parents[2]; os.chdir(R); sys.path.insert(0, str(R / 'audit'))
import vistas28 as V
from playwright.sync_api import sync_playwright

V.HOOK = V.HOOK.replace("window.__roofs=roofs", "window.__exp=GLTFExporter;window.__roofs=roofs")
src_build = V.build
def build():
    V.build()   # genera world.v28.js; se le añade el exportador
    w = Path('world.v28.js').read_text()
    Path('world.v28.js').write_text("import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';\n" + w)
    import subprocess; subprocess.run(['node', 'v28.mjs'], check=True)

EXPORTAR = r'''async()=>{
 const T=__T,S=new T.Scene(),A=__scene;A.updateMatrixWorld(true)
 const clonar=(o,nombre)=>{const m=new T.Mesh(o.geometry.clone().applyMatrix4(o.matrixWorld),o.material);m.name=nombre;if(m.geometry.index){m.geometry=m.geometry.toNonIndexed()};S.add(m);return m}
 // Terreno continuo de la red del juego
 const g=new T.BufferGeometry(),pos=[],X0=-588,X1=506,Z0=-171,Z1=966,P=3
 for(let x=X0;x<X1;x+=P)for(let z=Z0;z<Z1;z+=P){const y=(a,b)=>__suelo(a,b);const q=[[x,z],[x+P,z],[x+P,z+P],[x,z+P]].map(([a,b])=>[a,y(a,b),b]);pos.push(...q[0],...q[1],...q[3],...q[1],...q[2],...q[3])}
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.computeVertexNormals()
 const t=new T.Mesh(g,new T.MeshStandardMaterial({color:0x9a9a7a,roughness:1}));t.name='Terreno_MDT';S.add(t)
 const n={}
 A.traverse(o=>{
  if(!o.isMesh||!o.geometry?.attributes?.position||o.isInstancedMesh)return
  const k=o.userData.suelo?'Suelo_'+o.userData.suelo:o.name
  if(o.userData.suelo||/^(Santa_Maria|San_Francisco|Convento|Concepcionistas|Ponte_Misericordia|Porta_Carlos_V|Paso_inferior|Xardins|Huerta|Cierre_CEIP|Parque_infantil|Claustros_cubierta|Patios_de_manzana)/.test(o.name)){
   n[k]=(n[k]||0)+1;clonar(o,k+(n[k]>1?'_'+n[k]:''))}
 })
 // Capilla de la Misericordia: grupos del modelo (cuerpo rígido)
 for(const c of A.children)if(c.isGroup&&/^(base|shell|nave|inside|ribs|cubierta|ceiling|grille|ArcoEntrada|ArcoAltar|Sacristia|EcceHomo|Clemencia|detail)$/.test(c.name))c.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&o.geometry?.attributes?.position)clonar(o,'Capilla_'+c.name)})
 const buf=await new __exp().parseAsync(S,{binary:true,onlyVisible:false});window.bytes=new Uint8Array(buf);return bytes.length}'''

def main():
    build()
    try:
        with sync_playwright() as pw:
            b = pw.chromium.launch(executable_path=os.getenv('CHROME', '/usr/bin/google-chrome'), args=['--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--use-gl=angle'])
            p = b.new_page(viewport={'width': 900, 'height': 600})
            p.add_init_script("""localStorage.setItem('mm.v02.settings',JSON.stringify({q:'medium'}));addEventListener('DOMContentLoaded',()=>{const c=k=>document.querySelector('[data-id="'+k+'"]').click();c('new');c('skip');document.querySelector('#play').style.display='none'})""")
            p.goto(Path('v28.html').resolve().as_uri()); p.wait_for_function('()=>window.fly', timeout=120000)
            for v in ([0, 0, -.6, .7, 70], [-64, 450, 1.08, .6, 60], [-60, 690, 2.6, .9, 120]): p.evaluate('a=>fly(a)', v); p.wait_for_timeout(2000)
            size = p.evaluate(EXPORTAR)
            with open('Viveiro-Altimetria-0280.glb', 'wb') as f:
                for i in range(0, size, 393216):
                    f.write(base64.b64decode(p.evaluate('i=>{let s="";for(let j=i;j<Math.min(bytes.length,i+393216);j+=32768)s+=String.fromCharCode(...bytes.subarray(j,Math.min(bytes.length,j+32768)));return btoa(s)}', i)))
            b.close()
    finally:
        for f in ['v28.html', 'world.v28.js', 'start.v28.js', 'v28.mjs']: Path(f).unlink(missing_ok=True)
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(Path('Viveiro-Altimetria-0280.glb').resolve()))
    cols = {'Terreno_MDT': 'Terreno (MDT50cm IGN 2024)', 'Suelo_': 'Suelo dibujado del juego', 'Capilla_': 'Capilla de la Misericordia',
            'Ponte': 'Puente de la Misericordia', 'Paso_inferior': 'Puente de la Misericordia', 'Porta_Carlos_V': 'Porta de Carlos V',
            'Santa_Maria': 'Santa María do Campo', 'San_Francisco': 'San Francisco', 'Convento': 'San Francisco', 'Claustros': 'Patios y claustros',
            'Patios': 'Patios y claustros', 'Concepcionistas': 'Concepcionistas', 'Huerta': 'Concepcionistas', 'Xardins': 'Noriega Varela',
            'Cierre_CEIP': 'Misericordia · entorno', 'Parque': 'Misericordia · entorno'}
    for o in list(bpy.data.objects):
        if o.type != 'MESH': continue
        key = next((k for k in cols if o.name.startswith(k)), None)
        if not key: continue
        col = bpy.data.collections.get(cols[key]) or bpy.data.collections.new(cols[key])
        if col.name not in bpy.context.scene.collection.children: bpy.context.scene.collection.children.link(col)
        for c in list(o.users_collection): c.objects.unlink(o)
        col.objects.link(o)
    # Puntos de control
    pc = bpy.data.collections.new('Puntos de control'); bpy.context.scene.collection.children.link(pc)
    for r in csv.DictReader(open('altimetria/puntos_control.csv')):
        if not r['alt_juego']: continue
        e = bpy.data.objects.new('PC_' + r['id'], None); e.empty_display_type = 'SPHERE'; e.empty_display_size = .6
        e.location = (float(r['x']), -float(r['z']), float(r['alt_juego']) - 4.37)
        for k in ('cuadricula', 'superficie', 'alt_mdt50cm', 'alt_mdt02', 'alt_juego', 'dif_mdt50cm', 'fuente_construccion', 'E', 'N'): e[k] = r[k]
        pc.objects.link(e)
    # Perfiles de calles
    pf = bpy.data.collections.new('Perfiles de calles'); bpy.context.scene.collection.children.link(pf)
    perf = json.load(open('altimetria/perfiles.json'))
    import math
    for nombre, d in perf.items():
        traza = d['traza']; serie = d['serie']
        L = [0]
        for a, c in zip(traza, traza[1:]): L.append(L[-1] + math.dist(a, c))
        cu = bpy.data.curves.new(nombre, 'CURVE'); cu.dimensions = '3D'; sp = cu.splines.new('POLY'); sp.points.add(len(serie) - 1)
        for i, (dist, alt) in enumerate(serie):
            k = max(0, min(len(L) - 2, next((j for j in range(len(L) - 1) if L[j + 1] >= dist), len(L) - 2)))
            t = (dist - L[k]) / max(1e-6, L[k + 1] - L[k]); x = traza[k][0] + (traza[k + 1][0] - traza[k][0]) * t; z = traza[k][1] + (traza[k + 1][1] - traza[k][1]) * t
            sp.points[i].co = (x, -z, alt - 4.37 + .3, 1)
        cu.bevel_depth = .15; ob = bpy.data.objects.new('Perfil · ' + nombre, cu); ob['desnivel_m'] = d['desnivel']; ob['pendiente_max_pct'] = d['pendiente_max_pct']; pf.objects.link(ob)
    sc = bpy.context.scene
    sc['crs'] = 'ETRS89 / UTM 29N (EPSG:25829), alturas ortométricas'
    sc['juego_a_utm'] = 'E = 612721.259 + .362*x + .93218*z ; N = 4835578.943 + .93218*x - .362*z'
    sc['blender_a_juego'] = 'x = X ; z = -Y ; y = Z (metros, glTF)'
    sc['altitud'] = 'altitud = Z + 4.37 (Y0)'
    sc['fuente'] = 'MDT50cm-cob3 2022-2025 CC-BY 4.0 scne.es (hoja 0008-7-1, 2024) · MDT02-cob2 CC-BY 4.0 scne.es'
    sc.unit_settings.system = 'METRIC'
    bpy.ops.wm.save_as_mainfile(filepath=str(Path('Viveiro-Altimetria-0280.blend').resolve()), compress=True)
    print('objetos', len(bpy.data.objects), 'colecciones', [c.name for c in bpy.data.collections])

if __name__ == '__main__':
    main()
