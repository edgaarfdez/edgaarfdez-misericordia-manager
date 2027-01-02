import {cargarCuadrilla} from './portadores.js'
import * as T from 'three'
import {persona} from '../figuras33.mjs'
import {cuerpo44,enlace41} from '../mise41/enlace.js'
import {transitable} from '../altimetria'
import {rutas} from './ruta.mjs'
import {inscritos,largoCola,simular,talla} from './marcha.mjs'
import {ahora} from '../hermandad37.mjs'

const acotar=x=>Math.min(1,Math.max(0,x))
const materiales=new Map(),formas=new Map()
function pieza(root,g,c,x,y,z,luz=false){
 if(!materiales.has(c))materiales.set(c,luz?new T.MeshBasicMaterial({color:c}):new T.MeshLambertMaterial({color:c}))
 if(!formas.has(g))formas.set(g,g==='luz'?new T.SphereGeometry(.068,6,6):g==='tambor'?new T.CylinderGeometry(.19,.19,.3,12):g==='ropa'?new T.CylinderGeometry(.202,.28,1.04,10):new T.BoxGeometry(1,1,1))
 const m=new T.Mesh(formas.get(g),materiales.get(c));root.add(m);m.position.set(x,y,z);return m
}
function punto(r,d,lado=0){
 const a=r.en(d,lado)
 a.y=transitable(a.x,a.z).y
 return a
}
export function escenaViva(grupo,modelo,goal,config){
 const varal=new Map(),raiz=new T.Group(),actores=[],andas=[modelo.clone(),modelo.clone()]
 raiz.name='Semana Santa Viva · andas provisionales';grupo.add(raiz);raiz.add(...andas)
 let n=0,apertura=0,ultimo=0,cuadrilla,cargando,fin=false
 function figura(id,rol,pos,dt,marcha,tiempo,alto=1){
  let f=actores[n]
  if(!f||f.rol!==rol){
   if(f)raiz.remove(f.root)
   f=persona(rol==='público'?1+n%11:rol==='auxiliar'?5:0);f.cuerpo=[...f.root.children]
   f.rol=rol;actores[n]=f;raiz.add(f.root)
   const caja=(x,y,z,w,h,d,c)=>pieza(f.root,'caja',c,x,y,z).scale.set(w,h,d)
   if(rol==='guía'){
    caja(.3,1.52,.23,.055,2.77,.055,0xeab761)
    caja(.3,2.56,.23,.77,.061,.061,0xeab761)
   }
   if(rol==='fila'||rol==='guía'||rol==='carga'){
    pieza(f.root,'ropa',rol==='carga'?0x381c2e:0x65182c,0,.79,0).scale.z=.78
    caja(0,1.08,.015,.44,.047,.35,0xc09851)
   }
   if(rol==='fila'){
    caja(.29,1.31,.24,.048,.96,.048,0xffe6bc)
    pieza(f.root,'luz',0xffd784,.29,1.85,.24,true)
   }
   if(rol==='banda')pieza(f.root,'tambor',0xb78a44,0,1,.34)
  }
  n++;f.root.visible=true;f.root.userData.cofrade=id;f.root.position.copy(pos)
  f.root.scale.y=alto
  // Público, auxiliares y banda con cuerpo completo. Quien va de hábito conserva el volumen provisional hasta que la túnica esté aprobada.
  if(rol==='público'||rol==='auxiliar'||rol==='banda'){
   const q=f.n48??={id:9800+n,nombre:rol==='público'?'':'Cofrade',edad:rol==='público'?9+n*17%70:28+n*11%34,...(rol==='banda'?{__t41:'hombre',clip48:['tambor_andar','tambor_parado'],viste48:{s:{arriba:'traje',abajo:'pantalon',pies:'vestir'},col:{a:'#1f2b44',b:'#1f2b44',s:'#e9e7e1',p:'#1d1a18'}}}:{})},si=cuerpo44(q,pos,pos.a,marcha?1.12:0);for(const o of f.root.children)if(f.cuerpo.includes(o)||o.name==='Silueta')o.visible=!si
   if(si){f.root.rotation.set(0,pos.a,0);return}
  }
  f.animar(dt,marcha?1.12:0,pos.a,tiempo,rol!=='carga',false,rol==='carga')
  f.root.rotation.y=pos.a
 }
 function actualizar(s,dt,j,libre){
  const p=s.hermandad.salida
  n=0;cuadrilla?.abrir(dt)
  for(const a of andas)a.visible=false
  if(p){
   if(!enlace41.gente)cargando??=cargarCuadrilla(raiz).then(c=>{if(fin)c.destruir();else cuadrilla=c}).catch(e=>console.warn('Se mantiene el portador de reserva',e))
   simular(p,dt,j.lluvia)
   apertura=1
   const r=rutas[p.ruta],cola=largoCola(p),frente=cola+p.metros*(1-cola/r.largo)
   const marcha=p.fase==='marcha',formando=acotar(1-p.tiempo/8)
   const f=(id,rol,d,l=0)=>{
    const a=punto(r,frente-d,l+formando*(l<0?-1.4:1.4))
    figura(id,rol,a,dt,marcha||!!formando,p.tiempo)
   }
   f(p.jefe,'guía',0)
   p.filas.forEach((id,i)=>f(id,'fila',1.6+Math.floor(i/2)*1.13,i%2?.62:-.62))
   p.apoyo.forEach((id,i)=>f(id,'auxiliar',i?cola-1:5.85,i===0?0:i===1?-.6:.6))
   p.banda.forEach((id,i)=>f(id,'banda',cola-5+Math.floor(i/2)*1.25,i%2?.55:-.55))
   const socios=new Map(s.hermandad.socios.map(a=>[a.id,a]))
   for(let k=0;k<p.pasos.length;k++){
    const m=andas[k],d=frente-p.intervalo*(k+1),a=punto(r,d),b=r.en(d-1.6),c=r.en(d+1.6)
    const giro=Math.atan2(c.x-b.x,c.z-b.z),sube=Math.sin(p.metros*4.6)*.021
    m.visible=true;m.position.set(a.x,a.y+sube,a.z)
    m.rotation.set(0,giro,0,'YXZ');m.userData.paso=p.pasos[k]
    const puestos=p.numero/2
    for(let i=0;i<p.numero;i++){
     const lado=i%2?1:-1,z=(Math.floor(i/2)-(puestos-1)/2)*(puestos===4?1.03:.78)
     const u=p.fase==='relevo'?acotar(p.espera/5):0
     for(const reserva of u?[false,true]:[false]){
      const id=p.turnos[reserva?1-p.turno:p.turno][k*p.numero+i]
      if(id===p.falta)continue
      const x=lado*(.67+1.4*(reserva?1-u:u)+formando)
      const pos={x:a.x+x*Math.cos(giro)+z*Math.sin(giro),z:a.z-x*Math.sin(giro)+z*Math.cos(giro),a:giro}
      pos.y=transitable(pos.x,pos.z).y+sube
      const escala=.975+(talla(socios.get(id))-165)*.0018
      // 0.48: los portadores son personas del gentío, con los mismos clips de varal y los mismos colores provisionales
      const q=varal.get(id)??varal.set(id,{id:9900+varal.size,nombre:'Portador',edad:24+varal.size*7%30,__t41:'hombre',viste48:{s:{arriba:'jersey',abajo:'pantalon',pies:'vestir'},col:{a:'#65182c',b:'#261e28',p:'#211920'}}}).get(id),l=lado>0?'izq':'der';q.clip48=['trono_'+l+'_andar','trono_'+l+'_parado']
      if(cuerpo44(q,pos,pos.a,marcha||!!u||!!formando?1.12:0))continue
      if(cuadrilla)cuadrilla.colocar(id,pos,lado,marcha||!!u||!!formando,escala)
      else figura(id,'carga',pos,dt,marcha||!!u||!!formando,p.tiempo,escala)
     }
    }
   }
   // Los espectadores se mantienen en el mismo sitio al pasar la comitiva.
   for(let i=Math.floor((frente-cola-10)/4);i*4<frente+28;i++){
    if(i<0||i*4>r.largo||r.puerta&&Math.abs(i*4-r.puerta)<8)continue
    for(const lado of [-1,1]){
     const a=punto(r,i*4,lado*(2.45+(i%3)*.17))
     if(Math.abs(a.y-rSuelo(r,i*4))>.55)continue
     a.a-=lado*Math.PI/2;figura(null,'público',a,dt,false,p.tiempo)
    }
   }
   const vista=config.vistaViva||'gestión'
   if(!libre&&vista!=='libre'){
    const d=frente-(vista==='guía'?2:vista==='cola'?cola-4:p.intervalo)
    const a=punto(r,d),calle=vista==='calle'
    const ang=a.a+Math.PI+.24
    Object.assign(goal,{x:a.x,y:a.y+1.22,z:a.z,v:calle?8.2:18,elev:calle?.26:.74,
     a:calle?goal.a+Math.atan2(Math.sin(ang-goal.a),Math.cos(ang-goal.a)):-.68})
   }
   if(performance.now()-ultimo>100){
    ultimo=performance.now();document.dispatchEvent(new Event('marchaViva'))
   }
  }else{
   apertura=Math.max(0,apertura-dt/6)
   const fecha=ahora(s)
   const acto=s.hermandad.citas.find(c=>!c.pedido&&fecha>=c.fecha-35&&fecha<c.fecha+24)
   if(acto){
    const u=acotar((fecha-acto.fecha+35)/35),salida=acotar((fecha-acto.fecha)/24)
    const capilla=['culto','misa'].includes(acto.tipo)
    for(const [i,id] of acto.equipo.slice(0,18).entries()){
     if(!s.hermandad.socios.some(a=>a.id===id&&!a.ausente))continue
     const x=(capilla?0:4)+(i%6-2.5)*.84,z=(capilla?14:18)+Math.floor(i/6)*1.1+(1-u+salida)*(5+i%5)
     figura(id,'auxiliar',{x,z,y:transitable(x,z).y,a:salida?0:Math.PI},dt,u<1||!!salida,fecha)
    }
   }
  }
  for(let i=n;i<actores.length;i++)actores[i].root.visible=false
 }
 function rSuelo(r,d){const a=r.en(d);return transitable(a.x,a.z).y}
 function trafico(p){
  if(!p)return {cierre:apertura>.56}
  const r=rutas[p.ruta],cola=largoCola(p),frente=cola+p.metros*(1-cola/r.largo)
  return {cierre:true,puntos:Array.from({length:Math.ceil((cola+15)/4)},(_,i)=>r.en(frente+12-4*i))}
 }
 function convocados(s){
  const m=s.hermandad,p=m.salida,fecha=ahora(s)
  const ids=p?inscritos(p):m.citas.find(c=>!c.pedido&&fecha>=c.fecha-35&&fecha<c.fecha+24)?.equipo.slice(0,18)
  if(!ids)return
  const asistentes=new Set(ids)
  return new Set(m.socios.filter(a=>a.vecino!=null&&asistentes.has(a.id)).map(a=>a.vecino))
 }
 return {actualizar,trafico,convocados,destruir(){fin=true;cuadrilla?.destruir()}}
}
