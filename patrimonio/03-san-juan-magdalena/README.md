# San Juan Evangelista y Santa María Magdalena

Reconstrucción de las dos imágenes que acompañan a Nuestra Señora de la Clemencia en su trono, en su configuración procesional de 2026. Obra de Andrés López Rivera y Sebastián Montes Carpio (2024). Versión 1.0 · 23-12-2026.

Estado: **modeladas, optimizadas, exportadas y validadas. Pendientes de la aprobación de Edgar. No integradas ni probadas dentro del videojuego.**

| Carpeta | Contenido |
|---|---|
| `modelos/` | Maestro editable (`.blend`), maestro GLB y LOD0, LOD1 y LOD2 de cada imagen |
| `texturas/` | Texturas PBR de rostros, cabellos, terciopelos, brocado, raso bordado, bordados de oro, lienzo y peanas |
| `renders/` | Vistas de cada imagen y del conjunto sobre el trono (Blender 5.3.1, Cycles) |
| `fuente/` | Generadores en Python y C, exportación y comprobaciones |
| `docs/` | `ART_HANDOFF.md` para integrar, `ASSET_REGISTRY.md`, `ART_SOURCES.md`, `ART_KNOWN_ISSUES.md`, `ART_CHANGELOG.md` y resultados de las pruebas |

La Clemencia y el trono salen en los renders de conjunto solo para comprobar el encaje. Son los de las ramas `claude/clemencia-reconstruccion-facial` y `claude/assets/trono-clemencia`, sin modificar.

Este repositorio es público: aquí no hay fotografías ni comparativas con fotografías. Se entregan aparte a Edgar.

## Regenerar

Python 3.13 con `bpy` 5.3.1, NumPy, SciPy, OpenCV y scikit-image, un compilador de C, `@gltf-transform/cli` 4.5.1 y la base CC0 de MakeHuman/MPFB2. Los guiones llevan rutas del entorno de trabajo (`/home/claude/sjm`, `/home/claude/ref`) que hay que adaptar, y las etapas de medida necesitan las fotografías, que no se publican.

Orden: `fit.py` → `cabeza.py` → `pelo.py` → `cuerpo.py` → `tex.py` → `ropa.py` → `monta.py` → `exporta.py` → `opt.sh` → `choque.py` y `conjunto.py`. Para retocar a mano basta con abrir los `.blend`.
