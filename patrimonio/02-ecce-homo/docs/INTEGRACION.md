# Entrega para Astra — NO integrar hasta la aprobación visual de Edgar

- Unidades: metros. glTF Y arriba. Origen: eje de la columna, en el suelo. Mira a +Z en glTF (-Y en Blender).
- Nodo raíz `Santisimo_Ecce_Homo` (LOD1/2: sufijo `_LOD1`, `_LOD2`). Hijos: `Cabeza`, `Talla`, `Perizoma`, `Cordones`, `Potencias`, `Columna`.
- Mismo origen y orientación que el modelo anterior: sustitución directa de `ecce-homo-LOD0/1/2.glb`.
- **Atención**: la figura es algo más alta que la anterior; comprobar que cabe en su hornacina (ver `modelos/resumen.json`, `caja_m`).
- `Cabeza` usa material propio `MM_EcceHomo_Cabeza` con color, normales y oclusión/rugosidad (2048, 1024 y 512 px). El cuerpo sigue con color por vértice.
- `ecce-homo-cabeza-primer-plano.glb` sustituye solo al nodo `Cabeza` en escenas de detalle (mapas de 4096 px).
- `ecce-homo-maestro.glb` y `ecce-homo-cabeza-maestra.glb` van con Draco y no son para el juego.
- Los archivos con textura de color no están en GitHub (repositorio público, fotografías de terceros): van en el ZIP.
