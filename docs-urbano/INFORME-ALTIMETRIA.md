# Informe altimétrico · fase 2 · 23-12-2026

Zona intervenida: Viveiro desde el puente hacia la villa (698 inmuebles). Terreno: MDT del IGN ya incluido en el proyecto; no se ha tocado `terreno.bin`.

| Medida (mismo método en las tres columnas) | 0.36.12 | Fase 1 | Fase 2 |
|---|---:|---:|---:|
| Inmuebles con incidencias críticas, graves o moderadas | 621 | 1 | 0 |
| Pendientes de comprobación manual | 6 | 1 | 0 |
| Ventanas o puertas enterradas | 3.312 | 0 | 0 |
| Inmuebles sin puerta reconocible | 94 | 25 | 25 |
| Resaltes de más de 25 cm en 23.949 muestras | 388 | 84 | 61 |
| Aristas peatonales bloqueadas en malla, toda la red | 271 | 196 | 189 |

Las aristas se cuentan en el `pasos32.json` de cada versión. La documentación de la fase 1 daba 248 para la 0.36.12, porque lo había regenerado antes de contar.

## Los dos edificios pendientes
- `321701205` (B8): el umbral del garaje estaba 25 cm bajo la acera. Ahora toma la cota alta de la acera a lo ancho de la puerta.
- `321487274` (F8, aulas): el MDT original resuelve el patio a 28,25 m de juego. El edificio se apoya ahí y la trasera queda contra el monte, con 8,4 m de desnivel real. La puerta aún no enlaza con la red peatonal.

## Los 84 resaltes
De los 84, 11 eran error de la malla de 3 m: se corrigieron 10 y queda 1. Tras regenerar calles, escaleras y muros, el total baja a 61:
- 29 son desnivel real según el MDT.
- 26 están junto a puntos de control topográfico, que no se tocan.
- 5 son una escalera, un muro o quedan bajo un edificio.
- 1 es error de malla (26 cm en −307,1 / 717,4, H6). Corregirlo exige mover un nodo que comparte con otra calle.

## Efectos secundarios del asiento (perímetro completo)
Se midieron 1.751 lados libres de más de 3 m. En 37 hay más de 3 m de muro ciego entre el suelo y el primer hueco: laterales ciegos que la foto confirma, naves con ventanas altas, traseras con bajo cerrado y el basamento del bloque `196864350` (G7), de unos 7 m, **sin contrastar**. Lista completa en `audit/urbano/resultados/cimientos.json`.

## Puertas
De 1.114 puertas en la zona, 1.038 tienen un recorrido a pie comprobado sobre la malla. Las 76 restantes:

| Causa | Puertas | De quién es |
|---|---:|---|
| Se sale a terreno transitable, pero la red peatonal no pasa a menos de 18 m (sobre todo G7 y E7) | 54 | Astra: faltan nodos |
| Patio o callejón cerrado por edificios | 15 | Real; dos de ellas (`195034733`) por un escalón de 22 a 26 cm |
| Ladera que impide plantarse ante la puerta: `196523742`, `196523743`, `196523765` (2), `196864370` | 5 | Sin resolver: falta saber cómo es el acceso real |
| Borde del mapa: `196865778`, `321487270` | 2 | No hay terreno delante |

Los umbrales de `196523744` (−36 cm) y de otras puertas en cuesta siguen la pendiente real de la calle.
