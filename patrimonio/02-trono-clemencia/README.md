# Trono de Nuestra Señora de la Clemencia

Reconstrucción del trono procesional en su configuración de 2026. Versión 1.0 · 22-12-2026.

Estado: **modelado, optimizado, exportado y validado. No integrado ni probado dentro del videojuego.**

| Carpeta | Contenido |
|---|---|
| `modelos/` | `trono-clemencia-maestro.blend` (editable), maestro GLB y LOD0, LOD1 y LOD2 del trono y del exorno floral |
| `texturas/` | Atlas PBR de la orfebrería a 8192 px (color, normal, oclusión/rugosidad/metal, altura), plata lisa y madera |
| `renders/` | Vistas de comprobación hechas con Blender 5.3.1 (Cycles) |
| `fuente/` | Generadores en Python, control geométrico y validador |
| `docs/` | `ART_HANDOFF.md` para integrar, `INVENTARIO.md` para piezas y medidas, `ART_SOURCES.md` para fuentes y `PENDIENTES.md` para lo no verificado |

La Clemencia no está incluida: aparece en las vistas 08 y 09 solo para comprobar el encaje, cargada desde la rama `claude/patrimonio-01-altar-mayor`.

## Regenerar

Desde `fuente/`, en este orden: `python texturas_base.py`, `python atlas.py`, `python exportar.py maestro lod0 lod1 lod2`, `python comprobar.py`, `python renders.py`.

Requiere Python 3.13 con `bpy` 5.3.1, NumPy, SciPy y OpenCV, un compilador de C y `@gltf-transform/cli` (ruta en la variable `GLTF_TRANSFORM`). Para las vistas 08 y 09, `CLEMENCIA` debe apuntar al GLB de la imagen.
