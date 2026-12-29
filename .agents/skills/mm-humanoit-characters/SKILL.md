---
name: mm-humanoit-characters
description: 'Generación y evaluación de NPC con Humanoit: edades, ropa, rigs y animaciones; no asumir licencias de recursos externos. Usar cuando: Solo para evaluar; la vía probada del proyecto es MPFB2 + esqueleto MM.'
metadata:
  category: animaciones
  agents: claude
  version: 2.0.0
  status: actualizada
---


# Humanoit — Misericordia Manager

Fuente de referencia: https://github.com/azakhary/humanoit (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Comprueba instalación, requisitos y licencias del programa, modelos y paquetes por separado.
2. Genera muestras variadas con escala coherente, rig compatible, animaciones de caminar, conversar y entrar en edificios; conserva originales.
3. Valida exportación, skinning, materiales, LOD y coste de animar multitudes en el motor actual.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Muestras importables con inventario de licencias, pruebas de animación y coste; sin sustituir NPC existentes indiscriminadamente.

## Objetivo y alcance
Generación y evaluación de NPC con Humanoit: edades, ropa, rigs y animaciones; no asumir licencias de recursos externos.

## Cuándo activar
Solo para evaluar; la vía probada del proyecto es MPFB2 + esqueleto MM.
## Ampliación técnica
Comparar contra la biblioteca de 7 cuerpos existente antes de adoptar.
## Errores habituales
- Asumir licencia de los assets generados.

## Dependencias
- Humanoit — repositorio accesible y licencia leída el 24-12-2026; no instalado.

## Fuentes oficiales
- https://github.com/azakhary/humanoit

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- Humanoit: MIT.

## Compatibilidad por agente
- Responsable: Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
