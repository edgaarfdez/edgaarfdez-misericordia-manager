// Valores compartidos por todos los materiales del motor gráfico 0.38. Se pasan por referencia:
// cambiar .value aquí actualiza a la vez territorio, puente, capilla, agua, vegetación y personas.
import * as T from 'three'
const vacia=(w=1,h=1,d=1)=>{const t=new T.DataArrayTexture(new Uint8Array(w*h*d*4).fill(128),w,h,d);t.needsUpdate=true;return t}
const plana=(v=[128,128,128,255])=>{const t=new T.DataTexture(new Uint8Array(v),1,1);t.needsUpdate=true;return t}
export const U={
 texA38:{value:vacia()},texB38:{value:vacia()},
 vis38:{value:plana([255,255,255,255])},suelo38:{value:plana([0,0,0,0])},ruido38:{value:plana()},
 celdas38:{value:plana([0,0,0,0])},lamparas38:{value:plana([0,0,0,0])},
 // clima: película de agua, nivel de charco, lluvia que cae, viento
 clima38:{value:new T.Vector4(0,0,0,.2)},
 // luz: noche 0–1, hora, faroles encendidos 0–1, nubosidad
 luz38:{value:new T.Vector4(0,12,0,.1)},
 tiempo38:{value:0},
 solDir38:{value:new T.Vector3(.4,.7,.3)},solCol38:{value:new T.Color(1,1,1)},
 cenit38:{value:new T.Color(.2,.4,.8)},horizonte38:{value:new T.Color(.7,.8,.9)},halo38:{value:new T.Color(1,.9,.7)},
 // bruma: densidad, caída con la altura, cota de base, distancia a partir de la que actúa
 bruma38:{value:new T.Vector4(.0006,.012,0,0)},
 // cámara: 1 ortográfica, zoom en metros, detalle de vegetación, reflejos
 vista38:{value:new T.Vector4(1,60,1,1)},
 estacion38:{value:new T.Vector3(1,1,1)},
 sombraMovil38:{value:null},matMovil38:{value:new T.Matrix4()},pesoMovil38:{value:0},
 penumbra38:{value:1},
 // profundidad de las dos cascadas solares, con comparación por hardware
 cascada1_38:{value:null},cascada2_38:{value:null}
}
export const repartir=s=>{for(const k in U)s.uniforms[k]=U[k]}
// Nivel de cada ajuste gráfico (0 bajo … 3 ultra). Lo cambia grafico/presets.js.
export const calidad={nivel:2,texturas:2,sombras:2,reflejos:2,vegetacion:2,post:2}
