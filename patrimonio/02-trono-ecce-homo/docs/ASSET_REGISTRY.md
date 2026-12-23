# Registro del recurso

| Campo | Valor |
|---|---|
| Identificador | `patrimonio-02-trono-ecce-homo` |
| Versión | 1.1 (23-12-2026) |
| Configuración | Procesión 2026 |
| Estado | Modelado, optimizado, exportado, validado y entregado. **No integrado** |
| Caja, en reposo y con varales | 2.60 × 6.62 × 3.42 m (ancho × largo × alto) |
| Dependencias | Ninguna. Maestros con Draco |

## Archivos

| Archivo | Caras | MB |
|---|---|---|
| `trono-LOD0.glb` | 398.352 | 15.6 |
| `trono-LOD1.glb` | 128.549 | 7.1 |
| `trono-LOD2.glb` | 40.130 | 4.2 |
| `maestro/trono-maestro-canasto.glb` | 2.964.184 | 19.1 |
| `maestro/trono-maestro-molduron.glb` | 298.268 | 4.2 |
| `maestro/trono-maestro-cartelas.glb` | 307.336 | 1.1 |
| `maestro/trono-maestro-angeles.glb` | 2.069.136 | 11.4 |
| `maestro/trono-maestro-incensarios.glb` | 93.120 | 0.5 |
| `maestro/trono-maestro-tablero_y_cajas.glb` | 1.698 | 0.4 |
| `maestro/trono-maestro-columnas.glb` | 23.624 | 1.2 |
| `maestro/trono-maestro-iluminacion.glb` | 1.621.140 | 8.2 |
| `maestro/trono-maestro-flores.glb` | 1.017.600 | 5.3 |
| `maestro/trono-maestro-andas.glb` | 5.984 | 0.0 |
| `maestro/trono-maestro-accesorios.glb` | 12.976 | 0.1 |
| Total de los maestros | 8.415.066 | 52 |
| `maestro/trono-maestro-completo.glb` (entregado a Edgar, no en la rama) | 8.415.066 | 48 |
| `trono-edicion.blend` | 587.890 | 13 |
| `trono-maestro.blend` (solo en el ZIP de Edgar) | 3.524.124 | 85 |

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
