# Rendimiento

Medido con `audit/fluido/medir.mjs` en un servidor **sin gráfica**: solo procesador, con el dibujo anulado. Sirve para comparar versiones. **No dice cuántos FPS hay en el Mac: eso está sin verificar.** Los milisegundos varían entre pasadas; llamadas y triángulos son exactos.

| Vista | Inicial `782b0c5` | `main` `c0fb7fe` | Esta versión |
|---|---|---|---|
| A pie, capilla | 99 llamadas · 298 mil tri | 99 · 298 mil | 144 · 579 mil (con un vecino abriendo el portalón) |
| A pie, puente | 182 · 963 mil | 183 · 971 mil | 214 · 1.113 mil |
| A pie, plaza | 112 · 803 mil | 190 · 1.185 mil | 191 · 1.300 mil |
| Arranque en este servidor | 13,9 s | 14,6 s | 13,2–16,4 s |

- La subida de la plaza viene casi toda del 0.44 (kit urbano y vecinos con rostro).
- En la capilla, con las puertas cerradas, el coste es el de antes. Al abrirlas se llegó a 263 llamadas y 1.059 mil triángulos; ahora, mientras el cancel está cerrado, desde la calle solo se dibuja el zaguán.
- El paisaje entero son cinco dibujos: relieve (23.800 triángulos), 30.561 masas de árboles instanciadas, 4.810 casas, carreteras y marina. Solo se dibuja a pie, sin sombras ni física.
- El juego pesa 39,7 MB (38,3 en `main`).

Para medirlo en el Mac: abrir el juego, ir a la capilla, al puente y a la Praza Maior, y anotar los FPS con el medidor del menú de rendimiento.
