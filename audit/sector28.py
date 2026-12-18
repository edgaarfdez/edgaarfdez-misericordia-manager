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
  function frame(t) {''').replace('const v=f.v,target=', 'if(window.topView)Object.assign(f,{x:now.x,z:now.z,v:requested,radius:requested>500?1200:155});const v=f.v,target=').replace('renderer.render(scene, camera);','''if(Array.isArray(window.shot)){
const [X,Y,Z,U,V,W,F]=window.shot,C=new T.PerspectiveCamera(F,innerWidth/innerHeight,Y>400?250:.08,2500)
C.position.set(X,Y,Z);C.lookAt(U,V,W);window.cc=C;renderer.render(scene,C)
}else renderer.render(scene, camera);
 window.measure27=()=>{renderer.render(scene,camera);const gl=renderer.getContext();gl.readPixels(530,340,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))};window.measure=[renderer.info.render.calls,renderer.info.render.triangles,renderer.info.memory.geometries,renderer.info.memory.textures]'''))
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
 dest=Path(os.environ.get('DEST','audit/post28'));dest.mkdir(exist_ok=True,parents=True)
 p.goto(Path('diag.html').resolve().as_uri())
 from views28 import views
 for row in views:
  name,*args=row
  if name=='General':p.set_viewport_size(dict(width=1900,height=1500))
  p.wait_for_function('()=>!!window.fly',timeout=120000);p.evaluate('args=>fly(args)',args)
  p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))))')
  if name.endswith('iso'):print('ms',name,p.evaluate('''()=>{let a=[],gl=1;for(let i=0;i<5;i++){let t=performance.now();window.measure27();a.push(performance.now()-t)}return a.slice(1).sort((a,b)=>a-b)}'''),flush=True)
  p.screenshot(path=str(dest/(name+'.png')))
  print(name,p.evaluate('measure'),errors,flush=True)
 assert not errors,errors
for f in ['diag.html','world.diag.js','start.diag.js','diag.mjs']:Path(f).unlink()
