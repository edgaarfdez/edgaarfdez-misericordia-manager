// Objetos de prueba para comprobar agarres y contactos en el laboratorio. Formas neutras: NO reproducen patrimonio de la Cofradía.
import * as T from 'three'
import {HACER as H1, UTILES} from '../../01-movimiento-humano/juego/utiles-prueba.js'
const M=(c,r=.75,m=0,x={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...x}),mad=M(0x6f4d33),met=M(0xb4b9bd,.35,.8),neg=M(0x1d1e22,.6),bla=M(0xece7db),roj=M(0x9c2b30),azu=M(0x3b5c7c),gri=M(0x92979b),ver=M(0x4f7350),lat=M(0xc79a3f,.35,.75)
const o=(g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.rotation.set(rx,ry,rz);q.castShadow=q.receiveShadow=true;return q},caja=(...a)=>new T.BoxGeometry(...a),cil=(a,b,h,n=14)=>new T.CylinderGeometry(a,b,h,n),G=(...a)=>{const g=new T.Group();g.add(...a);return g},P=Math.PI
const rueda=(r,g=.02)=>G(o(new T.TorusGeometry(r,g,8,30),neg,0,0,0,0,P/2),o(cil(.03,.03,.07,10),met,0,0,0,0,0,P/2),...[0,1,2,3,4,5].map(i=>o(cil(.003,.003,r*2,4),met,0,0,0,i*P/6)))
export const HACER={...H1,
 paraguas:()=>G(o(cil(.008,.008,.98,8),met,0,.36,0),o(new T.SphereGeometry(.56,20,8,0,P*2,0,P*.40),M(0x26364e,.8,0,{side:T.DoubleSide}),0,.36,0),o(new T.TorusGeometry(.03,.009,8,14,P),mad,0,-.13,.03,0,P/2,P)),
 bandeja:()=>G(o(cil(.19,.18,.012,26),met,0,0,.02,P/2),o(cil(.035,.028,.09,14),bla,.05,.05,.07,P/2),o(cil(.03,.026,.12,14),M(0xcfe3ea,.1,0,{transparent:true,opacity:.6}),-.06,-.03,.085,P/2)),
 bandejaH:()=>{const g=new T.Group(),b=HACER.bandeja();b.rotation.x=-P/2;g.add(b);return g},
 movilH:()=>G(o(caja(.148,.072,.009),neg)),
 libro:()=>G(o(caja(.15,.215,.012),bla,-.072,0,.004,0,.22),o(caja(.15,.215,.012),bla,.072,0,.004,0,-.22),o(caja(.31,.23,.006),roj,0,0,-.012)),
 cuaderno:()=>G(o(caja(.21,.008,.29),bla)),boli:()=>G(o(cil(.004,.004,.14,8),azu)),
 taza:()=>G(o(cil(.034,.026,.060,16),bla),o(new T.TorusGeometry(.017,.004,6,12),bla,.04,0,0)),
 cuchara:()=>G(o(cil(.007,.007,.30,8),mad,0,-.06,0),o(new T.SphereGeometry(.028,10,8).scale(1,1.3,.4),mad,0,-.22,0)),
 cuchillo2:()=>G(o(cil(.011,.011,.11,8),neg),o(caja(.003,.17,.032),met,0,-.14,.006)),
 trapo:()=>G(o(caja(.16,.02,.13),azu)),
 fregona:()=>G(o(cil(.012,.012,1.30),azu,0,-.20,0),o(cil(.03,.10,.16,14),bla,0,-.90,0)),
 rastrillo:()=>G(o(cil(.013,.013,1.45),mad,0,-.25,0),o(caja(.40,.03,.03),met,0,-.97,0),...[-3,-2,-1,0,1,2,3].map(i=>o(cil(.004,.004,.08,5),met,i*.06,-1.0,0))),
 brocha:()=>G(o(cil(.011,.011,.22,8),mad),o(caja(.09,.09,.02),bla,0,.15,0)),
 regadera:()=>G(o(cil(.085,.095,.20,18),ver,0,-.17,.0),o(new T.TorusGeometry(.075,.009,8,18,P),ver,0,-.07,0,0,P/2),o(cil(.012,.016,.28,8),ver,0,-.14,.19,.95)),
 balon:()=>G(o(new T.SphereGeometry(.11,20,14),M(0xf1efe8,.5)),...[[0,1,0],[0,-1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]].map(([x,y,z])=>o(new T.SphereGeometry(.045,8,6),neg,x*.072,y*.072,z*.072))),
 vela:()=>G(o(cil(.007,.007,.20,8),bla,0,.08,0),o(new T.SphereGeometry(.009,8,8).scale(1,1.9,1),new T.MeshBasicMaterial({color:0xffc56b}),0,.195,0)),
 ramo:()=>G(o(new T.ConeGeometry(.055,.24,12),ver,0,-.03,0,P),...[...Array(11)].map((_,i)=>o(new T.SphereGeometry(.030,8,6),i%3?M(0xe9e6de):roj,Math.cos(i*2.4)*.055*Math.sqrt(i/11),.11+.02*(i%2),Math.sin(i*2.4)*.055*Math.sqrt(i/11)))),
 billete:()=>G(o(caja(.055,.085,.002),azu,0,.03,0)),
 rosario:()=>G(o(new T.TorusGeometry(.05,.0045,6,26).scale(1,1.6,1),neg,0,-.08,0),o(caja(.004,.035,.004),met,0,-.18,0),o(caja(.02,.004,.004),met,0,-.175,0)),
 sombrero:()=>G(o(cil(.155,.155,.008,26),M(0x4a4038)),o(cil(.095,.105,.10,22),M(0x4a4038),0,.05,0)),
 caja_mini:()=>G(o(caja(.10,.15,.05),roj),o(caja(.08,.05,.052),bla,0,.02,0)),
 correa:()=>G(o(cil(.004,.004,1.15,5),roj,.0,-.32,.42,-.95)),
 carrito:()=>G(o(cil(.014,.014,.50,10),neg,0,0,0,0,0,P/2),o(caja(.44,.36,.62),M(0x9aa3aa,.4,.6,{wireframe:true}),0,-.28,.36),...[[-.18,.1],[.18,.1],[-.18,.62],[.18,.62]].map(([x,z])=>o(cil(.05,.05,.03,12),neg,x,-.95,z,0,0,P/2)),o(cil(.012,.012,.55,8),met,-.2,-.66,.12),o(cil(.012,.012,.55,8),met,.2,-.66,.12)),
 bici(b){const g=new T.Group(),R=.335,xs=b.sillin,mn=b.manillar,pe=b.pedalier,tubo=(a,c,r=.016,m=roj)=>{const A=new T.Vector3(...a),C=new T.Vector3(...c),q=o(cil(r,r,A.distanceTo(C),10),m);q.position.copy(A).lerp(C,.5);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),C.clone().sub(A).normalize());return q},zt=pe[2]-.43,zd=pe[2]+.60,d=[0,mn[1]-.10,mn[2]+.02],s=[0,xs[1]-.12,xs[2]+.01]
  for(const z of [zt,zd]){const r=rueda(R);r.name='rueda';r.position.set(0,R,z);g.add(r)}
  g.add(tubo(pe,s),tubo(s,[0,d[1]-.06,d[2]-.01]),tubo(pe,[0,d[1]-.12,d[2]]),tubo(pe,[0,R,zt],.011),tubo(s,[0,R,zt],.011),tubo([0,d[1],d[2]],[0,R,zd],.014),tubo(s,[0,xs[1]-.03,xs[2]],.012,met),tubo([0,d[1],d[2]],[0,mn[1],mn[2]],.012,met),o(cil(.013,.013,mn[0]*2,10),met,0,mn[1],mn[2],0,0,P/2),o(caja(.15,.05,.25),neg,0,xs[1]-.025,xs[2]+.02));const k=new T.Group();k.name='bielas';k.position.set(0,pe[1],pe[2]);for(const e of [1,-1])k.add(o(caja(.018,.17,.026),met,e*.075,e*.085,0),o(caja(.09,.02,.09),neg,e*.125,e*.17,0));g.add(k);return g},
 moto(b){const g=new T.Group(),R=.29,mn=b.manillar,as=b.sillin;for(const z of [as[2]-.50,mn[2]+.28]){const r=G(o(new T.TorusGeometry(R-.06,.06,10,26),neg,0,0,0,0,P/2),o(cil(.12,.12,.08,16),met,0,0,0,0,0,P/2));r.name='rueda';r.position.set(0,R,z);g.add(r)}
  g.add(o(caja(.27,.12,.72),neg,0,as[1]-.06,as[2]-.12),o(caja(.25,.38,.55),azu,0,as[1]-.30,as[2]-.10),o(caja(.30,.05,.42),gri,0,b.estribo[1]-.03,b.estribo[2]),o(caja(.34,.62,.07),azu,0,.66,mn[2]+.10,-.18),o(cil(.013,.013,mn[0]*2+.08,10),neg,0,mn[1],mn[2],0,0,P/2),o(caja(.16,.12,.08),neg,0,mn[1]+.02,mn[2]+.07));return g},
}
const VIEJOS=new Set(['vaso_r','movil_r','movil_oreja_r','bolsa_r','cubiertos','bocadillo','escoba','caja','cirio','cruz','farol','estandarte','varal','corneta','clarinete','baston','baston_r','tambor','bombo','platillos','gaita','cama','volante'])
const MANO={paraguas:'paraguas',bandeja:'bandeja',correa:'correa',libro:'libro',boli:'boli',taza:'taza',cuchara:'cuchara',cuchillo:'cuchillo2',trapo:'trapo',brocha:'brocha',regadera:'regadera',vela:'vela',ramo:'ramo',billete:'billete',rosario:'rosario',balon:'balon',sombrero:'sombrero'}
/** Coloca en `raiz` (sitio y giro del personaje) y en `fig` (su esqueleto) los objetos y muebles que pide la ficha. Devuelve cómo moverlos con el tiempo. */
export function vestir(raiz,fig,f,t=0){
 const b=n=>fig.getObjectByName(n),pon=(n,x)=>{b(n)?.add(x);return x},mundo=x=>{raiz.add(x);return x},cada=[]
 const ev=(k,t)=>{const v=f[k];return v[Math.min(v.length-1,Math.max(0,Math.floor(t*30)))]}
 for(const u of [].concat(f.util||[])){
  if(VIEJOS.has(u))UTILES(fig,u,1,{});else{
   const [k,l]=u.split('_');if(u==='bolsas'){pon('ancla_mano_l',HACER.bolsa()).rotation.z=P;pon('ancla_mano_r',HACER.bolsa())}else if(MANO[k]&&(l==='l'||l==='r'))pon('ancla_mano_'+l,HACER[MANO[k]]());
   else if(u==='movil_foto')pon('objeto',HACER.movilH());else if(u==='carrito'){const c=mundo(HACER.carrito()),m=f.manillar;c.position.set(...m)}
   else if((u==='bici'||u==='moto')&&f.bici){const c=mundo(HACER[u](f.bici)),K=c.getObjectByName('bielas');if(K)cada.push(t=>{K.rotation.x=(f.bici.fase??0)+(f.bici.gira?t/f.duracion_s*P*2:0)})}
   else if(u==='balon'){const c=mundo(HACER.balon());cada.push(t=>c.position.set(...(f.balon?ev('balon',t):[0,.11,.5])))}
   else if(HACER[u])pon('objeto',HACER[u]())}}
 if(f.asiento)mundo(HACER.silla(f.asiento));if(f.mesa)mundo(o(caja(1.1,.035,.62),bla,0,f.mesa-.018,.24+(f.mesa_z||0)))
 if(f.barandilla_z){mundo(o(cil(.022,.022,1.6,12),neg,0,f.alto,f.barandilla_z,0,0,P/2));for(const x of [-.75,0,.75])mundo(o(cil(.012,.012,f.alto,8),neg,x,f.alto/2,f.barandilla_z))}
 if(f.pared_lateral)mundo(o(caja(.08,2,1.2),gri,f.pared_lateral+.04,1,0));if(f.pared_atras)mundo(o(caja(1.4,2,.08),gri,0,1,-f.pared_atras-.04))
 if(f.mostrador)mundo(o(caja(1.3,f.mostrador[0],.5),mad,0,f.mostrador[0]/2,f.mostrador[1]+.25));if(f.plano)mundo(o(caja(1.2,1.6,.03),M(0xcfe0e6,.2,0,{transparent:true,opacity:.5}),0,1.25,f.plano+.02))
 if(f.contacto)for(const c of [].concat(f.contacto[0]?.length?f.contacto:[f.contacto]))mundo(o(new T.SphereGeometry(.018,10,8),new T.MeshBasicMaterial({color:0xff7a1a}),...c))
 if(f.barra)mundo(o(cil(.017,.017,2.1),met,f.barra[0],1.05,f.barra[2]))
 if(f.borde_z){const s=f.raiz_final?.y<0?-1:1;mundo(o(caja(1.6,.3,3),gri,0,(s>0?f.alto:0)-.15,f.borde_z+(s>0?1.5:-1.5)))}
 for(const c of cada)c(t);return t=>{for(const c of cada)c(t)}}
