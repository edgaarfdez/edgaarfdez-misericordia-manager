# Rendimiento

Misma cámara y perfil Alto en ambas versiones. **Los FPS no se han medido: el entorno no tiene GPU.** Hay que probar en PC y móvil.

| Vista | Llamadas antes | Ahora | Triángulos antes | Ahora | Cambio |
|---|---|---|---|---|---|
| noriega planta | 35 | 39 | 149.980 | 185.878 | +24 % |
| plaza planta | 44 | 48 | 245.638 | 242.091 | -1 % |
| estacion planta | 33 | 34 | 83.249 | 164.627 | +98 % |
| super planta | 26 | 27 | 59.541 | 128.031 | +115 % |
| marina calle | 36 | 39 | 345.529 | 389.702 | +13 % |
| concello calle | 172 | 176 | 680.966 | 731.686 | +7 % |
| estacion calle | 109 | 109 | 705.850 | 783.408 | +11 % |
| super calle | 107 | 108 | 568.602 | 621.606 | +9 % |
| plaza calle | 97 | 101 | 793.595 | 1.000.855 | +26 % |

- El HTML pasa de 26,0 a 28,6 MB, casi todo por `real/aceras40.json`.
- Aceras y bordillos suman 519.000 triángulos en toda la villa. Se dibujan por sectores de 30 m.
- El bordillo se asienta vértice a vértice: 97.000 triángulos en vez de 180.000.
- Las texturas pasan de 16 a 19 capas de material.
- En móvil conviene probar primero la Praza Maior a pie de calle: es la vista más pesada.
- El Concello no tiene versión lejana reducida; estación y supermercado sí, y conservan ventanas y puertas.
