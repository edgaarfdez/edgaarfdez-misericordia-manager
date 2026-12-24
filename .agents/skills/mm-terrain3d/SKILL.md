---
name: mm-terrain3d
description: 'Terrain3D en Godot: terreno georreferenciado, regiones y mapas de altura; no para modificar directamente el juego web. Usar cuando: Prototipo Godot.'
metadata:
  category: cartografia
  agents: astra,claude
  version: 2.0.0
  status: actualizada
---


# Terrain3D — Misericordia Manager

Fuente de referencia: https://github.com/TokisanGames/Terrain3D (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Comprueba compatibilidad entre Godot y la versión de Terrain3D y consulta documentación de importación.
2. Conserva CRS, datum vertical y metros de los MDT originales; registra origen local, tamaño de píxel, regiones y conversión de alturas.
3. Ensaya una zona pequeña y compara cotas de puertas, aceras, muros y escaleras con referencias contrastadas; inspecciona costuras y LOD.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Informe de errores de altura, capturas y exportación reproducible; no alterar cotas verificadas sin evidencia.

## Objetivo y alcance
Terrain3D en Godot: terreno georreferenciado, regiones y mapas de altura; no para modificar directamente el juego web.

## Cuándo activar
Prototipo Godot.
## Ampliación técnica
Importar mapa de alturas en coma flotante con escala vertical 1:1 y origen registrado.
## Errores habituales
- PNG de 8 bits para alturas (escalones).

## Dependencias
- Terrain3D — repositorio accesible y licencia leída el 24-12-2026; no instalado.

## Fuentes oficiales
- https://github.com/TokisanGames/Terrain3D

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- Terrain3D: MIT.

## Compatibilidad por agente
- Responsable: Astra y Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
