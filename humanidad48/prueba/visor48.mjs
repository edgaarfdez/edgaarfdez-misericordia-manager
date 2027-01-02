// node humanidad48/prueba/visor48.mjs salida.png '{"L":[{"talla":"hombre","cara":"04","ropa":"02"}],"o":{}}' [ancho alto]
import {build} from 'esbuild';import fs from 'node:fs';import {createRequire} from 'node:module';import {execSync} from 'node:child_process';import {humanos} from '../../mundo393/paquete.mjs';import http from 'node:http'
const {chromium}=createRequire('file://'+execSync('npm root -g').toString().trim()+'/')('playwright'),[,,sal,conf,an=1500,al=1000,entrada='visor48.js']=process.argv
const bins={name:'b',setup(b){b.onLoad({filter:/\.bin$/},({path:f})=>({loader:'js',contents:`export const leer=async()=>new Uint8Array(await (await fetch('/bin?${encodeURIComponent(f)}')).arrayBuffer())`}))}}
const o=await build({entryPoints:['humanidad48/prueba/'+entrada],bundle:true,write:false,format:'iife',plugins:[bins]})
const sv=http.createServer((q,r)=>{if(q.url.startsWith('/bin?')){const f=decodeURIComponent(q.url.slice(5));r.end(f.includes('humanos41')?humanos:fs.readFileSync(f))}else{r.setHeader('content-type','text/html');r.end('<meta charset=utf8><body style="margin:0"><script>'+o.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>')}}).listen(0)
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:+an,height:+al}})
p.on('console',m=>{const t=m.text();if(!/GPU stall|swiftshader/i.test(t))console.log(t.slice(0,900))});p.on('pageerror',e=>console.log('ERR',e.stack.slice(0,900)))
await p.goto(`http://127.0.0.1:${sv.address().port}/`);const C=JSON.parse(conf);console.log(await p.evaluate(({L,o})=>lamina(L,o),C));await p.screenshot({path:sal});await b.close();sv.close()
