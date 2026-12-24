// Necesidades 0..100 con integración independiente del paso de tiempo.
export const tasas={energia:-100/960,saciedad:-100/480,higiene:-100/1440,social:-100/2160}
export const avanzar=(n,min,aporte={})=>Object.fromEntries(Object.entries(n).map(([k,v])=>[k,Math.min(100,Math.max(0,v+((tasas[k]??0)+(aporte[k]??0))*min))]))
export const urgente=n=>Object.entries(n).sort((a,b)=>a[1]-b[1])[0][0]
if(process.argv[1]===import.meta.filename){
 const i={energia:90,saciedad:90,higiene:90,social:90};let a=avanzar(i,240),b=i;for(let k=0;k<240;k++)b=avanzar(b,1)
 if(Math.abs(a.saciedad-b.saciedad)>1e-9||urgente(a)!=='saciedad')throw Error();console.log('OK mismo resultado en 1 o 240 pasos; urgente:',urgente(a))
}
