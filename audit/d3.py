from pathlib import Path
import subprocess,os,json,time
from playwright.sync_api import sync_playwright
# Build isolated instrumentation, no debugging controls in distributed bundle.
src=Path('world.js').read_text()
Path('world.diag.js').write_text(src.replace('  function frame(t) {','''  window.fly=([x,z,a,elev,v,shot,dark])=>{
   view(false); illuminate(!!dark);window.shot=shot;window.topView=true;
   travel=null;car.visible=trace.visible=false
   if(shot==='ruta'){window.topView=false;return}
   Object.assign(goal,{x,z,a,elev,v,y:0});wake()
  }
  function frame(t) {''').replace('const v=f.v,target=', 'if(window.topView)Object.assign(f,{x:now.x,z:now.z,v:requested,radius:155});const v=f.v,target=').replace('renderer.render(scene, camera);','''if(Array.isArray(window.shot)){
const [X,Y,Z,U,V,W,F]=window.shot,C=new T.PerspectiveCamera(F,innerWidth/innerHeight,.08,600)
C.position.set(X,Y,Z);C.lookAt(U,V,W);renderer.render(scene,C)
}else renderer.render(scene, camera);
 window.measure=[renderer.info.render.calls,renderer.info.render.triangles,renderer.info.memory.geometries,renderer.info.memory.textures]'''))
diag=Path('world.diag.js')
diag.write_text(diag.read_text().replace('let f = Math.min(1, (t - travel) / 108000)', 'let f = window.station ?? Math.min(1,(t-travel)/108000)').replace('car.position.copy(p);','window.pose=[p.x,p.y,p.z];car.position.copy(p);').replace('  function frame(t) {',"""  window.stationOf=z=>{
 let l=0,h=.62
 for(let i=0;i<32;i++){const m=(l+h)/2;if(path.getPoint(m).z<z)l=m;else h=m}
 return l
 }
 function frame(t) {"""))
Path('start.diag.js').write_text(Path('start.js').read_text().replace('./world','./world.diag'))
Path('diag.mjs').write_text(Path('build.mjs').read_text().replace('start.js','start.diag.js').replace('Misericordia.html','diag.html'))
subprocess.run(['node','diag.mjs'],check=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-gl=angle'])
 p=b.new_page(viewport={'width':1060,'height':680},reduced_motion='reduce')
 errors=[];p.on('console',lambda m:errors.append(m.text[:450]) if m.type=='error' else None);p.on('pageerror',lambda e: errors.append(str(e)))
 p.add_init_script("""localStorage.setItem('mm.v02.settings',JSON.stringify({q:'medium'}));addEventListener('DOMContentLoaded',()=>{window.clickid=k=>document.querySelector('[data-id="'+k+'"]').click();clickid('new');clickid('skip');document.querySelector('#play').style.display='none'})""")
 import numpy as np
 from PIL import Image
 p.set_viewport_size(dict(width=1002,height=998))
 cam=[-45.79,226.84,-.58646,.50064,62.35]
 p.goto(Path('diag.html').resolve().as_uri())
 def shot(c):
  import io
  p.evaluate('c=>fly(c)',c)
  p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))))')
  return Image.open(io.BytesIO(p.screenshot())).convert('RGB')
 initial=shot(cam)
 initial.save('Cruz-Roja-0.14.2.png')
 frames=[]
 for t in (1,2,3,2,1,0):
  frames.append(shot([cam[0]-4*t,cam[1]+24*t,cam[2]-.16*t,cam[3]+.11*t,cam[4]-9*t]))
 for a,b in [(initial,frames[-1]),(frames[0],frames[-2]),(frames[1],frames[-3])]:
  delta=np.abs(np.array(a,dtype=int)-np.array(b,dtype=int))
  print('Diferencias en el centro del tramo',np.count_nonzero(delta[455:545,460:542]))
  assert not delta[455:545,460:542].any()
 for j,img in enumerate(frames[:3]):img.thumbnail((280,280));img.save('/tmp/d3mov%d.png'%j)
 p.set_viewport_size(dict(width=1120,height=1480))
 shot([-34,240,0,1.57079,149]).save('Cenital-0.14.2.png')
 assert not errors,errors
for name in ['world.diag.js','start.diag.js','diag.mjs','diag.html']:Path(name).unlink()
