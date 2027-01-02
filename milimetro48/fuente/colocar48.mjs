// Decide dónde va cada pieza del microdetalle y mide su cota sobre la malla de colisión del juego.
//   node milimetro48/fuente/colocar48.mjs /tmp/anclas48.json juego.html /tmp/capas48.bin   → milimetro48/sitios48.json y milimetro48/verde48.bin
// Certezas: B = pieza y posición leídas en Street View (jun-ago 2026), a ±1,5 m. C = regla de ambientación, sin levantamiento.
import fs from 'node:fs'
import {deflateSync} from 'fflate'
import {abrir} from '../../audit/fluido/arnes.mjs'
const A=JSON.parse(fs.readFileSync(process.argv[2])),ciudad=JSON.parse(fs.readFileSync('city.json')),c44=JSON.parse(fs.readFileSync('rescate44/calle44.json')),D45=JSON.parse(fs.readFileSync('viveiro45/abaixo45.json'))
const CAPA=fs.readFileSync(process.argv[4]),capa=(x,z)=>CAPA[Math.floor((z+130)*2)*1920+Math.floor((x+480)*2)]
const azar=(...v)=>{let h=2166136261;for(const x of v)for(const c of String(x))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return ((h^h>>>15)>>>0)/4294967296}
const r2=v=>Math.round(v*100)/100,r3=v=>Math.round(v*1000)/1000,en=(x,z)=>z>-120&&z<900&&x>-470&&x<470,lejos=(L,x,z,d)=>L.every(q=>Math.hypot(q[0]-x,q[1]-z)>=d)
const {b,p}=await abrir(process.argv[3],{hash:'captura',q:'medium'});await p.evaluate('__gl.mudo=true;__gl.mip=true');await p.evaluate('__estado().week=1');await p.aPie()
// Carga completa de la villa: el plano de colisión sale de lo que está dibujado alrededor de cada punto
const mide=async(L,f,extra={})=>{                                     // ordena por teselas de 48 m para que cada zona se cargue una vez
 const T=new Map();L.forEach((q,i)=>{const k=Math.floor(q[0]/48)+'|'+Math.floor(q[1]/48);if(!T.has(k))T.set(k,[]);T.get(k).push(i)})
 const O=new Array(L.length);for(const ids of T.values()){const R=await p.evaluate(`(${zona.toString()})(${JSON.stringify(ids.map(i=>L[i]))},${f.toString()},${JSON.stringify(extra)})`);ids.forEach((i,j)=>O[i]=R[j])}return O}
function zona(L,f,e){const c=__cap,k=c.tercera,x=L[0][0],z=L[0][1];k.poner({x,z,yaw:0,pitch:.1,giro:0,dist:3});let n=0;do{c.wake();pintar(1);n++}while((c.city.pendiente||n<6)&&n<400);return L.map(q=>{k.col.preparar(q[0],q[1],true);return f(q,(a,b,y)=>k.col.suelo(a,b,y??c.suelo(a,b)+1.6),c,e)})}
const S=[],pon=(id,x,y,z,g,t=0,e=1,sx=0,sz=0)=>{const q=[id,r3(x),r3(y),r3(z),r3(Math.atan2(Math.sin(g),Math.cos(g))),t,r2(e)];if(sx||sz)q.push(r3(sx),r3(sz));S.push(q)}
// ————— 1 · Bordillos: se buscan sobre la calle dibujada, a los dos lados de cada eje —————
const RODADA=/primary|tertiary|residential|unclassified|living|service/,ejes=[]
for(const [id,t,w,P,nombre] of ciudad.roads){if(!RODADA.test(t))continue;let s=0;for(let i=1;i<P.length;i++){const [x,z]=P[i-1],[u,v]=P[i],L=Math.hypot(u-x,v-z);if(L<.01)continue;const n=Math.max(1,Math.round(L/2));for(let k=0;k<n;k++){const X=x+(u-x)*(k+.5)/n,Z=z+(v-z)*(k+.5)/n;if(en(X,Z))for(const l of [1,-1])ejes.push([X,Z,-(v-z)/L*l,(u-x)/L*l,id+':'+l,nombre||'',s+L*(k+.5)/n])}s+=L}}
console.log('ejes',ejes.length)
const bord=await mide(ejes,([x,z,nx,nz],suelo)=>{const y0=suelo(x,z);if(y0==null)return null;let a=y0,d=0;for(d=.9;d<9;d+=.15){const y=suelo(x+nx*d,z+nz*d,a+1);if(y==null)return null;if(y-a>.055&&y-a<.3)break;if(Math.abs(y-a)>.3)return null;a=y}if(d>=9)return null;const at=suelo(x+nx*(d+.3),z+nz*(d+.3),a+1.4);if(at==null||at-a<.05||at-a>.34)return null
 let lo=d-.15,hi=d;for(let i=0;i<4;i++){const m=(lo+hi)/2,y=suelo(x+nx*m,z+nz*m,a+1);y-a>.03?hi=m:lo=m}return [x+nx*lo,z+nz*lo,suelo(x+nx*(lo-.05),z+nz*(lo-.05),a+1),at]})
const B=[];bord.forEach((q,i)=>{if(!q)return;const e=ejes[i];if(!lejos(B.slice(-400),q[0],q[1],.9))return;B.push([q[0],q[1],q[2],q[3],e[2],e[3],e[4],e[5],e[6]])})
console.log('bordillo',B.length)
// ————— 2 · Muros —————
const M=A.filter(a=>a.t==='muro').map(a=>{const nx=a.v[0]-a.q0[0],nz=a.v[2]-a.q0[2],ux=a.u[0]-a.q0[0],uz=a.u[2]-a.q0[2],g=Math.atan2(nx,nz);return {...a,nx,nz,ux,uz,g,P:(l,d=0)=>[a.q0[0]+ux*l+nx*d,a.q0[2]+uz*l+nz*d],yb:l=>{const W=a.W;let i=1;while(i<W.length-1&&W[i][3]<l)i++;const p=W[i-1],q=W[i]??p,t=q===p?0:Math.max(0,Math.min(1,(l-p[3])/(q[3]-p[3])));return p[1]+(q[1]-p[1])*t+a.k}}}).filter(m=>m.L>.8&&en(...m.P(m.L/2)))
const puertas=m=>m.huecos.filter(h=>h[2]+m.k<Math.min(m.yb(h[0]),m.yb(h[1]))+.35)
// Solo los muros con calle delante: el pie tiene que ser pisable
const fr=await mide(M.map(m=>[...m.P(m.L/2,.6),m.yb(m.L/2),...m.P(m.L*.12,.5),m.yb(m.L*.12),...m.P(m.L*.88,.5),m.yb(m.L*.88)]),(q,suelo,c)=>[[q[0],q[1],q[2]],[q[3],q[4],q[5]],[q[6],q[7],q[8]]].map(([x,z,y])=>{const h=suelo(x,z,y+1.2);return h==null||Math.abs(h-y)>.45?null:[h,c.grafico.mapas.cesped(x,z)]}))
M.forEach((m,i)=>{m.calle=fr[i].filter(Boolean).length>=2;m.verde=fr[i].some(f=>f?.[1])})
const C=M.filter(m=>m.calle);console.log('muros',M.length,'a la calle',C.length)
const muros=[],chorros=[],manchas=[],mazos=[],cruces=[]
for(const m of C){
 // Cinta de suciedad y verdín al pie, interrumpida en las puertas
 const H=puertas(m),T=[];let a=0;for(const h of [...H].sort((p,q)=>p[0]-q[0])){if(h[0]-a>.25)T.push([a,h[0]]);a=Math.max(a,h[1])}if(m.L-a>.25)T.push([a,m.L])
 for(const [u,v] of T){const n=Math.max(1,Math.ceil((v-u)/1.1)),pts=[];for(let i=0;i<=n;i++){const l=u+(v-u)*i/n,[x,z]=m.P(l,.032);pts.push(r2(x),r2(m.yb(l)),r2(z))}muros.push([r3(m.nx),r3(m.nz),r2(.45+.55*azar(m.id,m.n,u)+(m.viejo?.15:0)),...pts])
  // Hierba de junta: más en lo viejo y a la sombra
  const k=(m.viejo?.55:.28)*(m.nz<.2?1.35:.8);for(let l=u+.15;l<v-.1;l+=.42)if(azar(m.id,m.n,'h',l.toFixed(2))<k*.42){const [x,z]=m.P(l+.2*azar(l,m.id),.05),q=azar(x,z,'t');pon(q<.5?'HIERBA_A':q<.82?'HIERBA_B':'HIERBA_C',x,m.yb(l)+.005,z,azar(x,'g')*6.28,0,.65+.6*azar(z,'e'))}}
 // Chorretones bajo los vierteaguas y los balcones
 for(const h of m.huecos){const y=h[2]+m.k;if(y<m.yb((h[0]+h[1])/2)+.9||y>m.yb(0)+13)continue;for(const [l,s] of [[h[0]-.05,0],[h[1]+.05,1]])if(azar(m.id,m.n,h[0],h[2],s)<(m.viejo?.55:.34)){const [x,z]=m.P(l,.036),e=azar(l,y,m.id);chorros.push([r2(x),r2(y-.07),r2(z),r3(m.g),r2(.07+.11*e),r2(Math.min(y-.1-m.yb(l),.35+1.15*azar(e,'a'))),r2(.35+.5*azar(e,'i'))])}}
}
// Edificios sin anclajes (monumentos, orilla de la Misericordia, mercado, estación…): el paramento se busca con un rayo desde la calle
{const con=new Set(M.map(m=>String(m.id))),L=[];ciudad.buildings.forEach(([id,P],k)=>{if(con.has(String(id))||!P?.length)return;const ar=P.reduce((a,[x,z],i)=>{const [u,v]=P[(i+1)%P.length];return a+x*v-u*z},0);P.forEach(([x,z],i)=>{const [u,v]=P[(i+1)%P.length],l=Math.hypot(u-x,v-z);if(l<1.2||!en(x,z))return;const nx=(v-z)/l*Math.sign(ar),nz=-(u-x)/l*Math.sign(ar),n=Math.max(1,Math.round(l/1.1));for(let j=0;j<=n;j++){const t=Math.min(.99,Math.max(.01,j/n));L.push([x+(u-x)*t+nx*1.5,z+(v-z)*t+nz*1.5,nx,nz,k+':'+i])}})})
 const y=await mide(L,([x,z,nx,nz],suelo,c)=>{const h=suelo(x,z);if(h==null)return null;const k=c.tercera.col;let d=null;for(const e of [.35,.6]){const q=k.rayo(x,h+e,z,-nx,0,-nz,2.6);if(q==null||q>2.55||q<.3)return null;if(d!=null&&Math.abs(q-d)>.05)return null;d=q}const g=suelo(x-nx*(d-.12),z-nz*(d-.12),h+1);return g==null||Math.abs(g-h)>.5?null:[x-nx*d,g,z-nz*d]})
 let P=[],id='',n=0;const cierra=()=>{if(P.length>1){const [, , ,nx,nz]=P[0];muros.push([r3(nx),r3(nz),.42,...P.flatMap(q=>[r2(q[0]+nx*.004),r2(q[1]),r2(q[2]+nz*.004)])]);n++;for(const q of P)if(azar(q[0],q[2],'hm')<.16){const a=azar(q[2],'t');pon(a<.5?'HIERBA_A':a<.8?'HIERBA_B':'HIERBA_C',q[0]+nx*.05,q[1]+.004,q[2]+nz*.05,a*50,0,.6+.5*a)}}P=[]}
 L.forEach((q,i)=>{const h=y[i],u=P.at(-1);if(q[4]!==id||!h||u&&Math.abs((h[0]-u[0])*q[2]+(h[2]-u[2])*q[3])>.06)cierra();id=q[4];if(h)P.push([...h,q[2],q[3]])});cierra();console.log('paramentos por rayo',n)}
// ————— 3 · Herrajes, bajantes —————
const nor=a=>{const x=a.q[0]-a.p[0],z=a.q[2]-a.p[2],l=Math.hypot(x,z);return [x/l,z/l]}
for(const a of A){if(!en(a.p?.[0]??1e9,a.p?.[2]??0))continue
 if(a.t==='hoja'&&a.madera&&a.alto>1.7){const [nx,nz]=nor(a),hw=(a.w-.14)/(a.doble?2:1),g=Math.atan2(nx,nz),o=a.doble?hw/2:0;if(azar(a.id,a.l,'her')<.78)pon('HERRAJES',a.p[0]+nz*-o+nx*.004,a.p[1]+a.k,a.p[2]+nx*o+nz*.004,g);if(azar(a.id,a.l,'cha')<.4)for(const s of a.doble?[-1,1]:[0])pon('CHAPA',a.p[0]-nz*s*hw/2+nx*.004,a.p[1]+a.k,a.p[2]+nx*s*hw/2+nz*.004,g,0,hw-.05)
  if(azar(a.id,a.l,'buz')<.16)a.buzon=1}
 if(a.t==='bajante'){const [nx,nz]=nor(a),g=Math.atan2(nx,nz),y=a.p[1]+a.k;if(a.y1-a.y0<3)continue;pon('BAJANTE_PIE',a.p[0],y,a.p[2],g,Math.round((a.y1-a.y0)*10));   // el tinte lleva la altura: las abrazaderas se reparten al dibujar
  manchas.push([1,r2(a.p[0]+nx*.28),r2(y),r2(a.p[2]+nz*.28),r3(g),.3,.5,.5])}
}
// Buzón exterior junto a algunos portales de casa vieja, solo donde el machón está libre
for(const m of C){if(!m.viejo||azar(m.id,m.n,'bz')>.16)continue;const h=puertas(m).find(h=>h[1]-h[0]<1.7);if(!h)continue;for(const l of [h[1]+.42,h[0]-.42]){if(l<.3||l>m.L-.3||m.huecos.some(o=>l+.2>o[0]&&l-.2<o[1]&&o[3]+m.k>m.yb(l)+1))continue;const [x,z]=m.P(l,.03);if(c44.some(q=>/PORTERO|ARMARIO/.test(q[0])&&Math.hypot(q[1]-x,q[3]-z)<.34))continue;pon('BUZON',x,m.yb(l)+1.15,z,m.g,[0x2f4a3a,0x7a2f2b,0x5a5d60,0x3b4450,0x8c8f90][Math.floor(azar(m.id,'c')*5)]);break}}
// Aire acondicionado en bloques posteriores a 1965, entre huecos de planta alta. Ninguno en el recinto de los monumentos ni en casas viejas
for(const m of C){if(m.ano<1965||m.piedra||m.L<5||azar(m.id,m.n,'ac')>.13)continue;const r=1+Math.floor(azar(m.id,'acp')*Math.max(1,m.h-2)),y=m.y0+m.step*(m.base+r)+.5;for(let l=.8;l<m.L-.8;l+=.3)if(y+.7<m.top&&m.huecos.every(o=>l+.55<o[0]||l-.55>o[1]||y+.62<o[2]||y-.45>o[3])){const [x,z]=m.P(l,.01);pon('AIRE_ACONDICIONADO',x,y+m.k,z,m.g);break}}
// ————— 4 · Cableado de fachada en el casco —————
// Altura: la primera franja sin huecos por encima del bajo. Donde el 0.45 ya tiende sus cables (calle de Abaixo) no se repite.
const tendido45=D45.cables.flat()
for(const m of C){const [cx,cz]=m.P(m.L/2);if(!m.viejo&&azar(m.id,'cab')>.72||m.L<1.6||cz<505||cz>870||m.galeriaBaja)continue
 if(tendido45.some(([x,z])=>Math.hypot(x-cx,z-cz)<m.L/2+1.2))continue
 const base=Math.max(m.yb(0),m.yb(m.L))-m.k;let y=null;for(let h=2.75;h<4.6;h+=.06){const Y=base+h;if(Y>m.top-.7)break;if(m.huecos.every(o=>o[3]<Y-.14||o[2]>Y+.12||o[1]-o[0]<.1)){y=Y;break}}
 if(y==null||azar(m.id,m.n,'cable')>.94)continue
 const n=Math.max(2,Math.ceil(m.L/1.6)),q=[];for(let i=0;i<=n;i++){const l=m.L*i/n,[x,z]=m.P(Math.max(.03,Math.min(m.L-.03,l)),.055);q.push(r2(x),r2(y+m.k-(i%2?.045:0)+.03*azar(m.id,i)),r2(z))}
 m.cable=y+m.k;mazos.push([2+Math.floor(azar(m.id,'mz')*3),r3(m.nx),r3(m.nz),...q])
 if(m.L>3&&azar(m.id,m.n,'caja')<.3){const s=azar(m.id,'lado')<.5?.35:m.L-.45;if(m.huecos.every(o=>s+.3<o[0]||s-.3>o[1]||o[3]<y-.62||o[2]>y)){const [x,z]=m.P(s,.03);pon('CAJA_RED',x,y+m.k-.58,z,m.g)}}
}
// Cruces de calle: dos fachadas enfrentadas con cable a menos de 9 m. Uno cada 26 m como mucho
{const K=C.filter(m=>m.cable),hechos=[];for(const m of [...K].sort((a,b)=>azar(a.id,a.n)-azar(b.id,b.n))){const [x,z]=m.P(m.L*.5,.06);if(!lejos(hechos,x,z,26))continue;const o=K.find(o=>{if(o===m||o.nx*m.nx+o.nz*m.nz>-.8)return false;const [u,v]=o.P(o.L*.5,.06),d=Math.hypot(u-x,v-z);return d>2.4&&d<9&&(u-x)*m.nx+(v-z)*m.nz>d*.72});if(!o)continue;hechos.push([x,z]);const [u,v]=o.P(o.L*.5,.06),ya=Math.max(m.cable,m.yb(m.L/2)+4.1),yb=Math.max(o.cable,o.yb(o.L/2)+4.1);cruces.push([r2(x),r2(ya),r2(z),r2(u),r2(yb),r2(v)])}}
// Cruces documentados: Travesía da Marina (ante el antiguo casino), Pardo de Cela y praza dos Abastos
// ————— 5 · Calzada: sumideros, hierba y hojas de la junta del bordillo —————
const arboles=[...ciudad.trees],sum=[...S.filter(q=>q[0]==='SUMIDERO')];const tramos=new Map();for(const q of B){if(!tramos.has(q[6]))tramos.set(q[6],[]);tramos.get(q[6]).push(q)}
const rejas42=[-150,-104,-54,-24,12,44,-222,-262,-298];
for(const [id,L] of tramos){let ult=-1e9;L.sort((a,b)=>a[8]-b[8]);for(const [x,z,y,yt,nx,nz,,n,s] of L){const g=Math.atan2(nx,nz)
  if(s-ult>24+10*azar(id,s)&&lejos(sum,x,z,15)&&!(z>495&&z<560&&x>-310&&x<60&&rejas42.some(r=>Math.abs(r-x)<9))){ult=s;sum.push([x,z]);pon('SUMIDERO',x-nx*.2,y+.012,z-nz*.2,g);manchas.push([0,r2(x-nx*.3),r2(y),r2(z-nz*.3),r3(g),.95,.5,.55])}
  const cerca=arboles.some(([a,b])=>Math.hypot(a-x,b-z)<5.5)
  for(let k=0;k<4;k++){const t=(k-1.5)*.5,X=x+nz*t-nx*.035,Z=z-nx*t-nz*.035,a=azar(X.toFixed(1),Z.toFixed(1));if(a<.085)pon(a<.04?'HIERBA_A':a<.07?'HIERBA_B':'HIERBA_C',X,y+.004,Z,a*700,0,.6+5*a);else if(a<(cerca?.34:.105))pon(a<.1||a>.2?'HOJAS_B':'HOJAS_A',X-nx*.22,y+.006,Z-nz*.22,a*900,0,.55+.3*azar(a))}
 }}
// Aceite y goma en las plazas de aparcamiento medidas sobre la ortofoto
const inf=JSON.parse(fs.readFileSync('infraestructura-viaria/catalogo/infraestructura.json')),pl=inf.plazas.filter(q=>azar(q.id)<.55).map(q=>[q.juego[0],q.juego[2],q.giro,q.id])
// Parches y remiendos en calzada
const parches=B.filter((q,i)=>azar(q[6],q[8],'pa')<.045).map(q=>[q[0]-q[4]*(1+1.8*azar(q[0])),q[1]-q[5]*(1+1.8*azar(q[1])),Math.atan2(q[4],q[5]),'p'])
for(const [L,t] of [[pl,2],[parches,3]]){const y=await mide(L,([x,z],suelo)=>{const h=suelo(x,z);if(h==null)return null;const d=[[.5,0],[-.5,0],[0,.5],[0,-.5]].map(([a,b])=>suelo(x+a,z+b));return d.some(v=>v==null||Math.abs(v-h)>.07)?null:[h,(d[0]-d[1]),(d[2]-d[3])]});L.forEach(([x,z,g,id],i)=>{const h=y[i];if(h)manchas.push([t,r2(x),r2(h[0]),r2(z),r3(g+azar(x)*.3),r2(t===2?.5+.5*azar(id,'a'):.7+1.3*azar(x,z)),r2(t===2?.4+.4*azar(id,'b'):.5+.9*azar(z,x)),r2(.3+.45*azar(x,'i')),r3(h[1]),r3(h[2])])})}
// ————— 6 · Piezas documentadas —————
const bord_=(x0,x1,signo,z0,z1)=>B.filter(q=>q[0]>x0&&q[0]<x1&&q[1]>z0&&q[1]<z1&&q[5]*signo>.3).sort((a,b)=>a[0]-b[0]),REF=[]
const bolas=(x0,x1,signo,z0,z1,paso)=>{let u=null;for(const q of bord_(x0,x1,signo,z0,z1)){if(u&&Math.hypot(q[0]-u[0],q[1]-u[1])<paso)continue;u=q;REF.push(['BOLA',q[0]+q[4]*.3,q[1]+q[5]*.3,0])}}
bolas(-17,58,1,517,535,3.7)        // Avenida de Galicia, acera de las casas
bolas(-253,-222,1,518,560,3.9)     // Travesía da Marina, ante el antiguo casino
bolas(-322,-300,1,596,620,4);bolas(-410,-386,1,600,625,4)   // Praza de Lugo y Navia Castrillón
// Vista: pano, rumbo del juego (adelante), distancia al frente y a la derecha
const vista=(px,pz,rumbo)=>{const f=[-Math.sin(rumbo),-Math.cos(rumbo)],d=[-f[1],f[0]];return (a,r)=>[px+f[0]*a+d[0]*r,pz+f[1]*a+d[1]*r]}
{const v=vista(-16.21,519.21,-1.57);for(const a of [9.1,11.4,13.7,16.1])REF.push(['SOTERRADO',...v(a,-8.6),Math.PI])}
{const v=vista(-257.64,538.82,-1.25);REF.push(['SOTERRADO',...v(6.8,4.1),0],['BUZON_CORREOS',...v(40,-7.6),Math.PI])}
{const v=vista(-124.94,513.35,1.57);let a=12.6;for(const [id,q] of [['CONT_AMARILLO',1],['CONT_AMARILLO',1],['CONT_VERDE',0],['CONT_VERDE',0],['CONT_VERDE',0],['CONT_AZUL',0]]){const x=v(a,-4);if(q)REF.push(['PROTECTOR',...x,Math.PI]);REF.push([id,...x,Math.PI]);a+=q?2.05:1.5}}
{const v=vista(59.58,626.36,.2);REF.push(['JARDINERA',...v(16.7,-2.3),.15],['JARDINERA',...v(24,-1.9),.15])}
{const v=vista(49.9,569.65,1.2);REF.push(['JARDINERA',...v(16.5,7.2),1.1])}
{const v=vista(80.11,704.21,.2);REF.push(['PAPELERA',...v(8,7.2),0])}
for(const [x,z] of [[51.5,558.8],[51.6,562.6],[51.7,566.4],[51.6,570.2]])REF.push(['TIESTO',x,z,0])   // hilera de tiestos negros ante la terraza de la praza dos Abastos
{const v=vista(21.39,551.76,1.57);for(let i=0;i<4;i++)REF.push(['REJA_CALLE',...v(4.4+i,-1.5),0])}
// Nada de esto en la boca de una calle: se descarta lo que caiga a menos de 1,9 m de un eje
const eje=(x,z)=>ciudad.roads.some(([,t,,P])=>/primary|tertiary|residential|living|pedestrian/.test(t)&&P.some((q,i)=>{if(!i)return false;const [a,b]=P[i-1],[c,d]=q,L=(c-a)**2+(d-b)**2||1,u=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/L));return Math.hypot(a+(c-a)*u-x,b+(d-b)*u-z)<1.9}))
for(let i=REF.length-1;i>=0;i--)if(!/REJA/.test(REF[i][0])&&eje(REF[i][1],REF[i][2])){console.log('en boca de calle',REF[i][0],r2(REF[i][1]),r2(REF[i][2]));REF.splice(i,1)}
const yR=await mide(REF.map(q=>[q[1],q[2]]),([x,z],suelo)=>{const h=suelo(x,z);return h==null?null:[h,suelo(x+.3,z)-suelo(x-.3,z),suelo(x,z+.3)-suelo(x,z-.3)]})
REF.forEach(([id,x,z,g],i)=>{const h=yR[i];if(!h||/REJA/.test(id)&&Math.abs(h[1])>.12)return console.log('sin suelo',id,x,z);pon(id,x,h[0]+(/REJA/.test(id)?.014:0),z,g,0,1,/REJA/.test(id)?h[1]/.6:0,/REJA/.test(id)?h[2]/.6:0)})
// ————— 6 b · Placas con el nombre de la calle, en la esquina de cada cruce. Nombres de OpenStreetMap; posición y diseño provisionales (C) —————
const placas=[],V_=new Map();for(const [,t,,P,n] of ciudad.roads)if(n&&!/footway|path|service|link/.test(t)){if(!V_.has(n))V_.set(n,[]);V_.get(n).push(P)}
const seg=(P,x,z)=>{let m=[1e9];for(let i=1;i<P.length;i++){const [a,b]=P[i-1],[c,d]=P[i],L=(c-a)**2+(d-b)**2||1,t=Math.max(0,Math.min(1,((x-a)*(c-a)+(z-b)*(d-b))/L)),X=a+(c-a)*t,Z=b+(d-b)*t,q=Math.hypot(X-x,Z-z);if(q<m[0])m=[q,(c-a)/Math.sqrt(L),(d-b)/Math.sqrt(L)]}return m}
for(const [n,W] of V_)for(const P of W)for(const [x,z] of [P[0],P.at(-1),...P.filter((_,i)=>i&&i<P.length-1)]){if(!en(x,z)||z<500)continue
 const cruza=[...V_].some(([o,w])=>o!==n&&w.some(q=>seg(q,x,z)[0]<2.5));if(!cruza||placas.some(q=>q[0]===n&&Math.hypot(q[1]-x,q[3]-z)<34))continue
 let mejor=null;for(const m of C){if(m.L<1.7)continue;const [cx,cz]=m.P(m.L/2);if(Math.hypot(cx-x,cz-z)>m.L/2+15)continue
  for(const l of [.62,m.L-.62]){const [a,b]=m.P(l,.04),d=Math.hypot(a-x,b-z);if(d>15)continue;const s=seg(P,a,b);if(s[0]>7.5||Math.abs(s[1]*m.ux+s[2]*m.uz)<.86)continue
   const base=m.yb(l)-m.k;let y=null;for(let h=2.45;h<3.9;h+=.08)if(m.huecos.every(o=>l+.36<o[0]||l-.36>o[1]||base+h+.4<o[2]||base+h-.04>o[3])&&base+h+.5<m.top){y=base+h;break}
   if(y!=null&&(!mejor||d<mejor[0]))mejor=[d,a,y+m.k+.17,b,m.g,m]}}
 if(mejor)placas.push([n,r2(mejor[1]),r2(mejor[2]),r2(mejor[3]),r3(mejor[4])])}
console.log('placas',placas.length,new Set(placas.map(q=>q[0])).size)
// ————— 6 c · Muros de la ría: argollas y escalas de pates en el cantil (C) —————
{const L=[];for(let x=-415;x<172;x+=11)L.push([x,500]);const y=await mide(L,([x],suelo,c)=>{let a=null;for(let z=512;z>395;z-=.5){const t=c.suelo(x,z);c.tercera.col.preparar(x,z,true);const h=c.tercera.col.suelo(x,z,(a??t)+1.1);if(a!=null&&a>-2.4&&a<1.5&&(h==null||h<a-1.7)){let u=z+.5,v=z;for(let i=0;i<5;i++){const m=(u+v)/2,q=c.tercera.col.suelo(x,m,a+1.1);q!=null&&q>a-1.7?u=m:v=m}return [v,a]}if(h!=null)a=h}return null})
 const Q=L.map(([x],i)=>y[i]&&[x,...y[i]]).filter(Boolean);Q.forEach(([x,z,h],i)=>{const a=Q[i-1]??Q[i],b=Q[i+1]??Q[i];if(Math.abs(a[1]-z)>9||Math.abs(b[1]-z)>9)return;const g=Math.atan2(b[1]-a[1],-(b[0]-a[0]));pon(i%5===2?'ESCALA':'ARGOLLA',x-.0*g,h-(i%5===2?.05:.75),z-.03,Math.PI-Math.atan2(b[1]-a[1],b[0]-a[0]))});console.log('cantil',Q.length)}
// ————— 7 · Hojas bajo los árboles —————
{const L=[];for(const [x,z] of arboles)if(en(x,z))for(let i=0;i<5;i++){const a=azar(x,z,i)*6.28,r=.7+3.1*azar(z,x,i);L.push([x+Math.cos(a)*r,z+Math.sin(a)*r])}const y=await mide(L,([x,z],suelo)=>{const h=suelo(x,z);if(h==null)return null;const d=[suelo(x+.3,z),suelo(x-.3,z),suelo(x,z+.3),suelo(x,z-.3)];return d.some(v=>v==null||Math.abs(v-h)>.05)?null:[h,(d[0]-d[1])/.6,(d[2]-d[3])/.6]});L.forEach(([x,z],i)=>y[i]&&pon(azar(x)<.5?'HOJAS_A':'HOJAS_B',x,y[i][0]+.006,z,azar(z)*6.28,0,.7+.6*azar(x,z),y[i][1],y[i][2]))}
// ————— 8 · Escollera: roca suelta sobre el talud —————
{const L=[];for(let x=-460;x<290;x+=1.5)for(let z=-40;z<310;z+=1.5){const X=x+(azar(x,z)-.5)*1.3,Z=z+(azar(z,x)-.5)*1.3;if([[0,0],[1.1,0],[-1.1,0],[0,1.1],[0,-1.1]].every(([a,c])=>[1,2,10,12,255].includes(capa(X+a,Z+c)))&&capa(X,Z)!==255)L.push([X,Z])}
 const y=await mide(L,([x,z],suelo,c)=>{const t=c.suelo(x,z);if(t>-.9||t<-6)return null;const h=suelo(x,z,t+1.8);if(h==null||h>-1.75||h<-4.35||c.grafico.mapas.cesped(x,z))return null;const a=suelo(x+.5,z,h+1.4),b=suelo(x-.5,z,h+1.4),d=suelo(x,z+.5,h+1.4),e=suelo(x,z-.5,h+1.4);if([a,b,d,e].some(v=>v==null))return null;const k=Math.hypot(a-b,d-e);return k>.16&&k<1.5?[h]:null})
 const T=[0x8f8b82,0x7d7a73,0xa09b90,0x6d6a64,0x86827a,0x777268];let n=0;L.forEach(([x,z],i)=>{const h=y[i];if(!h)return;n++;const e=.55+1.25*azar(x,z,'r')**1.6;pon('ROCA',x,h[0]-.1,z,azar(x)*6.28,h[0]<-3.2?[0x4c4f41,0x55564f,0x474b3c][i%3]:T[i%6],e);if(h[0]>-2.6&&azar(z,'hr')<.2)pon('HIERBA_C',x+.5,h[0]+.02,z+.3,azar(x)*6,0,1.3)});console.log('rocas',n)}
// ————— 9 · Césped: matas sobre las praderas que se pisan o se ven de cerca —————
const G=[];for(const [,t,,P] of ciudad.roads)for(let i=1;i<P.length;i++){const [x,z]=P[i-1],[u,v]=P[i],L=Math.hypot(u-x,v-z),n=Math.max(1,Math.round(L/6));for(let k=0;k<n;k++)G.push([x+(u-x)*k/n,z+(v-z)*k/n])}
const cas=new Set(G.flatMap(([x,z])=>{const o=[];for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)if(i*i+j*j<11)o.push((Math.floor(x/6)+i)+'|'+(Math.floor(z/6)+j));return o})),V=[]
for(const k of cas){const [i,j]=k.split('|').map(Number);for(let a=0;a<7;a++)for(let c=0;c<7;c++){const x=i*6+(a+azar(k,a,c))*6/7,z=j*6+(c+azar(c,k,a))*6/7;if(en(x,z)&&[[0,0],[.45,0],[-.45,0],[0,.45],[0,-.45]].every(([a,c])=>capa(x+a,z+c)===8))V.push([x,z])}}
console.log('candidatas de césped',V.length)
const yV=await mide(V,([x,z],suelo,c)=>{const h=suelo(x,z);return h==null||h<-1.9||h-c.suelo(x,z)>.45?null:h})
const Q=[];V.forEach(([x,z],i)=>{if(yV[i]!=null)Q.push([x,z,yV[i]])});Q.sort((a,b)=>Math.floor(a[0]/12)-Math.floor(b[0]/12)||Math.floor(a[1]/12)-Math.floor(b[1]/12)||a[0]-b[0])
{const n=Q.length,o=new Int16Array(n*3);Q.forEach(([x,z,y],i)=>{o[i]=Math.round(x*60);o[n+i]=Math.round(z*30);o[2*n+i]=Math.round(y*200)});for(let c=0;c<3;c++)for(let i=n-1;i>0;i--)o[c*n+i]-=o[c*n+i-1];const u=new Uint8Array(o.buffer),q=new Uint8Array(u.length);for(let i=0;i<o.length;i++){q[i]=u[i*2];q[o.length+i]=u[i*2+1]}const z=deflateSync(q,{level:9});fs.writeFileSync('milimetro48/verde48.bin',z);console.log('césped',n,'matas',(z.length/1024|0)+' KB')}
fs.writeFileSync('milimetro48/sitios48.json',JSON.stringify({piezas:S.sort((a,b)=>a[0].localeCompare(b[0])),muros,chorros,manchas,mazos,cruces,placas})+'\n')
fs.writeFileSync('/tmp/bordillos48.json',JSON.stringify(B))
const n={};for(const q of S)n[q[0]]=(n[q[0]]||0)+1;console.log(n,'total',S.length,{muros:muros.length,chorros:chorros.length,manchas:manchas.length,mazos:mazos.length,cruces:cruces.length},(fs.statSync('milimetro48/sitios48.json').size/1024|0)+' KB');await b.close()
