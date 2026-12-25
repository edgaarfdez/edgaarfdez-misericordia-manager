# Marcha del protagonista y de los vecinos · 0.39.0-alpha.1

Vídeo: `capturas/marcha-antes-y-despues.mp4`. Hojas de fotogramas: `capturas/marcha-0383.jpg` y `capturas/marcha-0390.jpg`.

## Qué cambia

- **Mezcla por velocidad.** Paso tranquilo, normal y ligero, trote, carrera y esprint se funden con los pasos sincronizados. La cadencia sale de la zancada real.
- **Pies fijos.** El pie que apoya se queda donde pisó y la pierna se adapta.
- **Transiciones con inercia**, aterrizajes amortiguados y giro del cuerpo progresivo.
- **Choques.** El personaje pierde impulso y reacciona al empujón.
- **Controles.** Z pasea, Mayús corre y mantenerla esprinta. La primera respuesta llega en el fotograma siguiente a la tecla.
- **Vecinos.** Cada uno anda según su edad, complexión y carácter, siempre igual. Hay 21 clips nuevos en uso.

## Medidas en llano

Deslizamiento del pie apoyado, en centímetros por metro recorrido.

| Caso | 0.38.3 | 0.39 |
|---|---|---|
| Andar | 16 | 4,6 |
| Correr | 7,2 | 3,6 |
| Andar y pasar a correr | 14 | 3,9 |
| Correr y parar | 24,6 | 17,8 |
| Arrancar y parar | 41,6 | 32 |
| Zigzag | 32,7 | 30,1 |
| Media vuelta | 21,6 | 21,6 |

## Lo que no ha mejorado

- **Media vuelta y zigzag siguen patinando.** Hacen falta clips de giro integrados; existen en la biblioteca (`media_vuelta`, `girar_90_*`).
- El giro máximo de una articulación entre dos fotogramas sube corriendo, de 12,6° a 31°. En el vídeo no se ve salto, pero conviene mirarlo a cámara lenta.
- Correr tarda más en alcanzar la velocidad máxima porque ahora acelera de verdad.
- No hay marcha atrás ni lateral, tropiezos, ni reacción física de cuerpo entero.
- No hay interacción de manos con puertas, vehículos ni objetos.

No se ha usado código ni animación de terceros propietarios. Todos los clips son de la biblioteca del proyecto.
