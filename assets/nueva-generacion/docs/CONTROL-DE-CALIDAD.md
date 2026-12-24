# Paquetes y controles · NG-1.0

| Paquete | Contenido | Objetivo | Hecho | Control siguiente |
|---|---|---|---|---|
| E0 | Recuperación y registro único | — | 174 recursos; 315 archivos 3D únicos en 15 ramas `claude/*` | Localizar los maestros que faltan |
| A1 | Microdetalle urbano, lote 1 | ~150 | 98: 30 existentes + 68 nuevos | Aprobación de Edgar; prueba con instancias |
| A2 | Colocación por zonas | 8 zonas | 0 | Necesita A1 aprobado |
| B1 | Rostros | 40 | 40 candidatos | Selección de Edgar |
| B2 | Peinados | 30 | 16 (incluye rapado y calvo) | Con B1 |
| B3 | Conjuntos | 60 | 12, con 8 tipos de prenda | Aprobar calidad antes de ampliar |
| B4 | Complementos | 25 | 0 | Tras B3 |
| B5 | Protagonista | 1 | Primera propuesta | Aprobación de Edgar |
| C1 | Un vehículo por categoría | 4 | 4 | Respuestas de Astra y aprobación |
| C2 | Flota | 40 | 4 | No empieza sin C1 |
| D1 | Cierre patrimonial | — | Resuelta el ancla del Ecce-Homo | Ver `PATRIMONIO.md` |

## Comprobado

- 326 GLB pasados por gltf-validator: 0 errores. 134 avisos, todos de tangentes calculadas en carga.
- 9 maestros `.blend` creados reimportando los GLB en Blender 5.3.1.
- Revisión visual por láminas de todas las piezas en LOD0; LOD1–3 del coche y muestras de LOD1 de personas.
- Puertas, capós y portones abiertos; animaciones existentes sobre personajes nuevos y dentro de vehículos.

## Sin comprobar

- Juego, móvil, FPS y memoria. No hay tarjeta gráfica aquí.
- LOD1–3 de furgón, autobús, moto y piezas urbanas: validados, no mirados uno a uno.
- Los 12 conjuntos solo se han visto en reposo; el 1, además, en movimiento.

## Defectos conocidos

- **Coche**: LOD0 de 103.000 triángulos, alto. Ligera ondulación del reflejo en la base del montante delantero.
- **Personas**: la melena se mueve con la cabeza y un poco con el pecho, sin física. Mechones demasiado gruesos en media melena, bob y pelo corto con flequillo. Zapatos genéricos. Bajo de las prendas algo rígido. Sin expresión facial.
- **Camisa**: cuello sin puntas; parece un cuello alto.
- **Vestuario**: faltan verano, deporte, trabajo, falda y vestido.
- **Peinados**: el rapado deja calvas visibles en la línea frontal (rostros 03 y 12).
- Los `.blend` contienen malla editable. El diseño paramétrico está en `fuente/`.
