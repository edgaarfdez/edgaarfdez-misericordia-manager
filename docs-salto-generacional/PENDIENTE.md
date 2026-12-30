# Pendiente y límites

## Necesita a Edgar

1. Aprobar o cambiar el reparto del museo. Desde 0.46 tiene piezas montadas, todas provisionales.
2. Probar en el Mac los FPS, el arranque y el sonido.
3. Confirmar si la distribución interior de la casa le sirve: es inventada, porque no hay referencias.
4. Decidir la escala del tiempo en los viajes. El reloj del juego avanza un minuto por segundo: un trayecto de 3 minutos, vivido o saltado, son 3 horas de juego.

## Gráficos

- Las calles y fachadas apenas cambian respecto a `main`. El salto está en los interiores, el coche y los personajes.
- Los personajes no llegan al realismo pedido: se nota que son de biblioteca.
- La escollera tiene ya piedra, pero sus caras son triángulos grandes. Falta modelar bloques.
- Hay manchas de luz en algunas esquinas y techos de la casa.
- El almacén y el taller del museo tiran a amarillo.
- Los protagonistas usan cuerpos MakeHuman: hombros anchos, cuellos rígidos y pelo en láminas.
- La barba depende del rostro elegido; no se puede quitar o poner.
- ~~El autobús sigue siendo el anterior.~~ Resuelto en 0.46 con una versión corta del B01.
- Los coches tienen cristales oscuros y al conductor apenas se le ve. En 0.46, el del presidente ya tiene habitáculo visible.

## Juego

- El coche automático circula por el anillo de la avenida. Solo aparca en casa y en el muelle; en los demás destinos deja al pasajero.
- Abrazar a un menor, hacer la cama, ver la televisión y salir a pasear en familia salen desactivados en el menú: no hay animación.
- ~~Faltan 74 animaciones que no existen en la biblioteca.~~ Era un error: las 74 sí estaban en la biblioteca y desde 0.46 se usan jugando. Ver `docs-consolidacion-046/`.
- La casa no tiene jardín ni terraza interiores.

## Pruebas

- La salida de la Panadería Orballo 1 falló una vez entre 9 pasadas. Sin causa conocida.
- El rendimiento no se ha vuelto a medir tras unir los últimos cambios de `main`.
- El barrido de las 64 cuadrículas es una muestra por cuadrícula, no una revisión edificio a edificio.
- No se ha hecho una sesión larga de varias horas.
- Falta la evaluación independiente de Astra. No se propone puntuación.
- El arnés de capturas puede dejar la ría en blanco si calla el dibujo cuando toca refrescar el espejo. Ocurre también con `main` y no pasa en el juego; las herramientas de `salto/prueba` ya lo evitan.
