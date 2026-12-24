# Cómo medir

## En tu ordenador

1. Abre `Misericordia.html` y entra en la partida.
2. En **Capas**, pulsa **Prueba de rendimiento · unos 4 minutos** y no toques nada.
3. Descarga el JSON y envíalo.

Recorre los diez lugares en isométrica y a pie, además de panorámica, noche, lluvia y travesía. No guarda la partida mientras corre; al terminar, **Volver al juego** la recupera.

**F3** abre el panel: FPS, 1 % bajo, P95, P99, CPU, GPU, llamadas, triángulos, memoria, vecinos por nivel y tiempo por sistema. **Grabar** registra la sesión fotograma a fotograma, con la posición, para localizar una caída; se exporta a JSON o CSV. Cerrado, no mide.

## Sin GPU

| Orden | Qué hace |
|---|---|
| `npm run medir` | CPU, llamadas, triángulos y subidas en 22 vistas, más presupuesto |
| `node audit/fluido/tirones.mjs juego.html` | Peores fotogramas de la travesía y su causa |
| `node audit/fluido/multitud.mjs juego.html 150,300,600` | Coste según la población |
| `node audit/fluido/memoria.mjs juego.html` | Memoria viva y geometría |
| `node audit/fluido/sobredibujo.mjs juego.html` | Capas sombreadas por píxel |
| `node audit/fluido/larga.mjs juego.html 60` | Sesión larga acelerada |
| `node audit/fluido/perfil.mjs juego-sin-minificar.html travesia` | Funciones que más consumen |
| `node audit/fluido/comparar.mjs capturar juego.html carpeta` y `comparar A B` | Diferencia de imagen píxel a píxel |

Requieren Chrome y Playwright global. `GPU=1` usa la gráfica del equipo. Las mismas vistas están en `fluido/escenarios.mjs`.
