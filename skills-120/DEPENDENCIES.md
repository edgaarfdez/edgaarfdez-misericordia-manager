# Dependencias

## Instaladas y usadas (solo herramientas de `.agents/`, no del juego)
`cd .agents && npm ci` · `npm audit` del 24-12-2026: 0 vulnerabilidades conocidas.

| Paquete | Versión fijada |
|---|---|
| @dimforge/rapier3d-compat | 0.21.0 |
| @gltf-transform/core | 4.5.1 |
| @gltf-transform/extensions | 4.5.1 |
| @gltf-transform/functions | 4.5.1 |
| dexie | 4.4.7 |
| fake-indexeddb | 6.2.9 |
| gltf-validator | 2.0.0-dev.3.10 |
| meshoptimizer | 1.3.0 |
| miniplex | 2.0.0 |
| pixelmatch | 8.0.0 |
| playwright | 1.66.1 |
| pngjs | 7.0.0 |
| recast-navigation | 0.44.0 |
| three | 0.180.0 |

Python: `bpy==5.3.1` (GPL-3.0; `pip install bpy==5.3.1`, probado con Python 3.13), `numpy`, `pyyaml` (validador).

## Verificadas pero no instaladas
| Nombre | Versión | Licencia | Cuándo |
|---|---|---|---|
| jolt-physics | 1.1.2 | MIT | solo si Rapier no basta |
| @gltf-transform/cli | 4.5.1 | MIT | optimizar GLB |
| draco3dgltf | 1.5.9 | Apache-2.0 | compresión alternativa |
| ktx-parse / KTX-Software | 2.0.0 / — | MIT / ver repo | texturas KTX2 |
| spectorjs, stats-gl | 0.9.33, 4.2.3 | MIT | depurar GPU |
| three-mesh-bvh | 0.10.1 | MIT | raycast de cámara |
| chrome-devtools-mcp | 1.17.0 | BSD-3-Clause | perfilado |
| open3d, pymeshlab | 0.20.0, 2025.7.post1 | MIT, GPL-3 | fotogrametría |
| MaterialX, opencolorio, usd-core | 1.39.6, 2.6.0, 26.11 | Apache-2.0, BSD-3, TOST-1.0 | opcionales |
| yuka, three-pathfinding, ecsy | 0.7.8, 1.3.0, 0.4.3 | MIT | descartadas: poco mantenidas o redundantes |

Ninguna se ha añadido al juego.
