---
name: mm-godot-mcp
description: 'Automatización del editor Godot mediante MCP para escenas, ejecución y depuración; no añadir el servidor al ejecutable final. Usar cuando: Solo con editor Godot y servidor conectados.'
metadata:
  category: integracion
  agents: astra
  version: 2.0.0
  status: actualizada
---


# Godot MCP — Misericordia Manager

Fuente de referencia: https://github.com/Coding-Solo/godot-mcp (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Comprueba README y compatibilidad del servidor, editor y cliente; registra configuración local sin secretos.
2. Confirma conexión y herramientas realmente disponibles; trabaja en prototipo o rama recuperable.
3. Ejecuta acciones acotadas, inspecciona errores de importación y ejecución, y verifica escenas por medios independientes cuando sea posible.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Registro de operaciones y escena que abre; declarar bloqueo si MCP no está conectado.

## Objetivo y alcance
Automatización del editor Godot mediante MCP para escenas, ejecución y depuración; no añadir el servidor al ejecutable final.

## Cuándo activar
Solo con editor Godot y servidor conectados.
## Ampliación técnica
Revisar el código del servidor antes de ejecutar; alcance limitado a la carpeta del prototipo.
## Errores habituales
- Asumir conexión.

## Dependencias
- godot-mcp — repositorio accesible y licencia leída el 24-12-2026; no instalado.

## Fuentes oficiales
- https://github.com/Coding-Solo/godot-mcp

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- godot-mcp: MIT.

## Compatibilidad por agente
- Responsable: Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
