---
name: mm-blendergis-cartography
description: 'Importar MDT y cartografía real de Viveiro en Blender con BlenderGIS; preservar sistema de referencia y altimetría. Usar cuando: Importar MDT u ortofoto en Blender.'
metadata:
  category: cartografia
  agents: claude
  version: 2.0.0
  status: actualizada
---


# BlenderGIS — Misericordia Manager

Fuente de referencia: https://github.com/domlysz/BlenderGIS (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Identifica fuente, licencia, CRS horizontal y datum vertical de cada dataset; no mezclar alturas sin transformación documentada.
2. Importa una zona acotada con origen local y unidades métricas; compara puntos de control, umbrales, aceras y muros.
3. Exporta malla de prueba y registra offsets, resolución y errores; no reemplazar datos existentes que estén comprobados.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Escena georreferenciada y tabla de discrepancias con fuente de cada cota.

## Objetivo y alcance
Importar MDT y cartografía real de Viveiro en Blender con BlenderGIS; preservar sistema de referencia y altimetría.

## Cuándo activar
Importar MDT u ortofoto en Blender.
## Ampliación técnica
Trabajar en ETRS89 / UTM 29N (EPSG:25829) con origen local y registrar el desplazamiento; comprobar compatibilidad del addon con Blender 5.x antes de instalar.
## Errores habituales
- Mezclar alturas elipsoidales y ortométricas.

## Dependencias
- BlenderGIS — repositorio accesible y licencia leída el 24-12-2026; no instalado.

## Fuentes oficiales
- https://github.com/domlysz/BlenderGIS

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- BlenderGIS: GPL-3.0.

## Compatibilidad por agente
- Responsable: Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
