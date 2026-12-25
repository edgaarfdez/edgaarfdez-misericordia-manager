# Inventario de animaciones (373)

Se genera con `fuente/catalogo2.py`; los datos completos, talla a talla, están en `animaciones/catalogo.json`. Duración y velocidad son las del cuerpo `hombre` (o la primera talla que lo tiene).

**Estado.** *medido*: dentro de los márgenes de `catalogo2.py` en todas las tallas. *con reserva*: se puede usar, pero una medida se sale y se dice cuál. *sin contrastar*: gesto de la Cofradía hecho sin referencia comprobada; no es la forma real hasta que Edgar lo confirme. *1.0*: viene de la biblioteca anterior, con sus propias pruebas.

## Desplazamiento (1.0) (29)

| Id | Clip | Qué hace | Tipo | s | m/s | Estado |
|---|---|---|---|---|---|---|
| DES-001 | `andar_lento` | Paseo tranquilo | ciclo | 1,4 | 1,04 | 1,0 |
| DES-002 | `andar` | Marcha normal | ciclo | 1,1 | 1,27 | 1,0 |
| DES-003 | `andar_b` | Marcha normal, otra persona | ciclo | 1,1 | 1,49 | 1,0 |
| DES-004 | `andar_c` | Marcha normal, tercera variante, más suelta | ciclo | 1,3 | 0,95 | 1,0 |
| DES-005 | `andar_deprisa` | Paso ligero | ciclo | 0,9 | 2,1 | 1,0 |
| DES-006 | `correr` | Carrera suave | ciclo | 0,8 | 3,21 | 1,0 |
| DES-007 | `esprintar` | Carrera rápida | ciclo | 0,7 | 3,68 | 1,0 |
| DES-008 | `andar_mayor` | Marcha de persona mayor: paso corto, tronco algo vencido, brazos con poco vuelo | ciclo | 1,3 | 0,69 | 1,0 |
| DES-009 | `andar_nino` | Marcha infantil, viva y con más brazo | ciclo | 0,9 | 1,43 | 1,0 |
| DES-010 | `andar_corpulento` | Marcha de persona corpulenta: brazos separados y tronco atrás | ciclo | 1,2 | 1,07 | 1,0 |
| DES-011 | `andar_relajado` | Marcha relajada | ciclo | 1,6 | 0,78 | 1,0 |
| DES-012 | `andar_con_prisa` | Marcha apurada | ciclo | 0,7 | 2,3 | 1,0 |
| DES-013 | `andar_cojeando` | Marcha con molestia en una pierna | ciclo | 1,5 | 0,71 | 1,0 |
| DES-014 | `cuesta_arriba` | Subir una pendiente del 10 % | ciclo | 1,1 | 1,18 | 1,0 |
| DES-015 | `cuesta_abajo` | Bajar una pendiente del 10 % | ciclo | 1,1 | 1,18 | 1,0 |
| DES-016 | `cuesta_arriba_fuerte` | Subir una pendiente del 18 % | ciclo | 1,1 | 1,05 | 1,0 |
| DES-017 | `cuesta_abajo_fuerte` | Bajar una pendiente del 18 % | ciclo | 1,1 | 1,0 | 1,0 |
| DES-018 | `subir_escaleras` | Subir escalones de 16,5 × 30 cm, dos por ciclo | ciclo | 1,2 | 0,48 | 1,0 |
| DES-019 | `bajar_escaleras` | Bajar escalones de 16,5 × 30 cm, dos por ciclo | ciclo | 1,1 | 0,54 | 1,0 |
| DES-020 | `girar_90_izq` | Girar 90° a su izquierda sin avanzar | una vez, raíz | 1,6 | — | 1,0 |
| DES-021 | `girar_90_der` | Girar 90° a su derecha sin avanzar | una vez, raíz | 1,6 | — | 1,0 |
| DES-022 | `media_vuelta` | Media vuelta sin avanzar | una vez, raíz | 2,3 | — | 1,0 |
| DES-023 | `andar_giro_izq` | Doblar una esquina a su izquierda sin parar | una vez, raíz | 2,3 | — | 1,0 |
| DES-024 | `andar_giro_der` | Doblar una esquina a su derecha sin parar | una vez, raíz | 2,1 | — | 1,0 |
| DES-025 | `empezar_andar` | De parado a marcha normal | una vez, raíz | 1,8 | — | 1,0 |
| DES-026 | `parar` | De marcha normal a parado | una vez, raíz | 2,3 | — | 1,0 |
| DES-027 | `empezar_correr` | De parado a carrera | una vez, raíz | 2,0 | — | 1,0 |
| DES-028 | `parar_carrera` | De carrera a parado | una vez, raíz | 1,7 | — | 1,0 |
| DES-029 | `andar_baston` | Persona mayor con bastón en la mano derecha | ciclo | 1,4 | 0,6 | 1,0 |

## Vida cotidiana (1.0) (43)

| Id | Clip | Qué hace | Tipo | s | m/s | Estado |
|---|---|---|---|---|---|---|
| VID-001 | `espera` | De pie, tranquilo | ciclo | 4,0 | — | 1,0 |
| VID-002 | `espera_b` | De pie, cambia el peso y mira alrededor | ciclo | 5,6 | — | 1,0 |
| VID-003 | `espera_c` | De pie, mira a los lados | ciclo | 5,0 | — | 1,0 |
| VID-004 | `espera_mayor` | De pie, persona mayor, manos a la espalda | ciclo | 5,0 | — | 1,0 |
| VID-005 | `espera_semaforo` | En el paso de peatones: mira a un lado y a otro | ciclo | 6,0 | — | 1,0 |
| VID-006 | `espera_autobus` | En la parada: se asoma, mira la hora y vuelve a esperar | ciclo | 9,0 | — | 1,0 |
| VID-007 | `sentarse` | Se sienta en un asiento de 45 cm que tiene detrás | una vez | 1,8 | — | 1,0 |
| VID-008 | `levantarse` | Se levanta del asiento | una vez | 1,7 | — | 1,0 |
| VID-009 | `sentado` | Sentado, manos en el regazo | ciclo | 5,0 | — | 1,0 |
| VID-010 | `sentado_mirando` | Sentado, mira pasar a la gente | ciclo | 7,0 | — | 1,0 |
| VID-011 | `sentado_relajado` | Descansa recostado con una pierna cruzada | ciclo | 6,0 | — | 1,0 |
| VID-012 | `beber_de_pie` | Bebe de un vaso que lleva en la mano | ciclo | 5,0 | — | 1,0 |
| VID-013 | `beber_sentado` | Bebe sentado a la mesa | ciclo | 6,0 | — | 1,0 |
| VID-014 | `comer_sentado` | Come con cubiertos en una mesa de 74 cm | ciclo | 5,0 | — | 1,0 |
| VID-015 | `comer_de_pie` | Come un bocadillo de pie | ciclo | 5,0 | — | 1,0 |
| VID-016 | `movil_mirar` | Mira el teléfono de pie | ciclo | 6,0 | — | 1,0 |
| VID-017 | `movil_escribir` | Escribe en el teléfono con las dos manos | ciclo | 5,0 | — | 1,0 |
| VID-018 | `movil_llamar` | Habla por teléfono | ciclo | 6,0 | — | 1,0 |
| VID-019 | `movil_sentado` | Mira el teléfono sentado | ciclo | 6,0 | — | 1,0 |
| VID-020 | `movil_andar` | Anda mirando el teléfono | ciclo | 1,4 | 1,04 | 1,0 |
| VID-021 | `movil_andar_llamada` | Anda hablando por teléfono | ciclo | 1,1 | 1,27 | 1,0 |
| VID-022 | `llevar_bolsa_andar` | Anda con una bolsa en la mano derecha | ciclo | 1,1 | 1,49 | 1,0 |
| VID-023 | `coger_estante` | Coge un producto de un estante a 1,35 m y lo baja | una vez | 2,8 | — | 1,0 |
| VID-024 | `pagar` | Paga en un mostrador de 1 m y recoge el cambio | una vez | 4,0 | — | 1,0 |
| VID-025 | `mirar_escaparate` | Se detiene a mirar un escaparate | ciclo | 7,0 | — | 1,0 |
| VID-026 | `teclear` | Escribe sentado ante un teclado, mesa de 74 cm | ciclo | 5,0 | — | 1,0 |
| VID-027 | `barrer` | Barre con una escoba | ciclo | 2,0 | — | 1,0 |
| VID-028 | `cargar_caja_andar` | Anda con una caja en brazos | ciclo | 1,4 | 1,04 | 1,0 |
| VID-029 | `coger_caja_suelo` | Se agacha doblando las rodillas y levanta una caja | una vez | 3,4 | — | 1,0 |
| VID-030 | `abrir_puerta_empujar` | Baja la manilla y empuja la puerta | una vez | 2,2 | — | 1,0 |
| VID-031 | `abrir_puerta_tirar` | Baja la manilla y tira de la puerta | una vez | 2,4 | — | 1,0 |
| VID-032 | `cerrar_puerta` | Cierra la puerta empujándola por la manilla | una vez | 2,0 | — | 1,0 |
| VID-033 | `conduciendo` | Conduce: manos en el volante y pequeñas correcciones | ciclo | 5,0 | — | 1,0 |
| VID-034 | `entrar_coche` | Entra en el coche por la izquierda y coge el volante | una vez | 2,8 | — | 1,0 |
| VID-035 | `salir_coche` | Sale del coche y queda de pie a su lado | una vez | 2,6 | — | 1,0 |
| VID-036 | `subir_autobus` | Sube dos peldaños de 20 cm agarrado a la barra | una vez, raíz | 2,6 | — | 1,0 |
| VID-037 | `bajar_autobus` | Baja dos peldaños de 20 cm agarrado a la barra | una vez, raíz | 2,6 | — | 1,0 |
| VID-038 | `autobus_de_pie` | Viaja de pie agarrado a una barra vertical | ciclo | 5,0 | — | 1,0 |
| VID-039 | `dormir_boca_arriba` | Duerme boca arriba | ciclo | 5,0 | — | 1,0 |
| VID-040 | `dormir_de_lado` | Duerme de lado | ciclo | 5,0 | — | 1,0 |
| VID-041 | `acostarse` | Desde sentado en la cama, se tumba | una vez | 2,4 | — | 1,0 |
| VID-042 | `incorporarse` | Desde tumbado, se sienta en la cama | una vez | 2,2 | — | 1,0 |
| VID-043 | `apoyado_pared` | Descansa apoyado de espaldas en una pared | ciclo | 6,0 | — | 1,0 |

## Interacciones sociales (1.0) (19)

| Id | Clip | Qué hace | Tipo | s | m/s | Estado |
|---|---|---|---|---|---|---|
| SOC-001 | `conversar_a` | Habla acompañando con las manos | ciclo | 5,9 | — | 1,0 |
| SOC-002 | `conversar_b` | Habla con gestos más vivos | ciclo | 4,0 | — | 1,0 |
| SOC-003 | `conversar_c` | Explica y señala con una mano | ciclo | 4,8 | — | 1,0 |
| SOC-004 | `escuchar_a` | Escucha y asiente | ciclo | 4,5 | — | 1,0 |
| SOC-005 | `escuchar_b` | Escucha de brazos cruzados | ciclo | 6,0 | — | 1,0 |
| SOC-006 | `reir` | Se ríe con ganas | ciclo | 3,5 | — | 1,0 |
| SOC-007 | `saludar_mano` | Saluda con la mano en alto | una vez | 2,5 | — | 1,0 |
| SOC-008 | `saludar_cerca` | Saludo breve a media altura | una vez | 2,2 | — | 1,0 |
| SOC-009 | `despedirse` | Se despide agitando la mano | una vez | 2,8 | — | 1,0 |
| SOC-010 | `encogerse_hombros` | No lo sabe | una vez | 2,3 | — | 1,0 |
| SOC-011 | `sentado_hablando` | Conversa sentado | ciclo | 5,9 | — | 1,0 |
| SOC-012 | `estrechar_mano` | Da la mano a quien tiene delante (separación entre orígenes: 1,00 m) | una vez | 2,8 | — | 1,0 |
| SOC-013 | `abrazar` | Abraza a quien tiene delante (separación entre orígenes: 0,42 m) | una vez | 3,5 | — | 1,0 |
| SOC-014 | `saludo_dos_besos` | Saluda con dos besos (separación entre orígenes: 0,56 m) | una vez | 3,0 | — | 1,0 |
| SOC-015 | `senalar` | Señala una dirección al frente y a su derecha | una vez | 2,5 | — | 1,0 |
| SOC-016 | `andar_conversando` | Anda junto a alguien (a su izquierda) y le habla | ciclo | 4,2 | 1,04 | 1,0 |
| SOC-017 | `andar_escuchando` | Anda junto a alguien (a su derecha) y le escucha | ciclo | 4,2 | 1,04 | 1,0 |
| SOC-018 | `andar_del_brazo` | Anda cogido del brazo de quien va a su izquierda (separación lateral: 0,46 m) | ciclo | 1,4 | 0,79 | 1,0 |
| SOC-019 | `andar_del_brazo_b` | Pareja del anterior: pasa la mano por el brazo de quien va a su derecha | ciclo | 1,4 | 0,79 | 1,0 |

## Vida religiosa y procesional (1.0) (52)

| Id | Clip | Qué hace | Tipo | s | m/s | Estado |
|---|---|---|---|---|---|---|
| REL-001 | `rezar_de_pie` | Reza de pie con las manos juntas | ciclo | 6,0 | — | 1,0 |
| REL-002 | `rezar_sentado` | Reza sentado, inclinado y con las manos juntas | ciclo | 6,0 | — | 1,0 |
| REL-003 | `misa_de_pie` | Asiste a misa de pie, manos cogidas delante | ciclo | 7,0 | — | 1,0 |
| REL-004 | `misa_sentado` | Escucha la homilía sentado | ciclo | 7,0 | — | 1,0 |
| REL-005 | `inclinacion` | Inclinación de respeto | una vez | 2,4 | — | 1,0 |
| REL-006 | `golpe_pecho` | Yo confieso: se golpea el pecho tres veces | una vez | 3,0 | — | 1,0 |
| REL-007 | `santiguarse` | Señal de la cruz: frente, pecho, hombro izquierdo, hombro derecho y beso | una vez | 3,8 | — | 1,0 |
| REL-008 | `persignarse` | Tres cruces con el pulgar en frente, labios y pecho, y después se santigua | una vez | 6,4 | — | 1,0 |
| REL-009 | `comulgar` | Recibe la comunión en la mano y comulga | una vez | 4,0 | — | 1,0 |
| REL-010 | `arrodillarse` | Se arrodilla: adelanta el pie izquierdo, apoya la rodilla derecha y después la izquierda | una vez | 2,8 | — | 1,0 |
| REL-011 | `levantarse_de_rodillas` | Se levanta: pie izquierdo delante, empuja y junta los pies | una vez | 2,7 | — | 1,0 |
| REL-012 | `de_rodillas_rezando` | De rodillas, manos juntas | ciclo | 6,0 | — | 1,0 |
| REL-013 | `de_rodillas` | De rodillas, brazos caídos (enlace con arrodillarse) | ciclo | 5,0 | — | 1,0 |
| REL-014 | `genuflexion` | Genuflexión: baja la rodilla derecha hasta el suelo y se levanta | una vez | 2,9 | — | 1,0 |
| REL-015 | `cirio_izq_andar` | Procesión con cirio; el centro de la calle queda a su izquierda | ciclo | 1,6 | 0,53 | 1,0 |
| REL-016 | `cirio_izq_parado` | Parado con cirio; el centro de la calle queda a su izquierda | ciclo | 5,0 | — | 1,0 |
| REL-017 | `trono_izq_andar` | Portador con el varal en el hombro izquierdo, paso corto y acompasado | ciclo | 1,6 | 0,33 | 1,0 |
| REL-018 | `trono_izq_parado` | Portador parado, varal en el hombro izquierdo | ciclo | 5,0 | — | 1,0 |
| REL-019 | `cirio_der_andar` | Procesión con cirio; el centro de la calle queda a su derecha | ciclo | 1,6 | 0,53 | 1,0 |
| REL-020 | `cirio_der_parado` | Parado con cirio; el centro de la calle queda a su derecha | ciclo | 5,0 | — | 1,0 |
| REL-021 | `trono_der_andar` | Portador con el varal en el hombro derecho, paso corto y acompasado | ciclo | 1,6 | 0,33 | 1,0 |
| REL-022 | `trono_der_parado` | Portador parado, varal en el hombro derecho | ciclo | 5,0 | — | 1,0 |
| REL-023 | `cruz_andar` | Cruz procesional, andando | ciclo | 1,6 | 0,53 | 1,0 |
| REL-024 | `cruz_parado` | Cruz procesional, parado | ciclo | 5,0 | — | 1,0 |
| REL-025 | `farol_andar` | Farol de asta, andando | ciclo | 1,6 | 0,53 | 1,0 |
| REL-026 | `farol_parado` | Farol de asta, parado | ciclo | 5,0 | — | 1,0 |
| REL-027 | `estandarte_andar` | Estandarte, algo echado hacia delante, andando | ciclo | 1,6 | 0,53 | 1,0 |
| REL-028 | `estandarte_parado` | Estandarte, algo echado hacia delante, parado | ciclo | 5,0 | — | 1,0 |
| REL-029 | `trono_izq_levantar` | Levantada a la vez: desde flexión, varal en el hombro izquierdo | una vez | 2,5 | — | 1,0 |
| REL-030 | `trono_der_levantar` | Levantada a la vez: varal en el hombro derecho | una vez | 2,5 | — | 1,0 |
| REL-031 | `trono_izq_bajar` | Bajada a la vez, varal en el hombro izquierdo | una vez | 2,5 | — | 1,0 |
| REL-032 | `trono_der_bajar` | Bajada a la vez, varal en el hombro derecho | una vez | 2,5 | — | 1,0 |
| REL-033 | `cirio_izq_salida` | Arranca el cortejo: de parado a paso lento, con cirio | una vez, raíz | 3,2 | — | 1,0 |
| REL-034 | `cirio_der_salida` | Arranca el cortejo, con cirio al otro lado | una vez, raíz | 3,2 | — | 1,0 |
| REL-035 | `cirio_izq_llegada` | Se detiene el cortejo, con cirio | una vez, raíz | 3,2 | — | 1,0 |
| REL-036 | `cirio_der_llegada` | Se detiene el cortejo, con cirio al otro lado | una vez, raíz | 3,2 | — | 1,0 |
| REL-037 | `trono_izq_salida` | Los portadores rompen a andar a la vez, hombro izquierdo | una vez, raíz | 3,2 | — | 1,0 |
| REL-038 | `trono_der_salida` | Los portadores rompen a andar a la vez, hombro derecho | una vez, raíz | 3,2 | — | 1,0 |
| REL-039 | `trono_izq_llegada` | Los portadores se detienen a la vez, hombro izquierdo | una vez, raíz | 3,2 | — | 1,0 |
| REL-040 | `trono_der_llegada` | Los portadores se detienen a la vez, hombro derecho | una vez, raíz | 3,2 | — | 1,0 |
| REL-041 | `tambor_andar` | Toca el tambor desfilando a paso lento | ciclo | 1,6 | 0,53 | 1,0 |
| REL-042 | `tambor_parado` | Toca el tambor, parado | ciclo | 3,2 | — | 1,0 |
| REL-043 | `corneta_andar` | Toca la corneta desfilando a paso lento | ciclo | 1,6 | 0,53 | 1,0 |
| REL-044 | `corneta_parado` | Toca la corneta, parado | ciclo | 3,2 | — | 1,0 |
| REL-045 | `clarinete_andar` | Toca el clarinete desfilando a paso lento | ciclo | 1,6 | 0,53 | 1,0 |
| REL-046 | `clarinete_parado` | Toca el clarinete, parado | ciclo | 3,2 | — | 1,0 |
| REL-047 | `gaita_andar` | Toca la gaita desfilando a paso lento | ciclo | 1,6 | 0,53 | 1,0 |
| REL-048 | `gaita_parado` | Toca la gaita, parado | ciclo | 3,2 | — | 1,0 |
| REL-049 | `bombo_andar` | Toca el bombo desfilando a paso lento | ciclo | 1,6 | 0,53 | 1,0 |
| REL-050 | `bombo_parado` | Toca el bombo, parado | ciclo | 3,2 | — | 1,0 |
| REL-051 | `platillos_andar` | Toca los platillos desfilando a paso lento | ciclo | 1,6 | 0,53 | 1,0 |
| REL-052 | `platillos_parado` | Toca los platillos, parado | ciclo | 3,2 | — | 1,0 |

## Movimiento (60)

| Id | Clip | Qué hace | Tipo | s | m/s | Estado |
|---|---|---|---|---|---|---|
| MOV-001 | `trote` | Trote suave, para calentar o hacer footing | ciclo | 0,8 | 2,54 | medido |
| MOV-002 | `esprint` | Carrera a fondo | ciclo | 0,5 | 4,46 | medido |
| MOV-003 | `andar_atras` | Anda hacia atrás sin dejar de mirar al frente | ciclo | 1,4 | 0,65 | medido |
| MOV-004 | `lateral_izq` | Pasos laterales hacia su izquierda | ciclo | 1,2 | 1,44 | con reserva: pies: deslizan 56 mm/s en mujer, mayora, adolescente |
| MOV-005 | `lateral_der` | Pasos laterales hacia su derecha | ciclo | 1,2 | 1,44 | con reserva: pies: deslizan 56 mm/s en mujer, mayora, adolescente |
| MOV-006 | `diagonal_izq` | Anda en diagonal, adelante y a su izquierda | ciclo | 1,1 | 1,27 | con reserva: ciclo: cierra con 5,5° de diferencia en hombre, mujer, robusto, mayor, adolescente |
| MOV-007 | `diagonal_der` | Anda en diagonal, adelante y a su derecha | ciclo | 1,1 | 1,27 | con reserva: ciclo: cierra con 5,0° de diferencia en hombre, mujer, robusto, mayor, adolescente |
| MOV-008 | `diagonal_atras_izq` | Anda en diagonal, atrás y a su izquierda | ciclo | 1,4 | 0,65 | medido |
| MOV-009 | `diagonal_atras_der` | Anda en diagonal, atrás y a su derecha | ciclo | 1,4 | 0,65 | medido |
| MOV-010 | `andar_alegre` | Anda contento, con el paso ligero | ciclo | 1,1 | 1,55 | medido |
| MOV-011 | `andar_triste` | Anda triste, sin ganas | ciclo | 1,7 | 0,6 | medido |
| MOV-012 | `andar_abatido` | Anda hundido, arrastrando el ánimo | ciclo | 2,2 | 0,41 | medido |
| MOV-013 | `andar_timido` | Anda encogido, con timidez | ciclo | 1,3 | 0,76 | medido |
| MOV-014 | `andar_seguro` | Anda seguro de sí mismo | ciclo | 1,4 | 0,91 | medido |
| MOV-015 | `andar_presumido` | Anda presumiendo | ciclo | 1,1 | 1,47 | medido |
| MOV-016 | `andar_anciano` | Anda encorvado, muy despacio | ciclo | 1,1 | 0,3 | medido |
| MOV-017 | `andar_rodilla_mala` | Anda con dolor en la rodilla izquierda | ciclo | 1,2 | 0,67 | medido |
| MOV-018 | `andar_vivo` | Anda con energía | ciclo | 1,1 | 1,43 | medido |
| MOV-019 | `andar_balanceo` | Anda moviendo los hombros | ciclo | 1,4 | 0,95 | medido |
| MOV-020 | `andar_euforico` | Anda dando casi saltos de alegría | ciclo | 1,0 | 1,82 | medido |
| MOV-021 | `andar_solemne` | Anda erguido y ceremonioso | ciclo | 1,5 | 0,82 | medido |
| MOV-022 | `andar_cansado` | Anda agotado: hombros caídos, cabeza baja y paso corto | ciclo | 1,5 | 0,7 | medido |
| MOV-023 | `agacharse` | Se agacha y queda en guardia baja | una vez | 0,8 | — | con reserva: pies: deslizan 82 mm/s |
| MOV-024 | `agachado` | Agachado, quieto | ciclo | 4,0 | — | medido |
| MOV-025 | `incorporarse_agachado` | Se pone de pie desde agachado | una vez | 0,9 | — | con reserva: pies: deslizan 85 mm/s |
| MOV-026 | `andar_agachado` | Anda agachado | ciclo | 1,2 | 0,92 | medido |
| MOV-027 | `saltar` | Salta en el sitio | una vez | 2,0 | — | medido |
| MOV-028 | `saltar_alto` | Salta en el sitio con fuerza | una vez | 2,3 | — | medido |
| MOV-029 | `saltar_adelante` | Salta hacia delante con los pies juntos | una vez, raíz | 1,8 | — | con reserva: pies: deslizan 62 mm/s en hombre, robusto |
| MOV-030 | `saltar_corriendo` | Salta un obstáculo sin dejar de correr | una vez, raíz | 1,6 | — | con reserva: pies: deslizan 94 mm/s en mujer, robusto, adolescente, nino |
| MOV-031 | `salto_impulso` | Salto por partes: flexión y despegue | una vez | 0,6 | — | medido |
| MOV-032 | `salto_aire` | Salto por partes: en el aire, se mantiene mientras dure | ciclo | 0,8 | — | medido |
| MOV-033 | `salto_aterriza` | Salto por partes: toca suelo, amortigua y se endereza | una vez | 0,8 | — | con reserva: pies: deslizan 84 mm/s en mujer, adolescente |
| MOV-034 | `aterrizar_fuerte` | Cae desde alto: se encoge del todo y se levanta | una vez | 1,6 | — | con reserva: pies: deslizan 67 mm/s |
| MOV-035 | `girar_45_izq` | Gira 45° a su izquierda sin avanzar | una vez, raíz | 1,1 | — | medido |
| MOV-036 | `girar_45_der` | Gira 45° a su derecha sin avanzar | una vez, raíz | 1,1 | — | medido |
| MOV-037 | `correr_giro_izq` | Corre y cambia de dirección 90° a su izquierda | una vez, raíz | 1,3 | — | con reserva: pies: deslizan 66 mm/s en hombre, robusto |
| MOV-038 | `correr_giro_der` | Corre y cambia de dirección 90° a su derecha | una vez, raíz | 1,8 | — | medido |
| MOV-039 | `frenazo` | Se detiene de golpe en plena carrera | una vez, raíz | 2,4 | — | medido |
| MOV-040 | `subir_bordillo` | Sube un bordillo de 15 cm sin parar | una vez, raíz | 3,4 | — | medido |
| MOV-041 | `bajar_bordillo` | Baja un bordillo de 15 cm sin parar | una vez, raíz | 3,4 | — | medido |
| MOV-042 | `andar_irregular` | Anda sobre empedrado o hierba: cada pie busca su apoyo | ciclo | 5,6 | 1,04 | medido |
| MOV-043 | `subir_escaleras_rapido` | Sube escaleras deprisa | ciclo | 0,8 | 0,75 | medido |
| MOV-044 | `bajar_escaleras_rapido` | Baja escaleras deprisa | ciclo | 0,7 | 0,81 | con reserva: pies: deslizan 60 mm/s en hombre, mujer, robusto, adolescente |
| MOV-045 | `subir_escaleras_pasamanos` | Sube despacio agarrado al pasamanos de la derecha | ciclo | 1,7 | 0,34 | medido |
| MOV-046 | `bajar_escaleras_pasamanos` | Baja despacio agarrado al pasamanos de la derecha | ciclo | 1,6 | 0,36 | con reserva: pies: deslizan 53 mm/s en hombre, mujer, robusto, mayora |
| MOV-047 | `tropezar` | Tropieza andando y se rehace | una vez, raíz | 3,4 | — | medido |
| MOV-048 | `recuperar_equilibrio` | Pierde el equilibrio de pie, bracea y se rehace | una vez | 2,2 | — | medido |
| MOV-049 | `recuperar_aliento` | Recupera el aliento con las manos en las rodillas | ciclo | 3,0 | — | medido |
| MOV-050 | `levantarse_suelo` | Se levanta del suelo después de una caída | una vez | 6,1 | — | con reserva: pies: deslizan 623 mm/s; rodilla: 152° |
| MOV-051 | `andar_bolsillos` | Anda con las manos en los bolsillos | ciclo | 1,1 | 1,27 | medido |
| MOV-052 | `andar_frio` | Anda encogido de frío, abrazándose | ciclo | 1,0 | 1,12 | medido |
| MOV-053 | `empujar_carrito` | Empuja un carrito de la compra, una silla de paseo o un carro de mano a 1 m de alto | ciclo | 1,3 | 1,15 | medido |
| MOV-054 | `empujar_pesado` | Empuja con el cuerpo un objeto pesado | ciclo | 2,4 | 0,57 | medido |
| MOV-055 | `andar_dos_bolsas` | Vuelve de la compra con una bolsa en cada mano | ciclo | 1,2 | 1,18 | medido |
| MOV-056 | `andar_paraguas` | Anda con el paraguas abierto en la mano derecha | ciclo | 1,1 | 1,27 | medido |
| MOV-057 | `andar_bandeja` | Camarero: anda con una bandeja sobre la mano izquierda | ciclo | 1,1 | 1,49 | medido |
| MOV-058 | `pasear_perro` | Pasea con la correa en la mano derecha | ciclo | 1,6 | 0,78 | medido |
| MOV-059 | `andar_mano_adulto` | Adulto que lleva a un niño de la mano, a su izquierda | ciclo | 1,3 | 0,81 | medido |
| MOV-060 | `andar_mano_nino` | Niño de la mano de un adulto que va a su derecha | ciclo | 1,0 | 0,8 | medido |

## Posturas (33)

| Id | Clip | Qué hace | Tipo | s | m/s | Estado |
|---|---|---|---|---|---|---|
| POS-001 | `espera_brazos_cruzados` | Espera de brazos cruzados, cambia el peso y mira alrededor | ciclo | 5,6 | — | medido |
| POS-002 | `espera_bolsillos` | Espera con las manos en los bolsillos | ciclo | 5,0 | — | medido |
| POS-003 | `espera_un_bolsillo` | Espera relajado con una mano en el bolsillo | ciclo | 6,0 | — | medido |
| POS-004 | `espera_cadera` | Espera con las manos en las caderas | ciclo | 4,0 | — | medido |
| POS-005 | `espera_impaciente` | Impaciente: golpea el suelo con el pie, resopla y mira la hora | ciclo | 7,0 | — | medido |
| POS-006 | `mirar_reloj` | Mira la hora en la muñeca izquierda | una vez | 2,4 | — | medido |
| POS-007 | `mirar_arriba` | Mira hacia lo alto, como a una torre o un campanario | ciclo | 6,0 | — | medido |
| POS-008 | `mirar_abajo` | Mira algo que está en el suelo, delante | ciclo | 5,0 | — | medido |
| POS-009 | `mirar_atras` | Se vuelve a mirar por encima del hombro derecho | una vez | 2,7 | — | medido |
| POS-010 | `mirar_mano_visera` | Se pone la mano de visera para mirar lejos | ciclo | 5,0 | — | medido |
| POS-011 | `rascarse_cabeza` | Se rasca la cabeza, dudando | una vez | 2,8 | — | con reserva: codo: 160° |
| POS-012 | `rascarse_brazo` | Se rasca el antebrazo izquierdo | una vez | 2,5 | — | medido |
| POS-013 | `bostezar` | Bosteza tapándose la boca | una vez | 3,2 | — | medido |
| POS-014 | `estirarse` | Se estira con los brazos en alto | una vez | 2,9 | — | medido |
| POS-015 | `ajustar_chaqueta` | Se ajusta la chaqueta por las solapas | una vez | 2,4 | — | medido |
| POS-016 | `sacudir_ropa` | Se sacude la ropa con la mano | una vez | 2,4 | — | medido |
| POS-017 | `colocarse_pelo` | Se coloca el pelo detrás de la oreja | una vez | 2,2 | — | con reserva: codo: 152° en hombre, mujer, robusto, mayora, adolescente, nino |
| POS-018 | `frotarse_manos` | Se frota las manos para entrar en calor | ciclo | 2,0 | — | medido |
| POS-019 | `tiritar` | Tirita de frío, encogido | ciclo | 4,8 | — | medido |
| POS-020 | `calor_abanicarse` | Pasa calor: se abanica con la mano | ciclo | 2,0 | — | medido |
| POS-021 | `calor_secarse` | Se seca el sudor de la frente con el dorso de la mano | una vez | 2,3 | — | medido |
| POS-022 | `estornudar` | Estornuda en el codo | una vez | 2,0 | — | medido |
| POS-023 | `toser` | Tose en el puño | una vez | 2,2 | — | medido |
| POS-024 | `apoyado_barandilla` | Apoyado de codos en una barandilla de 1,05 m, mira la ría | ciclo | 7,0 | — | medido |
| POS-025 | `apoyado_hombro` | Apoyado de lado en una pared o farola, a su izquierda | ciclo | 6,0 | — | medido |
| POS-026 | `sentado_inclinado` | Sentado, codos en las rodillas y manos cogidas | ciclo | 6,0 | — | medido |
| POS-027 | `sentado_pensativo` | Sentado, con la barbilla en la mano | ciclo | 6,0 | — | medido |
| POS-028 | `sentado_brazos_cruzados` | Sentado, de brazos cruzados | ciclo | 6,0 | — | medido |
| POS-029 | `sentado_impaciente` | Sentado, mueve la pierna y mira alrededor | ciclo | 5,0 | — | medido |
| POS-030 | `sentado_suelo` | Sentado en el suelo con las piernas recogidas | ciclo | 6,0 | — | con reserva: rodilla: se sale 60 mm de su plano |
| POS-031 | `sentarse_suelo` | Se sienta en el suelo | una vez | 2,2 | — | con reserva: pies: deslizan 91 mm/s; rodilla: se sale 60 mm de su plano |
| POS-032 | `levantarse_de_suelo` | Se levanta desde sentado en el suelo | una vez | 2,0 | — | con reserva: pies: deslizan 100 mm/s; rodilla: se sale 60 mm de su plano |
| POS-033 | `despertar` | Se despierta tumbado boca arriba: se mueve, se estira y abre los ojos | una vez | 4,0 | — | medido |

## Gestos y trato (43)

| Id | Clip | Qué hace | Tipo | s | m/s | Estado |
|---|---|---|---|---|---|---|
| GES-001 | `conversar_d` | Habla con gestos cortos de una mano | ciclo | 2,2 | — | medido |
| GES-002 | `conversar_e` | Habla marcando las ideas con las dos manos | ciclo | 2,3 | — | medido |
| GES-003 | `conversar_f` | Cuenta algo con detalle | ciclo | 2,2 | — | medido |
| GES-004 | `conversar_viva` | Cuenta algo con entusiasmo | ciclo | 2,5 | — | medido |
| GES-005 | `explicar_pizarra` | Explica señalando algo que tiene al lado | ciclo | 5,6 | — | medido |
| GES-006 | `discutir` | Discute con gestos de enfado | ciclo | 3,8 | — | medido |
| GES-007 | `discutir_b` | Protesta y da explicaciones, molesto | ciclo | 4,1 | — | medido |
| GES-008 | `escuchar_c` | Escucha con la mano en la barbilla | ciclo | 6,0 | — | medido |
| GES-009 | `escuchar_manos_atras` | Escucha con las manos a la espalda y asiente | ciclo | 5,0 | — | medido |
| GES-010 | `contar_secreto` | Se acerca a contar algo al oído a quien tiene delante (separación: 0,62 m) | una vez | 3,5 | — | medido |
| GES-011 | `asentir` | Dice que sí con la cabeza | una vez | 1,6 | — | medido |
| GES-012 | `negar` | Dice que no con la cabeza | una vez | 1,8 | — | medido |
| GES-013 | `negar_mano` | Dice que no con la cabeza y con la mano | una vez | 2,2 | — | medido |
| GES-014 | `llamar_atencion` | Llama a alguien que está lejos con el brazo en alto | una vez | 2,6 | — | medido |
| GES-015 | `pedir_ayuda` | Pide ayuda agitando los dos brazos por encima de la cabeza | ciclo | 1,6 | — | medido |
| GES-016 | `ven_aqui` | Hace señas con la mano para que alguien se acerque | una vez | 2,5 | — | medido |
| GES-017 | `alto_mano` | Pide que paren, con la palma hacia delante | una vez | 2,1 | — | medido |
| GES-018 | `invitar_pasar` | Cede el paso con el brazo | una vez | 2,4 | — | medido |
| GES-019 | `mostrar` | Presenta o enseña algo con la mano abierta | una vez | 2,3 | — | medido |
| GES-020 | `senalar_izq` | Señala hacia su izquierda | una vez | 2,5 | — | medido |
| GES-021 | `senalar_lejos` | Señala algo lejano y alto, y se vuelve hacia quien le escucha | una vez | 3,2 | — | medido |
| GES-022 | `pulgar_arriba` | Levanta el pulgar: todo bien | una vez | 1,8 | — | medido |
| GES-023 | `llevarse_mano_pecho` | Da las gracias con la mano en el pecho | una vez | 2,3 | — | medido |
| GES-024 | `disculparse` | Pide perdón con las palmas abiertas y la cabeza baja | una vez | 2,8 | — | medido |
| GES-025 | `chocar_mano` | Choca la mano en alto con quien tiene delante (separación: 0,86 m) | una vez | 1,7 | — | medido |
| GES-026 | `consolar` | Pone la mano en el hombro de quien tiene delante (separación: 0,72 m) | una vez | 3,5 | — | medido |
| GES-027 | `aplaudir` | Aplaude | ciclo | 1,8 | — | medido |
| GES-028 | `aplaudir_sentado` | Aplaude sentado | ciclo | 1,8 | — | medido |
| GES-029 | `celebrar` | Celebra una alegría con los puños en alto | una vez | 2,3 | — | medido |
| GES-030 | `saltar_alegria` | Da saltos de alegría | ciclo | 1,1 | — | medido |
| GES-031 | `sorpresa` | Se lleva una sorpresa: da un respingo y se tapa la boca | una vez | 2,5 | — | medido |
| GES-032 | `preocupado` | Preocupado: se pasa la mano por la nuca y mira al suelo | ciclo | 7,0 | — | con reserva: codo: 166° |
| GES-033 | `tristeza` | Triste: hombros caídos, cabeza baja y suspiro | ciclo | 6,0 | — | medido |
| GES-034 | `llorar` | Llora con la cara entre las manos | ciclo | 4,0 | — | medido |
| GES-035 | `enfado` | Se enfada: aprieta los puños y da un golpe de brazos | una vez | 2,3 | — | medido |
| GES-036 | `aburrido` | Aburrido: resopla, balancea el cuerpo y mira al techo | ciclo | 8,0 | — | medido |
| GES-037 | `mano_a_la_cabeza` | Se lleva las manos a la cabeza | una vez | 2,5 | — | con reserva: codo: 163° |
| GES-038 | `sentado_reir` | Se ríe sentado | ciclo | 3,0 | — | medido |
| GES-039 | `hacer_foto` | Hace una foto con el teléfono a dos manos | ciclo | 4,0 | — | medido |
| GES-040 | `selfie` | Se hace una foto con el brazo estirado | ciclo | 4,0 | — | medido |
| GES-041 | `posar` | Posa para una foto con una mano en la cadera | ciclo | 5,0 | — | medido |
| GES-042 | `posar_victoria` | Posa haciendo el signo de la victoria | ciclo | 4,0 | — | medido |
| GES-043 | `posar_grupo` | Posa en grupo: brazo por encima del hombro de quien está a su izquierda | ciclo | 5,0 | — | medido |

## Vida cotidiana (36)

| Id | Clip | Qué hace | Tipo | s | m/s | Estado |
|---|---|---|---|---|---|---|
| COT-001 | `leer_de_pie` | Lee un libro de pie | ciclo | 7,0 | — | medido |
| COT-002 | `leer_sentado` | Lee sentado | ciclo | 7,0 | — | medido |
| COT-003 | `pasar_pagina` | Pasa la página de un libro, de pie | una vez | 1,6 | — | medido |
| COT-004 | `escribir_sentado` | Escribe a mano en una mesa de 74 cm | ciclo | 6,0 | — | medido |
| COT-005 | `estudiar` | Estudia con la cabeza apoyada en la mano, mesa de 74 cm | ciclo | 7,0 | — | con reserva: codo: 155° |
| COT-006 | `cafe_barra` | Toma un café de pie en la barra | ciclo | 7,0 | — | medido |
| COT-007 | `cafe_sentado` | Toma un café sentado a la mesa | ciclo | 7,0 | — | medido |
| COT-008 | `atender_mostrador` | Atiende detrás de un mostrador de 1 m, con las manos apoyadas | ciclo | 6,0 | — | medido |
| COT-009 | `entregar` | Entrega algo a quien tiene delante (encuentro a 0,50 m) | una vez | 2,4 | — | medido |
| COT-010 | `recibir` | Recoge lo que le entrega quien tiene delante | una vez | 2,4 | — | medido |
| COT-011 | `avanzar_cola` | Da dos pasos cortos para avanzar en una cola | una vez, raíz | 2,0 | — | medido |
| COT-012 | `elegir_producto` | Coge un producto, le da la vuelta y lo examina | ciclo | 6,0 | — | medido |
| COT-013 | `remover_olla` | Remueve una olla sobre una encimera de 90 cm | ciclo | 2,4 | — | medido |
| COT-014 | `cortar` | Corta con cuchillo sobre una tabla, encimera de 90 cm | ciclo | 2,0 | — | medido |
| COT-015 | `fregar_platos` | Friega un plato en el fregadero | ciclo | 2,0 | — | medido |
| COT-016 | `limpiar_mesa` | Pasa un trapo por una mesa o una barra | ciclo | 3,0 | — | medido |
| COT-017 | `limpiar_cristal` | Limpia un cristal con un trapo | ciclo | 2,4 | — | medido |
| COT-018 | `fregar_suelo` | Friega el suelo con fregona | ciclo | 2,4 | — | con reserva: ciclo: cierra con 7,8° de diferencia en mayora |
| COT-019 | `regar_plantas` | Riega unas macetas con regadera | ciclo | 5,0 | — | medido |
| COT-020 | `rastrillar` | Rastrilla hojas | ciclo | 2,0 | — | medido |
| COT-021 | `pintar_pared` | Pinta una pared con brocha | ciclo | 2,0 | — | medido |
| COT-022 | `interruptor` | Enciende o apaga la luz (interruptor a 1,10 m, delante y a su derecha) | una vez | 1,5 | — | medido |
| COT-023 | `tocar_timbre` | Toca el timbre de un portal (a 1,30 m) y espera | una vez | 2,2 | — | medido |
| COT-024 | `llamar_puerta` | Llama a una puerta con los nudillos | una vez | 2,0 | — | medido |
| COT-025 | `abrir_llave` | Mete la llave en la cerradura (a 1 m), la gira y abre | una vez | 2,6 | — | medido |
| COT-026 | `abrir_ventana` | Gira la manilla y abre hacia sí las dos hojas de una ventana | una vez | 2,6 | — | con reserva: codo: 157° en mujer, mayora, adolescente |
| COT-027 | `ordenar_estante` | Coloca cosas en un estante a la altura del pecho | ciclo | 4,0 | — | medido |
| COT-028 | `ponerse_chaqueta` | Se pone una chaqueta: un brazo, el otro y la coloca | una vez | 7,9 | — | con reserva: codo: 157° |
| COT-029 | `ponerse_gorro` | Se pone un sombrero o una gorra | una vez | 2,1 | — | medido |
| COT-030 | `recoger_suelo` | Recoge algo pequeño del suelo | una vez | 2,4 | — | medido |
| COT-031 | `tirar_papelera` | Tira algo a una papelera (boca a 85 cm) | una vez | 1,8 | — | medido |
| COT-032 | `paraguas_espera` | Espera bajo el paraguas | ciclo | 6,0 | — | medido |
| COT-033 | `buscar_refugio` | Corre encorvado bajo la lluvia tapándose la cabeza | ciclo | 0,8 | 3,15 | medido |
| COT-034 | `mano_lluvia` | Extiende la mano para ver si llueve y mira al cielo | una vez | 2,7 | — | medido |
| COT-035 | `dar_de_comer_aves` | Echa migas a las palomas | ciclo | 3,0 | — | medido |
| COT-036 | `sacar_dinero` | Usa un cajero: teclea y recoge el billete | una vez | 5,0 | — | medido |

## Transporte (19)

| Id | Clip | Qué hace | Tipo | s | m/s | Estado |
|---|---|---|---|---|---|---|
| TRA-001 | `volante_izq` | Conduce: gira el volante a la izquierda y lo devuelve | una vez | 3,2 | — | medido |
| TRA-002 | `volante_der` | Conduce: gira el volante a la derecha y lo devuelve | una vez | 3,2 | — | medido |
| TRA-003 | `mirar_retrovisor` | Conduce: consulta el retrovisor interior y el izquierdo | una vez | 3,2 | — | medido |
| TRA-004 | `marcha_atras` | Conduce marcha atrás: se vuelve a mirar y apoya el brazo en el otro asiento | ciclo | 4,0 | — | medido |
| TRA-005 | `arrancar_coche` | Se pone el cinturón y arranca | una vez | 4,4 | — | medido |
| TRA-006 | `copiloto` | Viaja de pasajero en el asiento de la derecha | ciclo | 6,0 | — | medido |
| TRA-007 | `pasajero_nino` | Niño sentado en el coche, mirando por la ventanilla y balanceando los pies | ciclo | 5,0 | — | con reserva: pies: deslizan 312 mm/s en adolescente |
| TRA-008 | `autobus_sentado` | Viaja sentado en el autobús, mira por la ventanilla y se mece | ciclo | 6,0 | — | medido |
| TRA-009 | `autobus_dormido` | Se queda dormido en el asiento | ciclo | 6,0 | — | medido |
| TRA-010 | `pulsar_parada` | Pide parada pulsando el botón de la barra | una vez | 1,7 | — | medido |
| TRA-011 | `validar_billete` | Pasa la tarjeta por la validadora al subir (a 1,15 m) | una vez | 1,8 | — | medido |
| TRA-012 | `autobus_frenazo` | De pie en el autobús, aguanta un frenazo agarrado a la barra | una vez | 2,0 | — | medido |
| TRA-013 | `bici_pedalear` | Pedalea a ritmo tranquilo (unos 15 km/h) | ciclo | 1,0 | — | medido |
| TRA-014 | `bici_rodar` | Se deja llevar en la bicicleta sin pedalear | ciclo | 4,0 | — | medido |
| TRA-015 | `bici_parado` | Parado con la bicicleta entre las piernas, los dos pies en el suelo | ciclo | 5,0 | — | medido |
| TRA-016 | `bici_montar` | Se monta en la bicicleta por la izquierda | una vez | 2,2 | — | medido |
| TRA-017 | `bici_desmontar` | Se baja de la bicicleta por la izquierda | una vez | 2,1 | — | medido |
| TRA-018 | `moto_conducir` | Conduce un ciclomotor | ciclo | 4,0 | — | medido |
| TRA-019 | `moto_parado` | Parado en el ciclomotor con un pie en el suelo | ciclo | 5,0 | — | medido |

## Deporte y ocio (19)

| Id | Clip | Qué hace | Tipo | s | m/s | Estado |
|---|---|---|---|---|---|---|
| DEP-001 | `futbol_chutar` | Chuta con la derecha | una vez, raíz | 3,1 | — | medido |
| DEP-002 | `futbol_pase` | Da un pase raso con la derecha | una vez, raíz | 2,9 | — | medido |
| DEP-003 | `futbol_control` | Controla con la planta un balón que le llega | una vez | 2,0 | — | medido |
| DEP-004 | `futbol_conducir` | Corre con el balón en los pies, toques cortos | ciclo | 1,5 | 2,54 | medido |
| DEP-005 | `futbol_saque_banda` | Saca de banda con las dos manos | una vez | 2,2 | — | con reserva: codo: 164° |
| DEP-006 | `futbol_celebrar_gol` | Celebra un gol corriendo con los brazos abiertos | ciclo | 0,8 | 3,21 | con reserva: ciclo: cierra con 7,0° de diferencia |
| DEP-007 | `balon_botar` | Bota un balón con la mano derecha | ciclo | 0,8 | — | medido |
| DEP-008 | `balon_lanzar` | Lanza un balón a canasta | una vez | 4,4 | — | medido |
| DEP-009 | `sentadillas` | Hace sentadillas | ciclo | 2,4 | — | medido |
| DEP-010 | `saltos_tijera` | Hace saltos de tijera | ciclo | 1,0 | — | medido |
| DEP-011 | `flexiones` | Hace flexiones de brazos | ciclo | 1,8 | — | con reserva: pies: deslizan 57 mm/s en hombre, robusto |
| DEP-012 | `abdominales` | Hace abdominales tumbado, con las rodillas dobladas | ciclo | 2,2 | — | medido |
| DEP-013 | `estirar_muslo` | Estira el muslo: se coge el pie por detrás | ciclo | 4,0 | — | medido |
| DEP-014 | `estirar_lateral` | Estira el costado con el brazo por encima de la cabeza | ciclo | 5,0 | — | con reserva: codo: 151° en hombre, robusto |
| DEP-015 | `rotar_tronco` | Calienta girando el tronco a un lado y a otro | ciclo | 2,4 | — | medido |
| DEP-016 | `bailar_suelto` | Baila suelto, sin pareja | ciclo | 2,0 | — | medido |
| DEP-017 | `bailar_twist` | Baila moviendo caderas y brazos | ciclo | 1,3 | — | con reserva: pies: deslizan 178 mm/s en hombre, mujer, robusto, adolescente |
| DEP-018 | `escuchar_musica` | Escucha música: marca el ritmo con la cabeza y el pie | ciclo | 4,0 | — | medido |
| DEP-019 | `jugar_columpio` | Se columpia: recoge y estira las piernas | ciclo | 2,8 | — | medido |

## Culto y procesión (20)

| Id | Clip | Qué hace | Tipo | s | m/s | Estado |
|---|---|---|---|---|---|---|
| CUL-001 | `encender_vela` | Enciende una vela en un lampadario a 1 m, con otra en la mano | una vez | 3,5 | — | medido |
| CUL-002 | `agua_bendita` | Moja los dedos en la pila (a 1 m, a su derecha) y se santigua | una vez | 5,6 | — | medido |
| CUL-003 | `venerar_beso` | Se inclina, besa una imagen o reliquia a la altura del pecho y se retira | una vez | 3,4 | — | medido |
| CUL-004 | `rezar_rosario` | Reza el rosario de pie, pasando las cuentas | ciclo | 6,0 | — | medido |
| CUL-005 | `rezar_rosario_sentado` | Reza el rosario sentado | ciclo | 6,0 | — | medido |
| CUL-006 | `leer_ambon` | Lee en el ambón, con las manos apoyadas (borde a 1,12 m) | ciclo | 7,0 | — | medido |
| CUL-007 | `dar_la_paz` | Da la paz a quien está a su derecha, estrechando la mano | una vez | 2,6 | — | medido |
| CUL-008 | `cantar` | Canta con un cancionero en las manos | ciclo | 6,0 | — | medido |
| CUL-009 | `llevar_flores_andar` | Lleva un ramo de flores, andando | ciclo | 1,3 | 1,12 | medido |
| CUL-010 | `colocar_flores` | Coloca un ramo en un jarrón a 90 cm y lo arregla | una vez | 4,5 | — | medido |
| CUL-011 | `cortejo_adelante` | Quien ordena el cortejo da la salida: levanta el brazo y lo baja hacia delante | una vez | 2,5 | — | sin contrastar: codo: 152° |
| CUL-012 | `cortejo_alto` | Quien ordena el cortejo manda parar: brazo en alto y palma abierta | una vez | 2,4 | — | sin contrastar: codo: 152° |
| CUL-013 | `cortejo_igualar` | Quien ordena el cortejo pide a una fila que se alinee, con las dos manos | una vez | 3,0 | — | sin contrastar |
| CUL-014 | `capuz_poner` | Se pone el capuz con las dos manos y lo coloca | una vez | 3,5 | — | sin contrastar: codo: 167° |
| CUL-015 | `capuz_quitar` | Se quita el capuz con las dos manos | una vez | 3,2 | — | sin contrastar: codo: 167° |
| CUL-016 | `ajustar_tunica` | Se coloca la túnica: estira la tela por delante y comprueba el cíngulo | una vez | 3,2 | — | sin contrastar |
| CUL-017 | `trono_izq_paso_izq` | Portador, varal en el hombro izquierdo: el paso gira o se corre a su izquierda | ciclo | 1,6 | 0,33 | sin contrastar |
| CUL-018 | `trono_izq_paso_der` | Portador, varal en el hombro izquierdo: el paso gira o se corre a su derecha | ciclo | 1,6 | 0,33 | sin contrastar |
| CUL-019 | `trono_der_paso_izq` | Portador, varal en el hombro derecho: el paso gira o se corre a su izquierda | ciclo | 1,6 | 0,33 | sin contrastar |
| CUL-020 | `trono_der_paso_der` | Portador, varal en el hombro derecho: el paso gira o se corre a su derecha | ciclo | 1,6 | 0,33 | sin contrastar |
