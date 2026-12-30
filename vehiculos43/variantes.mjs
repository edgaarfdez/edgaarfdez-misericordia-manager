// 0.45 · Tres carrocerías más a partir del turismo NG-1.0 (T01), deformando la malla con funciones suaves: berlina, familiar y todocamino.
// Las normales se corrigen con el jacobiano de la deformación. f(x,y,z) → [x,y,z] en metros, frente en +z.
const S=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
export const VARIANTE={
 T02:{base:'T01',rueda:1,f:(x,y,z)=>{const at=S(-1.05,-1.95,z),alto=S(.965,1.03,y),luna=S(1.0,1.40,y)*S(-.75,-1.75,z);return [x*(1-.03*luna),y-.045*luna*S(1.1,1.4,y)-.01*S(1.2,1.46,y),z-.47*at*(1-alto)+.20*luna+.10*S(1.4,2.05,z)*(1-S(.7,1,y))]}},
 T03:{base:'T01',rueda:1,f:(x,y,z)=>{const at=S(-.70,-1.80,z),alto=S(.95,1.38,y);return [x*(1+.012*alto*at),y+.035*S(1.2,1.46,y)*S(-.2,-1.5,z),z-.40*at-.13*at*alto+.06*S(1.4,2.05,z)]}},
 T04:{base:'T01',rueda:1.13,f:(x,y,z)=>{const alza=.075*S(.16,.40,y),techo=.115*S(.95,1.42,y);return [x*(1.04+.015*S(1.0,1.4,y)),y+alza+techo,z*1.035-.10*S(-1.0,-1.8,z)*S(.95,1.35,y)+.05*S(1.5,2.05,z)*S(.35,.8,y)]}}}

