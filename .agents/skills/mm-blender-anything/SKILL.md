---
name: mm-blender-anything
description: 'Evaluar Blender Anything para reconstruir espacios mediante vídeo propio autorizado; no inventar geometría oculta ni escala. Usar cuando: Evaluación desde vídeo propio; nunca como fuente de medidas.'
metadata:
  category: patrimonio
  agents: claude
  version: 2.0.0
  status: actualizada
---


# Blender Anything — Misericordia Manager

Fuente de referencia: https://github.com/TiElixir/blender-anything (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Verifica requisitos y el flujo real del repositorio; comprueba licencias y permisos sobre los vídeos.
2. Usa vídeo de prueba con cobertura, referencias métricas y solape; conserva datos originales y registra parámetros.
3. Inspecciona resultados, separa geometría medida de estimada, corrige artefactos manualmente y exporta una copia al motor.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Reconstrucción de prueba con escala y zonas inciertas documentadas; no afirmar fidelidad sin contraste.

## Objetivo y alcance
Evaluar Blender Anything para reconstruir espacios mediante vídeo propio autorizado; no inventar geometría oculta ni escala.

## Cuándo activar
Evaluación desde vídeo propio; nunca como fuente de medidas.
## Ampliación técnica
Contrastar con COLMAP y declarar geometría estimada.
## Errores habituales
- Tratar superficies inventadas como reales.

## Dependencias
- blender-anything — repositorio accesible y licencia leída el 24-12-2026; no instalado.

## Fuentes oficiales
- https://github.com/TiElixir/blender-anything

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- blender-anything: MIT.

## Compatibilidad por agente
- Responsable: Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
