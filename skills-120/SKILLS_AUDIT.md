# Auditoría (24-12-2026)

- Cifra inicial de **93 confirmada** en `.agents/skills/` de `astra/0380-viveiro-autonomo` (9675472).
- El mismo conjunto, sin diferencias, en `chore/portable-mm-skills`, `claude/assets/viveiro-arquitectura` y `claude/graficos-integrado`. `main`/develop (4bd31ec) no tiene skills.
- Composición: 28 propias `mm-*` (fichas de 18–25 líneas, sin scripts) y 65 de terceros con `UPSTREAM.md` fijado a un commit.
- **6 de las 93 son solo redirecciones** a otra skill, sin contenido propio: `crs-and-measurements`, `geoprocessing-checklist`, `map-export-qa`, `open-imagery-finder`, `open-map-data`, `pyqgis-qgis4`. Se conservan, pero la capacidad efectiva es de 114 skills.
- Referencia rota: `open-imagery-finder` apunta a `remote-sensing`, que no está en la biblioteca.
- 7 skills de terceros tienen descripciones de más de 500 caracteres (Codex puede recortarlas). No se ha editado su texto.
- Solapes conocidos entre terceros (no se borran): `playwright`/`playwright-interactive`, `audio-design`/`godot-audio`, `spatial-analysis`/`gis-data`.
- Unas 20 son de Godot y el juego usa three.js 0.180: **no activarlas** salvo que se autorice cambiar de motor (lo mismo para `mm-godot-*` y `mm-terrain3d`).
- Varias skills de generación (`threejs-3d/image/audio-generator` y relacionadas) requieren claves de API de servicios externos (OpenAI, Gemini, ElevenLabs, Tripo), que pueden tener coste. No usarlas sin autorización.
- Seguridad: búsqueda por patrones de claves reales y de `curl | sh`/`eval` en scripts de terceros, sin hallazgos. No es una revisión línea a línea de sus 70 scripts.

## Disponibilidad real
- Cuenta de Claude: ninguna skill `mm-` instalada (comprobado con la lista de la cuenta).
- Astra: sin acceso; no verificada.
