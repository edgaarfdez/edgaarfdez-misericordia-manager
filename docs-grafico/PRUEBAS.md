# Registro de pruebas

Versión 0.38.1-alpha.1. Entorno: Node 22, Chrome con SwiftShader (sin tarjeta gráfica) y, para el tiempo por fotograma, un Mac con M3.

| Prueba | Cómo repetirla | Resultado |
|---|---|---|
| Juego completo | `npm test` | 153 de 153 |
| Geometría urbana | `npm run test:urbano` | 10 de 10 |
| Regresión gráfica en navegador | `npm run test:grafico` | Sin fallos |
| Simulación de 24 horas | `node audit/ensayo38.mjs 1 1 351993` y `node audit/validar38.mjs audit/ejecucion-351993.json` | Sin errores |
| Zona protegida | `node audit/grafico38/zona-protegida.mjs` | Idéntica, con dos salvedades |
| Bucle real, menú y resolución adaptable | Chrome sin modo de captura | Baja de escalón bajo carga, sin errores |
| Opciones en pantalla de 390 px | Recorrido automático y capturas revisadas | Los siete ajustes responden y nada se sale del panel |
| Interiores | Altar con las piezas cargadas y Santa María sin tejado | Capturas revisadas |

## Regresión gráfica

`audit/grafico38/navegador.mjs` visita los doce lugares de día, de noche y con lluvia. Falla si:

- hay un error de página, de consola o de sombreado;
- una imagen sale negra, plana o quemada;
- dos fotogramas quietos no coinciden (parpadeo);
- el día y la noche no se distinguen, o la lluvia no cambia nada;
- la imagen se aparta de las miniaturas guardadas en `referencia.json`.

También dibuja las tres cámaras y los cuatro perfiles. Tras un cambio visual querido, `--guardar` renueva la referencia.

`audit/grafico38.test.mjs` y `audit/ritmo38.test.mjs` comprueban sin navegador el sol, la luz a lo largo del día, el mojado y secado, la asignación de materiales, los perfiles y la resolución adaptable.

## Zona protegida

Se compararon uno a uno los 910.984 triángulos de la orilla de la Misericordia y del puente con la base. Posición y color coinciden, salvo:

1. 13.536 triángulos de copas y troncos poliédricos. Ahora los dibuja el arbolado instanciado en los mismos puntos y con el mismo radio.
2. El color de 29 triángulos de agua en el borde del mapa. Su posición no cambia. Antes el borde se teñía como si fuera orilla.

La firma nueva está en `audit/grafico38/protegida.json`. La antigua, `audit/urbano/protegida.json`, se conserva.

## Personas, vehículos, puertas y escaleras

En la simulación de 24 horas con 172 vecinos y 60 vehículos: ningún salto, ningún contacto, nadie parado sin causa, ningún vehículo perdido y ningún atasco. La L1 dio 3 vueltas, con 18 subidas y 18 bajadas. El muelle tuvo 3 entradas y 3 salidas.

Las escalinatas, los umbrales de puerta y los recorridos a pie pasan el validador urbano. El trabajo gráfico no toca red, colisiones ni navegación.

## Revisión visual

Las comparativas de `comparativas/` se abrieron y se miraron. Defectos encontrados así y corregidos: retícula en la espuma de los bajos, patrón de olas repetido, linternas del puente apagadas, imagen de día oscura, noche ilegible fuera de las farolas, bruma excesiva desde el aire y grano en las sombras.

La prueba automática no sustituye la revisión de Edgar.
