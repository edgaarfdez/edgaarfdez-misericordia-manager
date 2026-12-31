// Dónde va cada pieza del museo, con qué focos y qué dice su cartela. Lo usan el juego y museo46/taller. Coordenadas de plano del museo:
// x por la fachada, y hacia el fondo, h desde el suelo. giro en grados: 0 mira hacia la entrada (−y), 90 hacia +x.
// focos: [x, y, h, fuerza]. La sombra de cada foco se calcula una vez por vértice (taller/sombras.py) y viaja en la malla.
export const PIEZAS46=[
 {id:'trono_ecce',glb:'trono_ecce',pos:[12.83,9.2,.42],giro:90,sala:'tronos',focos:[[16.4,6.4,5.6,1],[9.6,12.0,5.6,.75],[12.8,6.1,5.7,.55]],cerca:[5.0,1.55],mira:1.35,punto:[16.95,8.1,1.7]},
 {id:'trono_clemencia',glb:'trono_clemencia',pos:[12.83,15.6,.46],giro:90,sala:'tronos',focos:[[16.4,12.8,5.6,1],[9.6,18.4,5.6,.75],[12.8,12.6,5.7,.55]],cerca:[4.6,1.4],mira:1.05,punto:[16.75,14.5,1.7]},
 {id:'ecce',glb:'ecce',pos:[12.83,21.62,.97],giro:0,sala:'tronos',focos:[[10.9,18.7,5.7,1],[14.9,18.9,5.7,.8],[13.6,25.0,5.7,.6]],cerca:[2.6,.75],mira:.86,punto:[12.83,19.3,1.5]},
 {id:'clemencia',glb:'clemencia',pos:[1.0,4.5,1.05],giro:90,propio:{centro:[3.069,1.1213,-6.594],giro:45},sala:'galeria',focos:[[3.3,3.2,3.9,1],[3.3,5.9,3.9,.75],[1.3,4.5,3.95,.30]],cerca:[2.9,.75],mira:1.2,punto:[2.15,4.5,1.15]},
 {id:'corona',glb:'corona',pos:[3.3,20.6,1.05],giro:0,sala:'galeria',focos:[[3.3,20.2,2.02,.10],[3.9,18.9,3.9,.8],[2.6,18.9,3.9,.7]],cerca:[1.15,.62],mira:.2,punto:[3.3,19.55,1.15]},
 {id:'penitente',glb:'tunicas',nodo:'penitente',pos:[.98,10.2,.10],giro:90,sala:'galeria',focos:[[2.9,9.5,3.9,.9],[2.9,11.0,3.9,.8]],cerca:[2.6,.9],mira:1.3,punto:[2.0,10.2,.7]},
 {id:'portador',glb:'tunicas',nodo:'portador',pos:[.98,11.7,.10],giro:90,sala:'galeria',focos:[[2.9,11.0,3.9,.9],[2.9,12.5,3.9,.8]],cerca:[2.3,.9],mira:1.05,punto:[2.0,11.7,.7]},
 {id:'capuz_negro',glb:'tunicas',nodo:'capuz_negro',pos:[.98,13.2,.10],giro:90,sala:'galeria',focos:[[2.9,12.5,3.9,.9],[2.9,14.0,3.9,.8]],cerca:[2.3,.9],mira:1.05,punto:[2.0,13.2,.7]},
 {id:'cruz_guia',glb:'tunicas',nodo:'cruz_guia',pos:[1.0,14.7,.14],giro:90,sala:'galeria',focos:[[2.9,14.0,3.9,.9],[2.9,15.4,3.9,.8]],cerca:[2.4,.9],mira:1.05,punto:[2.0,14.7,.7]},
 // Insignias: la cruz de guía entre sus dos faroles, sobre la tarima del fondo
 {id:'cruz',glb:'enseres',nodo:'cruz',pos:[.95,22.6,.19],giro:90,sala:'galeria',focos:[[2.95,22.2,3.66,1],[2.95,23.0,3.66,1],[2.4,22.6,3.9,.25]],cerca:[3.0,.8],mira:1.55,punto:[2.35,22.6,.75]},
 {id:'farol_a',glb:'enseres',nodo:'farol',pos:[.95,21.1,.19],giro:90,sala:'galeria',focos:[[2.95,21.0,3.66,.9],[2.95,22.4,3.66,.6],[2.4,21.1,3.9,.2]],cerca:[2.6,.7],mira:1.75,punto:[2.15,21.2,.75]},
 {id:'farol_b',glb:'enseres',nodo:'farol',pos:[.95,24.1,.19],giro:90,sala:'galeria',focos:[[2.95,24.0,3.66,.9],[2.95,25.4,3.66,.6],[2.4,24.1,3.9,.2]],cerca:[2.6,.7],mira:1.75,punto:[2.15,24.4,.75]},
]
// Solo en copia privada: se montan si el paquete privado las trae (ver museo46/privado/LEEME.md)
export const PRIVADAS46=[
 {id:'san_juan',glb:'san_juan',pos:[1.0,2.1,1.05],giro:90,sala:'galeria',focos:[[3.3,.9,3.9,1],[3.3,3.4,3.9,.8],[1.3,2.1,3.95,.3]],cerca:[2.7,.75],mira:1.1,punto:[2.15,2.1,1.1]},
 {id:'magdalena',glb:'magdalena',pos:[1.0,6.9,1.05],giro:90,sala:'galeria',focos:[[3.3,5.6,3.9,1],[3.3,8.2,3.9,.8],[1.3,6.9,3.95,.3]],cerca:[2.7,.75],mira:1.1,punto:[2.15,6.9,1.1]},
]
const P26='Libro de mano de la Semana Santa de Viveiro 2026',WEB='misericordiaviveiro.com'
/** Cartelas. Solo datos con fuente; lo que no consta se dice. estado: qué ha aprobado Edgar del modelo digital. */
export const FICHAS46={
 ecce:{n:'Santísimo Ecce-Homo de la Misericordia',d:'Talla anónima. Siglo XVII',t:'Titular de la Cofradía. Se venera en la Capilla de la Misericordia, sobre todo el primer viernes de marzo, día de las Tres Gracias.',e:'Reproducción digital provisional (v4). La v5 está pendiente de aprobación.',f:[WEB,P26],s:'Espalda, nuca y lado izquierdo de la cabeza: sin fotografías concluyentes.'},
 clemencia:{n:'Nuestra Señora de la Clemencia',d:'Francisco Gijón. 2004',t:'En la Cofradía desde 2010. Se muestra con su corona, manto y saya de procesión.',e:'Reproducción digital provisional. La v6 está pendiente de aprobación.',f:[P26,WEB],s:'Altura estimada a partir de fotografías.'},
 san_juan:{n:'San Juan Evangelista',d:'Andrés López Rivera y Sebastián Montes Carpio. 2024',t:'Acompaña a Nuestra Señora de la Clemencia en la Sacra Conversación del Jueves Santo.',e:'Reproducción digital provisional, pendiente de aprobación.',f:[P26]},
 magdalena:{n:'Santa María Magdalena',d:'Andrés López Rivera y Sebastián Montes Carpio. 2024',t:'Acompaña a Nuestra Señora de la Clemencia en la Sacra Conversación del Jueves Santo.',e:'Reproducción digital provisional, pendiente de aprobación.',f:[P26]},
 trono_ecce:{n:'Trono del Santísimo Ecce-Homo',d:'Taller de Julio Murillo, Sevilla. Configuración de 2026',t:'Se expone sin flores y con las luces apagadas. Lleva cuatro varales negros acolchados.',e:'Modelo digital v1.1, aprobado provisionalmente el 28 de diciembre de 2026.',f:['El Progreso, 3-3-2011 (autoría)','Fotografías de 2026'],s:'Dibujo de cinco cartelas: versión propia, no documentada.'},
 trono_clemencia:{n:'Trono de Nuestra Señora de la Clemencia',d:'Orfebrería de plata. Adquirida entre 2010 y 2011',t:'La orfebrería perteneció a la cofradía de la Piedad de Cabra (Córdoba). Incluye dos candelabros de cola de diez luces.',e:'Modelo digital provisional (v1.0), pendiente de aprobación.',f:['El Progreso, 3-3-2011'],s:'Trasera y emblema de los escudos laterales: sin documentar.'},
 corona:{n:'Corona de Nuestra Señora de la Clemencia',d:'Orfebrería Hermanos Fernández, Sevilla. 2023',t:'Hecha con alhajas donadas por los devotos. El orbe es de porcelana de Sargadelos. Se bendijo el 4 de marzo de 2023.',e:'Modelo digital provisional, pendiente de aprobación.',f:['El Progreso, 2-3-2023','Blog de la Cofradía, febrero y marzo de 2023'],s:'Reverso de la ráfaga: sin fotografías.'},
 penitente:{n:'Túnica de penitente',d:'Vestimenta procesional de la Cofradía',t:'Túnica negra con vivos y botones rojos, cíngulo carmesí, capirote de terciopelo rojo con el escudo vigente y medalla.',e:'Modelo digital provisional (v1.1), pendiente de aprobación.',f:['Fotografías y vídeos de Semana Santa, 2019 a 2026'],s:'Medidas estimadas.'},
 portador:{n:'Túnica de portador',d:'Vestimenta procesional de la Cofradía',t:'Capuz de terciopelo rojo sin cartón, con la punta caída y el escudo vigente.',e:'Modelo digital provisional (v1.1), pendiente de aprobación.',f:['Fotografías de 2026'],s:'Medidas estimadas.'},
 capuz_negro:{n:'Túnica con capuz negro',d:'Vestimenta procesional de la Cofradía',t:'Capuz negro con cordoncillo rojo. Se ve en personas situadas junto al trono; su función no está documentada.',e:'Modelo digital provisional (v1.1), pendiente de aprobación.',f:['Fotografías de Semana Santa'],s:'Corte del capuz: supuesto igual al del portador.'},
 cruz_guia:{n:'Vestimenta del portador de la cruz de guía',d:'Vestimenta procesional de la Cofradía',t:'Túnica negra, capa larga de terciopelo rojo y capuz de punta larga.',e:'Modelo digital provisional (v1.1), pendiente de aprobación.',f:['Fotografías y vídeos de Semana Santa'],s:'Frente de la capa: no se ve en ninguna fotografía.'},
 cruz:{n:'Cruz de guía',d:'Insignia que abre el cortejo',t:'Cruz de madera con remates dorados de venera, flor y roleos. Se expone entre los dos faroles que la escoltan.',e:'Modelo digital provisional (v1.0), pendiente de aprobación.',f:['Fotografía «Cruz de Guía», misericordiaviveiro.com'],s:'Tramo inferior, pie y trasera: no se ven en la fotografía. Medidas estimadas.'},
 farol_a:{n:'Farol de escolta',d:'Acompaña a la cruz de guía',t:'Farol de seis caras, con ventanas apuntadas, cubierta en dos cuerpos y cruz.',e:'Modelo digital provisional (v1.0), pendiente de aprobación.',f:['Fotografía «Cruz de Guía», misericordiaviveiro.com'],s:'Asta y relieves menores. Medidas estimadas.'},
 farol_b:{n:'Farol de escolta',d:'Acompaña a la cruz de guía',t:'Farol de seis caras, con ventanas apuntadas, cubierta en dos cuerpos y cruz.',e:'Modelo digital provisional (v1.0), pendiente de aprobación.',f:['Fotografía «Cruz de Guía», misericordiaviveiro.com'],s:'Asta y relieves menores. Medidas estimadas.'},
}
/** Matriz local → plano para una pieza: devuelve f([x,y,z]) con y arriba, en coordenadas del interior (z negativa hacia el fondo). */
export function sitio46(p){
 const g=(p.giro+(p.propio?.giro??0))*Math.PI/180,s=Math.sin(g),c=Math.cos(g),o=p.propio?.centro??[0,0,0]
 return {giro:g,centro:o,pos:[p.pos[0],p.pos[2],-p.pos[1]],f:([x,y,z])=>{const a=x-o[0],b=y-o[1],d=z-o[2];return [p.pos[0]+a*c+d*s,p.pos[2]+b,-p.pos[1]-a*s+d*c]}}
}
