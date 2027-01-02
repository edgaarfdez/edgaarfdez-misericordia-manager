import {enlace43} from './vehiculos43/enlace.js'
import {cuerpo44} from './mise41/enlace.js'
import {abierto} from './ciudad34.mjs'
import * as T from 'three'
import {persona} from './figuras33.mjs'
import anchos from './anchos34.json' with {type:'json'}
const CLIP48={portador:l=>l>0?['trono_izq_andar','trono_izq_parado']:['trono_der_andar','trono_der_parado'],banda:()=>['tambor_andar','tambor_parado'],'guía':()=>['cruz_andar','cruz_parado']}
const acotar=x=>Math.max(0,Math.min(1,x))
// Tramos finales y peldaños muestreados en audit/apoyos34.mjs.
const puertas=[
 ['cap',-1.49,13.55,10,[-1.15,-1.16,-1.18,-1.18,-1.18,-1.18,-1.18,-1.18,-.98]],
 ['cap',1.49,12.25,10,[-1.13,-1.13,-1.12,-1.12,-1.12,-.98]],
 ['sm',-87.75,673.18,680.18,[13.51,13.69,13.85,13.94,14.13,14.51,14.7,14.89,15.08,15.46,15.65,15.65]],
 ['sf',74.1,605.55,616.32,[5.6,5.6,5.6,5.6,5.6,5.6,5.68,6,6.3,6.51,6.43]],
 ['mercado',63.544,540.165,541.74,[-.38,-.37,-.36,-.32,-.31,-.3,-.28],66.673],
 ['mercado',83.52,536.755,539.87,[-.56,-.56,-.54,-.54,-.52,-.51,-.5],81.928]
]
export function visitas(j,tiempo){
 const lista=[],ocupacion={cap:0,sm:0,sf:0,mercado:0}
 for(const [k,[sitio,x,z,fin,ys,xf=x]] of puertas.entries()){
  const culto=j.agenda.some(a=>a.sitio===sitio&&a.activa)
  const n=culto||j.santa?3:2,rec=Math.hypot(fin-z,xf-x)/1.04,ciclo=2*rec+32
  for(let i=0;i<n;i++){
   const fase=(tiempo+11*k+i*ciclo/n)%ciclo
   const cerrado=!abierto(sitio,j)
   const dentro=fase>=rec&&fase<rec+14
   if(dentro&&!cerrado)ocupacion[sitio]++
   const vuelve=fase>=rec+14
   const u=acotar(vuelve?1-(fase-rec-14)/rec:fase/rec),h=u*(ys.length-1)
   const q=Math.floor(h),y=ys[q]+((ys[q+1]??ys[q])-ys[q])*(h-q)
   const ang=Math.atan2(xf-x,fin-z),lateral=(i-(n-1)/2)*.61
   const p={x:x+(xf-x)*u+Math.cos(ang)*lateral,y,z:z+u*(fin-z)-Math.sin(ang)*lateral},giro=ang+(vuelve?Math.PI:0)
   const alpha=acotar((1-u)*rec/.68)
   lista.push({id:k*3+i,sitio,p,giro,alpha:cerrado?0:alpha,estado:cerrado?'ausente':dentro?'dentro':!vuelve?'entrada':u>0?'salida':'espera'})
  }
 }
 return {lista,ocupacion}
}
function pieza(parent,geo,color,x,y,z,luz=false){
 const mat=luz?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.54,metalness:.28})
 const m=new T.Mesh(geo,mat);parent.add(m);m.position.set(x,y,z);return m
}
function fundir(root){
 const mats=new Map()
 root.traverse(o=>{if(o.isMesh){
  if(!mats.has(o.material)){
   const m=o.material.clone();m.transparent=true;m.userData.base=m.opacity;mats.set(o.material,m)
  }
  o.material=mats.get(o.material)
 }})
 return a=>{for(const m of mats.values())m.opacity=m.userData.base*a}
}
export function vestuario(root,i){
 const bufanda=pieza(root,new T.TorusGeometry(.122,.04,5,14),[0x803440,0xc29d5e,0x243945][i%3],0,1.445,0)
 bufanda.rotation.x=Math.PI/2
 let paraguas
 return j=>{
  bufanda.visible=j.temp<13
  if(j.lluvia>.15&&i%3&&!paraguas){
   paraguas=new T.Group();root.add(paraguas)
   pieza(paraguas,new T.CylinderGeometry(.013,.013,1,6),0x36302b,.25,1.61,.12)
   const tela=pieza(paraguas,new T.SphereGeometry(.59,12,5,0,Math.PI*2,0,Math.PI/2),[0x83243c,0x2d435f,0x405e59,0x574767][i%4],.15,1.92,.1)
   tela.scale.y=.39
  }
  if(paraguas)paraguas.visible=j.lluvia>.15
 }
}
export function calle(grupo,ruta){
 const visitantes=new Map(),paso=new T.Group(),cortejo=new T.Group()
 grupo.add(cortejo);cortejo.add(paso)
 const caja=(x,y,z,w,h,d,c)=>pieza(paso,new T.BoxGeometry(w,h,d),c,x,y,z)
 // Andas de ensayo. No se representa ninguna talla, insignia ni hábito real.
 for(const l of [-1,1])caja(l*.49,1.36,0,.085,.09,4.7,0x7b4b29)
 caja(0,1.46,0,1.22,.19,2.38,0x452619)
 caja(0,1.59,0,1.25,.075,2.42,0xbd904c)
 caja(0,1.72,0,1.1,.22,2.21,0x681b32)
 caja(0,1.86,0,1.14,.07,2.24,0xc69749)
 for(const x of [-.47,.47])for(const z of [-.97,.97]){
  caja(x,2.07,z,.066,.44,.066,0xb28b46)
  caja(x,2.28,z,.19,.06,.19,0xc19760)
  pieza(paso,new T.CylinderGeometry(.071,.077,.29,6),0xffcf78,x,2.46,z,true)
  caja(x,2.63,z,.2,.05,.2,0xc19760)
 }
 const filas=[]
 function miembro(tipo,s,lado,i){
  const fig=persona(i)
  cortejo.add(fig.root);fig.cuerpo=[...fig.root.children]   // lo que se añade después son útiles: se quedan a la vista con el cuerpo nuevo
  if(tipo==='banda'){
   const bombo=pieza(fig.root,new T.CylinderGeometry(.195,.195,.28,10),0x8e3233,0,.97,.32)
   pieza(fig.root,new T.CylinderGeometry(.202,.202,.028,10),0xe2d6c3,0,1.112,.32)
  }
  if(tipo==='guía'){
   pieza(fig.root,new T.BoxGeometry(.043,2.65,.043),0xd3a466,.27,1.54,.12)
   pieza(fig.root,new T.BoxGeometry(.58,.051,.044),0xd3a466,.27,2.61,.12)
  }
  filas.push({tipo,s,lado,fig})
 }
 miembro('guía',0,0,5)
 for(let lado of [-1,1]){
  for(let i=0;i<3;i++)miembro('fila',2+i*1.6,lado*.6,5)
  for(let i=0;i<4;i++)miembro('portador',7.4+i*1.08,lado*.55,4)
  for(let i=0;i<3;i++)miembro('banda',13+i*1.46,lado*.55,5)
 }
 for(let i=0;i<36;i++){
  const s=6+i*(ruta.largo-12)/36
  const pp=ruta.en(s);if(Math.hypot(pp.x+70.7,pp.z-519.4)<3.4)continue   // sin público dentro de la Porta: el arco mide 2,9 m
  if(anchos[Math.round(s/.4)]>=1.35)miembro('público',s,i%2?1.32:-1.32,1+i%11)
 }
 const foco=new T.Group();grupo.add(foco)
 foco.position.set(-53.46,-1.12,300.72)
 const luces=[0xf83e31,0xffae18,0x28e795].map((c,i)=>pieza(foco,new T.SphereGeometry(.117,10,8),c,0,3.04-i*.24,.19,true))
 function dibujar(j,v,event,dt,visible,cam,tiempo){
  foco.visible=!enlace43.infra;enlace43.infra?.semaforos(j.luzVial);enlace43.infra?.calle44.ver(cam.x,cam.z,Math.round(cam.v/4)*4,cam.v<40)   // el poste genérico deja paso a los semáforos modelados
  luces.forEach((m,i)=>m.visible=i===(j.luzVial==='verde'?2:j.luzVial==='ámbar'?1:0))
  for(const a of v.lista){
   let m=visitantes.get(a.id)
   if(!a.alpha||!visible(a.p,2)||cam.v>135){if(m)m.root.visible=false;continue}
   if(!m){
    m=persona(1+(a.id+3)%11);m.fundido=fundir(m.root);grupo.add(m.root)
    m.root.userData.visita={rol:a.sitio==='mercado'?'comerciante':a.id%2?'cofrade':'visitante',sitio:a.sitio}
    visitantes.set(a.id,m)
   }
   if(a.alpha>.5&&cuerpo44(m.n44??={id:9100+a.id,nombre:'',edad:24+a.id*13%58},a.p,a.giro,a.estado==='espera'?0:1.04)){m.root.visible=false;continue}
   m.root.visible=true;m.fundido(a.alpha);m.root.position.copy(a.p)
   m.root.userData.visita.v=a.estado==='espera'?0:1.04
   m.animar(dt,m.root.userData.visita.v,a.giro,tiempo)
  }
  cortejo.visible=!!event?.activa&&cam.v<320
  if(!cortejo.visible)return
  const {metros,t,parada}=event,centro=metros-9
  const p=ruta.en(centro)
  paso.visible=centro>0&&centro<ruta.largo&&visible(p,4)
  if(paso.visible){
   paso.position.set(p.x,p.y+.025*Math.sin(metros*5),p.z)
   paso.rotation.set(0,p.giro,.018*Math.sin(metros*3),'YXZ')
   paso.scale.x=Math.max(.65,Math.min(1,anchos[Math.round(centro/.4)]/.62))
  }
  for(const {fig,s,lado,tipo} of filas){
   const publico=tipo==='público'
   const d=publico?s:metros-s,formando=!publico&&t<22
   const a=formando?Math.max(0,18-s):d
   const w=Math.min(Math.abs(lado),anchos[Math.round(a/.4)]??0)
   const b=ruta.en(a,Math.sign(lado)*w)
   const listo=publico?t>5+8*s/ruta.largo&&metros<s+40:t>3+s*.8&&d<ruta.largo
   fig.root.visible=listo&&visible(b,2)
   if(!fig.root.visible)continue
   if(formando){
    const u=acotar((t-3-s*.8)/5)
    const c=ruta.en(0,lado)
    b.x=c.x+(b.x-c.x)*u;b.y=c.y+(b.y-c.y)*u;b.z=c.z+(b.z-c.z)*u
   }
   const mira=b.giro-(publico?Math.sign(lado)*Math.PI/2:0)
   const con48=cuerpo44(fig.n44??={id:9300+Math.round(s*7)+(lado>0?500:0),nombre:publico?'':'Ensayo',edad:publico?8+Math.round(s*17)%72:30+Math.round(s*11)%35,...(CLIP48[tipo]?{__t41:'hombre',clip48:CLIP48[tipo](lado)}:{})},b,mira,publico||parada||formando?0:.94)
   for(const o of fig.root.children)if(fig.cuerpo.includes(o)||o.name==='Silueta')o.visible=!con48
   fig.root.position.copy(b);if(con48){fig.root.rotation.set(0,mira,0);if(publico||tipo==='fila'||tipo==='portador')fig.root.visible=false;continue}
   fig.animar(dt,publico||parada||formando?0:.94,mira,tiempo,true)
  }
 }
 return {dibujar,modelo:paso}
}
export {fundir}
