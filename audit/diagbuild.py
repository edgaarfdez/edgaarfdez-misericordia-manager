"""Compila diag.html: el juego con ganchos de auditoría (cámara fija, captura y acceso a la API).
No modifica los fuentes: escribe world.diag.js, start.diag.js y diag.mjs y los compila."""
from pathlib import Path
import subprocess

HOOKS = '''  window.fly=([x,z,a,elev,v,y])=>{if(smWalk)exitSM();if(inside)view(false);illuminate(false);travel=null;car.visible=trace.visible=false;Object.assign(goal,{x,z,a,elev,v,y:y??H(z)+3});wake()}
  window.__roofs=roofs;window.__groups=groups;window.__smInterior=()=>smGroup
  window.perf=n=>new Promise(r=>{let i=0,t=[];const s=()=>{const a=performance.now();renderer.render(scene,camera);renderer.getContext().finish();t.push(performance.now()-a);if(++i<n)requestAnimationFrame(s);else r({mediana:t.sort((a,b)=>a-b)[n>>1],p90:t[Math.floor(n*.9)],llamadas:renderer.info.render.calls,triangulos:renderer.info.render.triangles,geometrias:renderer.info.memory.geometries})};requestAnimationFrame(s)})
  function frame(t) {'''


def build():
    src = Path('world.js').read_text()
    assert '  function frame(t) {' in src
    Path('world.diag.js').write_text(src.replace('  function frame(t) {', HOOKS, 1))
    st = Path('start.js').read_text().replace('./world', './world.diag')
    st = st.replace('  game.quality(prefs.q);', '  window.__game=game;\n  game.quality(prefs.q);', 1)
    Path('start.diag.js').write_text(st)
    Path('diag.mjs').write_text(Path('build.mjs').read_text().replace('start.js', 'start.diag.js').replace('Misericordia.html', 'diag.html'))
    subprocess.run(['node', 'diag.mjs'], check=True)


if __name__ == '__main__':
    build()
