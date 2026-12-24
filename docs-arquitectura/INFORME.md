# Reconstrucción arquitectónica de Viveiro · informe

Rama `claude/assets/viveiro-arquitectura`. Parte de `claude/revolucion-grafica-0380` (0.38.1-alpha.1, 22af2e9). Sin fusionar con Astra, develop ni main. El número de versión del juego no se ha cambiado.

## Qué cambia

- **Fachadas transcritas de foto.** 766 fachadas de 646 inmuebles, 627 de ellos con foto de su propia parcela. Antes eran 477 inmuebles.
- **Sistema constructivo** (`constructivo.js`): huecos recortados y rehundidos, persianas, portales, garajes, escaparates, soportales, balcones de hierro y balaustrada, galerías con vuelo, zócalos, recercos, cornisas, canalones, bajantes, limas y buhardillas.
- **Tres niveles de detalle.** Lejano, medio y completo. El completo se levanta edificio a edificio, sin dejar solares vacíos.
- **Volumetría.** Cinco inmuebles partidos en cuerpos con las plantas del Catastro (`cuerpos39.json`). El caso más visible es el palacete de la rúa (3354311), que tenía cinco plantas y son dos.
- **Cubiertas.** Pizarra neutra, un tono por edificio, según la ortofoto. Las limas solo se dibujan donde cambia el plano.
- **Medianeras** en tonos de enfoscado, no en el color de la fachada.
- **Comercios.** 155 rótulos con nombres reales de OpenStreetMap y letra genérica, encendidos de noche.
- **Material de ladrillo** en uso, según las fotos.

## Barrio de la Misericordia

La orilla estaba protegida. La nueva orden la pone como prioridad 1. Interpretación aplicada: se cambian solo la arquitectura y el asiento de 22 inmuebles de la avenida y del colegio. Terreno, calles, capilla, núcleo del barrio y puente son idénticos, objeto a objeto, a 0.38.1. La lista está en `audit/urbano/ambito.json > autorizado39`. Está en un commit aparte (00a08c8).

De los 25 inmuebles de esa orilla, 20 tenían defectos de asiento en la auditoría de altimetría. Ahora hay 23 correctos, 1 leve y 1 pendiente de comprobar a mano (219485064).

## Grado de evidencia

El grado dice qué documento respalda el edificio. No es un porcentaje de parecido.

| Grado | Significado | Inmuebles |
|---|---|---|
| A | Al menos una fachada de foto propia, sin dudas de plantas; foto, Catastro y modelo coinciden (±1) | 464 |
| B | Transcrita, con plantas dudosas o discordantes, o vista desde la foto de una vecina | 178 |
| C | Sin foto. Huella y plantas del Catastro; huecos inferidos por tipología | 55 |
| D | Sin foto y sin parcela casada | 9 |
| S | Modelo singular anterior, no tocado | 17 |

Un edificio A no está terminado: 453 frentes a calle, de edificios de todos los grados, siguen sin foto y llevan huecos inferidos. Detalle en `INVENTARIO.csv`; resumen de las 64 cuadrículas en `RESUMEN-CUADRICULAS.csv` (33 tienen edificios en el inventario del juego). La capilla, el núcleo del barrio, el convento de las Concepcionistas, Santa María y San Francisco son modelos propios y no se han modificado.

## Pruebas

| Prueba | Resultado |
|---|---|
| `npm test` | 153 de 153 |
| `npm run test:urbano` | 10 de 10 |
| Auditor de asiento, 698 inmuebles | 683 correctos, 15 leves, 0 moderados o graves |
| Geometría de los tres niveles, 723 inmuebles | 0 errores |
| Puertas | 1.075; 1.001 conectadas a la red peatonal |
| 21 GLB, validador de Khronos | 0 errores |
| Maestro de Blender 5.3.1 | Reabierto y renderizado; 1.961.248 triángulos |

Tres pruebas urbanas se han ajustado y conviene revisarlo:

- La huella protegida admite la lista nominal de 22 inmuebles, la malla de rótulos y `tramos.js`. `protegida.json` queda intacta.
- El mínimo de puertas baja de 1.100 a 1.050 porque se retiran portales inferidos que las fotos no muestran.
- Las puertas sin conexión y los muros ciegos nuevos se han añadido a `conocidos.json`. Son pendientes, no aciertos.

## Rendimiento

Perfil Alto, 1280 × 720. Llamadas de dibujo prácticamente iguales.

| Lugar | Triángulos 0.38.1 | Triángulos ahora | Llamadas |
|---|---|---|---|
| Capilla | 238.727 | 240.219 | 77 → 77 |
| Porta de Carlos V | 645.602 | 713.826 | 210 → 210 |
| Ribera | 788.432 | 881.642 | 227 → 225 |
| Praza Maior, a pie | 582.994 | 725.453 | 177 → 177 |
| Praza Maior, aérea | 392.473 | 603.190 | 170 → 171 |
| Casco | 527.693 | 827.834 | 167 → 168 |
| Santa María | 203.747 | 388.040 | 41 → 41 |
| San Francisco | 419.322 | 557.158 | 149 → 149 |
| Panorámica | 897.534 | 871.180 | 144 → 143 |

Caminando por el casco (3.031 pasos medidos en Node, sin tarjeta gráfica), el paro más largo del generador es de 63 ms; en la base, 44 ms. **Los FPS no se han medido**: el entorno no tiene GPU.

## Límites

- Huecos, colores de medianera y revoco de los lados sin foto son inferidos.
- Las fotos del Catastro no llevan fecha y pueden tener años. Un edificio reformado después puede no coincidir.
- Los nombres de comercio vienen de OpenStreetMap y pueden estar desfasados.
- La cubierta de cada edificio no se ha medido: la pendiente es la del modelo. Quedan sin hacer el tejado del conservatorio, el del cine y algunas terrazas de terracota vistas en la ortofoto.
- La vista de la ortofoto centrada en las celdas A y B no se pudo consultar.
- El Catastro muestra alturas mixtas en otras parcelas sin partir: motivos en `audit/arquitectura/cuerpos.py`.
- La casa roja y el árbol sin suelo al borde del ensanche ya estaban en 0.38.1: quedan fuera del terreno disponible.
- La ornamentación tallada (Banco Pastor, palacete con escudo) no está modelada.
