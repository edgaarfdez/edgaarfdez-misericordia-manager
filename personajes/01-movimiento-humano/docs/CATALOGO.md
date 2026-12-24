# Catálogo de clips

Duración, velocidad y zancada del cuerpo `hombre`; las de los demás están en `animaciones/catalogo.json`. Se genera con `fuente/catalogo_md.py`.

- **Ciclo**: se repite sin salto. **Una vez**: se detiene en el último fotograma.
- **Raíz**: el clip lleva el desplazamiento en el hueso `Root`; el resto se mueve a la velocidad indicada.

## Desplazamiento (29)

| Clip | Qué hace | Tipo | s | m/s | Útil |
|---|---|---|---|---|---|
| `andar_lento` | Paseo tranquilo | ciclo | 1,4 | 1,04 | — |
| `andar` | Marcha normal | ciclo | 1,13 | 1,27 | — |
| `andar_b` | Marcha normal, otra persona | ciclo | 1,07 | 1,49 | — |
| `andar_c` | Marcha normal, tercera variante, más suelta | ciclo | 1,33 | 0,95 | — |
| `andar_deprisa` | Paso ligero | ciclo | 0,87 | 2,1 | — |
| `correr` | Carrera suave | ciclo | 0,77 | 3,21 | — |
| `esprintar` | Carrera rápida | ciclo | 0,73 | 3,68 | — |
| `andar_mayor` | Marcha de persona mayor: paso corto, tronco algo vencido, brazos con poco vuelo | ciclo | 1,33 | 0,69 | — |
| `andar_nino` | Marcha infantil, viva y con más brazo | ciclo | 0,93 | 1,43 | — |
| `andar_corpulento` | Marcha de persona corpulenta: brazos separados y tronco atrás | ciclo | 1,2 | 1,07 | — |
| `andar_relajado` | Marcha relajada | ciclo | 1,57 | 0,78 | — |
| `andar_con_prisa` | Marcha apurada | ciclo | 0,7 | 2,3 | — |
| `andar_cojeando` | Marcha con molestia en una pierna | ciclo | 1,47 | 0,71 | — |
| `cuesta_arriba` | Subir una pendiente del 10 % | ciclo | 1,13 | 1,18 | — |
| `cuesta_abajo` | Bajar una pendiente del 10 % | ciclo | 1,13 | 1,18 | — |
| `cuesta_arriba_fuerte` | Subir una pendiente del 18 % | ciclo | 1,13 | 1,05 | — |
| `cuesta_abajo_fuerte` | Bajar una pendiente del 18 % | ciclo | 1,13 | 1,0 | — |
| `subir_escaleras` | Subir escalones de 16,5 × 30 cm, dos por ciclo | ciclo | 1,23 | 0,48 | — |
| `bajar_escaleras` | Bajar escalones de 16,5 × 30 cm, dos por ciclo | ciclo | 1,1 | 0,54 | — |
| `girar_90_izq` | Girar 90° a su izquierda sin avanzar | una vez, raíz | 1,6 | — | — |
| `girar_90_der` | Girar 90° a su derecha sin avanzar | una vez, raíz | 1,6 | — | — |
| `media_vuelta` | Media vuelta sin avanzar | una vez, raíz | 2,3 | — | — |
| `andar_giro_izq` | Doblar una esquina a su izquierda sin parar | una vez, raíz | 2,33 | — | — |
| `andar_giro_der` | Doblar una esquina a su derecha sin parar | una vez, raíz | 2,1 | — | — |
| `empezar_andar` | De parado a marcha normal | una vez, raíz | 1,8 | — | — |
| `parar` | De marcha normal a parado | una vez, raíz | 2,3 | — | — |
| `empezar_correr` | De parado a carrera | una vez, raíz | 2,0 | — | — |
| `parar_carrera` | De carrera a parado | una vez, raíz | 1,73 | — | — |
| `andar_baston` | Persona mayor con bastón en la mano derecha | ciclo | 1,4 | 0,6 | baston |

## Vida cotidiana (43)

| Clip | Qué hace | Tipo | s | m/s | Útil |
|---|---|---|---|---|---|
| `espera` | De pie, tranquilo | ciclo | 4,03 | — | — |
| `espera_b` | De pie, cambia el peso y mira alrededor | ciclo | 5,63 | — | — |
| `espera_c` | De pie, mira a los lados | ciclo | 4,97 | — | — |
| `espera_mayor` | De pie, persona mayor, manos a la espalda | ciclo | 5,0 | — | — |
| `espera_semaforo` | En el paso de peatones: mira a un lado y a otro | ciclo | 6,0 | — | — |
| `espera_autobus` | En la parada: se asoma, mira la hora y vuelve a esperar | ciclo | 9,0 | — | — |
| `sentarse` | Se sienta en un asiento de 45 cm que tiene detrás | una vez | 1,8 | — | — |
| `levantarse` | Se levanta del asiento | una vez | 1,67 | — | — |
| `sentado` | Sentado, manos en el regazo | ciclo | 5,0 | — | — |
| `sentado_mirando` | Sentado, mira pasar a la gente | ciclo | 7,0 | — | — |
| `sentado_relajado` | Descansa recostado con una pierna cruzada | ciclo | 6,0 | — | — |
| `beber_de_pie` | Bebe de un vaso que lleva en la mano | ciclo | 5,0 | — | vaso_r |
| `beber_sentado` | Bebe sentado a la mesa | ciclo | 6,0 | — | vaso_r |
| `comer_sentado` | Come con cubiertos en una mesa de 74 cm | ciclo | 5,0 | — | cubiertos |
| `comer_de_pie` | Come un bocadillo de pie | ciclo | 5,0 | — | bocadillo |
| `movil_mirar` | Mira el teléfono de pie | ciclo | 6,0 | — | movil_r |
| `movil_escribir` | Escribe en el teléfono con las dos manos | ciclo | 5,0 | — | movil_r |
| `movil_llamar` | Habla por teléfono | ciclo | 6,0 | — | movil_oreja_r |
| `movil_sentado` | Mira el teléfono sentado | ciclo | 6,0 | — | movil_r |
| `movil_andar` | Anda mirando el teléfono | ciclo | 1,4 | 1,04 | movil_r |
| `movil_andar_llamada` | Anda hablando por teléfono | ciclo | 1,13 | 1,27 | movil_oreja_r |
| `llevar_bolsa_andar` | Anda con una bolsa en la mano derecha | ciclo | 1,07 | 1,49 | bolsa_r |
| `coger_estante` | Coge un producto de un estante a 1,35 m y lo baja | una vez | 2,8 | — | — |
| `pagar` | Paga en un mostrador de 1 m y recoge el cambio | una vez | 4,0 | — | — |
| `mirar_escaparate` | Se detiene a mirar un escaparate | ciclo | 7,0 | — | — |
| `teclear` | Escribe sentado ante un teclado, mesa de 74 cm | ciclo | 5,0 | — | — |
| `barrer` | Barre con una escoba | ciclo | 2,0 | — | escoba |
| `cargar_caja_andar` | Anda con una caja en brazos | ciclo | 1,4 | 1,04 | caja |
| `coger_caja_suelo` | Se agacha doblando las rodillas y levanta una caja | una vez | 3,4 | — | caja |
| `abrir_puerta_empujar` | Baja la manilla y empuja la puerta | una vez | 2,2 | — | puerta |
| `abrir_puerta_tirar` | Baja la manilla y tira de la puerta | una vez | 2,4 | — | puerta |
| `cerrar_puerta` | Cierra la puerta empujándola por la manilla | una vez | 2,0 | — | puerta |
| `conduciendo` | Conduce: manos en el volante y pequeñas correcciones | ciclo | 5,0 | — | volante |
| `entrar_coche` | Entra en el coche por la izquierda y coge el volante | una vez | 2,8 | — | volante |
| `salir_coche` | Sale del coche y queda de pie a su lado | una vez | 2,6 | — | volante |
| `subir_autobus` | Sube dos peldaños de 20 cm agarrado a la barra | una vez, raíz | 2,6 | — | — |
| `bajar_autobus` | Baja dos peldaños de 20 cm agarrado a la barra | una vez, raíz | 2,6 | — | — |
| `autobus_de_pie` | Viaja de pie agarrado a una barra vertical | ciclo | 5,0 | — | barra |
| `dormir_boca_arriba` | Duerme boca arriba | ciclo | 5,0 | — | cama |
| `dormir_de_lado` | Duerme de lado | ciclo | 5,0 | — | cama |
| `acostarse` | Desde sentado en la cama, se tumba | una vez | 2,4 | — | cama |
| `incorporarse` | Desde tumbado, se sienta en la cama | una vez | 2,2 | — | cama |
| `apoyado_pared` | Descansa apoyado de espaldas en una pared | ciclo | 6,0 | — | — |

## Interacciones sociales (19)

| Clip | Qué hace | Tipo | s | m/s | Útil |
|---|---|---|---|---|---|
| `conversar_a` | Habla acompañando con las manos | ciclo | 5,87 | — | — |
| `conversar_b` | Habla con gestos más vivos | ciclo | 3,97 | — | — |
| `conversar_c` | Explica y señala con una mano | ciclo | 4,83 | — | — |
| `escuchar_a` | Escucha y asiente | ciclo | 4,5 | — | — |
| `escuchar_b` | Escucha de brazos cruzados | ciclo | 6,0 | — | — |
| `reir` | Se ríe con ganas | ciclo | 3,5 | — | — |
| `saludar_mano` | Saluda con la mano en alto | una vez | 2,5 | — | — |
| `saludar_cerca` | Saludo breve a media altura | una vez | 2,2 | — | — |
| `despedirse` | Se despide agitando la mano | una vez | 2,8 | — | — |
| `encogerse_hombros` | No lo sabe | una vez | 2,27 | — | — |
| `sentado_hablando` | Conversa sentado | ciclo | 5,87 | — | — |
| `estrechar_mano` | Da la mano a quien tiene delante (separación entre orígenes: 1,00 m) | una vez | 2,8 | — | — |
| `abrazar` | Abraza a quien tiene delante (separación entre orígenes: 0,42 m) | una vez | 3,5 | — | — |
| `saludo_dos_besos` | Saluda con dos besos (separación entre orígenes: 0,56 m) | una vez | 3,0 | — | — |
| `senalar` | Señala una dirección al frente y a su derecha | una vez | 2,5 | — | — |
| `andar_conversando` | Anda junto a alguien (a su izquierda) y le habla | ciclo | 4,2 | 1,04 | — |
| `andar_escuchando` | Anda junto a alguien (a su derecha) y le escucha | ciclo | 4,2 | 1,04 | — |
| `andar_del_brazo` | Anda cogido del brazo de quien va a su izquierda (separación lateral: 0,46 m) | ciclo | 1,4 | 0,79 | — |
| `andar_del_brazo_b` | Pareja del anterior: pasa la mano por el brazo de quien va a su derecha | ciclo | 1,4 | 0,79 | — |

## Vida religiosa y procesional (52)

| Clip | Qué hace | Tipo | s | m/s | Útil |
|---|---|---|---|---|---|
| `rezar_de_pie` | Reza de pie con las manos juntas | ciclo | 6,0 | — | — |
| `rezar_sentado` | Reza sentado, inclinado y con las manos juntas | ciclo | 6,0 | — | — |
| `misa_de_pie` | Asiste a misa de pie, manos cogidas delante | ciclo | 7,0 | — | — |
| `misa_sentado` | Escucha la homilía sentado | ciclo | 7,0 | — | — |
| `inclinacion` | Inclinación de respeto | una vez | 2,4 | — | — |
| `golpe_pecho` | Yo confieso: se golpea el pecho tres veces | una vez | 3,0 | — | — |
| `santiguarse` | Señal de la cruz: frente, pecho, hombro izquierdo, hombro derecho y beso | una vez | 3,8 | — | — |
| `persignarse` | Tres cruces con el pulgar en frente, labios y pecho, y después se santigua | una vez | 6,4 | — | — |
| `comulgar` | Recibe la comunión en la mano y comulga | una vez | 4,0 | — | — |
| `arrodillarse` | Se arrodilla: adelanta el pie izquierdo, apoya la rodilla derecha y después la izquierda | una vez | 2,8 | — | — |
| `levantarse_de_rodillas` | Se levanta: pie izquierdo delante, empuja y junta los pies | una vez | 2,67 | — | — |
| `de_rodillas_rezando` | De rodillas, manos juntas | ciclo | 6,0 | — | — |
| `de_rodillas` | De rodillas, brazos caídos (enlace con arrodillarse) | ciclo | 5,0 | — | — |
| `genuflexion` | Genuflexión: baja la rodilla derecha hasta el suelo y se levanta | una vez | 2,93 | — | — |
| `cirio_izq_andar` | Procesión con cirio; el centro de la calle queda a su izquierda | ciclo | 1,6 | 0,53 | cirio |
| `cirio_izq_parado` | Parado con cirio; el centro de la calle queda a su izquierda | ciclo | 5,0 | — | cirio |
| `trono_izq_andar` | Portador con el varal en el hombro izquierdo, paso corto y acompasado | ciclo | 1,6 | 0,33 | varal |
| `trono_izq_parado` | Portador parado, varal en el hombro izquierdo | ciclo | 5,0 | — | varal |
| `cirio_der_andar` | Procesión con cirio; el centro de la calle queda a su derecha | ciclo | 1,6 | 0,53 | cirio |
| `cirio_der_parado` | Parado con cirio; el centro de la calle queda a su derecha | ciclo | 5,0 | — | cirio |
| `trono_der_andar` | Portador con el varal en el hombro derecho, paso corto y acompasado | ciclo | 1,6 | 0,33 | varal |
| `trono_der_parado` | Portador parado, varal en el hombro derecho | ciclo | 5,0 | — | varal |
| `cruz_andar` | Cruz procesional, andando | ciclo | 1,6 | 0,53 | cruz |
| `cruz_parado` | Cruz procesional, parado | ciclo | 5,0 | — | cruz |
| `farol_andar` | Farol de asta, andando | ciclo | 1,6 | 0,53 | farol |
| `farol_parado` | Farol de asta, parado | ciclo | 5,0 | — | farol |
| `estandarte_andar` | Estandarte, algo echado hacia delante, andando | ciclo | 1,6 | 0,53 | estandarte |
| `estandarte_parado` | Estandarte, algo echado hacia delante, parado | ciclo | 5,0 | — | estandarte |
| `trono_izq_levantar` | Levantada a la vez: desde flexión, varal en el hombro izquierdo | una vez | 2,5 | — | varal |
| `trono_der_levantar` | Levantada a la vez: varal en el hombro derecho | una vez | 2,5 | — | varal |
| `trono_izq_bajar` | Bajada a la vez, varal en el hombro izquierdo | una vez | 2,5 | — | varal |
| `trono_der_bajar` | Bajada a la vez, varal en el hombro derecho | una vez | 2,5 | — | varal |
| `cirio_izq_salida` | Arranca el cortejo: de parado a paso lento, con cirio | una vez, raíz | 3,2 | — | cirio |
| `cirio_der_salida` | Arranca el cortejo, con cirio al otro lado | una vez, raíz | 3,2 | — | cirio |
| `cirio_izq_llegada` | Se detiene el cortejo, con cirio | una vez, raíz | 3,2 | — | cirio |
| `cirio_der_llegada` | Se detiene el cortejo, con cirio al otro lado | una vez, raíz | 3,2 | — | cirio |
| `trono_izq_salida` | Los portadores rompen a andar a la vez, hombro izquierdo | una vez, raíz | 3,2 | — | varal |
| `trono_der_salida` | Los portadores rompen a andar a la vez, hombro derecho | una vez, raíz | 3,2 | — | varal |
| `trono_izq_llegada` | Los portadores se detienen a la vez, hombro izquierdo | una vez, raíz | 3,2 | — | varal |
| `trono_der_llegada` | Los portadores se detienen a la vez, hombro derecho | una vez, raíz | 3,2 | — | varal |
| `tambor_andar` | Toca el tambor desfilando a paso lento | ciclo | 1,6 | 0,53 | tambor |
| `tambor_parado` | Toca el tambor, parado | ciclo | 3,2 | — | tambor |
| `corneta_andar` | Toca la corneta desfilando a paso lento | ciclo | 1,6 | 0,53 | corneta |
| `corneta_parado` | Toca la corneta, parado | ciclo | 3,2 | — | corneta |
| `clarinete_andar` | Toca el clarinete desfilando a paso lento | ciclo | 1,6 | 0,53 | clarinete |
| `clarinete_parado` | Toca el clarinete, parado | ciclo | 3,2 | — | clarinete |
| `gaita_andar` | Toca la gaita desfilando a paso lento | ciclo | 1,6 | 0,53 | gaita |
| `gaita_parado` | Toca la gaita, parado | ciclo | 3,2 | — | gaita |
| `bombo_andar` | Toca el bombo desfilando a paso lento | ciclo | 1,6 | 0,53 | bombo |
| `bombo_parado` | Toca el bombo, parado | ciclo | 3,2 | — | bombo |
| `platillos_andar` | Toca los platillos desfilando a paso lento | ciclo | 1,6 | 0,53 | platillos |
| `platillos_parado` | Toca los platillos, parado | ciclo | 3,2 | — | platillos |
