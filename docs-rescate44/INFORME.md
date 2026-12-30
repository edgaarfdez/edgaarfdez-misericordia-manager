# Rescate artístico 0.44 · 30 de diciembre de 2026

> **Actualización 30-12-2026 (fusión a `main`).** A `main` entran solo los commits de arte, sobre Punto Cero, **sin** `990fc65` ni `dec7925` de Astra 2. El texto siguiente describe la rama antes de fusionar.

Rama `claude/viveiro-real-rescate-artistico`. Parte de `astra2/integracion-tecnica-mapa-3012` en `dec7925`. Sin fusionar. `main` y las ramas de Astra no se han tocado. `world.js` es idéntico al de Astra 2.

## Auditoría de ramas

- 47 ramas. Solo cuatro tienen commits que no están en `main`: `astra/0394-inteligencia-estabilidad` (4), `claude/hiperrendimiento` (3), `claude/jugabilidad-viva` (11) y `astra2/integracion-tecnica-mapa-3012` (13). La última contiene a las otras tres. Partir de ella recupera todo.
- `claude/assets/capilla-misericordia-ultrarealista`, `claude/consolidacion-0383` y `claude/039-fluidez-total` ya están dentro de `main`.
- El material artístico perdido no estaba en ramas olvidadas: estaba en `main`, sin usar. Los 40 rostros, 12 conjuntos de ropa y 68 piezas urbanas de «Nueva Generación» no aparecían en la partida.
- 637 archivos gráficos del historial no están en la base. Son capturas antiguas, versiones rechazadas y texturas con fotografías retiradas por licencia. No se recuperan.

## Qué cambia al jugar

| Cambio | Detalle |
|---|---|
| Vecinos con rostro | 16 personas (16 rostros, 11 conjuntos). Sustituyen al cuerpo ligero a menos de 16 m, con el mismo clip, fase y color de ropa |
| Público y visitantes de iglesias | Usaban figuras de la 0.33. A pie se dibujan con cuerpo articulado. Siguen con figura antigua los portadores, la banda y la cruz guía |
| Kit urbano | 3.242 piezas de 14 tipos en la villa: 319 faroles que alumbran, 435 jardineras, chimeneas, antenas, porteros, registros, pizarras, barriles, macetas |
| Escaparates | Fondo con género, ropa o barra, y muestra junto a la luna. Antes, un plano beige |
| Piedra y enfoscado | Grano de 14 mm a unos 6 mm. Sin fisuras en todos los paños. Granito de la villa menos ocre. Aluminio sin coqueras |
| Luz | Las calles estrechas dejan de quedar casi negras a mediodía |

## Qué es provisional

- **Todo el kit urbano tiene certeza C.** Es ambientación con reglas (`rescate44/fuente/colocar.mjs`), no un levantamiento. La posición de los faroles no está contrastada con fotografías.
- El interior de las tiendas es genérico. No representa ningún comercio real.
- No se ha cambiado ningún volumen, hueco ni fachada. No hay edificios nuevos.
- En la orilla de la Misericordia no se ha colocado ninguna pieza. Sí le afectan el grano de la piedra y la luz, que son comunes a todo el juego.

## Pruebas

| Prueba | Resultado |
|---|---|
| `npm test`, primeros dos bloques | 44/44 y 181/182. El fallo «Desvío antes de formar» ya existía en `dec7925` |
| Tercer bloque y `astra2.test.mjs` | 27/27, ejecutado aparte: el fallo anterior impide que `npm test` llegue a él |
| `npm run test:urbano` | 10/10 |
| `npm run test:grafico` | Sin fallos |
| Capturas antes/después | 13 vistas a pie, 11 de día y 2 de noche, en `comparativas/` |

CPU por fotograma, mediana, sin dibujar (Node + Chrome, sin tarjeta gráfica):

| Lugar | Antes | Ahora | Llamadas | Miles de triángulos |
|---|---|---|---|---|
| Rúa María Sarmiento | 3,0 ms | 3,4 ms | 118 → 205 | 911 → 1.392 |
| Praza Maior | 3,6 ms | 3,7 ms | 311 → 350 | 1.395 → 1.627 |
| Pastor Díaz | 4,5 ms | 4,3 ms | 308 → 383 | 1.702 → 1.987 |

**No se han medido FPS, GPU ni memoria de vídeo.** El HTML pasa de 30,7 a 38,1 MB.

## Pendiente

- Medir en un equipo real (Astra 1). Cada cara ocupa unos 7 MB de vídeo cuando aparece por primera vez.
- El casco **no está terminado**: suelo de tierra junto a Concepcionistas, peldaños que sobresalen en la calle, y 49 edificios C y 9 D sin foto de fachada.
- Portadores, banda y cruz guía con cuerpo articulado. Personas sentadas en bancos y terrazas, también.
- Las personas de 62 a 64 años pueden salir sin canas de cerca.
- El Museo de la Misericordia no se ha empezado: espera al cierre del casco.

## Herramientas usadas

Git, Node 22, esbuild, three.js r180, sharp, Chrome sin gráfica con Playwright (capturas, pruebas y medición de CPU) y la skill `game-detail-bar` como criterio de acabado. No se han usado Blender (no está instalado en este entorno), Unreal, QGIS ni el ordenador de Edgar.
