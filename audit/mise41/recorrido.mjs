// node audit/mise41/recorrido.mjs ruta.json carpeta [1=capturas] · necesita Chrome y playwright (PLAYWRIGHT_DIR)
// Recorrido a pie: puente → capilla → rotonda → Cruz Roja → colegios → cines → paseo. Usa el controlador real.
import {createRequire} from 'node:module';import fs from 'node:fs'
const {chromium}=createRequire('file://'+(process.env.PLAYWRIGHT_DIR||'/opt/npm-tools')+'/')(process.env.PWMOD||'playwright')
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width:960,height:600}});p.setDefaultTimeout(1800000)
p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,900)));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|GPU stall/.test(m.text()))console.log('CON',m.text().slice(0,600))})
await p.addInitScript(()=>{localStorage.setItem('mm.v02.settings',JSON.stringify({reduce:true,q:'high',trafico:true,adaptable38:0}));window.cola=[];window.requestAnimationFrame=f=>cola.push(f);window.__r=1000
 window.pintar=(n,ms)=>{for(let i=0;i<n;i++){__r+=ms;cola.splice(0).forEach(f=>f(__r))}};window.pulsar=k=>document.querySelector('[data-id="'+k+'"]').click()})
await p.goto('file://'+process.cwd()+'/Misericordia.html#captura');await p.waitForFunction("(d=>!d.mundo||d.mundo==='listo')(document.documentElement.dataset)&&document.querySelector('[data-id=new]')",null,{polling:100});await p.evaluate("pintar(1,50);pulsar('new');document.querySelector('[data-id=modo-iso]')?.click();document.querySelector('[data-id=empezar]')?.click();pulsar('skip');pintar(3,50);pulsar('explorar41');pintar(6,200)")
for(let i=0;i<40&&!await p.evaluate('__cap.tercera.listo');i++){await p.waitForTimeout(500);await p.evaluate('pintar(1,50)')}
const R=JSON.parse(fs.readFileSync(process.argv[2])),out=process.argv[3];fs.mkdirSync(out,{recursive:true})
const res=await p.evaluate(R=>{const t=__cap.tercera,o=[];__estado().ciudad.min=900;t.poner({x:R[0][1],z:R[0][2]});let ant=t.pos.clone()
 for(const [n,x,z] of R.slice(1)){let pasos=0,quieto=0,maxSalto=0,L=0,minD=1e9;const ini=[t.pos.x,t.pos.z];let lado=1,desv=0
  while(Math.hypot(x-t.pos.x,z-t.pos.z)>1&&pasos<4000){let dx=x-t.pos.x,dz=z-t.pos.z,l=Math.hypot(dx,dz);dx/=l;dz/=l
   if(desv>0){desv--;const a=lado*1.2,c=Math.cos(a),s=Math.sin(a);[dx,dz]=[dx*c-dz*s,dx*s+dz*c]}
   const y=t.pos.y,d=t.andar(dx*3,dz*3,.05);maxSalto=Math.max(maxSalto,Math.abs(t.pos.y-y));L+=d;pasos++;minD=Math.min(minD,Math.hypot(x-t.pos.x,z-t.pos.z))
   if(d<.03){quieto++;if(desv<=0){lado=-lado;desv=14+quieto}}if(quieto>220)break}
  o.push([n,Math.hypot(x-t.pos.x,z-t.pos.z)<1.05?'OK':'ATASCO',+L.toFixed(1),+Math.hypot(x-ini[0],z-ini[1]).toFixed(1),quieto,+maxSalto.toFixed(2),[+t.pos.x.toFixed(1),+t.pos.y.toFixed(2),+t.pos.z.toFixed(1)]]);if(o.at(-1)[1]!=='OK')t.poner({x,z})}
 return o},R)
for(const r of res)console.log(JSON.stringify(r))
fs.writeFileSync(out+'/recorrido.json',JSON.stringify(res))
if(process.argv[4]){for(const [n,x,z,yaw,pitch=.12] of R)if(yaw!=null){const u=await p.evaluate(([x,z,yaw,pitch])=>{const t=__cap.tercera;t.poner({x,z,yaw,pitch,giro:yaw+Math.PI,dist:3.4});for(let i=0;i<5;i++){__cap.wake();pintar(1,600)}pintar(1,33);return __cap.renderer.domElement.toDataURL('image/jpeg',.9)},[x,z,yaw,pitch]);fs.writeFileSync(out+'/'+n+'.jpg',Buffer.from(u.split(',')[1],'base64'))}
 await p.screenshot({path:out+'/_ui.jpg',type:'jpeg'}).catch(()=>{})}
await b.close()
