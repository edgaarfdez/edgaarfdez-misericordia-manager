# 0.50 · Interfaz de simulación de vida

2 de enero de 2027. Rama `claude/interfaz-simulador-vida`, sobre `main` 08ea3cd (0.49 con 0.47). Restauración: `backup/main-antes-interfaz-050`.

## Qué cambia

- **Una sola interfaz para las dos vistas.** En gestión enseña retrato, estado, dinero, hora, velocidad, acción en curso, cola y la galería de paneles. A pie se queda en retrato, hora y «Menú de vida» (Tab). `V` cambia de vista; el trayecto y la cola siguen.
- **Cola de acciones.** Hasta ocho. El protagonista va andando, hace cada una y pasa a la siguiente. Se cancelan una a una.
- **Menús contextuales** junto al puntero: personas, tu coche y otros vehículos, comercios, vivienda, capilla, sedes, suelo y el propio protagonista. Lo que no se puede hacer aparece apagado y dice por qué (horario, distancia, confianza, dinero).
- **Paneles:** perfil, familia, relaciones, inventario, vivienda, trabajo y economía, agenda, actividades y avisos.
- **Despacho de la Cofradía:** todos los asuntos de gestión que ya existían, reunidos en una ventana con índice.
- **Portada:** Continuar, Nueva, Cargar, Configuración, Controles y Salir, sobre cinco planos de Viveiro dibujados por el motor.
- **Retratos** del protagonista y la familia tomados por el motor: cambian con su aspecto.
- Panel claro de día y oscuro de noche, o fijo desde Configuración.

El protagonista no envejece y las necesidades son informativas: no obligan a nada.

## Identidad

Parte de las galerías de madera blanca de Viveiro: marco, vidrio y reflejo en diagonal. El granate queda reservado a la Cofradía. Letras Grenze y Figtree (licencia OFL, incluida), recortadas e incrustadas. No se ha copiado arte, iconos ni textos de Los Sims.

## Pruebas sobre el HTML entregado

| Prueba | Resultado |
|---|---|
| `npm test` | 46, 182 y 46; sin fallos |
| `npm run test:urbano` | 10 de 10 |
| `interfaz50/prueba/jugar.mjs` (interfaz completa, con ratón y teclado) | 112 de 112 |
| `interfaz50/prueba/medidas.mjs` (seis tamaños, de 1920 × 1080 a 390 × 844) | sin solapes ni textos cortados |
| `salto/prueba/partida.mjs` (casa, coche, museo, guardar y recargar) | 29 de 29 |
| `acciones46/prueba/jugar.mjs` | 56 de 56; 74 de 74 animaciones |
| `viva/navegador.mjs` (procesión completa) | termina y se liquida bien |
| `npm run test:grafico` | 39 encuadres y 4 perfiles, sin fallos |

Todo en navegador real, sin tarjeta gráfica. Las pruebas de tamaños y de animaciones se hicieron en la compilación inmediatamente anterior; después solo cambió cuándo se piden los retratos. Los guiones antiguos `audit/fluido/humo` y `perfil`, `audit/hiper/real`, `audit/mise41` y `audit/viveiro-humano/tercera` se adaptaron al nuevo «Nueva partida», pero no se han vuelto a pasar.

## Rendimiento

CPU del hilo principal por fotograma, mismo guion, sin dibujar (`humanidad48/prueba/mide48.mjs`):

| Lugar | 0.49 (3 pasadas) | 0.50 (2 pasadas) |
|---|---|---|
| Gestión, plaza cerca | 2,8 ms | 2,9 a 3,7 ms |
| Gestión, plaza | 3,7 a 3,8 ms | 3,9 ms |
| Gestión, casco | 3,4 a 3,6 ms | 3,7 a 4,0 ms |
| A pie, plaza | 4,2 a 4,4 ms | 4,2 a 4,6 ms |
| A pie, calle | 5,0 a 5,3 ms | 5,0 a 5,4 ms |
| A pie, capilla | 2,8 ms | 3,0 ms |

Llamadas de dibujo, triángulos y memoria, iguales. El coste añadido es de unas décimas de milisegundo. El HTML sube de 89,9 a 90,1 millones de bytes y el arranque no cambia (unos 9,8 s en esta máquina).

## Errores encontrados y corregidos

- Heredado: entrar en casa desde gestión podía quedarse esperando; comparaba nodos por objeto y no por identificador.
- Heredado: la tesorería escribía «-0 €».
- Heredado: al tocar a una persona entre varias, el punto devuelto podía ser el de otra.
- Propios, vistos en la revisión: portada en negro al volver de la partida, menú «—» al tocar a quien desfila, retratos que no llegaban si el panel se abría pronto y despacho que rozaba la barra superior.

## Limitaciones

- **Sin medir en una gráfica real, un teléfono ni con mando.** Aquí el dibujo es por programa.
- Los textos y formularios de la gestión son los que había: se han reordenado y vestido, no reescrito. Algunos solo están en castellano.
- Las teclas se consultan, pero no se pueden cambiar.
- «Salir» guarda y cierra; si el navegador no permite cerrar la pestaña, lo dice.
- En casa, a pie, la tarea de la cola acaba cuando el jugador usa el mueble.
- La portada enseña la villa sin gente a pie.
- Durante una procesión el tráfico sigue cruzando la comitiva (anterior a 0.49).
- Los sonidos son los que ya existían; la interfaz no estrena ninguno.

Comparativas y pantallas en `evidencias/`.
