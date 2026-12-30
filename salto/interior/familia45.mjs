// Familia del presidente. Los familiares son vecinos del censo (ficticios) que viven en la misma casa: salen, trabajan, pasean y vuelven con
// la simulación de siempre; cuando están dentro, siguen aquí su rutina. Sin three.js. Nombres, parentesco, rostro y ropa se pueden cambiar.
export const PARENTESCOS={pareja:'Pareja',hija:'Hija',hijo:'Hijo',abuela:'Madre'}
const PLAZAS=[['pareja',n=>n.edad>=30&&n.edad<=58],['hija',n=>n.edad>=14&&n.edad<=19],['hijo',n=>n.edad<13],['abuela',n=>n.edad>=66]]
const DEFECTO={pareja:['mujer','23','07','Lucía'],hija:['adolescente','37','11','Noa'],hijo:['nino','38','12','Xoel'],abuela:['mayora','33','10','Carme']}
const CUARTO={pareja:['cama',1,2.45,3.44,1],hija:['cama',1,9.15,3.12,0],hijo:['cama',1,1.05,7.6,0],abuela:['cama',1,8.75,9.02,0]}
export const CUARTOS={pareja:'Dormitorio principal',hija:'Tercer dormitorio',hijo:'Dormitorio de los hijos',abuela:'Estudio e invitados'}
/** Elige una vez a los familiares entre los vecinos y los empadrona en la casa. Después solo mantiene sus datos. */
export function empadronar(gente,u,casa,apellidos=''){
 const F=u.familia45??={v:1,miembros:[]},por=new Map(gente.map(n=>[n.id,n]))
 if(!F.miembros.length){
  const usados=new Set(),propio=(apellidos||'').trim().split(/\s+/).filter(Boolean),ap=propio[0]||'Insua';let otro='Rego'
  for(const [par,vale] of PLAZAS){
   // El censo tiene pocos menores: si falta esa edad, se toma al vecino libre más próximo y se le da la edad del papel
   const libres=gente.filter(n=>!usados.has(n.id)&&n.id!==1&&n.rol!=='turista'&&!n.conductor&&!n.dentro&&n.puerta==null&&n.asiento==null&&!n.pareja&&!gente.some(b=>b.pareja===n.id)&&n.grupo!=='deporte')
   const n=libres.find(vale)??libres.at(-1);if(!n)continue;usados.add(n.id)
   const [talla,cara,ropa,nombre]=DEFECTO[par],edad={pareja:44,hija:16,hijo:9,abuela:71}[par]
   if(par==='pareja')otro=n.nombre.split(' ')[1]||otro   // la pareja conserva su apellido; los hijos llevan los dos
   F.miembros.push({n:n.id,par,nombre:`${nombre} ${par==='pareja'?otro:par==='abuela'?ap:ap+' '+otro}`,edad,talla,cara,ropa})
  }
 }
 casa.capacidad=1+F.miembros.length
 for(const m of F.miembros){
  const n=por.get(m.n);if(!n)continue
  n.nombre=m.nombre;n.edad=m.edad;n.familia=u.familia;n.familiar45=m.par
  if(n.hogar!==casa.id){n.hogar=casa.id;n.casa=casa.q.id}
  if(!casa.residentes.includes(n.id)){casa.residentes.push(n.id)
   // Al formar el hogar ya están en casa, como el resto del censo al empezar
   Object.assign(n,{nodo:n.casa,dentro:'casa',fase:'libre',actividad:'casa',meta:null,ruta:[],indice:0,v:0,social:false,puerta:null,espera:3,estado:'En casa',acceso:null});n.a.punto={x:casa.x,y:casa.q.y,z:casa.z}}
  if(m.edad<19){n.ocupacion='Estudiante'}else if(m.edad>=66)n.ocupacion='Jubilación'
  u.relaciones[n.id]??={valor:80,veces:12,ultimo:0};n.relaciones[u.id]??={valor:80,veces:12,ultimo:0};u.mundo.contactos[n.id]??={nombre:m.nombre,veces:12,reciente:{},presentado:true};u.mundo.contactos[n.id].nombre=m.nombre
 }
 return F
}
export function editar(gente,u,id,cambios){
 const m=u.familia45?.miembros.find(m=>m.n===id);if(!m)return null
 for(const k of ['nombre','par','cara','ropa','talla','edad'])if(cambios[k]!=null)m[k]=k==='edad'?Math.max(3,Math.min(95,Math.round(+cambios[k])||m.edad)):String(cambios[k]).slice(0,48)
 const n=gente.find(n=>n.id===id);if(n){n.nombre=m.nombre;n.edad=m.edad;n.familiar45=m.par}if(u.mundo.contactos[id])u.mundo.contactos[id].nombre=m.nombre;return m
}
export function validarFamilia(f){
 if(f==null)return
 if(f.v!==1||!Array.isArray(f.miembros)||f.miembros.length>6||!f.miembros.every(m=>Number.isSafeInteger(m.n)&&m.n>0&&PARENTESCOS[m.par]&&typeof m.nombre==='string'&&m.nombre.length<=60&&Number.isFinite(m.edad)&&/^\d\d$/.test(m.cara)&&/^\d\d$/.test(m.ropa)&&/^[a-z]+$/.test(m.talla)))throw Error('Familia inválida')
}
/** ¿Toca estar en casa? Cada uno tiene su salida del día: trabajo, clase, compra o paseo. */
export function enCasa45(par,h,finde=false,lluvia=0){
 if(lluvia>.75)return true
 const L=finde?{pareja:[[11.5,13]],hija:[[17,20.3]],hijo:[[17,19.2]],abuela:[[12,13]]}:{pareja:[[8.8,13.1],[18,19.4]],hija:[[8.4,13.9],[18.5,20.6]],hijo:[[8.7,13.8]],abuela:[[10.8,12.6]]}
 return !L[par]?.some(([a,b])=>h>=a&&h<b)
}
const azar=(a,b)=>{const v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)}
// Actividad: {sitio:[tipo,planta,x,y], clip o clips, juntos}. tipo «pie»: de pie en ese punto mirando a m.
const S=(tipo,p,x,y,clip,o={})=>({tipo,p,x,y,clip,...o})
const COMER=['comer_sentado','beber_sentado','sentado_hablando','comer_sentado']
const MESA={pareja:[1.63,7.75],hija:[3.07,7.07],hijo:[1.63,7.07],abuela:[3.07,7.75]}
/** Qué hace un familiar en casa a una hora. hora en 0–24; dia: ordinal para variar; finde: sábado, domingo o festivo. */
export function rutina(par,hora,dia=0,finde=false){
 const h=hora,z=k=>azar(dia*7+k,par.length*3+par.charCodeAt(1)),dormir=()=>{const c=CUARTO[par];return S('cama',c[1],c[2],c[3],par==='hijo'?'dormir_de_lado':'dormir_boca_arriba',{plaza:c[4],id:'dormir',n:'Durmiendo'})}
 const comer=()=>S('silla',0,...MESA[par],COMER,{id:'comer',n:'A la mesa'}),aseo=()=>par==='pareja'?S('pie',1,3.45,5.5,'fregar_platos',{m:[3.45,6.2],id:'aseo',n:'En el baño'}):S('pie',1,8.62,5.3,par==='hijo'?'espera':'fregar_platos',{m:[8.62,6],id:'aseo',n:'En el baño'})
 const levanta={pareja:7,hija:7.4,hijo:7.7,abuela:8.2}[par]+(finde?1.6:0),acuesta={pareja:23.7,hija:23.2,hijo:21.9,abuela:22.8}[par]
 if(h<levanta||h>=acuesta)return dormir()
 if(h<levanta+.35)return aseo()
 if(h<levanta+1&&h<10.3)return S('taburete',0,8.39,6.33+['pareja','hija','hijo','abuela'].indexOf(par)%3*.62,'beber_sentado',{id:'desayuno',n:'Desayunando'})
 if(h>=13.2&&h<14&&par==='pareja')return S('pie',0,10.42,6.75,['remover_olla','cortar'],{m:[11.2,6.75],id:'cocinar',n:'Cocinando'})
 if(h>=14&&h<14.8)return comer()
 if(h>=14.8&&h<15.1&&par==='pareja')return S('pie',0,8.12,9.25,'fregar_platos',{m:[8.12,10],id:'fregar',n:'Fregando los platos'})
 if(h>=20.3&&h<21&&par==='abuela')return S('pie',0,10.42,6.75,'remover_olla',{m:[11.2,6.75],id:'cocinar',n:'Preparando la cena'})
 if(h>=21&&h<21.8)return comer()
 if(h>=21.8&&h<22.05&&par==='hija')return S('pie',0,8.12,9.25,'fregar_platos',{m:[8.12,10],id:'fregar',n:'Fregando los platos'})
 const t=Math.floor(h*1.25),k=z(t)
 const L={
  pareja:[S('sofa',0,3.72,3.05,'leer_sentado',{id:'leer',n:'Leyendo'}),S('oficina',0,9.25,3.12,'sentado',{id:'despacho',n:'Ordenando papeles'}),S('sofa',0,3.72,2.4,'sentado_hablando',{id:'charla',n:'Charlando en el salón'}),S('butaca',1,3.05,.86,'leer_sentado',{id:'leer',n:'Leyendo en el dormitorio'})],
  hija:[S('sofa',0,2.30,4.62,'movil_sentado',{id:'movil',n:'Con el móvil'}),S('butaca',1,10.55,9.35,'leer_sentado',{id:'leer',n:'Leyendo en el estudio'}),S('sofa',0,2.0,4.62,'sentado_hablando',{id:'charla',n:'Charlando en el salón'})],
  hijo:[S('silla',1,3.86,9.10,'estudiar',{id:'estudiar',n:'Haciendo los deberes'}),S('sofa',0,2.7,4.62,'sentado_mirando',{id:'jugar',n:'En el salón'}),S('pie',1,2.35,8.0,'espera_b',{m:[1.2,8],id:'jugar',n:'Jugando en su cuarto'})],
  abuela:[S('butaca',0,1.75,1.38,'leer_sentado',{id:'leer',n:'Leyendo junto a la ventana'}),S('sofa',0,3.72,3.7,'sentado_hablando',{id:'charla',n:'Charlando en el salón'}),S('pie',0,1.35,3.0,'escuchar_manos_atras',{m:[.3,3.05],id:'fuego',n:'Junto a la chimenea'})]}[par]
 return L[Math.floor(k*L.length)%L.length]
}
