# Misericordia al Detalle · 0.47

31 de diciembre de 2026. Rama `claude/misericordia-al-detalle`, con `main` al día (b221adc, Santa María Real incluida). Sin fusionar en `main`.

## 1. Museo

- Interior rehecho y con la luz horneada de nuevo, de día y de noche. Misma envolvente, mismos pasos y mismas coordenadas de las piezas.
- Recorrido numerado: gran sala de tronos, imágenes, hábitos, e insignias y orfebrería. Acogida con mostrador y muro cronológico de nueve fechas, cada una con su fuente.
- Tarimas con luz en la base, barreras bajas de cable, atriles legibles, paneles, fondos entelados y proyectores de carril. La corona pasa a una urna.
- Piezas nuevas en sala: la cruz de guía y los dos faroles de escolta que ya estaban en `claude/patrimonio-misericordia`.
- San Juan y la Magdalena: solo su espacio reservado. No hay versiones nuevas de ninguna imagen.

**Provisional:** todas las piezas y la propia distribución. Los modelos con aprobación provisional o pendiente lo dicen en su cartela. El museo sigue en las naves de la izquierda de la casa, no en la Casa de Hermandad.

## 2. Portón de la capilla

| Fallo real | Causa | Arreglo |
|---|---|---|
| El protagonista desaparecía al cruzar (107 de 359 fotogramas) y la imagen quedaba negra | El cancel frenaba también a la cámara, que se pegaba al cuerpo o entraba en la madera | El cancel frena el cuerpo, no la cámara; en el umbral la cámara rodea lo justo |
| La puerta se cerraba sobre él y lo dejaba atrapado | La hoja no miraba si había alguien | La hoja es sólida, aparta con suavidad y espera |
| Un vecino plantado en el hueco, 15 cm por encima del suelo | Su destino era la propia puerta | Los vecinos entran hasta un banco, se sientan y vuelven |

La colisión no se ha desactivado en ningún punto. Cerrada, la puerta sigue frenando.

## 3. Exterior de la casa

- Pavimento a escuadra con la fachada, césped con encintado recto y franja de granito en el portón.
- La puerta estaba a 74 cm del suelo sin escalón. Ahora tiene cuatro peldaños de unos 18 cm por tres lados. **Provisional:** no hay foto que los documente.
- Puerta de cuarterones, umbral, buzón, timbre, aplique, bajantes, vierteaguas y dos macetas.
- Al salir, el presidente queda en la meseta de cara a la calle.
- Interior, casa vecina, tapia, balaustrada y portón: sin cambios.

## 4. Dormir

- Secuencia completa: abre su lado de la manta, se sienta, sube las piernas, se tumba, duerme, se incorpora y se levanta. También el presidente.
- Cabeza sobre la almohada, que cede bajo ella. La manta sigue la forma real del cuerpo y deja la cara libre.
- Tres posturas que cambian durante la noche, y respiración en el pecho y en la tela.
- En la cama de dos, cada uno ocupa su plaza y abre solo su lado.
- La forma de la manta se calcula al moverse alguien y se guarda. No hay tela simulada durante la noche.

## Otro fallo encontrado

La búsqueda de caminos dentro de los interiores podía no terminar nunca en recorridos largos y congelar el juego. Era un redondeo. Corregido en `salto/interior/plano45.mjs`.

## Comprobado

| Prueba | Antes | Ahora |
|---|---|---|
| Portón: fotogramas sin protagonista, por vuelta | 107 | 0 en 6 vueltas seguidas |
| Portón: fotogramas solapado con un vecino | 50 | 0 |
| Portón: cerrar estando en el umbral y salir | Atrapado | Sale |
| Casa: 5 entradas y salidas seguidas | — | Sin atascos |
| Museo: 23 paradas a pie, a las 3:20 de la madrugada | — | Sin atascos |
| Partes del cuerpo por encima de la manta (4 familiares, camas a la vista) | — | 0 % |

`npm test`: 253 de 253. `test:urbano`: 10 de 10. Regresión gráfica: sin fallos en capilla y plaza; los otros diez lugares no se repitieron.

### Coste, mismas escenas y mismo equipo

| Escena | Llamadas antes → ahora | Triángulos antes → ahora |
|---|---|---|
| Exterior de la casa | 81 → 81 | 399.000 → 400.000 |
| Puerta de la capilla | 101 → 100 | 397.000 → 417.000 |
| Museo, sala de tronos | 171 → 154 | 658.000 → 765.000 |
| Museo, imágenes | 122 → 121 | 582.000 → 692.000 |
| Dormitorio de noche | 129 → 140 | 499.000 → 485.000 |

El tiempo de cálculo por fotograma queda parecido. **Los FPS en el Mac no están medidos:** aquí no hay tarjeta gráfica.

## Pendiente

- Medir en el Mac.
- Aprobar o corregir los escalones y la distribución del museo.
- Los vecinos de otras viviendas siguen con el sistema de cama antiguo.
- Se duerme con la ropa de calle: no hay pijamas en la biblioteca.
- Con la hoja izquierda de la capilla abierta se ve, un instante, una rendija en su marco interior.
