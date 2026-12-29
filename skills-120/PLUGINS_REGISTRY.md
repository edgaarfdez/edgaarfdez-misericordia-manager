# Plugins y conectores

**No se ha instalado ningún plugin en esta operación.**

## Ya activos en la cuenta de Claude
Superpowers, Codex review, code-simplifier, frontend-design, Playwright (MCP), Context7 y un servidor de lenguaje TypeScript.

## Candidatos (requieren que Edgar los instale o autorice)
| Candidato | Para qué | Cómo |
|---|---|---|
| mcp-for-blender (GPL-3.0) | manejar Blender de escritorio | seguir https://github.com/ahujasid/mcp-for-blender tras revisar el código |
| chrome-devtools-mcp (BSD-3) | trazas y memoria | `claude mcp add chrome-devtools -- npx chrome-devtools-mcp@1.17.0` |
| BlenderGIS (GPL-3.0) | cartografía en Blender | complemento desde https://github.com/domlysz/BlenderGIS |
| MPFB2 | personajes base | extensión de Blender |
| Rokoko para Blender | retargeting | https://github.com/Rokoko/rokoko-studio-live-blender |
| QGIS, COLMAP, SUMO | mapas, fotogrametría, tráfico | instaladores oficiales |

No hay Blender de escritorio en este entorno: los scripts de Blender se ejecutaron con `bpy`.
