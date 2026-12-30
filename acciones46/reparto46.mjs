// Las 74 animaciones que estaban en la biblioteca sin acción en el juego, y qué clip lleva cada talla. Sin three.js.
export const RELIGIOSAS=['arrodillarse','de_rodillas','de_rodillas_rezando','levantarse_de_rodillas','genuflexion','inclinacion','persignarse','golpe_pecho','comulgar','misa_de_pie','misa_sentado','rezar_sentado',
 ...['cirio_izq','cirio_der','cruz','farol','estandarte','tambor','bombo','platillos','corneta','clarinete','gaita'].flatMap(k=>[k+'_parado',k+'_andar']),...['izq','der'].flatMap(l=>['levantar','parado','andar','bajar'].map(f=>`trono_${l}_${f}`))]
export const DEPORTE=['abdominales','flexiones','sentadillas','saltos_tijera','rotar_tronco','estirar_lateral','estirar_muslo','escuchar_musica','bailar_suelto','bailar_twist','balon_botar','balon_lanzar','futbol_conducir','futbol_control','futbol_saque_banda','futbol_celebrar_gol']
export const TRANSPORTE=['bici_montar','bici_pedalear','bici_rodar','bici_parado','bici_desmontar','moto_conducir','moto_parado','validar_billete','autobus_sentado','autobus_dormido','autobus_frenazo','pulsar_parada','marcha_atras','mirar_retrovisor']
export const INFANTIL=['jugar_columpio','pasajero_nino']
export const PENDIENTES74=[...RELIGIOSAS,...DEPORTE,...TRANSPORTE,...INFANTIL]
// «autobus_de_pie» ya estaba en la biblioteca y enlaza con el frenazo: viaja con ellas.
const ADULTO=[...RELIGIOSAS,...DEPORTE,...TRANSPORTE,'autobus_de_pie']
export const CLIPS46={hombre:ADULTO,mujer:ADULTO,nino:INFANTIL,adolescente:INFANTIL}
