# Misericordia Manager 0.25.0

Rama `v0.25.0/concepcionistas-lourdes`, creada desde `88d8e25` (0.24.0). Las versiones 0.24.0 y anteriores siguen siendo puntos de recuperación.

## Cambios

- **Concepcionistas** (`concepcionistas.js`): sustituye al bloque genérico del patio OSM `r2531121`.
  - Crujías de cantería con cubiertas a cuatro aguas y claustro ajardinado.
  - Iglesia en la crujía occidental:
    - dos portadas gemelas con cartela hacia la avenida de Lourdes;
    - hastial sur sobre la placita, con puerta y cartela;
    - campanario de planta cuadrada en la esquina suroeste.
  - Anexo bajo con medallones heráldicos.
  - Placita con jardín enrejado, palmera, imagen sobre pedestal y bancos.
- **Gruta de Lourdes**: sobre el quiebro diagonal del muro, mirando al noroeste.
  - Lajas irregulares con musgo y hiedra.
  - Cavidad de medio punto con reja sobre dos peldaños.
  - Altar alicatado en azul y blanco, velas y flores.
  - Exvotos de cera en la reja.
  - Hornacina alta con la Virgen y su corona de luces, y farol.
- **Claustros de San Francisco** (`convento.js`):
  - techos de madera con vigas en las dos plantas de las pandas;
  - despiece del enlosado;
  - andenes y orla de boj en el jardín;
  - pavimento en las crujías.
- **Tejados** (`world.js`): nueva entrada `claustros-sf` en el sistema de tejados desmontables. Se mantienen la capilla y Santa María. La primera persona sigue desactivada.
- **Correcciones urbanas** (`urbano25.js`, `jardin.js`, `district.js`, `centro15.js`):
  - **Cierre del CEIP Lois Tobío**, junto a Cruz Roja. Lleva murete y pilares de ladrillo, malla galvanizada y portón rojo.
  - **Muro de la Porta do Valado**: lienzo de mampostería con plataforma y barandilla. Sustituye a la casita generada sobre la huella OSM 187975700.
  - **Paso inferior del puente** (corregido): túnel de arco rebajado que atraviesa el estribo junto a la Porta de Carlos V, de unos 3 m de luz. Se entra desde la plaza del muelle (3x3 Urban Basket), con pretil de granito con bolas, farolas, canasta y escalinatas hacia la travesía y los jardines, y se sale por una escalinata al paseo norte. Se retira la pasarela sobre el agua de la primera entrega, que no correspondía a la realidad.
  - **Xardíns de Noriega Varela**:
    - explanada enlosada de granito con las franjas de césped OSM y su bordillo;
    - quiosco de música octogonal con zócalo de cantería, columnas y barandilla de hierro y cubierta de madera (sustituye a una torre de 12,6 m generada desde su huella);
    - fuente circular, bancos de bloque de granito, farolas y pretil de granito del muelle;
    - paneles de acero corten, cañones sobre cureña y palmera.
  - **Aparcamiento de la capilla**:
    - se retiran ocho coches oblicuos y doce plazas pintadas sobre el césped, que duplicaban la batería real;
    - los cinco coches restantes se retrasan 1 m para que no invadan la calzada.
  - **Parque infantil de la Misericordia**: torre doble con tejadillos, tobogán, pasarela, caseta, columpio, mesa, abeto, murete y cartel.

### Correcciones del 18-12-2026

- **Plaza del puente:** sin escaleras. La plaza baja en rampa suave (4,6 %) desde los jardines de Noriega Varela hasta el túnel, con el pretil siguiendo la pendiente. La salida norte sube también en rampa. La fuente y el banco de OSM se recolocan sobre la rampa.
- **Capilla:** se retira el árbol que había delante de la fachada.
- **Colegio Lois Tobío:** el cierre sigue por la acera de la LU-540 (murete de hormigón y malla verde, Street View de agosto de 2026); la cuña de césped con la palmera queda dentro del recinto.
- **Monumento a Pastor Díaz:** trasladado a su posición en la Praza Maior según Google Maps, al norte del centro de la plaza; ya no está delante del Concello.
- **Huerta de las Concepcionistas** (detrás del convento, hacia el Valado): se quita el bucle de calzada de servicio y se cierra con muro de mampostería hacia Nicolás Cora y el Valado, con portilla, senda y frutales.

## Contrastado, aproximado y pendiente

- **Contrastado:**
  - planta del convento (OSM y ortofoto);
  - posición y orientación de la gruta (Street View de Borrazás, 2018);
  - reja, peldaños, altar, exvotos, hornacina y farol (fotos de 2018 a 2023);
  - portadas gemelas, campanario, jardín, palmera e imagen sobre pedestal;
  - cierre del colegio (Street View de julio de 2026);
  - muro del Valado (foto de Patacona, 2026);
  - elementos del parque (foto de 2019).
- **Aproximado:**
  - alturas y ritmo de huecos de las fachadas sin foto;
  - claustro de las Concepcionistas (solo ortofoto);
  - techos de las galerías de San Francisco;
  - trazado norte del cierre del colegio;
  - posición del parque (desplazado 7 m para no chocar con el cierre y un árbol existentes);
  - paso inferior: el terreno del juego es plano junto al puente, así que el paso va adosado al muelle sobre el agua. La escalera sur está vista en Street View.
- **Pendiente de referencias:**
  - fotos del interior del túnel y de su salida norte;
  - identidad de la imagen blanca sobre pedestal de la placita (modelo provisional sin iconografía);
  - detalle de la Virgen de la gruta (representación esquemática);
  - fachadas oriental y norte del convento;
  - claustro interior de las Concepcionistas.

Las fotografías de Google Maps y la ortofoto se consultaron como referencia y no se redistribuyen.

## Pruebas

- `npm test`
- `audit/smoke19.py` (con `smoke.py`)
- `audit/tejados.py audit/tejados-0250`
- `audit/pruebas25.py`, que comprueba:
  - que los coches no se solapan;
  - que el paso inferior queda libre;
  - los tres tejados;
  - que no hay errores de consola.
- Capturas y láminas: `audit/vistas25.py`, `audit/claustros25.py` y `audit/comparar25.py`. Las vistas «antes» se toman con el mismo guion sobre `88d8e25`.

## Editables

- `Patrimonio-Viveiro-0250.blend` y `.glb`, generados con `editar25.py` y bpy 5.3.
- Colecciones:
  - Santa María;
  - San Francisco;
  - Concepcionistas;
  - Gruta de Lourdes;
  - correcciones urbanas.
- ZIP de entrega: `python empaquetar0250.py`.
