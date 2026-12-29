---
name: mm-colmap-photogrammetry
description: 'Fotogrametría multivista COLMAP para patrimonio, capilla y tronos a partir de imágenes autorizadas. Usar cuando: Cobertura multivista suficiente.'
metadata:
  category: patrimonio
  agents: claude
  version: 2.0.0
  status: actualizada
---


# COLMAP — Misericordia Manager

Fuente de referencia: https://github.com/colmap/colmap (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Verifica cobertura, solape, enfoque, permisos de fotos y referencias de escala; conserva originales.
2. Ejecuta reconstrucción de prueba según versión y documentación, registra parámetros y evalúa poses, nube de puntos y zonas sin datos.
3. Aplica escala con medidas contrastadas, limpia copia, documenta huecos y prepara malla/texturas con el flujo de exportación apropiado.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

Datos de reconstrucción, informe de escala e incertidumbre; no inventar caras, ornamentos ni partes ocultas.

## Objetivo y alcance
Fotogrametría multivista COLMAP para patrimonio, capilla y tronos a partir de imágenes autorizadas.

## Cuándo activar
Cobertura multivista suficiente.
## Ampliación técnica
Solape ≥60 %, luz constante; reflejos de dorados y vidrio fallan: completar a mano. Sin CUDA la reconstrucción densa no está disponible en la vía estándar; probar `pycolmap` para poses.
## Errores habituales
- Escalar sin medida conocida.

## Dependencias
- COLMAP — repositorio accesible y licencia leída el 24-12-2026.

## Fuentes oficiales
- https://github.com/colmap/colmap

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).
- COLMAP: BSD.

## Compatibilidad por agente
- Responsable: Claude.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
