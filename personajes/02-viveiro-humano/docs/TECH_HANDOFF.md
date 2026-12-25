# Entrega técnica para Astra

El motor **dibuja y avisa**. Qué hace cada vecino, cuándo y por qué lo decide el juego.

## Uso

```js
import {Biblioteca,Humano,FAMILIAS,marcha,Charla,Multitud} from './mm-humano.js'
const B=await new Biblioteca(ruta=>arrayBuffer).abre()
const R=await B.talla('hombre',{lods:[1],familias:FAMILIAS})
const p=new Humano(R,{lod:1})                      // o {modelo:escena} para un cuerpo propio con el mismo esqueleto
p.ponCabeza(escenaDeUnRostro)                      // rostro sobre un conjunto de ropa
escena.add(p.grupo)
// cada fotograma, en este orden
p.grupo.position.copy(posicion);p.grupo.rotation.y=giro
marcha(p,{v,dir,rampa,escalera,agachado,enSuelo,dt})
p.avanza(dt,false)                                 // false: la posición la pone el juego
p.pisa((x,z)=>cota,dt)                             // pies al terreno; null si no hay suelo
```

`juego/leer.js` dice en qué carpeta está cada archivo de las dos bibliotecas.

| Llamada | Para qué |
|---|---|
| `p.pon(clip,{fundido,prioridad,inicio,ritmo})` | Cuerpo entero. Devuelve `false` si lo que suena tiene más prioridad |
| `p.gesto(clip,{zona,veces})` · `p.sueltaGesto(zona)` | Encima de lo que haga. Zonas: `superior`, `brazos`, `brazo_izq`, `brazo_der`, `cabeza` |
| `p.mira(Vector3 \| Humano \| null)` | Ojos, cabeza y algo de tronco. Lo que queda detrás no se mira |
| `p.siente('triste',0..1)` | Ánimo de fondo |
| `p.cara.dice(texto)` · `p.cara.calla()` | Labios a partir de texto en castellano o gallego. No hay voz |
| `p.al('pisada',f)` · `p.al('evento',f)` · `p.al('fin',f)` | Avisos para sonido, objetos y encadenado |
| `p.alcanza('l'\|'r',punto,peso)` | Lleva una mano a un punto |
| `new Charla([p,q],{tono,frases})` | Turnos de palabra entre dos o más. `avanza(dt)`, `termina()` |

**Prioridades**: espera 0, marcha 1, gesto 2, interacción 3, acción 4, reacción 5, forzado 9.

**Cambios de clip**: por inercia. El clip nuevo entra entero y la diferencia con la postura anterior se apaga sola, así que se puede cambiar de idea a medio cambio.

**Direcciones**: los clips laterales y hacia atrás llevan `rumbo` en grados. `avanza` ya lo aplica.

## Reparto

| Sistema | Claude, en esta rama | Astra |
|---|---|---|
| Mezcla, capas, mirada, pies al terreno, eventos | Hecho y con pruebas | Decidir cuándo se usa |
| Jugador en tercera persona | Salto, agacharse, gestos y bancos (`mise41/tercera.js`) | Revisar e integrar en su rama |
| Vecinos próximos | Más posturas y charlas por turnos (`mise41/avatar/humanos.js`) | Con quién hablan, necesidades, memoria, rutinas |
| Objetos interactivos | Clips, puntos de contacto y curvas de puerta en el catálogo | Registro de objetos, reservas, colas |
| Física corporal, empujones, caídas | Clips `tropezar`, `recuperar_equilibrio`, `levantarse_suelo` | Detección y respuesta |
| Sonido | Avisos `pisada` y `evento` | Grabaciones, mezcla y superficies |
| Navegación, guardado, rendimiento global | — | Todo |

## Qué cambia en el juego en esta rama

- `mise41/avatar/humanos.js`, `mm-humano.js`, `cara.js`, `humanos41.bin` (1,5 → 3,6 MB), `empaquetar.mjs`.
- `mise41/tercera.js`: Espacio salta, X se agacha, G abre los gestos, E también se sienta. Mando: X salta, pulsar la palanca izquierda agacha.
- `mise41/entorno41.js`: publica `asientos41`. La geometría es la misma.
- `style.css`: tres botones y el cuadro de gestos.
- No cambian la simulación, el guardado, la red peatonal, el tráfico ni la villa.

El salto levanta solo el dibujo; las colisiones siguen en el suelo. Es a propósito: así no permite subirse a tejados ni saltar a la ría.

## Pedir a Astra

1. Revisar `mise41/tercera.js` antes de llevarlo a su rama.
2. Usar los avisos `pisada` para el sonido de los pasos.
3. Publicar más asientos: `asientos41` solo tiene los bancos de la orilla de la Misericordia. Faltan los de la Praza Maior y los jardines.
