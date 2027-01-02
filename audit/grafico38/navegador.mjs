// Regresión gráfica en navegador: node audit/grafico38/navegador.mjs [Misericordia.html] [--guardar]
// Abre el juego compilado en Chrome, visita los doce lugares de la validación con la cámara fijada y comprueba:
//   · que no hay errores de página, de consola ni de sombreado   · que ninguna imagen es negra, plana o quemada
//   · que cada momento del día se distingue de los demás        · que la imagen no cambia respecto a las miniaturas de referencia
//   · que las tres cámaras y los cuatro perfiles dibujan         · que nada desaparece ni parpadea entre dos fotogramas quietos
// Requiere Playwright (global o local) y Chrome; sin GPU funciona con SwiftShader. CHROME=ruta para indicar otro ejecutable.
import {createRequire} from 'node:module'
import {execSync} from 'node:child_process'
import {existsSync,readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
const aqui=path.dirname(fileURLToPath(import.meta.url)),args=process.argv.slice(2),guardar=args.includes('--guardar')
const html=path.resolve(args.find(a=>!a.startsWith('--'))??path.join(aqui,'../../Misericordia.html')),REF=path.join(aqui,'referencia.json')
let chromium
for(const base of [import.meta.url,(()=>{try{return 'file://'+execSync('npm root -g').toString().trim()+'/'}catch{return import.meta.url}})()]){try{({chromium}=createRequire(base)('playwright'));break}catch{}}
if(!chromium){console.error('Falta Playwright: npm i -g playwright');process.exit(2)}
const LUGARES={capilla:{x:0,z:0,a:-.6,elev:.56,v:26},puente:{x:-64,z:399,a:1.08,elev:.44,v:86},carlos:{x:-70.76,z:519.36,a:3.38,elev:.35,v:23},plaza:{x:-51,z:575,a:2.88,elev:.8,v:76},
 francisco:{x:79,z:645,a:2.3,elev:.77,v:86},maria:{x:-88,z:694,a:2.7,elev:.79,v:64},concepcion:{x:-96.3,z:740,a:2.9,elev:.86,v:78},noriega:{x:-179,z:499,a:2.69,elev:.75,v:100},estacion:{x:44,z:475,a:1.3,elev:.96,v:62},
 paseo:{x:-215,z:492,a:-.35,elev:.5,v:80},calle:{x:-31,z:612,a:2.6,elev:.62,v:34},panoramica:{x:-52,z:418,a:1.44,elev:1.16,v:660}}
const solo=args.find(a=>a.startsWith('--solo='))?.slice(7).split(',');if(solo)for(const k in LUGARES)if(!solo.includes(k)&&k!=='plaza'&&k!=='capilla')delete LUGARES[k]   // --solo=capilla: repasa o renueva unos pocos lugares
const MOMENTOS={dia:[960,0],noche:[1290,0],lluvia:[750,5]}
const CHROME=process.env.CHROME??['/usr/bin/google-chrome','/usr/bin/chromium','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync)
const fallos=[],mal=(t)=>{fallos.push(t);console.log('  ✗ '+t)}
const b=await chromium.launch({executablePath:CHROME,args:['--no-sandbox','--use-gl=angle',...(process.env.GPU?[]:['--use-angle=swiftshader','--enable-unsafe-swiftshader']),'--ignore-gpu-blocklist','--disable-dev-shm-usage']})
async function abrir(q){
 const p=await b.newPage({viewport:{width:640,height:360},reducedMotion:'reduce'});p.setDefaultTimeout(600000)
 p.on('pageerror',e=>mal('error de página: '+String(e.message).slice(0,300)))
 p.on('console',m=>{const t=m.text();if((m.type()==='error'||/THREE\.|shader|GLSL/i.test(t))&&!/GPU stall|software WebGL|swiftshader|ERR_(CONNECTION|TUNNEL|NAME|INTERNET)|KHR_parallel_shader/i.test(t))mal('consola: '+t.slice(0,400))})
 await p.addInitScript(q=>{localStorage.setItem('mm.v02.settings',JSON.stringify({reduce:true,q,trafico:true}));window.cola=[];window.requestAnimationFrame=f=>cola.push(f);window.__r=1000
  window.pintar=(n,ms)=>{for(let i=0;i<n;i++){__r+=ms;cola.splice(0).forEach(f=>f(__r))}};window.pulsar=k=>document.querySelector('[data-id="'+k+'"]').click()},q)
 await p.goto('file://'+html+'#captura');await p.waitForFunction("(d=>!d.mundo||d.mundo==='listo')(document.documentElement.dataset)&&document.querySelector('[data-id=new]')",null,{polling:100});await p.evaluate("pintar(1,50);pulsar('new');document.querySelector('[data-id=modo-iso]')?.click();document.querySelector('[data-id=empezar]')?.click();pulsar('skip')")
 // Miniatura 32×18 de la escena, sin interfaz, leída en el mismo fotograma en que se dibuja
 p.escena=(pose,min,clima,n=3,modo='iso')=>p.evaluate(({pose,min,clima,n,modo})=>{
  const s=__estado(),c=__cap;s.ciudad.vel=0;s.week=13;s.ciudad.min=min;s.ciudad.clima=clima;c.grafico.estado.min=null
  c.modo(modo);c.pose({...pose,y:c.suelo(pose.x,pose.z)+1.5});for(let i=0;i<n;i++){c.wake();pintar(1,1500)}
  const mini=()=>{c.wake();pintar(1,16);const g=c.renderer.getContext(),W=g.drawingBufferWidth,H=g.drawingBufferHeight,px=new Uint8Array(W*H*4);g.bindFramebuffer(g.FRAMEBUFFER,null);g.readPixels(0,0,W,H,g.RGBA,g.UNSIGNED_BYTE,px)
   const m=new Float64Array(32*18*3),k=new Float64Array(32*18);for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const j=Math.min(17,Math.floor((H-1-y)*18/H))*32+Math.min(31,Math.floor(x*32/W)),i=(y*W+x)*4;k[j]++;for(let q=0;q<3;q++)m[j*3+q]+=px[i+q]}
   return Array.from(m,(v,i)=>Math.round(v/k[i/3|0]))}
  const a=mini(),b2=mini();return {a,b:b2,calls:c.renderer.info.render.calls,tri:c.renderer.info.render.triangles}},{pose,min,clima,n,modo})
 return p}
const media=a=>a.reduce((s,v)=>s+v,0)/a.length,dif=(a,b)=>a.reduce((s,v,i)=>s+Math.abs(v-b[i]),0)/a.length,desv=a=>{const m=media(a);return Math.sqrt(a.reduce((s,v)=>s+(v-m)**2,0)/a.length)}
const ref=!guardar&&existsSync(REF)?JSON.parse(readFileSync(REF)):null,nuevo={}
let p=await abrir('high')
for(const [m,[min,clima]] of Object.entries(MOMENTOS)){
 await p.escena(LUGARES.capilla,min,clima,4)
 for(const [l,pose] of Object.entries(LUGARES)){
  const r=await p.escena(pose,min,clima),k=l+'-'+m,lum=media(r.a),s=desv(r.a);nuevo[k]=r.a
  if(lum<(m==='noche'?2:28)||lum>205)mal(`${k}: luminancia media ${lum.toFixed(1)}`)
  if(s<4)mal(`${k}: imagen plana (desviación ${s.toFixed(1)})`)
  if(dif(r.a,r.b)>1.2)mal(`${k}: parpadeo entre fotogramas quietos (${dif(r.a,r.b).toFixed(2)})`)
  if(ref?.[k]&&dif(ref[k],r.a)>7)mal(`${k}: se aparta de la referencia (${dif(ref[k],r.a).toFixed(1)} niveles)`)
  console.log(k.padEnd(20),'lum',lum.toFixed(0).padStart(4),'contraste',s.toFixed(0).padStart(3),'llamadas',r.calls,'triángulos',r.tri,ref?.[k]?'dif '+dif(ref[k],r.a).toFixed(1):'')
 }
}
for(const l in LUGARES){if(dif(nuevo[l+'-dia'],nuevo[l+'-noche'])<14)mal(l+': día y noche apenas se distinguen');if(dif(nuevo[l+'-dia'],nuevo[l+'-lluvia'])<3)mal(l+': la lluvia no cambia la imagen')}
for(const [modo,pose] of [['persp',{x:-60,z:540,a:-.35,elev:.32,v:120}],['calle',{x:-71,z:512,a:3.3,elev:.05,v:20}],['calle',{x:0,z:14.5,a:-.45,elev:.10,v:17}]]){
 const r=await p.escena(pose,780,0,4,modo);if(media(r.a)<28||desv(r.a)<8)mal(`cámara ${modo}: imagen no válida`);if(dif(r.a,r.b)>1.2)mal(`cámara ${modo}: parpadeo ${dif(r.a,r.b).toFixed(2)}`);console.log('cámara',modo,'lum',media(r.a).toFixed(0),'contraste',desv(r.a).toFixed(0))}
await p.close()
for(const q of ['low','medium','ultra']){p=await abrir(q);const r=await p.escena(LUGARES.plaza,960,0),d=dif(r.a,nuevo['plaza-dia']);if(d>22)mal(`perfil ${q}: la plaza no se parece a la de Alto (${d.toFixed(1)})`);console.log('perfil',q,'lum',media(r.a).toFixed(0),'diferencia con Alto',d.toFixed(1),'triángulos',r.tri);await p.close()}
await b.close()
if(guardar&&solo&&existsSync(REF)){const v=JSON.parse(readFileSync(REF));for(const k in v)if(!(k in nuevo))nuevo[k]=v[k];else if(!solo.includes(k.split('-')[0]))nuevo[k]=v[k]}
if(guardar){writeFileSync(REF,'{\n'+Object.entries(nuevo).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n}\n');console.log('Referencia guardada')}
console.log(fallos.length?`${fallos.length} fallos`:'Sin fallos');process.exit(fallos.length?1:0)
