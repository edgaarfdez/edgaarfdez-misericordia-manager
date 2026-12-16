from pathlib import Path
import tempfile,subprocess,os,time,sys,json
from playwright.sync_api import sync_playwright
out=Path(sys.argv[1]).resolve()
out.mkdir(exist_ok=True,parents=True)
shots=dict(Fachada=[-3,2,24,0,5,9,57],Lateral=[34,1.8,4,25,2,-1,83],Aerea=[23,37,23,7,0,0,56],Entrada=[0,1.95,8.6,0,2.65,-7,68],Regreso=[0,2.36,-3.84,0,2.5,8,75],Retablo=[0,2.45,-4.47,0,3.15,-8.6,76],Ecce=[1,2.36,-4.55,3,2.4,-6.5,55],Izquierda=[-1,2.36,-4.55,-3,2.4,-6.5,55])
with tempfile.TemporaryDirectory(dir='.') as tmp,sync_playwright() as pw:
 d=Path(tmp).resolve()
 for i in Path('.').iterdir():
  if i.is_file() and not i.name.startswith('.'): (d/i.name).symlink_to(i.resolve())
 (d/'node_modules').symlink_to(Path('node_modules').resolve())
 os.chdir(d)
 for f in ['world.js','start.js','build.mjs','Misericordia.html']:Path(f).unlink()
 Path('start.js').write_text(Path('../start.js').read_text().replace('game = world(', 'game = window.game = world('))
 Path('build.mjs').write_text(Path('../build.mjs').read_text())
 Path('world.js').write_text(Path('../world.js').read_text().replace('renderer.render(scene,eye)','renderer.render(scene,eye);window.perf=[renderer.info.render.calls,renderer.info.render.triangles]').replace('  function frame(t) {','''  window.capture=([i,x,y,z,u,h,w,fov])=>{
 view(i);groups.ceiling.visible=i;
 const C=new T.PerspectiveCamera(fov,width/height,.04,180)
 C.position.set(x,y,z);C.lookAt(u,h,w)
 renderer.render(scene,C)
 return [canvas.toDataURL('image/jpeg',.94),renderer.info.render.calls,renderer.info.render.triangles]
 }
 function frame(t) {'''))
 subprocess.run(['node','build.mjs'],check=True)
 b=pw.chromium.launch(executable_path=os.getenv('CHROME'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-gl=angle'])
 p=b.new_page(viewport={'width':960,'height':640},reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script("localStorage.setItem('mm.v02.settings',JSON.stringify({q:'medium'}))")
 p.goto(Path('Misericordia.html').resolve().as_uri())
 print(errors,flush=True)
 p.evaluate("""()=>{for(const id of ['new','skip'])document.querySelector('[data-id="'+id+'"]').click()}""")
 p.wait_for_timeout(1300)
 import base64
 stats={}
 for n,(name,a) in enumerate(shots.items()):
  t=time.monotonic()
  url,c,k=p.evaluate('a=>capture(a)',[n>=3,*a])
  stats[name]=[c,k,round(time.monotonic()-t,3)]
  (out/(name+'.jpg')).write_bytes(base64.b64decode(url.split(',')[1]))
  print(name,stats[name],flush=True)
 if Path('../capilla.js').exists():
  for key in ['entrada','ecce','clemencia','cupula','regreso','retablo','standard']:
   p.evaluate("key=>{document.querySelector('#play').style.display='none';game.pose(key)}",key)
   p.wait_for_timeout(480)
   p.screenshot(path=out/('juego-'+key+'.jpg'))
 for w,h in [(960,640),(390,844)]:
  p.set_viewport_size(dict(width=w,height=h))
  for key in ['entrada','retablo','cupula']:
   p.evaluate('k=>game.pose(k)',key)
   p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))')
   stats[str(w)+key]=p.evaluate('window.perf')
   if w==390:p.screenshot(path=out/('movil-'+key+'.jpg'))
 assert not errors,errors
 (out/'stats.json').write_text(json.dumps(stats))
 os.chdir('..')
