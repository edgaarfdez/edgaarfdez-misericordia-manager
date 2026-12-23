# Registro del recurso

| Campo | Valor |
|---|---|
| Identificador | `patrimonio-03-tunicas-cofradia` |
| Versión | 1.0 (23-12-2026) |
| Estado | Modelado, optimizado, exportado y validado. **Pendiente de aprobación. No integrado** |
| Unidades y ejes | Metros, escala 1. Origen en el suelo, entre los pies. GLB: Y arriba, frente hacia +Z |
| Esqueleto | 67 huesos, igual en todas las tallas y niveles |
| Dependencias | Ninguna. Texturas WebP externas en `modelos/texturas-juego/` (66 archivos, 5,2 MB), compartidas por todas las tallas |

## Triángulos por figura (talla hombre)

| Variante | LOD0 | LOD1 | LOD2 |
|---|---|---|---|
| Penitente con hachón y medalla | 40.091 | 8.525 | 2.015 |
| Portador | 38.983 | 8.323 | 1.987 |
| Portador de la cruz de guía | 44.231 | 9.635 | 2.315 |
| Capuz negro | 38.791 | 8.275 | 1.975 |

Multitudes: unos 2.000 triángulos en LOD2 y 460 en LOD3, con una sola malla y un solo material por variante.

## Tamaño de los GLB en KB, sin texturas

| Talla | Estatura | LOD0 | LOD1 | LOD2 |
|---|---|---|---|---|
| hombre | 1,76 m | 2.893 | 746 | 217 |
| mujer | 1,64 m | 2.891 | 746 | 217 |
| robusto | 1,78 m | 2.893 | 746 | 218 |
| mayor | 1,68 m | 2.892 | 747 | 218 |
| adolescente | 1,60 m | 2.889 | 747 | 218 |
| nino | 1,32 m | 2.887 | 747 | 218 |

## Texturas maestras

| Mapa | Tamaño |
|---|---|
| Túnica | 2048×2048 |
| Capirote | 2048×2048 |
| Capuz del portador | 2048×2048 |
| Capa | 2048×2048 |

## Animaciones

`andar_hachon_izq`, `andar_hachon_der`, `andar_portador_izq`, `andar_portador_der`, `andar_cruz_guia`, `andar_libre`, `parado_hachon_izq`, `parado_hachon_der`, `parado`. Todas en bucle y sobre el sitio.

## Pruebas

| Prueba | Resultado |
|---|---|
| Reimportación de los 25 GLB en Blender | Sin fallos de escala, huesos, pesos, imágenes ni animaciones |
| Atravesamientos (6 tallas × 4 clips) | Ningún punto por encima de 2 mm; máximo 1,3 mm |
| three.js 0.180, 156 cofrades | 9 llamadas de dibujo |
| Revisión visual | Comparado con fotos reales de portador, penitente y cruz de guía |
| FPS | **Sin medir** |
| Dentro del juego | **Sin probar** |
