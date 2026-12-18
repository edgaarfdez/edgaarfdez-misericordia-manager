from pathlib import Path
import os,subprocess,base64
from playwright.sync_api import sync_playwright
subprocess.run(['node_modules/.bin/esbuild','edicion27.js','--bundle','--outfile=edit27.tmp.js'],check=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'))
 t=b.new_page()
 t.add_script_tag(path='edit27.tmp.js')
 size=t.evaluate('exportar()')
 with open('este27.glb','wb') as f:
  for i in range(0,size,393216):
   f.write(base64.b64decode(t.evaluate('i=>{let s="";for(let j=i;j<i+393216;j+=32768)s+=String.fromCharCode(...bytes.subarray(j,j+32768));return btoa(s)}',i)))
 assert Path('este27.glb').stat().st_size==size
Path('edit27.tmp.js').unlink()
subprocess.run(['blender','-b','Misericordia-Viveiro-0260.blend','--python-exit-code','1','-P','blend27.py'],check=True)
Path('este27.glb').unlink()
