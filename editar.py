from pathlib import Path
import os,subprocess,base64
from playwright.sync_api import sync_playwright
subprocess.run(['node_modules/.bin/esbuild','editar.js','--bundle','--loader:.bin=binary','--outfile=edit.tmp.js'],check=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'))
 t=b.new_page()
 t.add_script_tag(path='edit.tmp.js')
 size=t.evaluate('exportar()')
 with open('local.glb','wb') as f:
  for i in range(0,size,393216):
   f.write(base64.b64decode(t.evaluate('i=>{let s="";for(let j=i;j<i+393216;j+=32768)s+=String.fromCharCode(...bytes.subarray(j,j+32768));return btoa(s)}',i)))
 assert Path('local.glb').stat().st_size==size
Path('edit.tmp.js').unlink()
subprocess.run(['blender','-b','--factory-startup','--python-exit-code','1','-P','blend.py'],check=True)
Path('local.glb').unlink()
