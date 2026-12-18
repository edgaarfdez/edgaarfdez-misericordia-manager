"""Vistas adicionales de la candidata, con el nivel superior del puente y las tres cubiertas."""
from pathlib import Path
import os,json,io,base64
import vistas28 as V
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
dest=Path('out')
V.HOOK=V.HOOK.replace('window.__roofs=roofs','''window.__recorrer=t=>{travel=performance.now();window.t_fijo=t;car.visible=trace.visible=true;wake()}
  window.__pose=()=>[car.position.x,car.position.y,car.position.z,car.visible]
  window.__roofs=roofs''')
V.build()
src=Path('world.v28.js')
s=src.read_text().replace('radius:155','radius:window.shot?.[6]<0?1300:200').replace('let f = Math.min(1, (t - travel) / 108000)','let f = window.t_fijo ?? Math.min(1, (t - travel) / 108000)')
assert 'window.t_fijo ??' in s
src.write_text(s)
import subprocess
subprocess.run(['node','v28.mjs'],check=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-gl=angle'])
 p=b.new_page(viewport={'width':1200,'height':750},reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.add_init_script("""localStorage.setItem('mm.v02.settings',JSON.stringify({q:'medium'}));addEventListener('DOMContentLoaded',()=>{const c=k=>document.querySelector('[data-id="'+k+'"]').click();c('new');c('skip');document.querySelector('#play').style.display='none'})""")
 p.goto(Path('v28.html').resolve().as_uri(),timeout=120000);p.wait_for_function('()=>window.fly',timeout=120000)
 views={'Lourdes':[-126,729.6,2.5,.6,32,[-125.4,4.2,722.5,-126.15,3.3,729.6,69]],
 'Noriega':[-154,495,2.1,.55,36,[-166,4.8,506,-153.83,4.5,495.04,48]],
 'Paso':[-69,488,2.4,.53,30,[-73.2,-.54,488.45,-58,-.52,488.5,65]],
 'Puente':[-64,400,1.08,.6,90,[-156,.5,400,-64,0,400,1050]],
 'Capilla':[0,0,-.6,.93,34],'SantaMaria':[-88,694,2.7,.91,65],'Claustros':[104,632,2,1.12,66],
 'Aerea':[-40,400,1.3,1,640,[-40,0,400,0,0,0,-462]]}
 for n,q in views.items():
    if n=='Aerea':p.set_viewport_size({'width':2400,'height':2160})
    p.evaluate('r=>window.shotRel=r',n in ('Lourdes','Noriega'))
    p.evaluate('v=>fly(v)',q)
    roof={'Capilla':'capilla','SantaMaria':'santa-maria','Claustros':'claustros-sf'}.get(n)
    if roof:
        p.evaluate('([r,q])=>{__roofs.toggle(r,true);fly(q)}',[roof,q])
        p.wait_for_function('r=>__roofs.progreso(r)===1',arg=roof,timeout=50000)
    p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(r))))')
    p.wait_for_timeout(1700)
    p.screenshot(path=str(dest/(n+'.png')),timeout=90000)
    print(n,p.evaluate('window.measure'))
    if roof:
        p.evaluate('([r,q])=>{__roofs.toggle(r,false);fly(q)}',[roof,q])
        p.wait_for_function('r=>__roofs.progreso(r)===0',arg=roof,timeout=90000)
 p.set_viewport_size({'width':900,'height':600});p.evaluate('fly([-64,400,1.08,.6,90])')
 for f in [0,.15,.3,.5,.75,.9,1]:
    p.evaluate('t=>__recorrer(t)',f)
    p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
    x,y,z,vis=p.evaluate('__pose()')
    h=p.evaluate('([x,z])=>__suelo(x,z)',[x,z])
    print('Recorrido',f,x,y,z,vis,y-h)
    assert vis and abs(y-h-.93)<1e-5
 assert not errors,errors
 b.close()
