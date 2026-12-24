---
name: mm-blender-mcp
description: 'Automatiza Blender mediante su servidor MCP para modelar, inspeccionar y exportar patrimonio; no confundir con una dependencia del juego. Usar cuando: Solo si hay un Blender abierto con el addon; si no, usar `bpy` en módulo (`pip install bpy==5.3.1`).'
metadata:
  category: integracion
  agents: claude
  version: 2.0.0
  status: actualizada
---


# Blender MCP — Misericordia Manager

Fuente de referencia: https://github.com/ahujasid/mcp-for-blender (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Revisa README del repositorio y verifica Blender, cliente MCP, addon y método de instalación compatibles.
2. Confirma que el servidor está disponible y conectado localmente; si falta, documenta configuración y no simules llamadas.
3. Trabaja sobre copia .blend, usa acciones acotadas y guarda versiones; valida escala, materiales, geometría y exportación GLB. No ejecutar código externo no revisado.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Archivo de trabajo recuperable, exportación e inspección visual real; declarar si MCP no está conectado.

## Objetivo y alcance
Automatiza Blender mediante su servidor MCP para modelar, inspeccionar y exportar patrimonio; no confundir con una dependencia del juego.

## Cuándo activar
Solo si hay un Blender abierto con el addon; si no, usar `bpy` en módulo (`pip install bpy==5.3.1`).
## Ampliación técnica
El MCP ejecuta Python arbitrario dentro de Blender: revisar el código, trabajar sobre copia y no conectar en equipos con datos sensibles.
## Errores habituales
- Simular llamadas cuando el servidor no está conectado.

## Dependencias
- mcp-for-blender — repositorio accesible y licencia leída el 24-12-2026; no instalado.

## Fuentes oficiales
- https://github.com/ahujasid/mcp-for-blender

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- mcp-for-blender: GPL-3.0.

## Compatibilidad por agente
- Responsable: Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
