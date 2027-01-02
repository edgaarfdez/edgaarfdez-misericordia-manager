// node audit/mise41/camara.mjs [salida.json] · Cámara en tercera persona: cambio de vista sin reiniciar el mundo, giro de 360° sin atravesar muros y ajustes
import {createRequire} from 'node:module';import fs from 'node:fs'
const {chromium}=createRequire('file://'+(process.env.PLAYWRIGHT_DIR||'/opt/npm-tools')+'/')('playwright')
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width:800,height:500}});p.setDefaultTimeout(1800000);let errores=0
p.on('pageerror',e=>{errores++;console.log('ERR',e.stack.slice(0,600))})
await p.addInitScript(()=>{localStorage.setItem('mm.v02.settings',JSON.stringify({reduce:false,q:'low',trafico:true,adaptable38:0}));window.cola=[];window.requestAnimationFrame=f=>cola.push(f);window.__r=1000
 window.pintar=(n,ms)=>{for(let i=0;i<n;i++){__r+=ms;cola.splice(0).forEach(f=>f(__r))}};window.pulsar=k=>document.querySelector('[data-id="'+k+'"]').click()})
await p.goto('file://'+process.cwd()+'/Misericordia.html#captura');await p.waitForFunction("(d=>!d.mundo||d.mundo==='listo')(document.documentElement.dataset)&&document.querySelector('[data-id=new]')",null,{polling:100});await p.evaluate("pintar(1,50);pulsar('new');document.querySelector('[data-id=modo-iso]')?.click();document.querySelector('[data-id=empezar]')?.click();pulsar('skip');pintar(3,50);window.__marca={};__cap.scene.userData.marca41=__marca;pulsar('explorar41');pintar(2,50)")
for(let i=0;i<40&&!await p.evaluate('__cap.tercera.listo');i++){await p.waitForTimeout(500);await p.evaluate('pintar(1,50)')}
const r=await p.evaluate(()=>{
 const c=__cap,t=c.tercera,T=c.T,o={},est=()=>({min:__estado().ciudad.min,dia:__estado().ciudad.dia,hijos:c.scene.children.length,marca:c.scene.userData.marca41===__marca})
 const anima=n=>{let salto=0,ant=null;for(let i=0;i<n;i++){c.wake();pintar(1,33);const q=t.cam.position.clone();if(ant)salto=Math.max(salto,q.distanceTo(ant));ant=q}return +salto.toFixed(2)}
 anima(50);t.poner({x:10,z:22});const a=[t.pos.x,t.pos.z],e0=est()
 document.dispatchEvent(new Event('x'));window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyV',key:'v',bubbles:true}));anima(60);o.vuelta_iso={modo:t.modo,...est()}
 pulsar('explorar41');anima(60);o.vuelta_pie={modo:t.modo,desvio:+Math.hypot(t.pos.x-a[0],t.pos.z-a[1]).toFixed(3),...est()};o.inicio=e0
 // Giro completo pegado a fachadas, verjas y esquinas: el rayo cabeza → cámara no debe cruzar geometría
 // Contraste independiente: rayo de three.js contra la escena dibujada, no contra la malla de colisión. Un barrote o una lama (se ve alrededor) no cuenta como muro
 const FUERA=/arbol|copa|hoja|veget|agua|mar|cielo|nube|jugador|vecin|persona|peaton|coche|vehic|cable|malla|rotulo|barrera/i,obj=[];c.scene.updateMatrixWorld(true);c.scene.traverseVisible(m=>{if(m.isMesh&&!m.isSkinnedMesh&&!m.isInstancedMesh&&!FUERA.test(m.name)&&m.material.opacity!==0&&!m.material.transparent)obj.push(m)});const ray=new T.Raycaster();o.piezas_contraste=obj.length;o.contraste=[]
 const S=[['capilla',.5,8.6],['villa',-26,13],['talleres',-52,3.6],['cine',-117.8,-19],['pazo',28,1.6],['aulas',-11.6,65],['cruzroja',-19,209],['colegio',82.6,138],['pergola',104,142.6],['mercado',62.6,541.2],['praza',-31,585]];o.giros=[]
 for(const [n,x,z] of S){t.poner({x,z});let cruces=0,min=9,max=0;for(let i=0;i<24;i++){t.poner({yaw:i*Math.PI/12,pitch:.17,dist:3.6});c.wake();pintar(1,33);const h=new T.Vector3(t.pos.x,t.pos.y+1.5,t.pos.z),v=t.cam.position.clone(),d=v.distanceTo(h);min=Math.min(min,d);max=Math.max(max,d)
   const k=v.clone().sub(h).normalize(),hit=t.col.rayo(h.x,h.y,h.z,k.x,k.y,k.z,d);if(hit<d-.03)cruces++;if(i%3===0){ray.set(h,k);ray.far=d-.03;const q=ray.intersectObjects(obj,false)[0];if(q){const l=new T.Vector3(-k.z,0,k.x).normalize().multiplyScalar(.2),muro=[l,l.clone().negate(),new T.Vector3(0,.25,0)].every(w=>{ray.set(h.clone().add(w),k);return ray.intersectObjects(obj,false).length});(muro?o.contraste:(o.finos??=[])).push([n,i,q.object.name||q.object.parent?.name,+q.distance.toFixed(2),+d.toFixed(2)])}}}
  o.giros.push([n,cruces,+min.toFixed(2),+max.toFixed(2)])}
 // Ajustes
 o.limites=t.limites;const fov=t.cam.fov;t.poner({x:0,z:22,yaw:0});for(const [k,l] of Object.entries(t.limites)){const v=Array.isArray(l)?l[1]:l.max;t.ajustar(k,v)}for(let i=0;i<20;i++){c.wake();pintar(1,33)}o.fov=[+fov.toFixed(1),+t.cam.fov.toFixed(1)]
 return o})
r.errores=errores
const ok={vuelve_a_iso:r.vuelta_iso.modo==='no',sin_reinicio:r.vuelta_iso.marca&&r.vuelta_pie.marca&&r.vuelta_pie.min>=r.inicio.min&&r.vuelta_pie.min-r.inicio.min<30,conserva_posicion:r.vuelta_pie.desvio<.6,sin_atravesar:r.giros.every(g=>g[1]===0),contraste_escena:r.contraste.length===0,fov_configurable:r.fov[0]!==r.fov[1],sin_errores:!errores}
console.log(JSON.stringify({ok,...r},null,1));if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify({ok,...r}))
await b.close();process.exit(Object.values(ok).every(Boolean)?0:1)
