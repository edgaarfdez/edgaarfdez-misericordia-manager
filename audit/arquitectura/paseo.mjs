// Paro máximo del hilo principal al caminar 400 m por el casco con carga progresiva (perfil Alto): node audit/arquitectura/paseo.mjs
import {city} from '../escena29.mjs'
city.ajustes={fino:[240,280],alcance:1,progresivo:9,reserva:20}
try{const {PERFILES}=await import('../../grafico/presets.mjs');if(PERFILES?.alto?.fino)city.ajustes.fino=PERFILES.alto.fino}catch{}
const t=[],ruta=[[-74,520],[-51,575],[-60,640],[-88,694],[0,650],[79,645]];let fotogramas=0
for(let k=0;k<60;k++)city.update(ruta[0][0],ruta[0][1],40,2,300)   // entrada
let pend=0
for(let s=0;s+1<ruta.length;s++){const [a,b]=ruta[s],[c,d]=ruta[s+1],L=Math.hypot(c-a,d-b),n=Math.ceil(L/.12)
 for(let i=0;i<n;i++){const q=performance.now();city.update(a+(c-a)*i/n,b+(d-b)*i/n,40,2,300);t.push(performance.now()-q);if(city.pendiente)pend++}}
t.sort((a,b)=>a-b)
console.log(JSON.stringify({fotogramas:t.length,conObra:pend,p99:+t[Math.floor(t.length*.99)].toFixed(1),p999:+t[Math.floor(t.length*.999)].toFixed(1),maximo:+t.at(-1).toFixed(1),masDe16:t.filter(v=>v>16).length,masDe50:t.filter(v=>v>50).length}))
