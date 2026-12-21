---
name: mm-blendergis-cartography
description: "Importar MDT y cartografía real de Viveiro en Blender con BlenderGIS; preservar sistema de referencia y altimetría."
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
