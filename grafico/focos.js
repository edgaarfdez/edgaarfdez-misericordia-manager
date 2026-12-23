// Iluminación monumental contrastada con fotografías nocturnas. Solo se incluye lo que se ve en ellas.
// Porta de Carlos V: fachada en blanco neutro desde el suelo y paso del arco en ámbar
//   (Aquí Diario, 20-09-2023, «Así será a iluminación da porta de Carlos V»; Alamy KTF2GA, FCMP5T).
// Ponte da Misericordia: arcos en ámbar con reflejo en la ría (Alamy E716FT; westend61 LAF000906 y LAF000913).
// Santa María, San Francisco y Concepcionistas: sin referencia nocturna verificada. No se iluminan.
import {suelo} from '../altimetria'
import {focos} from './mapas.js'
export function instalarFocos(){
 if(focos.length)return
 const blanco=k=>[1*k,.90*k,.76*k],ambar=k=>[1*k,.50*k,.14*k]
 for(const [x,z] of [[-75.4,512.6],[-70.9,511.9],[-66.4,512.4]])focos.push({x,y:suelo(x,z)+.35,z,alcance:19,color:blanco(46)})
 focos.push({x:-70.72,y:suelo(-70.72,519.4)+.4,z:519.4,alcance:8,color:ambar(17)})
 // Un punto bajo por luz del puente, a la altura del arranque de los arcos
 for(let z=382.3;z<480;z+=11.88)for(const x of [-70.1,-58.4])focos.push({x,y:-3.55,z,alcance:11,color:ambar(15)})
}
