"""Medición síncrona de dibujo, sin contar fotogramas ociosos como trabajo de GPU."""
import json,os,sys,statistics,time
from pathlib import Path
import vistas28 as V
from playwright.sync_api import sync_playwright
root=Path.cwd()
V.HOOK=V.HOOK.replace('window.__roofs=roofs','''window.perfil29=()=>{
 const g=renderer.getContext(),dbg=g.getExtension('WEBGL_debug_renderer_info'), times=[]
 let mat=new Set();scene.traverseVisible(o=>{if(o.isMesh)mat.add(o.material)})
 const px=new Uint8Array(4)
 for(let j=0;j<7;j++){
   const t=performance.now();renderer.render(scene,camera)
   g.readPixels(550,350,1,1,g.RGBA,g.UNSIGNED_BYTE,px)
   if(j>=2)times.push(+(performance.now()-t).toFixed(2))
 }
 const a=renderer.info
 return {ms:times,mediana:[...times].sort((a,b)=>a-b)[2],llamadas:a.render.calls,triangulos:a.render.triangles,
 materiales:mat.size,geometrias:a.memory.geometries,texturas:a.memory.textures,programas:a.programs.length,
 sombras:renderer.shadowMap.enabled,fino:[...city.active.values()].filter(o=>o.userData.fine).length,memoriaJS:performance.memory?.usedJSHeapSize,
 dispositivo:dbg?g.getParameter(dbg.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER)}
};window.senda29=()=>{let err=0,max=0,min=Infinity,fuera=0;for(let i=0;i<=5400;i++){
 const p=path.getPoint(i/5400),h=p.y-window.__suelo(p.x,p.z);max=Math.max(max,h);min=Math.min(min,h);err=Math.max(err,Math.abs(h-.93));if(!within(p.x,p.z))fuera++
}return {err,min,max,fuera}};window.__roofs=roofs''')
results={}
with sync_playwright() as pw:
 for name,base in zip(['Astra','Claude','Integrada'],[root/'bases/a',root/'bases/c',root]):
    os.chdir(base);V.build()
    b=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--use-gl=angle','--enable-precise-memory-info'])
    p=b.new_page(viewport={'width':1100,'height':700},reduced_motion='reduce')
    p.add_init_script("localStorage.setItem('mm.v02.settings',JSON.stringify({q:'medium'}))")
    t=time.monotonic();p.goto(Path('v28.html').resolve().as_uri(),timeout=120000)
    for k in ('new','skip'):p.locator('[data-id="'+k+'"]').first.click(timeout=120000)
    p.wait_for_function('()=>window.fly',timeout=120000)
    d=results[name]={'carga_s':round(time.monotonic()-t,2),'bytes':Path('v28.html').stat().st_size,'recorrido':p.evaluate('senda29()')}
    print(name,d)
    for key,v in [('capilla',[0,0,-.6,.7,70]),('puente',[-64,399,1.08,.6,110]),('casco',[-60,690,2.6,.9,300]),('general',[-52,418,1.44,1,640]),('marina',[193,506,2.4,.74,145])]:
        p.evaluate('v=>fly(v)',v);p.wait_for_timeout(2400)
        d[key]=p.evaluate('perfil29()');print(name,key,d[key])
    b.close()
    json.dump(results,open(root/'out/rendimiento.json','w'),indent=2)
