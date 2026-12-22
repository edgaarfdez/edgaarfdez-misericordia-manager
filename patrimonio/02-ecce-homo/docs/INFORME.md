# Santísimo Ecce-Homo de la Misericordia — reconstrucción de cabeza, cuerpo y postura

Rama: `claude/ecce-homo-reconstruccion-facial`. Estado: **modelado, optimizado, exportado y validado; NO integrado en el videojuego; pendiente de la aprobación visual de Edgar**.
Copia recuperable del modelo anterior: rama `claude/patrimonio-01-altar-mayor`, commit `4a7b6f1` (`patrimonio/01-altar-mayor/modelos/ecce-homo-*`), sin modificar.

## Cómo se ha hecho
1. **Calibración**: 14 fotografías de la talla (13 de la carpeta de Drive y 1 de la web oficial) orientadas con ALIKED + SIFT + LightGlue y pycolmap: 6.098 puntos, error medio 1,03 px, arco de 52°.
2. **Medida densa**: estéreo multivista propio en C++ (COLMAP denso exige CUDA, no disponible). 1,63 millones de puntos.
3. **Cabeza maestra**: superficie de Poisson + modelado de párpados, globos oculares, boca, dientes, lengua, fosas nasales, barba, melena y mechones sueltos. 5,65 millones de triángulos.
4. **Policromía**: proyección de 9 vistas, sin la luz ni los brillos de la capilla, a 8192 × 8192 px.
5. **Cuerpo y postura**: el cuerpo anterior se volvió a posar sobre contornos y puntos leídos en 4 fotografías calibradas (frente, tres cuartos bajo, Sony frontal y trasera).

## Diferencias corregidas respecto al modelo anterior
| Zona | Antes | Ahora |
|---|---|---|
| Rostro | malla humana genérica retocada | superficie medida de la talla |
| Nariz | demasiado saliente | perfil medido |
| Boca | hilera superior visible | entreabierta, dientes inferiores, lengua y labios en su sitio |
| Ojos | mirada al frente | mirada baja común a ambos ojos, iris castaño con anillo, borde negro del párpado y pestañas pintadas |
| Cejas, carnes, hematomas | pintura aproximada | policromía real proyectada |
| Barba y melena | mechones inventados | trazado real de los mechones, bucle en S derecho y mechón largo izquierdo triangulados |
| Inclinación del rostro | 4° hacia abajo | 16° hacia abajo |
| Unión con el cuello | cabeza muy adelantada | cabeza sobre el pecho, como en la talla |
| Hombros y brazos | separados, codos abiertos, brazo grueso | hombro derecho alto y adelantado, brazo derecho casi vertical, antebrazos cruzados, brazos más delgados |

## Comprobaciones hechas
- P1130668 (trasera) no se usó para medir el rostro y coincide con él a pocos píxeles.
- Postura: diferencia media de 0,16 distancias interpupilares (≈ 8 mm) entre contornos del modelo y de las fotos, antes del ajuste final de apoyo en la columna y de la mano derecha.
- Validador glTF: 0 errores en los 6 GLB. Avisos: `MESH_PRIMITIVE_GENERATED_TANGENT_SPACE` (el motor calcula las tangentes).
- Carga y render en three.js de LOD0, LOD1 y LOD2.
- **No probado dentro del videojuego.** Tampoco se ha medido su rendimiento allí.

## Ciclos de revisión (render → comparación con las fotos → corrección → nuevo render)
1. Fotos ajenas tapando la barba, frente con manchas, pelo negro, luz quemada → máscaras de oclusión y separación de luz y color.
2. Dientes y labio mal situados, bulto sobre el iris, tinte lila → boca y párpados rehechos.
3. Mentón azulado, entrecejo abollado, dientes superiores visibles desde arriba → corregidos.
4. Conjunto: tono del cuerpo, columna, hombro y cuello → corregidos.
5. Vistas laterales neutras: lado izquierdo deformado, cuello dentado, remates de la barba → lado izquierdo reflejado, cuello continuo, mancha rosada real recuperada en la mejilla izquierda.

## Defectos pendientes conocidos
- Motas oscuras en la comisura izquierda de la boca y pequeño relieve en el párpado superior izquierdo (solo a muy corta distancia).
- La melena queda algo más ancha que en la foto a la altura de las sienes; el bucle tras el hombro derecho es aproximado y se ve más hueco.
- Restos de sombra de la foto en la sien izquierda.
- El mechón izquierdo cuelga separado del pecho; en la talla se apoya.

## Limitaciones (qué no está medido)
- **Lado izquierdo de la cabeza** (sien, oreja, melena, x > 0,9): reflejo del derecho; las fotos apenas lo muestran.
- **Coronilla, nuca y parte trasera izquierda de la melena**: volumen deducido de siluetas y simetría; sin fotografía.
- **Profundidad del surco del pelo y la barba**: el trazado es real, la profundidad es **estimada** (la correlación entre foto y relieve medido resultó nula).
- **Escala absoluta**: se conserva la distancia interpupilar del modelo anterior (52,2 mm). No hay ninguna medida física de la talla. Con un solo dato real (por ejemplo, la altura de la talla) se corrige.
- **Lengua y dientes superiores**: posición medida en una o dos fotos, forma aproximada.
- **Cuerpo**: malla anatómica genérica posada; el modelado muscular, las costillas y las heridas de la espalda no son copia de la talla.
- **Piernas y pies**: ocultos por el paño en todas las fotos útiles; posición supuesta.
- **Manos**: posición medida, dedos aproximados.
- **Paño, cordones, potencias y columna**: son los de la Operación 01, recolocados. En la foto de 2026 el paño cae más hacia atrás, se ve un cordón liso sin borlas y la columna parece más estrecha.
- **Color**: la capilla mezcla luces; el tono medio de la piel es una estimación equilibrada entre vistas.

## Herramientas
Usadas: Blender 5.3 (módulo `bpy`, Cycles en CPU), pycolmap, LightGlue/ALIKED, Open3D, OpenCV, xatlas, glTF Transform, gltf-validator, three.js con Chrome.
Consultadas (skills): `mm-colmap-photogrammetry`, `mm-heritage-provenance`, `mm-blender-mcp`, `mm-gltf-transform`.
No disponibles: Blender MCP, Blender Anything, Meshroom, GPU.

## Archivos
| Archivo | Triángulos | Tamaño | Mapas de la cabeza |
|---|---|---|---|
| `ecce-homo-LOD0.glb` | 131.988 | 7,9 MB | 2048 |
| `ecce-homo-LOD1.glb` | 45.487 | 2,6 MB | 1024 |
| `ecce-homo-LOD2.glb` | 13.459 | 0,8 MB | 512 |
| `ecce-homo-cabeza-primer-plano.glb (solo cabeza)` | 145.111 | 15,0 MB | 4096 |
| `ecce-homo-maestro.glb (Draco)` | 873.651 | 17,5 MB | 4096 |
| `ecce-homo-cabeza-maestra.glb` (Draco, sin textura) | 5.655.374 | 10,3 MB | — |
| `ecce-homo.blend` | editable | — | 8192, enlazados en `texturas/8192` |

Caja del conjunto (m, ejes de Blender): mínimo [-0.382999986410141, -0.17499999701976776, -0.029999999329447746], máximo [0.2590000033378601, 0.8679999709129333, 1.5920000076293945].
