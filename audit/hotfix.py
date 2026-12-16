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
 p.goto(Path('diag.html').resolve().as_uri())
 shots=[
 ('capilla',-10,32,.4,.79,77),('cenital',-10,32,0,1.569,98),('nudo',-10,36,2.4,.74,43),
 ('ramal',-11,64,-.7,.91,52),('tramo',-32,148,1.24,1,100),('colegio',-36,224,.8,.91,72),
 ('oeste',-58,299,1.35,1.14,45),('desdePuente',-60,302,0,.7,50,[-59.74,1.7,317,-57,1.4,290,50]),
 ('este',-62,501,3.2,1.1,56),('puerta',-64,507,2.3,.77,37),('muelle',13,470,3,.99,72),
 ('calle',-10,55,0,.7,48,[-14,1.7,75,-10,1.1,25,64]),('retorno',-66,493,0,.7,48,[-65,1.8,481,-68,2,514,65]),
 ('B1',51,-38,.4,1.16,84),('A3',208,83,.38,1.16,81),('D7',64,615,.46,1.24,64),
 ('zoom',-10,35,.58,.89,22),('zoom2',-10,35,.58,.89,130),
 ('movilCapilla',-9,38,.44,1,35),('movilPuente',-59,302,.26,1,32),('movilEste',-66,505,.5,1.12,35)]
 for row in shots:
  name,*args=row
  if name.startswith("movil"):p.set_viewport_size(dict(width=390,height=844))
  start=time.monotonic()
  p.evaluate('args=>window.fly(args)',args)
  if name=='Cortejo':
   p.evaluate('()=>{station=stationOf(307);clickid("layers");clickid("drive")}')
   for z in [307,312,326,351,377,401,433,460,482,490,494,418]:
    p.evaluate('z=>window.station=stationOf(z)',z)
    p.wait_for_function('z=>window.pose&&Math.abs(pose[2]-z)<.01',arg=z,timeout=20000)
    print('paso',p.evaluate('pose'),flush=True)
  p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))')
  p.wait_for_timeout(350)
  p.screenshot(path=os.getenv('DEST','../after/')+name+'.png')
  print(name,p.evaluate('measure'),round(time.monotonic()-start,2),errors,flush=True)
 if os.getenv("MOV"):
  p.set_viewport_size(dict(width=820,height=540))
  for i,t in enumerate([0,1,2,3,4,5,6,7,8,7,6,5,4,3,2,1,0]):
   p.evaluate("args=>window.fly(args)",[-57+t*.23,302-t*.73,.45+.074*t,.92,32+t*.9])
   p.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))")
   p.screenshot(path="audit/movP0/f%02d.png"%i)
  assert not errors
 assert not errors
for file in ['diag.html','world.diag.js','start.diag.js','diag.mjs']:Path(file).unlink()
