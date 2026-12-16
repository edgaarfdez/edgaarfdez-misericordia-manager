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
 ('Acceso',-58.37,302.62,0,.7,36,[-57.3,1.8,289,-59,1.4,312,51]),
 ('Cruce',-58.37,302.62,1.35,1.03,20),
 ('Vuelta',-58.37,302.62,0,.7,36,[-59.74,1.7,317,-57,1.4,290,50]),
 ('movil',-58.37,302.62,1.35,1.03,15)]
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
 assert not errors
for file in ['diag.html','world.diag.js','start.diag.js','diag.mjs']:Path(file).unlink()
