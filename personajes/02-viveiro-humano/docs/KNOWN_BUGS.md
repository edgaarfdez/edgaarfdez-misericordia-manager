# Fallos conocidos

## Animaciones con reserva

Se pueden usar, pero una medida se sale del margen de `fuente/catalogo2.py`. Medidas del peor cuerpo.

| Clip | Qué falla |
|---|---|
| `lateral_izq` | pies: deslizan 56 mm/s en mujer, mayora, adolescente |
| `lateral_der` | pies: deslizan 56 mm/s en mujer, mayora, adolescente |
| `diagonal_izq` | ciclo: cierra con 5,5° de diferencia en hombre, mujer, robusto, mayor, adolescente |
| `diagonal_der` | ciclo: cierra con 5,0° de diferencia en hombre, mujer, robusto, mayor, adolescente |
| `agacharse` | pies: deslizan 82 mm/s |
| `incorporarse_agachado` | pies: deslizan 85 mm/s |
| `saltar_adelante` | pies: deslizan 62 mm/s en hombre, robusto |
| `saltar_corriendo` | pies: deslizan 94 mm/s en mujer, robusto, adolescente, nino |
| `salto_aterriza` | pies: deslizan 84 mm/s en mujer, adolescente |
| `aterrizar_fuerte` | pies: deslizan 67 mm/s |
| `correr_giro_izq` | pies: deslizan 66 mm/s en hombre, robusto |
| `bajar_escaleras_rapido` | pies: deslizan 60 mm/s en hombre, mujer, robusto, adolescente |
| `bajar_escaleras_pasamanos` | pies: deslizan 53 mm/s en hombre, mujer, robusto, mayora |
| `levantarse_suelo` | pies: deslizan 623 mm/s; rodilla: 152° |
| `rascarse_cabeza` | codo: 160° |
| `colocarse_pelo` | codo: 152° en hombre, mujer, robusto, mayora, adolescente, nino |
| `sentado_suelo` | rodilla: se sale 60 mm de su plano |
| `sentarse_suelo` | pies: deslizan 91 mm/s; rodilla: se sale 60 mm de su plano |
| `levantarse_de_suelo` | pies: deslizan 100 mm/s; rodilla: se sale 60 mm de su plano |
| `preocupado` | codo: 166° |
| `mano_a_la_cabeza` | codo: 163° |
| `estudiar` | codo: 155° |
| `fregar_suelo` | ciclo: cierra con 7,8° de diferencia en mayora |
| `abrir_ventana` | codo: 157° en mujer, mayora, adolescente |
| `ponerse_chaqueta` | codo: 157° |
| `pasajero_nino` | pies: deslizan 312 mm/s en adolescente |
| `futbol_saque_banda` | codo: 164° |
| `futbol_celebrar_gol` | ciclo: cierra con 7,0° de diferencia |
| `flexiones` | pies: deslizan 57 mm/s en hombre, robusto |
| `estirar_lateral` | codo: 151° en hombre, robusto |
| `bailar_twist` | pies: deslizan 178 mm/s en hombre, mujer, robusto, adolescente |
| `cortejo_adelante` | codo: 152° |
| `cortejo_alto` | codo: 152° |
| `capuz_poner` | codo: 167° |
| `capuz_quitar` | codo: 167° |

`levantarse_suelo` es el peor: los pies resbalan mucho. No conviene usarlo en primer plano.

## Rostros

- La boca muy abierta se ve sencilla de cerca: los dientes son una sola pieza.
- El pelo no se mueve y en alguna cabeza se ve el cuero cabelludo en la raya.
- Los labios siguen el texto escrito, no una voz.

## Motor y juego

- El salto no sube escalones ni obstáculos. Es a propósito.
- Solo hay asiento en los bancos de la orilla de la Misericordia.
- Al sentarse, el juego no reserva el banco: un vecino podría ocuparlo.
- Los vecinos del juego no tienen rostro animado.
- Una persona con esqueleto y rostro propios cuesta mucho más que una de multitud: 30 suman más de 600 llamadas de dibujo.
- Al andar entre muebles en el laboratorio se puede atravesar la mesa al levantarse.

## Sin comprobar

- Fotogramas por segundo y memoria en aparatos reales.
- Mando y pantalla táctil.
- Gestos de la Cofradía: ver `ART_HANDOFF.md`.
