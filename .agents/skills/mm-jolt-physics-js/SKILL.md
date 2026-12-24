---
name: mm-jolt-physics-js
description: 'Evaluar Jolt Physics JS/WebAssembly en el juego web; alternativa a Rapier, no instalar ambos como requisito. Usar cuando: Comparar con Rapier en web.'
metadata:
  category: fisicas
  agents: astra
  version: 2.0.0
  status: actualizada
---


# Jolt Physics JS — Misericordia Manager

Fuente de referencia: https://github.com/jrouwe/JoltPhysics.js (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Revisa versión, soporte WASM, carga de módulos y compatibilidad del navegador objetivo.
2. Prueba una escena acotada con cápsula, suelo, escaleras y coches; documenta sincronización entre física y escena.
3. Mide CPU, memoria, peso y estabilidad comparando con Rapier o sistema actual; comprueba carga offline si aplica.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Informe comparativo y prototipo reproducible; preservar mecanismo de física anterior.

## Objetivo y alcance
Evaluar Jolt Physics JS/WebAssembly en el juego web; alternativa a Rapier, no instalar ambos como requisito.

## Cuándo activar
Comparar con Rapier en web.
## Ampliación técnica
WASM: destruir objetos creados con `Jolt.destroy` para no fugar memoria; medir peso añadido al HTML.
## Errores habituales
- Mantener Rapier y Jolt en producción.

## Dependencias
- `jolt-physics` 1.1.2 — npm; versión y licencia leídas del registro el 24-12-2026.

## Fuentes oficiales
- https://github.com/jrouwe/JoltPhysics.js

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- `jolt-physics` 1.1.2: MIT.

## Compatibilidad por agente
- Responsable: Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
