import {Biblioteca,Multitud} from '../mise41/avatar/mm-animacion.js'
import {hornearPorPasos} from '../mise41/avatar/hornear39.js'
import {porPasos} from '../pasos39.mjs'
import {suma46} from '../acciones46/clips46.js'
import catalogo from '../personajes/01-movimiento-humano/animaciones/catalogo.json'
import colores from '../personajes/01-movimiento-humano/modelos/colores.json'

let preparada
async function cargar(){
 const B=new Biblioteca(async ruta=>{
  const id='cuerpoViva'
  const datos=await globalThis.__nucleo.leer(id)
  globalThis.__nucleo.soltar(id)
  return datos.slice().buffer
 })
 B.catalogo=catalogo
 const R=await B.talla('hombre',{lods:[1],familias:[]})
 await suma46(R)   // los pasos de los portadores son los mismos que usa el protagonista: una sola copia
 const lista=['izq','der'].flatMap(l=>['andar','parado'].map(f=>'trono_'+l+'_'+f))
 const horneado=await porPasos(hornearPorPasos(R,lista,20,1),5)
 return {R,lista,horneado}
}
export async function cargarCuadrilla(raiz){
 const {R,lista,horneado}=await(preparada??=cargar())
 const m=new Multitud(R,lista,{max:48,lod:1,colores,horneado})
 m.malla.name='Portadores · varal izquierdo y derecho'
 raiz.add(m.malla)
 return {
  abrir(dt){m.avanza(dt);m.malla.count=0;m.malla.userData.cofrades=[]},
  colocar(id,p,lado,marcha,escala){
   const clip='trono_'+(lado>0?'izq':'der')+'_'+(marcha?'andar':'parado')
   m.crea({...p,giro:p.a,escala,clip,fase:(m.t/R.fichas[clip].duracion_s)%1,
    tintes:{piel:0xd19c7d,pelo:0x322622,superior:0x65182c,inferior:0x261e28,calzado:0x211920}})
   m.malla.userData.cofrades.push(id)
  },
  destruir(){m.destruye()}
 }
}
