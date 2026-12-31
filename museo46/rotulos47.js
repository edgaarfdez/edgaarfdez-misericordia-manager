// Cartelas, paneles y muro cronológico: se dibujan una vez en páginas compartidas y cada página es una sola malla. La luz de la sala también les llega.
import * as T from 'three'
import {texto47} from './textos47.mjs'
const LADO=2048,M=6,SERIF='Georgia,"Times New Roman",serif',SANS='system-ui,-apple-system,"Segoe UI",sans-serif'
const PXM={atril:1000,placa:900,panel:420,hito:400,dintel:300,letrero:240,direccional:420,numero:300,mesa:420,salida:500,pictograma:640}
const HUESO='#efe8d8',ORO='#c9a35c',CARBON='#1c1d1f',GRIS='#a9a294'
/** Parte un texto en líneas que caben en w. */
function lineas(x,t,w){const r=[];let l='';for(const p of t.split(' ')){const n=l?l+' '+p:p;if(l&&x.measureText(n).width>w){r.push(l);l=p}else l=n}r.push(l);return r}
/** Escribe un párrafo y devuelve la y siguiente. Si no cabe en maxH, reduce el cuerpo. */
function parrafo(x,t,X,Y,w,maxH,px,{fuente=SANS,peso=400,color=HUESO,aire=1.32,min=.6}={}){
 let k=px,L;for(;;){x.font=`${peso} ${k}px ${fuente}`;L=lineas(x,t,w);if(L.length*k*aire<=maxH&&L.every(l=>x.measureText(l).width<=w)||k<px*min)break;k*=.95}
 x.fillStyle=color;for(const l of L){x.fillText(l,X,Y+k);Y+=k*aire}return Y
}
const DIBUJA={
 atril(x,w,h,c){x.fillStyle='#ece6d8';x.fillRect(0,0,w,h);x.fillStyle=ORO;x.fillRect(0,0,w,h*.018);const m=w*.055;x.textAlign='left';
  let y=parrafo(x,c.t,m,h*.075,w-2*m,h*.27,h*.118,{fuente:SERIF,peso:600,color:'#1d1b18',aire:1.12});y=parrafo(x,c.s,m,y+h*.02,w-2*m,h*.14,h*.066,{color:'#7c5a22',peso:500,aire:1.2});
  parrafo(x,c.d,m,y+h*.035,w-2*m,h*.86-y-h*.03,h*.074,{color:'#2c2924',aire:1.28});x.fillStyle='#c9c0ab';x.fillRect(m,h*.885,w-2*m,Math.max(1,h*.004));parrafo(x,c.e,m,h*.893,w-2*m,h*.09,h*.054,{color:'#6d655a'})},
 panel(x,w,h,c){x.fillStyle='#22262a';x.fillRect(0,0,w,h);const m=w*.075;x.textAlign='left';x.fillStyle=ORO;x.fillRect(m,h*.10,w*.09,h*.010);
  let y=parrafo(x,c.t,m,h*.135,w-2*m,h*.24,h*.115,{fuente:SERIF,peso:600,aire:1.1});y+=h*.045;const n=c.p?h*.82:h*.92;c.d.forEach((t,i)=>{y=parrafo(x,t,m,y,w-2*m,(n-y)*(i?1:.62),h*.058,{color:'#ddd6c6',aire:1.36})+h*.028});if(c.p)parrafo(x,c.p,m,h*.86,w-2*m,h*.08,h*.05,{color:ORO,peso:500})},
 hito(x,w,h,c){const m=w*.07;x.textAlign='left';x.fillStyle=ORO;x.fillRect(0,h*.300,w,h*.0035);x.beginPath();x.arc(m+w*.03,h*.302,w*.034,0,7);x.fill();
  parrafo(x,c.a,m,h*.165,w-2*m,h*.13,w*.27,{fuente:SERIF,color:'#f3ead6',aire:1});let y=parrafo(x,c.t,m,h*.345,w-2*m,h*.15,w*.098,{fuente:SERIF,peso:600,aire:1.14});y=parrafo(x,c.d,m,y+h*.016,w-2*m,h*.26,w*.071,{color:'#d8d1c1',aire:1.36});parrafo(x,c.f,m,y+h*.02,w-2*m,h*.09,w*.056,{color:GRIS})},
 letrero(x,w,h,c){x.textAlign='center';parrafo(x,c.t,w/2,h*.13,w*.94,h*.46,h*.40,{fuente:SERIF,peso:600,color:'#f4ead2',aire:1});x.fillStyle=ORO;x.fillRect(w*.44,h*.635,w*.12,h*.018);parrafo(x,c.s,w/2,h*.70,w*.94,h*.22,h*.145,{color:'#d6c7a6',aire:1})},
 dintel(x,w,h,c,r){x.textAlign='left';x.fillStyle='#e9dfc9';x.font=`600 ${h*.98}px ${SERIF}`;x.fillStyle=ORO;x.fillText(r.num,0,h*.80);const a=x.measureText(r.num).width;parrafo(x,c.t,a+h*.36,h*.14,w-a-h*.4,h*.7,h*.52,{fuente:SERIF,color:'#ece4d2',aire:1})},
 direccional(x,w,h,c){x.textAlign='left';x.fillStyle='#2a2925';const p=h/c.l.length;c.l.forEach(([n,t],i)=>{x.font=`600 ${p*.60}px ${SERIF}`;x.fillStyle='#8c6a2d';x.fillText(n,w*.02,p*(i+.70));parrafo(x,t,w*.20,p*(i+.27),w*.80,p*.6,p*.32,{color:'#2a2925',peso:500,aire:1.1});if(i){x.fillStyle='rgba(60,54,44,.25)';x.fillRect(0,p*i,w,2)}})},
 numero(x,w,h,c){x.textAlign='center';x.font=`600 ${h*1.0}px ${SERIF}`;x.fillStyle='#8c6a2d';x.fillText(c.t,w/2,h*.84)},
 mesa(x,w,h,c){x.textAlign='center';parrafo(x,c.t,w/2,h*.30,w*.8,h*.2,h*.15,{fuente:SERIF,peso:600,color:'#3a352c',aire:1});parrafo(x,c.d,w/2,h*.54,w*.84,h*.3,h*.085,{color:'#5a5346'})},
 placa(x,w,h,c){x.fillStyle='#ece6d8';x.fillRect(0,0,w,h);x.fillStyle=ORO;x.fillRect(0,0,w,h*.03);x.textAlign='center';parrafo(x,c.t,w/2,h*.13,w*.92,h*.45,h*.40,{fuente:SERIF,peso:600,color:'#1d1b18',aire:1});parrafo(x,c.s,w/2,h*.62,w*.92,h*.28,h*.21,{color:'#7c5a22',aire:1})},
 salida(x,w,h,c){x.fillStyle='#0f6b3c';x.fillRect(0,0,w,h);x.textAlign='center';x.fillStyle='#fff';x.font=`700 ${h*.56}px ${SANS}`;x.fillText(c.t,w/2,h*.70)},
 pictograma(x,w,h){x.fillStyle='#b3171c';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.fillRect(w*.38,h*.34,w*.24,h*.50);x.fillRect(w*.44,h*.20,w*.12,h*.12);x.lineWidth=w*.05;x.strokeStyle='#fff';x.beginPath();x.moveTo(w*.56,h*.24);x.quadraticCurveTo(w*.80,h*.26,w*.74,h*.60);x.stroke()}}
 
/** Esquina superior izquierda, derecha y abajo de cada soporte, en metros del juego (y arriba, z negativa hacia el fondo). */
export function plano47(r){
 const a=r.g*Math.PI/180,c=Math.cos(a),s=Math.sin(a),K=([x,y,z])=>[r.x+x*c-y*s,r.z+z,-(r.y+x*s+y*c)],w=r.w,h=r.h
 if(r.tipo==='atril'){const q=35*Math.PI/180,C=Math.cos(q),S=Math.sin(q),e=.0185,o=[0,-.03-S*e,C*e],p=(u,v)=>K([u*w/2,o[1]+v*h/2*C,o[2]+v*h/2*S]);return {v:[p(-1,1),p(1,1),p(1,-1),p(-1,-1)],n:[s*S,C,c*S]}}
 if(r.tipo==='mesa'){const p=(u,v)=>K([u*w/2,v*h/2,.004]);return {v:[p(-1,1),p(1,1),p(1,-1),p(-1,-1)],n:[0,1,0]}}
 const e=-(r.d??0)/2-.005,p=(u,v)=>K([u*w/2,e,v*h/2]);return {v:[p(-1,1),p(1,1),p(1,-1),p(-1,-1)],n:[s,0,c]}
}
/** sondea(x,z,planta,luz) lee la sonda de luz horneada. Devuelve {mallas,destruir}. */
export function rotulos47({rotulos,comunes,sondea,luz}){
 const L=rotulos.map(r=>({r,c:texto47(r)})).filter(q=>q.c||(console.warn('Rótulo sin texto:',q.r.tipo,q.r.clave),false)).map(q=>({...q,w:Math.round(q.r.w*PXM[q.r.tipo]),h:Math.round(q.r.h*PXM[q.r.tipo])})).sort((a,b)=>b.h-a.h)
 const pag=[];let P=null
 for(const q of L){for(P of pag){for(const e of P.e)if(q.h<=e.h&&e.x+q.w+M<=LADO){q.p=P;q.x=e.x;q.y=e.y;e.x+=q.w+M;break}if(q.p)break;if(P.y+q.h+M<=LADO){P.e.push({x:q.w+M,y:P.y,h:q.h});q.p=P;q.x=0;q.y=P.y;P.y+=q.h+M;break}}if(!q.p){P={y:q.h+M,e:[{x:q.w+M,y:0,h:q.h}],L:[]};pag.push(P);q.p=P;q.x=0;q.y=0}q.p.L.push(q)}
 const mallas=pag.map(P=>{
  const C=document.createElement('canvas');C.width=LADO;C.height=Math.min(LADO,Math.ceil(P.y/256)*256);const x=C.getContext('2d');x.textBaseline='alphabetic'
  const n=P.L.length,pos=new Float32Array(n*12),uv=new Float32Array(n*8),ld=new Float32Array(n*12),ln=new Float32Array(n*12),ix=[]
  P.L.forEach((q,i)=>{const {r,c,w,h}=q;x.save();x.translate(q.x,q.y);x.beginPath();x.rect(0,0,w,h);x.clip();DIBUJA[r.tipo](x,w,h,c,r);x.restore()
   const G=plano47(r),k=[.6,0],cx=r.x+G.n[0]*k[0],cz=-r.y+G.n[2]*k[0];sondea(cx,cz,0,luz);const f=.5+.5*G.n[1],a=luz.ad.clone().multiplyScalar(f).addScaledVector(luz.bd,1-f),b=luz.an.clone().multiplyScalar(f).addScaledVector(luz.bn,1-f)
   G.v.forEach((v,j)=>{pos.set(v,(i*4+j)*3);uv.set([(q.x+(j===1||j===2?w-.5:.5))/C.width,1-(q.y+(j>1?h-.5:.5))/C.height],(i*4+j)*2);a.toArray(ld,(i*4+j)*3);b.toArray(ln,(i*4+j)*3)});ix.push(i*4,i*4+3,i*4+2,i*4,i*4+2,i*4+1)})
  const t=new T.CanvasTexture(C);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.premultiplyAlpha=true
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('ld',new T.BufferAttribute(ld,3));g.setAttribute('ln',new T.BufferAttribute(ln,3));g.setIndex(ix)
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{mapa:{value:t},dia:comunes.dia,noche:comunes.noche,medio:comunes.medio},transparent:true,depthWrite:false,premultipliedAlpha:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,
   vertexShader:'attribute vec3 ld,ln;uniform vec3 dia,noche;varying vec2 u;varying vec3 l;void main(){u=uv;l=ld*dia+ln*noche;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',
   // Nunca más oscuro que la media de la sala: una cartela en penumbra no sirve
   fragmentShader:'uniform sampler2D mapa;uniform float medio;varying vec2 u;varying vec3 l;void main(){vec4 c=texture2D(mapa,u);if(c.a<.01)discard;float y=dot(l,vec3(.2126,.7152,.0722));vec3 q=max(l,l/max(y,.001)*medio*.95);gl_FragColor=vec4(c.rgb*min(q,vec3(medio*2.2)),c.a);}'}))
  m.name='Rotulos47';m.renderOrder=1;m.userData.px=C.width*C.height;return m})
 return {mallas,destruir(){for(const m of mallas){m.material.uniforms.mapa.value.dispose();m.material.dispose();m.geometry.dispose();m.removeFromParent()}}}
}
