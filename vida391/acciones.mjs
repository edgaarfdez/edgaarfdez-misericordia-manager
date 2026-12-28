export const gestos=[
 ['Negar','Negar','negar'],['De acuerdo','De acordo','pulgar_arriba'],
 ['Disculparse','Desculparse','disculparse'],['Saludar de cerca','Saudar de preto','saludar_cerca'],
 ['Reír','Rir','reir'],['Ven aquí','Ven aquí','ven_aqui'],['Pedir ayuda','Pedir axuda','pedir_ayuda'],
 ['Dar paso','Dar paso','invitar_pasar'],['Alto','Alto','alto_mano'],
 ['Señalar a la izquierda','Sinalar á esquerda','senalar_izq'],
 ['Señalar lejos','Sinalar lonxe','senalar_lejos'],['Despedirse','Despedirse','despedirse'],
 ['Mano al pecho','Man ao peito','llevarse_mano_pecho']
].map(a=>[...a,1,1])
export function transicion(e,v,dt,dif){
 e.marcha=v>(e.marcha?.085:.15)
 const giro=Math.max(-4.8*dt,Math.min(4.8*dt,dif*(1-Math.exp(-10*dt))))
 return giro
}
