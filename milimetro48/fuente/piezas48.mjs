// Modela y empaqueta las piezas del microdetalle 0.48. Formato de rescate44/piezas44.bin: [cabecera][posición][normal][color][acabado][índice].
//   node milimetro48/fuente/piezas48.mjs   → milimetro48/piezas48.bin
// Modelado propio por código, sin marcas. Del kit MM-URB (Nueva Generación) se reutilizan las piezas que ya existían y no se usaban.
import fs from 'node:fs'
import * as T from 'three'
import {deflateSync} from 'fflate'
const srgb=c=>Math.round(255*Math.min(1,Math.max(0,c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055)))
const azar=(()=>{let s=48;return ()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0,(s^s>>>13)>>>0)/4294967296)})()
function pieza(){
 const d={p:[],n:[],c:[],m:[],i:[]}
 // k: color 0xRRGGBB · o: {r rugosidad, m metal, t tinte de instancia, l luz, v viento}
 const vert=(p,n,k,o)=>{d.p.push(...p);d.n.push(...n);d.c.push(k>>16&255,k>>8&255,k&255);d.m.push(o.t?255:0,Math.round(255*(o.r??.8)),Math.round(255*(o.m??0)),Math.round(255*(o.v??0)));return d.p.length/3-1}
 const cara=(P,k,o={})=>{const a=new T.Vector3(...P[0]),b=new T.Vector3(...P[1]),c=new T.Vector3(...P[2]),n=b.clone().sub(a).cross(c.clone().sub(a)).normalize(),N=o.n??n.toArray(),q=P.map((p,j)=>vert(p,N,k,Array.isArray(o.vv)?{...o,v:o.vv[j]}:o));for(let j=2;j<q.length;j++)d.i.push(q[0],q[j-1],q[j])}
 const giro=(p,a,cx=0,cz=0)=>{const c=Math.cos(a),s=Math.sin(a),x=p[0]-cx,z=p[2]-cz;return [cx+x*c+z*s,p[1],cz-x*s+z*c]}
 const caja=(x,y,z,w,h,l,k,o={})=>{                                      // y: base
  const X=[x-w/2,x+w/2],Y=[y,y+h],Z=[z-l/2,z+l/2],e=o.e??0,P=(i,j,q)=>giro([X[i]+(j?(i?-e:e):0),Y[j],Z[q]+(j?(q?-e:e):0)],o.a??0,x,z)
  const C=o.caras??'xXzZY';if(C.includes('x'))cara([P(0,0,0),P(0,0,1),P(0,1,1),P(0,1,0)],k,o);if(C.includes('X'))cara([P(1,0,1),P(1,0,0),P(1,1,0),P(1,1,1)],k,o)
  if(C.includes('z'))cara([P(1,0,0),P(0,0,0),P(0,1,0),P(1,1,0)],k,o);if(C.includes('Z'))cara([P(0,0,1),P(1,0,1),P(1,1,1),P(0,1,1)],k,o)
  if(C.includes('Y'))cara([P(0,1,1),P(1,1,1),P(1,1,0),P(0,1,0)],k,o);if(C.includes('y'))cara([P(0,0,0),P(1,0,0),P(1,0,1),P(0,0,1)],k,o)}
 const torno=(x,z,perfil,k,n=10,o={})=>{                                 // perfil [[y,r]…], normales suaves
  const filas=perfil.map(([y,r],j)=>{const a=perfil[Math.max(0,j-1)],b=perfil[Math.min(perfil.length-1,j+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ny=-(b[1]-a[1])/L,nr=(b[0]-a[0])/L
   return Array.from({length:n+1},(_,i)=>{const t=i/n*Math.PI*2+(o.f??0);return vert([x+Math.cos(t)*r,y,z+Math.sin(t)*r],[Math.cos(t)*nr,ny,Math.sin(t)*nr],k,o)})})
  for(let j=1;j<filas.length;j++)for(let i=0;i<n;i++)d.i.push(filas[j-1][i],filas[j][i],filas[j][i+1],filas[j-1][i],filas[j][i+1],filas[j-1][i+1])}
 const tubo=(a,b,r,k,n=5,o={})=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),D=B.clone().sub(A).normalize(),U=new T.Vector3(Math.abs(D.y)>.9?1:0,Math.abs(D.y)>.9?0:1,0).cross(D).normalize(),V=D.clone().cross(U),f=[A,B].map(c=>Array.from({length:n+1},(_,i)=>{const t=i/n*Math.PI*2,q=U.clone().multiplyScalar(Math.cos(t)).addScaledVector(V,Math.sin(t));return vert(c.clone().addScaledVector(q,r).toArray(),q.toArray(),k,o)}));for(let i=0;i<n;i++)d.i.push(f[0][i],f[1][i+1],f[1][i],f[0][i],f[0][i+1],f[1][i+1])}
 // Hoja: rombo doblado; las normales miran arriba para que la luz la trate como masa vegetal
 const hoja=(x,y,z,a,inc,L,w,k,o={})=>{const c=Math.cos(a),s=Math.sin(a),h=Math.sin(inc),r=Math.cos(inc),P=(t,u)=>[x+c*r*L*t-s*u*w,y+h*L*t,z+s*r*L*t+c*u*w],N=new T.Vector3(c*.35*(h>0?1:-1),.9,s*.35).normalize().toArray();cara([P(0,0),P(.5,-.5),P(1,0),P(.5,.5)],k,{r:.62,...o,n:N})}
 const brizna=(x,z,a,alto,w,cae,k,k2,o={})=>{const c=Math.cos(a),s=Math.sin(a),N=[c*.25,.95,s*.25],v=o.v??0
  const q=[[x-s*w,0,z+c*w],[x+s*w,0,z-c*w],[x+c*cae*.35+s*w*.7,alto*.6,z+s*cae*.35-c*w*.7],[x+c*cae*.35-s*w*.7,alto*.6,z+s*cae*.35+c*w*.7],[x+c*cae,alto,z+s*cae]]
  const i=q.map((p,j)=>vert(p,N,j<2?k:j<4?k2:k2,{r:.85,...o,v:j<2?0:j<4?v*.5:v}));d.i.push(i[0],i[1],i[2],i[0],i[2],i[3],i[3],i[2],i[4])}
 return {d,vert,cara,caja,torno,tubo,hoja,brizna}
}
const PZ={},nueva=(id,f)=>{const q=pieza();f(q);PZ[id]=q.d}
const FUND=0x2b2f31,ACERO=0xa9adae,GRAN=0xa7a094,LATON=0xa98a4a,MAD=0x6a4a33,VERDE=[0x3d5a2c,0x4b6a33,0x56763a,0x36502a]
// — Bola de fundición de la Travesía da Marina, Avenida de Galicia, Praza de Lugo y Navia Castrillón (Street View, ago 2026)
nueva('BOLA',q=>{const p=[[-.03,.085],[.035,.08],[.05,.06]];for(let i=1;i<=7;i++){const a=-Math.PI/2+.42+(Math.PI-.42)*i/7;p.push([.195+Math.sin(a)*.158,Math.max(.002,Math.cos(a)*.158)])}q.torno(0,0,p,0x3a3e41,12,{r:.52,m:.25})})
// — Pie de bajante de fundición, con abrazaderas
nueva('BAJANTE_PIE',q=>{q.torno(0,.078,[[-.05,.074],[1.78,.07],[1.8,.088],[1.88,.088],[1.9,.062]],FUND,8,{r:.6,m:.2});for(const y of [.06,.92])q.torno(0,.078,[[y,.072],[y+.012,.09],[y+.06,.09],[y+.072,.072]],FUND,8,{r:.6,m:.2})})
nueva('ABRAZADERA',q=>{q.caja(0,0,.072,.118,.035,.116,0x6d7375,{r:.5,m:.4,caras:'xXZYy'})})
// — Herrajes de puerta: aldaba, bocallave, ranura de cartas y chapa de pie
nueva('HERRAJES',q=>{const o={r:.38,m:.55};q.caja(0,.735,.006,.23,.055,.012,LATON,o);q.caja(0,.75,.014,.17,.022,.004,0x4b3b1e,o)
 q.caja(0,1.455,.01,.05,.06,.02,LATON,o);for(let i=0;i<8;i++){const a=i/8*Math.PI*2,b=(i+1)/8*Math.PI*2;q.tubo([Math.sin(a)*.045,1.415-Math.cos(a)*.045+.005,.03],[Math.sin(b)*.045,1.415-Math.cos(b)*.045+.005,.03],.0075,LATON,4,o)}})
nueva('CHAPA',q=>{q.caja(0,.015,.004,1,.105,.008,0x8d7a4c,{r:.42,m:.5,caras:'xXZY'})})
nueva('BUZON',q=>{const o={r:.5,m:.3};q.caja(0,0,.045,.26,.34,.09,0xffffff,{...o,t:1,caras:'xXZYy'});q.caja(0,.34,.05,.28,.018,.11,0xffffff,{...o,t:1,caras:'xXZYy'});q.caja(0,.265,.092,.19,.022,.004,0x15181a,{r:.9});q.caja(0,.06,.092,.13,.05,.004,0xd8d5cb,{r:.7});})
// — Jardinera gris de Cervantes y de la praza dos Abastos (Street View, abr y ago 2026)
const mata=(q,x,y,z,R,H,n,L,K=VERDE,tallo=.3)=>{for(let i=0;i<4;i++){const a=i*1.57+.4;q.tubo([x,y,z],[x+Math.cos(a)*R*.45,y+H*.62,z+Math.sin(a)*R*.45],.011,0x5a4632,3)}
 for(let i=0;i<n;i++){const u=azar(),v=azar()*Math.PI*2,h=Math.sqrt(1-(2*u-1)**2),r=R*(.62+.38*azar());q.hoja(x+Math.cos(v)*h*r*.86,y+H*(tallo+(1-tallo)*u)+.02,z+Math.sin(v)*h*r*.86,v+(azar()-.5)*1.6,-.5+1.3*u+(azar()-.5)*.7,L*(.75+.5*azar()),L*.5,K[azar()*K.length|0],{v:.35*u})}}
nueva('JARDINERA',q=>{const G=0x5b5f61;q.caja(0,.03,0,1.22,.42,.56,G,{r:.72,e:-.02});for(const [x,z,w,l] of [[0,.285,1.28,.05],[0,-.285,1.28,.05],[.625,0,.05,.57],[-.625,0,.05,.57]])q.caja(x,.45,z,w,.035,l,0x66696b,{r:.7});q.caja(0,.4,0,1.18,.03,.52,0x3a2f25,{r:1,caras:'Y'})
 for(const x of [-.5,.5])q.caja(x,0,0,.08,.03,.5,0x303335,{caras:'xXzZ'});mata(q,-.28,.42,0,.35,.88,104,.16);mata(q,.3,.42,.02,.33,.68,86,.16);for(let i=0;i<16;i++)q.hoja(-.55+1.1*azar(),.44,(azar()-.5)*.44,azar()*6.28,.7,.16,.07,VERDE[i%4])})
nueva('TIESTO',q=>{q.torno(0,0,[[0,.2],[.02,.215],[.56,.27],[.6,.285],[.63,.28],[.6,.25]],0x2a2c2e,12,{r:.6});q.torno(0,0,[[.58,.255],[.585,.001]],0x3a2f25,8,{r:1});mata(q,0,.56,0,.31,.66,104,.16)})
// — Boca de contenedor soterrado: dos cuerpos cilíndricos de acero (Travesía da Marina y Avenida de Galicia)
nueva('SOTERRADO',q=>{const o={r:.34,m:.6};q.caja(0,-.01,0,1.5,.03,1.5,0x8c8a83,{r:.85,caras:'xXzZY'});for(const [a,b,c,e] of [[0,.735,1.48,.02],[0,-.735,1.48,.02]])q.caja(a,.02,b,c,.008,e,ACERO,o)
 q.caja(-.34,.02,0,.3,1.02,.5,0x7b8184,{...o,e:.02});q.caja(-.34,1.04,.0,.3,.1,.4,0x7b8184,{...o,e:.06});for(const [x,z,w,l] of [[-.495,0,.012,.09],[-.34,.252,.09,.012],[-.34,-.252,.09,.012]])q.caja(x,.1,z,w,.84,l,0x4fa23a,{r:.5});for(const z of [-.25,.25])q.caja(.2,.78,z*1.12,.34,.17,.03,0x25292b,o);q.torno(.2,0,[[.02,.28],[.86,.28],[.98,.3],[1.0,.3],[1.05,.2],[1.08,.02]],0x868c8f,16,o);q.caja(.2,.72,.285,.3,.16,.03,0x6f7475,o)})
// — Contenedores de acera tras protector de hormigón (Travesía da Marina)
const contenedor=(id,cuerpo,tapa)=>nueva(id,q=>{const o={r:.55};q.caja(0,.16,0,1.3,.86,.86,cuerpo,{...o,e:-.03});for(const x of [-.42,0,.42])q.caja(x,.2,.455,.05,.78,.03,cuerpo,o);q.caja(0,1.02,0,1.42,.05,1,tapa,o);q.caja(0,1.07,-.05,1.36,.1,.86,tapa,{...o,e:.12});for(const x of [-.72,.72])q.tubo([x,.95,-.2],[x,.95,.2],.018,0x3a3d3f,5);for(const x of [-.5,.5])for(const z of [-.32,.32])q.tubo([x-.025,.085,z],[x+.025,.085,z],.085,0x202224,8)})
contenedor('CONT_VERDE',0x2f5a3a,0x2b5235);contenedor('CONT_AMARILLO',0x6f7377,0xd2a51e);contenedor('CONT_AZUL',0x2c5688,0x27507f)
nueva('PROTECTOR',q=>{const o={r:.95};q.caja(0,-.05,.72,1.96,.14,.3,0x9a968b,o);q.caja(0,.09,.72,1.96,.78,.14,0xa39f94,{...o,e:.015});for(const x of [-.9,.9]){q.caja(x,-.05,0,.16,.14,1.5,0x9a968b,o);q.caja(x,.09,.05,.1,.78,1.3,0xa39f94,{...o,e:.012})}})
// — Buzón de correos amarillo sobre pie (Travesía da Marina). Sin emblema
nueva('BUZON_CORREOS',q=>{const o={r:.45};q.torno(0,0,[[0,.2],[.05,.2],[.07,.17],[.08,.215],[1.0,.215],[1.02,.235],[1.1,.235],[1.13,.2],[1.2,.06],[1.21,.005]],0xd9a90f,16,o);q.caja(0,.86,.212,.24,.03,.02,0x1b1d1f,{r:.9});q.caja(0,.42,.214,.2,.3,.012,0xc99b0c,o)})
nueva('PAPELERA',q=>{const K=0x2d3234;q.tubo([0,0,0],[0,1.06,0],.028,K,6,{r:.5});q.torno(0,.2,[[.38,.15],[.4,.165],[.86,.185],[.88,.195],[.9,.19],[.88,.16]],K,12,{r:.6});q.torno(0,.2,[[.84,.17],[.84,.01]],0x0c0d0e,8,{r:1});q.caja(0,.5,.08,.04,.03,.14,K);q.caja(0,.78,.08,.04,.03,.14,K)})
// — Sumidero de buzón en bordillo y reja transversal de calle
nueva('REJA_CALLE',q=>{const o={r:.66,m:.25};q.caja(0,-.03,0,1,.032,.26,0x101112,{r:1,caras:'Y'});for(const z of [-.13,.13])q.caja(0,-.02,z,1,.03,.03,0x4b4441,o);for(let i=0;i<17;i++)q.caja(-.47+i*.0588,-.02,0,.028,.028,.24,i%4?0x4a3f39:0x544740,{...o,caras:'xXY'})})
nueva('SUMIDERO',q=>{const o={r:.62,m:.25};q.caja(0,-.03,0,.62,.031,.34,0x0b0c0d,{r:1,caras:'Y'});for(const z of [-.165,.165])q.caja(0,-.02,z,.66,.028,.035,0x3d4143,o);for(const x of [-.315,.315])q.caja(x,-.02,0,.035,.028,.33,0x3d4143,o);for(let i=0;i<9;i++)q.caja(-.24+i*.06,-.02,0,.026,.026,.3,0x45494b,{...o,caras:'xXY'})})
// — Caja de telefonía con su mazo de cables
nueva('CAJA_RED',q=>{const o={r:.6};q.caja(0,0,.05,.24,.34,.1,0xb9b7ae,{...o,caras:'xXZYy'});q.caja(0,.12,.102,.2,.004,.004,0x8a887f,o);q.caja(.21,.06,.035,.13,.2,.07,0xa7a59c,{...o,caras:'xXZYy'});for(const [x,y,x2,y2] of [[-.06,0,-.05,-.16],[.0,0,.03,-.2],[.05,0,.12,-.14],[.21,.06,.16,-.18],[-.08,.34,-.1,.52],[.02,.34,.03,.56]])q.tubo([x,y,.05],[x2,y2,.035],.009,0x202224,4,{r:.7})})
// — Costa: argolla, escala de pates y noray
nueva('ARGOLLA',q=>{const o={r:.8,m:.3},K=0x5a3d2c;q.caja(0,-.03,.02,.07,.07,.04,K,o);for(let i=0;i<10;i++){const a=i/10*6.2832,b=(i+1)/10*6.2832;q.tubo([Math.sin(a)*.085,-.09+Math.cos(a)*.085,.045],[Math.sin(b)*.085,-.09+Math.cos(b)*.085,.045],.012,K,4,o)}})
nueva('ESCALA',q=>{const o={r:.75,m:.35},K=0x6b5646;for(const x of [-.2,.2])q.tubo([x,-2.6,.12],[x,.02,.12],.02,K,5,o);for(let y=-2.5;y<0;y+=.3)q.tubo([-.2,y,.12],[.2,y,.12],.014,K,5,o);for(const y of [-2.3,-1.2,-.1])for(const x of [-.2,.2])q.tubo([x,y,0],[x,y,.12],.014,K,4,o)})
nueva('ROCA',q=>{const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,M=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join();if(!M.has(k))M.set(k,.72+.42*azar());const f=M.get(k);p.setXYZ(i,p.getX(i)*f,p.getY(i)*f*.72,p.getZ(i)*f)}for(let i=0;i<p.count;i+=3){const P=[0,1,2].map(j=>[p.getX(i+j)*.5,p.getY(i+j)*.5+.12,p.getZ(i+j)*.5]);if(Math.max(...P.map(v=>v[1]))>-.12)q.cara(P,0xffffff,{t:1,r:.95})}})
// — Hierba de junta, mata baja, césped y hojas caídas
const SECA=0x8a8450
nueva('HIERBA_A',q=>{for(let i=0;i<7;i++)q.brizna((azar()-.5)*.1,(azar()-.5)*.06,azar()*6.28,.07+.1*azar(),.0045,.03+.06*azar(),0x4a5f2e,i%3?0x6b8040:SECA,{v:.25})})
nueva('HIERBA_B',q=>{for(let i=0;i<9;i++){const a=i/9*6.28+azar()*.4;q.hoja(0,.012,0,a,.18+.35*azar(),.06+.06*azar(),.026,i%3?0x557038:0x668242)}for(let i=0;i<3;i++)q.brizna((azar()-.5)*.04,(azar()-.5)*.04,azar()*6.28,.12+.07*azar(),.003,.02,0x62703c,0xb9a94a,{v:.3})})
nueva('HIERBA_C',q=>{for(let i=0;i<13;i++)q.brizna((azar()-.5)*.2,(azar()-.5)*.12,azar()*6.28,.16+.2*azar(),.006,.07+.1*azar(),0x475c2c,i%4?0x718845:SECA,{v:.45})})
for(const [id,alto,n,ancho] of [['CESPED_A',.085,17,.66],['CESPED_B',.12,14,.62]])nueva(id,q=>{for(let i=0;i<n;i++)q.brizna((azar()-.5)*ancho,(azar()-.5)*ancho,azar()*6.28,alto*(.6+.7*azar()),.0075,.025+.045*azar(),0x4e6a31,[0x6f8f44,0x7f9c4e,0x668540][i%3],{v:.3})})
nueva('TREBOL',q=>{for(let i=0;i<8;i++){const x=(azar()-.5)*.26,z=(azar()-.5)*.26,a=azar()*6.28;for(let j=0;j<3;j++)q.hoja(x,.035+.02*azar(),z,a+j*2.09,.12,.032,.03,0x557a3a)}for(let i=0;i<2;i++){const x=(azar()-.5)*.2,z=(azar()-.5)*.2;q.tubo([x,0,z],[x,.075,z],.002,0x6f8a4a,3);q.torno(x,z,[[.07,.004],[.08,.012],[.092,.003]],0xe9e6da,5)}})
nueva('MARGARITA',q=>{for(let i=0;i<4;i++){const x=(azar()-.5)*.3,z=(azar()-.5)*.3,h=.06+.04*azar();q.tubo([x,0,z],[x,h,z],.002,0x6f8a4a,3);for(let j=0;j<6;j++)q.hoja(x,h,z,j*1.047,.1,.02,.012,0xf0eee4);q.torno(x,z,[[h,.006],[h+.006,.001]],0xd9a821,5)}})
for(const [id,K] of [['HOJAS_A',[0x8a6a34,0x9c7a3a,0x6d4f2a,0x7d7336]],['HOJAS_B',[0x6a4a2a,0x7a5a30,0x8f7a3c,0x59432a]]])nueva(id,q=>{for(let i=0;i<9;i++)q.hoja((azar()-.5)*.95,.006+.012*azar(),(azar()-.5)*.95,azar()*6.28,(azar()-.5)*.35,.075+.05*azar(),.05+.02*azar(),K[i%4],{r:.9})})
// — Piezas del kit MM-URB que ya existían sin colocar
const KIT={AIRE_ACONDICIONADO:2},DIR='assets/nueva-generacion/urbano/glb/MM-URB-'
for(const [n,lod] of Object.entries(KIT)){
 const b=fs.readFileSync(`${DIR}${n}_LOD${lod}.glb`),k=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+k)),bin=b.subarray(28+k),d={p:[],n:[],c:[],m:[],i:[]}
 const dato=i=>{const a=j.accessors[i],v=j.bufferViews[a.bufferView],o=(v.byteOffset||0)+(a.byteOffset||0),k={SCALAR:1,VEC3:3}[a.type],C={5126:[4,'readFloatLE'],5123:[2,'readUInt16LE'],5125:[4,'readUInt32LE'],5121:[1,'readUInt8']}[a.componentType],p=v.byteStride||C[0]*k,r=[];for(let e=0;e<a.count;e++)for(let c=0;c<k;c++)r.push(bin[C[1]](o+e*p+c*C[0]));return r}
 const anda=(i,M)=>{const o=j.nodes[i],W=M.clone().multiply(new T.Matrix4().compose(new T.Vector3(...o.translation||[0,0,0]),new T.Quaternion(...o.rotation||[0,0,0,1]),new T.Vector3(...o.scale||[1,1,1])))
  if(o.mesh!==undefined)for(const q of j.meshes[o.mesh].primitives){const m=j.materials[q.material],r=m.pbrMetallicRoughness||{},f=r.baseColorFactor||[1,1,1],b0=d.p.length/3,pos=dato(q.attributes.POSITION),nor=dato(q.attributes.NORMAL),N=new T.Matrix3().getNormalMatrix(W),v=new T.Vector3()
   for(let e=0;e<pos.length;e+=3){v.set(pos[e],pos[e+1],pos[e+2]).applyMatrix4(W);d.p.push(...v.toArray());v.set(nor[e],nor[e+1],nor[e+2]).applyMatrix3(N).normalize();d.n.push(...v.toArray());d.c.push(...f.slice(0,3).map(srgb));d.m.push(0,Math.round(255*(r.roughnessFactor??1)),Math.round(255*Math.min(.6,r.metallicFactor??0)),0)}
   for(const i of dato(q.indices))d.i.push(b0+i)}
  for(const c of o.children||[])anda(c,W)}
 for(const i of j.scenes[0].nodes)anda(i,new T.Matrix4());PZ[n]=d
}
const indice=[],trozos=[];let tt=0
for(const [n,d] of Object.entries(PZ)){
 const nv=d.p.length/3,q=d.p.map(v=>Math.round(v*4e3)),o=Int16Array.from(q,(v,k)=>k<3?v:v-q[k-3]);if(nv>65535||q.some(v=>Math.abs(v)>32767))throw Error(n)
 indice.push([n,nv,d.i.length]);trozos.push(...[o,Int8Array.from(d.n,v=>Math.round(v*127)),new Uint8Array(d.c),new Uint8Array(d.m),new Uint16Array(d.i)].map(a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength)));tt+=d.i.length/3;console.log(n.padEnd(20),d.i.length/3,'triángulos',nv,'vértices')
}
const cab=Buffer.from(JSON.stringify({indice})),n=Buffer.alloc(4);n.writeUInt32LE(cab.length)
const z=deflateSync(Buffer.concat([n,cab,...trozos]),{level:9});fs.writeFileSync('milimetro48/piezas48.bin',z);console.log((z.length/1024).toFixed(0)+' KB')
