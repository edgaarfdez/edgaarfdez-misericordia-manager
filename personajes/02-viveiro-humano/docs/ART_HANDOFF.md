# Entrega gráfica

## Animaciones

- Esqueleto común de 40 huesos, igual que en la 1.0 (`../../01-movimiento-humano/docs/ESQUELETO.md`). Metros, Y arriba, frente +Z, 30 fotogramas por segundo.
- Siete cuerpos: hombre, mujer, robusto, mayor, mayora, adolescente y niño. No todos hacen todo: un mayor no esprinta y un niño no conduce. Cada clip dice qué cuerpos tiene.
- Las 230 nuevas: movimiento 60, gestos 43, vida cotidiana 36, posturas 33, culto 20, transporte 19 y deporte 19.
- Las versiones a izquierda y derecha se cuentan aparte solo cuando son necesarias, como el paso lateral. Los cambios de velocidad no se cuentan.
- El catálogo lleva por clip: identificador, familia, duración, ciclo, cuerpos, esqueleto, prioridad, contactos, eventos, variantes, procedencia, licencia, coste y estado de validación.

## Rostros

- 40 rostros y el protagonista, con 21 formas: párpados, cejas, boca, labios, nariz y mirada. Dientes, encías y lengua propios.
- Emociones mezcladas a partir de esas formas: 19, contenidas para que no sean una mueca.
- LOD1 de todos: 10.600–17.700 triángulos y 1–2,4 MB. El LOD0 solo se guarda del protagonista; los demás se generan con `fuente/caras.py`.
- Los rostros son inventados. No representan a nadie.
- La ropa sale de `assets/nueva-generacion/personas` (12 conjuntos), sin cambios.

## Sin contrastar con la Cofradía

Diez clips usan gestos genéricos porque no hay referencia comprobada. **No son la forma real de hacerlo** hasta que Edgar lo confirme:

`cortejo_adelante`, `cortejo_alto`, `cortejo_igualar`, `capuz_poner`, `capuz_quitar`, `ajustar_tunica`, `trono_izq_paso_izq`, `trono_izq_paso_der`, `trono_der_paso_izq`, `trono_der_paso_der`.

Las andas, bancos, coche y demás objetos del laboratorio son volúmenes neutros, no patrimonio. Ningún modelo patrimonial se ha modificado.
