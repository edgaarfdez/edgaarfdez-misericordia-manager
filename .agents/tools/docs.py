"""Escribe los documentos de entrega a partir del registro y de los resultados de pruebas."""
import json, os, re, sys, collections
A = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O = f'{A}/../skills-120'
reg = json.load(open(f'{O}/SKILLS_REGISTRY.json'))['skills']; res = json.load(open(f'{A}/tools/out/resultados.json'))
val = json.load(open(f'{A}/tools/out/validacion.json'))
def w(f, t): open(f'{O}/{f}', 'w').write(t.strip() + '\n')
def names(p): return ', '.join(f'`{r["name"]}`' for r in reg if p(r))
alias = names(lambda r: r['alias']); nuevas = names(lambda r: r['status'] == 'nueva'); act = names(lambda r: r['status'] == 'actualizada')
w('README.md', '''
# Operación Skills 120 (2.0) — Misericordia Manager

- Empezar por `SKILLS_ROUTER.md` (qué activar) y `SKILLS_INDEX.md` (índice ligero).
- Skills: `.agents/skills/`. Herramientas: `.agents/tools/`. Instalar: `SKILLS_INSTALLATION.md`.
- Guardadas en el repositorio **no** significa instaladas ni activas.
- Ningún archivo del juego se ha modificado.
''')
w('SKILLS_AUDIT.md', f'''
# Auditoría (24-12-2026)

- Cifra inicial de **93 confirmada** en `.agents/skills/` de `astra/0380-viveiro-autonomo` (9675472).
- El mismo conjunto, sin diferencias, en `chore/portable-mm-skills`, `claude/assets/viveiro-arquitectura` y `claude/graficos-integrado`. `main`/develop (4bd31ec) no tiene skills.
- Composición: 28 propias `mm-*` (fichas de 18–25 líneas, sin scripts) y 65 de terceros con `UPSTREAM.md` fijado a un commit.
- **6 de las 93 son solo redirecciones** a otra skill, sin contenido propio: {alias}. Se conservan, pero la capacidad efectiva es de 114 skills.
- Referencia rota: `open-imagery-finder` apunta a `remote-sensing`, que no está en la biblioteca.
- 7 skills de terceros tienen descripciones de más de 500 caracteres (Codex puede recortarlas). No se ha editado su texto.
- Solapes conocidos entre terceros (no se borran): `playwright`/`playwright-interactive`, `audio-design`/`godot-audio`, `spatial-analysis`/`gis-data`.
- Unas 20 son de Godot y el juego usa three.js 0.180: **no activarlas** salvo que se autorice cambiar de motor (lo mismo para `mm-godot-*` y `mm-terrain3d`).
- Varias skills de generación (`threejs-3d/image/audio-generator` y relacionadas) requieren claves de API de servicios externos (OpenAI, Gemini, ElevenLabs, Tripo), que pueden tener coste. No usarlas sin autorización.
- Seguridad: búsqueda por patrones de claves reales y de `curl | sh`/`eval` en scripts de terceros, sin hallazgos. No es una revisión línea a línea de sus 70 scripts.

## Disponibilidad real
- Cuenta de Claude: ninguna skill `mm-` instalada (comprobado con la lista de la cuenta).
- Astra: sin acceso; no verificada.
''')
w('CHANGELOG.md', f'''
# Cambios de la biblioteca de skills

## 2.0.0 — 24-12-2026
### Nuevas (27)
{nuevas}

### Ampliadas (28; se conserva el texto original y se añade debajo)
{act}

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
''')
route = open(f'{A}/tools/route.mjs').read(); rules = re.findall(r'^ \[/(.+)/,\[(.+)\]\],$', route, re.M)
w('SKILLS_ROUTER.md', '''
# Selector de skills por tarea

1. No cargar las 120. Ejecutar `node .agents/tools/route.mjs "descripción de la tarea" claude|astra` (máximo 4).
2. Sin coincidencia: leer solo la sección de la categoría en `SKILLS_INDEX.md`.
3. Leer el `SKILL.md` completo de las elegidas antes de actuar.
4. No activar Godot, Terrain3D ni generadores con API de pago sin autorización.

| Si la tarea trata de… | Skills |
|---|---|
''' + ''.join(f"| {a.replace('|', ' / ').replace(chr(92)+'b', '')} | {b.replace(chr(39), '`').replace(',', ', ')} |\n" for a, b in rules))
D = json.load(open(f'{A}/package.json'))['devDependencies' if 'devDependencies' in open(f'{A}/package.json').read() else 'dependencies']
w('DEPENDENCIES.md', '''
# Dependencias

## Instaladas y usadas (solo herramientas de `.agents/`, no del juego)
`cd .agents && npm ci` · `npm audit` del 24-12-2026: 0 vulnerabilidades conocidas.

| Paquete | Versión fijada |
|---|---|
''' + ''.join(f'| {k} | {v} |\n' for k, v in D.items()) + '''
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
''')
w('PLUGINS_REGISTRY.md', '''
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
''')
w('SKILLS_INSTALLATION.md', '''
# Instalación y actualización

Requisitos: Node 20.11 o superior, Git. Python 3.11+ solo para validar y para los scripts de Blender (`bpy` 5.3.1 exige Python 3.13).

```bash
git fetch origin skills/operation-120-v2 && git switch skills/operation-120-v2
cd .agents && npm ci
```

## Claude Code
Claude Code lee `.claude/skills/`, no `.agents/skills/`. Instalar solo el perfil necesario:
```bash
node tools/install.mjs claude          # perfil Claude
node tools/install.mjs rendimiento     # una categoría
node tools/install.mjs mm-pbr-materials,mm-lighting-baking
```
No sobrescribe carpetas existentes. Omite las 6 redirecciones. Los scripts de una skill copiada necesitan los paquetes de `.agents/`: ejecutarlos desde el repositorio (`node .agents/skills/<nombre>/scripts/...`).

## Astra / Codex
Codex lee `.agents/skills/` del repositorio. Para desactivar lo que no toque:
```bash
node tools/install.mjs astra --codex   # imprime bloques para ~/.codex/config.toml
```
No probado en Astra. Si Astra usa otro entorno, debe leer `SKILLS_ROUTER.md` y los `SKILL.md` como documentos.

## Claude Web / Desktop
Comprimir la carpeta de una skill y subirla desde la configuración de skills. No se ha hecho.

## Actualizar y validar
```bash
python3 tools/registry.py   # valida y regenera índice y registro
npm test                    # pruebas; escribe tools/out/resultados.json
python3 tools/docs.py       # informes (necesita los dos pasos anteriores)
```
Medición del juego: `MM_JUEGO=ruta/Misericordia.html CHROMIUM=ruta/chromium npm test`.
Para terceros, comparar con el commit fijado en su `UPSTREAM.md` antes de actualizar.
''')
c = collections.Counter(r['estado'] for r in res)
def clean(s): return re.sub(r'\s+', ' ', s).replace('|', '/')
w('VALIDATION_REPORT.md', f'''
# Informe de pruebas (24-12-2026)

## Comprobaciones de las 120 (`python3 tools/registry.py`)
Existencia, nombre = carpeta, frontmatter YAML, sintaxis de scripts y JSON, cuerpos duplicados, enlaces relativos, licencia y procedencia. Secciones obligatorias solo en las 55 propias.

**Fallos: {len(val['fallos'])}. Avisos: {len(val['avisos'])}.**
''' + ''.join(f'- {a}\n' for a in val['avisos']) + f'''
Las 65 de terceros conservan su formato original: **no todas tienen las secciones que pide la FASE 8**.

## Scripts ({c['SUPERADA']} superadas, {c['FALLIDA']} fallidas, {c['NO EJECUTADA']} no ejecutadas)
| Script | Estado | Salida |
|---|---|---|
''' + ''.join(f"| {r['id']} | {r['estado']} | {clean(r['salida'])[:110]} |\n" for r in res) + '''
## Selector
17 pruebas superadas (15 tareas representativas, 1 tarea ajena, 1 de integridad). Comprueban las reglas, no el comportamiento de un agente.

## Qué demuestran y qué no
- Son pruebas pequeñas de la técnica de cada skill (casos sintéticos y algunos GLB reales del proyecto). No prueban la integración en el juego.
- Juego 0.38.0 en Chromium sin GPU (menú): 19 draw calls, ~149.000–166.000 triángulos, **~1,6 GB de memoria JS**, sin errores de página. FPS y tiempos no representativos.
- No probado: activación real en Claude Code y Codex, FPS en PC y móvil, Jolt, Recast, SUMO, Godot, COLMAP, addons de Blender.
- Las 55 skills propias no se han evaluado con un agente usándolas en tareas reales.
''')
print('ok')
def av(n): return '; '.join(a.split(': ', 1)[1] for a in val['avisos'] if a.startswith(n + ':')) or '—'
def pr(n):
    e = [r['estado'] for r in res if r['id'].startswith(n + '/')]
    return f"{e.count('SUPERADA')}/{len(e)} superadas" if e else 'sin script propio probado'
with open(f'{O}/VALIDATION_REPORT.md', 'a') as f:
    f.write('\n## Resultado skill por skill\n| Skill | Estructura | Avisos | Pruebas de scripts | Activación en agente |\n|---|---|---|---|---|\n')
    for r in reg: f.write(f"| `{r['name']}` | {'redirección' if r['alias'] else 'correcta'} | {av(r['name'])} | {pr(r['name'])} | no probada |\n")
