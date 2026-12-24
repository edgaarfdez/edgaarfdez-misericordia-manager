# Guía de integración para Astra

El paquete solo dibuja. Qué hace cada vecino, por dónde va y con quién habla lo sigue decidiendo el juego. No se ha tocado ningún archivo de Astra.

## 1. Qué cargar

| Situación | Clase | Modelo |
|---|---|---|
| Jugador, interlocutor y vecinos a menos de ~12 m | `Individuo` | LOD0 o LOD1 |
| Resto de vecinos y cortejo | `Multitud` | LOD2 (LOD1 si están cerca) |

Copiar `juego/mm-animacion.js`, `modelos/` y `animaciones/`. Depende solo de three r180, ya usado por el juego. Un cuerpo con sus cuatro familias ocupa unos 3,6 MB sin comprimir; cargar solo las familias necesarias. Para el HTML único, `demo/empaqueta.py` muestra cómo incrustarlos comprimidos con gzip: los 7 cuerpos y todos los clips caben en 14 MB.

```js
import {Biblioteca, Individuo, Multitud, vestuario} from './mm-animacion.js'
const B = await new Biblioteca(r => fetch(r).then(x => x.arrayBuffer())).abre()
const H = await B.talla('hombre', {lods: [1, 2], familias: ['desplazamiento', 'vida', 'social']})

// Uno cercano
const p = new Individuo(H, {lod: 1, tintes: vestuario('hombre'), colores: B.colores})
escena.add(p.grupo); p.pon('espera')
p.pon('andar', {fundido: .3})          // entre marchas iguala el paso solo
p.avanza(dt, false)                    // false: la posición la pone el juego
p.asienta((x, z) => cotaSuelo(x, z))   // pies al terreno; después de avanza()

// Muchos lejanos
const M = new Multitud(H, ['andar', 'andar_b', 'espera', 'conversar_a'], {max: 200, colores: B.colores})
escena.add(M.malla)
const i = M.crea({x, y, z, giro, clip: 'andar', fase: Math.random(), tintes: vestuario('hombre')})
M.lleva(i, x, y, z, giro); M.cambia(i, 'espera'); M.avanza(dt)
```

`giro` es la rotación en Y; con 0 el personaje mira a +Z.

## 2. Velocidad: lo que evita el deslizamiento

El clip debe reproducirse a la velocidad real del vecino:

`ritmo = velocidad_del_vecino / (ficha.velocidad_m_s × escala)`

Mantener `ritmo` entre 0,85 y 1,15. Fuera de ese margen, cambiar de clip. Valores del cuerpo `hombre`:

| Velocidad del vecino | Clip |
|---|---|
| 0 | `espera`, `espera_b`, `espera_c` |
| 0,8–1,15 m/s | `andar_c`, `andar_lento` |
| 1,15–1,7 m/s | `andar`, `andar_b` |
| 1,8–2,4 m/s | `andar_deprisa` |
| 2,7–3,4 m/s | `correr` |
| más de 3,4 m/s | `esprintar` |

Cada cuerpo tiene su velocidad en `catalogo.json`: el niño anda a 0,92 m/s y la mujer mayor a 1,07.

## 3. Estados actuales y clips

Estados leídos en `vecinos35.mjs`.

| Estado | Clips |
|---|---|
| `Paseo`, `En camino` | Marcha según velocidad y perfil (tabla 4) |
| `Conversando` | Uno habla (`conversar_a/b/c`) y el otro escucha (`escuchar_a/b`); alternar cada 4–8 s. `reir` y `encogerse_hombros` de vez en cuando. En marcha: `andar_conversando` y `andar_escuchando` |
| `Paso de peatones` | `espera_semaforo` |
| `Esperando`, `Esperando acceso` | `espera`, `espera_b`, `movil_mirar`; en parada, `espera_autobus` |
| `Entrada`, `Salida` | `abrir_puerta_empujar` o `abrir_puerta_tirar`, marcha y `cerrar_puerta` |
| `Conduciendo` | `conduciendo`; al subir y bajar, `entrar_coche` y `salir_coche` |
| `Cambio de plan` | `parar`, `media_vuelta` y `empezar_andar` |
| `Descanso` | `sentado`, `sentado_relajado`, `dormir_boca_arriba`, `dormir_de_lado` |
| `De visita` | `sentado_hablando`, `beber_sentado`, `comer_sentado` |

## 4. Que no haya dos iguales

| Perfil | Marcha |
|---|---|
| Adulto | `andar`, `andar_b`, `andar_c` o `andar_relajado`, fija para cada vecino |
| Mayor | `andar_mayor`; algunos `andar_baston` |
| Corpulento | `andar_corpulento` |
| Niño | `andar_nino` |
| Lesión | `andar_cojeando` |
| Con prisa | `andar_con_prisa` |

Dar además a cada vecino una fase inicial distinta, un ritmo de 0,95–1,05, una escala de 0,96–1,04 y colores propios. Guardarlos con el vecino para que no cambien al acercarse.

## 5. Transiciones

- Fundido: 0,3 s entre marchas, 0,25 s de parado a gesto, 0,15 s en carrera.
- `sentarse` termina en la postura de `sentado`, y `levantarse` empieza en ella. Igual con `arrodillarse` / `de_rodillas` / `levantarse_de_rodillas` y `acostarse` / `dormir_boca_arriba` / `incorporarse`.
- `enlaza` dice con qué marcha y en qué fase encadena una salida o una llegada. `pon()` lo aplica al pasar de `empezar_andar` a `andar`. Para `parar`, lanzarlo cuando la marcha pase por esa fase; si no se puede esperar, un fundido de 0,3 s lo disimula.
- `acabado` vale `true` cuando un clip de una sola vez ha terminado.

**Raíz.** Los clips con `raiz: true` traen su propio desplazamiento. `avanza(dt)` lo devuelve como `{x, y, z, giro}` en ejes del mundo y lo aplica si no se pasa `false`. Comprobar antes que hay sitio con `raiz_final`. `Multitud` no lo aplica: leer `raices[clip]` y mover con `lleva()`.

## 6. Contacto con el entorno

Coordenadas respecto al personaje: X su izquierda, Z delante.

| Clip | Colocación |
|---|---|
| `sentarse`, `sentado*` | Asiento a 0,45 m, detrás del personaje. El origen no se mueve al sentarse |
| `abrir_puerta_*`, `cerrar_puerta` | `bisagra`: eje de la hoja, a la izquierda de quien abre. Manilla a 1,02 m y a 0,74 m del eje. Girar la hoja con `puerta_grados`, un valor por fotograma a 30 fps |
| `subir/bajar_escaleras` | Peldaño de 0,165 × 0,30 m. Con el personaje en la cota de salida al empezar el clip, la arista del primer peldaño debe quedar a `primera_arista_z` metros por delante |
| `cuesta_*` | `pendiente` indica el desnivel (0,10 = 10 %). Entre medias, la marcha normal con `asienta()` |
| `entrar_coche`, `conduciendo` | `volante`: centro y radio. Se entra por el lado izquierdo del coche: de pie mirando al morro, el asiento queda 0,62 m a la derecha |
| `subir/bajar_autobus` | Dos peldaños de 0,20 m; el desplazamiento va en la raíz |
| `autobus_de_pie` | `barra`: posición X y Z de la barra vertical |
| `apoyado_pared` | Pared a `pared_atras` metros por detrás |
| `estrechar_mano`, `abrazar`, `saludo_dos_besos` | Dos personas enfrentadas a `separacion` metros (1,00 / 0,42 / 0,56), mismo clip y mismo instante |
| `andar_del_brazo` + `andar_del_brazo_b` | En paralelo, a 0,46 m, misma fase |

`alcanza('r', punto, peso)` lleva la mano a un punto concreto si la manilla o la barandilla no coinciden. Llamarlo después de `avanza()`.

**Objetos.** Colgar los que van en la mano de `ancla_mano_l/r` y los principales de `objeto`. En `Multitud`, `ancla(i, 0|1|2, matriz)` da la matriz de `objeto`, mano izquierda o mano derecha. `juego/utiles-prueba.js` enseña cómo colocar cada uno; sustituirlos por los modelos reales.

## 7. Trono y cortejo

El trono es quien manda: se mueve él y los portadores se colocan respecto a él.

1. Usar `trono_izq_*` si el varal va sobre el hombro izquierdo y `trono_der_*` si va sobre el derecho.
2. Colocar al portador a `varal_lateral` metros del eje del varal. La base del varal va a `varal_alto`.
3. **Todos con `fase: 0` y el mismo ritmo.** Es lo que hace que el paso sea coordinado.
4. Secuencia: `parado` → `levantar` → `parado` → `salida` → `andar` → `llegada` → `parado` → `bajar`.
5. Al levantar y bajar, altura del varal = `varal_alto − varal_recorrido × (1 − varal_curva[fotograma])`.
6. Velocidad de marcha: 0,325 m/s. Penitentes con cirio: 0,525 m/s. Ambos con ciclo de 1,6 s.

**Estaturas.** El varal está a una sola altura. Escalar a cada portador con `varal_real / varal_alto` de su cuerpo, sin pasar del ±5 %: valen `hombre` (1,50 m), `robusto` (1,52 m) y `mayor` (1,44 m). La demo usa 70 portadores en 4 filas de 17 o 18, todos con el cuerpo `hombre`.

`salida` y `llegada` llevan raíz: mover el trono con la de un portador.

## 8. Con túnica

`tunicas/tunica-<talla>.glb` contiene 37 clips para los modelos de `patrimonio/03-tunicas-cofradia` (rama `claude/assets/tunicas-cofradia`), con falda, capa, cíngulo y capuz ya resueltos. Se reproducen sobre ese modelo sin adaptar nada.

- Aplicar siempre estos, no los de `animaciones/`: aquellos no mueven la tela.
- Para andar con las manos libres, `tunica_andar`.
- Duración y velocidad en `tela-<talla>.json`.

## 9. Coste medido

Sin GPU, así que **no hay cifra de FPS**. Coste de CPU por fotograma en la demo:

| Personajes en `Multitud` | CPU | Llamadas de dibujo | Triángulos |
|---|---|---|---|
| 100 | 0,02 ms | 8 | 86 000 |
| 600 | 0,05 ms | 8 | 491 000 |
| 1 500 | 0,12 ms | 8 | 1 228 000 |

En la escena de procesión, 30 `Individuo` y 70 portadores: 0,19 ms y 270 llamadas. El límite estará en los triángulos y las sombras. Para empezar en móvil: `sombras: false`, 150 personajes en `Multitud` y 6 `Individuo`. Son valores de partida, sin comprobar en un teléfono.

## 10. Orden recomendado

1. Sustituir el dibujo de un solo vecino por un `Individuo` y comprobar escala, giro y suelo.
2. Conectar velocidad y ritmo; mirar los pies de cerca.
3. Pasar los lejanos a `Multitud`.
4. Añadir conversación y esperas; después puertas y asientos.
5. Procesión con túnicas y el trono real.
6. Medir FPS en PC y móvil.

Conservar las figuras actuales tras una opción hasta terminar el paso 6.
