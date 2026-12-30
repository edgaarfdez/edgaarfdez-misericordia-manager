import {rotulos} from './rotulos39'
import {vestir,vestirPorPasos,usarSuelo} from './grafico/superficies'
import {extraerCopas} from './grafico/copas.mjs'
import {material38,compartido38} from './grafico/material'
import {zocalo,pizarra} from './apoyo32'
import {redPeatonal} from './movilidadJuego31'
import {talud31,ameixoa,paseo31} from './ribera31'
import {fuente30,estacion30} from './fuente30'
import {secciones368,pared368,cantilConservatorio} from './litoral368.mjs'
import {puente29} from './puente29.mjs'
import {lodeiro,espacios28} from './lodeiro28'
import zona28 from './lodeiro28.json'
import {este,espacios27} from './este27'
import zona27 from './este27.json'
import {especiales,templos} from './registro26'
import {norte,espacios} from './norte22'
import {campo21} from './chamorro'
import {viario,sectorizar} from './viarioP0'
import {sectorizarPorPasos} from './fluido/sectores'
import {viejo41,mar41,tierra41,asiento41} from './mise41/ambito41'
import {enFase2} from './fase2/ambito42'
import {fase2PorPasos} from './fase2/fase2'
import {horizonte42} from './fase2/horizonte42'
import {ceroPorPasos} from './cero/cero'
import {coches44} from './cero/coches44'
import {hundirSF} from './cero/sanfrancisco44'
import {arboles44} from './cero/arboles44.mjs'
import {verdear44,arbol44,NUEVAS44} from './cero/verde44.js'
import {orilla41PorPasos} from './mise41/orilla41'
import {aceras40,giro40} from './real/aceras40'
import {explanada40} from './real/explanada40'
import {explanadas41} from './real/explanadas41'
import {fueraExplanada} from './real/ambito40'
import {praza40,enPlaza} from './real/praza40'
import {singular40} from './real/singular40'
import {singular41,SINGULARES41} from './real/singular41'
import {casa14,coronacion} from './marina14'
import {radial} from './landro'
import {ria31,ponte,masonry} from './landro'
import {porta42} from './fase2/porta42'
import {manzana,paseo12,copas,furniture,treeSites} from './tramos'
import {parcela,paseo} from './siete'
import {barrio,replaced} from './barrio'
import {centro,praza,signals} from './centro15'
import {dress} from "./canteria";
import pitches from "./cubiertas.json";
import {temple,courtyard,gallery} from "./patrimonio";
import {conventoConcepcion} from "./concepcionistas";
import {colegio,pasoInferior,parque,huecoSuelo,PASO,dentroNoriega,noriega,huerta,PASO_ANCLA,HUECOS} from "./urbano25";
import {santaMaria,SM_TREES,SM} from "./santamaria";
import {santaMariaInterior} from "./santamaria_interior";
import {convento,cotaConvento} from "./convento";
import {medianaSF} from './accesoSF.mjs'
import {sanFrancisco,SF,ATRIO} from "./sanfrancisco";
import {escalinatas,contencion} from './escaleras'
import grades from "./categorias.json";
import extra from "./volumes.json" with {type:'json'};
import * as T from "three";
import data from "./mapa368.mjs";
import { ALT, rigido, rigidoHuella, rigidoEdificio, anclaPuente, suelo } from "./altimetria";
import {desplazar,alzar,rigidos} from './fluido/desplazar.js'
import {places} from './lugares.mjs'
import {agotar} from './pasos39.mjs'
usarSuelo(suelo);
export const H = (z) => Math.max(0, z - 540) * 0.08;
export function contains(x, z, p = data.edge) {
  let ok = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    let [a, b] = p[i],
      [c, d] = p[j];
    if (b > z != d > z && x < ((c - a) * (z - b)) / (d - b) + a) ok = !ok;
  }
  return ok;
}
export {places};
const colors = new Map(),
  stone = 0xaf9575,
  iron = 0x35444a;
// batch(): triángulos sueltos con color por vértice. Altimetría (0.28.0): cada triángulo lleva un ancla;
// NaN = se adapta al terreno vértice a vértice; número = cuerpo rígido que sube o baja en bloque.
// batch({ancla}) fija el ancla de todo el lote; b.anchor(v) la cambia; b.block pequeño es rígido por sí mismo.
// Exportaciones al maestro de Blender (editar*.js): espacio de modelo, sin corrección altimétrica, para no
// mezclar el maestro 0.26.0 con la 0.28.0. La geometría asentada en el terreno se exporta con
// audit/altimetria/blender28.py desde el juego ejecutado.
let soloModelo = false;
export const usarModelo = (v = true) => { soloModelo = v; };
export function batch(opciones = {}) {
  let pos = [],
    rgb = [],
    anc = [],
    exa = [],          // triángulos exactos: solo suben o bajan con el cuerpo, sin cimentación automática
    exacto = false,
    omite = opciones.omite,   // zona cuyo dibujo antiguo se sustituye (mise41)
    fijo = opciones.ancla ?? NaN;
  function tri(a, b, c, k) {
    if (omite && omite((a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3)) return;
    if (!colors.has(k)) colors.set(k, new T.Color(k).toArray());
    const col = colors.get(k);
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    const [cr, cg, cb] = col;
    rgb.push(cr, cg, cb, cr, cg, cb, cr, cg, cb);
    if (exacto) exa[anc.length / 3] = true;
    if (typeof fijo === "function") anc.push(fijo(a[0], a[2]), fijo(b[0], b[2]), fijo(c[0], c[2]));
    else anc.push(fijo, fijo, fijo);
  }
  function quad(a, b, c, d, k) {
    if(!exacto&&(opciones.inmueble||opciones.ancla!=null&&!opciones.puente)&&zocalo(tri,opciones.inmueble,a,b,c,d,k,fijo))return
    tri(a, b, c, k);
    tri(a, c, d, k);
  }
  function flat(p, y, k) {
    const v = p.map(([x, z]) => new T.Vector2(x, z)),
      f = (i) => [p[i][0], y(p[i][1]), p[i][1]];
    for (let [a, b, c] of T.ShapeUtils.triangulateShape(v, []))
      tri(f(a), f(b), f(c), k);
  }
  function block(x, y, z, w, h, d, k, a = 0) {
    const previo = fijo;
    if (Number.isNaN(fijo) && Math.max(Math.abs(w), Math.abs(d)) <= 3.2) fijo = rigido(x, z);
    let s = Math.sin(a),
      c = Math.cos(a),
      q = (i, j) => [
        x + (c * w * i) / 2 - (s * d * j) / 2,
        y,
        z + (s * w * i) / 2 + (c * d * j) / 2,
      ],
      p = [q(-1, -1), q(1, -1), q(1, 1), q(-1, 1)],
      u = p.map(([x, y, z]) => [x, y + h, z]);
    quad(...u, k);
    for (let i = 0; i < 4; i++) {
      let j = (i + 1) % 4;
      quad(p[i], p[j], u[j], u[i], k);
    }
    fijo = previo;
  }
  const mesh=()=>agotar(meshPorPasos())
  // Igual que mesh(), cediendo el turno: en un lote grande el asiento en el terreno y el vestido duran cientos de milisegundos
  function* meshPorPasos() {
    let g = new T.BufferGeometry();
    const escalonar=pos.length>54000||opciones.lote&&pos.length>1152&&!rigidos(anc,0,anc.length/3)
    let fuera = opciones.modelo || soloModelo ? { pos, rgb } : opciones.puente ? puente29(pos,rgb,anc,PASO,PASO_ANCLA) : exa.length ? yield* asentados() : escalonar ? yield* asentarPorTandas() : desplazar(pos, rgb, anc, ALT, opciones.huecos);
    if(escalonar)yield
    // Cortar las losas después de desplazar la cara para no rectificar el MDT.
    if(opciones.jardin){
      fuera={pos:fuera.pos===pos?pos.slice():fuera.pos,rgb:fuera.rgb===rgb?rgb.slice():fuera.rgb}
      // Adaptación del soporte, sin alterar los controles IGN ni la cota del templo.
      for(let i=0;i<fuera.pos.length;i+=3){
       const x=fuera.pos[i]-74.22,z=fuera.pos[i+2]-616.82
       if(Math.abs(x)>11||Math.abs(z)>10)continue
       const u=x*Math.cos(.23)-z*Math.sin(.23),v=x*Math.sin(.23)+z*Math.cos(.23)
       if(Math.abs(u)<9.7&&v>=-8&&v<=1.8)fuera.pos[i+1]=Math.min(5.40,fuera.pos[i+1])
      }
      const P=fuera.pos,C=fuera.rgb,N=P.length
      const emite={tri:(a,b,c,k)=>{
        if(!colors.has(k))colors.set(k,new T.Color(k).toArray())
        const v=colors.get(k)
        P.push(...a,...b,...c);C.push(...v,...v,...v)
      }}
      let t=0
      for(let i=0;i<N;i+=9){
        if(P[i]< -130.2&&P[i]> -260&&P[i+2]>482&&P[i+2]<523&&
           (Math.abs(C[i]-new T.Color(0xbdb6a8).r)<.00001||Math.abs(C[i]-new T.Color(0xb7b0a2).r)<.00001)){
          const q=[0,3,6].map(k=>P.slice(i+k,i+k+3))
          const [a,b,c]=q
          if(q.every(([x,y,z])=>x< -130.2&&z>482)&&Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))>1e-6&&paseo31(emite,q,'acera',true))continue
        }
        if(i!==t){P.copyWithin(t,i,i+9);C.copyWithin(t,i,i+9)}
        t+=9
      }
      P.copyWithin(t,N);C.copyWithin(t,N);P.length-=N-t;C.length-=N-t
    }
    // 0.38: las copas poliédricas pasan al arbolado instanciado, en la misma posición y con el mismo tamaño.
    if (!opciones.modelo && !soloModelo && typeof document !== "undefined") fuera = extraerCopas(fuera);
    const grande=fuera.pos.length>54000;if(grande)yield
    g.setAttribute("position", new T.Float32BufferAttribute(fuera.pos, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(fuera.rgb, 3));
    if(grande)yield
    g.computeVertexNormals();
    if(grande)yield
    // 0.38: material físico según de qué está hecha cada superficie. Mismo color y misma geometría.
    const contexto = opciones.contexto || (opciones.jardin ? 'suelo' : opciones.puente ? 'puente' : 'edificio');
    const acabado={contexto,id:opciones.inmueble,giro:opciones.giro}
    if(opciones.lote&&grande)yield* vestirPorPasos(g,acabado)
    else vestir(g,acabado)
    let m = new T.Mesh(g, opciones.lote ? compartido38() : material38());
    m.userData.contexto = contexto;
    m.castShadow = m.receiveShadow = true;
    m.userData.altimetria = true;
    return m;
  }
  // Cada triángulo se asienta por separado: hacerlo por tandas da exactamente lo mismo
  function* asentarPorTandas(){
    const n=pos.length/9|0,T3=opciones.lote?(rigidos(anc,0,n)?480:24):2000;
    if(rigidos(anc,0,n)){
      const P=pos.slice(0,n*9);
      for(let t=0;t<n;t+=T3){alzar(P,pos,anc,ALT,t,Math.min(n,t+T3));yield}
      return {pos:P,rgb}
    }
    const P=[],C=[];
    for(let t=0;t<pos.length;t+=T3*9){const f=desplazar(pos.slice(t,t+T3*9),rgb.slice(t,t+T3*9),anc.slice(t/3,t/3+T3*3),ALT,opciones.huecos);for(let k=0;k<f.pos.length;k++){P.push(f.pos[k]);C.push(f.rgb[k])}yield}
    return {pos:P,rgb:C}
  }
  // Huecos y zócalos calculados sobre la rasante real (asiento.js): se trasladan con su cuerpo tal cual.
  function* asentados() {
    const tanda=opciones.lote&&pos.length>1152?(rigidos(anc,0,anc.length/3)?480:24):Infinity;
    const n = anc.length / 3;
    let todos = true;
    for (let t = 0; t < n && todos; t++) if (!exa[t] && !rigidos(anc, t, t + 1)) todos = false;
    if (todos) {                                  // todo se traslada triángulo a triángulo: una sola copia
      const P = pos.slice();
      for (let t = 0, d = 0; t < n; t = d) {
        if(t>0&&tanda<Infinity)yield;
        while (d < n && d-t<tanda && !!exa[d] === !!exa[t]) d++;
        if (exa[t]) for (let v = t * 3; v < d * 3; v++) P[v * 3 + 1] = pos[v * 3 + 1] + anc[v];
        else alzar(P, pos, anc, ALT, t, d);
      }
      return { pos: P, rgb };
    }
    const P = [], C = [];
    for (let t = 0, d = 0; t < n; t = d) {        // por tandas, conservando el orden de los triángulos
      if(t>0&&tanda<Infinity)yield;
      while (d < n && d-t<tanda && !!exa[d] === !!exa[t]) d++;
      if (exa[t]) { for (let v = t * 3; v < d * 3; v++) { const i = v * 3; P.push(pos[i], pos[i + 1] + anc[v], pos[i + 2]); C.push(rgb[i], rgb[i + 1], rgb[i + 2]) } }
      else { const f = desplazar(pos.slice(t * 9, d * 9), rgb.slice(t * 9, d * 9), anc.slice(t * 3, d * 3), ALT, opciones.huecos); for (let k = 0; k < f.pos.length; k++) { P.push(f.pos[k]); C.push(f.rgb[k]) } }
    }
    return { pos: P, rgb: C };
  }
  const anchor = (v = NaN) => { fijo = v; };
  return { nivel: opciones.nivel ?? 0, tri, quad, flat, block, mesh, meshPorPasos, anchor, exacto: (v) => { exacto = v }, omitir: (f) => { omite = f }, get cota() { return fijo } };
}
const porCajas=function*(m,n){yield* sectorizarPorPasos(m,n);return m}
function* base() {
  let b = batch({ huecos: HUECOS, jardin:true });
  b.flat(data.edge,()=>-4.8,0x275662)
  const objetos=batch({contexto:'verde',omite:(x,z)=>viejo41(x,z)||enFase2(x,z)});mobiliario26(objetos)
  data.land.forEach((p,i)=>{for(const q of i?[p]:tierra41)b.flat(q, (z) => -0.16, 0x999e76)});for(const q of asiento41)b.flat(q,()=>-.16,0x8b8880);   // 0.41: la tierra de la Misericordia termina en el pretil del paseo
  // Terrain east of the break in grade is clipped in the generator
  b.flat(data.hill, (z) => H(z) - 0.12, 0xb7ac94);
  fuente30(b)

  const secciones=secciones368(data.shore[0])
  const muros=batch({modelo:true,contexto:'ribeira'})
  const [sur,acceso]=secciones.map(tramo=>pared368(muros,tramo,suelo))
  // Testero entre la coronación de la Misericordia y el paseo ensanchado.
  const a=sur.at(-1),c=acceso[0],ultimo=acceso.at(-1)
  muros.quad(a.P(0,a.cima),a.P(.56,a.cima),c.P(c.r+.56,c.cima),c.P(c.r,c.cima),0xc4bba8)
  const puente=[-64.6359,309.2701],h=suelo(...puente)+.518
  const p1=ultimo.P(ultimo.r,ultimo.cima),p2=ultimo.P(ultimo.r+.56,ultimo.cima)
  const q1=[puente[0],h,puente[1]],q2=[puente[0]-.47,h,puente[1]-.06]
  const baja=([x,y,z])=>[x,y-.32,z]
  muros.quad(p1,p2,q2,q1,0xc6bda8)
  muros.quad(baja(p1),p1,q1,baja(q1),0x928977)
  muros.quad(baja(p2),p2,q2,baja(q2),0x928977)
  for (let p of data.shore){
    const inicio=p.indexOf(secciones[0][0].q),fin=p.indexOf(secciones[1].at(-1).q)
    const conservatorio=cantilConservatorio(muros,p,suelo)
    const jardin=p.findIndex(([x])=>x===-188.78)
    const construido=i=>(p[0][0]===380&&i>11&&i<=21)||(inicio>=0&&i>inicio&&i<=fin)||(jardin>=0&&i>jardin&&i<=jardin+3)
    for (let i = 1; i < p.length; i++) {
      if(construido(i)||conservatorio(i)||talud31(b,p,i,suelo))continue
      let [x, z] = p[i - 1],
        [u, v] = p[i];
      if(mar41((x+u)/2,(z+v)/2)||mar41(x,z)&&mar41(u,v))continue
      b.quad(
        [x, -4.5, z],
        [u, -4.5, v],
        [u, H(v) - 0.14, v],
        [x, H(z) - 0.14, z],
        0x837668,
      );
    }
  }
  b.omitir((x,z)=>viejo41(x,z)||enFase2(x,z))
  const corrales=batch({omite:viejo41});patios(corrales,data.courts)
  yield
  espacios(b,H,objetos,suelo)
  espacios27(b,H,objetos,suelo)
  espacios28(b,H,objetos,suelo)
  arboles26(objetos)
  yield
  const pz=batch();praza(pz,H)
  const salida=batch({contexto:'pavimento'})
  yield
  viario(b,undefined,salida)
  yield
  paseo(b,H,data,objetos)
  yield
  let surface = verdear44(hundirSF(yield* b.meshPorPasos()));for(const [x,z,r] of NUEVAS44)arbol44(x,z,r,suelo(x,z),.42);   // 0.44: el MDT no asoma sobre la escalinata de San Francisco
  yield
  // 0.39: aceras, bordillos, vados y marcas viales de la villa
  const pav=batch({contexto:'real',giro:giro40});const bor=batch({modelo:true,contexto:'real'});aceras40(pav,bor,rigido)
  const bord=hundirSF(yield* bor.meshPorPasos());bord.name='Bordillos_reales';bord.userData.suelo='aceras40';bord.castShadow=false;surface.add(yield* porCajas(bord,30))
  yield
  const calles40=hundirSF(yield* pav.meshPorPasos());calles40.name='Aceras_reales';calles40.userData.suelo='aceras40';calles40.castShadow=false;surface.add(yield* porCajas(calles40,30))
  yield
  {const e=batch({contexto:'real'});explanadas41(e);const m=yield* e.meshPorPasos();m.name='Explanadas_supermercado_estacion';m.userData.suelo='aceras40';m.castShadow=false;surface.add(yield* porCajas(m,24))}
  yield
  {const e=batch({modelo:true,contexto:'real'});explanada40(e);const m=yield* e.meshPorPasos();m.name='Explanada_Noriega_Varela';m.userData.suelo='explanada40';surface.add(yield* porCajas(m,24))}
  yield
  {const m=pz.mesh();m.name='Praza_Maior_monumento';m.userData.suelo='praza';surface.add(yield* porCajas(m,30))}
  yield
  {const e=batch({modelo:true,contexto:'mise',inmueble:'singular41'});singular41(e);const m=yield* e.meshPorPasos();m.name='Singulares_villa';surface.add(yield* porCajas(m,24))}
  yield
  {const e=batch({modelo:true,contexto:'real'});praza40(e);const m=yield* e.meshPorPasos();m.name='Praza_Maior';m.userData.suelo='praza40';surface.add(yield* porCajas(m,24))}
  const firme=yield* salida.meshPorPasos()
  firme.name='Enlace_Travesia'
  firme.userData.suelo='base'
  firme.castShadow=false
  surface.add(firme)
  surface.castShadow = false;
  surface.userData.suelo = 'base';
  yield
  const bloques=yield* corrales.meshPorPasos();bloques.name='Patios_de_manzana';surface.add(yield* porCajas(bloques,22));
  yield
  const sueltos=yield* objetos.meshPorPasos();sueltos.name='Arbolado_y_mobiliario';surface.add(yield* porCajas(sueltos,18));
  // Escalinatas y muros de contención documentados (audit/urbano/escaleras.mjs y muros.mjs).
  const pisos=batch({contexto:'pavimento'}),apoyos=batch({contexto:'muro'});escalinatas(pisos);contencion(apoyos)
  for(const [lote,nombre] of [[pisos,'Escalinatas'],[apoyos,'Muros_de_contencion']]){const o=yield* lote.meshPorPasos();o.name=nombre;o.userData.suelo=nombre==='Escalinatas'?'escalinata':'muro';surface.add(yield* porCajas(o,22))}
  yield
  const m = yield* porCajas(surface,18);
  const cantil=yield* muros.meshPorPasos()
  cantil.name='Ribeira';cantil.userData.suelo='ribeira'
  m.add(yield* porCajas(cantil,24))
  yield
  m.add(yield* porCajas(ria31(data),82))
  huecoSuelo(m.material);   // 0.25.0: plaza baja y túnel del estribo del puente
  return m;
}
export function fits(w, h) {
  return w <= 2.8 && h <= 2.43 + Math.sqrt(2.1 - (w * w) / 4); // luz real del arco delantero: 2,9 m
}
export function gate(b) {
  const granito=0xb5a98f, arista=0xd3c2a3
  const { block: B } = b;
  for (let s of [-1, 1]) {
    B(s * 3.42, 0, 0, 2.84, 9.88, 4.55, stone);
    for (let y of [0, 2.98, 5.65])
      B(s * 3.45, y, 0, 3, 0.23, 4.89, 0xcbbb9e);
    B(4.22 * s, 0, 0, 1.36, 11.3, 5, 0xa38a68);
    B(s*4.22,11.30,0,1.6,.12,1.6,0xcbbb9e)
    remate(s*4.22,11.42,0,1.6,1.6,2.08)
    B(s * 2.7, 6.6, -2.36, 1.06, 1.45, 0.3, 0x796451);
  }
  B(0, 5.2, 0, 4, 4.68, 4.54, stone);
  for (let i = 0; i < 24; i++) {
    let p = (j, r, z) => [
      r * Math.cos((j * Math.PI) / 24),
      3.2 + r * Math.sin((j * Math.PI) / 24),
      z,
    ];
    for (let z of [-2.27, 2.27]) {
      let a = p(i, 2, z),
        c = p(i + 1, 2, z);
      if(i!==11)b.tri(a,c,[c[0],5.2,z],stone)
      if(i!==12)b.tri(a,[c[0],5.2,z],[a[0],5.2,z],stone)
      // Canto de las dovelas. Mismos 24 sectores que la bóveda.
      b.quad(p(i,2.52,z),p(i+1,2.52,z),p(i+1,2.52,z*1.05),p(i,2.52,z*1.05),0x897761)
      b.quad(p(i,2.06,z*1.05),p(i+1,2.06,z*1.05),p(i+1,2.06,Math.sign(z)*2.4),p(i,2.06,Math.sign(z)*2.4),0xd3c2a3)
      b.quad(p(i,2,Math.sign(z)*2.4),p(i+1,2,Math.sign(z)*2.4),p(i+1,2.06,Math.sign(z)*2.4),p(i,2.06,Math.sign(z)*2.4),0xcbbb9e)
      b.quad(
        p(i, 2, z * 1.05),
        p(i + 1, 2, z * 1.05),
        p(i + 1, 2.52, z * 1.05),
        p(i, 2.52, z * 1.05),
        i % 2 ? 0xb9a382 : 0xc6b18f,
      );
    }
    b.quad(
      p(i, 2, -2.4),
      p(i, 2, 2.4),
      p(i + 1, 2, 2.4),
      p(i + 1, 2, -2.4),
      0x806d58,
    );
  }
  for (let y of [5.82, 9.88, 10.58]) B(0, y, 0, 8.2, 0.26, 4.93, 0xd3c2a3);
  B(0, 6.52, -2.33, 2.75, 2.94, 0.37, 0x8c7557);
  B(0, 6.87, -2.53, 1.85, 2.18, 0.16, 0xc9b089);
  for (let side of [-1, 1]) {
    for (let j = 0; j < 14; j++)
      B(side * 4.22, j * 0.69, -2.52, 1.42, 0.054, 0.15, 0x947f60);
    B(side * 3.48, 0, -2.39, 0.31, 9.95, 0.42, 0xd0b990);
    for (let j = 0; j < 6; j++)
      B(
        side * 2.7,
        6.32 + j * 0.065,
        -2.52,
        0.23 + 0.14 * j,
        0.08,
        0.19,
        0xa18a6c,
      );
  }
  for (let j = 0; j < 4; j++)
    B(0, 6.3 + j * 0.14, -2.59, 0.66 + j * 0.32, 0.14, 0.25, 0xc0a37c);
  for (let j of [-1, 0, 1]) B(j * 0.53, 7, -2.64, 0.065, 1.9, 0.08, 0xaa906c);
  for(let side of [-1,1]){
    for(let k=1;k<11;k++)for(let f of [-1,1])B(3.43*f,k*.53,side*2.292,2.8,.021,.028,0x817361)
  }
  for(let f of [-1,1])for(let row=0;row<2;row++){
    const u=f*1.83,y=8.52-row*1.03
    for(let i=0;i<20;i++){
      const pt=(j,r)=>[u+r*Math.cos(j*Math.PI/10),y+r*Math.sin(j*Math.PI/10),-2.412]
      b.quad(pt(i,.248),pt(i+1,.248),pt(i+1,.333),pt(i,.333),0xd3be98)
      b.tri(pt(i,.245),pt(i+1,.245),[u,y,-2.53],0x997c5d)
    }
  }
  // Recessed parapet openings, moulded shield surround and interior paving
  for(let i=0;i<3;i++)B(0,9.12+i*.108,-2.61,2.63+i*.23,.094,.28,0xc8b497)
  for(let f of [-1,1]){
    for(let i=0;i<3;i++)B(1.19*f,6.51,-2.54-i*.035,.105+i*.047,2.68,.083,0xc2aa8c)
    for(let j=0;j<8;j++)B(f*1.989,.18+j*.39,0,.052,.017,4.52,0x887861)
  }
  for(let i=0;i<8;i++)for(let j=0;j<5;j++)B(-1.6+j*.8,.012,-2.24+i*.62,.786,.031,.607,(i+j)%2?0xa29889:0xb3a99b)
  // Interior niche and balcony, empty until a documented carving is available.
  B(0,6.13,2.31,1.68,2.38,.2,0x655549)
  B(0,6.05,2.66,3.44,.22,1.06,0xcbbb9e)
  for(let j=-8;j<=8;j++)B(j*.19,6.2,3.12,.044,.86,.04,iron)
  B(0,7.03,3.12,3.17,.06,.065,iron)
  // A Mariña Lucense, /es/puerta-de-carlos-v. Seis troneras y tres torres.
  // Se conservan cotas de 0140. Anchuras interpretativas. Se sustituyen las
  // dos hileras contradictorias de la fachada y los siete parches oscuros.
  // El paso superior queda abierto en las seis luces, también en el GLB.
  const coronas=[-2.91,-1.94,-.97,.97,1.94,2.91]
  let desde=-3.54
  for(const x of [...coronas,3.54+.08]){
    const hasta=x-.08
    B((desde+hasta)/2,10.14,0,hasta-desde,.44,4.54,granito)
    desde=x+.08
  }
  B(0,10.84,0,7.08,.46,4.54,granito)
  for(const side of [-1,1]){
    // Reutilizar la composición heráldica simplificada de marina14.
    for(const y of [5.89,9.95,10.64])B(side*4.22,y,-2.53,1.62,.21,.23,0xbbaa89)
    for(let j=0;j<13;j++)B(side*(1.32-j*.093),9.38+j*.054,-2.69,.184,.128,.33,0xc5b499)
    for(let j=0;j<7;j++)B(side*(.33+j*.086),8.6-j*.109,-2.77,.159,.59-j*.032,.14,0xa08c68)
    // Retornos de la baranda y jambas del camarín de la cara urbana.
    B(side*1.52,7.03,2.7,.044,.06,.84,iron)
    for(let j=0;j<4;j++)B(side*1.52,6.27,2.38+j*.19,.044,.76,.04,iron)
    B(side*.9,6.27,2.43,.16,2.29,.31,0xb9a382)
    B(side*.9,8.48,2.44,.28,.13,.33,arista)
  }
  B(0,8.61,2.44,2.2,.15,.37,arista)
  for(let j=0;j<8;j++)B(0,7+j*.202,-2.76,.49+Math.min(j,4)*.17,.205,.17,0x8c795d)
  // Los remates se construyen por secciones continuas, sin bloques
  // superpuestos en la punta. La base coincide con el cuerpo precedente.
  function remate(x,y,z,w,d,h){
    const sec=(t,i,j)=>[x+i*w*(1-.82*t)/2,y+h*t,z+j*d*(1-.82*t)/2]
    const esquinas=[[-1,-1],[1,-1],[1,1],[-1,1]]
    for(let k=0;k<4;k++){
      const a=esquinas[k],c=esquinas[(k+1)%4]
      b.quad(sec(0,...a),sec(0,...c),sec(1,...c),sec(1,...a),0xc0ad8e)
    }
    b.quad(...esquinas.map(a=>sec(1,...a)),arista)
  }
  for(const x of coronas){
    B(x,11.3,-2.03,.66,.33,.59,granito)
    B(x,11.63,-2.03,.83,.08,.74,arista)
    remate(x,11.71,-2.03,.83,.74,.38)
  }
  B(0,11.3,-2.03,.71,.33,.72,granito)
  remate(0,11.63,-2.03,.71,.72,1.86)
  let m = b.mesh();
  m.position.set(-70.68, 0, 519.36);
  m.rotation.y = -0.052;
  return m;
}
function district(rows, nivel, suelto = false, diferir = false) {
  const fine=nivel>0,opciones={lote:true,nivel:+nivel}
  let b = batch(opciones),
    B = b.block;
  for (let [id, p, x, z, h, f, t, name] of rows) {
    opciones.inmueble=id
    b.anchor(p?.length>2?rigidoEdificio(p,z,h):rigido(x,z));
    if(id==="219485064"){ameixoa(b,p,h,fine);continue}
    if(SINGULARES41.has(id)||id==='172224249'||id==='206371442')continue                  // se dibujan una sola vez en Singulares_villa
    if(singular40(b,id,fine,nivel))continue
    if(estacion30(b,id,p,fine))continue
    if(id==='321495091'){b.anchor();campo21(b,H,fine,suelo);b.anchor(p?.length>2?rigidoEdificio(p,z,h):rigido(x,z))}   // 0.44: el campo se asienta en el terreno; antes subía en bloque con la casa y tapaba la calle
    if(lodeiro(b,id,H,fine)||este(b,id,H,fine))continue
    if(norte(b,id,H,fine))continue
    if(centro(b,id,H,fine)||casa14(b,id,fine)||manzana(b,id,fine)||parcela(b,id,H,fine))continue
    let church = id === "151229065" || id === "151228821",
      wall =
        t === 1
          ? stone
          : [
              0xeee4d0, 0xe7d2ab, 0xc9987a, 0xd4e1dc, 0xf6efdc, 0xc9bbab,
              0xe4c3a9,
            ][id % 7],
      top = H(z) + h,
      roof = [0x4d515b, 0x646570, 0x585664, 0x494954, 0x76544a][id % 5];
    let inner = p.map(([u, v]) => [x + (u - x) * 0.67, z + (v - z) * 0.67]),
      ridge = top + (church ? 3.5 : 1.55);
    b.flat(inner, () => ridge, roof);
    for (let i = 0; i < p.length; i++) {
      let j = (i + 1) % p.length,
        [u, v] = p[i],
        [r, s] = p[j],
        d = Math.hypot(u - r, v - s),
        pt = ([x, z], y) => [x, y, z];
      b.quad(
        pt(p[i], H(v) - 0.22),
        pt(p[j], H(s) - 0.22),
        pt(p[j], top),
        pt(p[i], top),
        wall,
      );
      b.quad(
        pt(p[i], top),
        pt(p[j], top),
        pt(inner[j], ridge),
        pt(inner[i], ridge),
        roof,
      );
      if(d<2.1)continue
      if(!fine){
        const a=Math.atan2(s-v,r-u),N=Math.max(1,Math.floor(d/3.2))
        for(let m=0;m<N;m++)for(let k=0;k<f;k++){
          const l=(m+.5)/N
          const X=u+l*(r-u),Z=v+l*(s-v),y=top-(k+1)*h/f+.62
          const puerta=t<=2&&m===0&&k===f-1
          B(X,puerta?y-.68:y,Z,puerta?1.16:1.08,puerta?2.19:1.57,.14,puerta?0x5b453a:iron,a)
          if(t<=2&&k===1&&id%2===0){
            B(X,y-.2,Z,1.89,.16,1.22,0xe6d7bd,a)
            B(X,y+.52,Z,1.88,.085,1.18,iron,a)
          }
          if(grades[id]?.plaza&&k===0&&d>3&&id!=="104364177"&&Math.hypot(X+51,Z-575)<Math.hypot(x+51,z-575))
            gallery(b,X,Z,a,y-.27,Math.min(3.6,d/N))
        }
        continue
      }
      if (t <= 2 || church)
        B(
          (u + r) / 2,
          top - 0.24,
          (v + s) / 2,
          d,
          0.27,
          0.54,
          0xe2d6be,
          Math.atan2(s - v, r - u),
        );
      let a = Math.atan2(s - v, r - u),
        count = Math.max(1, Math.floor(d / 3.2));
      for (let m = 0; m < count; m++) {
        let l = (m + 0.5) / count,
          X = u + l * (r - u),
          Z = v + l * (s - v);
        for (let n = 0; n < (church ? 1 : f); n++) {
          let y = church ? top - 7 : top - ((n + 1) * h) / f + 0.62;
          B(X, y, Z, church ? 1.18 : 1.08, church ? 4 : 1.57, 0.14, iron, a);
          if(grades[id]?.plaza && n===0 && d>3 && id!=="104364177" &&
             Math.hypot(X+51,Z-575)<Math.hypot(x+51,z-575))
             gallery(b,X,Z,a,y-.27,Math.min(3.6,d/count))
          if (t <= 2 || church) {
            B(X, y - 0.14, Z, 1.4, 0.15, 0.41, 0xeee7d9, a);
            B(X, y, Z, 0.069, church ? 4 : 1.55, 0.18, 0xe6d7bd, a);
            if (n === f - 1 && !church && m===0)
              B(X, y - 0.68, Z, 1.16, 2.19, 0.18, 0x5b453a, a);
            if (!church && n === 1 && id % 2 === 0) {
              B(X, y - 0.2, Z, 1.89, 0.16, 1.22, 0xe6d7bd, a);
              B(X, y + 0.52, Z, 1.88, 0.085, 1.18, iron, a);
              for (let j = -3; j <= 3; j++)
                B(
                  X + j * 0.26 * Math.cos(a),
                  y - 0.07,
                  Z + j * 0.26 * Math.sin(a),
                  0.04,
                  0.61,
                  1.13,
                  iron,
                  a,
                );
            }
          }
          if (!church && n === 0 && id % 3 === 0) {
            B(X, y - 0.15, Z, d / count, 0.16, 0.75, 0xf4eee2, a);
            B(X, y + 0.62, Z, 1.15, 0.095, 0.21, 0xf6ede1, a);
            B(X, y, Z, 0.07, 1.6, 0.2, 0xf6ede1, a);
          }
        }
      }
    }

  }
  if(diferir)return b.meshPorPasos()
  const result=b.mesh();return !suelto&&result.geometry.attributes.position.count>1800?sectorizar(result,14):result;
}
export const ANCLAS = new Map();
export const urban=scene=>agotar(urbanPorPasos(scene))
/** El mismo mundo, cediendo el turno entre piezas para que el menú siga respondiendo mientras se levanta. */
export function* urbanPorPasos(scene) {
  const api = { ajustes: null, pendiente: false }
  let zoomBridge;const coast=new Map()
  const letreros=rotulos();if(letreros)scene.add(letreros)
  yield
  const zona=barrio(scene,batch);
  yield
  const orilla=yield* orilla41PorPasos(batch,porCajas);scene.add(orilla)
  yield
  const vila42=yield* fase2PorPasos(batch,porCajas,anclaPuente());scene.add(vila42)
  yield
  const cero=yield* ceroPorPasos(batch,porCajas);scene.add(cero)   // 0.44: Punto Cero
  const estacionados=coches44();scene.add(estacionados)
  yield
  const horizonte=horizonte42();scene.add(horizonte)
  const tiles = new Map(),
    fixed = [],
    active = new Map();
  // Solo guardar la variante alternativa de los últimos sectores visitados.
  const reserva=new Map()
  // La manzana se levanta edificio a edificio dentro del plazo de cada fotograma y se une en el siguiente, en los tres niveles.
  // Mientras tanto sigue a la vista su versión anterior.
  let obra=null,previoX=NaN,previoZ=NaN,rumboX=0,rumboZ=0
  const obras=new Map()   // obras a medias: si cambia la prioridad no se tira lo levantado
  function montar(id,rows,nivel,plazo){
    if(obra?.id!==id){obra=obras.get(id)??{id,i:0,partes:[]};obras.set(id,obra);if(obras.size>6)obras.delete(obras.keys().next().value)}
    if(obra.i<rows.length){
      // Una sola fila, como el campo de Chamorro, puede superar el tiempo
      // de un fotograma. Reanudar el generador del mismo edificio y publicar
      // la geometría solo al completar el terreno y sus atributos visuales.
      do{
        obra.fila??=district([rows[obra.i]],nivel,true,true)
        const paso=obra.fila.next()
        if(paso.done){
          const g=paso.value.geometry
          if(g.attributes.position.count)obra.partes.push(g)
          obra.i++;obra.fila=null
        }
      }while(obra.i<rows.length&&performance.now()<plazo)
      // La unión tiene su propio fotograma: levantar y unir a la vez era el tirón que se notaba al andar
      if(obra.i<rows.length)return null
    }
    obra.union??=unir(obra)
    let paso;do paso=obra.union.next();while(!paso.done&&performance.now()<plazo)
    if(!paso.done)return null
    obras.delete(id)
    obra=null // No conservar partes ni volver a ejecutar un generador agotado.
    return paso.value
  }
  // Une los edificios de la manzana, los reparte por cajas y compacta: todo en pasos de 1–3 ms
  function* unir({partes}){
    const g=new T.BufferGeometry(),total=partes.reduce((a,q)=>a+q.attributes.position.count,0)
    for(const k in partes[0]?.attributes){
      const a=partes[0].attributes[k],v=new a.array.constructor(total*a.itemSize);let o=0
      for(const q of partes){v.set(q.attributes[k].array,o);o+=q.attributes[k].array.length}
      g.setAttribute(k,new T.BufferAttribute(v,a.itemSize,a.normalized));yield
    }
    partes.length=0 // Los atributos ya pertenecen al búfer unido.
    const m=new T.Mesh(g,compartido38());m.userData.contexto='edificio';m.castShadow=m.receiveShadow=true;m.userData.altimetria=true
    if(!total)g.setAttribute('position',new T.Float32BufferAttribute([],3))
    if(total>1800)yield* sectorizarPorPasos(m,14)
    return m
  }
  function retirar(key,m){
    scene.remove(m)
    reservar(key,m)
  }
  function reservar(key,m){
    reserva.set(key+':'+m.userData.fine,m)
    while(reserva.size>Math.max(0,api.ajustes?.reserva??12)){
      const [id,viejo]=reserva.entries().next().value
      reserva.delete(id)
      viejo.geometry.dispose()
      if(!viejo.material.userData.compartido)viejo.material.dispose()
    }
  }
  const churches=data.buildings.filter(row=>templos.has(row[0]))
  const shells=new Map(),parts=new Map()
  // Herramienta de auditoría: oculta la cubierta de una iglesia. Ya no genera
  // interiores genéricos; los interiores reales se ven con el sistema de tejados.
  function cutaway(id,enabled){
    if(shells.has(id))shells.get(id).visible=!enabled
  }
  for (const original of [...data.buildings,...extra.models,["r2588568",[],294,560],["r8113888",[],-297.56,667.3],["r2627706",[],-158.41,623.74],["r2627707",[],-215.62,538.27]]) {
    const row=original.slice(), levels=extra.levels[row[0]];
    if(levels){ row[5]=levels;row[4]=levels*3+.6; }
    let [id, p, x, z] = row;
    if (replaced.has(id)||id === "151332587"||churches.includes(original)) continue;
    // El patio comparte lote con el frente de G5 para no activar el lote oriental por 38 cm.
    let i = id==="r2627707" ? -4 : Math.floor(x / 72),
      j = Math.floor(z / 72),
      key = i + "," + j;
    if (!tiles.has(key))
      tiles.set(key, { x: i * 72 + 36, z: j * 72 + 36, rows: [] });
    tiles.get(key).rows.push(row);
  }
  function puenteCerca(){if(!zoomBridge){zoomBridge=ponte(()=>batch({ancla:anclaPuente(),puente:true}),true);zoomBridge.visible=false;scene.add(sectorizar(zoomBridge,16))}}
  function costaDe(detail){
    if(coast.has(detail))return
    const b=batch({contexto:'pavimento',omite:viejo41});paseo12(b,data,detail,detail)
    const mesh=sectorizar(b.mesh(),18);mesh.castShadow=false;mesh.userData.suelo='paseo12'
    if(detail)mesh.add(copas())
    mesh.visible=false;coast.set(detail,mesh);scene.add(mesh)
  }
  // Piezas que antes se levantaban de golpe al verlas por primera vez: se preparan en los ratos libres del arranque
  api.precalentar=()=>[puenteCerca,()=>costaDe(true)]
  // Piezas fijas del territorio. Se levantan una vez: por pasos en el arranque o de golpe si alguien pide el mundo antes.
  let levantado=false
  function* levantar(){
      if(levantado)return
      const deck=ponte(()=>batch({ancla:anclaPuente(),puente:true}),false),portal=porta42() // 0.42: frente real; gate() se conserva como versión anterior
     
      deck.name="Ponte_Misericordia";portal.name="Porta_Carlos_V"
      yield
      fixed.push(yield* base(),yield* porCajas(deck,16),portal);
      yield
      for(const [id,tris] of Object.entries(pitches)){
        if(id==='r3394133'||id==='r2531121')continue   // cubiertas propias: convento.js y concepcionistas.js
        const raft=batch({ancla:anclaPatio(id)}),h=H(data.courts.find(row=>row[0]===id)[3])+11
        for(const tri of tris)raft.tri(...tri.map(([x,y,z])=>[x,h+y,z]),id==='r2531121'?0x535363:0x505664)
        const m=raft.mesh()
        m.name=id==='r2531121'?'Concepcionistas_cubierta':'Claustros_cubierta'
        fixed.push(m)
      }
      for(const row of churches){
        // Santa María do Campo usa el modelo de santamaria.js (intervención exterior/02).
        const sm=row[0]==='151228821',sf=row[0]==='151229065',build=sm?santaMaria:sf?sanFrancisco:temple
        const ancla=anclaTemplo(row),fijo=()=>batch({ancla,contexto:'piedra'});ANCLAS.set(row[0],ancla)
        // Los generadores calculan escalinatas y zócalos "hasta el terreno": se les da el terreno real
        // expresado en coordenadas de modelo del cuerpo rígido.
        if(sm)SM.suelo=(x,z)=>suelo(x,z)-ancla
        if(sf)SF.suelo=(x,z)=>suelo(x,z)-ancla
        const roof=build(fijo,row,H,'cubierta'),body=dress(build(fijo,row,H,'estructura'))
        shells.set(row[0],roof);parts.set(row[0]+':cubierta',roof);parts.set(row[0]+':estructura',body)
        fixed.push(body,roof)
        yield
        if(sm){const floor=dress(santaMaria(()=>batch({contexto:'pavimento'}),row,H,'pavimento'),9);floor.castShadow=false;floor.userData.suelo='atrio';fixed.push(floor,santaMaria(()=>batch({contexto:'verde'}),row,H,'arbolado'))}
        if(sf){
          const floor=hundirSF(dress(sanFrancisco(()=>batch({contexto:'pavimento'}),row,H,'pavimento'),9));floor.castShadow=false;floor.userData.suelo='atrio';fixed.push(floor)
          // Convento de San Francisco (0.24.0): sustituye al bloque genérico del patio r3394133.
          const cota=cotaConvento(suelo), lote=()=>batch({ancla:0,contexto:'piedra'})
          const pieza=part=>convento(lote,row,H,part,cota,suelo)
          const body=dress(pieza('estructura')),roof=pieza('cubierta'),yard=pieza('patios')
          parts.set('r3394133:estructura',body);parts.set('r3394133:cubierta',roof);parts.set('r3394133:patios',yard)
          fixed.push(body,roof,yard)
          yield
        }
      }
      yield
      // Concepcionistas y Gruta de Lourdes (0.25.0): sustituyen al patio genérico r2531121.
      const anclaConc=rigidoHuella(cuadro(-101.85,725.2,13),725.2,'max');ANCLAS.set('r2531121',anclaConc)
      for(const part of ['estructura','cubierta','gruta','entorno']){
        const m=conventoConcepcion(part==='entorno'?()=>batch({contexto:'pavimento'}):()=>batch({ancla:anclaConc,contexto:'piedra'}),H,part);if(part==='estructura')dress(m);parts.set('r2531121:'+part,m);fixed.push(m);yield
      }
      {const q=batch({omite:viejo41});colegio(q,H);const m=q.mesh();sectorizar(m,16);m.name='Cierre_CEIP_Lois_Tobio';parts.set('colegio:cierre',m);fixed.push(m)}
      {const q=batch({contexto:'pavimento'});huerta(q,H);const m=q.mesh();m.name='Huerta_Concepcionistas';m.userData.suelo='Huerta_Concepcionistas';parts.set('r2531121:huerta',m);fixed.push(m)}
      // 0.42: los Xardíns de Noriega Varela, el quiosco y el muelle los dibuja fase2/xardin42.js
      {const q=batch();parque(q);const m=q.mesh();m.name='Parque_infantil_Misericordia';parts.set('parque:juegos',m);fixed.push(m)}
      {const q=batch({ancla:PASO_ANCLA,contexto:'piedra'});pasoInferior(q);const m=q.mesh();m.name='Paso_inferior_Ponte';m.userData.suelo='Paso_inferior_Ponte';parts.set('ponte:paso',m);fixed.push(m)}
      scene.add(...fixed);
      levantado=true
  }
  api.levantar=levantar
  scene.userData.encuadre=cam=>estacionados.userData.encuadre(cam)   // 0.44: coches estacionados que caen en la vista
  function update(x, z, v, level, radius=v*1.6) {
    const near=Math.hypot(x-138,z-35)<262+radius
    const detail=v<120&&level>0
    if(near)costaDe(detail)
    for(const [key,m] of coast)m.visible=near&&key===detail
    zona.visible=Math.hypot(x,z)<205+radius;orilla.visible=Math.hypot(x-40,z-90)<330+radius;orilla.userData.nivel?.(v);vila42.visible=Math.hypot(x+110,z-450)<330+radius;vila42.userData.nivel?.(v);cero.userData.nivel?.(v);estacionados.userData.mover(x,z,radius,v)
    if(!levantado)agotar(levantar())


    const visible=Math.hypot(x+64,Math.max(0,Math.abs(z-400)-91))<radius+22
    const high=visible&&v<125&&level>0
    if(high)puenteCerca()
    if(zoomBridge)zoomBridge.visible=high
    fixed[1].visible=visible&&!high
    let changed = false;
    if(letreros)letreros.visible=v<230&&level>0
    // Si ya hay cobertura, fraccionar el detalle. Un hueco mantiene todo el presupuesto.
    const A=api.ajustes,inicio=performance.now()
    const plazo=A?.progresivo?inicio+Math.min(2.4,A.progresivo*.55):Infinity
    const cobertura=A?.progresivo?inicio+A.progresivo:Infinity
    api.pendiente=false;api.vacio=false
    // Las manzanas más próximas se generan primero; el resto entra en los fotogramas siguientes, sin parones
    // Prioridad: primero lo que falta, luego lo que mejora; y entre iguales, lo que queda por delante de la marcha
    if(Math.hypot(x-previoX,z-previoZ)<12){rumboX+=(x-previoX-rumboX)*.1;rumboZ+=(z-previoZ-rumboZ)*.1}else rumboX=rumboZ=0
    previoX=x;previoZ=z
    const r=Math.hypot(rumboX,rumboZ),px=x+(r>.004?rumboX/r*45:0),pz=z+(r>.004?rumboZ/r*45:0)
    const orden=A?.progresivo?tiles.__lista??=[...tiles]:tiles
    if(A?.progresivo){for(const [k,t] of orden)t.turno=Math.hypot(t.x-px,t.z-pz)+(active.has(k)?1e4:0);orden.sort((p,q)=>p[1].turno-q[1].turno)}
    const cerca = A?.fino ? A.fino[0] >= 1e4 ? [165, 240] : A.fino[0] < 100 ? null : [A.fino[0] * .4, A.fino[1] * .42] : level ? [80, 110] : null
    const mejoras=[];let enCola=0
    const vestido=(m,t,fine)=>{if(fine&&((t.z>550&&t.x> -72&&t.x<270)||(t.x>70&&t.x<275&&t.z<120)))dress(m);if(fine)pizarra(m);m.userData.fine=fine;return m}
    const poner=(key,m)=>{const old=active.get(key);if(old)retirar(key,old);scene.add(m);active.set(key,m);changed=true}
    for (let [key, t] of orden) {
      let dist = Math.hypot(t.x - x, t.z - z),
        old = active.get(key),
        medio = A?.fino ? dist < A.fino[0] + (old?.userData.fine ? 30 : 0) && v < A.fino[1] + (old?.userData.fine ? 25 : 0) : dist < (level ? 118 : 85) + (old?.userData.fine ? 30 : 0) && v < (level ? 190 : 115) + (old?.userData.fine ? 25 : 0) + (level && dist<95 ? (95-dist)*.72 : 0),
        // Tercer nivel: volumen completo (huecos rehundidos, galerías, forja, aleros) solo en las manzanas próximas.
        hist = old?.userData.fine === 2,
        fine = !medio ? 0 : cerca && dist < cerca[0] + (hist ? 22 : 0) && v < cerca[1] + (hist ? 18 : 0) ? 2 : 1;
      if (dist > 135 + radius + (old ? 26 : 0)) {
        if (old) {
          retirar(key,old)
          active.delete(key);
          changed = true;
        }
        continue;
      }
      if (old?.userData.fine === fine) continue;
      // El detalle completo es siempre una mejora sobre algo ya visible: nunca deja un solar vacío mientras se levanta.
      if (fine===2 && plazo<Infinity && !reserva.has(key+':2')) { mejoras.push([key,t]); if(old?.userData.fine===1)continue; fine=1 }
      const fin=old?plazo:cobertura
      if (performance.now() > fin && !reserva.has(key+':'+fine)) { api.pendiente = true; enCola++; if(!old)api.vacio=true; continue }
      const id=key+':'+fine
      let m=reserva.get(id)
      if(m)reserva.delete(id)
      else{
       m=montar(id,t.rows,fine,fin)
       if(!m){api.pendiente=true;if(!old)api.vacio=true;continue}
       vestido(m,t,fine)
      }
      poner(key,m)
    }
    if(mejoras.length){
      if(!api.pendiente&&performance.now()<plazo){
        const [key,t]=mejoras.find(([k])=>obra?.id===k+':2')??mejoras[0],m=montar(key+':2',t.rows,2,plazo)
        if(m){poner(key,vestido(m,t,2));mejoras.length--}
      }
      if(mejoras.length)api.pendiente=true
    }
    // Adelantar solo la siguiente manzana exterior, sin añadirla a la escena.
    // Si hay trabajo visible o cambia la marcha no retrasar el detalle actual.
    const anticipo=Math.min(plazo,inicio+.85)
    if(!api.pendiente&&A?.progresivo&&r>.04&&(A.reserva??12)>0&&performance.now()<anticipo){
      for(const [key,t] of orden){
        if(active.has(key))break
        if(t.turno>135+radius)break
        const dist=Math.hypot(t.x-x,t.z-z)
        if(dist>135+radius+12)continue
        const nivel=A.fino&&135+radius<A.fino[0]&&v<A.fino[1]?1:0
        const id=key+':'+nivel
        if(reserva.has(id))continue
        const m=montar(id,t.rows,nivel,anticipo)
        if(m)reservar(key,vestido(m,t,nivel))
        break
      }
    }
    api.enCola=enCola+mejoras.length;return changed;
  }
  // Interior recorrible de Santa María do Campo (se crea al entrar por primera vez).
  function santaInterior(){
    const row=churches.find(r=>r[0]==='151228821'),g=new T.Group()
    g.name='Santa_Maria_interior'
    for(const part of ['muros','techo','mobiliario','imagenes','vanos']){
      let m=santaMariaInterior(()=>batch({ancla:ANCLAS.get('151228821')}),row,H,part)
      if(part==='muros')m=dress(m,4)
      g.add(m);g.userData[part]=m
    }
    return g
  }
  return Object.assign(api, {
    update,cutaway,santaInterior,redPeatonal,horizonte,
    part:(id,name)=>parts.get(id+':'+name),
    active,
    select(ray) {
      let hit = ray.intersectObjects(
        [...active.values(), ...(zoomBridge?.visible?[zoomBridge]:[]), ...fixed.filter((o) => o.visible)],
        false,
      )[0];
      if (!hit) return -1;
      let { x, z } = hit.point;
      return places.findIndex(
        ([, u, v], i) =>
          i > 0 &&
          i !== 9 &&
          (i === 1
            ? Math.abs(x + 64) < 8 && z > 310 && z < 491
            : Math.hypot(u - x, v - z) < (i === 2 ? 6 : 23)),
      );
    },
  });
}
import itinerary from "./sectores/itinerario.json" with {type:"json"};
export const routePath = itinerary.points;

// Asiento de los patios de manzana: cota mínima del terreno bajo su anillo exterior (cimentación a la vista
// desde la calle baja). La misma ancla la usan las cubiertas de cubiertas.json.
export function anclaPatio(id){
  const row=data.courts.find(r=>r[0]===id)
  if(!row)return NaN
  const anillo=row[4][0]
  return anillo?.length>2?rigidoHuella(anillo,row[3]):rigido(row[2],row[3])
}
// Anclas de los conjuntos patrimoniales (cuerpos rígidos). Ver LEEME-0280.md.
const cuadro=(x,z,r)=>[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]]
export function anclaTemplo(row){
  const sm=row[0]==='151228821',sf=row[0]==='151229065'
  if(sf){
    // San Francisco: el atrio enlosado (ATRIO, 1 m bajo el pavimento interior) se asienta en la cota
    // mediana del MDT sobre su superficie; la escalinata baja después hasta la Avenida de Cervantes.
    return medianaSF(suelo)-(H(row[3])+ATRIO.y)
  }
  // Santa María se asienta en la cota más alta de su huella (pavimento interior a la altura de la puerta;
  // la escalinata de la fachada baja hasta la calle). Los demás templos, en la cota media.
  const poly=row[1]?.length>2?row[1]:cuadro(row[2],row[3],10)
  return rigidoHuella(poly,row[3],sm?'max':'media')
}
export function patios(b,courts){
  for (let [id, name, x, z, rings, tris] of courts) {
    if(especiales.has(id))continue;
    b.anchor(anclaPatio(id));
    const h = H(z) + 11;
    if(!pitches[id])for (let tri of tris) b.flat(tri, () => h, 0x555462);
    for (let p of rings)
      if(id==='r3394133' && p===rings[2])courtyard(b,p,H,h)
      else
      for (let i = 0; i < p.length; i++) {
        let [u, v] = p[i],
          [r, s] = p[(i + 1) % p.length],
          d = Math.hypot(u - r, v - s),
          a = Math.atan2(s - v, r - u);
        b.quad(
          [u, H(v) - 0.22, v],
          [r, H(s) - 0.22, s],
          [r, h, s],
          [u, h, v],
          id==="r2531121"?0xb5a490:name ? 0xc7ab83 : 0xe6d6ba,
        );
        b.block((u + r) / 2, h - 0.44, (v + s) / 2, d, 0.35, 0.55, 0xd1bb93, a);
        if(['r3394133','r2623080','r2625132'].includes(id)){
          for(let j=1;j<d/3;j++)for(let m=0;m<2;m++){
            const X=u+3*j*(r-u)/d,Z=v+3*j*(s-v)/d,Y=h-3-m*3
            b.block(X,Y-.15,Z,1.27,2.03,.12,0xa69580,a)
            b.block(X,Y-.19,Z,1.42,.15,.39,0xd7cbb8,a)
            b.block(X,Y,Z,.052,1.71,.19,0xe1d6c3,a)
            b.block(X,Y+1.12,Z,.92,.055,.19,0xe1d6c3,a)
          }
        }
        if(id==="r2531121"&&p===rings[0]&&[1,2,3,4,5,6,7,8,9].includes(i))continue
        for (let j = 1; j < d / 3; j++)
          for (let m = 0; m < 2; m++)
            b.block(
              u + (3 * j * (r - u)) / d,
              h - 3 - m * 3,
              v + (3 * j * (s - v)) / d,
              0.92,
              1.71,
              0.16,
              iron,
              a,
            );
      }
  }
  b.anchor();
}

export function mobiliario26(b){const B=b.block
  for(const [id,type,roadX,roadZ] of data.items){
    // El nodo OSM indica el cruce. Situar el soporte fuera del eje y del paso de peatones.
    const lateral=id==='1227767482'&&type==='traffic_signals'
    const [x,z]=signals[id] || (lateral?[-53.46,300.72]:[roadX,roadZ])
    if(furniture.has(id)||id==='1840285245'||lateral||id==='2304997265'||enFase2(x,z)||type==='bench'&&(!fueraExplanada(x,z)||enPlaza(x,z)))continue   // 0.25.0: recolocados sobre la rampa del muelle (urbano25.js)
    const y=H(z),B=b.block
    if(type==='bench'){
      for(const dx of [-.65,.65]) B(x+dx,y-.16,z,.1,.59,.4,iron)
      B(x,y+.4,z,1.78,.09,.48,0xa9744d)
      B(x,y+.49,z+.21,1.78,.4,.08,0x906044)
    }else if(type==='drinking_water') B(x,y-.15,z,.48,1.14,.42,stone)
    else{
      const lamp=type==='street_lamp'
      B(x,y-.17,z,.105,lamp?4:2.7,.105,iron)
      B(x,y+(lamp?3.8:2.48),z,.34,lamp?.42:.74,.32,lamp?0xffefbf:iron)
      if(lamp)B(x,y+4.22,z,.44,.08,.44,iron)
      else B(x,y+3,z+.17,.14,.14,.04,0xc45b41)
    }
  }
}
export function arboles26(b){
  for (let [x, z] of arboles44(data.trees)) {   // 0.44: doble hilera de la Avenida de Cervantes
    // En Cervantes los dos alcorques se sitúan en la acera del mercado.
    if(x===64.53&&z===537.05)x=67.1;
    if(x===62.64&&z===544.42)x=64.63;
    if(treeSites.has(x+','+z)||SM_TREES.some(([a,c])=>a===x&&c===z))continue
    let y = H(z);
    b.block(x, y - 0.2, z, 0.24, 3.8, 0.24, 0x765741);
    const seed=x*.53+z*.91,scale=1+.14*Math.sin(seed)
    if(dentroNoriega(x,z)){
      // Mantener el pie inventariado. Cada rama lleva su volumen de hojas.
      for(let k=0;k<8;k++){
        const a=seed+k*2.39996,r=k===7?.13:scale*(1.17+.28*Math.sin(a*3))
        const u=x+r*Math.cos(a),v=z+r*Math.sin(a),h=y+3.45+k*.32
        const base=[x,y+1.82+k*.14,z],fin=[u,h,v]
        const pt=(j,q)=>[base[0]+Math.cos(j)*q,base[1],base[2]+Math.sin(j)*q]
        for(let l=0;l<5;l++)b.tri(pt(l*1.257,.13),pt((l+1)*1.257,.13),fin,0x765741)
        const point=(i,j)=>{
          const t=i*Math.PI/4+a,f=j*Math.PI/4
          const d=scale*Math.sin(f)*(1.32+.19*Math.sin(t*3+k+j))
          return [u+d*Math.cos(t),h-1.42*scale*Math.cos(f),v+d*Math.sin(t)]
        }
        for(let i=0;i<8;i++)for(let j=0;j<4;j++){
          const color=[0x344a30,0x476547,0x547743,0x659050,0x749451][j+Number((i+k)%3===0)]
          if(j)b.tri(point(i,j),point(i+1,j),point(i+1,j+1),color)
          if(j<3)b.tri(point(i,j),point(i+1,j+1),point(i,j+1),color)
        }
      }
      continue
    }
    function crown(i,k){
      const theta=i*Math.PI/4,phi=k*Math.PI/4
      const r=scale*Math.sin(phi)*(1.79+.26*Math.cos(theta*3+seed+k))
      return [x+r*Math.cos(theta)+.25*Math.sin(seed)*k/4,y+4.19-scale*2.08*Math.cos(phi),z+r*Math.sin(theta)]
    }
    for(let i=0;i<8;i++)for(let j=0;j<4;j++){
      const color=[0x476547,0x547743,0x659050,0x749451][j]
      const a=crown(i,j),b1=crown(i+1,j),c=crown(i+1,j+1),d=crown(i,j+1)
      if(j>0)b.tri(a,b1,c,color)
      if(j<3)b.tri(a,c,d,color)
    }
  }
}

export function auxiliares26(scene){
 const ids=new Set(["129208827", "129208828", "129208838", "1298820145", "148952810", "151347026", "186044851", "194776560", "194776566", "194776567", "194776570", "194776981", "194776986", "196526935", "196526936", "196526937", "196526940", "196526941", "196526942", "196526943", "196864355", "196864364", "196864369", "196865778", "196865780", "196865783", "196865784", "204522090", "204522091", "204522092", "204522093", "204522095", "204522096", "204522098", "204522099", "204522101", "206371442", "219485064", "237826315", "237996869", "237996871", "237996873", "237996875", "237996877", "237996878", "237996879", "321701227", "321701271", "327307702", "768383852", "860663490", "860663491"])
 for(const original of [...data.buildings,...extra.models]){
  const row=original.slice(),id=row[0]
  if(!ids.delete(id))continue
  if(zona27.models[id]||zona28.models[id])continue
  if(extra.levels[id]){row[5]=extra.levels[id];row[4]=row[5]*3+.6}
  const m=district([row],true);m.name='Urbano26_'+id;scene.add(m)
 }
 if(ids.size)throw Error([...ids].join(','))
 for(const [name,fn] of [['Vegetacion26',arboles26],['Mobiliario26',mobiliario26],['Rasante26',b=>b.flat(data.hill,z=>H(z)-.12,0xb7ac94)]]){
 const b=batch();fn(b);const m=b.mesh();m.name=name;if(name==='Rasante26')m.userData.suelo=name;scene.add(m)
 }
}
