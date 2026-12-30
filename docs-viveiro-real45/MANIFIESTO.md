# Archivos modificados e integración

## Nuevos
`capilla45/` (portalón, techo, física, pruebas) y `viveiro45/` (paisaje, límites, Abaixo, ribera, avenida, fachadas, nivelación y sus generadores en `fuente/`).

## Compartidos tocados

| Archivo | Cambio |
|---|---|
| `world.js` | Crea la capilla física, su paso por fotograma y el descarte del interior |
| `interior33.js`, `model.js`, `mobiliario35.js` | Baja de la puerta intermedia; el interior depende del portalón |
| `mundo393/libre.js`, `lugares.mjs` | Acción del portalón, 24 h para el presidente, aviso de límite |
| `mise41/puntos.json` | Punto de la capilla en el portalón derecho |
| `mise41/suelo41.js`, `fase2/suelo42.js`, `real/aceras40.js` | Subdivisión más fina (sin grietas) y bordillo amarillo |
| `urban.js` | Paisaje y lotes nuevos |
| `vehiculos43/infra43.js`, `cero/muelle44.js` | Báculo y dos señales |
| `grafico/global.js` | Rebote de luz **solo** en el rectángulo del casco y de día |
| `rescate44/calle44.js` | Una condición: no repetir faroles ni tapas ya documentados |
| `calles.mjs`, `pasos32.json`, `banda33.json` | Nivelación y red peatonal |
| `fachadas_doc.js` | Suma `viveiro45/fachadas45.json` |
| `build.mjs` | Bloque privado de la cúpula y opción `--publico` |

El parche completo de estos archivos está en `parche-compartidos.patch` (sobre `c0fb7fe`).

## Conflictos con Salto Generacional
Unión simulada con `eec70b4`, sin tocar su rama. Cinco archivos chocan y todos se resuelven **conservando las dos partes**:

| Archivo | Cómo |
|---|---|
| `mundo393/libre.js` | Las dos listas de `import`; su índice de destinos y `const limite45=avisoLimite(noticia)`; en `entrar`, primero la salida anticipada de la capilla y después su comprobación de `motivo` |
| `mundo393/lugares.mjs` | Ellos trasladan `acceso()`. Añadir en su nueva posición la primera línea: `if(l.uso==='capilla')return ''` |
| `build.mjs` | Las dos líneas de bloques, una detrás de otra |
| `audit/urbano/urbano.test.mjs` | Las dos excepciones. La suya es `autorizado45`; esta, `autorizado45_viveiro` |
| `audit/grafico38/world-cambios.json` | Si choca, regenerar con `node audit/grafico38/contrato.mjs` |

**A vigilar tras la unión:** su portón de la vivienda y mi pavimento cambian el mismo objeto protegido, `zona41/Orilla_Misericordia`. Hay que recalcular su huella con las dos obras juntas.

## Volver atrás
`git revert -m 1` de la unión, o usar `c0fb7fe`.
