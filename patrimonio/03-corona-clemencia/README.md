# Corona procesional de Nuestra Señora de la Clemencia

**Estado: modelado, optimizado, exportado y validado. PENDIENTE DE APROBACIÓN de Edgar. No integrado ni probado en el juego.**

| Archivo | Triángulos | Uso |
|---|---|---|
| `modelos/corona-clemencia-maestro.blend` | 1.572.234 únicos (6,3 M con instancias) | Fuente editable, piezas separadas, texturas empaquetadas |
| `modelos/corona-clemencia-maestro.glb` | igual | Archivo / render (compresión Draco) |
| `modelos/corona-clemencia-LOD0.glb` (+ `.blend`) | 222.091 · 21 primitivas · atlas 4096 | Primer plano |
| `modelos/corona-clemencia-LOD1.glb` | 67.110 · 21 primitivas · atlas 2048 | Distancia media |
| `modelos/corona-clemencia-LOD2.glb` | 17.816 · 11 primitivas · atlas 1024 | Lejos / móvil |

Medidas LOD0: 0,701 × 0,620 × 0,272 m (ancho × alto × fondo). 1 unidad = 1 m.
Origen: centro de la base del aro. glTF: +Y arriba, frente +Z.

Grupos desmontables del maestro: `RAFAGA`, `REMATE`, `CANASTO`, `IMPERIALES`, `GARGANTILLA_FILIGRANA` (la gargantilla de filigrana aparece sobrepuesta en las fotos y se puede ocultar).

Ver `docs/ART_HANDOFF.md`, `docs/ART_SOURCES.md` y `docs/ART_KNOWN_ISSUES.md`.
