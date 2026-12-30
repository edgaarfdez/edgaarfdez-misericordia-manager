# Operación Punto Cero · informe de entrega

30-12-2026 · Rama `claude/punto-cero-mapa`, abierta desde `claude/jugabilidad-viva` (e9433f0, la versión más avanzada al empezar). **No se ha fusionado con `main` ni con ninguna otra rama.** El juego recompilado es `Misericordia.html`.

## 1. Qué se ha hecho

| Zona | Cuadrículas | Cambio | Tipo |
|---|---|---|---|
| Aparcamiento del muelle | D5, D6 | 173 plazas leídas en la ortofoto con una sola raya entre plazas, 94 coches fijos, pretil, accesos y encuentro con la avenida | Reconstruido |
| Avenida de Cervantes y Praza de Abastos («pescadería») | D6, D7, E7 | Plataforma única de losa y adoquín en lugar del asfalto que cruzaba la explanada; magnolios, terrazas y mobiliario | Reconstruido |
| Escaleras y atrio de San Francisco | D7 | Tres tramos (13, 9 y 6 peldaños), rellano, balaustrada, muros de contención y jardín; antes un muro ciego cerraba la subida | Reconstruido |
| Ladera del Chamorro | H7, H8, G8 | Los planos verdes que flotaban sobre la calle bajan al terreno; suelo según la ortofoto; 137 árboles donde había esferas y conos | Reconstruido |
| Puente | D4, E4, E5 | Paso de peatones duplicado retirado y el bueno en su sitio, balaustres, báculos fuera del recorrido del coche | Mejorado |
| Entorno del supermercado y estación | B6, C6 | Murete real entre acera y aparcamiento, isleta y accesos pintados, plazas ocupadas | Mejorado |
| Plaza principal y Praza de Lugo | E6, H5 | Juntas y pavimento; en la Praza de Lugo, isleta central con losa, césped y bancos en su sitio | Mejorado |
| Casa del jugador | C1 | Galería, ventanas, balaustrada, cierre de finca y jardín según la casa real | Mejorado (trasera sin foto) |
| Colegio de Rúa Lodeiro | A7 | Valla blanca real, que no se puede atravesar | Mejorado |
| Aceras y bordillos de toda la villa | 26 cuadrículas | 1.436 cantos antiguos retirados (4,9 km), que cruzaban pasos y aceras; juntas cerradas y vados rematados | Mejorado |
| Líneas de calzada y plazas | 25 cuadrículas | Bordes, ejes y plazas sin las rayas dobles antiguas; pasos y líneas de detención que faltaban | Mejorado |
| Señales | 18 cuadrículas | 44 señales nuevas (36 de paso, 6 de ceda el paso, 2 de rotonda) y 10 postes apartados del paso | Mejorado |
| Escaparates y fachadas | Casco y ensanche | Carpintería, zócalo, toldo o persiana y género por local, en vez de cristales planos iguales | Mejorado |
| Muros y vallas falsos | A7, E8 | Retirados el muro que cruzaba las plazas de Nicolás Cora y las vallas inventadas del colegio | Corregido |

El detalle por cuadrícula está en `CUADRICULAS.md`, y el origen y la certeza de cada decisión en `FUENTES-Y-CERTEZAS.md`. `comparativas/` tiene 13 vistas de antes y ahora, siempre dentro del juego.

## 2. Comprobaciones sobre el juego entregado

| Prueba | Resultado |
|---|---|
| `npm test` | 247 de 247 |
| `npm run test:urbano` | 10 de 10 |
| `npm run test:grafico` | Sin fallos. Se renovó la imagen de referencia de la estación porque la vista cambia a propósito |
| A pie, `cero/prueba/recorrido.mjs` | 14 rutas completas (muelle, escaleras, atrio, puente entero, plaza, casa a capilla, ladera…) y 7 muros que no se atraviesan |
| En coche, misma prueba | 4 recorridos de 223 a 243 m sin golpes. Sin tráfico: solo mide el mapa |
| Puertas, `cero/prueba/puertas.mjs` | Se llega a las 160 puertas. Se entra y se sale en capilla, cine, farmacia, restaurante, tienda, bar, panadería, café y supermercado. Colegios y oficina están cerrados por horario o matrícula, como manda el juego |
| Guardado | Correcto al entrar en la capilla en una partida normal |
| Revisión visual | 181 capturas de las 47 cuadrículas con tierra, comparadas con las iniciales; más las 5 cuadrículas de las líneas corregidas al final |

La zona protegida de la Misericordia y el puente cambia solo en los objetos anotados en `audit/urbano/ambito.json` (`autorizado44`). La capilla no se ha tocado.

## 3. Rendimiento frente a la versión inicial

Tiempo de procesador del hilo principal, 22 vistas, dos pasadas alternas. **No hay gráfica en este entorno: los FPS reales no están medidos.**

| | Inicial | Ahora |
|---|---|---|
| Media por fotograma | 2,53 ms | 2,64 ms |
| Percentil 95 | 4,3 ms | 4,5 ms |
| Llamadas de dibujo | 119 | 122 |
| Triángulos | 608.000 | 617.000 |
| Arranque | 7,6 s | 8,5 s |
| Tamaño del HTML | 30,7 MB | 30,9 MB |

En una tanda anterior la diferencia fue de 0,3 ms. La vista que más sube es San Francisco a pie (2,4 → 2,9 ms). Todas siguen dentro de `audit/fluido/presupuesto.json`.

## 4. Pendiente

**Deficiente todavía**
- A6: la acera de la ribera cae hacia el agua y falta su muro; el puerto deportivo no tiene detalle.
- C8 y G8: aceras deformadas por el terreno.

**Por validar en la calle**
- Que «pescadería» sea la Praza de Abastos.
- Las 44 señales, los toldos y persianas de cada comercio y la altura de los árboles son provisionales.
- La valla del colegio procede de una imagen de 2013.
- La trasera de la casa del jugador no tiene foto.

**Sin hacer**
- Paseo del muelle: en las fuentes solo consta como proyecto.
- Edificios del casco sin foto propia; las calles estrechas quedan muy oscuras a mediodía.
- Bordillo amarillo del supermercado, semáforo en báculo del puente, y vallas y bolardos del patio de la estación.
- Prueba en un ordenador con gráfica y en móvil.
