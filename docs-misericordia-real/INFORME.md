# Operación Misericordia Real · 24 de diciembre de 2026

Rama `claude/assets/misericordia-real`, sobre `claude/assets/viveiro-real` (8ad1e59). **Sin fusionar con main ni con las ramas de Astra.** Jugar: abrir `Misericordia.html` y pulsar **V** para bajar a pie de calle.

## Hecho

| Orden | Resultado |
|---|---|
| Capilla y entorno | Atrio, bolardos, verja, árboles y villa vecina según Street View. En la fachada cambian el óculo y el color de las puertas. Fuera las dos farolas clásicas y el seto que no existen |
| Cruz Roja y colegios | Seis edificios escolares y la Cruz Roja rehechos. Cierres completos: ladrillo con malla, barandilla roja, reja del Pazo |
| Cines | Fachada, marquesina y carteles. Rótulo genérico |
| Rotonda y calles | Un solo trazado de calzada, bordillos con vados, isletas, cebreados y 11 pasos de peatones |
| Orilla y paseo | Pretil con cadenas, escollera, plátanos en sus alcorques, bancos, pérgola y muelle |
| Paseo de poniente | LU-540, balaustrada calada, escollera, setos, farolas y arboleda hasta el borde del mapa |
| Vivienda y comercio | Villa, naves, talleres, casona, casa de la esquina, cantería, galería y garaje, uno a uno |
| Vista a pie | Cámara en tercera persona alternable con la isométrica. `CAMARA-TERCERA-PERSONA.md` |
| 196865779 | Alturas corregidas y dos fachadas transcritas |
| Edificios C y D | De 58 a 44. Cuatro rehechos por completo: Praza de Abastos, pabellón de piedra, Oficina de Turismo, centro de Benito Galcerán |
| Comercios | 155 rótulos contrastados. 20 cadenas pasan a rótulo genérico. Segunda terraza asignada (B) |
| Estación y supermercado | Contrastados con la ortofoto. Fuera la hierba que asomaba en el aparcamiento y la dársena. Puntos de interacción publicados |
| De noche | Las farolas nuevas alumbran el suelo |

## Qué no está verificado

Ver `PENDIENTES.md`. Lo principal: trasera del supermercado, costado este del Concello, andenes de la estación y las traseras de los edificios de la orilla. En ninguno se ha inventado detalle.

## Rendimiento

Misma cámara, perfil Alto, antes (8ad1e59) y ahora. Son recuentos del motor, **no FPS**: el entorno no tiene tarjeta gráfica.

| Vista | Llamadas | Triángulos |
|---|---|---|
| Capilla | 92 → 88 | 322.968 → 280.360 |
| Rotonda | 135 → 120 | 1.205.727 → 1.183.677 |
| Cruz Roja | 89 → 83 | 680.695 → 648.451 |
| IES | 134 → 120 | 556.235 → 535.076 |
| Paseo | 86 → 97 | 669.451 → 695.751 |
| Avenida | 135 → 125 | 699.303 → 777.212 |
| Pabellón de piedra | 123 → 150 | 851.739 → 1.028.288 |
| Barrio desde el aire | 134 → 113 | 481.266 → 444.093 |
| Orilla desde el aire | 153 → 131 | 663.044 → 649.717 |
| Colegios desde el aire | 140 → 130 | 632.153 → 714.160 |

- La mayoría de vistas de la orilla baja en llamadas. Suben el paseo y la avenida de Galicia.
- El mobiliario menudo y los bordillos se ocultan por encima de 300 m de encuadre, cuando miden menos de un píxel. Ventanas y balcones no desaparecen.
- Las mallas se dibujan por sectores de 20 a 30 m.
- El HTML pasa de 28,6 a 32,9 MB, sobre todo por los datos del suelo.
- 25 GLB: 38 MB en original y 6,7 MB con Meshopt, sin quitar triángulos. De 403 llamadas a 25.

## Entregables

| Qué | Dónde |
|---|---|
| Juego compilado | `Misericordia.html` |
| Modelos, versiones Meshopt y maestros de Blender | `mise41/entrega/modelos`, `optimizados`, `maestros` |
| Visor | `mise41/entrega/visor.html` |
| Comparativas y capturas | `mise41/entrega/capturas` |
| Auditoría | `AUDITORIA.md`, `CUADRICULAS_18.csv`, `ASIENTO_EDIFICIOS.csv`, `INVENTARIO_EDIFICIOS.csv` |
| Fuentes, pruebas, pendientes | `FUENTES.md`, `PRUEBAS.md`, `PENDIENTES.md` |
| Entrega para Astra | `ART_HANDOFF.md` |
