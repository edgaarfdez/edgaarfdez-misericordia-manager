// node audit/fluido/humo.mjs juego.html carpeta → panel, prueba guiada corta y perfiles, con el reloj real del navegador
import {createRequire} from 'node:module';import {execSync} from 'node:child_process';import fs from 'node:fs';import path from 'node:path'
const {chromium}=createRequire('file://'+execSync('npm root -g').toString().trim()+'/')('playwright'),[html,dir]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME??'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']})
const fallos=[],p=await b.newPage({viewport:{width:1000,height:640}});p.setDefaultTimeout(900000);p.on('pageerror',e=>fallos.push(e.stack.slice(0,400)));p.on('console',m=>{if(m.type()==='error'&&!/ERR_|GPU stall/.test(m.text()))fallos.push(m.text().slice(0,300))})
await p.addInitScript(()=>{if(!localStorage.getItem('mm.v02.settings'))localStorage.setItem('mm.v02.settings',JSON.stringify({reduce:false,q:'minimal',trafico:true}))})
await p.goto('file://'+path.resolve(html)+'#medir');await p.waitForFunction("(d=>!d.mundo||d.mundo==='listo')(document.documentElement.dataset)&&document.querySelector('[data-id=new]')",null,{polling:100});await p.evaluate(()=>{document.querySelector('[data-id="new"]').click();document.querySelector('[data-id="skip"]').click()});await p.waitForTimeout(4000)
await p.keyboard.press('F3');await p.waitForTimeout(5000);await p.screenshot({path:dir+'/panel.png'});console.log((await p.textContent('#panelFluido pre')).slice(0,1800));await p.keyboard.press('F3')
const antes=await p.evaluate(()=>localStorage.getItem('mm.v02.career'))
await p.evaluate(()=>{document.querySelectorAll('[data-id="layers"]')[0]?.click()});await p.waitForTimeout(500);const hay=await p.$('[data-id="pruebaFluido"]');console.log('botón en ajustes',!!hay)
await p.evaluate(()=>__juego.rendimiento.probar({segundos:.4,corta:true}));await p.screenshot({path:dir+'/prueba.png'})
const r=await p.evaluate('__pruebaFluido');console.log(r.casos.length,'casos',r.tipo,JSON.stringify(r.casos[0]));fs.writeFileSync(dir+'/prueba.json',JSON.stringify(r,null,1))
const quita=s=>{const o=JSON.parse(s);return JSON.stringify([o.ciudad?.min,o.ciudad?.clima])};const des=await p.evaluate(()=>localStorage.getItem('mm.v02.career'));console.log('partida intacta',quita(antes)===quita(des),quita(antes),quita(des));console.log('fallos',fallos);await b.close()
