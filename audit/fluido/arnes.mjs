// Abre el juego en Chrome con el reloj de fotogramas en nuestras manos.
//  dibujo:false → las órdenes de dibujo de WebGL se anulan: lo que queda es el coste de CPU del hilo principal,
//                 repetible y sin la distorsión del renderizado por software.
//  dibujo:true  → SwiftShader (software) o GPU=1 (gráfica real). Sirve para capturas; con SwiftShader NO mide FPS.
import {createRequire} from 'node:module'
import {execSync} from 'node:child_process'
import {existsSync} from 'node:fs'
import path from 'node:path'
let chromium
for(const base of [import.meta.url,'file://'+(process.env.PLAYWRIGHT_DIR??execSync('npm root -g').toString().trim())+'/'])try{({chromium}=createRequire(base)('playwright'));break}catch{}
if(!chromium)throw Error('Falta Playwright: npm i -g playwright')
const CHROME=process.env.CHROME??['/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync)
export async function abrir(html,{q='high',dibujo=false,ancho=1600,alto=900,hash='medir',prefs={},errores=[]}={}){
 const b=await chromium.launch({executablePath:CHROME,args:[...(process.env.MM_SHELL==='1'?['--single-process','--in-process-gpu']:[]),'--no-sandbox','--use-gl=angle','--enable-precise-memory-info','--js-flags=--expose-gc',...(process.env.GPU?[]:[process.env.MM_SHELL==='1'?'--use-angle=swiftshader-webgl':'--use-angle=swiftshader','--enable-unsafe-swiftshader']),'--ignore-gpu-blocklist','--disable-dev-shm-usage']})
 const p=await b.newPage({viewport:{width:ancho,height:alto}});p.setDefaultTimeout(1800000)
 p.on('pageerror',e=>errores.push('página: '+String(e.stack).slice(0,500)))
 p.on('console',m=>{const t=m.text();if((m.type()==='error'||/THREE\.|GLSL/i.test(t))&&!/GPU stall|software WebGL|swiftshader|ERR_|parallel_shader/i.test(t))errores.push('consola: '+t.slice(0,400))})
 await p.addInitScript(({q,dibujo,prefs})=>{
  localStorage.setItem('mm.v02.settings',JSON.stringify({reduce:false,q,trafico:true,adaptable38:0,...prefs}))
  let s=351993;Math.random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)   // misma ciudad en cada ejecución
  window.cola=[];window.requestAnimationFrame=f=>cola.push(f);window.__r=1000
  window.pintar=(n,ms=16.667)=>{for(let i=0;i<n;i++){__r+=ms;cola.splice(0).forEach(f=>f(__r))}}
  window.pulsar=k=>{   // 0.50: los asuntos de la Cofradía están dentro del despacho
   const d=q=>document.querySelector('[data-id="'+q+'"]')
   if(!d(k)&&d('centro')){if(document.querySelector('#despacho50')?.hidden)d('centro').click();if(d('desp-'+k))return d('desp-'+k).click()}
   d(k).click()
  }
  const G=WebGL2RenderingContext.prototype,C=window.__gl={llamadas:0,tri:0,programas:0,subidas:0,bytes:0,pases:0,porPase:new Map(),pase:'-',estados:0,mudo:!dibujo}   // mudo se puede cambiar en marcha: carga y espera sin dibujar
  const cuenta=(modo,n,i=1)=>{C.llamadas++;const t=(modo===4?n/3:modo===5||modo===6?n-2:0)*i;C.tri+=t;const v=C.porPase.get(C.pase)??[0,0];v[0]++;v[1]+=t;C.porPase.set(C.pase,v)}
  const envuelve=(k,f,ejecuta=true)=>{const o=G[k];G[k]=function(...a){f(...a);if(ejecuta||!C.mudo)return o.apply(this,a)}}
  envuelve('drawArrays',(m,o,n)=>cuenta(m,n),false);envuelve('drawElements',(m,n)=>cuenta(m,n),false)
  envuelve('drawArraysInstanced',(m,o,n,i)=>cuenta(m,n,i),false);envuelve('drawElementsInstanced',(m,n,t,o,i)=>cuenta(m,n,i),false)
  const ge=G.getExtension;G.getExtension=function(n){const e=ge.call(this,n);if(n==='WEBGL_multi_draw'&&e&&!e.__m){e.__m=true;const o=e.multiDrawElementsWEBGL.bind(e);e.multiDrawElementsWEBGL=(m,c,a,t,s,b,k)=>{let n=0;for(let i=0;i<k;i++)n+=c[i];cuenta(m,n);if(!C.mudo)o(m,c,a,t,s,b,k)}}return e}
  for(const k of ['blitFramebuffer','clear','generateMipmap']){const o=G[k];G[k]=function(...a){if(!C.mudo||k==='generateMipmap'&&C.mip)return o.apply(this,a)}}
  envuelve('useProgram',()=>C.programas++);envuelve('bindVertexArray',()=>C.estados++)
  for(const k of ['bufferData','bufferSubData'])envuelve(k,(t,a,b,offset,len)=>{C.subidas++;const d=k==='bufferData'?a:b;C.bytes+=typeof d==='number'?0:len>0?len*d.BYTES_PER_ELEMENT:d?.byteLength??0})
  window.__cero=()=>{C.llamadas=C.tri=C.programas=C.subidas=C.bytes=C.pases=C.estados=0;C.porPase.clear()}
 },{q,dibujo,prefs})
 const t0=Date.now();await p.goto('file://'+path.resolve(html)+'#'+hash)
 // Desde la 0.39 el mundo se levanta por pasos detrás del menú: se espera a que esté listo antes de entrar
 await p.waitForFunction("(d=>!d.mundo||d.mundo==='error'||d.mundo==='listo')(document.documentElement.dataset)&&document.querySelector('[data-id=new]')",null,{polling:100})
 if(await p.evaluate(()=>document.documentElement.dataset.mundo==='error')){
  await b.close();throw Error('Falló la carga de Viveiro: '+errores.join(' | '))
 }
 // Desde la 0.50 «Nueva partida» pregunta nombre y vista: se empieza desde la de gestión, como antes
 await p.evaluate("pintar(1,50);pulsar('new');document.querySelector('[data-id=modo-iso]')?.click();document.querySelector('[data-id=empezar]')?.click();pulsar('skip')")
 // Nombra cada pasada según el destino para saber de dónde salen las llamadas
 await p.evaluate(()=>{const r=__cap.renderer,o=r.render.bind(r),sh=r.shadowMap.render
  let n=0;r.render=(s,c)=>{const d=r.getRenderTarget(),antes=__gl.pase;__gl.pases++
   __gl.pase=s!==__cap.scene?'post':s.overrideMaterial?'sombra móvil':d?.width===d?.height&&!d?.depthTexture?'reflejo':d?.depthTexture?'escena':'reflejo';o(s,c);__gl.pase=antes}
  r.shadowMap.render=function(...a){const v=__gl.pase;__gl.pase='sombra';sh.apply(this,a);__gl.pase=v}})
 const arranque=Date.now()-t0
 p.pose=(l,{min=960,clima=0,vel=1,modo='iso'}={})=>p.evaluate(({l,min,clima,vel,modo})=>{const s=__estado(),c=__cap;s.ciudad.vel=vel;s.week=13;s.ciudad.min=min;s.ciudad.clima=clima;c.grafico.estado.min=null
   if(modo==='iso'||modo==='persp'){c.modo(modo);c.pose({x:l.x,z:l.z,a:l.a,elev:l.elev,v:l.v,y:c.suelo(l.x,l.z)+1.5})}
   else{const [x,z,yaw]=l.pie;c.tercera.poner({x,z,yaw,pitch:.16,giro:yaw+Math.PI,dist:3.6})}},{l,min,clima,vel,modo})
 p.aPie=async()=>{await p.evaluate("pintar(3,50);pulsar('explorar41');pintar(100,33)");for(let i=0;i<60&&!await p.evaluate('__cap.tercera?.listo');i++){await p.waitForTimeout(300);await p.evaluate('pintar(1,33)')}}
 // Deja asentarse la carga progresiva
 p.asentar=()=>p.evaluate(()=>{let n=0;do{__cap.wake();pintar(1);n++}while((__cap.city.pendiente||n<20)&&n<1500);return n})
 return {b,p,arranque,errores}
}
// Mide n fotogramas y devuelve distribución de CPU y contadores por fotograma
export const medir=(p,n=240,cada='')=>p.evaluate(({n,cada})=>{
 const paso=cada?new Function('i','c',cada):null,t=[];globalThis.gc?.();const m0=performance.memory.usedJSHeapSize;__cero()
 for(let i=0;i<n;i++){paso?.(i,__cap);__cap.wake();const a=performance.now();pintar(1);t.push(performance.now()-a)}
 const m1=performance.memory.usedJSHeapSize,o=[...t].sort((a,b)=>a-b),q=f=>+o[Math.min(n-1,Math.floor(f*n))].toFixed(2),g=__gl
 return {media:+(t.reduce((a,b)=>a+b,0)/n).toFixed(2),p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),largos:t.filter(v=>v>16.7).length,llamadas:Math.round(g.llamadas/n),triMil:Math.round(g.tri/n/1000),
  programas:Math.round(g.programas/n),vaos:Math.round(g.estados/n),KBsubidos:Math.round(g.bytes/n/1024),basuraKB:Math.max(0,Math.round((m1-m0)/n/1024)),
  pases:Object.fromEntries([...g.porPase].map(([k,[a,b]])=>[k,[Math.round(a/n),Math.round(b/n/1000)]])),geo:__cap.renderer.info.memory.geometries,tex:__cap.renderer.info.memory.textures}},{n,cada})
