# Entrega a Astra · integración del trono

No se ha tocado código ni recursos anteriores. Todo lo que sigue son propuestas y **no debe integrarse de forma definitiva sin la aprobación de Edgar**.

## Convenciones

- Metros, **escala 1**. glTF con Y arriba y frente hacia +Z.
- Origen en el suelo, bajo el centro del trono, en reposo, apoyado sobre la cara inferior de los varales. **Cambio en v1.1:** antes el origen estaba bajo las ruedas, 0,398 m más abajo.
- «Izquierdo» y «derecho» son los del trono en marcha: izquierdo = +X.
- En carga, subir el conjunto 1,45 m para dejar el varal a 1,45 m. Es un supuesto de trabajo, ajustable a la altura de los portadores.

## Niveles

| Archivo | Caras | Llamadas de dibujo | Uso propuesto |
|---|---|---|---|
| `trono-LOD0.glb` | 398.288 | 147 | Capilla, montaje y cámara cercana; menos de 6 m, solo PC |
| `trono-LOD1.glb` | 128.485 | 78 | Procesión, de 6 a 15 m; máximo en móvil |
| `trono-LOD2.glb` | 40.450 | 78 | Desde 15 m. Canasto con mapas horneados |
| `trono-colisiones.glb` | 340 | — | 19 cuerpos convexos `COL_*`, no visibles |

Llamadas medidas en three.js 0.180 con el modelo completo. Los fotogramas por segundo no se han medido: hay que hacerlo dentro del juego.

## Jerarquía y piezas desmontables

`Trono_Ecce_Homo` → `Modulo_*` → piezas. Se puede ocultar un módulo entero.

| Módulo | Contenido | Piezas sueltas |
|---|---|---|
| `Canasto`, `Molduron`, `Cartelas`, `Tablero_y_Cajas` | Estructura y ornamentación | Una malla por módulo |
| `Angeles`, `Incensarios` | 12 y 12 | En LOD0, una por una; en LOD1 y LOD2, unidas |
| `Iluminacion` | 4 fanales y 2 candelabros | Cada uno con su nodo y su nodo `_Llamas` |
| `Flores` | Frontal, trasera, esquinas y costados | En LOD0, por centros |
| `Columnas` | Mayor, con abrazadera, y rota | Sí |
| `Andas` | Cuatro varales negros acolchados y bastidor. Sin ruedas | Una malla |
| `Accesorios` | Llamador | Sí |

En `modelos/maestro/` todo está separado, incluidos tulipas, coronas y velones.

No hay faldones ni maniguetas porque la configuración de 2026 no los lleva. No hay armazón interior: no está documentado.

## Puntos de anclaje

Son nodos vacíos `ANCLA_*` dentro de cada LOD y también en `modelos/anclajes.json`, junto con el pivote de cada pieza desmontable.

- `ANCLA_Imagen_Ecce_Homo`: (0; 1,672; 0,64): eje de la columna baja en la que se apoya la imagen, sobre el tablero. Posición estimada con una foto de costado; la x no está medida. La imagen y esa columna son del otro equipo y **no están en este paquete**. Coincide con el origen del `ecce-homo` de `claude/patrimonio-01-altar-mayor`.
- `ANCLA_Fanal_*`, `ANCLA_Candelabro_*`, `ANCLA_Flores_*`, `ANCLA_Columna_*`, `ANCLA_Llamador`: montaje y retirada.
- `ANCLA_Portador_V1_01` a `V4_17`: 70 puntos de hombro en 4 filas de 18-17-18-17, según el responsable (4 filas de 17 o 18 personas). La separación a lo largo de cada fila es una estimación; la fuente documental de la cifra queda pendiente.
- `ANCLA_Luz_*`: 18 llamas.

## Iluminación

Valores orientativos, incluidos en los `extras` de cada ancla:

| Luz | Número | Temperatura | Flujo |
|---|---|---|---|
| Velón de fanal | 4 | 1.900 K | 35 lm |
| Cirio de candelabro | 14 | 2.000 K | 15 lm |

- Apagado: ocultar los nodos `_Llamas` y las luces.
- 18 luces puntuales son demasiadas en móvil. Propuesta: una por fanal y una por candelabro, sin sombras.
- En la foto nocturna de 2026 la imagen recibe además un foco frío desde el frente. No se ha identificado el aparato, así que no se ha modelado.

| Situación | Flores | Llamas | Andas |
|---|---|---|---|
| Montaje y preparativos | No | No | Sí |
| Exposición en la capilla | Según el acto | Opcional | Opcional |
| Procesión de día | Sí | Opcional | Sí |
| Procesión de noche | Sí | Sí | Sí |

## Materiales

- `COLOR_0` lleva policromía y oclusión ambiental: mantener `vertexColors`.
- Respetar `doubleSided`; lo usan hojas finas, flores y cristal.
- El oro necesita un mapa de entorno. Sin él se verá negro.
- Los LOD usan `KHR_mesh_quantization`, que `GLTFLoader` admite de serie. Draco solo aparece en los maestros.
- `talla_horneada_altura_16bit.png` guarda la altura de la talla: 0 = −0,06 m y 65.535 = +0,24 m.
- `trono-edicion.blend` busca las texturas en `../texturas`: conservar la estructura de carpetas.

## Regenerar

`python fuente/exportar.py hornear lod0 lod1 lod2 colisiones anclajes edicion blend maestro`

Requiere `bpy` 5.3, `open3d`, `opencv-python`, `scipy`, `scikit-image`, glTF Transform y los datos de MPFB2 (variable `MH_DATA`).
