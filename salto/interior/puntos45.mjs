// Estancias (para reflejos y rótulos) y puntos de uso de cada interior, en coordenadas de plano: x por la fachada, y hacia el fondo.
export const SALAS45={
 casa:[
  {id:'salon',n:'Salón',p:0,x0:.3,x1:4.85,y0:.3,y1:5.7,c:[2.4,2.9]},{id:'comedor',n:'Comedor',p:0,x0:.3,x1:4.85,y0:5.7,y1:10.15,c:[2.4,7.4]},
  {id:'recibidor',n:'Recibidor',p:0,x0:4.95,x1:7.15,y0:.3,y1:8.5,h:4.6,c:[6.5,3.6],escalera:true},{id:'despacho',n:'Despacho',p:0,x0:7.25,x1:11.22,y0:.3,y1:4.05,c:[9.0,1.6]},
  {id:'cocina',n:'Cocina',p:0,x0:7.25,x1:11.22,y0:4.15,y1:10.15,c:[8.2,5.6]},{id:'aseo',n:'Aseo',p:0,x0:4.95,x1:7.15,y0:8.6,y1:10.15},
  {id:'principal',n:'Dormitorio principal',p:1,x0:.3,x1:4.85,y0:.3,y1:4.6,c:[2.6,1.6]},{id:'bano',n:'Baño principal',p:1,x0:.3,x1:4.85,y0:4.7,y1:6.35},
  {id:'hijos',n:'Dormitorio de los hijos',p:1,x0:.3,x1:4.85,y0:6.45,y1:10.15},{id:'pasillo',n:'Distribuidor',p:1,x0:4.95,x1:7.15,y0:.3,y1:8.5,c:[6.5,4.4],escalera:true},
  {id:'dorm3',n:'Tercer dormitorio',p:1,x0:7.25,x1:11.22,y0:.3,y1:4.25,c:[9.2,1.6]},{id:'bano2',n:'Baño familiar',p:1,x0:7.25,x1:11.22,y0:4.35,y1:6.15},
  {id:'estudio',n:'Estudio e invitados',p:1,x0:7.25,x1:11.22,y0:6.25,y1:10.15,c:[9.2,7.6]},{id:'lavadero',n:'Lavadero',p:1,x0:4.95,x1:7.15,y0:8.6,y1:10.15}],
 museo:[
  {id:'recepcion',n:'Recepción',p:0,x0:19.46,x1:28.1,y0:.3,y1:9.12,h:4.25,c:[24,4]},{id:'conservacion',n:'Conservación',p:0,x0:19.46,x1:28.1,y0:9.28,y1:17.32,h:4.25,c:[25.4,13],zona:'reserva'},
  {id:'almacen',n:'Almacén y administración',p:0,x0:19.46,x1:28.1,y0:17.48,y1:26.3,h:4.25,c:[25.4,20.6],zona:'despacho'},
  {id:'tronos1',n:'Gran sala de tronos',p:0,x0:6.5,x1:19.14,y0:.3,y1:12.4,h:6.05,c:[9.2,6.2]},{id:'tronos2',n:'Gran sala de tronos',p:0,x0:6.5,x1:19.14,y0:12.4,y1:26.3,h:6.05,c:[8.6,18.8]},
  {id:'imagenes',n:'Altares',p:0,x0:.3,x1:6.3,y0:.3,y1:8.72,h:4,c:[3.6,4.4]},{id:'habitos',n:'Hábitos y cortejo',p:0,x0:.3,x1:6.3,y0:8.88,y1:17.12,h:4,c:[4.6,13]},{id:'orfebreria',n:'Enseres y orfebrería',p:0,x0:.3,x1:6.3,y0:17.28,y1:26.3,h:4,c:[4.7,21.6]}]}
// [id, rótulo, planta, x, y, alcance, mira hacia (x,y)] · tarea: actividad de mundo393/vida.mjs que se inicia; clip: gesto suelto
export const PUNTOS45={
 casa:[
  {id:'salir',n:'Salir a la calle',p:0,x:5.8,y:.55,r:1.15},
  {id:'fogones',n:'Cocina',p:0,x:10.45,y:6.75,r:1.0,m:[11.2,6.75],op:[['Cocinar una ración','cocina'],['Remover la olla','clip:remover_olla']]},
  {id:'nevera',n:'Nevera',p:0,x:10.4,y:5.8,r:.95,m:[11.2,5.8],op:[['Abrir la despensa','mochila'],['Beber agua','agua']]},
  {id:'fregadero',n:'Fregadero',p:0,x:8.12,y:9.25,r:.95,m:[8.12,10],op:[['Lavarse las manos','aseo'],['Fregar los platos','clip:fregar_platos']]},
  {id:'lavabo0',n:'Lavabo',p:0,x:6.62,y:9.25,r:.8,m:[6.62,10],op:[['Asearse','aseo']]},
  {id:'chimenea',n:'Chimenea',p:0,x:1.45,y:3.05,r:.9,m:[.3,3.05],op:[['Calentarse junto al fuego','clip:frotarse_manos']]},
  {id:'libros',n:'Biblioteca',p:0,x:7.75,y:3.2,r:.9,m:[7.75,3.9],op:[['Coger un libro','clip:coger_estante']]},
  {id:'comoda',n:'Mueble del recibidor',p:0,x:6.35,y:4.05,r:.8,m:[7.1,4.05],op:[['Guardar la compra','mochila']]},
  {id:'lavabo1',n:'Lavabo',p:1,x:3.15,y:5.45,r:.9,m:[3.15,6.2],op:[['Asearse','aseo']]},{id:'banera',n:'Bañera',p:1,x:1.4,y:5.2,r:.8,m:[1.4,6],op:[['Darse un baño','aseo']]},
  {id:'lavabo2',n:'Lavabo',p:1,x:8.62,y:5.25,r:.85,m:[8.62,6],op:[['Asearse','aseo']]},{id:'ducha',n:'Ducha',p:1,x:9.95,y:5.0,r:.75,m:[10.7,5.2],op:[['Ducharse','aseo']]},
  {id:'armario3',n:'Armario',p:1,x:8.3,y:1.35,r:.85,m:[7.5,1.35],op:[['Cambiar de aspecto','aspecto']]},{id:'comodaP',n:'Cómoda',p:1,x:1.15,y:1.35,r:.8,m:[.4,1.35],op:[['Cambiar de aspecto','aspecto']]}],
 museo:[
  {id:'salir',n:'Salir a la calle',p:0,x:25.76,y:.7,r:1.3},
  {id:'mostrador',n:'Recepción',p:0,x:22.3,y:6.0,r:1.5,m:[22.3,7],op:[['Consultar el museo','museo'],['Abrir o cerrar al público','horario']]},
  {id:'maqueta',n:'Maqueta de Viveiro',p:0,x:25.95,y:4.75,r:1.15,m:[25.95,6.35],op:[['Observar la maqueta','clip:senalar']]},
  {id:'altar-magdalena',n:'Altar de Santa María Magdalena',p:0,x:2.75,y:2.45,r:1.25,m:[.7,2.45],op:[['Rezar','clip:rezar_de_pie'],['Santiguarse','clip:santiguarse'],['Ficha','pieza:magdalena']]},
  {id:'altar-san-juan',n:'Altar de San Juan Evangelista',p:0,x:2.75,y:6.65,r:1.25,m:[.7,6.65],op:[['Rezar','clip:rezar_de_pie'],['Santiguarse','clip:santiguarse'],['Ficha','pieza:san-juan']]},
  {id:'reserva',n:'Reserva del trono antiguo',p:0,x:12.8,y:19.45,r:1.2,m:[12.8,23],op:[['Ajustar la reserva','reserva'],['Ficha','pieza:trono-antiguo']]},
  {id:'historia',n:'Muro de la historia',p:0,x:18.2,y:20.8,r:1.5,m:[19,20.8],op:[['Leer la cronología','historia']]},
  {id:'mesa1',n:'Mesa de conservación',p:0,x:22.6,y:13.1,r:1.3,m:[22.6,12],op:[['Consultar la zona','conservacion']]}]}
export const nombreSala=(nom,x,z,p)=>SALAS45[nom].find(s=>s.p===p&&x>=s.x0-.1&&x<=s.x1+.1&&-z>=s.y0-.1&&-z<=s.y1+.1)?.n??''
