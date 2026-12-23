# Entrega a Astra · integración

No se ha tocado el código del juego ni ningún recurso anterior. **No integrar como definitivo hasta que Edgar apruebe las imágenes.**

## Convenciones

- Metros, escala 1. glTF con Y arriba; cada imagen mira a +Z.
- Origen: base de la peana propia de cada imagen. Los pies quedan a 0,110 m.
- Nodo raíz: `Santa_Maria_Magdalena` y `San_Juan_Evangelista`, con autoría, configuración, estado y LOD en `extras`.

## Archivos y presupuesto

| Archivo | Triángulos | Llamadas de dibujo | Peso | Uso propuesto |
|---|---|---|---|---|
| `magdalena-LOD0.glb` | 128.034 | 31 | 11,3 MB | hasta 6 m |
| `magdalena-LOD1.glb` | 57.722 | 31 | 4,1 MB | 6 a 15 m; en móvil, desde 0 m |
| `magdalena-LOD2.glb` | 34.933 | 30 | 2,4 MB | desde 15 m |
| `san-juan-LOD0.glb` | 138.032 | 33 | 9,2 MB | hasta 6 m |
| `san-juan-LOD1.glb` | 61.517 | 33 | 3,6 MB | 6 a 15 m; en móvil, desde 0 m |
| `san-juan-LOD2.glb` | 36.710 | 32 | 2,3 MB | desde 15 m |

Las distancias son un punto de partida. LOD2 sigue siendo pesado para vistas lejanas con muchas figuras. Los `-maestro` son para archivo, no para el juego. Las mallas usan `KHR_mesh_quantization`, que three.js lee sin decodificador. En LOD1 y LOD2 los nodos de malla terminan en `_LOD1` y `_LOD2`.

## Colocación sobre el trono

Medida sobre fotos, las dos imágenes están más separadas de la Virgen que los anclajes actuales, y San Juan más girado hacia ella. Los valores están en `posicion-trono.json`:

- Lo más sencillo es colgar cada imagen de su anclaje con el desplazamiento `local_en_ancla`.
- La otra opción es corregir `ANCLA_Magdalena` y `ANCLA_San_Juan` en el trono. Es de otra rama y no lo he tocado.

`Peana_Magdalena` y `Peana_San_Juan` del trono son un calzo de 8 cm que va **debajo** de la peana propia. Hay que moverlo con la imagen, como en los renders de conjunto; si no, asoma por un lado.

## Componentes

Cada pieza es un nodo con pivote en su centro y se puede ocultar o sustituir: `Cabeza`, `Cabello`, `Barba`, `Mano_R/L`, `Pie_R/L`, `Tunica_cuerpo`, `Tunica_falda`, `Tunica_manga_R/L`, `Galon_*`, `Blonda_*`, `Encaje_*`, `Camisa_*`, `Cenidor`, `Pechera`, `Manto`, `Manto_delantero`, `Orla_vertical_A/B`, `Rafaga`, `Pendiente_R/L`, `Pomo`, `Lagrimas`, `Peana`. Acaban en `_mag` o `_sj`. `R` y `L` son la derecha y la izquierda **de la imagen**.

Debajo de la ropa no hay talla: al quitar la túnica quedan huecos. Las telas y bordados llevan recorte alfa y doble cara; no necesitan orden de transparencia.

## Comprobado

- Validador glTF de Khronos: 0 errores en los 8 GLB (`validacion-gltf.txt`). El único aviso es que las tangentes se calculan al cargar; three.js lo hace solo.
- Reimportación en Blender de los 8 GLB y apertura de los 2 `.blend` (`reimportacion.txt`).
- Carga en three.js 0.188, fuera del juego, de los tres LOD sobre el trono y con la Clemencia, sin mensajes de consola (`prueba-threejs.txt`). Esa prueba usa los anclajes actuales, no la colocación propuesta.
- Cruces entre mallas con la colocación propuesta (`colisiones-conjunto.txt`).

Sin comprobar: aspecto y rendimiento dentro del videojuego.
