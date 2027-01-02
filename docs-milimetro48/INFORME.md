# Viveiro al milímetro (0.48) · 2 de enero de 2027

Rama `claude/viveiro-al-milimetro`, desde `main` b221adc. Fusionada en `main` por instrucción de Edgar. Copia de restauración: `backup/main-antes-milimetro-048`. **No incluye Misericordia al Detalle (0.47)**, que sigue pendiente de su aprobación.

## Qué se ve al andar

| Zona | Cambio |
|---|---|
| Casco | 1.100 bajantes con pie de fundición y abrazaderas; 564 puertas con aldaba, bocallave y ranura de cartas; 1.066 tramos de cable de fachada, 46 cruces de calle y 145 cajas de red; 101 placas con el nombre de 43 calles |
| Escaparates | Género con colores de tienda en lugar del arcoíris; maniquíes de busto con prendas; persianas metálicas que parecen metal |
| Muros | Suciedad y verdín al pie de 3.541 paños, chorretones bajo los vierteaguas, liquen en pretiles y balaustradas, vientre de balcones enverdecido |
| Pavimento | Losas manchadas por zonas, chicles, junta con musgo; calzada con grietas, remiendos y aceite en las plazas |
| Travesía da Marina y Avenida de Galicia | Bolas de fundición, bocas de contenedor soterrado, contenedores tras protector de hormigón, buzón amarillo y rayas de aparcamiento azules |
| Praza dos Abastos y Cervantes | Las mesas y sillas de piedra pasan a aluminio; hilera de tiestos negros y jardineras grises |
| Calles con tráfico | 344 sumideros, hierba en la junta del bordillo y hojas bajo los árboles |
| Costa | 1.329 rocas sobre la escollera, 30 argollas y 7 escalas en el muro de la ría |
| Praderas | 106.082 matas de hierba, trébol y margarita con viento |

## Lo que apenas cambia

- **Capilla de la Misericordia, Casa de Hermandad y puente:** es la zona protegida. Solo reciben desgaste de suelo y piedra, hierba y hojas. No hay mobiliario nuevo.
- **Patios interiores y medianeras:** siguen lisos y con suelo de tierra (se ve en B8, C8, E6, E7, G6, G7 y H6).

## Qué no se ha hecho

- **Aparcabicicletas, marquesinas y alcorques nuevos:** no he encontrado una imagen que los sitúe. No se inventan.
- **Números de portal:** existen (azulejo en Pardo de Cela), pero no hay un listado contrastado.
- **Farolas, bancos, papeleras y barandillas:** ya estaban. Solo se añade una papelera, junto al ábside de San Francisco.
- **Especies vegetales:** no se ha cambiado ningún árbol.

## Rendimiento

Mediana de tres pasadas intercaladas, 960 × 540, sin tarjeta gráfica. **No son FPS.** «Raster» es el fotograma completo dibujado por software: solo vale para comparar.

| Lugar | Procesador | Raster | Llamadas | Miles de triángulos |
|---|---|---|---|---|
| Capilla | 3,7 → 3,8 ms | +4 % | 120 → 141 | 458 → 476 |
| Puente | 3,7 → 4,2 ms | +2 % | 229 → 233 | 1.125 → 1.125 |
| Praza Maior | 3,8 → 3,8 ms | +2 % | 196 → 227 | 1.314 → 1.376 |
| Casco | 3,2 → 3,8 ms | +4 % | 199 → 234 | 1.347 → 1.427 |
| Travesía da Marina | 4,9 → 6,1 ms | +2 % | 396 → 431 | 2.281 → 2.343 |
| Pastor Díaz | 4,8 → 5,0 ms | +2 % | 300 → 344 | 2.053 → 2.134 |

Los FPS reales en el Mac siguen sin medirse (F3 en el juego).

Cada celda de 32 m se funde en una malla por capa al acercarse y se libera al alejarse. Dos materiales y un lienzo para todo el módulo. En calidad baja se reduce el alcance, y con vegetación baja no hay matas.

## Pruebas

- `npm test` 259/259, con seis pruebas nuevas en `milimetro48/prueba48.test.mjs`. `npm run test:urbano` 10/10. `npm run test:grafico` sin fallos.
- 64 cuadrículas recorridas con teclado: 48 con suelo y 16 de ría, sin errores de carga. En E4 el punto de prueba cae junto al puente y el personaje no avanza, igual que en operaciones anteriores. Detalle en `CUADRICULAS.csv`.
- Recorridos a pie y barreras: todos pasan. De los cuatro en coche fallan dos, «avenida → puente» y «glorieta y supermercado». Son los ya anotados en `docs-rescate44/ART_HANDOFF.md` y fallan igual en la versión anterior (`main` b221adc).
- La zona protegida de la Misericordia conserva su huella. La única excepción es el color de las rayas de la Marina, declarada en `audit/urbano/protegida48.json`.

Comparativas y hoja de las 64 cuadrículas en `evidencias/`.
