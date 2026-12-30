// node rescate44/fuente/visor.mjs salida.png [clip] [todas|cara] [giro]
import {build} from 'esbuild';import fs from 'node:fs';import {createRequire} from 'node:module';import {execSync} from 'node:child_process';import {humanos} from '../../mundo393/paquete.mjs'
const {chromium}=createRequire('file://'+execSync('npm root -g').toString().trim()+'/')('playwright'),[,,sal,clip='espera',caso='todas',giro='0']=process.argv
const bins={name:'b',setup(b){b.onLoad({filter:/\.bin$/},({path:f})=>({loader:'js',contents:`const u=${JSON.stringify((f.includes('humanos41')?humanos:fs.readFileSync(f)).toString('base64'))};export const leer=async()=>Uint8Array.from(atob(u),c=>c.charCodeAt(0))`}))}}
const o=await build({entryPoints:['rescate44/fuente/visor.js'],bundle:true,write:false,format:'iife',plugins:[bins]})
fs.writeFileSync('/tmp/visor.html','<body style="margin:0"><script>'+o.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>')
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),p=await b.newPage({viewport:{width:1500,height:1000}})
p.on('console',m=>console.log(m.text().slice(0,600)));p.on('pageerror',e=>console.log('ERR',e.message))
await p.goto('file:///tmp/visor.html');const q=fs.readFileSync('rescate44/personas44.bin'),n=q.readUInt32LE(0),F=JSON.parse(q.subarray(4,4+n))
await p.evaluate(x=>pon(x),F.map(f=>f.pelo));console.log(await p.evaluate(([c,k,g])=>lamina(c,k,+g),[clip,caso,giro]));await p.screenshot({path:sal});await b.close()
