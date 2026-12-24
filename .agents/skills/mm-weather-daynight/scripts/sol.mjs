// Posición solar aproximada (fórmulas NOAA simplificadas, error típico <1°) para Viveiro.
export function sol(fecha,lat=43.662,lon=-7.595){
 const r=Math.PI/180,n=fecha.getTime()/864e5-10957.5,L=(280.46+.9856474*n)%360,g=(357.528+.9856003*n)*r
 const l=(L+1.915*Math.sin(g)+.02*Math.sin(2*g))*r,e=23.439*r,dec=Math.asin(Math.sin(e)*Math.sin(l)),ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l))
 const h=((280.46061837+360.98564736629*n+lon)*r-ra),la=lat*r
 const elev=Math.asin(Math.sin(la)*Math.sin(dec)+Math.cos(la)*Math.cos(dec)*Math.cos(h))
 const az=Math.atan2(-Math.sin(h),Math.tan(dec)*Math.cos(la)-Math.sin(la)*Math.cos(h))
 return {elevacion:elev/r,azimut:(az/r+360)%360}
}
if(process.argv[1]===import.meta.filename){
 let max={elevacion:-99};for(let m=600;m<840;m++){const s=sol(new Date(Date.UTC(2026,5,21,0,m)));if(s.elevacion>max.elevacion)max=s}
 if(Math.abs(max.elevacion-69.8)>.5||Math.abs(max.azimut-180)>2)throw Error(JSON.stringify(max));console.log('OK mediodía solsticio',JSON.stringify(max))
}
