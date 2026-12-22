# Entrega a Astra · Clemencia con rostro nuevo
**No integrar hasta la aprobación visual de Edgar.** No se ha tocado código, motor, Ecce-Homo ni ninguna rama existente.

- `clemencia-LOD0/1/2.glb` sustituyen uno a uno a los de `patrimonio/01-altar-mayor/modelos/`: mismos nodos y sufijos, origen, escala 1 y colocación (2,25 · 0,965 · 1,95; −20°).
- Límites: caja idéntica a la anterior. LOD0 136.168 triángulos (máximo del proyecto 140.000; antes 109.986), LOD1 49.797 (41.990), LOD2 16.709 (12.938). Primitivas: 21 (antes 19).
- La cabeza, ojos, pestañas, lágrimas y dientes van dentro del nodo `Talla`. Manos, saya, manto, corona y demás piezas no cambian. `Toca_y_Pechera` lleva la toca ajustada al nuevo contorno: hasta 22 mm en el borde de la frente.
- **Textura nueva** en el rostro: color, rugosidad y normales a 2048, 1024 y 512 px. Mantener también `vertexColors`: guarda la oclusión.
- `MM_Lagrima_Juego` usa mezcla alfa, sin transmisión. Dibujar después de `Talla`.
- Las normales del rostro en los LOD proceden del máster: no recalcularlas.
- Distancias propuestas: LOD0 hasta 7 m, LOD1 hasta 16 m, LOD2 después.
- `clemencia-exposicion`, `clemencia-primer-plano` y `cabeza-maestra` usan Draco y transmisión: visor patrimonial, no escena de juego.

Huellas en `SHA256SUMS`. Si `audit/retablo35.test.mjs` compara huellas, habrá que actualizarlas al integrar.
