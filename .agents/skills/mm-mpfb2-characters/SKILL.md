---
name: mm-mpfb2-characters
description: 'Creación de humanos y rigs en Blender con MPFB2 como alternativa a Humanoit; evaluar recursos y licencias. Usar cuando: Cuerpos nuevos o variedad facial.'
metadata:
  category: animaciones
  agents: claude
  version: 2.0.0
  status: actualizada
---


# MPFB2 — Misericordia Manager

Fuente de referencia: https://github.com/makehumancommunity/mpfb2 (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Verifica versión de Blender, instalación y licencias de addon, assets, ropa y texturas.
2. Crea muestras de edades y morfologías, con vestimenta y rigs compatibles; configura exportación con unidades coherentes.
3. Prueba animación, deformación, retargeting y LOD en el motor; mide coste de multitudes.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Biblioteca de prueba con licencias y resultados de animación; no asumir uso libre de todos los assets.

## Objetivo y alcance
Creación de humanos y rigs en Blender con MPFB2 como alternativa a Humanoit; evaluar recursos y licencias.

## Cuándo activar
Cuerpos nuevos o variedad facial.
## Ampliación técnica
El código del addon es GPL y los assets base CC0; revisar cada paquete adicional. Exportar al esqueleto MM de 40 huesos; sin identidades reales.
## Errores habituales
- Cambiar la topología y romper LOD y pesos.

## Dependencias
- MPFB2 — repositorio accesible y licencia leída el 24-12-2026; no instalado aquí.

## Fuentes oficiales
- https://github.com/makehumancommunity/mpfb2

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- MPFB2: código y recursos con licencias distintas (ver LICENSE.md).

## Compatibilidad por agente
- Responsable: Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
