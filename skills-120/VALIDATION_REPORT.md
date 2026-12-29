# Informe de pruebas (24-12-2026)

## Comprobaciones de las 120 (`python3 tools/registry.py`)
Existencia, nombre = carpeta, frontmatter YAML, sintaxis de scripts y JSON, cuerpos duplicados, enlaces relativos, licencia y procedencia. Secciones obligatorias solo en las 55 propias.

**Fallos: 0. Avisos: 8.**
- cartography: descripción de 759 caracteres (Codex puede recortarla)
- gis-data: descripción de 993 caracteres (Codex puede recortarla)
- open-imagery-finder: enlace roto ../remote-sensing/SKILL.md
- qgis: descripción de 847 caracteres (Codex puede recortarla)
- spatial-analysis: descripción de 917 caracteres (Codex puede recortarla)
- spatial-sql: descripción de 892 caracteres (Codex puede recortarla)
- threejs-aaa-graphics-builder: descripción de 510 caracteres (Codex puede recortarla)
- threejs-aaa-vfx-builder: descripción de 651 caracteres (Codex puede recortarla)

Las 65 de terceros conservan su formato original: **no todas tienen las secciones que pide la FASE 8**.

## Scripts (28 superadas, 0 fallidas, 0 no ejecutadas)
| Script | Estado | Salida |
|---|---|---|
| mm-adaptive-quality/scripts/governor.mjs | SUPERADA | OK baja en 3 ventanas y recupera con espera |
| mm-animation-retargeting/scripts/retarget.py | SUPERADA | OK conserva la diferencia de reposo, error 2e-07 |
| mm-architectural-reconstruction/scripts/check-evidence.mjs | SUPERADA | OK detecta: b: certeza B sin fuente |
| mm-character-ik/scripts/two-bone.mjs | SUPERADA | OK error 5.6e-17 rodilla adelante, sin estirar |
| mm-character-rigging/scripts/check-skin.mjs | SUPERADA | {"archivo":"body-hombre-LOD0.glb","verticesConPiel":11602,"incorrectos":0} / {"archivo":"body-hombre-LOD1.glb" |
| mm-cross-agent-integration/scripts/manifest.mjs | SUPERADA | OK detecta archivo alterado |
| mm-crowd-rendering/scripts/tiers.mjs | SUPERADA | OK actualizaciones 33550 de 360000 ( 9.3 % ) sin perder tiempo |
| mm-gpu-optimization/scripts/instancing-bench.mjs | SUPERADA | OK {"sueltas":{"calls":500,"triangulos":6000},"instanciadas":{"calls":1,"triangulos":6000}} |
| mm-hlod-occlusion/scripts/cell-cull.mjs | SUPERADA | OK 10,11,12,01 |
| mm-interior-streaming/scripts/gate.mjs | SUPERADA | OK cancela, libera y no parpadea |
| mm-life-simulation/scripts/needs.mjs | SUPERADA | OK mismo resultado en 1 o 240 pasos; urgente: saciedad |
| mm-lighting-baking/scripts/bake-ao.py | SUPERADA | Info: Baking map saved to internal image, save it externally or pack it / OK AO min 0.00 max 1.00 |
| mm-memory-management/scripts/dispose-tree.mjs | SUPERADA | OK liberados 2 conservada la geometría compartida |
| mm-motion-library/scripts/check-clips.mjs | SUPERADA | raGrados":0.9,"tiemposMal":0},{"clip":"clarinete_parado","s":3.2,"canales":41,"costuraGrados":0.9,"tiemposMal" |
| mm-motion-matching/scripts/match.mjs | SUPERADA | OK idle,andar,correr |
| mm-pbr-materials/scripts/lint-materials.mjs | SUPERADA | {"archivo":"mat-BALDOSA_TACTIL.glb","materiales":1,"texturas":0,"avisos":0,"ejemplos":[]} / {"archivo":"mat-tu |
| mm-performance-profiling/scripts/frame-stats.mjs | SUPERADA | OK {"n":100,"media":16.84,"p50":16,"p95":16,"p99":16,"max":100,"fps":59.38242280285036,"tirones":1} |
| mm-performance-profiling/scripts/medir-juego.mjs | SUPERADA | {"archivo":"Misericordia.html","primerFotogramaMs":18371,"frame":24,"calls":19,"triangles":149351,"points":0," |
| mm-photorealistic-interiors/scripts/check-scale.py | SUPERADA | OK 512 px/m |
| mm-ragdoll-physics/scripts/chain-test.mjs | SUPERADA | OK velmax 0.000 ymin 0.070 ymax 0.070 |
| mm-religious-sculpture/scripts/ratios.mjs | SUPERADA | OK peor par nariz-menton 16.7% |
| mm-social-interactions/scripts/slots.mjs | SUPERADA | OK sin reservas dobles; caducan |
| mm-textile-embroidery/scripts/mask-to-normal.py | SUPERADA | OK normales orientadas hacia fuera (convención glTF) |
| mm-third-person-camera/scripts/spring-arm.mjs | SUPERADA | OK choque 1.20 recuperación 1.39 |
| mm-third-person-controller/scripts/kcc-test.mjs | SUPERADA | OK x= 5.48 ymax= 1.10 |
| mm-visual-regression/scripts/diff.mjs | SUPERADA | OK 0 y 10 píxeles distintos |
| mm-weather-daynight/scripts/sol.mjs | SUPERADA | OK mediodía solsticio {"elevacion":69.77685132400629,"azimut":179.85999497293653} |
| mm-web-workers/scripts/transfer-check.mjs | SUPERADA | OK ida y vuelta 4.1 ms; origen desligado: true |

## Selector
17 pruebas superadas (15 tareas representativas, 1 tarea ajena, 1 de integridad). Comprueban las reglas, no el comportamiento de un agente.

## Qué demuestran y qué no
- Son pruebas pequeñas de la técnica de cada skill (casos sintéticos y algunos GLB reales del proyecto). No prueban la integración en el juego.
- Juego 0.38.0 en Chromium sin GPU (menú): 19 draw calls, ~149.000–166.000 triángulos, **~1,6 GB de memoria JS**, sin errores de página. FPS y tiempos no representativos.
- No probado: activación real en Claude Code y Codex, FPS en PC y móvil, Jolt, Recast, SUMO, Godot, COLMAP, addons de Blender.
- Las 55 skills propias no se han evaluado con un agente usándolas en tareas reales.

## Resultado skill por skill
| Skill | Estructura | Avisos | Pruebas de scripts | Activación en agente |
|---|---|---|---|---|
| `ai-behavior-trees-utility-ai` | correcta | — | sin script propio probado | no probada |
| `audio-design` | correcta | — | sin script propio probado | no probada |
| `camera-systems` | correcta | — | sin script propio probado | no probada |
| `cartography` | correcta | descripción de 759 caracteres (Codex puede recortarla) | sin script propio probado | no probada |
| `create-game-assets` | correcta | — | sin script propio probado | no probada |
| `crs-and-measurements` | redirección | — | sin script propio probado | no probada |
| `define-goal` | correcta | — | sin script propio probado | no probada |
| `dialogue-systems` | correcta | — | sin script propio probado | no probada |
| `game-ai` | correcta | — | sin script propio probado | no probada |
| `game-docs` | correcta | — | sin script propio probado | no probada |
| `game-feel` | correcta | — | sin script propio probado | no probada |
| `game-loop` | correcta | — | sin script propio probado | no probada |
| `game-ui-ux` | correcta | — | sin script propio probado | no probada |
| `game-visuals` | correcta | — | sin script propio probado | no probada |
| `geoprocessing-checklist` | redirección | — | sin script propio probado | no probada |
| `gh-address-comments` | correcta | — | sin script propio probado | no probada |
| `gh-fix-ci` | correcta | — | sin script propio probado | no probada |
| `gis-data` | correcta | descripción de 993 caracteres (Codex puede recortarla) | sin script propio probado | no probada |
| `godot-3d-essentials` | correcta | — | sin script propio probado | no probada |
| `godot-animation` | correcta | — | sin script propio probado | no probada |
| `godot-audio` | correcta | — | sin script propio probado | no probada |
| `godot-export` | correcta | — | sin script propio probado | no probada |
| `godot-gdscript` | correcta | — | sin script propio probado | no probada |
| `godot-gdscript-headless-testing` | correcta | — | sin script propio probado | no probada |
| `godot-nodes-scenes` | correcta | — | sin script propio probado | no probada |
| `godot-physics` | correcta | — | sin script propio probado | no probada |
| `godot-resources` | correcta | — | sin script propio probado | no probada |
| `godot-shaders` | correcta | — | sin script propio probado | no probada |
| `godot-signals-groups` | correcta | — | sin script propio probado | no probada |
| `godot-ui-control` | correcta | — | sin script propio probado | no probada |
| `input-systems` | correcta | — | sin script propio probado | no probada |
| `jupyter-notebook` | correcta | — | sin script propio probado | no probada |
| `level-design` | correcta | — | sin script propio probado | no probada |
| `map-export-qa` | redirección | — | sin script propio probado | no probada |
| `mm-adaptive-quality` | correcta | — | 1/1 superadas | no probada |
| `mm-animation-retargeting` | correcta | — | 1/1 superadas | no probada |
| `mm-architectural-reconstruction` | correcta | — | 1/1 superadas | no probada |
| `mm-asset-streaming` | correcta | — | sin script propio probado | no probada |
| `mm-blender-anything` | correcta | — | sin script propio probado | no probada |
| `mm-blender-mcp` | correcta | — | sin script propio probado | no probada |
| `mm-blendergis-cartography` | correcta | — | sin script propio probado | no probada |
| `mm-character-ik` | correcta | — | 1/1 superadas | no probada |
| `mm-character-rigging` | correcta | — | 1/1 superadas | no probada |
| `mm-cofradia-economy` | correcta | — | sin script propio probado | no probada |
| `mm-colmap-photogrammetry` | correcta | — | sin script propio probado | no probada |
| `mm-cross-agent-integration` | correcta | — | 1/1 superadas | no probada |
| `mm-crowd-rendering` | correcta | — | 1/1 superadas | no probada |
| `mm-gltf-transform` | correcta | — | sin script propio probado | no probada |
| `mm-godot-engine` | correcta | — | sin script propio probado | no probada |
| `mm-godot-mcp` | correcta | — | sin script propio probado | no probada |
| `mm-godot-rapier-physics` | correcta | — | sin script propio probado | no probada |
| `mm-gpu-optimization` | correcta | — | 1/1 superadas | no probada |
| `mm-heritage-provenance` | correcta | — | sin script propio probado | no probada |
| `mm-hlod-occlusion` | correcta | — | 1/1 superadas | no probada |
| `mm-humanoit-characters` | correcta | — | sin script propio probado | no probada |
| `mm-interior-streaming` | correcta | — | 1/1 superadas | no probada |
| `mm-jolt-physics` | correcta | — | sin script propio probado | no probada |
| `mm-jolt-physics-js` | correcta | — | sin script propio probado | no probada |
| `mm-life-simulation` | correcta | — | 1/1 superadas | no probada |
| `mm-lighting-baking` | correcta | — | 1/1 superadas | no probada |
| `mm-memory-management` | correcta | — | 1/1 superadas | no probada |
| `mm-meshoptimizer-assets` | correcta | — | sin script propio probado | no probada |
| `mm-motion-library` | correcta | — | 1/1 superadas | no probada |
| `mm-motion-matching` | correcta | — | 1/1 superadas | no probada |
| `mm-mpfb2-characters` | correcta | — | sin script propio probado | no probada |
| `mm-npc-routines` | correcta | — | sin script propio probado | no probada |
| `mm-pbr-materials` | correcta | — | 1/1 superadas | no probada |
| `mm-performance-profiling` | correcta | — | 2/2 superadas | no probada |
| `mm-photorealistic-interiors` | correcta | — | 1/1 superadas | no probada |
| `mm-procession-simulation` | correcta | — | sin script propio probado | no probada |
| `mm-ragdoll-physics` | correcta | — | 1/1 superadas | no probada |
| `mm-rapier-physics` | correcta | — | sin script propio probado | no probada |
| `mm-recast-navigation-js` | correcta | — | sin script propio probado | no probada |
| `mm-recast-navigation-native` | correcta | — | sin script propio probado | no probada |
| `mm-religious-sculpture` | correcta | — | 1/1 superadas | no probada |
| `mm-simulation-regression` | correcta | — | sin script propio probado | no probada |
| `mm-social-interactions` | correcta | — | 1/1 superadas | no probada |
| `mm-sumo-traffic` | correcta | — | sin script propio probado | no probada |
| `mm-terrain-building-qa` | correcta | — | sin script propio probado | no probada |
| `mm-terrain3d` | correcta | — | sin script propio probado | no probada |
| `mm-textile-embroidery` | correcta | — | 1/1 superadas | no probada |
| `mm-third-person-camera` | correcta | — | 1/1 superadas | no probada |
| `mm-third-person-controller` | correcta | — | 1/1 superadas | no probada |
| `mm-traffic-integration` | correcta | — | sin script propio probado | no probada |
| `mm-visual-regression` | correcta | — | 1/1 superadas | no probada |
| `mm-weather-daynight` | correcta | — | 1/1 superadas | no probada |
| `mm-web-save-migrations` | correcta | — | sin script propio probado | no probada |
| `mm-web-workers` | correcta | — | 1/1 superadas | no probada |
| `mm-worker-ecs-simulation` | correcta | — | sin script propio probado | no probada |
| `open-imagery-finder` | redirección | enlace roto ../remote-sensing/SKILL.md | sin script propio probado | no probada |
| `open-map-data` | redirección | — | sin script propio probado | no probada |
| `performance-optimization` | correcta | — | sin script propio probado | no probada |
| `physics-tuning` | correcta | — | sin script propio probado | no probada |
| `playwright` | correcta | — | sin script propio probado | no probada |
| `playwright-interactive` | correcta | — | sin script propio probado | no probada |
| `pyqgis-qgis4` | redirección | — | sin script propio probado | no probada |
| `qgis` | correcta | descripción de 847 caracteres (Codex puede recortarla) | sin script propio probado | no probada |
| `save-systems` | correcta | — | sin script propio probado | no probada |
| `screenshot` | correcta | — | sin script propio probado | no probada |
| `security-best-practices` | correcta | — | sin script propio probado | no probada |
| `shader-programming` | correcta | — | sin script propio probado | no probada |
| `spatial-analysis` | correcta | descripción de 917 caracteres (Codex puede recortarla) | sin script propio probado | no probada |
| `spatial-sql` | correcta | descripción de 892 caracteres (Codex puede recortarla) | sin script propio probado | no probada |
| `speech` | correcta | — | sin script propio probado | no probada |
| `threejs-3d-generator` | correcta | — | sin script propio probado | no probada |
| `threejs-aaa-graphics-builder` | correcta | descripción de 510 caracteres (Codex puede recortarla) | sin script propio probado | no probada |
| `threejs-aaa-vfx-builder` | correcta | descripción de 651 caracteres (Codex puede recortarla) | sin script propio probado | no probada |
| `threejs-audio-generator` | correcta | — | sin script propio probado | no probada |
| `threejs-debug-profiler` | correcta | — | sin script propio probado | no probada |
| `threejs-game-director` | correcta | — | sin script propio probado | no probada |
| `threejs-game-ui-designer` | correcta | — | sin script propio probado | no probada |
| `threejs-gameplay-systems` | correcta | — | sin script propio probado | no probada |
| `threejs-gltf-loading` | correcta | — | sin script propio probado | no probada |
| `threejs-image-generator` | correcta | — | sin script propio probado | no probada |
| `threejs-materials-lighting` | correcta | — | sin script propio probado | no probada |
| `threejs-qa-release` | correcta | — | sin script propio probado | no probada |
| `threejs-scene-setup` | correcta | — | sin script propio probado | no probada |
| `transcribe` | correcta | — | sin script propio probado | no probada |
| `ui-ux-pro-max` | correcta | — | sin script propio probado | no probada |
| `web-game-playtest` | correcta | — | sin script propio probado | no probada |
