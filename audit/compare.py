from pathlib import Path
import subprocess,os,json,time
from playwright.sync_api import sync_playwright
# Build isolated instrumentation, no debugging controls in distributed bundle.
src=Path('world.js').read_text()
Path('world.diag.js').write_text(src.replace('  function frame(t) {','''  window.fly=([x,z,a,elev,v,top])=>{
   Object.assign(goal,{x,z,a,elev,v,y:H(z)+3})
   view(top==='cap'); for(const id of ['151228821','151229065'])city.cutaway(id,top===id)
   Object.assign(goal,{x,z,a,elev,v,y:H(z)+(top==='cap'?2.1:z===9?5.8:z===519?6:3)})
   window.topView=false;wake()
  }
  function frame(t) {''').replace('const v=f.v,target=', 'if(window.topView)Object.assign(f,{x:now.x,z:now.z,v:requested,radius:800});const v=f.v,target=').replace('renderer.render(scene, camera);','''renderer.render(scene, camera);
 window.measure=[renderer.info.render.calls,renderer.info.render.triangles,city.active.size,v]'''))
Path('start.diag.js').write_text(Path('start.js').read_text().replace('./world','./world.diag'))
Path('diag.mjs').write_text(Path('build.mjs').read_text().replace('start.js','start.diag.js').replace('Misericordia.html','diag.html'))
subprocess.run(['node','diag.mjs'],check=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-gl=angle'])
 p=b.new_page(viewport={'width':1060,'height':680},reduced_motion='reduce')
 errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
 p.add_init_script("""localStorage.setItem('mm.v02.settings',JSON.stringify({q:'medium'}));addEventListener('DOMContentLoaded',()=>{window.clickid=k=>document.querySelector('[data-id="'+k+'"]').click();clickid('new');clickid('skip');document.querySelector('#play').style.display='none'})""")
 p.goto(Path('diag.html').resolve().as_uri())
 shots=[('barrio',14,7,.55,.88,100),('casas',24,21,-2.54,.52,24),('colegio',30,74,2.1,.81,88),('villas',-21,0,.7,.52,39),('bloque',51,-38,-.42,.78,64),('recinto',-7,-3,.48,.8,52)]
 for row in shots:
  name,*args=row
  start=time.monotonic()
  p.evaluate('args=>window.fly(args)',args)
  p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))')
  p.screenshot(path=os.getenv('DEST','../after/')+name+'.png')
  print(name,p.evaluate('measure'),round(time.monotonic()-start,2),errors,flush=True)
 assert not errors
for file in ['diag.html','world.diag.js','start.diag.js','diag.mjs']:Path(file).unlink()
