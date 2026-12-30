# python audit/recorridoAstra2.py Viveiro-Jugable-Astra2.html [carpeta] · requiere playwright y Chromium
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,time,json,os
out=Path(sys.argv[2] if len(sys.argv)>2 else 'capturas-astra2')
out.mkdir(exist_ok=True,parents=True)
start=time.time()
def log(*a):print(round(time.time()-start,1),*a,flush=True)
pw=sync_playwright().start()
b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage'])
p=b.new_page(viewport={'width':800,'height':600},reduced_motion='reduce')
p.on('pageerror',lambda e: log('ERROR',str(e)[:250]))
p.on('console',lambda m:log(m.type,m.text[:230]) if m.type in ('error',) and 'stall' not in m.text else None)
p.on('requestfailed',lambda r:log('fail',r.url[:110]))
p.set_default_timeout(850000)
p.add_init_script('''localStorage.setItem('mm.v02.settings',JSON.stringify({reduce:true,q:"minimal",trafico:true,densidad:150}));''')
ev=p.evaluate
def shot(n):
 p.screenshot(path=str(out/n)+'.jpg',quality=90,timeout=150000)
def info():
 log(ev('''()=>{let t=window.__juego?.tercera,v=window.__juego?.vida,u=v?.personal?.u;return [document.body.innerText.slice(-400),t?.pos,t?.cuerpo,u?.mundo?.interior,u?.mundo?.pos,window.__estado()?.ciudad?.min]}'''))
def key(s):p.keyboard.press(s)
def wait(s):p.wait_for_function(s,polling=200)
def frames(n):
 return ev('''n=>{let t=__juego.tercera;for(let i=0;i<n;i++)t.fotograma(.05,1.6);return [t.pos,t.cuerpo]}''',n)

p.add_init_script('''window.queue=[];window.requestAnimationFrame=f=>queue.push(f);
window.draw=(n=1)=>{for(let i=0;i<n;i++)queue.splice(0).forEach(f=>f(performance.now()+i*80))}''')
p.goto(Path(sys.argv[1]).resolve().as_uri()+'#captura',wait_until='domcontentloaded')
def press(txt):
 ev('''txt=>{const b=[...document.querySelectorAll('.ficha393 button')].find(x=>x.textContent.startsWith(txt));if(!b)throw Error('Falta '+txt);b.click()}''',txt)
def abrir():
 wait('!!document.querySelector("[data-id=libre]")')
 ev('document.querySelector("[data-id=libre]").click()')
 log('arranque')
 for i in range(220):
  st=ev('''()=>[document.documentElement.dataset.mundo,document.body.innerText.slice(-80),!!window.__juego?.tercera?.listo,queue.length]''')
  if i%10==0:log('cargando',st)
  if st[2]:break
  if st[3] and i%10==0 and not ev('!!window.__juego?.tercera'):ev('draw()')
  p.wait_for_timeout(2000)
 wait('window.__juego?.tercera?.listo')
 ev('''()=>{window.T=__juego.tercera;window.V=__juego.vida;window.U=V.personal.u;window.S=__estado();S.ciudad.vel=0}''')
 frames(25)
 log('listo')
def foto(n):
 ev('draw()')
 p.wait_for_timeout(200)
 try:shot(n)
 except Exception as e:log('captura',e)
def hold(k,n):
 p.keyboard.down(k);v=frames(n);p.keyboard.up(k);frames(7);return v
def act():
 key('e');frames(25);info()
def dest(txt):
 key('m');press(txt)
abrir()
log('clips',ev("['entrar_coche','salir_coche','elegir_producto','tirar_papelera','llamar_puerta'].map(c=>T.jugador.tiene(c))"))
info()
foto('inicio')
log('origen',ev('[T.pos,T.coche.estado,U.hogar,V.contexto.gente.viviendas.find(q=>q.id===U.hogar)?.q?.id,document.querySelector(".accion41").innerText]'))
log('marcha',hold('s',48))
dest('Ir andando · Capilla')
log('ruta',ev('T.destino'));frames(200);info()
assert 'Capilla' in ev('document.querySelector(".accion41").innerText')
ev('S.ciudad.min=120');frames(4)
log('madrugada',ev('document.querySelector(".accion41").innerText'))
key('e')
for i in range(540):
 frames(24)
 if ev('!!U.mundo.interior'):break
 p.wait_for_timeout(250)
info()
if ev('!!U.mundo.interior'):
 foto('capilla')
 log('andar templo',hold('w',65));info();act()
 key('e');frames(25);key('q');frames(26);info()
else:raise AssertionError('No entró en la capilla')
if ev('!!U.mundo.actividad'):key('e');frames(25)
if ev('!!U.mundo.interior'):key('q');frames(26)
ev('S.ciudad.min=800')
key('b');press('Vecinos cercanos');info();key('Escape')
key('m');foto('destinos');key('Escape')
def salto(txt):
 dest(txt)
 log('viaje',ev('U.mundo.actividad'))
 ev('''()=>{S.ciudad.vel=12;let a=performance.now()+5000;S.ciudad.vel=0;V.actualizar(a,__cap.now,false,0,T.cam);S.ciudad.vel=12;for(let i=0;i<5&&U.mundo.actividad;i++)V.actualizar(a+i*500,__cap.now,false,0,T.cam);S.ciudad.vel=0}''')
 frames(8);info()
salto('Mi vivienda')
act()
assert ev('U.mundo.interior==="c"+U.hogar')
if ev('!!U.mundo.interior'):
 foto('vivienda')
 key('i');press('Usar Agua') if ev('document.body.innerText.includes("Usar Agua")') else key('Escape');frames(4);info()
 key('q');frames(26);info()
salto('Estación de autobuses')
act()
assert ev('U.mundo.interior==="estacion-acceso"')
if ev('!!U.mundo.interior'):
 foto('estacion')
 key('q');frames(26)
log('coche',ev('T.coche.estado'))
key('t');frames(4)
log('traer',ev('T.coche.estado'))
if ev('!!T.coche.estado'):
 ev('''()=>{const q=T.coche.punto(-1.5,.25);T.poner({...q,y:T.coche.estado.y,yaw:T.coche.estado.rumbo+Math.PI})}''')
 frames(3);info();key('e');log('subida',frames(12));frames(36)
 log('conduciendo',ev('T.conduce'))
 assert ev('T.conduce')
 log('avance',hold('w',30));p.keyboard.down('Space');frames(45);p.keyboard.up('Space');foto('conduccion')
 key('e');log('bajada',frames(10));frames(35);info()
key('v');log('gestion',ev('__juego.camara()'));key('v');frames(25);info()
key('b');press('Guardar partida');log('guardada',ev('Object.keys(localStorage)'))
log('celdas',ev('''()=>{let r=V.contexto.red;let a=[...r.nodos.values()].find(a=>a.z>320&&a.z<475&&Math.abs(a.x+67)<16&&a.salidas.some(([id])=>r.nodos.get(id).celda!==a.celda));if(!a)return null
let b=a.salidas.map(([id])=>r.nodos.get(id)).find(b=>b.celda!==a.celda)
let giro=Math.atan2(b.x-a.x,b.z-a.z);T.poner({x:a.x,y:a.y,z:a.z,giro,yaw:giro+Math.PI});return [a,b].map(n=>[n.id,n.x,n.y,n.z,n.celda])}'''))
log('puente',hold('w',100))
assert ev('T.pos.z>336')
log('fin del puente')
ev("T.poner({x:255.41,z:82.48,yaw:0})")
frames(12);log('banco',ev('document.querySelector(".accion41").innerText'))
if 'Sentar' in ev('document.querySelector(".accion41").innerText') or 'banco' in ev('document.querySelector(".accion41").innerText'):
 key('e');log('sentarse',frames(19));log('sentado',frames(80))
 foto('banco')
 p.keyboard.down('w');log('levantar',frames(7));log('reanudar',frames(57));p.keyboard.up('w')
log('inicio social',ev('''()=>{let n=V.cercanos({x:-3.15,z:14.58,y:-1.16},75).map(([n])=>n).find(n=>!n.dentro&&!n.conductor&&n.puerta==null&&!n.interlocutor&&!n.a.cruce);if(!n)return;let p=n.a.punto;T.poner({x:p.x,z:p.z+1,y:p.y,yaw:0});return [n.nombre,n.estado]}'''))
frames(8);key('b');press('Vecinos cercanos')
log('vecinos',ev('document.querySelector(".ficha393").innerText.slice(0,480)'))
if ev('document.querySelector(".ficha393").innerText.includes("Hablar con ")'):
 press('Hablar con ');press('Presentarme')
 log('respuesta',ev('document.querySelector(".ficha393").innerText.slice(0,320)'))
 foto('dialogo');press('Despedirme')
else:key('Escape')
log('fin de sesión',ev('Object.keys(U.mundo.contactos)'))

b.close();pw.stop()
