# Inventario de animaciones · 0.39.0-alpha.1

Se genera con `audit/fluidez39/inventario.mjs`, que lee los archivos reales de animación y el código del juego. La biblioteca tiene **373 clips**: los 143 de la 1.0 y 230 de la 2.0.

| Estado | Clips | De los 143 de la 1.0 | Qué significa |
|---|---|---|---|
| Integrada | 71 | 36 | En el juego y en uso. Eran 50 en la 0.38.3 |
| Disponible sin integrar | 124 | 43 | Lista para usar, falta la acción que la llame |
| Compatible | 24 | 0 | Lista, pero no existe para los siete cuerpos |
| Incompleta | 117 | 64 | Necesita un objeto que el juego aún no tiene: trono, cirio, vehículo, bastón, móvil… |
| Necesita correcciones | 37 | 0 | La biblioteca anota un defecto o está sin contrastar |
| Necesita retargeting | 0 | 0 | Todos los clips usan el mismo esqueleto |
| Duplicada | 0 | 0 | No hay dos clips con el mismo contenido |

«Duplicada» compara contenido exacto. Puede haber clips parecidos entre la 1.0 y la 2.0.

### Desplazamiento

| Id | Clip | Qué hace | Cuerpos | Estado | Nota |
|---|---|---|---|---|---|
| DES-001 | `andar_lento` | Paseo tranquilo | 7 | Integrada |  |
| DES-002 | `andar` | Marcha normal | 7 | Integrada |  |
| DES-003 | `andar_b` | Marcha normal, otra persona | 7 | Integrada |  |
| DES-004 | `andar_c` | Marcha normal, tercera variante, más suelta | 7 | Integrada |  |
| DES-005 | `andar_deprisa` | Paso ligero | 7 | Integrada |  |
| DES-006 | `correr` | Carrera suave | 7 | Integrada |  |
| DES-007 | `esprintar` | Carrera rápida | 7 | Disponible sin integrar |  |
| DES-008 | `andar_mayor` | Marcha de persona mayor: paso corto, tronco algo vencido, brazos con poco vuelo | 7 | Integrada |  |
| DES-009 | `andar_nino` | Marcha infantil, viva y con más brazo | 7 | Integrada |  |
| DES-010 | `andar_corpulento` | Marcha de persona corpulenta: brazos separados y tronco atrás | 7 | Integrada |  |
| DES-011 | `andar_relajado` | Marcha relajada | 7 | Integrada |  |
| DES-012 | `andar_con_prisa` | Marcha apurada | 7 | Integrada |  |
| DES-013 | `andar_cojeando` | Marcha con molestia en una pierna | 7 | Disponible sin integrar |  |
| DES-014 | `cuesta_arriba` | Subir una pendiente del 10 % | 7 | Integrada |  |
| DES-015 | `cuesta_abajo` | Bajar una pendiente del 10 % | 7 | Integrada |  |
| DES-016 | `cuesta_arriba_fuerte` | Subir una pendiente del 18 % | 7 | Integrada |  |
| DES-017 | `cuesta_abajo_fuerte` | Bajar una pendiente del 18 % | 7 | Integrada |  |
| DES-018 | `subir_escaleras` | Subir escalones de 16,5 × 30 cm, dos por ciclo | 7 | Integrada |  |
| DES-019 | `bajar_escaleras` | Bajar escalones de 16,5 × 30 cm, dos por ciclo | 7 | Integrada |  |
| DES-020 | `girar_90_izq` | Girar 90° a su izquierda sin avanzar | 7 | Disponible sin integrar |  |
| DES-021 | `girar_90_der` | Girar 90° a su derecha sin avanzar | 7 | Disponible sin integrar |  |
| DES-022 | `media_vuelta` | Media vuelta sin avanzar | 7 | Disponible sin integrar |  |
| DES-023 | `andar_giro_izq` | Doblar una esquina a su izquierda sin parar | 7 | Disponible sin integrar |  |
| DES-024 | `andar_giro_der` | Doblar una esquina a su derecha sin parar | 7 | Disponible sin integrar |  |
| DES-025 | `empezar_andar` | De parado a marcha normal | 7 | Disponible sin integrar |  |
| DES-026 | `parar` | De marcha normal a parado | 7 | Disponible sin integrar |  |
| DES-027 | `empezar_correr` | De parado a carrera | 7 | Disponible sin integrar |  |
| DES-028 | `parar_carrera` | De carrera a parado | 7 | Disponible sin integrar |  |
| DES-029 | `andar_baston` | Persona mayor con bastón en la mano derecha | 7 | Incompleta | necesita baston |

### Vida

| Id | Clip | Qué hace | Cuerpos | Estado | Nota |
|---|---|---|---|---|---|
| VID-001 | `espera` | De pie, tranquilo | 7 | Integrada |  |
| VID-002 | `espera_b` | De pie, cambia el peso y mira alrededor | 7 | Integrada |  |
| VID-003 | `espera_c` | De pie, mira a los lados | 7 | Integrada |  |
| VID-004 | `espera_mayor` | De pie, persona mayor, manos a la espalda | 7 | Integrada |  |
| VID-005 | `espera_semaforo` | En el paso de peatones: mira a un lado y a otro | 7 | Disponible sin integrar |  |
| VID-006 | `espera_autobus` | En la parada: se asoma, mira la hora y vuelve a esperar | 7 | Disponible sin integrar |  |
| VID-007 | `sentarse` | Se sienta en un asiento de 45 cm que tiene detrás | 7 | Integrada |  |
| VID-008 | `levantarse` | Se levanta del asiento | 7 | Integrada |  |
| VID-009 | `sentado` | Sentado, manos en el regazo | 7 | Disponible sin integrar |  |
| VID-010 | `sentado_mirando` | Sentado, mira pasar a la gente | 7 | Integrada |  |
| VID-011 | `sentado_relajado` | Descansa recostado con una pierna cruzada | 6 | Integrada |  |
| VID-012 | `beber_de_pie` | Bebe de un vaso que lleva en la mano | 7 | Incompleta | necesita vaso_r |
| VID-013 | `beber_sentado` | Bebe sentado a la mesa | 7 | Incompleta | necesita vaso_r |
| VID-014 | `comer_sentado` | Come con cubiertos en una mesa de 74 cm | 7 | Incompleta | necesita cubiertos |
| VID-015 | `comer_de_pie` | Come un bocadillo de pie | 7 | Incompleta | necesita bocadillo |
| VID-016 | `movil_mirar` | Mira el teléfono de pie | 7 | Incompleta | necesita movil_r |
| VID-017 | `movil_escribir` | Escribe en el teléfono con las dos manos | 7 | Incompleta | necesita movil_r |
| VID-018 | `movil_llamar` | Habla por teléfono | 7 | Incompleta | necesita movil_oreja_r |
| VID-019 | `movil_sentado` | Mira el teléfono sentado | 7 | Incompleta | necesita movil_r |
| VID-020 | `movil_andar` | Anda mirando el teléfono | 7 | Incompleta | necesita movil_r |
| VID-021 | `movil_andar_llamada` | Anda hablando por teléfono | 7 | Incompleta | necesita movil_oreja_r |
| VID-022 | `llevar_bolsa_andar` | Anda con una bolsa en la mano derecha | 7 | Incompleta | necesita bolsa_r |
| VID-023 | `coger_estante` | Coge un producto de un estante a 1,35 m y lo baja | 7 | Disponible sin integrar |  |
| VID-024 | `pagar` | Paga en un mostrador de 1 m y recoge el cambio | 7 | Disponible sin integrar |  |
| VID-025 | `mirar_escaparate` | Se detiene a mirar un escaparate | 7 | Disponible sin integrar |  |
| VID-026 | `teclear` | Escribe sentado ante un teclado, mesa de 74 cm | 7 | Disponible sin integrar |  |
| VID-027 | `barrer` | Barre con una escoba | 7 | Incompleta | necesita escoba |
| VID-028 | `cargar_caja_andar` | Anda con una caja en brazos | 7 | Incompleta | necesita caja |
| VID-029 | `coger_caja_suelo` | Se agacha doblando las rodillas y levanta una caja | 7 | Incompleta | necesita caja |
| VID-030 | `abrir_puerta_empujar` | Baja la manilla y empuja la puerta | 7 | Incompleta | necesita puerta |
| VID-031 | `abrir_puerta_tirar` | Baja la manilla y tira de la puerta | 7 | Incompleta | necesita puerta |
| VID-032 | `cerrar_puerta` | Cierra la puerta empujándola por la manilla | 7 | Incompleta | necesita puerta |
| VID-033 | `conduciendo` | Conduce: manos en el volante y pequeñas correcciones | 6 | Incompleta | necesita volante |
| VID-034 | `entrar_coche` | Entra en el coche por la izquierda y coge el volante | 6 | Incompleta | necesita volante |
| VID-035 | `salir_coche` | Sale del coche y queda de pie a su lado | 6 | Incompleta | necesita volante |
| VID-036 | `subir_autobus` | Sube dos peldaños de 20 cm agarrado a la barra | 7 | Disponible sin integrar |  |
| VID-037 | `bajar_autobus` | Baja dos peldaños de 20 cm agarrado a la barra | 7 | Disponible sin integrar |  |
| VID-038 | `autobus_de_pie` | Viaja de pie agarrado a una barra vertical | 7 | Incompleta | necesita barra |
| VID-039 | `dormir_boca_arriba` | Duerme boca arriba | 7 | Incompleta | necesita cama |
| VID-040 | `dormir_de_lado` | Duerme de lado | 7 | Incompleta | necesita cama |
| VID-041 | `acostarse` | Desde sentado en la cama, se tumba | 7 | Incompleta | necesita cama |
| VID-042 | `incorporarse` | Desde tumbado, se sienta en la cama | 7 | Incompleta | necesita cama |
| VID-043 | `apoyado_pared` | Descansa apoyado de espaldas en una pared | 7 | Disponible sin integrar |  |

### Social

| Id | Clip | Qué hace | Cuerpos | Estado | Nota |
|---|---|---|---|---|---|
| SOC-001 | `conversar_a` | Habla acompañando con las manos | 7 | Integrada |  |
| SOC-002 | `conversar_b` | Habla con gestos más vivos | 7 | Integrada |  |
| SOC-003 | `conversar_c` | Explica y señala con una mano | 7 | Disponible sin integrar |  |
| SOC-004 | `escuchar_a` | Escucha y asiente | 7 | Integrada |  |
| SOC-005 | `escuchar_b` | Escucha de brazos cruzados | 7 | Integrada |  |
| SOC-006 | `reir` | Se ríe con ganas | 7 | Disponible sin integrar |  |
| SOC-007 | `saludar_mano` | Saluda con la mano en alto | 7 | Integrada |  |
| SOC-008 | `saludar_cerca` | Saludo breve a media altura | 7 | Disponible sin integrar |  |
| SOC-009 | `despedirse` | Se despide agitando la mano | 7 | Disponible sin integrar |  |
| SOC-010 | `encogerse_hombros` | No lo sabe | 7 | Integrada |  |
| SOC-011 | `sentado_hablando` | Conversa sentado | 7 | Disponible sin integrar |  |
| SOC-012 | `estrechar_mano` | Da la mano a quien tiene delante (separación entre orígenes: 1,00 m) | 7 | Disponible sin integrar |  |
| SOC-013 | `abrazar` | Abraza a quien tiene delante (separación entre orígenes: 0,42 m) | 7 | Disponible sin integrar |  |
| SOC-014 | `saludo_dos_besos` | Saluda con dos besos (separación entre orígenes: 0,56 m) | 7 | Disponible sin integrar |  |
| SOC-015 | `senalar` | Señala una dirección al frente y a su derecha | 7 | Integrada |  |
| SOC-016 | `andar_conversando` | Anda junto a alguien (a su izquierda) y le habla | 7 | Integrada |  |
| SOC-017 | `andar_escuchando` | Anda junto a alguien (a su derecha) y le escucha | 7 | Integrada |  |
| SOC-018 | `andar_del_brazo` | Anda cogido del brazo de quien va a su izquierda (separación lateral: 0,46 m) | 7 | Disponible sin integrar |  |
| SOC-019 | `andar_del_brazo_b` | Pareja del anterior: pasa la mano por el brazo de quien va a su derecha | 7 | Disponible sin integrar |  |

### Religiosa

| Id | Clip | Qué hace | Cuerpos | Estado | Nota |
|---|---|---|---|---|---|
| REL-001 | `rezar_de_pie` | Reza de pie con las manos juntas | 7 | Integrada |  |
| REL-002 | `rezar_sentado` | Reza sentado, inclinado y con las manos juntas | 7 | Disponible sin integrar |  |
| REL-003 | `misa_de_pie` | Asiste a misa de pie, manos cogidas delante | 7 | Disponible sin integrar |  |
| REL-004 | `misa_sentado` | Escucha la homilía sentado | 7 | Disponible sin integrar |  |
| REL-005 | `inclinacion` | Inclinación de respeto | 7 | Disponible sin integrar |  |
| REL-006 | `golpe_pecho` | Yo confieso: se golpea el pecho tres veces | 7 | Disponible sin integrar |  |
| REL-007 | `santiguarse` | Señal de la cruz: frente, pecho, hombro izquierdo, hombro derecho y beso | 7 | Integrada |  |
| REL-008 | `persignarse` | Tres cruces con el pulgar en frente, labios y pecho, y después se santigua | 7 | Disponible sin integrar |  |
| REL-009 | `comulgar` | Recibe la comunión en la mano y comulga | 7 | Disponible sin integrar |  |
| REL-010 | `arrodillarse` | Se arrodilla: adelanta el pie izquierdo, apoya la rodilla derecha y después la izquierda | 7 | Disponible sin integrar |  |
| REL-011 | `levantarse_de_rodillas` | Se levanta: pie izquierdo delante, empuja y junta los pies | 7 | Disponible sin integrar |  |
| REL-012 | `de_rodillas_rezando` | De rodillas, manos juntas | 7 | Disponible sin integrar |  |
| REL-013 | `de_rodillas` | De rodillas, brazos caídos (enlace con arrodillarse) | 7 | Disponible sin integrar |  |
| REL-014 | `genuflexion` | Genuflexión: baja la rodilla derecha hasta el suelo y se levanta | 7 | Disponible sin integrar |  |
| REL-015 | `cirio_izq_andar` | Procesión con cirio; el centro de la calle queda a su izquierda | 7 | Incompleta | necesita cirio |
| REL-016 | `cirio_izq_parado` | Parado con cirio; el centro de la calle queda a su izquierda | 7 | Incompleta | necesita cirio |
| REL-017 | `trono_izq_andar` | Portador con el varal en el hombro izquierdo, paso corto y acompasado | 7 | Incompleta | necesita varal |
| REL-018 | `trono_izq_parado` | Portador parado, varal en el hombro izquierdo | 7 | Incompleta | necesita varal |
| REL-019 | `cirio_der_andar` | Procesión con cirio; el centro de la calle queda a su derecha | 7 | Incompleta | necesita cirio |
| REL-020 | `cirio_der_parado` | Parado con cirio; el centro de la calle queda a su derecha | 7 | Incompleta | necesita cirio |
| REL-021 | `trono_der_andar` | Portador con el varal en el hombro derecho, paso corto y acompasado | 7 | Incompleta | necesita varal |
| REL-022 | `trono_der_parado` | Portador parado, varal en el hombro derecho | 7 | Incompleta | necesita varal |
| REL-023 | `cruz_andar` | Cruz procesional, andando | 7 | Incompleta | necesita cruz |
| REL-024 | `cruz_parado` | Cruz procesional, parado | 7 | Incompleta | necesita cruz |
| REL-025 | `farol_andar` | Farol de asta, andando | 7 | Incompleta | necesita farol |
| REL-026 | `farol_parado` | Farol de asta, parado | 7 | Incompleta | necesita farol |
| REL-027 | `estandarte_andar` | Estandarte, algo echado hacia delante, andando | 7 | Incompleta | necesita estandarte |
| REL-028 | `estandarte_parado` | Estandarte, algo echado hacia delante, parado | 7 | Incompleta | necesita estandarte |
| REL-029 | `trono_izq_levantar` | Levantada a la vez: desde flexión, varal en el hombro izquierdo | 7 | Incompleta | necesita varal |
| REL-030 | `trono_der_levantar` | Levantada a la vez: varal en el hombro derecho | 7 | Incompleta | necesita varal |
| REL-031 | `trono_izq_bajar` | Bajada a la vez, varal en el hombro izquierdo | 7 | Incompleta | necesita varal |
| REL-032 | `trono_der_bajar` | Bajada a la vez, varal en el hombro derecho | 7 | Incompleta | necesita varal |
| REL-033 | `cirio_izq_salida` | Arranca el cortejo: de parado a paso lento, con cirio | 7 | Incompleta | necesita cirio |
| REL-034 | `cirio_der_salida` | Arranca el cortejo, con cirio al otro lado | 7 | Incompleta | necesita cirio |
| REL-035 | `cirio_izq_llegada` | Se detiene el cortejo, con cirio | 7 | Incompleta | necesita cirio |
| REL-036 | `cirio_der_llegada` | Se detiene el cortejo, con cirio al otro lado | 7 | Incompleta | necesita cirio |
| REL-037 | `trono_izq_salida` | Los portadores rompen a andar a la vez, hombro izquierdo | 7 | Incompleta | necesita varal |
| REL-038 | `trono_der_salida` | Los portadores rompen a andar a la vez, hombro derecho | 7 | Incompleta | necesita varal |
| REL-039 | `trono_izq_llegada` | Los portadores se detienen a la vez, hombro izquierdo | 7 | Incompleta | necesita varal |
| REL-040 | `trono_der_llegada` | Los portadores se detienen a la vez, hombro derecho | 7 | Incompleta | necesita varal |
| REL-041 | `tambor_andar` | Toca el tambor desfilando a paso lento | 7 | Incompleta | necesita tambor |
| REL-042 | `tambor_parado` | Toca el tambor, parado | 7 | Incompleta | necesita tambor |
| REL-043 | `corneta_andar` | Toca la corneta desfilando a paso lento | 7 | Incompleta | necesita corneta |
| REL-044 | `corneta_parado` | Toca la corneta, parado | 7 | Incompleta | necesita corneta |
| REL-045 | `clarinete_andar` | Toca el clarinete desfilando a paso lento | 7 | Incompleta | necesita clarinete |
| REL-046 | `clarinete_parado` | Toca el clarinete, parado | 7 | Incompleta | necesita clarinete |
| REL-047 | `gaita_andar` | Toca la gaita desfilando a paso lento | 7 | Incompleta | necesita gaita |
| REL-048 | `gaita_parado` | Toca la gaita, parado | 7 | Incompleta | necesita gaita |
| REL-049 | `bombo_andar` | Toca el bombo desfilando a paso lento | 6 | Incompleta | necesita bombo |
| REL-050 | `bombo_parado` | Toca el bombo, parado | 6 | Incompleta | necesita bombo |
| REL-051 | `platillos_andar` | Toca los platillos desfilando a paso lento | 7 | Incompleta | necesita platillos |
| REL-052 | `platillos_parado` | Toca los platillos, parado | 7 | Incompleta | necesita platillos |

### Movimiento

| Id | Clip | Qué hace | Cuerpos | Estado | Nota |
|---|---|---|---|---|---|
| MOV-001 | `trote` | Trote suave, para calentar o hacer footing | 7 | Integrada |  |
| MOV-002 | `esprint` | Carrera a fondo | 5 | Integrada |  |
| MOV-003 | `andar_atras` | Anda hacia atrás sin dejar de mirar al frente | 7 | Disponible sin integrar |  |
| MOV-004 | `lateral_izq` | Pasos laterales hacia su izquierda | 7 | Necesita correcciones | con reserva: pies: deslizan 56 mm/s en mujer, mayora, adolescente |
| MOV-005 | `lateral_der` | Pasos laterales hacia su derecha | 7 | Necesita correcciones | con reserva: pies: deslizan 56 mm/s en mujer, mayora, adolescente |
| MOV-006 | `diagonal_izq` | Anda en diagonal, adelante y a su izquierda | 7 | Necesita correcciones | con reserva: ciclo: cierra con 5,5° de diferencia en hombre, mujer, robusto, mayor, adolescente |
| MOV-007 | `diagonal_der` | Anda en diagonal, adelante y a su derecha | 7 | Necesita correcciones | con reserva: ciclo: cierra con 5,0° de diferencia en hombre, mujer, robusto, mayor, adolescente |
| MOV-008 | `diagonal_atras_izq` | Anda en diagonal, atrás y a su izquierda | 7 | Disponible sin integrar |  |
| MOV-009 | `diagonal_atras_der` | Anda en diagonal, atrás y a su derecha | 7 | Disponible sin integrar |  |
| MOV-010 | `andar_alegre` | Anda contento, con el paso ligero | 7 | Integrada |  |
| MOV-011 | `andar_triste` | Anda triste, sin ganas | 7 | Disponible sin integrar |  |
| MOV-012 | `andar_abatido` | Anda hundido, arrastrando el ánimo | 7 | Disponible sin integrar |  |
| MOV-013 | `andar_timido` | Anda encogido, con timidez | 7 | Integrada |  |
| MOV-014 | `andar_seguro` | Anda seguro de sí mismo | 7 | Integrada |  |
| MOV-015 | `andar_presumido` | Anda presumiendo | 7 | Integrada |  |
| MOV-016 | `andar_anciano` | Anda encorvado, muy despacio | 5 | Integrada |  |
| MOV-017 | `andar_rodilla_mala` | Anda con dolor en la rodilla izquierda | 7 | Integrada |  |
| MOV-018 | `andar_vivo` | Anda con energía | 7 | Integrada |  |
| MOV-019 | `andar_balanceo` | Anda moviendo los hombros | 7 | Disponible sin integrar |  |
| MOV-020 | `andar_euforico` | Anda dando casi saltos de alegría | 7 | Integrada |  |
| MOV-021 | `andar_solemne` | Anda erguido y ceremonioso | 7 | Disponible sin integrar |  |
| MOV-022 | `andar_cansado` | Anda agotado: hombros caídos, cabeza baja y paso corto | 7 | Integrada |  |
| MOV-023 | `agacharse` | Se agacha y queda en guardia baja | 7 | Integrada | con reserva: pies: deslizan 82 mm/s |
| MOV-024 | `agachado` | Agachado, quieto | 7 | Integrada |  |
| MOV-025 | `incorporarse_agachado` | Se pone de pie desde agachado | 7 | Integrada | con reserva: pies: deslizan 85 mm/s |
| MOV-026 | `andar_agachado` | Anda agachado | 5 | Integrada |  |
| MOV-027 | `saltar` | Salta en el sitio | 5 | Compatible |  |
| MOV-028 | `saltar_alto` | Salta en el sitio con fuerza | 5 | Compatible |  |
| MOV-029 | `saltar_adelante` | Salta hacia delante con los pies juntos | 5 | Necesita correcciones | con reserva: pies: deslizan 62 mm/s en hombre, robusto |
| MOV-030 | `saltar_corriendo` | Salta un obstáculo sin dejar de correr | 5 | Necesita correcciones | con reserva: pies: deslizan 94 mm/s en mujer, robusto, adolescente, nino |
| MOV-031 | `salto_impulso` | Salto por partes: flexión y despegue | 5 | Compatible |  |
| MOV-032 | `salto_aire` | Salto por partes: en el aire, se mantiene mientras dure | 5 | Integrada |  |
| MOV-033 | `salto_aterriza` | Salto por partes: toca suelo, amortigua y se endereza | 5 | Integrada | con reserva: pies: deslizan 84 mm/s en mujer, adolescente |
| MOV-034 | `aterrizar_fuerte` | Cae desde alto: se encoge del todo y se levanta | 5 | Necesita correcciones | con reserva: pies: deslizan 67 mm/s |
| MOV-035 | `girar_45_izq` | Gira 45° a su izquierda sin avanzar | 7 | Disponible sin integrar |  |
| MOV-036 | `girar_45_der` | Gira 45° a su derecha sin avanzar | 7 | Disponible sin integrar |  |
| MOV-037 | `correr_giro_izq` | Corre y cambia de dirección 90° a su izquierda | 5 | Necesita correcciones | con reserva: pies: deslizan 66 mm/s en hombre, robusto |
| MOV-038 | `correr_giro_der` | Corre y cambia de dirección 90° a su derecha | 5 | Compatible |  |
| MOV-039 | `frenazo` | Se detiene de golpe en plena carrera | 5 | Compatible |  |
| MOV-040 | `subir_bordillo` | Sube un bordillo de 15 cm sin parar | 7 | Disponible sin integrar |  |
| MOV-041 | `bajar_bordillo` | Baja un bordillo de 15 cm sin parar | 7 | Disponible sin integrar |  |
| MOV-042 | `andar_irregular` | Anda sobre empedrado o hierba: cada pie busca su apoyo | 7 | Disponible sin integrar |  |
| MOV-043 | `subir_escaleras_rapido` | Sube escaleras deprisa | 5 | Integrada |  |
| MOV-044 | `bajar_escaleras_rapido` | Baja escaleras deprisa | 5 | Integrada | con reserva: pies: deslizan 60 mm/s en hombre, mujer, robusto, adolescente |
| MOV-045 | `subir_escaleras_pasamanos` | Sube despacio agarrado al pasamanos de la derecha | 6 | Compatible |  |
| MOV-046 | `bajar_escaleras_pasamanos` | Baja despacio agarrado al pasamanos de la derecha | 6 | Necesita correcciones | con reserva: pies: deslizan 53 mm/s en hombre, mujer, robusto, mayora |
| MOV-047 | `tropezar` | Tropieza andando y se rehace | 7 | Disponible sin integrar |  |
| MOV-048 | `recuperar_equilibrio` | Pierde el equilibrio de pie, bracea y se rehace | 7 | Disponible sin integrar |  |
| MOV-049 | `recuperar_aliento` | Recupera el aliento con las manos en las rodillas | 7 | Disponible sin integrar |  |
| MOV-050 | `levantarse_suelo` | Se levanta del suelo después de una caída | 5 | Necesita correcciones | con reserva: pies: deslizan 623 mm/s; rodilla: 152° |
| MOV-051 | `andar_bolsillos` | Anda con las manos en los bolsillos | 7 | Integrada |  |
| MOV-052 | `andar_frio` | Anda encogido de frío, abrazándose | 7 | Integrada |  |
| MOV-053 | `empujar_carrito` | Empuja un carrito de la compra, una silla de paseo o un carro de mano a 1 m de alto | 7 | Incompleta | necesita carrito |
| MOV-054 | `empujar_pesado` | Empuja con el cuerpo un objeto pesado | 4 | Compatible |  |
| MOV-055 | `andar_dos_bolsas` | Vuelve de la compra con una bolsa en cada mano | 7 | Incompleta | necesita bolsas |
| MOV-056 | `andar_paraguas` | Anda con el paraguas abierto en la mano derecha | 7 | Incompleta | necesita paraguas_r |
| MOV-057 | `andar_bandeja` | Camarero: anda con una bandeja sobre la mano izquierda | 6 | Incompleta | necesita bandejaH |
| MOV-058 | `pasear_perro` | Pasea con la correa en la mano derecha | 7 | Incompleta | necesita correa_r |
| MOV-059 | `andar_mano_adulto` | Adulto que lleva a un niño de la mano, a su izquierda | 5 | Compatible |  |
| MOV-060 | `andar_mano_nino` | Niño de la mano de un adulto que va a su derecha | 1 | Compatible |  |

### Posturas

| Id | Clip | Qué hace | Cuerpos | Estado | Nota |
|---|---|---|---|---|---|
| POS-001 | `espera_brazos_cruzados` | Espera de brazos cruzados, cambia el peso y mira alrededor | 7 | Integrada |  |
| POS-002 | `espera_bolsillos` | Espera con las manos en los bolsillos | 7 | Integrada |  |
| POS-003 | `espera_un_bolsillo` | Espera relajado con una mano en el bolsillo | 7 | Integrada |  |
| POS-004 | `espera_cadera` | Espera con las manos en las caderas | 7 | Integrada |  |
| POS-005 | `espera_impaciente` | Impaciente: golpea el suelo con el pie, resopla y mira la hora | 7 | Integrada |  |
| POS-006 | `mirar_reloj` | Mira la hora en la muñeca izquierda | 7 | Integrada |  |
| POS-007 | `mirar_arriba` | Mira hacia lo alto, como a una torre o un campanario | 7 | Disponible sin integrar |  |
| POS-008 | `mirar_abajo` | Mira algo que está en el suelo, delante | 7 | Disponible sin integrar |  |
| POS-009 | `mirar_atras` | Se vuelve a mirar por encima del hombro derecho | 7 | Disponible sin integrar |  |
| POS-010 | `mirar_mano_visera` | Se pone la mano de visera para mirar lejos | 7 | Disponible sin integrar |  |
| POS-011 | `rascarse_cabeza` | Se rasca la cabeza, dudando | 7 | Necesita correcciones | con reserva: codo: 160° |
| POS-012 | `rascarse_brazo` | Se rasca el antebrazo izquierdo | 7 | Disponible sin integrar |  |
| POS-013 | `bostezar` | Bosteza tapándose la boca | 7 | Disponible sin integrar |  |
| POS-014 | `estirarse` | Se estira con los brazos en alto | 7 | Disponible sin integrar |  |
| POS-015 | `ajustar_chaqueta` | Se ajusta la chaqueta por las solapas | 7 | Disponible sin integrar |  |
| POS-016 | `sacudir_ropa` | Se sacude la ropa con la mano | 7 | Disponible sin integrar |  |
| POS-017 | `colocarse_pelo` | Se coloca el pelo detrás de la oreja | 7 | Necesita correcciones | con reserva: codo: 152° en hombre, mujer, robusto, mayora, adolescente, nino |
| POS-018 | `frotarse_manos` | Se frota las manos para entrar en calor | 7 | Disponible sin integrar |  |
| POS-019 | `tiritar` | Tirita de frío, encogido | 7 | Disponible sin integrar |  |
| POS-020 | `calor_abanicarse` | Pasa calor: se abanica con la mano | 7 | Disponible sin integrar |  |
| POS-021 | `calor_secarse` | Se seca el sudor de la frente con el dorso de la mano | 7 | Disponible sin integrar |  |
| POS-022 | `estornudar` | Estornuda en el codo | 7 | Disponible sin integrar |  |
| POS-023 | `toser` | Tose en el puño | 7 | Disponible sin integrar |  |
| POS-024 | `apoyado_barandilla` | Apoyado de codos en una barandilla de 1,05 m, mira la ría | 7 | Disponible sin integrar |  |
| POS-025 | `apoyado_hombro` | Apoyado de lado en una pared o farola, a su izquierda | 7 | Disponible sin integrar |  |
| POS-026 | `sentado_inclinado` | Sentado, codos en las rodillas y manos cogidas | 7 | Disponible sin integrar |  |
| POS-027 | `sentado_pensativo` | Sentado, con la barbilla en la mano | 7 | Disponible sin integrar |  |
| POS-028 | `sentado_brazos_cruzados` | Sentado, de brazos cruzados | 7 | Disponible sin integrar |  |
| POS-029 | `sentado_impaciente` | Sentado, mueve la pierna y mira alrededor | 7 | Disponible sin integrar |  |
| POS-030 | `sentado_suelo` | Sentado en el suelo con las piernas recogidas | 5 | Necesita correcciones | con reserva: rodilla: se sale 60 mm de su plano |
| POS-031 | `sentarse_suelo` | Se sienta en el suelo | 5 | Necesita correcciones | con reserva: pies: deslizan 91 mm/s; rodilla: se sale 60 mm de su plano |
| POS-032 | `levantarse_de_suelo` | Se levanta desde sentado en el suelo | 5 | Necesita correcciones | con reserva: pies: deslizan 100 mm/s; rodilla: se sale 60 mm de su plano |
| POS-033 | `despertar` | Se despierta tumbado boca arriba: se mueve, se estira y abre los ojos | 7 | Incompleta | necesita cama |

### Gestos

| Id | Clip | Qué hace | Cuerpos | Estado | Nota |
|---|---|---|---|---|---|
| GES-001 | `conversar_d` | Habla con gestos cortos de una mano | 7 | Integrada |  |
| GES-002 | `conversar_e` | Habla marcando las ideas con las dos manos | 7 | Integrada |  |
| GES-003 | `conversar_f` | Cuenta algo con detalle | 7 | Disponible sin integrar |  |
| GES-004 | `conversar_viva` | Cuenta algo con entusiasmo | 7 | Disponible sin integrar |  |
| GES-005 | `explicar_pizarra` | Explica señalando algo que tiene al lado | 7 | Disponible sin integrar |  |
| GES-006 | `discutir` | Discute con gestos de enfado | 7 | Disponible sin integrar |  |
| GES-007 | `discutir_b` | Protesta y da explicaciones, molesto | 7 | Disponible sin integrar |  |
| GES-008 | `escuchar_c` | Escucha con la mano en la barbilla | 7 | Integrada |  |
| GES-009 | `escuchar_manos_atras` | Escucha con las manos a la espalda y asiente | 7 | Integrada |  |
| GES-010 | `contar_secreto` | Se acerca a contar algo al oído a quien tiene delante (separación: 0,62 m) | 7 | Disponible sin integrar |  |
| GES-011 | `asentir` | Dice que sí con la cabeza | 7 | Integrada |  |
| GES-012 | `negar` | Dice que no con la cabeza | 7 | Disponible sin integrar |  |
| GES-013 | `negar_mano` | Dice que no con la cabeza y con la mano | 7 | Disponible sin integrar |  |
| GES-014 | `llamar_atencion` | Llama a alguien que está lejos con el brazo en alto | 7 | Disponible sin integrar |  |
| GES-015 | `pedir_ayuda` | Pide ayuda agitando los dos brazos por encima de la cabeza | 7 | Disponible sin integrar |  |
| GES-016 | `ven_aqui` | Hace señas con la mano para que alguien se acerque | 7 | Disponible sin integrar |  |
| GES-017 | `alto_mano` | Pide que paren, con la palma hacia delante | 7 | Disponible sin integrar |  |
| GES-018 | `invitar_pasar` | Cede el paso con el brazo | 7 | Disponible sin integrar |  |
| GES-019 | `mostrar` | Presenta o enseña algo con la mano abierta | 7 | Disponible sin integrar |  |
| GES-020 | `senalar_izq` | Señala hacia su izquierda | 7 | Disponible sin integrar |  |
| GES-021 | `senalar_lejos` | Señala algo lejano y alto, y se vuelve hacia quien le escucha | 7 | Disponible sin integrar |  |
| GES-022 | `pulgar_arriba` | Levanta el pulgar: todo bien | 7 | Disponible sin integrar |  |
| GES-023 | `llevarse_mano_pecho` | Da las gracias con la mano en el pecho | 7 | Disponible sin integrar |  |
| GES-024 | `disculparse` | Pide perdón con las palmas abiertas y la cabeza baja | 7 | Disponible sin integrar |  |
| GES-025 | `chocar_mano` | Choca la mano en alto con quien tiene delante (separación: 0,86 m) | 7 | Disponible sin integrar |  |
| GES-026 | `consolar` | Pone la mano en el hombro de quien tiene delante (separación: 0,72 m) | 7 | Disponible sin integrar |  |
| GES-027 | `aplaudir` | Aplaude | 7 | Integrada |  |
| GES-028 | `aplaudir_sentado` | Aplaude sentado | 7 | Disponible sin integrar |  |
| GES-029 | `celebrar` | Celebra una alegría con los puños en alto | 7 | Integrada |  |
| GES-030 | `saltar_alegria` | Da saltos de alegría | 5 | Compatible |  |
| GES-031 | `sorpresa` | Se lleva una sorpresa: da un respingo y se tapa la boca | 7 | Disponible sin integrar |  |
| GES-032 | `preocupado` | Preocupado: se pasa la mano por la nuca y mira al suelo | 7 | Necesita correcciones | con reserva: codo: 166° |
| GES-033 | `tristeza` | Triste: hombros caídos, cabeza baja y suspiro | 7 | Disponible sin integrar |  |
| GES-034 | `llorar` | Llora con la cara entre las manos | 7 | Disponible sin integrar |  |
| GES-035 | `enfado` | Se enfada: aprieta los puños y da un golpe de brazos | 7 | Disponible sin integrar |  |
| GES-036 | `aburrido` | Aburrido: resopla, balancea el cuerpo y mira al techo | 7 | Disponible sin integrar |  |
| GES-037 | `mano_a_la_cabeza` | Se lleva las manos a la cabeza | 7 | Necesita correcciones | con reserva: codo: 163° |
| GES-038 | `sentado_reir` | Se ríe sentado | 7 | Disponible sin integrar |  |
| GES-039 | `hacer_foto` | Hace una foto con el teléfono a dos manos | 7 | Integrada | necesita movil_foto |
| GES-040 | `selfie` | Se hace una foto con el brazo estirado | 7 | Incompleta | necesita movil_r |
| GES-041 | `posar` | Posa para una foto con una mano en la cadera | 7 | Disponible sin integrar |  |
| GES-042 | `posar_victoria` | Posa haciendo el signo de la victoria | 5 | Compatible |  |
| GES-043 | `posar_grupo` | Posa en grupo: brazo por encima del hombro de quien está a su izquierda | 7 | Disponible sin integrar |  |

### Cotidiano

| Id | Clip | Qué hace | Cuerpos | Estado | Nota |
|---|---|---|---|---|---|
| COT-001 | `leer_de_pie` | Lee un libro de pie | 7 | Incompleta | necesita libro |
| COT-002 | `leer_sentado` | Lee sentado | 7 | Incompleta | necesita libro |
| COT-003 | `pasar_pagina` | Pasa la página de un libro, de pie | 7 | Incompleta | necesita libro |
| COT-004 | `escribir_sentado` | Escribe a mano en una mesa de 74 cm | 7 | Incompleta | necesita boli_r |
| COT-005 | `estudiar` | Estudia con la cabeza apoyada en la mano, mesa de 74 cm | 7 | Necesita correcciones | con reserva: codo: 155° |
| COT-006 | `cafe_barra` | Toma un café de pie en la barra | 6 | Incompleta | necesita taza_r |
| COT-007 | `cafe_sentado` | Toma un café sentado a la mesa | 7 | Incompleta | necesita taza_r |
| COT-008 | `atender_mostrador` | Atiende detrás de un mostrador de 1 m, con las manos apoyadas | 6 | Compatible |  |
| COT-009 | `entregar` | Entrega algo a quien tiene delante (encuentro a 0,50 m) | 7 | Disponible sin integrar |  |
| COT-010 | `recibir` | Recoge lo que le entrega quien tiene delante | 7 | Disponible sin integrar |  |
| COT-011 | `avanzar_cola` | Da dos pasos cortos para avanzar en una cola | 7 | Disponible sin integrar |  |
| COT-012 | `elegir_producto` | Coge un producto, le da la vuelta y lo examina | 7 | Incompleta | necesita caja_mini |
| COT-013 | `remover_olla` | Remueve una olla sobre una encimera de 90 cm | 6 | Incompleta | necesita cuchara_r |
| COT-014 | `cortar` | Corta con cuchillo sobre una tabla, encimera de 90 cm | 6 | Incompleta | necesita cuchillo_r |
| COT-015 | `fregar_platos` | Friega un plato en el fregadero | 6 | Compatible |  |
| COT-016 | `limpiar_mesa` | Pasa un trapo por una mesa o una barra | 6 | Incompleta | necesita trapo_r |
| COT-017 | `limpiar_cristal` | Limpia un cristal con un trapo | 6 | Incompleta | necesita trapo_r |
| COT-018 | `fregar_suelo` | Friega el suelo con fregona | 6 | Necesita correcciones | con reserva: ciclo: cierra con 7,8° de diferencia en mayora |
| COT-019 | `regar_plantas` | Riega unas macetas con regadera | 7 | Incompleta | necesita regadera_r |
| COT-020 | `rastrillar` | Rastrilla hojas | 6 | Incompleta | necesita rastrillo |
| COT-021 | `pintar_pared` | Pinta una pared con brocha | 6 | Incompleta | necesita brocha_r |
| COT-022 | `interruptor` | Enciende o apaga la luz (interruptor a 1,10 m, delante y a su derecha) | 7 | Disponible sin integrar |  |
| COT-023 | `tocar_timbre` | Toca el timbre de un portal (a 1,30 m) y espera | 7 | Disponible sin integrar |  |
| COT-024 | `llamar_puerta` | Llama a una puerta con los nudillos | 7 | Disponible sin integrar |  |
| COT-025 | `abrir_llave` | Mete la llave en la cerradura (a 1 m), la gira y abre | 6 | Compatible |  |
| COT-026 | `abrir_ventana` | Gira la manilla y abre hacia sí las dos hojas de una ventana | 6 | Necesita correcciones | con reserva: codo: 157° en mujer, mayora, adolescente |
| COT-027 | `ordenar_estante` | Coloca cosas en un estante a la altura del pecho | 6 | Compatible |  |
| COT-028 | `ponerse_chaqueta` | Se pone una chaqueta: un brazo, el otro y la coloca | 7 | Necesita correcciones | con reserva: codo: 157° |
| COT-029 | `ponerse_gorro` | Se pone un sombrero o una gorra | 7 | Incompleta | necesita sombrero_r |
| COT-030 | `recoger_suelo` | Recoge algo pequeño del suelo | 7 | Disponible sin integrar |  |
| COT-031 | `tirar_papelera` | Tira algo a una papelera (boca a 85 cm) | 7 | Disponible sin integrar |  |
| COT-032 | `paraguas_espera` | Espera bajo el paraguas | 7 | Incompleta | necesita paraguas_r |
| COT-033 | `buscar_refugio` | Corre encorvado bajo la lluvia tapándose la cabeza | 5 | Compatible |  |
| COT-034 | `mano_lluvia` | Extiende la mano para ver si llueve y mira al cielo | 7 | Disponible sin integrar |  |
| COT-035 | `dar_de_comer_aves` | Echa migas a las palomas | 7 | Disponible sin integrar |  |
| COT-036 | `sacar_dinero` | Usa un cajero: teclea y recoge el billete | 6 | Compatible |  |

### Transporte

| Id | Clip | Qué hace | Cuerpos | Estado | Nota |
|---|---|---|---|---|---|
| TRA-001 | `volante_izq` | Conduce: gira el volante a la izquierda y lo devuelve | 6 | Incompleta | necesita volante |
| TRA-002 | `volante_der` | Conduce: gira el volante a la derecha y lo devuelve | 6 | Incompleta | necesita volante |
| TRA-003 | `mirar_retrovisor` | Conduce: consulta el retrovisor interior y el izquierdo | 6 | Incompleta | necesita volante |
| TRA-004 | `marcha_atras` | Conduce marcha atrás: se vuelve a mirar y apoya el brazo en el otro asiento | 6 | Incompleta | necesita volante |
| TRA-005 | `arrancar_coche` | Se pone el cinturón y arranca | 6 | Incompleta | necesita volante |
| TRA-006 | `copiloto` | Viaja de pasajero en el asiento de la derecha | 6 | Incompleta | necesita volante |
| TRA-007 | `pasajero_nino` | Niño sentado en el coche, mirando por la ventanilla y balanceando los pies | 2 | Necesita correcciones | con reserva: pies: deslizan 312 mm/s en adolescente |
| TRA-008 | `autobus_sentado` | Viaja sentado en el autobús, mira por la ventanilla y se mece | 7 | Incompleta |  |
| TRA-009 | `autobus_dormido` | Se queda dormido en el asiento | 7 | Incompleta |  |
| TRA-010 | `pulsar_parada` | Pide parada pulsando el botón de la barra | 7 | Incompleta |  |
| TRA-011 | `validar_billete` | Pasa la tarjeta por la validadora al subir (a 1,15 m) | 7 | Incompleta | necesita billete_r |
| TRA-012 | `autobus_frenazo` | De pie en el autobús, aguanta un frenazo agarrado a la barra | 7 | Incompleta | necesita barra |
| TRA-013 | `bici_pedalear` | Pedalea a ritmo tranquilo (unos 15 km/h) | 7 | Incompleta | necesita bici |
| TRA-014 | `bici_rodar` | Se deja llevar en la bicicleta sin pedalear | 7 | Incompleta | necesita bici |
| TRA-015 | `bici_parado` | Parado con la bicicleta entre las piernas, los dos pies en el suelo | 7 | Incompleta | necesita bici |
| TRA-016 | `bici_montar` | Se monta en la bicicleta por la izquierda | 5 | Incompleta | necesita bici |
| TRA-017 | `bici_desmontar` | Se baja de la bicicleta por la izquierda | 5 | Incompleta | necesita bici |
| TRA-018 | `moto_conducir` | Conduce un ciclomotor | 6 | Incompleta | necesita moto |
| TRA-019 | `moto_parado` | Parado en el ciclomotor con un pie en el suelo | 4 | Incompleta | necesita moto |

### Deporte

| Id | Clip | Qué hace | Cuerpos | Estado | Nota |
|---|---|---|---|---|---|
| DEP-001 | `futbol_chutar` | Chuta con la derecha | 5 | Incompleta | necesita balon |
| DEP-002 | `futbol_pase` | Da un pase raso con la derecha | 5 | Incompleta | necesita balon |
| DEP-003 | `futbol_control` | Controla con la planta un balón que le llega | 5 | Incompleta | necesita balon |
| DEP-004 | `futbol_conducir` | Corre con el balón en los pies, toques cortos | 5 | Incompleta | necesita balon |
| DEP-005 | `futbol_saque_banda` | Saca de banda con las dos manos | 5 | Necesita correcciones | con reserva: codo: 164° |
| DEP-006 | `futbol_celebrar_gol` | Celebra un gol corriendo con los brazos abiertos | 5 | Necesita correcciones | con reserva: ciclo: cierra con 7,0° de diferencia |
| DEP-007 | `balon_botar` | Bota un balón con la mano derecha | 5 | Incompleta | necesita balon |
| DEP-008 | `balon_lanzar` | Lanza un balón a canasta | 5 | Incompleta | necesita balon |
| DEP-009 | `sentadillas` | Hace sentadillas | 5 | Compatible |  |
| DEP-010 | `saltos_tijera` | Hace saltos de tijera | 5 | Compatible |  |
| DEP-011 | `flexiones` | Hace flexiones de brazos | 4 | Necesita correcciones | con reserva: pies: deslizan 57 mm/s en hombre, robusto |
| DEP-012 | `abdominales` | Hace abdominales tumbado, con las rodillas dobladas | 5 | Compatible |  |
| DEP-013 | `estirar_muslo` | Estira el muslo: se coge el pie por detrás | 5 | Compatible |  |
| DEP-014 | `estirar_lateral` | Estira el costado con el brazo por encima de la cabeza | 7 | Necesita correcciones | con reserva: codo: 151° en hombre, robusto |
| DEP-015 | `rotar_tronco` | Calienta girando el tronco a un lado y a otro | 7 | Disponible sin integrar |  |
| DEP-016 | `bailar_suelto` | Baila suelto, sin pareja | 5 | Compatible |  |
| DEP-017 | `bailar_twist` | Baila moviendo caderas y brazos | 5 | Necesita correcciones | con reserva: pies: deslizan 178 mm/s en hombre, mujer, robusto, adolescente |
| DEP-018 | `escuchar_musica` | Escucha música: marca el ritmo con la cabeza y el pie | 7 | Disponible sin integrar |  |
| DEP-019 | `jugar_columpio` | Se columpia: recoge y estira las piernas | 2 | Compatible |  |

### Culto

| Id | Clip | Qué hace | Cuerpos | Estado | Nota |
|---|---|---|---|---|---|
| CUL-001 | `encender_vela` | Enciende una vela en un lampadario a 1 m, con otra en la mano | 7 | Incompleta | necesita vela_r |
| CUL-002 | `agua_bendita` | Moja los dedos en la pila (a 1 m, a su derecha) y se santigua | 7 | Disponible sin integrar |  |
| CUL-003 | `venerar_beso` | Se inclina, besa una imagen o reliquia a la altura del pecho y se retira | 7 | Disponible sin integrar |  |
| CUL-004 | `rezar_rosario` | Reza el rosario de pie, pasando las cuentas | 7 | Incompleta | necesita rosario_r |
| CUL-005 | `rezar_rosario_sentado` | Reza el rosario sentado | 7 | Incompleta | necesita rosario_r |
| CUL-006 | `leer_ambon` | Lee en el ambón, con las manos apoyadas (borde a 1,12 m) | 6 | Compatible |  |
| CUL-007 | `dar_la_paz` | Da la paz a quien está a su derecha, estrechando la mano | 7 | Disponible sin integrar |  |
| CUL-008 | `cantar` | Canta con un cancionero en las manos | 7 | Incompleta | necesita libro |
| CUL-009 | `llevar_flores_andar` | Lleva un ramo de flores, andando | 7 | Incompleta | necesita ramo_r |
| CUL-010 | `colocar_flores` | Coloca un ramo en un jarrón a 90 cm y lo arregla | 7 | Incompleta | necesita ramo_r |
| CUL-011 | `cortejo_adelante` | Quien ordena el cortejo da la salida: levanta el brazo y lo baja hacia delante | 6 | Necesita correcciones | sin contrastar: codo: 152° |
| CUL-012 | `cortejo_alto` | Quien ordena el cortejo manda parar: brazo en alto y palma abierta | 6 | Necesita correcciones | sin contrastar: codo: 152° |
| CUL-013 | `cortejo_igualar` | Quien ordena el cortejo pide a una fila que se alinee, con las dos manos | 6 | Necesita correcciones | sin contrastar |
| CUL-014 | `capuz_poner` | Se pone el capuz con las dos manos y lo coloca | 7 | Necesita correcciones | sin contrastar: codo: 167° |
| CUL-015 | `capuz_quitar` | Se quita el capuz con las dos manos | 7 | Necesita correcciones | sin contrastar: codo: 167° |
| CUL-016 | `ajustar_tunica` | Se coloca la túnica: estira la tela por delante y comprueba el cíngulo | 7 | Necesita correcciones | sin contrastar |
| CUL-017 | `trono_izq_paso_izq` | Portador, varal en el hombro izquierdo: el paso gira o se corre a su izquierda | 5 | Necesita correcciones | sin contrastar |
| CUL-018 | `trono_izq_paso_der` | Portador, varal en el hombro izquierdo: el paso gira o se corre a su derecha | 5 | Necesita correcciones | sin contrastar |
| CUL-019 | `trono_der_paso_izq` | Portador, varal en el hombro derecho: el paso gira o se corre a su izquierda | 5 | Necesita correcciones | sin contrastar |
| CUL-020 | `trono_der_paso_der` | Portador, varal en el hombro derecho: el paso gira o se corre a su derecha | 5 | Necesita correcciones | sin contrastar |
