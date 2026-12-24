# Auditoría de la infraestructura viaria de Viveiro

24-12-2026.

## Cobertura

De las 64 cuadrículas: 26 auditadas por completo, 13 en parte, 6 pendientes por falta de ortofoto y 19 sin calles (ría o monte).

- Pendientes: A1, A2, A3, B1, B2, B3. Incluyen la capilla y su entorno inmediato.
- Parciales: B7 (36 %), B8 (9 %), C1 (61 %), C2 (60 %), C3 (59 %), C6 (61 %), C7 (56 %), C8 (52 %), D4 (88 %), D5 (87 %), E4 (23 %), E5 (10 %), F5 (76 %).

El control de permisos de la sesión bloqueó la descarga antes de terminar. Faltan 11 de 30 hojas; cuatro zonas del noreste se cubren con recortes que ya estaban en el repositorio.

## Resultado

| Elemento | Cantidad | Certeza |
|---|---|---|
| Pasos de peatones | 34 | A 23 · B 10 · C 1 |
| Sendas peatonales pintadas | 3 | A 3 |
| Plazas de aparcamiento | 673 | A 209 · B 462 · C 2 |
| Líneas de detención y de ceda | 31 | A 22 · B 9 |
| Flechas, triángulos y STOP pintados | 45 | A 34 · B 11 |
| Zonas cebreadas | 29 | A 26 · B 3 |
| Cruces con semáforo | 2 | existencia A; posición de los postes B y C |
| Farolas nuevas | 24 | A |
| Contenedores y registros | 17 | A 2 · B 13 · C 2 |
| Señales verticales propuestas, sin colocar | 81 | C |

### Plazas por zona

| Zona | A | B | C |
|---|---|---|---|
| muelle | 28 | 194 |  |
| lateral-estacion | 18 |  |  |
| estacion | 13 |  |  |
| cruz-roja | 24 | 1 |  |
| avenida-ria | 1 | 48 |  |
| noriega-varela | 1 | 43 | 2 |
| praza-de-lugo | 5 | 11 |  |
| praza-de-lannion | 6 | 27 |  |
| garcia-doriga |  | 10 |  |
| nicolas-cora | 13 |  |  |
| benito-galceran | 11 |  |  |
| cervantes | 4 | 13 |  |
| jesus-noya |  | 17 |  |
| rego-das-flores | 9 | 33 |  |
| ramon-canosa | 7 | 17 |  |
| lodeiro-comercial |  | 36 |  |
| supermercado | 69 | 12 |  |

## Pasos que dibuja hoy el juego

Son 29: 13 se sustituyen por el paso real, **10 no aparecen en la ortofoto**, 5 no se han podido comprobar y uno es en realidad una zona cebreada.

| Id | Cuadrícula | x, z | Origen | Dictamen |
|---|---|---|---|---|
| J01 | C1 | -60.06, 5.6 | entorno291.js | sustituir por PP01 (desplazado 1.1 m) |
| J02 | A3 | 192.79, 89.52 | viario20.json | sin comprobar: falta la hoja |
| J03 | B3 | 95.68, 134.56 | viario20.json | sin comprobar: falta la hoja |
| J04 | C3 | 26.98, 184.0 | viario20.json | sustituir por PP03 (desplazado 2.9 m) |
| J05 | D3 | -12.0, 225.0 | viario20.json | no aparece en la ortofoto |
| J06 | D3 | -34.0, 255.0 | viario20.json | no aparece en la ortofoto |
| J07 | D4 | -58.37, 302.62 | viario20.json | sustituir por PP05 (desplazado 6.0 m) |
| J08 | H5 | -317.02, 572.32 | viario20.json | sustituir por PP12 (desplazado 1.5 m) |
| J09 | H5 | -322.1, 582.52 | viario20.json | sustituir por PP13 (desplazado 0.4 m) |
| J10 | E5 | -89.0, 512.7 | viario20.json | sin comprobar: falta la hoja |
| J11 | H5 | -307.93, 603.29 | viario20.json | es un cebreado: sustituir por CB12 |
| J12 | H5 | -300.71, 610.17 | viario20.json | sustituir por PP14 (desplazado 0.4 m) |
| J13 | D6 | 57.12, 520.39 | viario20.json | sustituir por PP09 (desplazado 1.0 m) |
| J14 | B6 | 228.58, 519.67 | este27.json · lodeiro28.json | sustituir por PP36 (desplazado 9.3 m) |
| J15 | A8 | 401.36, 587.45 | este27.json · lodeiro28.json | sustituir por PP31 (desplazado 1.3 m) |
| J16 | D8 | 106.46, 717.02 | este27.json · lodeiro28.json | no aparece en la ortofoto |
| J17 | D8 | 174.08, 695.07 | este27.json · lodeiro28.json | sustituir por PP25 (desplazado 1.6 m) |
| J18 | C8 | 244.81, 676.02 | este27.json · lodeiro28.json | sin comprobar: falta la hoja |
| J19 | D8 | 173.92, 705.33 | este27.json · lodeiro28.json | sustituir por PP27 (desplazado 1.0 m) |
| J20 | B8 | 376.38, 656.26 | este27.json · lodeiro28.json | sin comprobar: falta la hoja |
| J21 | E8 | 70.84, 799.95 | este27.json · lodeiro28.json | no aparece en la ortofoto |
| J22 | A8 | 451.8, 659.96 | este27.json · lodeiro28.json | sustituir por PP33 (desplazado 2.0 m) |
| J23 | D1 | -109.67, 23.07 | entorno291.js | sustituir por PP02 (desplazado 0.5 m) |
| J24 | D6 | 9.0, 503.7 | luz37.js · pasos37.mjs | no aparece en la ortofoto |
| J25 | D6 | 26.0, 503.7 | luz37.js · pasos37.mjs | no aparece en la ortofoto |
| J26 | D6 | 43.0, 504.0 | luz37.js · pasos37.mjs | no aparece en la ortofoto |
| J27 | D6 | 61.0, 508.7 | luz37.js · pasos37.mjs | no aparece en la ortofoto |
| J28 | D6 | 79.0, 515.0 | luz37.js · pasos37.mjs | no aparece en la ortofoto |
| J29 | D6 | 97.0, 521.0 | luz37.js · pasos37.mjs | no aparece en la ortofoto |

## Problemas de geometría encontrados

- **Carriles de aparcamiento sin calzada.** 120 zonas (1953 m²) son calzada, aparcamiento o paso y el juego las dibuja como acera. Afecta sobre todo a Rego das Flores, Cervantes, García Dóriga, Praza de Lugo y Ramón Canosa. Propuesta en `catalogo/propuesta_calzada.json`.
- **Estación de autobuses.** El juego pone césped donde hay plazas, una plaza PMR y zonas amarillas. Las dos isletas elevadas de la glorieta son pintura en la realidad.
- **Muelle.** Los pasillos y las isletas del juego encajan con las filas reales. Faltaba la mayoría de las plazas.
- **Paso del puente.** Estaba 6 m más cerca del puente de lo que muestra la ortofoto. Se corrige con la pintura nueva, sin tocar el puente.

La ortofoto no lleva fecha de vuelo en la imagen: un cambio reciente en la calle no se vería.

## STOP

Se leen dos «STOP» pintados en la ortofoto. Uno está en Ramón Canosa (`ST02`, A7). El otro queda unos metros fuera del límite oeste del mapa. No se ha añadido ninguno más.

## Validación

| Prueba | Resultado | Detalle |
|---|---|---|
| Identificadores únicos | correcto | 1059 identificadores; repetidos: [] |
| Campos obligatorios | correcto | celda, certeza, fuente y coordenadas en todos los elementos |
| UTM y juego concuerdan | correcto | diferencia máxima 0.7 cm |
| Las 64 cuadrículas constan | correcto | {'pendiente: falta ortofoto': 6, 'sin viario': 19, 'auditada': 26, 'parcial': 13} |
| Plazas sin solape | correcto | 0 parejas con más del 12 % de solape: [] |
| Pasos de peatones sin duplicar | correcto | 34 pasos; solapes: [] |
| Ninguna plaza ocupa un paso | correcto | [] |
| Franjas paralelas al tráfico y paso transversal | correcto | ángulo menor de 55° en: [] |
| Marcas asociadas a un carril | correcto | sin vía a menos de 14 m: [] |
| Los dos extremos de cada paso llegan a acera en el juego | aviso | 31 de 34; revisar ['PP10', 'PP15', 'PP17'] |
| Plazas con vía de acceso | correcto | 673 de 673; sin vía cercana en el juego: {} |
| Ninguna señal sin verificar se instancia | correcto | 81 propuestas, todas con instanciar=false |
| GLB reimportados | correcto | 120 archivos, 2.7 MB, 23428 triángulos de marcas; [] |
| Niveles de detalle decrecientes | correcto | [] |
| Luces separadas por cabeza | correcto | cada estado tiene su nodo emisivo |
| Apoyo sobre el suelo que dibuja el juego | correcto | 12680 de 12746 muestras apoyadas (−0,5 a +6 cm). Las 66 restantes, máximo 17 cm, junto a bordillos |
| Semáforos visibles desde el carril y la acera opuesta | correcto | 20 de 20 líneas de visión libres; [] |

Revisión visual: toda la digitalización se superpuso a la ortofoto y se corrigió. Hay ocho láminas en `comparativas/` con la ortofoto, el juego actual y el juego con la capa. No se ha comprobado nada a pie de calle.

## Modelos

Señales, semáforos, farolas y mobiliario siguen formas normalizadas. **No reproducen la pieza concreta de Viveiro**: no hay fotografías de detalle con licencia comprobada. La altura de farolas y contenedores está por verificar.

## Fuentes

- Ortofoto PNOA máxima actualidad, © Instituto Geográfico Nacional, CC BY 4.0 scne.es. Consultada el 24-12-2026 a 0,15 m por píxel, más los recortes de las comparativas 0.27.0 y 0.28.0 del repositorio.
- © colaboradores de OpenStreetMap, ODbL 1.0: vías, semáforos, bancos, farolas y fuentes ya incluidos en `city.json`, y las etiquetas del nodo 1227767482.
- Terreno: el del proyecto (IGN, CC BY 4.0).
