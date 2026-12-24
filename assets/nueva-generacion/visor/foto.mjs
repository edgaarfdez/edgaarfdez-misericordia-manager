// node foto.mjs salida.jpg ancho alto columnas modelo.glb[:az,el,dist%[,ytarget%]] ...
import {createRequire} from 'module'; import fs from 'fs'; import http from 'http'; import path from 'path'
const {chromium}=createRequire('/opt/npm-tools/node_modules/')('playwright')
const [out,w,h,cols,...ms]=process.argv.slice(2)
const srv=http.createServer((q,r)=>{const f=decodeURIComponent(q.url.split('?')[0]);const p=f==='/'?'./foto.html':f.startsWith('/abs/')?f.slice(4):'.'+f;try{const b=fs.readFileSync(p);r.writeHead(200,{'content-type':p.endsWith('.js')?'text/javascript':p.endsWith('.html')?'text/html':p.endsWith('.wasm')?'application/wasm':'application/octet-stream'});r.end(b)}catch{r.writeHead(404);r.end()}}).listen(0)
const port=srv.address().port
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']})
const pg=await b.newPage({viewport:{width:800,height:600}}); pg.on('console',m=>m.type()==='error'&&console.log(m.text())); pg.on('pageerror',e=>console.log(e.message))
await pg.goto(`http://127.0.0.1:${port}/`+(process.env.MONTA?'?monta='+process.env.MONTA:'')); await pg.waitForFunction('window.listo')
const u=await pg.evaluate(([a,w,h,c,f])=>lamina(a,w,h,c,f),[ms,+w,+h,+cols,process.env.FONDO||''])
fs.writeFileSync(out,Buffer.from(u.split(',')[1],'base64')); await b.close(); srv.close()
