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
