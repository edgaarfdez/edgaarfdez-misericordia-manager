---
name: mm-jolt-physics
description: 'Física 3D nativa con Jolt: cuerpos rígidos, colisiones y personaje; no usar para navegación ni introducirlo junto a otra física sin comparar. Usar cuando: Prototipo nativo.'
metadata:
  category: fisicas
  agents: astra
  version: 2.0.0
  status: actualizada
---


# Jolt Physics — Misericordia Manager

Fuente de referencia: https://github.com/jrouwe/JoltPhysics (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Identifica el motor, versión y sistema de coordenadas; si Godot ya incluye Jolt, evalúa primero su integración disponible.
2. Crea una escena aislada con cápsula de personaje, escaleras, aceras, pendientes y vehículos; define capas y máscaras de colisión, unidades y paso fijo.
3. Comprueba contacto, penetración, estabilidad y coste CPU con cargas reproducibles; compara con el sistema anterior.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Escena reproducible con pruebas de colisión y métricas; no sustituir el motor principal sin aprobación.

## Objetivo y alcance
Física 3D nativa con Jolt: cuerpos rígidos, colisiones y personaje; no usar para navegación ni introducirlo junto a otra física sin comparar.

## Cuándo activar
Prototipo nativo.
## Ampliación técnica
Capas estáticos/dinámicos, paso fijo, `CharacterVirtual` para el personaje.
## Errores habituales
- Unidades no métricas.

## Dependencias
- Jolt Physics — repositorio accesible y licencia leída el 24-12-2026; no instalado.

## Fuentes oficiales
- https://github.com/jrouwe/JoltPhysics

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- Jolt Physics: MIT.

## Compatibilidad por agente
- Responsable: Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
