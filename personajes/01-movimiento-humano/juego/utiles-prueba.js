// Útiles y mobiliario de referencia para comprobar agarres. Son formas neutras: NO reproducen patrimonio de la Cofradía.
import * as T from 'three'
const M=(c,r=.7,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m})
const mad=M(0x6b4a30),met=M(0xb9bcc0,.35,.8),neg=M(0x1b1c20,.6),bla=M(0xe9e4d8),lat=M(0xc79a3f,.35,.75),roj=M(0x8c1f2b,.8),vid=new T.MeshStandardMaterial({color:0xcfe3ea,roughness:.1,transparent:true,opacity:.55}),gri=M(0x8d9196,.8),pan=M(0xc88f4e,.9),cera=M(0xa8202b,.5)
const m=(g,mt,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(g,mt);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;return o}
const caja=(w,h,d)=>new T.BoxGeometry(w,h,d),cil=(a,b,h,n=14)=>new T.CylinderGeometry(a,b,h,n)
const G=(...o)=>{const g=new T.Group();g.add(...o);return g}
export const HACER={
 vaso:()=>G(m(cil(.034,.028,.115,16),vid)),
 movil:()=>G(m(caja(.072,.148,.009),neg,0,0,0),m(caja(.064,.136,.002),new T.MeshStandardMaterial({color:0x5f86a8,emissive:0x3a5a74}),0,0,.0055)),
 bolsa:()=>{const g=G(m(caja(.012,.012,.10),neg),m(caja(.012,.16,.012),neg,0,-.08,.045),m(caja(.012,.16,.012),neg,0,-.08,-.045),m(caja(.14,.30,.30),bla,0,-.30,0));g.rotation.z=-Math.PI/2;return G(g)},
 cuchillo:()=>G(m(caja(.012,.20,.004),met,0,-.03,0)),
 bocadillo:()=>G(m(new T.CapsuleGeometry(.033,.15,6,12),pan,0,0,0,0,0,Math.PI/2)),
 escoba:()=>G(m(cil(.013,.013,1.35),mad,0,-.18,0),m(caja(.34,.09,.07),roj,0,-.88,0)),
 caja:()=>G(m(caja(.40,.27,.30),pan)),
 baston:()=>G(m(cil(.011,.009,.86),mad,0,-.43,0),m(cil(.013,.013,.13),mad,0,.0,0,Math.PI/2)),
 cirio:()=>G(m(cil(.022,.022,1.15,8),cera,0,.12,0),m(new T.SphereGeometry(.016,8,8).scale(1,1.9,1),new T.MeshBasicMaterial({color:0xffc56b}),0,.735,0)),
 cruz:()=>G(m(cil(.022,.022,2.35),mad,0,.10,0),m(caja(.07,.72,.05),mad,0,1.55,0),m(caja(.46,.07,.05),mad,0,1.64,0)),
 farol:()=>G(m(cil(.018,.018,1.75),neg,0,-.02,0),m(cil(.10,.075,.26,6),new T.MeshStandardMaterial({color:0xffe2a8,emissive:0xb07a2a}),0,.98,0),m(new T.ConeGeometry(.12,.14,6),neg,0,1.18,0)),
 estandarte:()=>G(m(cil(.018,.018,2.5),lat,0,.25,0),m(cil(.012,.012,.80),lat,0,1.42,.02,0,0,Math.PI/2),m(caja(.72,1.0,.012),gri,0,.90,.03)),
 varal:()=>G(m(cil(.045,.045,1.5,12),neg,0,0,0,Math.PI/2)),
 baqueta:()=>G(m(cil(.007,.005,.38,8),mad,0,.12,0)),
 maza:()=>G(m(cil(.009,.009,.30,8),mad,0,.10,0),m(new T.SphereGeometry(.042,12,10),bla,0,.26,0)),
 corneta:()=>G(m(cil(.008,.008,.34,10),lat,0,0,.02,Math.PI/2),m(new T.ConeGeometry(.055,.13,18,1,true),new T.MeshStandardMaterial({color:0xc79a3f,metalness:.75,roughness:.35,side:T.DoubleSide}),0,0,.25,-Math.PI/2),m(new T.TorusGeometry(.045,.008,8,20).scale(1,1,2.2),lat,0,-.045,.03,0,Math.PI/2)),
 clarinete:()=>G(m(cil(.013,.013,.56,12),neg,0,-.10,0),m(new T.ConeGeometry(.034,.08,16),neg,0,-.41,0)),
 platillo:()=>G(m(cil(.18,.17,.008,28),lat,0,0,.02,Math.PI/2),m(new T.SphereGeometry(.045,12,8),lat,0,0,.02)),
 punteiro:()=>G(m(cil(.011,.018,.36,10),mad,0,-.08,0)),
 fol:()=>G(m(new T.SphereGeometry(.13,18,14).scale(1.35,.95,.85),roj),m(cil(.014,.022,.72,10),mad,.02,.24,-.20,-.55,0,.15)),
 tambor:()=>G(m(cil(.18,.18,.22,24),roj),m(cil(.182,.182,.012,24),bla,0,.112,0),m(cil(.187,.187,.02,24),lat,0,.09,0),m(cil(.187,.187,.02,24),lat,0,-.09,0)),
 bombo:()=>G(m(cil(.29,.29,.30,30),roj,0,0,0,0,0,Math.PI/2),m(cil(.285,.285,.312,30),bla,0,0,0,0,0,Math.PI/2)),
 silla:(h=.45)=>G(m(caja(.44,.04,.44),mad,0,h-.02,-.44),m(caja(.44,.45,.03),mad,0,h+.25,-.67),...[[-.2,-.24],[.2,-.24],[-.2,-.64],[.2,-.64]].map(([x,z])=>m(caja(.035,h-.03,.035),mad,x,(h-.03)/2,z))),
 mesa:()=>G(m(caja(1.0,.03,.62),bla,0,.725,.24),m(caja(.05,.71,.05),mad,-.45,.355,.48),m(caja(.05,.71,.05),mad,.45,.355,.48)),
 cama:()=>G(m(caja(.95,.24,2.05),bla,0,-.12,-.02)),pared:z=>G(m(caja(1.4,2,.08),gri,0,1,-(z||.255)-.04)),
 volante:()=>G(m(new T.TorusGeometry(.185,.016,10,30),neg,-.62,.98,.38,-.49,0,0),m(caja(.5,.12,.5),gri,-.62,.45,-.02),m(caja(.5,.6,.1),gri,-.62,.78,-.32,-.2)),
}
export async function UTILES(fig,u,esc=1,meta){const b=n=>fig.getObjectByName(n),pon=(n,k,...a)=>{const o=HACER[k](...a);b(n).add(o);return o},mundo=(k,...a)=>{const o=HACER[k](...a);fig.add(o);return o}
 if(u==='vaso_r')pon('ancla_mano_r','vaso');if(u==='movil_r')pon('ancla_mano_r','movil');if(u==='movil_oreja_r')pon('ancla_mano_r','movil').rotation.z=1.2;if(u==='bolsa_r')pon('ancla_mano_r','bolsa');if(u==='cubiertos'){pon('ancla_mano_r','cuchillo').rotation.set(0,.35,-Math.PI/2);pon('ancla_mano_l','cuchillo').rotation.set(0,-.35,Math.PI/2)}
 for(const k of ['bocadillo','escoba','caja','cirio','cruz','farol','estandarte','varal','corneta','clarinete','baston'])if(u===k)pon('objeto',k)
 if(u==='baston_r')pon('ancla_mano_r','baston')
 if(u==='tambor'){pon('objeto','tambor');pon('ancla_mano_l','baqueta').rotation.z=-1.13;pon('ancla_mano_r','baqueta').rotation.z=1.13}if(u==='bombo'){pon('objeto','bombo');pon('ancla_mano_l','maza');pon('ancla_mano_r','maza')}
 if(u==='platillos'){pon('ancla_mano_l','platillo');pon('ancla_mano_r','platillo')}if(u==='gaita'){pon('objeto','punteiro');const f=pon('spine_03','fol');f.position.set(.20*esc,.06*esc,.10*esc)}
 if(u==='cama')mundo('cama');if(u==='volante')mundo('volante')
 if(meta?.asiento&&!meta.reclinatorio)mundo('silla',meta.asiento);if(meta?.mesa)mundo('mesa');if(meta?.pared)mundo('pared',meta.pared)
 if(meta?.puerta){const [hx,,hz]=meta.bisagra,g=new T.Group();g.position.set(hx,0,hz);const s=meta.sentido==='empujar'?1:-1;g.rotation.y=s*meta.puerta[Math.min(meta.i||0,meta.puerta.length-1)]*Math.PI/180;g.add(m(caja(.82,2.0,.04),mad,-.41,1,0),m(cil(.011,.011,.13),met,-.74+.04,1.02,-.055,0,0,Math.PI/2),m(cil(.011,.011,.05),met,-.74,1.02,-.03,Math.PI/2));fig.add(g)}
 if(meta?.barra)fig.add(m(cil(.017,.017,2.1),met,meta.barra[0],1.05,meta.barra[2]))}
