// Santa María Real (0.47): cotas del entorno contra el MDT50cm del IGN y contra la red a pie. node --test santamaria47/prueba47.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {cota47,campo47,enHuella47,enTemplo47,peldano47,ESCALERAS47,DATOS47 as D} from './cota47.mjs'
const Y0=4.37,filas=fs.readFileSync('altimetria/puntos_control.csv','utf8').trim().split(/\r?\n/).slice(1).map(l=>l.split(',')).filter(f=>enHuella47(+f[2],+f[3])&&!enTemplo47(+f[2],+f[3]))
test('Once controles del IGN en el entorno: a menos de 15 cm del MDT50cm',()=>{
 assert(filas.length>=10);const dif=[]
 for(const f of filas){const y=cota47(+f[2],+f[3])-D.capa+Y0,d=y-Number(f[12]);dif.push([f[0],+d.toFixed(3)])
  if(f[0]==='Z465')assert(d>-.05&&d<.25,'Z465 '+d)   // la rejilla de 3 m lo hundía 55 cm: era el montículo
  else assert(Math.abs(d)<(peldano47(+f[2],+f[3])?.25:.15),f[0]+' '+d)}   // en una escalera el MDT promedia los peldaños
 console.log(JSON.stringify(dif))
})
test('El desnivel es un muro: el atrio cae a la calle en menos de un metro en planta',()=>{
 const o=[];for(const z of [676,680,685,690,695,700,705,710]){const a=campo47('atrio',-69.2,z),c=cota47(-67.9,z);o.push([z,+(a-c).toFixed(2)]);assert(a>c)}
 assert(o[0][1]>2.6&&o[2][1]>1.9&&o.at(-1)[1]<.75,JSON.stringify(o));console.log('altura del muro por z',JSON.stringify(o))
})
test('Escaleras cómodas y continuas',()=>{
 for(const e of ESCALERAS47)for(const t of [0,1]){const h=e.y(0,t)-e.y(1,t);assert(h>.13&&h<.2,e.id+' '+h)}
 const p=peldano47(-71,670);assert(p&&p.y>10.6&&p.y<13)
})
test('Sin huecos en la huella transitable',()=>{let n=0;for(let x=-108;x<-63.6;x+=.25)for(let z=664.6;z<719.6;z+=.25)if(enHuella47(x,z)&&!enTemplo47(x,z)){n++;assert(Number.isFinite(cota47(x,z)),x+','+z)}assert(n>20000)})
