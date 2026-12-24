# Inventario de materiales renovados

Cada superficie tiene color relativo, altura, normal, rugosidad y oclusión. Los metales llevan además su valor metálico. Resolución según perfil: 256, 512 o 1.024 px por repetición. Son texturas generadas por código: no hay fotografías ni recursos de terceros, así que no hay licencias pendientes.

La columna «Agua» indica cuánto oscurece al mojarse. El área sale de contar los triángulos de la escena completa y suma caras visibles y ocultas.

| Material | Repetición | Rugosidad | Agua | Área (m²) | Dónde |
|---|---|---|---|---|---|
| Fachada encalada o revocada | 3 m | 0,90 | 0,22 | 749.158 | Fachadas y medianeras |
| Piedra histórica en sillería | 4 m | 0,86 | 0,34 | 46.750 | Capilla, puente, Porta de Carlos V, Santa María y fachadas transcritas como sillería |
| Granito gallego labrado | 1,6 m | 0,80 | 0,32 | 38.323 | Recercados, bordillos, cornisas y piezas pequeñas |
| Pizarra de cubierta | 3,2 m | 0,62 | 0,30 | 136.052 | Cubiertas |
| Teja cerámica | 2,4 m | 0,84 | 0,30 | 1.227 | Cubiertas anaranjadas del modelo |
| Asfalto | 2,5 m | 0,94 | 0,46 | 65.010 | Calzada y aparcamientos |
| Losa de granito en acera y plaza | 3,6 m | 0,84 | 0,34 | 848.999 | Aceras, plazas y casco histórico |
| Adoquín | 2 m | 0,82 | 0,34 | 0 | Sin asignar: ningún dato del repositorio señala calles de adoquín |
| Césped y prado | 2,2 m | 0,95 | 0,18 | 530.642 | Praderas y jardines |
| Tierra, jabre y camino | 2,8 m | 0,97 | 0,42 | 252.349 | Sendas y suelo sin pavimentar |
| Hormigón | 3,4 m | 0,88 | 0,32 | 16.479 | Muelle, tableros y obra |
| Madera | 1,2 m | 0,66 | 0,25 | 4.196 | Puertas, bancos y carpintería |
| Mampostería y muro de contención | 3,2 m | 0,92 | 0,36 | 15.022 | Muros de contención y de la ribera |
| Metal pintado y forja | 1,0 m | 0,46 | 0,05 | 11.241 | Barandillas, rejas y mobiliario |
| Ladrillo | 2 m | 0,88 | 0,34 | 0 | Sin asignar: ninguna fachada transcrita de foto está documentada en ladrillo visto |
| Corteza y tronco | 1,4 m | 0,95 | 0,3 | — | Troncos (instancias) |

## Superficies con tratamiento propio

| Superficie | Tratamiento | Área (m²) |
|---|---|---|
| Vidrio de ventana | Reflejo físico, estancia con fondo, visillo, persiana y horario por vivienda | 50.778 |
| Escaparate | Zócalo iluminado y horario comercial, según clientes | 4.892 |
| Luminaria | Emisión real, ligada al alumbrado | 80 |
| Marcas viales | Pintura gastada por el paso, más lisa en mojado | 244 |
| Seto y mata | Relieve de hoja y color de estación | — |
| Hoja de árbol | Tarjetas con recorte, luz a través de la hoja y viento | 57.121 tarjetas |
| Ría | Absorción por profundidad, oleaje según viento, espuma de orilla, fango en bajamar y reflejo de la orilla | — |

## Capilla de la Misericordia

La malla no cambia. Sus muros, cubierta y pavimento exterior usan sillería, pizarra y losa del mismo juego. El retablo, las imágenes y las piezas de `modules/capilla-interior` conservan sus materiales. Solo reciben la luz común.

## Regla de color

La media de cada textura se mide al generarla y se divide por ella. Una fachada en sombra o al sol cambia por la luz. No cambia por la textura. Hay una variación amplia, de ±11 % como máximo, para que ningún paño quede plano.
