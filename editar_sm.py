"""Genera Patrimonio-Viveiro-0230.glb y .blend: Santa María (exterior e interior) y San Francisco (exterior)."""
from pathlib import Path
import os,subprocess,base64
from playwright.sync_api import sync_playwright
subprocess.run(['node_modules/.bin/esbuild','editar_sm.js','--bundle','--outfile=edit_sm.tmp.js','--log-level=warning'],check=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/google-chrome'))
 t=b.new_page();t.add_script_tag(path='edit_sm.tmp.js')
 size=t.evaluate('exportar()')
 with open('Patrimonio-Viveiro-0230.glb','wb') as f:
  for i in range(0,size,393216):
   f.write(base64.b64decode(t.evaluate('i=>{let s="";for(let j=i;j<i+393216;j+=32768)s+=String.fromCharCode(...bytes.subarray(j,j+32768));return btoa(s)}',i)))
Path('edit_sm.tmp.js').unlink()
import bpy
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(Path('Patrimonio-Viveiro-0230.glb').resolve()))
for o in bpy.data.objects:
 if o.type=='MESH':
  assert len(o.data.polygons)>0,o.name
  print(o.name,len(o.data.polygons))
bpy.ops.wm.save_as_mainfile(filepath=str(Path('Patrimonio-Viveiro-0230.blend').resolve()),compress=True)
