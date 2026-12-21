---
name: mm-gltf-transform
description: "Optimización y validación de GLB/glTF con glTF Transform; no modificar originales de patrimonio."
---

# glTF Transform — Misericordia Manager

Fuente de referencia: https://github.com/donmccurdy/glTF-Transform (consultar README, documentación, releases y licencias de la versión elegida). Esta skill es una guía propia, no un paquete oficial del repositorio.

## Procedimiento

1. Inspecciona assets y tamaño de geometría, imágenes y animaciones; confirma extensiones soportadas por el cargador.
2. Crea copia, aplica transformaciones individualmente y registra comandos; evalúa deduplicación, cuantización, compresión y texturas según compatibilidad.
3. Compara antes y después en el motor: siluetas, bordados, materiales, animación, carga y memoria; valida el archivo.

## Reglas del proyecto

- Identificar versión, rama y archivos afectados; preservar copia recuperable. No modificar producción ni migrar sin autorización.
- Comprobar si la herramienta está instalada y si la versión es compatible antes de usarla. No ejecutar instaladores de terceros sin revisar su procedencia y sus instrucciones.
- No inventar datos del mundo real ni alterar fotografías o patrimonio original; documentar referencias, incertidumbres y licencias.
- Ejecutar pruebas relevantes y distinguir resultados verificados de pendientes.

## Criterio de aceptación

GLB optimizado, original intacto, métricas y comparación visual.
