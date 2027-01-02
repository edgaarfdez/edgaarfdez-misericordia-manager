// Protagonistas elegibles, rostros, conjuntos y familia. Rostros MM-CAR y ropa MM-ROP: biblioteca propia (MakeHuman, CC0).
export const ROSTROS={hombre:['04','09','03','01','05'],mujer:['18','23','15','13','19'],mayora:['33'],adolescente:['37'],nino:['38','40']}
export const ROPAS={hombre:['02','03','01','04','13','15','14','16','21'],mujer:['06','07','08','17','18','19','20','13','14'],mayora:['10'],adolescente:['11'],nino:['12']}
/** Peinados a elegir (0.48). 'nada': cabeza rapada. Sin elegir, cada rostro lleva el suyo. */
export const PEINADOS45={hombre:[['corto_a','Corto'],['corto_b','Corto clásico'],['corto_c','Corto peinado'],['atras','Hacia atrás'],['revuelto','Revuelto'],['rizado','Rizado'],['nada','Rapado']],mujer:[['melena','Media melena'],['melena_f','Melena con flequillo'],['flequillo_f','Flequillo'],['bob_a','Melena corta'],['liso','Largo liso'],['largo','Largo ondulado'],['coleta','Coleta'],['trenza','Trenza'],['recogido','Recogido'],['rizado','Rizado'],['corto_a','Corto']]}
/** Personajes prediseñados del inicio. arriba/abajo/pelo: tinte opcional. */
export const PROTAGONISTAS=[
 {id:'p1',nombre:'Cazadora azul',talla:'hombre',propio:'MM-PRO-01',barba:.3},
 {id:'p2',nombre:'Camisa clara',talla:'hombre',cara:'04',ropa:'02'},
 {id:'p3',nombre:'Jersey granate',talla:'hombre',cara:'09',ropa:'03'},
 {id:'p4',nombre:'Barba corta',talla:'hombre',cara:'03',peinado:'corto_b',barba:.3,ropa:'01',arriba:'#4d5a44'},
 {id:'p5',nombre:'Camisa de cuadros',talla:'mujer',cara:'18',ropa:'06'},
 {id:'p6',nombre:'Melena rojiza',talla:'mujer',cara:'15',ropa:'07'},
 {id:'p7',nombre:'Jersey tostado',talla:'mujer',cara:'23',ropa:'08'},
 {id:'p8',nombre:'Camisa azul',talla:'hombre',cara:'05',peinado:'rizado',ropa:'02',arriba:'#5b7486'}]
const CASA=['espera','espera_b','andar','andar_lento','subir_escaleras','bajar_escaleras','sentarse','levantarse','sentado','sentado_mirando','sentado_relajado','sentado_hablando','comer_sentado','beber_sentado','leer_sentado','remover_olla','cortar','fregar_platos','dormir_boca_arriba','dormir_de_lado','conversar_a','conversar_b','escuchar_a','escuchar_b','saludar_mano','saludar_cerca','abrazar','movil_sentado','movil_mirar','limpiar_mesa','estudiar','copiloto','mirar_arriba','escuchar_manos_atras','espera_cadera','frotarse_manos']
const JUGAR=['andar_c','andar','andar_deprisa','trote','correr','esprint','cuesta_arriba','cuesta_abajo','cuesta_arriba_fuerte','cuesta_abajo_fuerte','subir_escaleras','bajar_escaleras','subir_escaleras_rapido','bajar_escaleras_rapido','andar_agachado','agacharse','agachado','incorporarse_agachado','salto_aire','salto_aterriza','espera_c','espera_un_bolsillo','espera_brazos_cruzados','senalar','aplaudir','asentir','encogerse_hombros','hacer_foto','rezar_de_pie','santiguarse','celebrar','pagar','coger_estante','abrir_puerta_empujar','cerrar_puerta','comer_de_pie','beber_de_pie','teclear','recoger_suelo','abrir_llave','llamar_puerta','elegir_producto','tirar_papelera']
const COCHE=['entrar_coche','salir_coche','conduciendo','volante_izq','volante_der','arrancar_coche']
export const CLIPS={hombre:[...CASA,...COCHE],mujer:[...CASA,...JUGAR,...COCHE],mayora:CASA,adolescente:CASA,nino:CASA}

export function validarAspecto(a){
 if(a==null)return
 const col=v=>v==null||/^#[0-9a-f]{6}$/i.test(v)
 if(typeof a!=='object'||a.base&&!PROTAGONISTAS.some(p=>p.id===a.base)||a.cara&&!/^\d\d$/.test(a.cara)||a.ropa&&!/^\d\d$/.test(a.ropa)||a.talla&&!['hombre','mujer'].includes(a.talla)||![a.arriba,a.abajo,a.pelo].every(col)||a.altura!=null&&!(a.altura>=.9&&a.altura<=1.1)||a.complexion!=null&&!(a.complexion>=.88&&a.complexion<=1.16)||a.peinado&&!Object.values(PEINADOS45).some(L=>L.some(([k])=>k===a.peinado))||a.gafas&&!['no','vista','sol'].includes(a.gafas))throw Error('Aspecto inválido')
}
