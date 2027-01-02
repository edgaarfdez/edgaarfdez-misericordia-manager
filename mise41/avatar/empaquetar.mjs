// Empaqueta los cuerpos y clips que usa la vista en tercera persona en un único binario comprimido.
// Origen: rama claude/assets/animaciones-humanas (personajes/01-movimiento-humano). No modifica los originales.
// y claude/assets/viveiro-humano (personajes/02-viveiro-humano): clips nuevos y protagonista con rostro.
//   GT=/ruta/con/@gltf-transform node mise41/avatar/empaquetar.mjs personajes
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {deflateSync} from 'fflate'
const r=createRequire(path.resolve(process.env.GT||'.','x.js')),{NodeIO}=r('@gltf-transform/core'),{prune,resample,dedup}=r('@gltf-transform/functions'),{ALL_EXTENSIONS}=r('@gltf-transform/extensions')
const base=process.argv[2],raiz=base+'/01-movimiento-humano',dos=base+'/02-viveiro-humano',io=new NodeIO().registerExtensions(ALL_EXTENSIONS)
const cat=JSON.parse(fs.readFileSync(dos+'/animaciones/catalogo.json')),colores=JSON.parse(fs.readFileSync(raiz+'/modelos/colores.json'))
const FAM=['desplazamiento','vida','social','religiosa','movimiento','posturas','gestos','cotidiano','deporte','transporte']
// Lo que sabe hacer el jugador
const JUG=['andar_c','andar','andar_deprisa','trote','correr','esprint','cuesta_arriba','cuesta_abajo','cuesta_arriba_fuerte','cuesta_abajo_fuerte','subir_escaleras','bajar_escaleras','subir_escaleras_rapido','bajar_escaleras_rapido','andar_agachado','agacharse','agachado','incorporarse_agachado','salto_aire','salto_aterriza','espera','espera_b','espera_c','espera_un_bolsillo','espera_brazos_cruzados','espera_cadera','sentarse','sentado_mirando','sentado_relajado','levantarse',
 'saludar_mano','senalar','aplaudir','asentir','encogerse_hombros','hacer_foto','rezar_de_pie','santiguarse','celebrar']
// Los vecinos próximos
const VEC=['andar','andar_b','andar_deprisa','correr','andar_mayor','andar_nino','andar_vivo','espera','espera_b','espera_bolsillos','espera_brazos_cruzados','conversar_a','conversar_b','conversar_d','conversar_e','escuchar_a','escuchar_b','escuchar_c']
// 0.39: marchas distintas por edad, complexión y carácter. Todas estaban ya en la biblioteca, sin usar en el juego.
// Fuera las que llevan un objeto en la mano (bastón, móvil) hasta que el objeto exista en la escena.
const ADULTO=['andar_c','andar_lento','andar_relajado','andar_seguro','andar_timido','andar_cansado','andar_alegre','andar_bolsillos','andar_presumido','andar_con_prisa','trote','andar_conversando','andar_escuchando','andar_frio','mirar_reloj','espera_un_bolsillo','espera_cadera','escuchar_manos_atras']
const MAYOR=['andar_anciano','andar_lento','andar_c','andar_relajado','andar_rodilla_mala','andar_frio','espera_mayor','escuchar_manos_atras','espera_cadera']
const NINO=['andar_alegre','andar_c','trote','andar_euforico','espera_impaciente','espera_c']
// 0.46: vecinos sentados en bancos y terrazas
const SENTADO=['sentado','sentado_mirando','sentado_relajado','sentado_hablando']
const mas=(...l)=>[...new Set([...VEC,...SENTADO,...l.flat()])]
const OFICIO=['cruz_andar','cruz_parado','tambor_andar','tambor_parado','trono_izq_andar','trono_izq_parado','trono_der_andar','trono_der_parado','moto_conducir','moto_parado','bici_pedalear','bici_parado']   // 0.48: cortejo de ensayo y conductores lejanos
const PLAN={hombre:{lods:[1],clips:[...new Set([...JUG,...mas(ADULTO),...OFICIO])]},mujer:{lods:[1],clips:mas(ADULTO)},mayor:{lods:[1],clips:mas(MAYOR)},mayora:{lods:[1],clips:mas(MAYOR)},nino:{lods:[1],clips:mas(NINO)},robusto:{lods:[1],clips:mas(ADULTO,'andar_corpulento')},
 adolescente:{lods:[1],clips:mas(ADULTO,'andar_alegre','espera_c')}}   // 0.48: de 13 a 17 años, con su propio cuerpo
const partes=[],indice=[],clips={}
const mete=(ruta,b)=>{indice.push([ruta,b.length]);partes.push(b)}
for(const [t,{lods,clips:C}] of Object.entries(PLAN)){
 for(const l of lods)mete(`modelos/${t}-LOD${l}.glb`,fs.readFileSync(`${raiz}/modelos/${t}-LOD${l}.glb`))
 for(const f of FAM){
  const quiero=C.filter(c=>cat.clips[c]?.familia===f&&cat.clips[c].tallas[t]);if(!quiero.length)continue
  const d=await io.read(`${fs.existsSync(`${raiz}/animaciones/${t}/${f}.glb`)?raiz:dos}/animaciones/${t}/${f}.glb`)
  for(const a of d.getRoot().listAnimations())if(!quiero.includes(a.getName())){a.listChannels().forEach(c=>c.dispose());a.listSamplers().forEach(c=>c.dispose());a.dispose()}
  await d.transform(resample(),dedup(),prune({keepLeaves:true}))
  mete(`animaciones/${t}/${f}.glb`,await io.writeBinary(d))
  for(const c of quiero){clips[c]??={familia:cat.clips[c].familia,ciclo:cat.clips[c].ciclo,raiz:cat.clips[c].raiz,tallas:{}};clips[c].tallas[t]=cat.clips[c].tallas[t]}
 }
}
// El motor y la cara se copian de la biblioteca: aquí no se editan
fs.writeFileSync(new URL('mm-humano.js',import.meta.url),fs.readFileSync(dos+'/juego/mm-humano.js','utf8').replaceAll('../../01-movimiento-humano/juego/mm-animacion.js','./mm-animacion.js'))
fs.copyFileSync(dos+'/juego/cara.js',new URL('cara.js',import.meta.url))
const enc=s=>new TextEncoder().encode(s)
mete('animaciones/catalogo.json',enc(JSON.stringify({version:cat.version,fps:cat.fps,clips})));mete('modelos/colores.json',enc(JSON.stringify(colores)))
const cab=enc(JSON.stringify(indice)),n=4+cab.length+partes.reduce((a,b)=>a+b.length,0),o=new Uint8Array(n)
new DataView(o.buffer).setUint32(0,cab.length,true);o.set(cab,4);let k=4+cab.length;for(const p of partes){o.set(p,k);k+=p.length}
const z=deflateSync(o,{level:9});fs.writeFileSync(new URL('humanos41.bin',import.meta.url),z)
console.log(indice.map(([a,b])=>a+' '+(b/1024|0)+'K').join('\n'),'\ntotal',n/1024|0,'K → comprimido',z.length/1024|0,'K')
