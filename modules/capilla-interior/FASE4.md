# Interior de la fase 4 en el juego (provisional, pendiente de aprobación de Edgar)

- `modelos/capilla-fase4.bin`: GLB (meshopt + WebP), unos 510.000 triángulos, 119 mallas, 13,8 MB, unos 110 MB de texturas en GPU (estimado).
- `src/fase4.js` lo carga; `interior33.js` lo monta. Si falla la lectura, se usa el módulo anterior con sus tres GLB.
- `C4_Muros` cuelga de una malla de `groups.shell` para que lo recorte `tejados.js`. No colgarlo directamente del grupo: `world.js` recorre los hijos y espera `material`.
- De noche se usa emisión de los materiales, sin luces nuevas.
- Ajuste a la planta del juego: x −0,12 m, z +0,15 m; el grueso exterior de los muros se limita a ±4,30 / ±9,53 m.
- No incluye bóveda, cúpula ni ventanas altas: la vista se abre con la cubierta retirada.
- Los guiones de `tools/fase4-*` parten del maestro privado; sus rutas son del entorno de producción.
- Sin medir: FPS en tarjeta gráfica real y en móvil.
