# Operación Viveiro Real · 24 de diciembre de 2026

Rama `claude/assets/viveiro-real`. Parte de `claude/assets/viveiro-arquitectura` (42a6c45), que ya contiene `astra/0380-viveiro-autonomo`, la revolución gráfica y la reconstrucción arquitectónica. Usa los datos de `claude/assets/infraestructura-viaria`. No está fusionada con main ni con ninguna rama de Astra.

## Hecho

| Orden | Resultado |
|---|---|
| 1. Aceras | 35.044 m² de pavimento, 12.984 m de bordillo y 56 vados en 28 cuadrículas. 13,7 cm de altura sobre la calzada (antes 3,8). Un pavimento por calle, girado con la calle |
| 2. Noriega Varela y puente | Explanada con rosa de los vientos, gradas curvas, jardineras, balaustrada, bancos y marcas de la Travesía da Marina |
| 3. Praza Maior | Peldaños norte, plaza en rampa, cuatro gradas ante el Concello, tarima con los seis árboles, bancos de granito y dos terrazas. Concello rehecho |
| 4. Estación de autobuses | Dos alas de pizarra, lucernarios, vestíbulo en chaflán, marquesinas rojas, andenes y patio de maniobra. Antes era una caja azul sobre césped |
| 5. Supermercado | Muro cortina curvo, gran visera, cuerpos azules, nave alta y aparcamiento. Rótulo «Supermercado», sin marca |
| 6. Arquitectura | Inventario A/B/C revisado: 464 A, 186 B, 49 C, 9 D, 15 S. Seis inmuebles C y la estación con sus marquesinas suben a B |
| 7. Bajos | Portales y garajes de cuatro fachadas nuevas. **No hay una segunda revisión general de escaparates** |
| 8. Validación | Ver abajo |

## Qué NO está verificado

- **Andenes de la estación**: los muros, las puertas y los bancos bajo las marquesinas no aparecen en ninguna foto. El número de dársenas es un reparto nuestro.
- **Supermercado**: trasera, zona de carga y hoja exacta de la entrada.
- **Concello**: costado este y trasera, lisos. Fachada leída en una panorámica nocturna de 2018.
- **Terrazas**: la segunda no tiene local confirmado. Número de mesas estimado por la huella de los toldos.
- **Cañones y palmera de Noriega Varela**: posición aproximada (B).
- **Pavimento de calles con certeza C**: asignado por las calles vecinas (`real/fuente/calles_real.py`).
- **49 edificios C y 9 D** siguen sin foto de fachada. El 196865779 tiene 12 plantas en el modelo y entre 4 y 6 en Street View: hay que revisar sus alturas.
- Las comparativas usan la ortofoto del PNOA. Las fotos de Google no se guardan ni se publican por licencia: se cita dónde y cuándo mirarlas.

## Sin tocar

18 cuadrículas de la orilla de la Misericordia y el puente están auditadas pero no reconstruidas: esa zona está protegida por una decisión anterior de Edgar. La única excepción es la explanada junto al puente, que esta orden pide. Fuera de ella, la prueba de huella confirma que Misericordia, tablero, estribos y túnel son idénticos.

Otras 18 cuadrículas no tienen aceras en los datos.

## Pruebas

| Prueba | Resultado |
|---|---|
| `npm test` | 153 de 153 |
| `npm run test:urbano` | 10 de 10 |
| `npm run test:grafico` | Sin fallos, con referencia de imagen renovada en las zonas rehechas |
| Control altimétrico | 54 de los 367 puntos caen sobre pavimento nuevo. 53 quedan a menos de 20 cm del MDT del IGN; el otro (M273) ya difería 6,8 m |
| Exportación | 8 GLB reimportados en Blender con error de caja de 0 mm |

Referencias de prueba que cambian, y por qué: `ART_HANDOFF.md`.
