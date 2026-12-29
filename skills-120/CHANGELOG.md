# Cambios de la biblioteca de skills

## 2.0.0 — 24-12-2026
### Nuevas (27)
`mm-adaptive-quality`, `mm-animation-retargeting`, `mm-architectural-reconstruction`, `mm-character-ik`, `mm-character-rigging`, `mm-cross-agent-integration`, `mm-crowd-rendering`, `mm-gpu-optimization`, `mm-hlod-occlusion`, `mm-interior-streaming`, `mm-life-simulation`, `mm-lighting-baking`, `mm-memory-management`, `mm-motion-library`, `mm-motion-matching`, `mm-pbr-materials`, `mm-performance-profiling`, `mm-photorealistic-interiors`, `mm-ragdoll-physics`, `mm-religious-sculpture`, `mm-social-interactions`, `mm-textile-embroidery`, `mm-third-person-camera`, `mm-third-person-controller`, `mm-visual-regression`, `mm-weather-daynight`, `mm-web-workers`

### Ampliadas (28; se conserva el texto original y se añade debajo)
`mm-asset-streaming`, `mm-blender-anything`, `mm-blender-mcp`, `mm-blendergis-cartography`, `mm-cofradia-economy`, `mm-colmap-photogrammetry`, `mm-gltf-transform`, `mm-godot-engine`, `mm-godot-mcp`, `mm-godot-rapier-physics`, `mm-heritage-provenance`, `mm-humanoit-characters`, `mm-jolt-physics`, `mm-jolt-physics-js`, `mm-meshoptimizer-assets`, `mm-mpfb2-characters`, `mm-npc-routines`, `mm-procession-simulation`, `mm-rapier-physics`, `mm-recast-navigation-js`, `mm-recast-navigation-native`, `mm-simulation-regression`, `mm-sumo-traffic`, `mm-terrain-building-qa`, `mm-terrain3d`, `mm-traffic-integration`, `mm-web-save-migrations`, `mm-worker-ecs-simulation`

### Sustituciones respecto a la lista pedida
| Pedida | Ya cubierta por | Sustituta nueva |
|---|---|---|
| mm-world-streaming | mm-asset-streaming (ampliada) | mm-weather-daynight |
| mm-utility-ai-goap | ai-behavior-trees-utility-ai, game-ai (+ referencia del proyecto) | mm-crowd-rendering |
| mm-ecs-architecture | mm-worker-ecs-simulation (ampliada) | mm-architectural-reconstruction |
| mm-save-persistence | mm-web-save-migrations (ampliada), save-systems | mm-religious-sculpture |
| mm-automated-game-testing | mm-simulation-regression (ampliada), threejs-qa-release, web-game-playtest | mm-textile-embroidery |

### Otros
Selector (`tools/route.mjs`), instalador por perfiles, validador, pruebas y `ai-behavior-trees-utility-ai/references/misericordia.md`.

Recuperación: las versiones anteriores están en el commit 9675472 (`git show 9675472:.agents/skills/<nombre>/SKILL.md`).
