---
name: mm-web-save-migrations
description: 'Guardado de partidas web, IndexedDB, migraciones de esquema, exportación e importación local y recuperación de datos. Usar cuando: Cambios de esquema, partidas grandes, persistencia del mundo. Cubre la persistencia: no hay skill duplicada.'
metadata:
  category: integracion
  agents: astra
  version: 2.0.0
  status: actualizada
---


# mm-web-save-migrations — Misericordia Manager

Guía propia del proyecto. Aplicar las reglas de AGENTS.md y las decisiones aprobadas. No instalar paquetes, publicar ni modificar el motor sin comprobar necesidad y compatibilidad.

## Procedimiento

1. Identificar almacenamiento, tamaño y versión de esquema actuales; conservar compatibilidad con partidas existentes. Usar IndexedDB si aporta persistencia adecuada, no añadir bibliotecas innecesarias ni guardar datos personales sin motivo.
2. Definir formato versionado, transacciones atómicas, validación de importaciones y estrategia de copia recuperable. Persistir reloj, NPC, inventario, economía, actividades y estado del mundo con IDs estables; evitar duplicar mallas y texturas en partidas.
3. Probar creación, guardado, recarga, corrupción parcial, cuotas, restauración y migración de versiones antiguas; no borrar datos existentes silenciosamente. Mantener fallback y mensajes comprensibles.

## Evidencia y aceptación

Pruebas de ida y vuelta, migraciones reproducibles y compatibilidad documentada; exportación recuperable y limitaciones offline explícitas.

## Objetivo y alcance
Guardado de partidas web, IndexedDB, migraciones de esquema, exportación e importación local y recuperación de datos.

## Cuándo activar
Cambios de esquema, partidas grandes, persistencia del mundo. Cubre la persistencia: no hay skill duplicada.
## Ampliación técnica
1. `store.js` usa `localStorage` (`mm.v02.career`), copia `.backup`, verificación y detección de conflicto. Conservarlo.
2. Migraciones puras, encadenadas por versión y probadas con partidas reales antiguas; nunca borrar el original.
3. `localStorage` ronda 5 MB: si el mundo persistente crece, IndexedDB (Dexie) con exportación JSON y `navigator.storage.persist()`.
4. En `file://` el almacenamiento puede variar según la ruta: mantener exportar/importar.
## Ejemplo en Misericordia Manager
La extensión `hermandad.v=1` reconstruye el censo al leer partidas previas sin crear cobros retroactivos: ese es el patrón.
## Errores habituales
- Migrar sin copia; asumir que un campo existe; escribir en cada fotograma.

## Dependencias
- `dexie` 4.4.7 — npm; versión y licencia leídas del registro el 24-12-2026.
- `fake-indexeddb` 6.2.9 — npm; versión y licencia leídas del registro el 24-12-2026.

## Fuentes oficiales
- https://dexie.org/docs/
- https://github.com/dumbmatter/fakeIndexedDB

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `dexie` 4.4.7: Apache-2.0.
- `fake-indexeddb` 6.2.9: Apache-2.0.

## Compatibilidad por agente
- Responsable: Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
