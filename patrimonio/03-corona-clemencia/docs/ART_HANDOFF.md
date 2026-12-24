# Entrega a Astra: corona de la Clemencia

1. Usar los GLB LOD0–LOD2. Los tres comparten origen, escala y orientación. El maestro no es para ejecución (usa Draco).
2. Colgar la corona de un nodo `ANCLA_CORONA` en la Clemencia: posición glTF `(-0.01, 1.56, 0.05)` m y giro de +3° sobre Z (la cabeza está ladeada). Datos en `docs/colocacion-clemencia.json`.
3. Al ponerla hay que **ocultar los nodos `Corona` y `Aro_de_Estrellas`** del modelo de la Clemencia. Ese modelo no se ha modificado.
4. Materiales `CC_*`: metálico-rugosidad estándar. Es metal pulido: sin mapa de entorno se verá negro.
5. No hay malla de colisión: es una pieza de inventario/vestuario; basta la caja de los límites del modelo.
6. El GLB no lleva tangentes: el motor debe generarlas (aviso del validador, no error).

Comprobado: gltf-validator 0 errores en los cuatro GLB; reimportación en Blender 5.3 de los tres LOD; colocación sobre `clemencia-LOD0-geometria.glb` (rama `claude/clemencia-reconstruccion-facial`, 1cfcbb0): el aro oprime la toca 3,8 mm como máximo y el manto cruza el aro por detrás hasta 30 mm.
**No comprobado:** funcionamiento, rendimiento y aspecto dentro del juego.
