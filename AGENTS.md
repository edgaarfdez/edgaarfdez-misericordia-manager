# Misericordia Manager — instrucciones de desarrollo

## Skills del repositorio

Las 18 guías propias se encuentran en `.agents/skills/mm-*/SKILL.md`. Lee las pertinentes antes de intervenir en su ámbito, tanto en Codex local como en entornos que tengan acceso al repositorio. No es necesario cargar las 18 para cada tarea.

- Navegación: mm-recast-navigation-js (web), mm-recast-navigation-native (nativo).
- Tráfico: mm-sumo-traffic.
- Física: mm-rapier-physics, mm-jolt-physics-js (web), mm-jolt-physics, mm-godot-rapier-physics (nativo).
- Terreno y cartografía: mm-blendergis-cartography, mm-terrain3d.
- Patrimonio y reconstrucción: mm-blender-mcp, mm-blender-anything, mm-colmap-photogrammetry.
- Personajes: mm-humanoit-characters, mm-mpfb2-characters.
- Optimización: mm-gltf-transform, mm-meshoptimizer-assets.
- Prototipos nativos: mm-godot-engine, mm-godot-mcp.

## Reglas

Estas skills son instrucciones, no instalaciones de software, plugins ni conexiones MCP. Comprueba herramientas, permisos y compatibilidad antes de utilizarlas. No instales dependencias, migres el motor ni actives servicios innecesarios automáticamente. Conserva la versión jugable y el historial de Git; trabaja desde una base comprobada, en una rama recuperable, con pruebas reales. No inventes referencias geográficas o patrimoniales. Informa de los límites del entorno y de las verificaciones pendientes.


## Biblioteca externa: 37 skills adicionales

Las carpetas copiadas conservan su procedencia y sus licencias en UPSTREAM.md y los archivos originales. Leer y revisar las instrucciones y scripts antes de usarlos; no ejecutar instaladores ni instalar dependencias automáticamente. Las reglas anteriores del proyecto tienen prioridad. El reconocimiento por Codex web requiere una prueba en ese entorno.

- `ui-ux-pro-max`: https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/80b938ed4c823726fc5bc43bd69fb4c2e7b5ef14/.claude/skills/ui-ux-pro-max
- `threejs-game-director`: https://github.com/majidmanzarpour/threejs-game-skills/tree/def2d5b2525bde4cfc1a4f4be33049f7a09c60c9/skills/threejs-game-director
- `threejs-gameplay-systems`: https://github.com/majidmanzarpour/threejs-game-skills/tree/def2d5b2525bde4cfc1a4f4be33049f7a09c60c9/skills/threejs-gameplay-systems
- `threejs-aaa-graphics-builder`: https://github.com/majidmanzarpour/threejs-game-skills/tree/def2d5b2525bde4cfc1a4f4be33049f7a09c60c9/skills/threejs-aaa-graphics-builder
- `threejs-aaa-vfx-builder`: https://github.com/majidmanzarpour/threejs-game-skills/tree/def2d5b2525bde4cfc1a4f4be33049f7a09c60c9/skills/threejs-aaa-vfx-builder
- `threejs-game-ui-designer`: https://github.com/majidmanzarpour/threejs-game-skills/tree/def2d5b2525bde4cfc1a4f4be33049f7a09c60c9/skills/threejs-game-ui-designer
- `threejs-debug-profiler`: https://github.com/majidmanzarpour/threejs-game-skills/tree/def2d5b2525bde4cfc1a4f4be33049f7a09c60c9/skills/threejs-debug-profiler
- `threejs-qa-release`: https://github.com/majidmanzarpour/threejs-game-skills/tree/def2d5b2525bde4cfc1a4f4be33049f7a09c60c9/skills/threejs-qa-release
- `threejs-audio-generator`: https://github.com/majidmanzarpour/threejs-game-skills/tree/def2d5b2525bde4cfc1a4f4be33049f7a09c60c9/skills/threejs-audio-generator
- `threejs-3d-generator`: https://github.com/majidmanzarpour/threejs-game-skills/tree/def2d5b2525bde4cfc1a4f4be33049f7a09c60c9/skills/threejs-3d-generator
- `threejs-image-generator`: https://github.com/majidmanzarpour/threejs-game-skills/tree/def2d5b2525bde4cfc1a4f4be33049f7a09c60c9/skills/threejs-image-generator
- `qgis`: https://github.com/TerraLabAI/geoai-skills/tree/fa3d4f7a7dfd02f7b0324ddd6098811ccafff408/skills/qgis
- `pyqgis-qgis4`: https://github.com/TerraLabAI/geoai-skills/tree/fa3d4f7a7dfd02f7b0324ddd6098811ccafff408/skills/pyqgis-qgis4
- `crs-and-measurements`: https://github.com/TerraLabAI/geoai-skills/tree/fa3d4f7a7dfd02f7b0324ddd6098811ccafff408/skills/crs-and-measurements
- `gis-data`: https://github.com/TerraLabAI/geoai-skills/tree/fa3d4f7a7dfd02f7b0324ddd6098811ccafff408/skills/gis-data
- `open-map-data`: https://github.com/TerraLabAI/geoai-skills/tree/fa3d4f7a7dfd02f7b0324ddd6098811ccafff408/skills/open-map-data
- `map-export-qa`: https://github.com/TerraLabAI/geoai-skills/tree/fa3d4f7a7dfd02f7b0324ddd6098811ccafff408/skills/map-export-qa
- `ai-behavior-trees-utility-ai`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/disciplines/ai-behavior-trees-utility-ai
- `game-ai`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/disciplines/game-ai
- `audio-design`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/disciplines/audio-design
- `save-systems`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/disciplines/save-systems
- `performance-optimization`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/disciplines/performance-optimization
- `game-ui-ux`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/disciplines/game-ui-ux
- `camera-systems`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/disciplines/camera-systems
- `create-game-assets`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/disciplines/create-game-assets
- `web-game-playtest`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/web-engines/web-game-playtest
- `threejs-gltf-loading`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/web-engines/threejs-gltf-loading
- `threejs-materials-lighting`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/web-engines/threejs-materials-lighting
- `threejs-scene-setup`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/web-engines/threejs-scene-setup
- `game-loop`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/workflows/game-loop
- `game-docs`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/workflows/game-docs
- `playwright`: https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/playwright
- `playwright-interactive`: https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/playwright-interactive
- `screenshot`: https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/screenshot
- `speech`: https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/speech
- `transcribe`: https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/transcribe
- `gh-fix-ci`: https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/gh-fix-ci


## Ampliación: 28 skills externas y 10 del proyecto

Las carpetas copiadas conservan su procedencia y sus licencias en UPSTREAM.md y los archivos originales. Leer y revisar las instrucciones y scripts antes de usarlos; no ejecutar instaladores ni instalar dependencias automáticamente. Las reglas anteriores del proyecto tienen prioridad. El reconocimiento por Codex web requiere una prueba en ese entorno.

- `dialogue-systems`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/disciplines/dialogue-systems
- `game-feel`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/disciplines/game-feel
- `game-visuals`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/disciplines/game-visuals
- `input-systems`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/disciplines/input-systems
- `level-design`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/disciplines/level-design
- `physics-tuning`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/disciplines/physics-tuning
- `shader-programming`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/disciplines/shader-programming
- `godot-3d-essentials`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/godot/godot-3d-essentials
- `godot-animation`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/godot/godot-animation
- `godot-audio`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/godot/godot-audio
- `godot-export`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/godot/godot-export
- `godot-gdscript-headless-testing`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/godot/godot-gdscript-headless-testing
- `godot-gdscript`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/godot/godot-gdscript
- `godot-nodes-scenes`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/godot/godot-nodes-scenes
- `godot-physics`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/godot/godot-physics
- `godot-resources`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/godot/godot-resources
- `godot-shaders`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/godot/godot-shaders
- `godot-signals-groups`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/godot/godot-signals-groups
- `godot-ui-control`: https://github.com/gamedev-skills/awesome-gamedev-agent-skills/tree/2edd54a2af7234030770e862b155057df79988be/skills/godot/godot-ui-control
- `cartography`: https://github.com/TerraLabAI/geoai-skills/tree/fa3d4f7a7dfd02f7b0324ddd6098811ccafff408/skills/cartography
- `geoprocessing-checklist`: https://github.com/TerraLabAI/geoai-skills/tree/fa3d4f7a7dfd02f7b0324ddd6098811ccafff408/skills/geoprocessing-checklist
- `open-imagery-finder`: https://github.com/TerraLabAI/geoai-skills/tree/fa3d4f7a7dfd02f7b0324ddd6098811ccafff408/skills/open-imagery-finder
- `spatial-analysis`: https://github.com/TerraLabAI/geoai-skills/tree/fa3d4f7a7dfd02f7b0324ddd6098811ccafff408/skills/spatial-analysis
- `spatial-sql`: https://github.com/TerraLabAI/geoai-skills/tree/fa3d4f7a7dfd02f7b0324ddd6098811ccafff408/skills/spatial-sql
- `define-goal`: https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/define-goal
- `jupyter-notebook`: https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/jupyter-notebook
- `security-best-practices`: https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/security-best-practices
- `gh-address-comments`: https://github.com/openai/skills/tree/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/gh-address-comments

Guías propias de la ampliación (prioritarias cuando corresponda):
- `mm-simulation-regression`
- `mm-npc-routines`
- `mm-traffic-integration`
- `mm-terrain-building-qa`
- `mm-procession-simulation`
- `mm-cofradia-economy`
- `mm-web-save-migrations`
- `mm-worker-ecs-simulation`
- `mm-asset-streaming`
- `mm-heritage-provenance`

Seleccionar solamente las skills relevantes. Para una versión jugable priorizar pruebas reproducibles, NPC, tráfico y altimetría. No asumir migración a Godot ni instalar bibliotecas, servidores o conectores por defecto. Los recursos de terceros deben revisarse antes de ejecutarlos.
