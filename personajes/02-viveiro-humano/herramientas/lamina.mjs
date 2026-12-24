// Láminas de revisión con los GLB reales. node lamina.mjs guion.json  (celdas con {talla,clip,t}) · sirve la carpeta personajes/
import {chromium} from 'playwright-core';import http from 'node:http';import fs from 'node:fs';import path from 'node:path'
const raiz=path.resolve(import.meta.dirname,'../..'),g=JSON.parse(fs.readFileSync(process.argv[2])),tmp=g.tmp||'/tmp'
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);const p=u==='/'?null:u.startsWith('/tmp/')?u:path.join(raiz,u);if(!p){s.writeHead(200,{'content-type':'text/html'});return s.end('<!doctype html><body style="margin:0"><script src="/tmp/visor.min.js"></script>')}if(!fs.existsSync(p)){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':p.endsWith('.js')?'text/javascript':'application/octet-stream'});fs.createReadStream(p).pipe(s)}).listen(0)
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']}),p=await b.newPage({viewport:{width:800,height:600}})
p.on('console',m=>/error|warn/i.test(m.type())&&!/GPU stall|swiftshader|404/i.test(m.text())&&console.log(m.type(),m.text().slice(0,300)));p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,400)))
await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForFunction(()=>window.MM)
for(const [t,u] of g.clips)await p.evaluate(([t,u])=>MM.clips(t,u),[t,u])
for(const l of g.laminas){const d=await p.evaluate(l=>MM.lamina(l),l);fs.writeFileSync(l.f,Buffer.from(d.split(',')[1],'base64'));console.log(l.f)}
await b.close();srv.close()
