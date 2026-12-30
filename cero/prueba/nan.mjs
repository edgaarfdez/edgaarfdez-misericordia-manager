// Comprueba que ninguna pieza de Punto Cero lleva coordenadas no numéricas. node cero/prueba/nan.mjs
import {build} from 'esbuild';import {mkdtempSync} from 'node:fs';import {tmpdir} from 'node:os'
const T=mkdtempSync(tmpdir()+'/c44-')
await build({stdin:{contents:`export * from './cero/piezas.js'`,resolveDir:process.cwd()},bundle:true,format:'esm',platform:'node',loader:{'.bin':'binary'},outfile:T+'/m.mjs',logLevel:'error'})
const M=await import(T+'/m.mjs');let mal=0
for(const [n,f] of Object.entries(M.PIEZAS)){
 let t=0,nan=0,ej
 const tri=(a,b,c,k)=>{t++;if([a,b,c].some(p=>p.some(v=>!Number.isFinite(v)))){nan++;ej??=JSON.stringify([a,b,c,k])}}
 const b={tri,quad:(a,b,c,d,k)=>{tri(a,b,c,k);tri(a,c,d,k)},anchor(){},exacto(){}};f(b);console.log(n,t,'triángulos',nan?`· ${nan} NO NUMÉRICOS ${ej}`:'');mal+=nan
}
process.exit(mal?1:0)
