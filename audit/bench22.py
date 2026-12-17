from pathlib import Path
src=Path('audit/sector22.py').read_text().replace(' window.measure=',""" window.bench=()=>{let a=[];for(let j=0;j<14;j++){
 const gl=renderer.getContext(),t=performance.now()
 renderer.render(scene,Array.isArray(window.shot)?window.review:camera)
 gl.readPixels(530,340,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))
 if(j>2)a.push(performance.now()-t)
 }return a.sort((a,b)=>a-b)[5]}
 window.measure=""").replace('renderer.render(scene,C)','window.review=C;renderer.render(scene,C)').replace("  p.screenshot(path=str(dest/(name+'.png')))","  print(name,p.evaluate('bench()'),'ms',flush=True)")
exec(src.replace('for row in views:',"for row in [v for v in views if v[0] in ('B7','B8','C8','Juego','Rego')]+[('H8',-221,889,.4,1.1,136)]:"))
