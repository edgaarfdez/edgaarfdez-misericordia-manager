---
name: mm-heritage-provenance
description: 'Control de referencias, licencias, escala y fidelidad del patrimonio, imágenes religiosas, tronos, vestimentas e interiores de Misericordia Manager. Usar cuando: Antes de modelar, texturizar, publicar o integrar cualquier elemento patrimonial.'
metadata:
  category: patrimonio
  agents: claude,astra
  version: 2.0.0
  status: actualizada
---


# mm-heritage-provenance — Misericordia Manager

Guía propia del proyecto. Aplicar las reglas de AGENTS.md y las decisiones aprobadas. No instalar paquetes, publicar ni modificar el motor sin comprobar necesidad y compatibilidad.

## Procedimiento

1. Localizar fuentes autorizadas, fotos y vídeos originales, medidas y referencias históricas; registrar autor, procedencia, licencia, fecha y cobertura. No modificar caras, escudos, bordados ni imágenes religiosas originales mediante IA.
2. Usar fotogrametría o modelado manual según cobertura; conservar originales, separar geometría observada de estimada y documentar partes no verificables. Mantener escala, materiales y elementos distintivos; no generar detalles supuestamente reales sin referencia.
3. Comparar desde varios ángulos y distancias, verificar colisiones y exportación GLB, validar LOD y materiales. Registrar incertidumbres y obtener validación del responsable antes de marcar como definitivo.

## Evidencia y aceptación

Ficha de procedencia, versiones recuperables, capturas de comparación, medidas contrastadas, licencias y zonas pendientes.

## Objetivo y alcance
Control de referencias, licencias, escala y fidelidad del patrimonio, imágenes religiosas, tronos, vestimentas e interiores de Misericordia Manager.

## Cuándo activar
Antes de modelar, texturizar, publicar o integrar cualquier elemento patrimonial.
## Ampliación técnica
1. Ficha por fuente: autor, fecha, licencia, permiso de publicación.
2. Certeza A/B/C por elemento (validador en mm-architectural-reconstruction).
3. Repositorio público: nada de fotos privadas, texturas derivadas sin permiso ni maestros.
## Ejemplo en Misericordia Manager
La v1 de San Juan y Magdalena fue rechazada: no usarla aunque siga en una rama.
## Errores habituales
- Tratar "está en GitHub" como aprobado.

## Dependencias
- Ninguna externa.

## Fuentes oficiales
- Código y decisiones del propio repositorio.

## Licencias
- Texto y scripts de esta skill: propios del proyecto Misericordia Manager (privado, sin licencia de redistribución).

## Compatibilidad por agente
- Responsable: Claude y Astra.
- Claude Code: instalar en `.claude/skills/` (`node .agents/tools/install.mjs`).
- Astra/Codex: lee `.agents/skills/` del repositorio; no probado en Astra desde este entorno.
- Claude Web: subir la carpeta como skill; los scripts necesitan ejecución de código.
