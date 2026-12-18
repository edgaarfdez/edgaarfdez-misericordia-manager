"""Genera Patrimonio-Viveiro-0240.glb y .blend: Santa María (exterior e interior), San Francisco y su convento.
Cada edificio va en su colección y cada componente (cubiertas, muros, interior, patios...) en su propio objeto."""
from pathlib import Path
import os,subprocess,base64
from playwright.sync_api import sync_playwright
subprocess.run(['node_modules/.bin/esbuild','editar_sm.js','--bundle','--loader:.bin=binary','--outfile=edit_sm.tmp.js','--log-level=warning'],check=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/google-chrome'))
 t=b.new_page();t.add_script_tag(path='edit_sm.tmp.js')
 size=t.evaluate('exportar()')
 with open('Patrimonio-Viveiro-0240.glb','wb') as f:
  for i in range(0,size,393216):
   f.write(base64.b64decode(t.evaluate('i=>{let s="";for(let j=i;j<i+393216;j+=32768)s+=String.fromCharCode(...bytes.subarray(j,j+32768));return btoa(s)}',i)))
Path('edit_sm.tmp.js').unlink()
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(Path('Patrimonio-Viveiro-0240.glb').resolve()))
for o in bpy.data.objects:
 if o.type=='MESH':
  assert len(o.data.polygons)>0,o.name
  print(o.name,len(o.data.polygons))
# Colecciones por edificio para trabajar cada conjunto por separado.
groups={'Santa_Maria_interior':'Santa María · interior','Santa_Maria':'Santa María · exterior','Convento_San_Francisco':'San Francisco · convento','San_Francisco':'San Francisco · iglesia'}
for o in list(bpy.data.objects):
 if o.type!='MESH':continue
 key=next((k for k in groups if o.name.startswith(k)),None)
 if not key:continue
 col=bpy.data.collections.get(groups[key]) or bpy.data.collections.new(groups[key])
 if col.name not in bpy.context.scene.collection.children:bpy.context.scene.collection.children.link(col)
 for c in list(o.users_collection):c.objects.unlink(o)
 col.objects.link(o)
bpy.ops.wm.save_as_mainfile(filepath=str(Path('Patrimonio-Viveiro-0240.blend').resolve()),compress=True)
