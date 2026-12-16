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
 ('General',-62,392,1.39,1.06,161),
 ('Oeste',-60,333,0,.7,56,[-57,2.1,302,-65,1,396,54]),
 ('Este',-66,473,0,.7,56,[-67,2.1,493,-63,1,395,57]),
 ('Lateral',-64,427,0,.7,100,[-139,1,468,-64,-1.7,422,51]),
 ('Reverso',-64,420,0,.7,100,[-7,.7,375,-64,-1.55,430,53]),
 ('Calzada',-64,421,0,.7,50,[-66.7,1.7,423,-69,2.8,519,53]),
 ('Bovedas',-64,445,0,.7,40,[-82,-3.48,458,-64,-2.36,445,60]),
 ('Ria',-34,351,2.02,.86,250),
 ('Noche',-64,435,0,.7,62,[-34,-1,475,-65,.3,436,53],True),
 ('Cortejo',-64.1,418,2.55,.85,42,'ruta'),
 ('Porta',-70,516,0,.7,41,[-66,1.69,493,-77,5.75,520,48]),
 ('D3',-36,224,.8,.91,72),('D5',11,470,3,.99,77),('E5',-74,511,3.2,.86,59),
 ('C4',80,289,.5,1.16,108),('C5',120,390,1.9,1,107),('E3',-149,255,1.36,.95,112),
 ('D4',-37,326,1.42,.97,96),('E4',-80,382,1.58,.74,89),
 ('movilPonte',-64,414,1.47,.53,57),('movilPorta',-72,516,3.19,.47,33)]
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
