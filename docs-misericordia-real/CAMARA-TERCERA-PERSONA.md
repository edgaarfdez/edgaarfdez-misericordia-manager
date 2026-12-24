# Cámara en tercera persona

Se entra y se sale con **V** o con el botón «Explorar a pie» del panel de cámara. La vista isométrica sigue siendo la de inicio.

## Controles

| Acción | Teclado y ratón | Mando | Táctil |
|---|---|---|---|
| Andar | WASD o flechas | Palanca izquierda | Arrastrar en la mitad izquierda |
| Correr | Mayús, o R para dejarlo fijo | Gatillo derecho o B | Botón «Correr» |
| Mirar, 360° | Ratón | Palanca derecha | Arrastrar a la derecha |
| Distancia | Rueda | — | — |
| Centrar detrás | C | — | — |
| Interactuar | E | A | Botón en pantalla |
| Volver a la vista de gestión | V | Y | Botón del panel |
| Ayuda | H | — | — |

El mando está programado, pero **no se ha probado con uno físico**. El táctil tampoco se ha probado en un móvil real.

## Ajustes (Configuración)

| Ajuste | Rango | Inicial |
|---|---|---|
| Campo de visión | 45–90° | 62 |
| Distancia | 1,4–9 m | 3,6 |
| Altura | 1,1–2,1 m | 1,52 |
| Hombro | −0,6 a 0,6 m | 0,32 |
| Sensibilidad | 0,3–2,5 | 1 |
| Invertir eje, captura del ratón | sí / no | no / sí |

## Cómo funciona

- `mise41/tercera.js`: entrada, movimiento, cámara y transición.
- `mise41/colision.js`: lee la geometría que se está dibujando en bloques de 16 m alrededor del personaje. Da suelo pisable (escalón de hasta 42 cm), obstáculos y rayos de cámara.
- La cámara se acerca cuando un muro se interpone y vuelve a su distancia al despejarse. Los barrotes y lamas sueltos no la acercan.
- La transición dura 1,35 s al entrar y 1,1 s al salir. La escena no se vuelve a crear y el reloj del juego sigue.
- `mise41/avatar/`: personaje con esqueleto. Los vecinos a menos de 38 m usan el mismo sistema (`enlace.js`).

## Para Astra

- `game.camara('tercera')` y `game.camara('iso')` cambian de vista. `game.camara()` devuelve la actual.
- Con `#captura` en la dirección, `__cap.tercera` da `pos`, `yaw`, `modo`, `cerca`, `poner()`, `andar()` y `ajustar()`.
- No lee ni escribe la red peatonal ni la simulación. La posición del personaje se comparte con la del jugador que ya existía.
- No hay combate ni mecánicas ajenas al proyecto.
