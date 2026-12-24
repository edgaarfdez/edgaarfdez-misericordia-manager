---
name: mm-godot-engine
description: 'Prototipo nativo Godot, escenas, rendimiento y evaluación de migración desde el juego web; no migrar producción automáticamente. Usar cuando: Solo prototipos; migrar requiere autorización expresa de Edgar.'
metadata:
  category: integracion
  agents: astra
  version: 2.0.0
  status: actualizada
---


# Godot — Misericordia Manager

Fuente de referencia: https://github.com/godotengine/godot (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Inventaría arquitectura y funcionalidades existentes; fija versión de Godot y objetivos medibles del prototipo.
2. Reproduce en rama separada una zona con personaje, navegación, terreno y reloj; usa capacidades nativas antes de añadir extensiones.
3. Mide rendimiento, memoria, tiempos de carga y fidelidad en dispositivos objetivo; compara con el juego web.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Prototipo ejecutable, matriz de equivalencias y decisión documentada; preservar la versión web.

## Objetivo y alcance
Prototipo nativo Godot, escenas, rendimiento y evaluación de migración desde el juego web; no migrar producción automáticamente.

## Cuándo activar
Solo prototipos; migrar requiere autorización expresa de Edgar.
## Ampliación técnica
Las skills `godot-*` cubren la API; aquí solo la decisión y sus métricas.
## Errores habituales
- Introducir Godot en el juego web.

## Dependencias
- Godot — repositorio accesible y licencia leída el 24-12-2026; no instalado.

## Fuentes oficiales
- https://github.com/godotengine/godot

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- Godot: MIT.

## Compatibilidad por agente
- Responsable: Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
