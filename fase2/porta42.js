// Porta de Carlos V (1548). Frente reconstruido sobre la fotografía ortogonal de Lmbuga (2025, CC BY-SA 4.0): cada pieza se coloca en
// píxeles del atlas y se proyecta con la misma foto, de modo que escudos, medallones, inscripción y despiece son los reales.
// Trasera y bóveda: fotografías de FirkinCat (CC BY-SA 3.0 ES), Wikimedia Commons. Escala: huella del Catastro (9,6 m de frente).
// Aproximado: resalte de cada relieve, fondo del arco y cota del trasdós (medidos en perspectiva), flancos y remate de la cubierta.
import * as T from 'three'
import A from './porta42_atlas.json'
import {material38} from '../grafico/material'
import {vestir} from '../grafico/superficies'
import {N} from '../grafico/capas.mjs'
import {suelo} from '../altimetria'
const PX=118.5,CX=607.5,BASE=1466,F=-2.27,K=2.29,GR=-.052,O=[-70.68,519.36],c=Math.cos(GR),s=Math.sin(GR)
const u=x=>(CX-x)/PX,h=y=>(BASE-y)/PX,LIMPIO=[765,1120,580,800]   // recorte de paño limpio para lo que no se ve en la foto
export const portaXZ=(a,w)=>[O[0]+a*c+w*s,O[1]-a*s+w*c]
export function porta42(){
 const pos=[],uv=[],rgb=[],col=new T.Color(),Y0=Math.min(suelo(...portaXZ(4,F)),suelo(...portaXZ(-4,F)))+.078
 const v=(p,t,k)=>{const [x,z]=portaXZ(p[0],p[2]);pos.push(x,Y0+p[1],z);uv.push(t[0]/A.ancho,1-t[1]/A.alto);rgb.push(k*1.2,k*(k<.9?1.08:1.14),k*(k<.9?.94:1.03))}
 const tri=(a,b,d,ta,tb,td,k=1)=>{v(a,ta,k);v(b,tb,k);v(d,td,k)}
 const fr=p=>[CX-p[0]*PX,BASE-p[1]*PX]                                   // proyección frontal
 const quad=(a,b,d,e,t=[fr(a),fr(b),fr(d),fr(e)],k=1)=>{tri(a,b,d,t[0],t[1],t[2],k);tri(a,d,e,t[0],t[2],t[3],k)}
 // Paño sin foto propia: sillería del mismo muro, en espejo cada 3,0 × 1,9 m
 const lim=(S,H)=>{const e=(q,a,b)=>{const n=(b-a),m=((q*PX)%(2*n)+2*n)%(2*n);return a+(m>n?2*n-m:m)};return [e(S,LIMPIO[0],LIMPIO[1]),e(-H,LIMPIO[2],LIMPIO[3])]}
 const pano=(P,S,H,k=1,ms=2.996,mh=1.857)=>{                               // P(s,h) → punto; S y H, intervalos
  const cort=(a,b,m)=>{const r=[a];for(let q=Math.ceil(a/m+1e-6)*m;q<b-1e-6;q+=m)r.push(q);r.push(b);return r},X=cort(...S,ms),Z=cort(...H,mh),m=(a,b)=>(a+b)/2
  for(let i=1;i<X.length;i++)for(let j=1;j<Z.length;j++){const t=(a,b)=>lim(a+(m(X[i-1],X[i])-a)*1e-4,b+(m(Z[j-1],Z[j])-b)*1e-4);quad(P(X[i-1],Z[j-1]),P(X[i],Z[j-1]),P(X[i],Z[j]),P(X[i-1],Z[j]),[t(X[i-1],Z[j-1]),t(X[i],Z[j-1]),t(X[i],Z[j]),t(X[i-1],Z[j])],k)}
 }
 // Caja saliente dada en píxeles: cara con la foto y cantos con el píxel del borde. r = resalte; d = cuánto retrocede
 const caja=(x0,x1,y0,y1,r,d=0,atras)=>{
  const a=u(x1),b=u(x0),t=h(y0),e=h(y1),W=F-r,D=atras??F-d+.02
  quad([b,e,W],[a,e,W],[a,t,W],[b,t,W])
  const m=[(a+b)/2,(t+e)/2],di=p=>{const o=fr(p),z=fr(m);return [o[0]+Math.sign(z[0]-o[0])*Math.min(4,Math.abs(z[0]-o[0])),o[1]+Math.sign(z[1]-o[1])*Math.min(3,Math.abs(z[1]-o[1]))]}   // el canto toma el píxel interior: fuera del perfil hay otro color
  const f=(p,q)=>quad([p[0],p[1],W],[q[0],q[1],W],[q[0],q[1],D],[p[0],p[1],D],[di(p),di(q),di(q),di(p)],.86)
  f([a,t],[b,t]);f([b,e],[a,e]);f([a,e],[a,t]);f([b,t],[b,e])
  if(atras!==undefined)quad([a,e,D],[b,e,D],[b,t,D],[a,t,D],undefined,.9)
 }
 // Cuerpo de revolución: secciones [y del atlas, radio en m]; proyección frontal desde delante y desde detrás
 const torno=(x,w,F2,n=14,a0=0,a1=Math.PI*2)=>{for(let i=1;i<F2.length;i++)for(let j=0;j<n;j++){
  const q=(m,g)=>{const a=a0+(a1-a0)*g/n;return [u(x)+Math.cos(a)*F2[m][1],h(F2[m][0]),w-Math.sin(a)*F2[m][1]]};quad(q(i-1,j),q(i-1,j+1),q(i,j+1),q(i,j))}}
 // 1 · Muro del frente con el arco abierto
 const ax=605,ay=1178,R=172/PX,n=20,ul=u(ax)+R,ur=u(ax)-R,arc=i=>[u(ax)+Math.cos(i*Math.PI/n)*R,h(ay)+Math.sin(i*Math.PI/n)*R],top=h(300),lado=u(60),der=u(1156),bajo=-.6
 const filas=[bajo,h(1300),h(ay),h(880),h(700),h(460),top]
 for(let i=1;i<filas.length;i++){const [e,t]=[filas[i-1],filas[i]],m=p=>[Math.min(p[0],1e9),p[1]]
  if(t<=h(ay)+1e-6){for(const [p,q] of [[lado,ul],[ur,der]])quad([p,e,F],[q,e,F],[q,t,F],[p,t,F],[[p,e],[q,e],[q,t],[p,t]].map(o=>fr([o[0],Math.max(.03,o[1])])))}
  else if(e>=h(880)-1e-6)quad([lado,e,F],[der,e,F],[der,t,F],[lado,t,F])
 }
 {const e=h(ay),t=h(880);quad([lado,e,F],[ul,e,F],[ul,t,F],[lado,t,F]);quad([ur,e,F],[der,e,F],[der,t,F],[ur,t,F])
  for(let i=0;i<n;i++){const p=arc(i),q=arc(i+1);quad([p[0],p[1],F],[q[0],q[1],F],[q[0],t,F],[p[0],t,F])}}
 // Intradós del arco delantero: rosca con su moldura; fondo 0,92 m
 const G=F+.92,int=(p,q,k=.8)=>{const f=o=>{const d=[o[0]-u(ax),o[1]>h(ay)?o[1]-h(ay):0],l=Math.hypot(...d)||1;return fr([o[0]+(o[1]>h(ay)?d[0]/l*.16:Math.sign(d[0])*.12),o[1]+(o[1]>h(ay)?d[1]/l*.16:0)])};quad([p[0],p[1],F-.03],[q[0],q[1],F-.03],[q[0],q[1],G],[p[0],p[1],G],[f(p),f(q),f(q),f(p)],k)}
 for(let i=0;i<n;i++)int(arc(i),arc(i+1));for(const q of [ul,ur])for(const [e,t] of [[bajo,0],[0,h(1330)],[h(1330),h(ay)]])pano((S,H)=>[q,H,F+S],[-.03,.92],[e,t],.82)
 const aro=(r0,r1,r)=>{for(let i=0;i<n;i++){const P=(j,q,w)=>[u(ax)+Math.cos(j*Math.PI/n)*q,h(ay)+Math.sin(j*Math.PI/n)*q,w],a=P(i,r0,F-r),b=P(i+1,r0,F-r),d=P(i+1,r1,F-r),e=P(i,r1,F-r);quad(a,b,d,e);quad(e,d,P(i+1,r1,F+.01),P(i,r1,F+.01),[fr(e),fr(d),fr(d),fr(e)],.85);quad(b,a,P(i,r0,F+.01),P(i+1,r0,F+.01),[fr(b),fr(a),fr(a),fr(b)],.8)}}
 aro(R,R+.17,.07);aro(R+.17,R+1.03,.025)
 caja(376,432,1238,1464,.06);caja(774,840,1238,1464,.06);caja(370,434,1190,1240,.12);caja(770,842,1190,1240,.12)
 caja(85,376,1449,1466,.08);caja(840,1134,1449,1466,.08)
 // 2 · Impostas, antepecho y coronación
 caja(28,1186,869,880,.17);caja(34,1180,880,892,.09);caja(28,1190,417,432,.24);caja(36,1182,432,446,.17);caja(42,1176,446,462,.08)
 quad([lado,h(417),F-.12],[der,h(417),F-.12],[der,top,F-.12],[lado,top,F-.12]);caja(96,1122,292,306,.17,0,F+.42)
 pano((S,H)=>[S,H,F+.36],[der,lado],[h(462),top],.92)
 for(const [x0,x1,s0,s1,t,ho,hy0,hy1] of [[156,244,162,238,160,[190,212],226,268],[297,384,302,378,160,[330,350],226,270],[433,519,440,514,155,[464,485],232,272],[713,800,719,794,153,[743,763],232,276],[847,937,853,931,167,[881,901],230,274],[981,1064,986,1060,168,[1012,1032],232,274]]){
  const at=F+.33,w=[.1,.05];caja(x0,x1,278,293,w[0],0,at+.05);caja(s0,ho[0],213,279,w[1],0,at);caja(ho[1],s1,213,279,w[1],0,at);caja(ho[0],ho[1],213,hy0,w[1],0,at);caja(ho[0],ho[1],hy1,279,w[1],0,at);caja(x0,x1,197,213,w[0],0,at+.05)
  const xm=(x0+x1)/2,r=(x1-x0)*.38,P=(i,w)=>[u(xm)+Math.cos(i*Math.PI/8)*r/PX,h(198)+Math.sin(i*Math.PI/8)*(198-t)/PX,w]          // venera o busto: perfil semicircular
  for(let i=0;i<8;i++){tri([u(xm),h(198),F-.06],P(i,F-.06),P(i+1,F-.06),fr([u(xm),h(198)]),fr(P(i)),fr(P(i+1)));tri([u(xm),h(198),at],P(i+1,at),P(i,at),fr([u(xm),h(198)]),fr(P(i+1)),fr(P(i)),.9);quad(P(i,F-.06),P(i+1,F-.06),P(i+1,at),P(i,at),[fr(P(i)),fr(P(i+1)),fr(P(i+1)),fr(P(i))],.88)}
 }
 // 3 · Columnas de esquina y torrecillas
 for(const [x,m] of [[62,1],[1152,-1]]){
  torno(x,F-.03,[[1530,.215],[1440,.215],[1244,.2],[1240,.25],[1192,.25],[1188,.2],[892,.19],[888,.27],[868,.27],[864,.2],[830,.215],[826,.185],[470,.185],[458,.24]],12)
  const X=x<600?58:1159,ty=x<600?66:86
  torno(X,F+.02,[[466,.2],[440,.31],[416,.37],[412,.33],[304,.325],[300,.37],[288,.36],[284,.315],[212,.3],[206,.35],[192,.33],[188,.27],[108,.125],[104,.15],[ty+12,.1],[ty,.05]],14)
 }
 torno(617,F-.1,[[478,.06],[466,.14],[452,.2],[438,.32],[418,.37],[412,.33],[304,.33],[300,.38],[288,.36],[284,.32],[210,.31],[204,.36],[190,.34],[186,.27],[72,.13],[66,.16],[48,.14],[42,.17],[30,.12],[22,.05]],14)
 // 4 · Edícula del emperador, medallones, gárgolas y armas de la villa
 caja(478,757,556,573,.24);caja(496,738,573,617,.06);caja(484,746,617,636,.2)
 for(const m of [-1,1]){const p=[617-m*4,488],q=[617+m*143,556],g=(o,d,w)=>[u(o[0]),h(o[1]+d),w];const a=g(p,0,F-.24),b=g(q,0,F-.24),d=g(q,17,F-.24),e=g(p,20,F-.24);quad(e,d,b,a);quad(a,b,g(q,0,F),g(p,0,F),[fr(a),fr(b),fr(b),fr(a)],.86);quad(d,e,g(p,20,F),g(q,17,F),[fr(d),fr(e),fr(e),fr(d)],.75)}
 torno(615,F-.05,[[556,.16],[534,.19],[520,.13],[500,.15],[488,.17],[478,.15],[476,.02]],8,0,Math.PI)
 caja(496,532,636,820,.12);caja(702,738,636,820,.12);caja(490,746,820,834,.2);caja(494,530,834,872,.16);caja(702,740,834,872,.16);caja(530,702,834,870,.05)
 caja(566,666,666,818,.06);caja(534,564,752,818,.05);caja(668,700,750,816,.05)
 for(const [x,y] of [[436,516],[784,512]]){const r=.33,P=(i,q,w)=>[u(x)+Math.cos(i*Math.PI/7)*q,h(y)+Math.sin(i*Math.PI/7)*q,w];for(let i=0;i<14;i++){tri([u(x),h(y),F-.14],P(i,r*.8,F-.1),P(i+1,r*.8,F-.1),[x,y],fr(P(i,r*.8)),fr(P(i+1,r*.8)));quad(P(i,r*.8,F-.1),P(i,r,F-.08),P(i+1,r,F-.08),P(i+1,r*.8,F-.1));quad(P(i,r,F-.08),P(i,r,F),P(i+1,r,F),P(i+1,r,F-.08),[fr(P(i,r)),fr(P(i,r)),fr(P(i+1,r)),fr(P(i+1,r))],.85)}}
 for(const [x0,x1,y0,y1] of [[116,150,506,552],[1080,1112,504,548]])caja(x0,x1,y0,y1,.4);caja(100,162,532,552,.16);caja(1070,1118,532,548,.16)
 for(const [a,b,e0,e1,c0,c1] of [[162,313,170,190,292,312],[902,1048,906,925,1027,1046]]){caja(a,b,988,1000,.2);for(const [p,q] of [[e0,e1],[c0,c1]]){caja(p,q,892,990,.13);caja(p+2,q-2,1000,1010,.12);torno((p+q)/2,F-.06,[[869,.09],[850,.075],[842,.1],[828,.085],[820,.03]],8)}}
 caja(202,276,902,982,.05);caja(941,1010,898,982,.05)
 // 5 · Bóveda, luneto de madera, trasera, flancos y cubierta
 const r=1.62,H0=4.13,V=(i,q=r,w=K)=>[Math.cos(i*Math.PI/n)*q,H0+Math.sin(i*Math.PI/n)*q,w],LX=(p)=>[601-p[0]*100,1186+(5.9-p[1])*100],lw=G+.03,TIN=.66
 const Al=(q)=>{const d=q*Math.PI/n,x=u(ax)+Math.cos(d)*R,y=h(ay)+Math.sin(d)*R;return [x,Math.max(y,3.2)]}
 for(let i=0;i<n;i++){
  const a=V(i),b=V(i+1);{const l=r*Math.PI/n;pano((S,H)=>V(H/l,r,G+S),[0,K-G],[i*l,(i+1)*l],TIN)}
  const p=Al(i),q=Al(i+1),A1=[a[0],a[1]],B1=[b[0],b[1]];quad([...A1,lw],[...B1,lw],[...q,lw],[...p,lw],[LX(A1),LX(B1),LX(q),LX(p)])
  const o=V(i,r+.48),e=V(i+1,r+.48),z=K+.02;const t=j=>{const g=j*Math.PI/n;return [CX+Math.cos(g)*(R+.35)*PX,ay-Math.sin(g)*(R+.35)*PX]},t2=j=>{const g=j*Math.PI/n;return [CX+Math.cos(g)*(R+.9)*PX,ay-Math.sin(g)*(R+.9)*PX]};quad([b[0],b[1],z],[a[0],a[1],z],[o[0],o[1],z],[e[0],e[1],z],[t(i+1),t(i),t2(i),t2(i+1)],.95)
  const tt=8.86;const f=(x,y)=>lim(x,y);quad([b[0],b[1],K],[a[0],a[1],K],[a[0],Math.min(tt,a[1]+2.4),K],[b[0],Math.min(tt,b[1]+2.4),K],[f(b[0],b[1]),f(a[0],a[1]),f(a[0],a[1]+2.4),f(b[0],b[1]+2.4)],.95)
  quad([b[0],b[1]+2.4,K],[a[0],a[1]+2.4,K],[a[0],Math.max(a[1]+2.4,tt),K],[b[0],Math.max(b[1]+2.4,tt),K],[f(b[0],.1),f(a[0],.1),f(a[0],.1+Math.max(0,tt-a[1]-2.4)),f(b[0],.1+Math.max(0,tt-b[1]-2.4))],.95)
 }
 for(const m of [-1,1]){
  pano((S,H)=>[m*r,H,G+S],[0,K-G],[bajo,H0],TIN)                              // jambas de la bóveda
  {const x=m<0?ur:ul;quad([m*r,3.2,G],[x,3.2,G],[x,bajo,G],[m*r,bajo,G],[lim(0,3.2),lim(.3,3.2),lim(.3,0),lim(0,0)],TIN)}
  pano((S,H)=>[m*(r+S),H,K],[0,4.72-r],[bajo,8.86],.95)
  pano((S,H)=>[m*4.72,H,F+S],[0,K-F],[bajo,top],.95)                          // flancos
  caja(m<0?1160:32,m<0?1183:55,205,285,-.9,0,F+1.45)
 }
 pano((S,H)=>[S,8.86,F+.36+H],[-4.72,4.72],[0,K-F-.36],.8)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.computeVertexNormals();vestir(g,{contexto:'piedra',id:'porta42'});const k=g.attributes.capa38.array;for(let i=0;i<k.length;i+=4)k[i]=N.hormigon   // grano fino bajo la fotografía
 const m=material38({side:T.DoubleSide});m.name='porta42'
 if(typeof Image!=='undefined'&&typeof document!=='undefined'){const t=new T.TextureLoader().load(A.jpg,()=>{globalThis.dispatchEvent?.(new Event('resize'))});t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;m.map=t}
 const o=new T.Mesh(g,m);o.name='Porta_Carlos_V';o.castShadow=o.receiveShadow=true;o.userData.altimetria=true;return o
}
