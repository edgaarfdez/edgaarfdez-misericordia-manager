from pathlib import Path
import subprocess,os,json,time
from playwright.sync_api import sync_playwright
# Build isolated instrumentation, no debugging controls in distributed bundle.
src=Path('world.js').read_text()
Path('world.diag.js').write_text(src.replace('  function frame(t) {','''  window.fly=([x,z,a,elev,v,top])=>{
   window.walk=Math.abs(elev)>5?[x,z,a,elev]:null;if(window.walk){a=0;elev=.85} Object.assign(goal,{x,z,a,elev,v,y:H(z)+3})
   view(top==='cap'); for(const id of ['151228821','151229065'])city.cutaway(id,top===id)
   Object.assign(goal,{x,z,a,elev,v,y:H(z)+(top==='cap'?2.1:z===9?5.8:z===519?6:3)})
   window.topView=true;wake()
  }
  function frame(t) {''').replace('const v=f.v,target=', 'if(window.topView)Object.assign(f,{x:now.x,z:now.z,v:requested,radius:155});const v=f.v,target=').replace('renderer.render(scene, camera);','''if(window.walk){
const [X,Z,U,V]=window.walk,C=new T.PerspectiveCamera(68,innerWidth/innerHeight,.08,260)
C.position.set(X,H(Z)+1.72,Z);C.lookAt(U,H(V)+(Z<0?8:3.6),V);renderer.render(scene,C)
}else renderer.render(scene, camera);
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
 shots=[]
 for cell,x,z,u,v,a,c in [('B1',51,-38,65,-5,52,-34),('A1',147,-80,99,-16,113,-34),('A2',163,-19,133,-27.3,164,-23),('A3',226,86,196,98,220,68),('B2',99,21,76,-8.4,105,6.1),('B3',138,120,119,133,173,108),('C3',53,157,38,187.4,72,151)]:
  shots.extend([(cell,x,z,.38,1.16,75 if cell[0]=="A" else 87),(cell+'p',u,v,a,c,48)])
 shots.extend([('movilA2',172,-23,.38,1.12,77),('movilB3',145,117,.38,1.1,75)])
 for row in shots:
  name,*args=row
  if name.startswith("movil"):p.set_viewport_size(dict(width=390,height=844))
  start=time.monotonic()
  p.evaluate('args=>window.fly(args)',args)
  p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))')
  p.wait_for_timeout(350)
  p.screenshot(path=os.getenv('DEST','../after/')+name+'.png')
  print(name,p.evaluate('measure'),round(time.monotonic()-start,2),errors,flush=True)
 assert not errors
for file in ['diag.html','world.diag.js','start.diag.js','diag.mjs']:Path(file).unlink()
