// Viveiro al milímetro (0.48): coherencia de los datos del microdetalle. node --test milimetro48/prueba48.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inflateSync} from 'fflate'
const lee=f=>JSON.parse(readFileSync(new URL(f,import.meta.url))),D=lee('./sitios48.json'),ciudad=lee('../city.json')
const z=inflateSync(readFileSync(new URL('./piezas48.bin',import.meta.url))),n=new DataView(z.buffer,z.byteOffset).getUint32(0,true),indice=JSON.parse(new TextDecoder().decode(z.subarray(4,4+n))).indice
test('Cada pieza colocada existe en el paquete y cada pieza del paquete se usa',()=>{
 const hay=new Set(indice.map(q=>q[0])),usa=new Set(D.piezas.map(q=>q[0]));for(const id of usa)assert(hay.has(id),id)
 const dibujo=readFileSync(new URL('./micro48.js',import.meta.url),'utf8');for(const id of hay)assert(usa.has(id)||dibujo.includes("'"+id+"'")||dibujo.includes('F.'+id),'pieza sin uso: '+id)
})
test('El paquete está completo: bytes, vértices e índices cuadran',()=>{let k=4+n;for(const [id,nv,ni] of indice){const i0=k+nv*(6+3+3+4),I=new Uint16Array(z.slice(i0,i0+ni*2).buffer);assert.equal(ni%3,0,id);for(const v of I)assert(v<nv,id);k=i0+ni*2}assert.equal(k,z.length)})
test('Números finitos, dentro del mapa y sin piezas inclinadas más de lo que se pisa',()=>{
 for(const [id,x,y,z,g,,e,sx=0,sz=0] of D.piezas){for(const v of [x,y,z,g,e,sx,sz])assert(Number.isFinite(v),id);assert(x>-475&&x<475&&z>-130&&z<905&&y>-6&&y<75,id+[x,y,z]);assert(Math.abs(sx)<.4&&Math.abs(sz)<.4,id)}
 for(const k of ['muros','chorros','manchas','mazos','cruces'])for(const q of D[k])assert(q.every(Number.isFinite),k)
})
test('Las piezas grandes dejan libre el centro de las calles',()=>{
 const grande=D.piezas.filter(q=>/^(SOTERRADO|CONT_|PROTECTOR|BUZON_CORREOS|PAPELERA|JARDINERA|BOLA|TIESTO)/.test(q[0]))
 for(const q of grande)for(const [,t,,P,nombre] of ciudad.roads){if(!/primary|tertiary|residential|living|pedestrian/.test(t))continue;for(let i=1;i<P.length;i++){const [a,b]=P[i-1],[c,d]=P[i],L=(c-a)**2+(d-b)**2||1,u=Math.max(0,Math.min(1,((q[1]-a)*(c-a)+(q[3]-b)*(d-b))/L));assert(Math.hypot(a+(c-a)*u-q[1],b+(d-b)*u-q[3])>1.15,q[0]+' en '+nombre+' '+q.slice(1,4))}}
})
test('Las placas llevan solo nombres de calle que existen en la cartografía',()=>{const N=new Set(ciudad.roads.map(r=>r[4]));assert(D.placas.length>60);for(const q of D.placas)assert(N.has(q[0]),q[0])})
test('La suciedad nunca aclara ni cambia la transparencia',()=>{const s=readFileSync(new URL('./micro48.js',import.meta.url),'utf8');assert.match(s,/blendSrc:T\.ZeroFactor,blendDst:T\.SrcColorFactor,blendSrcAlpha:T\.ZeroFactor,blendDstAlpha:T\.OneFactor/);assert.match(s,/userData\.noColision=true/)})
