// Actividades de la vida diaria: una sola tabla para la simulación (vida3611.js), el panel de Actividades y la cola.
// [nombre, minutos de juego, efectos, habilidad que mejora]
export const tareas={
 compra:['Comprar provisiones',12,{'Diversión':8},'Organización'],
 culto:['Visita y oración',20,{Comodidad:22,'Diversión':12},'Organización'],
 deporte:['Hacer ejercicio',24,{'Energía':-14,Higiene:-12,'Diversión':38},'Atletismo'],
 plaza:['Contemplar la plaza',15,{'Diversión':22,Comodidad:7}],
 acto:['Participar en el acto',25,{Social:30,'Diversión':19},'Organización'],
 merienda:['Tomar una ración',7,{Saciedad:37}],
 charla:['Conversar',9,{Social:18,'Diversión':8},'Oratoria'],
 visita:['Visitar a una amistad',24,{Social:27,'Diversión':17},'Oratoria'],
 dormir:['Dormir',360,{'Energía':95,Comodidad:55}],
 descanso:['Descansar',26,{'Energía':27,Comodidad:32,'Diversión':9}],
 comer:['Comer',18,{Saciedad:54,Comodidad:9},'Cocina'],
 aseo:['Asearse',12,{Higiene:65,Comodidad:12}],
}
// Dónde se hace cada una. A pie, «pie» son las actividades de la tercera persona que la dan por hecha.
export const SITIOS={
 dormir:{lugar:['casa'],icono:'cama',gl:'Durmir',pie:['dormir'],usa:['la cama','a cama']},
 comer:{lugar:['casa'],icono:'olla',gl:'Comer',pie:['comer','cocina'],usa:['la mesa o la cocina','a mesa ou a cociña']},
 descanso:{lugar:['casa'],icono:'silla',gl:'Descansar',pie:['sofá','silla','leer'],usa:['el sofá','o sofá']},
 aseo:{lugar:['casa'],icono:'agua',gl:'Asearse',pie:['aseo'],usa:['el baño','o baño']},
 culto:{lugar:['cap','sm','sf'],icono:'vela',gl:'Visita e oración',pie:['rezar','banco']},
 compra:{lugar:['mercado'],icono:'bolsa',gl:'Mercar provisións'},
 deporte:{lugar:['jardin'],icono:'correr',gl:'Facer exercicio'},
 plaza:{lugar:['plaza'],icono:'ojo',gl:'Contemplar a praza'},
 merienda:{lugar:null,icono:'pan',gl:'Tomar unha ración'},
 acto:{lugar:null,icono:'farol',gl:'Participar no acto'},
}
