// node foto.mjs guion.json -> láminas JPG
import {chromium} from 'playwright-core';import fs from 'node:fs'
const g=JSON.parse(fs.readFileSync(process.argv[2]));const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});const p=await b.newPage({viewport:{width:1600,height:1200}});p.on('console',m=>/error|warn/i.test(m.type())&&!/GPU stall|swiftshader/i.test(m.text())&&console.log(m.type(),m.text().slice(0,200)));p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('http://localhost:8123/herramientas/visor.html')
for(const t of g.tallas||[]){const n=await p.evaluate(t=>MM.clips(t),t);if(g.lista)console.log(t,n.length)}
for(const [t,u] of g.clips||[])await p.evaluate(([t,u])=>MM.clips(t,u),[t,u])
for(const u of g.scripts||[])await p.addScriptTag({url:u})
for(const l of g.laminas){const d=await p.evaluate(l=>MM.lamina(l.celdas,l.cols,l.w,l.h),l);fs.writeFileSync(l.f,Buffer.from(d.split(',')[1],'base64'));console.log(l.f)}
await b.close()
