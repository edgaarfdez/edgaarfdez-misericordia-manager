# Errores y limitaciones

## Sin probar
- FPS en una tarjeta gráfica real, en PC o móvil. El entorno de trabajo no tiene GPU: solo se midieron coste de CPU, llamadas de dibujo y triángulos.
- Integración en el juego: ni terreno, ni colisiones, ni puertas o vehículos reales.

## Animación
- `esprintar` va a 3,7 m/s: es una carrera rápida, no un esprint atlético. No había una captura mejor que cerrara bien.
- `correr` cierra el bucle con 6° de diferencia en alguna articulación, repartidos; no se aprecia en la demo.
- `subir_escaleras` y `bajar_escaleras` deslizan hasta 43 mm/s, por debajo del límite de 50. Sirven para peldaños de 16,5 × 30 cm: con otra medida hay que usar `asienta()`.
- Muñeca por encima de lo cómodo en `acostarse` (116°) y `bombo_*` (100°). Codo muy cerrado en `movil_llamar` y `movil_andar_llamada` (150–156°).
- Manilla a 1,02 m: en `abrir_puerta_*` la mano queda hasta 7 cm corta en algunos cuerpos justo antes de soltar.
- Tras abrir la puerta, cruzarla es una marcha normal: no hay clip único de abrir y pasar.
- Las caras no se animan. `reir` y las conversaciones se leen por el cuerpo.
- Los dedos se mueven en tres grupos (índice, resto y pulgar).

## Cuerpos
- El niño no tiene `conduciendo`, `entrar_coche`, `salir_coche`, `bombo_*` ni `sentado_relajado`. Falta un clip de pasajero.
- El pantalón puede asomar por el bajo del jersey en flexiones fuertes de cadera.
- Un solo peinado y conjunto por cuerpo; la variedad sale de los colores.

## Túnicas
- Pantalón o calzado asoman en menos del 0,8 % de los puntos medidos, 16 mm como máximo (talla `mayor`), negro sobre negro.
- No hay clips sentados ni de rodillas con túnica: la falda no está preparada para ello.
- La zancada de calle no cabe en la falda. Con túnica se usa `tunica_andar`.
- `mayora` no existe en las túnicas; se usa `mujer`.

## No cubierto
Bicicletas, colocar flores, montar el trono, subir al autobús con túnica y animales.
