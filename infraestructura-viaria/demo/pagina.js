import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {infraestructura} from '../integracion/infraestructura.js'
const $=s=>document.querySelector(s),D=window.DATOS,bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer
const cat=D.catalogo,lienzo=$('canvas'),r=new T.WebGLRenderer({canvas:lienzo,antialias:true,preserveDrawingBuffer:!!window.PRUEBA})
r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.NoToneMapping
const esc=new T.Scene();esc.background=new T.Color(0xc9d6da);esc.fog=new T.Fog(0xc9d6da,500,1500)
const cam=new T.PerspectiveCamera(38,1,.3,3000),con=new OrbitControls(cam,lienzo);con.maxPolarAngle=1.5;con.enableDamping=true;con.zoomToCursor=true
esc.add(new T.HemisphereLight(0xffffff,0xa8a294,1.7));const sol=new T.DirectionalLight(0xfffaf0,1.7);sol.position.set(-300,420,-120);esc.add(sol)
const malla=(p,m)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(bin(p.pos)),3));if(p.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(bin(p.uv)),2));if(p.idx)g.setIndex(new T.BufferAttribute(new Uint32Array(bin(p.idx)),1));g.computeVertexNormals();return new T.Mesh(g,m)}
const suelo=y=>y
const tex=new T.TextureLoader().load(D.foto,()=>pintar());tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
const foto=malla(D.terreno,new T.MeshBasicMaterial({map:tex,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:4}));foto.position.y=-.02;esc.add(foto)
const juego=new T.Group();juego.visible=false;esc.add(juego)
const base=malla(D.terreno,new T.MeshLambertMaterial({color:0x8d9a78}));base.position.y=-.35;juego.add(base)
const COL={asfalto:0x55595e,parking:0x77787a,acera:0xcbbfac,borde:0xded6c4,verde:0x85975d,muelle:0xc7bca9,paseo:0xc6b9a6,rua:0xb8ab98,praza:0xc9baa2,grada:0xb7a992,jardin:0x7d925c,patio:0xb3a99b,zona:0x8aa06a,prado:0x8aa06a,pintura:0x55595e,plazas:0x77787a}
for(const [k,p] of Object.entries(D.juego))juego.add(malla(p,new T.MeshLambertMaterial({color:COL[k]??0x999999,side:T.DoubleSide})))
const I=await infraestructura({catalogo:cat,abrir:async u=>bin(D.glb[u]),mobiliarioExistente:false});esc.add(I.raiz)
// En la foto no hay escalón de acera: las piezas y marcas se dibujan un poco elevadas para que no las tape la imagen
let modo='foto';const capaPend=new T.Group();capaPend.visible=false;esc.add(capaPend)
for(const q of cat.senales_pendientes){const n='SENAL_'+q.codigo.replace('-','');const o=(await I.modelo(n)).clone(true);o.position.set(q.juego[0],q.juego[1]+.1,q.juego[2]);o.rotation.y=q.giro;o.userData.catalogo=q;o.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.transparent=true;m.material.opacity=.55}});capaPend.add(o)}
// Señalador del elemento elegido
const aro=new T.Mesh(new T.RingGeometry(1.6,2,40).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xe8452c,depthTest:false,transparent:true}));aro.visible=false;aro.renderOrder=9;esc.add(aro)
const todo=['pasos','sendas','detencion','simbolos','cebreados','zigzag','plazas','mobiliario','zonas_sin_plazas'].flatMap(k=>cat[k]).filter(q=>q.id[0]!=='O').concat(cat.semaforos.flatMap(s=>s.cabezas.map(c=>({...c,certeza:c.certeza_posicion,nombre:s.nombre}))))
const NOM={paso_peatones:'Paso de peatones',senda_pintada:'Senda peatonal pintada',linea_detencion:'Línea de detención',linea_ceda:'Línea de ceda el paso',marca_recto:'Flecha recta',marca_ceda:'Triángulo de ceda el paso',marca_izquierda:'Flecha a la izquierda',marca_derecha:'Flecha a la derecha',marca_recto_derecha:'Flecha recta y derecha',plaza_turismo:'Plaza de aparcamiento',plaza_pmr:'Plaza PMR',plaza_motocicleta:'Plaza estrecha (posible moto)',marca_STOP:'STOP pintado',plaza_reservada:'Plaza reservada',plaza_carga_descarga:'Carga y descarga',farola:'Farola',contenedor:'Contenedor',registro:'Registro',semaforo_vehiculo:'Semáforo de vehículos',semaforo_peaton:'Semáforo de peatones',cebreado_blanco:'Zona cebreada',cebreado_amarillo:'Cebreado amarillo',zigzag_amarillo:'Zigzag amarillo',aparcamiento_sin_marcas:'Aparcamiento sin marcas'}
const CERT={A:'medido en la ortofoto',B:'existe; geometría en parte deducida',C:'indicio sin confirmar'}
function ficha(q){aro.visible=!!q;$('#ficha').hidden=!q;if(!q)return;aro.position.set(q.juego[0],q.juego[1]+.5,q.juego[2])
 const f=[['Certeza',`${q.certeza} · ${CERT[q.certeza]}`],q.celda&&['Cuadrícula',q.celda],q.largo&&['Medidas',`${q.largo.toLocaleString('es')} × ${(q.ancho??0).toLocaleString('es')} m`],q.carril?.nombre&&['Vía',q.carril.nombre],q.lectura&&['Leído de',q.lectura],q.plaza_astra&&['Plaza de Astra',q.plaza_astra.id],['UTM 29N',q.utm.map(v=>v.toFixed(1)).join(' · ')]].filter(Boolean)
 $('#ficha').innerHTML=`<b>${q.id}</b><h2>${NOM[q.tipo]??q.tipo}</h2>${q.nombre?`<p>${q.nombre}</p>`:''}<dl>${f.map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>${q.nota?`<p class=nota>${q.nota}</p>`:''}`}
const rayo=new T.Raycaster();let ini
lienzo.addEventListener('pointerdown',e=>ini=[e.clientX,e.clientY]);lienzo.addEventListener('pointerup',e=>{if(!ini||Math.hypot(e.clientX-ini[0],e.clientY-ini[1])>5)return
 rayo.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);const h=rayo.intersectObject(foto)[0];if(!h)return ficha()
 let m,d=4;for(const q of todo){const k=Math.hypot(q.juego[0]-h.point.x,q.juego[2]-h.point.z)-(q.tipo==='paso_peatones'?1.5:0);if(k<d){d=k;m=q}}ficha(m)})
const VISTAS={'Muelle':[20,455,120,.9,.75],'Estación':[142,525,80,.9,.8],'Glorieta de la estación':[178,565,85,2.6,.8],'Ponte da Misericordia':[-56,290,62,2.4,.95],'Cruz Roja':[-20,215,78,.6,.8],'Glorieta da Misericordia':[-62,18,95,-.6,.8],'Jardines de Noriega Varela':[-215,520,100,.6,.8],'Praza de Lugo':[-322,592,85,2.2,.8],'San Francisco':[108,716,75,2.8,.8],'Benito Galcerán':[190,700,85,2.8,.8],'Todo el mapa':[-40,400,900,0,.35]}
function ir(v){const [x,z,d,a,p]=Array.isArray(v)?v:VISTAS[v];con.target.set(x,-.5,z);cam.position.set(x+d*Math.sin(p)*Math.sin(a),d*Math.cos(p),z+d*Math.sin(p)*Math.cos(a));con.update();pintar()}
let pend=0;const pintar=()=>{if(!pend)pend=requestAnimationFrame(()=>{pend=0;const m=con.update();r.render(esc,cam);if(m)pintar()})}
con.addEventListener('change',pintar)
const talla=()=>{r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();pintar()};addEventListener('resize',talla)
$('#vistas').innerHTML=Object.keys(VISTAS).map(v=>`<option>${v}</option>`).join('');$('#vistas').onchange=e=>ir(e.target.value)
function fondo(m){modo=m;foto.visible=m==='foto';juego.visible=m==='juego';I.raiz.position.y=m==='foto'?.06:0;document.querySelectorAll('[data-fondo]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.fondo===m));pintar()}
document.querySelectorAll('[data-fondo]').forEach(b=>b.onclick=()=>fondo(b.dataset.fondo))
$('#capa').onchange=e=>{I.raiz.visible=e.target.checked;pintar()};$('#pend').onchange=e=>{capaPend.visible=e.target.checked;pintar()}
// Luces: control manual, sin ciclo automático (las fases reales no están verificadas)
$('#luces').innerHTML=cat.semaforos.map(s=>`<fieldset><legend>${s.nombre}</legend>${s.cabezas.map(c=>`<div><span>${c.id.slice(5)} ${c.tipo==='semaforo_peaton'?'peatones':'vehículos'}</span>${(c.tipo==='semaforo_peaton'?['rojo','verde']:['rojo','ambar','verde']).map(k=>`<button data-s="${c.id}" data-e="${k}" class="${k}" aria-label="${c.id} ${k}"></button>`).join('')}</div>`).join('')}</fieldset>`).join('')
const luz=(id,e)=>{I.estado(id,e);document.querySelectorAll(`[data-s="${id}"]`).forEach(b=>b.setAttribute('aria-pressed',b.dataset.e===e));pintar()}
$('#luces').onclick=e=>{const b=e.target.closest('button');if(b)luz(b.dataset.s,b.dataset.e)}
for(const s of cat.semaforos)for(const c of s.cabezas)luz(c.id,c.tipo==='semaforo_peaton'?'rojo':'verde')
$('#cuenta').textContent=`${cat.pasos.length} pasos · ${cat.plazas.length} plazas · ${cat.semaforos.length} cruces con semáforo`
talla();fondo('foto');ir('Muelle');$('#carga').remove();Object.assign(window,{ir,fondo,luz,I,esc,cam,con,r,T,cat,capaPend,listo:true,dibuja:()=>{con.update();r.render(esc,cam)}})
