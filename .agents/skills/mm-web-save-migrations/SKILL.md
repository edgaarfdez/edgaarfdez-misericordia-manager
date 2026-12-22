---
name: mm-web-save-migrations
description: "Guardado de partidas web, IndexedDB, migraciones de esquema, exportación e importación local y recuperación de datos."
---

# mm-web-save-migrations — Misericordia Manager

Guía propia del proyecto. Aplicar las reglas de AGENTS.md y las decisiones aprobadas. No instalar paquetes, publicar ni modificar el motor sin comprobar necesidad y compatibilidad.

## Procedimiento

1. Identificar almacenamiento, tamaño y versión de esquema actuales; conservar compatibilidad con partidas existentes. Usar IndexedDB si aporta persistencia adecuada, no añadir bibliotecas innecesarias ni guardar datos personales sin motivo.
2. Definir formato versionado, transacciones atómicas, validación de importaciones y estrategia de copia recuperable. Persistir reloj, NPC, inventario, economía, actividades y estado del mundo con IDs estables; evitar duplicar mallas y texturas en partidas.
3. Probar creación, guardado, recarga, corrupción parcial, cuotas, restauración y migración de versiones antiguas; no borrar datos existentes silenciosamente. Mantener fallback y mensajes comprensibles.

## Evidencia y aceptación

Pruebas de ida y vuelta, migraciones reproducibles y compatibilidad documentada; exportación recuperable y limitaciones offline explícitas.
