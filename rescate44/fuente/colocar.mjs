// Decide dónde va cada pieza rescatada y mide la cota del suelo sobre la malla de colisión del juego.
//   node rescate44/fuente/colocar.mjs /tmp/anclas44.json juego.html   → rescate44/calle44.json
// Reglas: solo la villa (z > 505; la orilla de la Misericordia no se toca). Certeza C en todas: ambientación provisional, no levantamiento.
import fs from 'node:fs'
import {abrir} from '../../audit/fluido/arnes.mjs'
const A=JSON.parse(fs.readFileSync(process.argv[2])),comercios=JSON.parse(fs.readFileSync('comercios39.json'))
const azar=(...v)=>{let h=2166136261;for(const x of v)for(const c of String(x))h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>13;h=Math.imul(h,0x5bd1e995);return ((h^h>>>15)>>>0)/4294967296}
const en=(x,z)=>z>505&&z<880&&x>-420&&x<420,r3=v=>+v.toFixed(3),lejos=(L,x,z,d)=>L.every(([a,b])=>Math.hypot(a-x,b-z)>=d)
const P=[],pon=(m,x,y,z,g,c=0)=>P.push([m,r3(x),y==null?null:r3(y),r3(z),r3(g),c])
const dir=a=>{const x=a.q[0]-a.p[0],z=a.q[2]-a.p[2],l=Math.hypot(x,z);return [x/l,z/l]}
const vistos=new Set(),una=a=>{const k=[a.t,...(a.p??a.q0).map(v=>Math.round(v*4))].join();if(vistos.has(k))return false;vistos.add(k);return Number.isFinite(a.k)}
const portales=A.filter(a=>a.t==='portal'&&una(a)&&en(a.p[0],a.p[2])).map(a=>({...a,n:dir(a)})),balcones=A.filter(a=>a.t==='balcon'&&una(a)&&en(a.p[0],a.p[2])).map(a=>({...a,n:dir(a)}))
// 1 · geranios en la barandilla
const TINTE=[0xb3202a,0xc4476e,0xe8e2da,0xc02a3e,0xd98a2b,0x8f3f8a]
for(const b of balcones){
 if(azar(b.id,b.l,'g')>(b.viejo?.34:.15)||b.cierre==='#')continue
 const [nx,nz]=b.n,m=b.w>3.2?2:1,c=TINTE[Math.floor(azar(b.id,'c')*6)],piedra=b.cierre==='~'
 for(let i=0;i<m;i++){const s=m>1?(i-.5)*b.w*.5:(azar(b.l,b.id,'s')-.5)*Math.max(0,b.w-1.1);pon('JARDINERA_BALCON',b.p[0]+nz*s+nx*(piedra?-.1:.07),b.p[1]+b.k+(piedra?.99:.56),b.p[2]-nx*s+nz*(piedra?-.1:.07),Math.atan2(nx,nz),c)}
}
// 2 · portales: portero automático y armario de contador en el machón, si hay sitio
const muros=A.filter(a=>a.t==='muro'&&Number.isFinite(a.k)&&en(a.q0[0],a.q0[2]))
const libre=(m,x,y0,y1,s)=>x-s>.05&&x+s<m.L-.05&&m.huecos.every(([a,b,c,d])=>x+s<a||x-s>b||y1<c||y0>d)
for(const m of muros){
 const nx=m.q1[0]-m.q0[0],nz=m.q1[2]-m.q0[2],g=Math.atan2(nx,nz),mios=portales.filter(p=>p.id===m.id&&Math.abs((p.p[0]-m.q0[0])*nx+(p.p[2]-m.q0[2])*nz)<.05&&Math.abs((p.p[0]-m.q0[0])*nz-(p.p[2]-m.q0[2])*nx)<=m.L/2+.1)
 const W=x=>m.W.reduce((a,b)=>Math.abs(b[0]-x)<Math.abs(a[0]-x)?b:a)
 for(const p of mios)for(const s of [1,-1]){const x=p.l+s*(p.w/2+.31);if(!libre(m,x,p.y+1.2,p.y+1.65,.09))continue
  const w=W(x);if(azar(p.id,p.l,'p')<.82)pon('PORTERO_AUTOMATICO',w[1][0]+nx*.004,p.y+1.42+m.k,w[1][2]+nz*.004,g)
  const x2=x+s*.42;if(azar(p.id,p.l,'a')<.38&&libre(m,x2,p.y+.35,p.y+1.05,.25)){const v=W(x2);pon('ARMARIO_CONTADOR',v[1][0]+nx*.012,v[1][1]+.75+m.k,v[1][2]+nz*.012,g)}
  break}
 // 3 · acometidas junto a la fachada y registros en la calle
 if(m.L>4&&azar(m.id,m.n,'q')<.6){const w=W(m.L*(.25+.5*azar(m.id,'r')));pon('TAPA_ACOMETIDA',w[1][0]+nx*.55,null,w[1][2]+nz*.55,g)}
}
const tapas=[];for(const m of muros){if(m.L<5)continue;const nx=m.q1[0]-m.q0[0],nz=m.q1[2]-m.q0[2],x=m.q0[0]+nx*2,z=m.q0[2]+nz*2;if(!lejos(tapas,x,z,15))continue;tapas.push([x,z]);pon(azar(m.id,'u')<.6?'TAPA_REGISTRO_RED':'TAPA_REGISTRO_CUAD',x,null,z,Math.atan2(nx,nz))}
// 4 · cubiertas
for(const c of A){if(c.t!=='cubierta'||!Number.isFinite(c.k)||!c.r.length)continue
 const area=f=>Math.abs(f.reduce((a,[x,z],i)=>{const [u,v]=f[(i+1)%f.length];return a+x*v-u*z},0))/2,F=[...c.r].sort((a,b)=>area(b)-area(a)),tot=F.reduce((a,f)=>a+area(f),0);if(tot<28||!en(F[0][0][0],F[0][0][1]))continue
 const punto=(f,s,alto)=>{const M=Math.max(.01,...f.map(p=>p[2]));let X=0,Z=0,Y=0,S=0;f.forEach(([x,z,y],i)=>{const w=.35+azar(c.id,s,i)*.5+alto*2*y/M;X+=x*w;Z+=z*w;Y+=y*w;S+=w});return [X/S,c.top+Y/S+c.k,Z/S]}
 const f=F[0];if(c.ano<1965?azar(c.id,'ch')<.66:azar(c.id,'ch')<.22){const [x,y,z]=punto(f,'ch',1),[a,b]=[f[0],f[1]];pon('CHIMENEA',x,y-.28,z,Math.atan2(b[0]-a[0],b[1]-a[1]))}
 if(azar(c.id,'an')<.5){const [x,y,z]=punto(F[1]??f,'an',.7);pon('ANTENA_TV',x,y-.12,z,2.2+azar(c.id,'gi')*.3)}   // todas miran al mismo repetidor
 if(c.ano>=1955&&azar(c.id,'sh')<.6){const [x,y,z]=punto(F.at(-1),'sh',.4);pon('SHUNT_VENTILACION',x,y-.02,z,0)}
}
// 5 · puertas de comercio y hostelería. Las tiendas y su uso vienen de OpenStreetMap
const BAR=/^(bar|pub|cafe|restaurant)$/,MESA=/^(bar|pub)$/,FRUTA=/^(greengrocer|convenience|deli)$/,FLORES=/^(restaurant|cafe|hairdresser|beauty|bakery|pastry|clothes|interior_decoration|optician|jewelry)$/
for(const [nombre,uso,,x,,z,nx,nz,w] of comercios){if(!en(x,z))continue
 const g=Math.atan2(nx,nz),sitio=(s,d)=>[x+nz*s+nx*d,z-nx*s+nz*d],cabe=(a,b,r)=>portales.every(p=>Math.hypot(p.p[0]-a,p.p[2]-b)>p.w/2+r)&&lejos(P.filter(p=>/MACETA|PIZARRA|BARRIL|EXPOSITOR/.test(p[0])).map(p=>[p[1],p[3]]),a,b,1),lado=azar(nombre,'l')<.5?1:-1
 const prueba=(m,s,d,r,c)=>{for(const k of [lado,-lado]){const [a,b]=sitio(k*s,d);if(cabe(a,b,r)){pon(m,a,null,b,g+(m==='PIZARRA_MENU'?k*.25:0),c);return}}}
 if(MESA.test(uso))prueba('BARRIL_MESA',w/2-.1,.52,.55)
 if(BAR.test(uso))prueba('PIZARRA_MENU',w/2+.25,.75,.5)
 if(FRUTA.test(uso))prueba('EXPOSITOR_FRUTA',w/2-.6,.55,.95)
 if(FLORES.test(uso)&&azar(nombre,'m')<.6)prueba('MACETA_GRANDE',w/2+.1,.5,.5,[0x8a4a30,0x5a5d60,0x3b3f44,0x9a8a70][Math.floor(azar(nombre,'k')*4)])
}
// 6 · en el juego: faroles existentes y cota real del suelo
const {b,p}=await abrir(process.argv[3],{hash:'captura'});await p.evaluate('__gl.mudo=true;__gl.mip=true');await p.aPie()
const luces=await p.evaluate(()=>[...__cap.farolas.values()].map(f=>[f.x,f.z])),faroles=[]
for(const m of [...muros].sort((a,b)=>azar(a.id,a.n)-azar(b.id,b.n))){
 if(m.L<3.2)continue;const nx=m.q1[0]-m.q0[0],nz=m.q1[2]-m.q0[2]
 const X0=[.5,m.L-.5,m.L*.33,m.L*.66,m.L/2];for(let x=.45;x<m.L-.4;x+=.3)X0.push(x)
 for(const [x,alto] of [3.35,3.05,2.75].flatMap(h=>X0.map(x=>[x,h]))){
  const w=m.W.reduce((a,b)=>Math.abs(b[0]-x)<Math.abs(a[0]-x)?b:a),y=w[2]+alto;if(y>m.top-.6||!libre(m,x,y-.55,y+.3,.22))continue
  const X=w[1][0],Z=w[1][2],Y=w[1][1]+alto+m.k
  if(balcones.some(b=>Math.hypot(b.p[0]-X,b.p[2]-Z)<b.w/2+.75&&b.p[1]+b.k-Y<1.05&&b.p[1]+b.k-Y>-1.7))continue
  if(m.galeria.some((g,i)=>g&&m.y0+m.step*(m.base+i)<y+.5&&m.y0+m.step*(m.base+i+1)>y-.6))continue
  if(!lejos(luces,X,Z,13)||!lejos(faroles,X,Z,15))continue
  faroles.push([X,Z]);pon('FAROL_PARED',X+nx*.03,Y,Z+nz*.03,Math.atan2(nx,nz));break
 }
}
const suelo=await p.evaluate(L=>{const c=__cap.tercera.col;return L.map(([x,z,t])=>{if(t&&[[0,0],[.8,0],[-.8,0],[0,.8],[0,-.8]].some(([i,j])=>__cap.grafico.mapas.cesped(x+i,z+j)))return null;c.preparar(x,z,true);const y=__cap.suelo(x,z),h=(a,b)=>c.suelo(a,b,y+1.6),q=h(x,z);if(q==null)return null;const d=[[.32,0],[-.32,0],[0,.32],[0,-.32]].map(([i,j])=>h(x+i,z+j));return d.some(v=>v==null||Math.abs(v-q)>.07)?null:[q,...d]})},P.filter(p=>p[2]==null).map(p=>[p[1],p[3],/^TAPA/.test(p[0])]))
let k=0,fuera=0;const sale=[];for(const q of P){if(q[2]==null){const s=suelo[k++];if(!s){fuera++;continue}q[2]=r3(s[0]);q.push(r3((s[1]-s[2])/.64),r3((s[3]-s[4])/.64))}sale.push(q)}
// Nada en medio de una puerta
fs.writeFileSync('rescate44/calle44.json','['+sale.sort((a,b)=>a[0].localeCompare(b[0])).map(q=>JSON.stringify(q)).join(',\n')+']\n');const n={};for(const q of sale)n[q[0]]=(n[q[0]]||0)+1
console.log(n,'total',sale.length,'descartadas por suelo irregular',fuera,'faroles previos',luces.length);await b.close()
