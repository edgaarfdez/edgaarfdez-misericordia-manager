import {estancia} from '../hogar3611.js'
import {writeFileSync} from 'node:fs'
estancia(null,null,scene=>{
 scene.updateMatrixWorld()
 const objetos=[]
 for(const m of scene.children.filter(o=>o.isMesh)){
  const g=m.geometry.clone().applyMatrix4(m.matrixWorld)
  objetos.push({nombre:m.name||'Interior',color:m.material.color.toArray(),puntos:Array.from(g.attributes.position.array),caras:g.index?Array.from(g.index.array):null})
 }
 writeFileSync('estancia.json',JSON.stringify(objetos))
})
