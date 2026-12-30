// Fachadas transcritas de fotografías (audit/urbano/documental/fachadas.txt → fachadas_doc.json).
// Dibuja, para el lado descrito, el número y tipo de huecos de cada planta, sus balcones, galerías, bajos y colores.
// Los lados sin descripción siguen con la tipología anterior del inventario.
import originales from './fachadas_doc.json' with {type:'json'}
import revisadas from './viveiro45/fachadas45.json' with {type:'json'}
// 0.45: fachadas corregidas con Street View (ago 2026); la transcripción original del Catastro se conserva en fachadas_doc.json
const datos={...originales,...revisadas}
import {umbral,zocaloCalle} from './asiento'
import {detallada,tipologia,ano} from './constructivo'
const granito=0xb3a38b,sombra=0x46505a
const vidrio=[0x344651,0x556b77,0x45535d,0x40515f]
export const documentado=id=>datos[id]
// Aplica plantas, color y frentes documentados al cuerpo del inventario.
export function conDocumento(id,filas){
 const d=datos[id];if(!d)return filas
 return filas.map((f,n)=>{
  const l=d.l.filter(q=>q.n===n),r={...f,c:d.c,h:d.h?.[n]??f.h}
  if(l.length){r.s=f.s.slice();for(const q of l)r.s[q.j]=2;r.c=l.find(q=>q.c===d.c)?.c??l[0].c}
  return r
 })
}
// Las medianeras vistas no llevan el color de la fachada: en las fotos son enfoscado viejo, cemento o placa ondulada.
// El tono concreto de cada una es una aproximación por época de construcción.
const viejas=[0xcfcabc,0xc4beb0,0xd6d1c4,0xbdb7a8],nuevas=[0xc9c2ae,0xb7b7b1,0xd6cfba,0xc2bcab]
// La piedra vista solo se da por buena en el frente que la foto enseña: los demás lados de esas casas van en revoco neutro (inferido).
const REVOCO=0xe2ddd1
const enPiedra=id=>{const l=datos[id]?.l;return !!l?.length&&l.every(q=>'PRL'.includes(q.a))}
export function muro(id,n,j,c,s){
 const q=datos[id]?.l.find(q=>q.n===n&&q.j===j)
 if(q)return q.c
 return s===0?(ano(id)<1950?viejas:nuevas)[Number(id.replace(/\D/g,''))%4]:enPiedra(id)?REVOCO:c
}
const PESO={E:1.25,K:1.35,W:1.15,T:1.2,D:1.05,R:1.3,'.':.85,v:.85}
const ES_PUERTA=/[PDA]/
// Filas de una fachada de h plantas; las plantas que la foto no aclara repiten la planta tipo.
function plantas(q,h){
 const f=q.f.slice(0,Math.max(1,h))
 while(f.length<h){
  const n=(f[1]??f[0]).replace(/[^\w.]/g,'').length,tipo='V'.repeat(Math.max(1,Math.min(n,6)))
  f.splice(Math.max(1,f.length-1),0,tipo)
 }
 return f
}
// Descripción del lado: la transcrita de foto o, si el generador lo pide (g.s), la que corresponde a su tipología.
const inferidas=new Map()
export function describe(id,n,j,g){
 const q=datos[id]?.l.find(e=>e.n===n&&e.j===j)
 if(q||!g?.s)return q
 if(g.previa)return tipologia(id,g)   // consulta de la cubierta, sin el largo real: no se guarda
 const k=id+':'+n+':'+j
 if(!inferidas.has(k))inferidas.set(k,tipologia(id,enPiedra(id)?{...g,c:REVOCO,t:g.t==='canteria'?'':g.t}:g))
 return inferidas.get(k)
}
describe.datos=datos
// Con detalle completo la fachada levanta su propio muro, con los huecos recortados: el generador no debe dibujarlo.
export const muroPropio=(b,id,n,j,g,fine)=>!!(fine&&b.nivel===2&&describe(id,n,j,g))
export function documentada(b,id,n,j,g,fine){
 const q=describe(id,n,j,g)
 if(!q)return false
 const {pt,F,L,h,step,top}=g,y0=F.y(0),piedra=q.a==='P'||q.a==='S'||q.a==='R'
 const marco=q.marco??(q.a==='S'?0xb0a18a:q.a==='P'||q.a==='R'?0xa8967c:0xd9d3c6),madera=q.k,gal=q.gal??(q.k===0x6e4530||q.k===0x33343a?0xe9e6de:q.k)
 const reja=q.reja??0x32363c,hoja=q.puerta??0x553928,claro=0xe6e3da
 const box=(l,y,d,w,hh,D,col,a)=>b.block(...pt(l,y,d),w,hh,D,col,g.a)
 const rect=(l,y,d,w,hh,col)=>b.quad(pt(l-w/2,y,d),pt(l+w/2,y,d),pt(l+w/2,y+hh,d),pt(l-w/2,y+hh,d),col)
 // Planta que está a pie de calle en este frente.
 const base=Math.max(F.min,Math.min(h-1,F.calle(L/2,0))),filas=plantas(q,h-base)
 if(fine&&b.nivel===2){
  const ff=documentado(id)?.frente
  return detallada(b,id,n,j,g,{...q,principal:ff?ff[0]===n&&ff[1]===j:q.tipo},filas,base)
 }
 b.exacto(true)
 // Bajo de otro material
 if(q.pb!=null){
  const m=Math.max(1,Math.ceil(L/2.4)),yb=Math.min(top-.3,y0+step*(base+(q.pbn||1))-.18)
  for(let i=0;i<m;i++){const s=L*i/m,e=L*(i+1)/m;if(yb>Math.max(F.g(s),F.g(e))+.4)b.quad(pt(s,F.g(s)-.5,.012),pt(e,F.g(e)-.5,.012),pt(e,yb,.012),pt(s,yb,.012),q.pb)}
  if(fine)box(L/2,yb-.02,.05,L,.14,.12,marco)
 }
 b.exacto(false)
 if(fine){
  zocaloCalle(b,pt,F,.02,q.zoc??(piedra?marco:granito),q.zoc!=null?.55:.35,.5,1.05)
  box(L/2,top-.24,.1,L,.2,.22,q.a==='-'?claro:marco);box(L/2,top-.05,.19,L,.1,.42,sombra)
  box(.12,F.g(.12)-.1,.07,.085,top-.3-F.g(.12),.085,0x74736f)
  b.exacto(true)
  if(q.a==='S'){                                        // esquinas de sillería alternada
   const y1=Math.max(F.g(0),F.g(L))-.2,m=Math.ceil((top-.3-y1)/.52)
   for(let i=0;i<m;i++)for(const s of [0,1]){const w=i%2?.52:.3;rect(s?L-w/2:w/2,y1+i*.52,.016,w,.5,i%3?marco:0xb9ab95)}
  }
  if(q.a==='P'||q.a==='R'){                             // hiladas de la sillería
   const y1=Math.min(F.g(0),F.g(L)),m=Math.ceil((top-.4-y1)/.62)
   for(let i=1;i<m;i++)rect(L/2,y1+i*.62,.008,L,.022,0x877a66)
  }
  if(q.alero!=null)box(L/2,top-.16,.5,L+.1,.12,1.05,q.alero)
 }
 b.exacto(true)
 let entrada=0
 filas.forEach((texto,r)=>{
  const f=base+r,volada=texto.includes('^'),cierre=(texto.match(/[=~#]/)||[''])[0],letras=[...texto.replace(/[=~#^]/g,'')]
  const y=y0+step*f,techo=f===h-1?top-.32:y+step
  const pesos=letras.map(c=>PESO[c]||1),W=pesos.reduce((a,c)=>a+c,0)
  if(f<=F.max&&r&&letras.every(c=>'Gg'.includes(c))&&f<=F.min)return
  if(volada&&f>F.max){                                  // cuerpo volado
   box(L/2,y+.02,.36,L-.16,techo-y-.06,.72,q.c)
   if(fine)box(L/2,y-.1,.36,L-.12,.14,.76,marco)
  }
  const D0=volada&&f>F.max?.73:.02
  if(/^G+$/.test(letras.join(''))&&f>F.max&&!F.tapado(L/2,y)){galeria(L/2,L-.12,y,techo,Math.max(2,Math.round(L/.78)));return}
  if(/^X+$/.test(letras.join(''))){
   const lo=f<=F.max?Math.max(y,F.alta(L/2,L*.8)+.05):y
   rect(L/2,lo,.05,L-.1,techo-lo-.06,vidrio[(f+n)%2?0:3])
   if(fine)for(let i=1,m=Math.round(L/1.5);i<m;i++)rect(L*i/m,lo,.07,i%3?.05:.12,techo-lo,i%3?0x23282c:0xd5d8da)
   return
  }
  let ac=0;const tramo=[]
  // Local sin portal: en la foto se entra por una hoja de vidrio dentro del propio escaparate.
  const ff=documentado(id)?.frente,tienda=r===0&&ff&&ff[0]===n&&ff[1]===j&&!letras.some(c=>'PDA'.includes(c))?letras.indexOf('E',letras.filter(c=>c==='E').length>2?1:0):-1
  letras.forEach((c,k)=>{
   const w=L*pesos[k]/W,l=L-(ac+w/2);ac+=L*pesos[k]/W
   if(c==='.')return
   const cal=F.calle(l),bajo=r===0
   if(!bajo&&f<cal||F.tapado(l,y+1))return
   // Un bajo cuya acera sube una planta se abre en la planta que da a la calle; en las puertas, siempre.
   const fy=bajo&&(ES_PUERTA.test(c)||c==='K'||c==='E'||c==='R')?cal:f
   if(bajo&&fy<cal)return
   const Y=y0+step*fy,tch=fy===h-1?top-.32:Y+step,vd=vidrio[(f+k+j)%4]
   if(bajo&&'PDAKER'.includes(c)){
    const aw=Math.min(w-.24,c==='P'?1.12:c==='D'?1.5:c==='A'?1.45:c==='K'?2.7:c==='R'?w-.55:Math.max(2.3,Math.min(w-.5,3.4)))
    const G=F.alta(l,aw),ht=Math.min(c==='E'?2.5:c==='K'?2.6:c==='R'?2.95:2.55,tch-.36-G-.05)
    if(aw<.55||ht<1.7)return
    const e=G+.05,col=c==='E'||c==='R'?vd:hoja,esPuerta='PDA'.includes(c)
    if(fine){rect(l,e-.06,.034,aw+(piedra?.46:.24),ht+(piedra?.3:.2),marco)}
    rect(l,e,.06,aw,ht,col)
    if(esPuerta){if(fine)umbral(b,box,pt,F,l,aw,e,id,granito);else entrada++}
    if(!fine&&k===tienda)entrada++
    if(!fine)return
    if(c==='E'){
     for(let m=1,t=Math.max(2,Math.round(aw/1.1));m<t;m++)rect(l-aw/2+aw*m/t,e,.075,.06,ht,madera)
     rect(l,e,.078,aw,.34,marco);rect(l,e+ht-.42,.08,aw,.05,madera)
     if(k===tienda){
      const d=Math.min(1.05,aw-.1),x=l-aw/2+d/2+.05
      rect(x,e,.082,d+.1,Math.min(ht,2.2),madera);rect(x,e+.02,.088,d-.04,Math.min(ht,2.2)-.1,0x253741)
      rect(x+d*.36,e+.85,.095,.04,.45,0xb9bdbf);umbral(b,box,pt,F,x,d,e,id,granito)
     }
    }else if(c==='K')for(let m=1;m<6;m++)rect(l,e+ht*m/6,.072,aw,.025,0x6b6660)
    else{
     const t=ht>2.25?ht-.42:ht
     if(t<ht)rect(l,e+t+.04,.074,aw-.16,ht-t-.1,vd)
     if(aw>1.25)rect(l,e,.078,.045,t,0x3a2e26)
     for(const s of aw>1.25?[-.25,.25]:[0])for(const [z,o] of [[.16,.74],[1.02,t-1.2]])if(o>.25)rect(l+s*aw,e+z,.07,aw*(aw>1.25?.34:.66),o,(hoja&0xfefefe)>>1)
    }
    if(c==='A'||c==='R')arco(l,e+ht-.44,aw,.44,.082,piedra?marco:q.pb??q.c)
    return
   }
   if(c==='g'&&f>F.max){galeria(l,Math.min(w-.12,3.1),y,techo,Math.max(2,Math.round(Math.min(w-.12,3.1)/.72)));return}
   if(c==='T'){
    const aw=w-.16,lo=Math.max(y,F.alta(l,aw)+.1),ht=techo-.3-lo
    if(ht<1.2)return
    rect(l,lo+.02,.03,aw,ht,0x5d5a55);rect(l,lo+.06,.045,aw*.62,Math.min(2.1,ht-.2),vd)
    if(fine){box(l,y-.02,.2,aw,.14,.42,claro);baranda(l,aw,y+.1,.4,cierre||'=')}
    return
   }
   const balcon='BbL'.includes(c),aw=Math.min(w-.26,c==='W'?2.3:c==='v'?.68:balcon?1.12:1.1),alf=balcon?.12:c==='v'?1.15:c==='W'?.95:.86
   const alto=Math.min(balcon?2.2:c==='v'?.85:1.5,techo-y-alf-.34),v=F.vano(l,aw,y+alf,alto)
   if(!v||aw<.4)return
   const [e,ht]=v
   if(fine)rect(l,e-(balcon?0:.12),D0+.022,aw+(piedra?.44:.2),ht+(piedra?.3:.22)+(balcon?-.1:0),marco)
   rect(l,e,D0+.055,aw,ht,vd)
   if(!fine)return
   if(q.persiana!=null){rect(l-aw*.36,e,D0+.075,aw*.3,ht,q.persiana);rect(l+aw*.36,e,D0+.075,aw*.3,ht,q.persiana)}
   for(const s of [-.5,.5])rect(l+s*(aw-.06),e,D0+.068,.06,ht,madera)
   for(let m=1,t=c==='W'?3:2;m<t;m++)rect(l-aw/2+aw*m/t,e,D0+.07,.06,ht,madera)
   rect(l,e+ht*.68,D0+.072,aw,.05,madera);rect(l,e+ht-.06,D0+.072,aw,.06,madera)
   if(!balcon)box(l,e-.13,D0+.07,aw+.26,.1,.18,marco)
   if(q.arcos&&balcon)arco(l,e+ht-.36,aw,.36,D0+.084,marco)
   if(e>y+alf+.25)return                                  // recortado por la calle: sin vuelo
   if(c==='L')baranda(l,aw+.04,y+.1,.12,'=')
   if(c==='B'&&f>F.max){const bw=Math.min(w-.08,aw+.52);box(l,y-.04,.3,bw,.13,.6,marco);baranda(l,bw,y+.09,.57,cierre||'=')}
   if(c==='b'&&f>F.max)tramo.push([l,w])
  })
  if(fine&&tramo.length&&f>F.max){
   const a=Math.min(...tramo.map(([l,w])=>l-w/2))+.06,e=Math.max(...tramo.map(([l,w])=>l+w/2))-.06,bw=e-a
   box((a+e)/2,y-.05,.4,bw,.14,.8,marco);baranda((a+e)/2,bw,y+.09,.77,cierre||'=')
   for(let m=0,t=Math.max(2,Math.round(bw/1.9));m<t;m++)box(a+bw*(m+.5)/t,y-.3,.24,.16,.26,.46,marco)
  }
 })
 b.exacto(false)
 return true
 // Medio punto: enjutas sobre el dintel del hueco.
 function arco(l,y,w,hh,d,col){
  const t=5,p=i=>[l-w/2*Math.cos(Math.PI*i/t/2),y+hh*Math.sin(Math.PI*i/t/2)],o=i=>[l+w/2*Math.cos(Math.PI*i/t/2),y+hh*Math.sin(Math.PI*i/t/2)]
  if(!fine)return
  for(let i=0;i<t;i++){
   b.tri(pt(l-w/2,y+hh+.01,d),pt(...p(i),d),pt(...p(i+1),d),col);b.tri(pt(l+w/2,y+hh+.01,d),pt(...o(i+1),d),pt(...o(i),d),col)
  }
 }
 function baranda(l,w,y,d,t){
  if(t==='#'){box(l,y-.08,d-.02,w,.98,.1,q.c);return}
  const col=t==='~'?claro:reja,g=t==='~'?.1:.03,m=Math.max(3,Math.min(26,Math.round(w/(t==='~'?.3:.17))))
  box(l,y+.88,d,w,t==='~'?.12:.05,t==='~'?.14:.06,col)
  for(let i=0;i<=m;i++)rect(l+(w-g)*(i/m-.5),y,d,g,.88,col)
  if(d>.3)for(const s of [-1,1]){
   const x=l+s*(w/2-.03)
   b.quad(pt(x,y+.86,.05),pt(x,y+.86,d),pt(x,y+.92,d),pt(x,y+.92,.05),col)
   for(const z of [d*.35,d*.7])b.quad(pt(x,y,z-g/2),pt(x,y,z+g/2),pt(x,y+.88,z+g/2),pt(x,y+.88,z-g/2),col)
  }
 }
 function galeria(l,w,y,techo,m){
  const D=.66,ant=.78,hh=techo-y-.12,alto=hh-ant-.22
  if(!fine){rect(l,y,D*.5,w,hh,gal);rect(l,y+ant,D*.5+.01,w-.1,alto,0x526879);return}
  box(l,y+.02,D/2,w,hh,D,gal);box(l,y-.09,D/2,w+.08,.13,D+.12,marco)
  rect(l,y+ant,D+.012,w-.1,alto,0x526879)
  for(let i=0;i<=m;i++)rect(l+(w-.1)*(i/m-.5),y+ant,D+.026,.065,alto,gal)
  for(const z of [.3,.72])rect(l,y+ant+alto*z,D+.024,w-.1,.05,gal)
  for(let i=0;i<m;i++)rect(l+(w-.1)*((i+.5)/m-.5),y+.2,D+.012,(w-.1)/m-.16,ant-.3,(gal&0xfefefe)-0x101010)
  if(q.arcos)for(let i=0;i<m;i++)arco(l+(w-.1)*((i+.5)/m-.5),y+ant+alto-.34,(w-.1)/m-.06,.34,D+.03,gal)
  for(const s of [-1,1]){const x=l+s*(w/2+.006);b.quad(pt(x,y+ant,.08),pt(x,y+ant,D-.05),pt(x,y+ant+alto,D-.05),pt(x,y+ant+alto,.08),0x526879)}
  for(let i=0,t=Math.max(2,Math.round(w/1.5));i<t;i++)box(l+w*((i+.5)/t-.5),y-.36,.2,.13,.28,.4,marco)
 }
}
