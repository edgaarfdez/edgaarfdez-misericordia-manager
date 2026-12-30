// node salto/prueba/rutas.mjs juego.html casa|rutas · comprueba con la geometría dibujada que la salida de casa y las rotondas no rozan nada
import {abrir} from '../../audit/fluido/arnes.mjs'
import fs from 'node:fs'
import * as C from '../coche/circuito45.mjs'
import {huella} from '../../conducir/fisica.mjs'
import {paseoCasa} from '../coche/casa45.mjs'
const errores=[],{b,p}=await abrir(process.argv[2],{ancho:640,alto:360,q:'low',errores});await p.evaluate("__gl.mudo=true");await p.pose({x:-51,z:575,a:2.88,elev:.8,v:76});await p.aPie()
const pies=q=>huella(q.x,q.z,q.r,.12),fino=L=>L.map(v=>[+v[0].toFixed(3),+v[1].toFixed(3)])
async function prueba(cx,cz,L){return p.evaluate(({cx,cz,L})=>{const k=__cap.tercera,col=k.col;k.poner({x:cx,z:cz,dist:3});let i=0;do{__cap.wake();pintar(1);i++}while((__cap.city.pendiente||i<14)&&i<400);col.preparar(cx,cz,true);const R=[];for(const {y,P,calle} of L){let n=0,m=0;for(const [x,z] of P){const g=col.suelo(x,z,y+.5);if(g===null||Math.abs(g-y)>(calle?.42:.7)){n++;continue}let mal=false;for(const h of [.45,.8,1.2]){const q=col.apartar(x,z,g,.12,[h]);if(Math.hypot(q.x-x,q.z-z)>.03){mal=true;break}}if(mal)m++}R.push([n,m])}return R},{cx,cz,L})}
const modo=process.argv[3]
if(modo==='casa'||modo==='rutas'){
 let c=0,n=0;for(const T of modo==='casa'?[paseoCasa()]:C.PIEZAS.filter(q=>q.P).map(q=>q.P.filter((_,i)=>i%2===0))){n+=T.length;for(let i=0;i<T.length;i+=20){const g=T.slice(i,i+20),r=await prueba(g[0].x,g[0].z,g.map(q=>({y:q.y,P:fino(pies(q)),calle:false})));r.forEach((v,j)=>{if(v[0]||v[1]){c++;console.log('toca',g[j].x.toFixed(1),g[j].z.toFixed(1),v.join())}})}}console.log('poses',n,'con roce',c)
}
if(errores.length)console.log(errores.slice(0,3));await b.close()
