# Registro del recurso

| Campo | Valor |
|---|---|
| Identificador | `patrimonio-02-trono-ecce-homo` |
| Versión | 1.0 (22-12-2026) |
| Configuración | Procesión 2026 |
| Estado | Modelado, optimizado, exportado, validado y entregado. **No integrado** |
| Caja, en reposo y con varales | 2.60 × 6.65 × 3.82 m (ancho × largo × alto) |
| Dependencias | Ninguna. Maestros con Draco |

## Archivos

| Archivo | Caras | MB |
|---|---|---|
| `trono-LOD0.glb` | 398.288 | 15.9 |
| `trono-LOD1.glb` | 128.485 | 7.4 |
| `trono-LOD2.glb` | 40.450 | 4.4 |
| `maestro/trono-maestro-canasto.glb` | 2.964.184 | 19.1 |
| `maestro/trono-maestro-molduron.glb` | 298.268 | 4.2 |
| `maestro/trono-maestro-cartelas.glb` | 307.336 | 1.9 |
| `maestro/trono-maestro-angeles.glb` | 2.069.136 | 11.4 |
| `maestro/trono-maestro-incensarios.glb` | 93.120 | 0.5 |
| `maestro/trono-maestro-tablero_y_cajas.glb` | 1.698 | 0.4 |
| `maestro/trono-maestro-columnas.glb` | 23.624 | 1.2 |
| `maestro/trono-maestro-iluminacion.glb` | 1.621.140 | 8.2 |
| `maestro/trono-maestro-flores.glb` | 1.017.600 | 5.3 |
| `maestro/trono-maestro-andas.glb` | 5.088 | 0.0 |
| `maestro/trono-maestro-accesorios.glb` | 12.976 | 0.1 |
| Total de los maestros | 8.414.170 | 52 |
| `trono-edicion.blend` | 588.274 | 13 |
| `trono-maestro.blend` (solo en el ZIP de Edgar) | 3.523.820 | 85 |

## Texturas

Oro de talla y oro liso, talla horneada y marmolizados a 2.048 px; cartelas entre 384 y 1.300 px, según la foto de origen. No se han generado mapas de 8.192 px: ninguna fuente aporta esa resolución. LOD0 y LOD1 llevan 1.024 px; LOD2, 512 px, salvo la talla horneada, a 1.024 px.

## Pruebas

| Prueba | Resultado |
|---|---|
| glTF Validator, 15 archivos | 0 errores. Avisos: tangentes no incluidas (las calcula el motor) y tamaños que no son potencia de dos |
| Carga en three.js 0.180 de los tres LOD | Correcta, sin errores de WebGL |
| Reimportación en Blender | Correcta: escala, orientación y origen |
| Orientación de caras | Revisada con un material de diagnóstico y corregida |
| Encuadres de foto | Cinco rondas de corrección |
| Dentro del juego y rendimiento | **Sin hacer** |
