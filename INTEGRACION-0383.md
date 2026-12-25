# Consolidación 0.38.3-alpha.1 · 25 de diciembre de 2026

HTML: `Misericordia.html`, 37.655.002 bytes, SHA-256 `fd51d984a3c8805afba8e3eb489341ed3a8f321dc6eea2fafe1a208fb8d850ed`.

Rama `claude/consolidacion-0383`, desde `integracion/maestra-astra-claude` (8927320). **Alfa. Sin fusionar con main ni develop.** Requiere la aprobación de Edgar para ser la referencia.

**No está en GitHub:** el repositorio es público (`visibility: public`, se abre sin sesión) y Edgar pidió no publicar en repositorios públicos. La rama se entrega como `consolidacion-0383.bundle`. Todas las ramas anteriores ya eran visibles para cualquiera.

## Base

`npm run build` sobre 8927320 reproduce el SHA-256 del informe (`3e4492ae…da5602`, 34.112.504 bytes) también con Node 22.24.

## Qué se ha unido

| Origen | Qué entra | Conflictos |
|---|---|---|
| `integracion/maestra-astra-claude` | Todo: gestión, IA, tráfico, rasante, gráficos, fase II | Base |
| `claude/assets/viveiro-humano` | Protagonista con rostro, saltar (Espacio), agacharse (X), gestos (G), sentarse (E), más posturas en vecinos. Trae las 373 animaciones | Solo el HTML compilado; se recompila |
| `claude/assets-nueva-generacion` | **Ahora se ven:** turismo, furgoneta y moto modelados en lugar de cajas | Ninguno |
| `claude/assets/infraestructura-viaria` | **Ahora se ven:** 4 semáforos en el cruce del puente, 7 farolas, 6 contenedores y 7 registros | Se retira el poste genérico |

Las demás ramas gráficas de Claude y las de Astra ya estaban contenidas en la base. Fuera a propósito: San Juan y Magdalena v1 (rechazada), `patrimonio/ecce-homo-clemencia`, `interiores/01-*` y `correccion-acceso-0141` (antiguas), y las ramas de skills.

## Cambios de código

- `vehiculos43/`: empaquetador, datos (427 KB) y dibujo de flota y mobiliario. Los maestros no se tocan. Cada modelo se ajusta al ancho, largo y alto que ya usaba `trafico35`: rutas, plazas E1–E75 y distancias no cambian.
- `figuras35.js`, `escena35.js`, `calle34.js`, `urban.js`, `world.js`: enganches mínimos. Conservan su dibujo anterior bomberos (carrozado propio), ciclomotor, bicicleta y el microbús de la L1: el autobús modelado mide 10,5 m y el del juego 5,8 m.
- `fase2/estribo43.mjs`: faltaban unos 7 m de acera en el estribo este, lado de poniente.
- `calle34.js`: sin público dentro del arco de la Porta.
- Ningún módulo de simulación, gestión o guardado cambia.

## Pruebas (evidencia en `audit/evidencia0383/`)

| Prueba | Resultado |
|---|---|
| `npm test` | 160 de 160, más 6 de rasante y consolidación |
| `npm run test:urbano` | 10 de 10. Dos cambios declarados con su firma exacta: poste retirado (−30 triángulos) y acera nueva (+52) |
| `npm run test:grafico` | Completa, sin fallos ni referencias renovadas |
| Semana de juego a paso de 50 ms | 7 días, 7 guardados y recargas, 0 saltos, 0 contactos, 0 atascos, parada máxima 8,3 s. Una sola semilla |
| Recorridos a pie de la fase II | 33 de 33 tramos (puente, paso inferior, villa) |
| Cuerpo en tercera persona | 16 de 16 |
| Partida de 0.38.2 abierta en 0.38.3 | Continúa: semana, 600 socios y `hermandad.v=1`. Recarga correcta. Una segunda pestaña abre el menú; no se probaron escrituras simultáneas |
| `npm run medir` | Dentro del presupuesto. Paseo a pie: 7,21 → 7,26 ms de CPU |

Todo en Chrome con render por software. **Sin probar:** fotogramas por segundo en tarjeta gráfica real, móvil, mando y pantalla táctil.

### Rasante del puente

Error de interpolación en 196 tramos: P95 0,5 cm, máximo 1,4 cm. Frente a la malla dibujada, el centro queda a 1,4 cm como máximo. En el estribo este los vecinos flotaban o se hundían hasta 25 cm; tras añadir la acera, el peor punto medido en el tramo es 5 cm.

### Gálibo de la Porta de Carlos V (luz 2,90 m, clave 3,88 m)

| Volumen | Resultado |
|---|---|
| Cortejo y andas actuales del juego | Pasan |
| Trono de la Clemencia a hombros, sin imágenes | Pasa, 45 cm por lado |
| Trono del Ecce-Homo a hombros, cuerpo y fanales | Pasa justo: 28 cm por lado y 10 cm sobre los fanales |
| Ecce-Homo a hombros con la columna mayor (4,67 m) | **No pasa** |
| Ecce-Homo con una fila de portadores por fuera a cada lado | **No pasa** |

Medidas estimadas en fotos y hombro supuesto a 1,45 m. Hace falta una medida real del trono y saber si alguna procesión cruza la Porta.

### Capilla (por software; solo comparativo)

Peor fotograma: 10,7 s en la primera apertura, 2,1 s en la segunda. La primera apertura sigue siendo el tirón mayor del juego. Astra: preparar sombreadores y geometría antes de abrir.

## Recursos provisionales y pendientes

| Recurso | Estado |
|---|---|
| Turismo, furgoneta, moto, protagonista | Integrados. Falta el visto bueno artístico |
| Tres de las cuatro cabezas de semáforo del puente | Posición provisional (certeza C) |
| Segundo cruce con semáforos (SF02) | No integrado: posiciones sin verificar y sin fase en la simulación |
| 68 piezas urbanas, 40 rostros, 12 conjuntos | En el repositorio, sin colocar |
| Autobús modelado de 10,5 m | Sin usar hasta ampliar carriles y dársenas |
| 10 gestos de la Cofradía sin referencia | En la biblioteca; pendientes de Edgar |
| Ecce-Homo v4, Clemencia v5, tronos, corona, túnicas | No integrados: «no integrar todavía», sin prueba en el trono ni en el juego |
| San Juan y Magdalena v3, capilla fases 1–4, vestimenta de la Clemencia | Solo se entregaron en chats anteriores. No están en el repositorio ni en la carpeta `MISERICORDIA CLAUDE` del Mac, revisada por nombre el 25-12 |
| Maestro de la Clemencia | En esa carpeta (`01_imagenes/clemencia/maestro`), fuera de GitHub. Sigue faltando `ecce-homo-v4.blend` |

## Auditoría preliminar del exterior

Medido sobre las huellas del modelo o visto a pie (`auditoria-exterior.jpg`, `auditoria-bordes.jpg`).

1. **Rúa Pastor Díaz:** 3,9 m de mediana entre fachadas y 2,6 m en el punto más estrecho. Las calzadas de las calles peatonales llevan un ancho genérico de 4 m, no medido. Zócalos y pilastras salientes la cierran aún más. Contrastar con el Catastro antes de mover nada.
2. **Otras calles estrechas del casco:** Pedro Fernández 2,5 m, Vicente Cociña 2,6 m, García Junceda 2,8 m, Alfolíes 2,8 m. Misma comprobación.
3. **Bajos comerciales:** escaparates iguales, lisos y sin interior, repetidos en casi todas las calles. Es el defecto más visible a pie.
4. **Rótulos:** 155 comercios con el nombre de OpenStreetMap. Las cadenas ya salen con rótulo genérico; el resto conserva el nombre real, a veces de personas. Faltan nombres ficticios.
5. **Muros:** la textura de grietas y poros se repite a escala excesiva de cerca.
6. **Límites del mapa:** al norte, este y sur la villa termina en el horizonte de fondo, borroso y sin transición. Hay una franja clara entre los dos.
7. **Calles del casco oscuras** a mediodía de invierno por la sombra; de noche faltan farolas documentadas.
8. **Rendimiento:** la primera apertura de la capilla y la travesía rápida (pico de 87 ms de CPU) son los puntos débiles.

## Errores conocidos

- Los vecinos lejanos, el motorista y el ciclomotor siguen siendo figuras simples junto a coches modelados.
- La puerta del coche al aparcar se dibuja como una placa superpuesta.
- Siguen abiertas las incidencias de `KNOWN_BUGS.md` sobre muelle, L1 y nodos sin salida.

## Recuperar y continuar

```sh
git clone https://github.com/edgaarfdez/edgaarfdez-misericordia-manager && cd edgaarfdez-misericordia-manager
git fetch ../consolidacion-0383.bundle claude/consolidacion-0383:claude/consolidacion-0383
git switch claude/consolidacion-0383 && npm ci && npm run build && npm test
```

Volver atrás: `git switch integracion/maestra-astra-claude`. Antes de cambiar de HTML, exportar la partida en JSON.

**Siguiente sesión, en este orden:** repositorio en privado y subir la rama; prueba de Edgar en su equipo; nombres ficticios de comercios; Pastor Díaz contra el Catastro; bajos comerciales.
