---
name: mm-colmap-photogrammetry
description: "Fotogrametría multivista COLMAP para patrimonio, capilla y tronos a partir de imágenes autorizadas."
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
