# Misericordia Manager 0.31.0 · Revisión técnica

19 de diciembre de 2026. Candidata de desarrollo en astra/0310-expansion-mundo-vivo. Base recuperable en astra/0300-puente-centro, commit 18ff4227f2c1a95a4a9656052d8dff8f1bd90580. Sin fusión ni publicación en producción.

## Cómo probarla

Abrir Misericordia-0.31.0.html en un navegador de escritorio con WebGL2. La copia del repositorio se llama Misericordia.html. Abrir una partida y usar Capas → Explorar Viveiro. Hay ocho encuadres nuevos que incluyen el Landro, Lodeiro, Noriega Varela y los accesos del puente. En Capas se pueden probar el modo nocturno, la lluvia y los estados de marea. El nivel automático usa una oscilación visual de 180 segundos y se mantiene fijo al reducir movimiento. No representa una predicción. Los controles de ambiente no modifican la partida.

## Territorio

El atlas original conserva sus límites y 752 identificadores. Se pasa de 45 a 64 celdas con trabajo registrado, del 70,31 % al 100 %. Se mantienen 12 con segundo pulido y quedan 52 para pulir. Este indicador cuenta celdas, incluso cuando la intervención es parcial.

- A4, B4, E2, F2, F3, F4, G2, G3, G4, H2, H3 y H4 son íntegramente de agua según el atlas. Las mallas se cortan por los límites y conservan la superficie cartografiada. Se retiran destellos triangulares estáticos y se extienden las ondas, los reflejos y la transición según distancia al borde.
- A5, B5, D1, E1, F1, G1 y H1 combinan ribera y suelo. Se subdividen caras de talud y paños de pavimento y vegetación existentes. La huella 219485064 de E1 recibe una cubierta de cuatro faldones y cumbrera, zócalo y carpinterías aproximadas. Es el único edificio de esas 19 celdas con intervención individual. La cifra no incluye las 62 fachadas de la versión precedente.
- Se suaviza el talud de la casa granate conservando la cimentación. La mayor variación entre muestras vecinas de 3 m en el rectángulo de inspección pasa de 0,936 a 0,760 m/m. Persiste una pendiente considerable. Ambos encuentros del tablero se conservan donde funcionaban.
- Se corrige una cuña de acera sobre la rampa sur. En x = −76, z = 493 se interceptaba una cara a 0,72 m en vez del suelo a −1,60 m. Se retira el vuelo indebido, se ajustan el arco y las dovelas del túnel, la junta del pavimento y la baranda de la rampa norte. Se detallan la cubierta del quiosco y las piezas de coronación de la fuente.
- El CSV registra agua calculada por malla y metros de red por celda. La navegación parcial alcanza 45 celdas, con 6.997 nodos y 6.991 enlaces. No se computa un itinerario completo por tener algún tramo. H1 tiene unos seis metros. Los 403 tramos rechazados quedan fuera de la red útil.

## Rendimiento y recuperación

La ría utiliza un material propio, una textura de ruido de 256 × 256 y un lote con descarte por sectores. En el perfil bajo se omite una lectura de textura de detalle. La lluvia se crea al activarla, con un lote de 1.300 segmentos en calidad baja o 3.200 en las restantes. Se conservan el escalado de resolución, las instancias existentes, los lotes de edificios, los dos niveles del puente y la liberación de geometrías al cambiar de zona. No se han cargado NPC ni recursos gráficos de terceros.

El GLB 2.0 contiene 865 mallas, 1.994.384 triángulos y 96.480.852 bytes. Exportación con colores de vértice, grupos del atlas y agua estática por sectores. No incluye los sombreadores de ejecución ni todas las instancias. Se validaron cabecera, accesores, índices, valores finitos y grupos. Se inspeccionaron renders con cámaras comunes, sin abrir Blender. Las capturas WebGL se identifican aparte.

Para reproducir el código en un entorno limpio se necesita Node con npm y acceso al registro de dependencias. Para los controles del GLB se usa Python con NumPy.

```sh
npm ci
npm run build
npm test
node audit/cierre292.mjs
node audit/viario291.mjs ejes.csv --comprobar
node audit/paso14.mjs
node audit/movilidad31.mjs Movilidad-0310.json
node audit/atlas31.mjs
node audit/modelo29.mjs Viveiro-0.31.0.glb
python3 audit/juntas30.py Viveiro-0.31.0.glb
```

El HTML de entrega ya está compilado. La prueba web de la rama usa también base300/Misericordia.html, extraído del commit de referencia. Se recomienda conservar el HTML probado antes de recompilar. El Mac disponía de esbuild 0.25.12, Lucide 1.8.0 y fflate 0.8.2 frente a 0.25.11, 0.468.0 y 0.8.4 en el bloqueo. Se probaron en Chrome el ejecutable entregado y el arranque de la compilación limpia. La primera comprobación de igualdad binaria con esta última falló por la diferencia de compilación. Se verificó después el objeto exacto del HTML de entrega y se devolvió el flujo a solo lectura.

## Procedencia y límites

Se reutilizan city.json, viario20.json, planta.json, volumes.json, atlas.geojson y las lecturas de referencia del proyecto. © OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright . IGN y CNIG, MDT50cm-cob3 y MDT02-cob2, CC BY 4.0 scne.es. Contrastes catastrales DGC y PNOA heredados. Licencias y procedencia ampliadas en FUENTES.md. No se incorporan fotos externas como texturas, mediciones de campo ni atribuciones nuevas a edificios. Las dimensiones ornamentales, colores, materiales y la sección de la ribera siguen siendo interpretativos. Ver PENDIENTES-0310.md y ARQUITECTURA-0310.md.

## Resultado de la revisión

[Commit del ejecutable](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/commit/3facf696ab88f99df1c7199115e0f0731dca506a) y [última ejecución de código](https://github.com/edgaarfdez/edgaarfdez-misericordia-manager/actions/runs/50544437745). Los 28 archivos cambiados respecto a la base coincidieron con sus objetos en GitHub. Se mantuvo la base original. Los historiales de Git local y remoto difieren por el mecanismo de sincronización.

54/54 pruebas de Node, 367 controles de altimetría y 712 muestras libres en ocho ejes. Los 97 pares de cada junta no muestran huecos en las posiciones examinadas. Diferencia máxima de 5,17 mm en el acceso desde la Misericordia y 2,68 mm en la Travesía, incluyendo la pendiente. El túnel se comprobó en seis trayectorias y ambos niveles del puente. La separación mínima muestreada del muro respecto a la huella de la finca fue de 0,445 m.

| Chrome con SwiftShader | 0.30.0 | 0.31.0 |
|---|---:|---:|
| FPS de dibujo, última ejecución | 1,83 | 2,36 |
| Intervalo medio | 547,25 ms | 423,02 ms |
| Percentil 95 | 1.349,97 ms | 1.016,60 ms |
| Dibujos medios por cuadro | 21,02 | 22,02 |
| Triángulos medios por cuadro | 169.357 | 166.373 |
| Texturas medias | 12,33 | 12,33 |
| Memoria JS al final del banco | 232,6 MiB | 235,3 MiB |

Se revisaron las capturas del juego y las vistas del modelo por separado. Sin errores de consola JavaScript registrados. El rendimiento por software es bajo. El perfil móvil es emulado. Las pruebas no acreditan fluidez en equipos físicos. En PRUEBAS-0310.md constan las dos pasadas y el método.

SHA-256 del HTML autónomo de entrega
```
3bacb21a14012655bd8c0fcd51492f9bba62857fd27a6ba8bac1967dcc5b8ffa
```

SHA-256 del GLB extraído
```
d7f1e216c90d3e0a7146d240e162b876c098dff83ce2c9f109db70d73c99c10a
```
