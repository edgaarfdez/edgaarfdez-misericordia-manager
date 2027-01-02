// Lo que se lee en el museo. Cada soporte del modelo (salto/taller/museo.py) lleva una clave; aquí está su contenido. Sin three.js: se prueba en Node.
// Las cartelas de las piezas salen de FICHAS46, para que la sala y la vista de cerca digan siempre lo mismo.
import {FICHAS46} from './colocacion46.mjs'
/** Muro cronológico. Resumen del «Museo Digital de la Misericordia» de Edgar (04_CRONOLOGIA), que cita la fuente de cada hecho. Nada se ha añadido:
 *  quedan fuera los hechos que aquel archivo marca con el original pendiente de cotejo o como simple convocatoria. */
export const HITOS47=[
 {a:'1603',t:'Fundación de la Capilla',d:'29 de julio. La escritura fundacional une culto y caridad.',f:'Estatutos de la Cofradía'},
 {a:'1648',t:'Reedificación',d:'Año en que el directorio diocesano sitúa la obra.',f:'Directorio diocesano'},
 {a:'1750',t:'Breve pontificio',d:'24 de septiembre. Breve de Benedicto XIV.',f:'Estatutos de la Cofradía'},
 {a:'1899',t:'El Ecce-Homo sale a la calle',d:'Salidas recogidas en 1899, 1900 y 1901, antes de la Cofradía actual.',f:'Estatutos, con cita de prensa local'},
 {a:'2006',t:'Fundación de la Cofradía',d:'22 de abril. Cinco estudiantes universitarios en Santiago de Compostela.',f:'Estatutos de la Cofradía'},
 {a:'2009',t:'Llega la Clemencia',d:'15 de septiembre. Donación de Nuestra Señora de la Clemencia.',f:'Estatutos de la Cofradía'},
 {a:'2011',t:'Primera procesión propia',d:'Noche del Jueves Santo.',f:'Estatutos y archivo del blog'},
 {a:'2016',t:'El trono del Ecce-Homo',d:'Presentación del trono, adaptado de trabajaderas a varales.',f:'Publicación de la Cofradía, 19-3-2016'},
 {a:'2023',t:'Erección canónica',d:'18 de octubre. Asociación pública de fieles y aprobación de los Estatutos.',f:'Boletín diocesano'}]
const reserva=id=>({t:FICHAS46[id].n,s:FICHAS46[id].d,d:'Espacio reservado. La imagen se expondrá cuando termine la digitalización de la talla.',e:'Reservado'})
const pieza=(id,x)=>({t:FICHAS46[id].n,s:FICHAS46[id].d,d:FICHAS46[id].t,e:/aprobado provisionalmente/.test(FICHAS46[id].e)?'Reproducción digital, aprobada provisionalmente':'Reproducción digital provisional',...x})
export const ATRILES47={
 trono_ecce:pieza('trono_ecce'),trono_ecce_2:pieza('trono_ecce',{d:'Los cuatro varales van acolchados y forrados de negro. Los llevan cuatro filas de portadores.'}),
 trono_clemencia:pieza('trono_clemencia'),trono_clemencia_2:pieza('trono_clemencia',{d:'Lleva dos candelabros de cola de diez luces. La trasera del trono aún no está documentada.'}),
 ecce:pieza('ecce'),clemencia:pieza('clemencia'),san_juan:reserva('san_juan'),magdalena:reserva('magdalena'),
 penitente:pieza('penitente'),portador:pieza('portador'),capuz_negro:pieza('capuz_negro'),cruz_guia:pieza('cruz_guia',{t:'Portador de la cruz de guía'}),
 cruz:pieza('cruz'),farol:pieza('farol_a',{t:'Faroles de escolta'}),corona:pieza('corona')}
export const PANELES47={
 sala_tronos:{t:'La sala de tronos',d:['Aquí esperan los dos pasos de la Cofradía durante el año. En Semana Santa salen a la calle a hombros de sus portadores.','Rodéelos: cada lado tiene su cartela y, muy cerca, se puede observar cada detalle.']},
 llevar:{t:'Llevar un trono',d:['Un trono no se empuja: se lleva. Todos levantan a la vez y todos marcan el mismo paso, corto y bajo.','El peso va al hombro, sobre el varal acolchado; la espalda, recta.'],p:'Taller de porte: pulse E junto a este panel'},
 cuidar:{t:'Cuidar lo que se hereda',d:['La madera policromada sufre con la luz fuerte, la humedad y las manos.','Por eso la luz es contenida, las barreras son bajas y cada pieza descansa sobre su propia peana.']},
 sacra:{t:'Sacra Conversación',d:['Nuestra Señora de la Clemencia procesiona el Jueves Santo acompañada por San Juan Evangelista y Santa María Magdalena.','San Juan y la Magdalena tienen su sitio reservado a ambos lados.']},
 orfebreria:{t:'Abrir paso y coronar',d:['La cruz de guía abre el cortejo entre sus dos faroles de escolta.','La corona de Nuestra Señora de la Clemencia se hizo en 2023 con alhajas donadas por los devotos.']},
 habitos:{t:'Vestir el Jueves Santo',d:['Túnica negra con vivos y botones rojos. La túnica es común; lo que cambia es la cabeza.','Capirote para el penitente y capuz caído, sin cartón, para el portador.']}}
export const RESTO47={
 letrero:{museo:{t:'Museo de la Misericordia',s:'Cofradía de la Misericordia · Viveiro'}},
 dintel:{imagenes:{t:'Imágenes'},habitos:{t:'Hábitos'},cortejo:{t:'Insignias y orfebrería'}},
 direccional:{salas:{l:[['1','Gran sala de tronos'],['2','Imágenes'],['3','Hábitos'],['4','Insignias y orfebrería']]}},
 placa:{maqueta:{t:'Maqueta de Viveiro',s:'Con las huellas y alturas del juego'}},
 mesa:{reservado:{t:'Documentos y bordados',d:'Vitrina reservada. No se expone nada sin documentar.'}},
 salida:{salida:{t:'SALIDA'}},pictograma:{extintor:{}}}
/** Contenido de un soporte, o null si la clave no existe. */
export const texto47=r=>r.tipo==='atril'?ATRILES47[r.clave]??null:r.tipo==='panel'?PANELES47[r.clave]??null:r.tipo==='hito'?HITOS47[+r.clave]??null:r.tipo==='numero'?{t:r.clave}:RESTO47[r.tipo]?.[r.clave]??null
