# Compatibilidad Claude / Astra

| Entorno | Dónde lee skills | Estado comprobado |
|---|---|---|
| Este entorno (Claude en la nube) | skills de la cuenta, no `.agents/` | Las `mm-` **no** están instaladas en la cuenta. Formato validado y scripts ejecutados. |
| Claude Code | `.claude/skills/` | No probado en un Claude Code real; `tools/install.mjs` copia allí. |
| Claude Web / Desktop | skills subidas por el usuario | No instalado. |
| Astra (GPT / Codex) | `.agents/skills/` (documentación de Codex) | **No verificado**: no hay acceso a Astra. |

Documentación: https://code.claude.com/docs/en/skills · https://developers.openai.com/codex/skills

## Matriz (formato SKILL.md válido en las 120; la columna indica responsable, no una prueba de activación)

| Skill | Claude | Astra | Licencia | Scripts |
|---|---|---|---|---|
| `ai-behavior-trees-utility-ai` | consulta | principal | Apache-2.0 | 0 |
| `audio-design` | compartida | compartida | Apache-2.0 | 0 |
| `camera-systems` | consulta | principal | Apache-2.0 | 0 |
| `cartography` | principal | consulta | MIT | 1 |
| `create-game-assets` | principal | consulta | Apache-2.0 | 2 |
| `crs-and-measurements` | principal | consulta | MIT | 2 |
| `define-goal` | compartida | compartida | Apache-2.0 | 0 |
| `dialogue-systems` | consulta | principal | Apache-2.0 | 0 |
| `game-ai` | consulta | principal | Apache-2.0 | 0 |
| `game-docs` | compartida | compartida | Apache-2.0 | 1 |
| `game-feel` | consulta | principal | Apache-2.0 | 0 |
| `game-loop` | consulta | principal | Apache-2.0 | 1 |
| `game-ui-ux` | consulta | principal | Apache-2.0 | 0 |
| `game-visuals` | principal | consulta | Apache-2.0 | 0 |
| `geoprocessing-checklist` | principal | consulta | MIT | 1 |
| `gh-address-comments` | compartida | compartida | Apache-2.0 | 1 |
| `gh-fix-ci` | compartida | compartida | Apache-2.0 | 1 |
| `gis-data` | principal | consulta | MIT | 3 |
| `godot-3d-essentials` | principal | consulta | Apache-2.0 | 0 |
| `godot-animation` | principal | consulta | Apache-2.0 | 0 |
| `godot-audio` | compartida | compartida | Apache-2.0 | 0 |
| `godot-export` | consulta | principal | Apache-2.0 | 0 |
| `godot-gdscript` | consulta | principal | Apache-2.0 | 0 |
| `godot-gdscript-headless-testing` | compartida | compartida | Apache-2.0 | 0 |
| `godot-nodes-scenes` | consulta | principal | Apache-2.0 | 1 |
| `godot-physics` | consulta | principal | Apache-2.0 | 0 |
| `godot-resources` | consulta | principal | Apache-2.0 | 0 |
| `godot-shaders` | principal | consulta | Apache-2.0 | 0 |
| `godot-signals-groups` | consulta | principal | Apache-2.0 | 0 |
| `godot-ui-control` | consulta | principal | Apache-2.0 | 0 |
| `input-systems` | consulta | principal | Apache-2.0 | 0 |
| `jupyter-notebook` | consulta | principal | Apache-2.0 | 1 |
| `level-design` | compartida | compartida | Apache-2.0 | 0 |
| `map-export-qa` | principal | consulta | MIT | 0 |
| `mm-adaptive-quality` | consulta | principal | privada (proyecto) | 1 |
| `mm-animation-retargeting` | principal | consulta | privada (proyecto) | 1 |
| `mm-architectural-reconstruction` | principal | consulta | privada (proyecto) | 1 |
| `mm-asset-streaming` | compartida | compartida | privada (proyecto) | 0 |
| `mm-blender-anything` | principal | consulta | privada (proyecto) | 0 |
| `mm-blender-mcp` | principal | consulta | privada (proyecto) | 0 |
| `mm-blendergis-cartography` | principal | consulta | privada (proyecto) | 0 |
| `mm-character-ik` | compartida | compartida | privada (proyecto) | 1 |
| `mm-character-rigging` | principal | consulta | privada (proyecto) | 1 |
| `mm-cofradia-economy` | consulta | principal | privada (proyecto) | 0 |
| `mm-colmap-photogrammetry` | principal | consulta | privada (proyecto) | 0 |
| `mm-cross-agent-integration` | compartida | compartida | privada (proyecto) | 1 |
| `mm-crowd-rendering` | compartida | compartida | privada (proyecto) | 1 |
| `mm-gltf-transform` | compartida | compartida | privada (proyecto) | 0 |
| `mm-godot-engine` | consulta | principal | privada (proyecto) | 0 |
| `mm-godot-mcp` | consulta | principal | privada (proyecto) | 0 |
| `mm-godot-rapier-physics` | consulta | principal | privada (proyecto) | 0 |
| `mm-gpu-optimization` | consulta | principal | privada (proyecto) | 1 |
| `mm-heritage-provenance` | compartida | compartida | privada (proyecto) | 0 |
| `mm-hlod-occlusion` | compartida | compartida | privada (proyecto) | 1 |
| `mm-humanoit-characters` | principal | consulta | privada (proyecto) | 0 |
| `mm-interior-streaming` | consulta | principal | privada (proyecto) | 1 |
| `mm-jolt-physics` | consulta | principal | privada (proyecto) | 0 |
| `mm-jolt-physics-js` | consulta | principal | privada (proyecto) | 0 |
| `mm-life-simulation` | consulta | principal | privada (proyecto) | 1 |
| `mm-lighting-baking` | principal | consulta | privada (proyecto) | 1 |
| `mm-memory-management` | consulta | principal | privada (proyecto) | 1 |
| `mm-meshoptimizer-assets` | compartida | compartida | privada (proyecto) | 0 |
| `mm-motion-library` | compartida | compartida | privada (proyecto) | 1 |
| `mm-motion-matching` | consulta | principal | privada (proyecto) | 1 |
| `mm-mpfb2-characters` | principal | consulta | privada (proyecto) | 0 |
| `mm-npc-routines` | consulta | principal | privada (proyecto) | 0 |
| `mm-pbr-materials` | principal | consulta | privada (proyecto) | 1 |
| `mm-performance-profiling` | consulta | principal | privada (proyecto) | 2 |
| `mm-photorealistic-interiors` | principal | consulta | privada (proyecto) | 1 |
| `mm-procession-simulation` | compartida | compartida | privada (proyecto) | 0 |
| `mm-ragdoll-physics` | consulta | principal | privada (proyecto) | 1 |
| `mm-rapier-physics` | consulta | principal | privada (proyecto) | 0 |
| `mm-recast-navigation-js` | consulta | principal | privada (proyecto) | 0 |
| `mm-recast-navigation-native` | consulta | principal | privada (proyecto) | 0 |
| `mm-religious-sculpture` | principal | consulta | privada (proyecto) | 1 |
| `mm-simulation-regression` | compartida | compartida | privada (proyecto) | 0 |
| `mm-social-interactions` | compartida | compartida | privada (proyecto) | 1 |
| `mm-sumo-traffic` | consulta | principal | privada (proyecto) | 0 |
| `mm-terrain-building-qa` | compartida | compartida | privada (proyecto) | 0 |
| `mm-terrain3d` | compartida | compartida | privada (proyecto) | 0 |
| `mm-textile-embroidery` | principal | consulta | privada (proyecto) | 1 |
| `mm-third-person-camera` | consulta | principal | privada (proyecto) | 1 |
| `mm-third-person-controller` | compartida | compartida | privada (proyecto) | 1 |
| `mm-traffic-integration` | consulta | principal | privada (proyecto) | 0 |
| `mm-visual-regression` | compartida | compartida | privada (proyecto) | 1 |
| `mm-weather-daynight` | compartida | compartida | privada (proyecto) | 1 |
| `mm-web-save-migrations` | consulta | principal | privada (proyecto) | 0 |
| `mm-web-workers` | consulta | principal | privada (proyecto) | 1 |
| `mm-worker-ecs-simulation` | consulta | principal | privada (proyecto) | 0 |
| `open-imagery-finder` | principal | consulta | MIT | 0 |
| `open-map-data` | principal | consulta | MIT | 1 |
| `performance-optimization` | consulta | principal | Apache-2.0 | 0 |
| `physics-tuning` | consulta | principal | Apache-2.0 | 0 |
| `playwright` | compartida | compartida | Apache-2.0 | 0 |
| `playwright-interactive` | compartida | compartida | Apache-2.0 | 0 |
| `pyqgis-qgis4` | principal | consulta | MIT | 0 |
| `qgis` | principal | consulta | MIT | 1 |
| `save-systems` | consulta | principal | Apache-2.0 | 0 |
| `screenshot` | compartida | compartida | Apache-2.0 | 1 |
| `security-best-practices` | compartida | compartida | Apache-2.0 | 0 |
| `shader-programming` | principal | consulta | Apache-2.0 | 0 |
| `spatial-analysis` | principal | consulta | MIT | 3 |
| `spatial-sql` | principal | consulta | MIT | 0 |
| `speech` | compartida | compartida | Apache-2.0 | 1 |
| `threejs-3d-generator` | principal | consulta | MIT | 1 |
| `threejs-aaa-graphics-builder` | principal | consulta | MIT | 0 |
| `threejs-aaa-vfx-builder` | principal | consulta | MIT | 0 |
| `threejs-audio-generator` | compartida | compartida | MIT | 1 |
| `threejs-debug-profiler` | consulta | principal | MIT | 0 |
| `threejs-game-director` | consulta | principal | MIT | 1 |
| `threejs-game-ui-designer` | consulta | principal | MIT | 0 |
| `threejs-gameplay-systems` | consulta | principal | MIT | 2 |
| `threejs-gltf-loading` | compartida | compartida | Apache-2.0 | 0 |
| `threejs-image-generator` | principal | consulta | MIT | 1 |
| `threejs-materials-lighting` | principal | consulta | Apache-2.0 | 0 |
| `threejs-qa-release` | compartida | compartida | MIT | 1 |
| `threejs-scene-setup` | consulta | principal | Apache-2.0 | 0 |
| `transcribe` | compartida | compartida | Apache-2.0 | 1 |
| `ui-ux-pro-max` | consulta | principal | MIT | 36 |
| `web-game-playtest` | compartida | compartida | Apache-2.0 | 1 |
