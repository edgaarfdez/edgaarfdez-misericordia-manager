# Rendimiento

Medido en el laboratorio con un navegador sin tarjeta gráfica. **No son fotogramas por segundo ni permiten deducirlos.** Solo valen el trabajo del procesador al animar, las llamadas de dibujo y los triángulos.

| Personas | Preparar un fotograma, mediana | Llamadas de dibujo | Triángulos, con sombras |
|---|---|---|---|
| 50 de multitud | menos de 0,1 ms | 8 | 41.000 |
| 100 de multitud | menos de 0,1 ms | 8 | 82.000 |
| 250 de multitud | menos de 0,1 ms | 8 | 204.000 |
| 500 de multitud | 0,1 ms | 8 | 408.000 |
| 100 de multitud y 30 con esqueleto y rostro | 1,3 ms | 632 | más de 730.000 |

La multitud se anima en la tarjeta gráfica, y por eso el procesador casi no trabaja. Falta saber cuánto cuesta en una tarjeta real.

Recomendación: multitud para todos y esqueleto propio solo para el jugador y las 5 o 10 personas más cercanas.

**Para medir de verdad**: abrir el laboratorio en el PC o el móvil, entrar en «Multitud» y pulsar «Medir las cuatro cargas». Mide solo personas; con la villa irá más lento.

En el juego, el paquete de personajes pasa de 1,5 a 3,6 MB y el HTML completo de 32,9 a 35,8 MB.
