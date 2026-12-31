# Santa María Real (0.47)

31 de diciembre de 2026. Rama `claude/santa-maria-real`, desde `f9cc0c4`. Rehace el terreno y la urbanización que rodean Santa María do Campo. El templo no se mueve ni se remodela.

## Qué fallaba

A la izquierda de la fachada, el juego dibujaba una ladera de losas de unos 5 m de ancho. No existe. El MDT50cm del IGN sí recoge el salto, pero el terreno del juego se dibuja sobre una red de 3 m y lo convertía en rampa.

**Lo que hay en realidad es un muro de contención de sillería**, con imposta, pretil y albardilla, sobre la Rúa Teodoro de Quirós, que baja a su lado. No es un terraplén. Lo confirman tres fuentes independientes: MDT, ortofoto y fotografías de calle. Ver `evidencias/desnivel-cartografia.jpg`.

## Qué se ha hecho

| Zona | Ahora |
|---|---|
| Muro norte | 38,5 m. Caída de 2,6 m en la esquina noroeste, 1,8 m a media cuesta y 0,4 m en el extremo este |
| Rúa Teodoro de Quirós | Rasante del MDT, sin la ladera |
| Rúa Felipe Prieto | Escalinata a todo el ancho, 15 contrahuellas de 17 cm; antes, 8 peldaños sueltos |
| Frente del templo | Atrio llano con cuatro peldaños corridos hasta la calle |
| Suroeste | Pretil en L, peldaños de Felipe Prieto y escalera de Fernández Victorio |
| Sur y este | Enlosado continuo donde había tierra |
| Piezas | 7 farolas, 5 dados de piedra, cruceiro, hito, 3 bancos y 8 árboles podados en sombrilla |

## Comprobaciones

| Prueba | Resultado |
|---|---|
| 11 controles del IGN en la zona | 9 a 12 cm o menos; Z462 a 13 cm. Z466 cae en un peldaño y difiere 20 cm |
| `santamaria47/prueba/recorrido47.mjs`, a pie en 3.ª persona | 14 recorridos completos; 9 muros y pretiles sin atravesar; el cruceiro se rodea |
| Red de los vecinos | 74 tramos revisados, ninguno nuevo bloqueado |
| `npm test` · `npm run test:urbano` | Sin fallos |
| Partida completa · 160 puertas | 29 de 29 · sin fallos |
| `npm run test:grafico` | Un aviso, `maria-noche`: las siete farolas nuevas iluminan la plaza. Se renovaron solo las tres miniaturas de Santa María |

Rendimiento, mismo navegador y ajustes, dibujo anulado (coste de procesador, no FPS):

| Vista | Antes: ms, llamadas, miles de triángulos | Ahora |
|---|---|---|
| Gestión | 2,6–2,7 · 106 · 608 | 2,6–2,7 · 109 · 614 |
| A pie, calle inferior | 7,4–7,9 · 459–461 · 2.501–2.510 | 7,6–8,1 · 460 · 2.509 |
| A pie, atrio | 3,5–3,6 · 149 · 722 | 3,4–4,0 · 151 · 723 |

Los FPS en una tarjeta gráfica real están sin medir.

## Certeza de cada elemento

- **Documentado (posición y forma):** muro, esquina, retorno, pretiles, escalinata, peldaños del atrio, enlosado, árboles.
- **Aproximado:** posición de las farolas y dados intermedios (±1,5 m), número exacto de peldaños de la escalinata, alturas de farolas y cruceiro, despiece de los sillares.
- **Provisional:** gradas y basa del cruceiro, que las fotos no dejan ver; hito informativo sin rótulo; forma de los bancos.
- **No incluido:** la figura del cruceiro (no se modela imaginería sin referencia suficiente), y unos objetos pequeños junto al pretil suroeste que la ortofoto no permite identificar.

## Limitación conocida

El suelo del templo está en el juego a 1,5 m del atrio. En la foto de 2022 parece más cerca de 1,1 m. Como la iglesia debía conservarse en su sitio, la diferencia se salva con gradas ante la portada (8) y ante la puerta norte. En la realidad la portada tiene menos.

## Fuentes

- MDT50cm 2022-2025 y ortofoto PNOA máxima actualidad, CC BY 4.0 scne.es. Edificios y ejes: OpenStreetMap, ODbL.
- Google Street View, junio de 2016: [esquina](https://www.google.com/maps/@43.6618357,-7.5945074,3a,90y,129h,90t/data=!3m7!1e1!3m5!1sZ_KmF4wozwBkBVufIxkCvg!2e0!6s!7i13312!8i6656), [media cuesta](https://www.google.com/maps/@43.6617663,-7.59426,3a,90y,265h,90t/data=!3m7!1e1!3m5!1sCfAZ5EVnSHzHZAwd79azNQ!2e0!6s!7i13312!8i6656) y [extremo este](https://www.google.com/maps/@43.6616848,-7.5939802,3a,90y,276h,90t/data=!3m7!1e1!3m5!1s_lgWVR0XWS6KL6lnHYpOXQ!2e0!6s!7i13312!8i6656). Fotosfera de Jorge Santomé, agosto de 2022, ante la portada. Solo consultadas: ni texturas ni copias en el repositorio.
