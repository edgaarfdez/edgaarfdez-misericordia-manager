// Ensayo de geometría en Node. Las texturas de lienzo no participan en los cálculos.
import {build} from 'esbuild'
import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
const json = file=>JSON.parse(read(file))
const world=read('world.js','utf8')
function tramo(inicio,fin){
  const a=world.indexOf(inicio),b=world.indexOf(fin,a)
  assert(a>=0&&b>a)
  // 0.39: el mundo se levanta por pasos; aquí se arma de una vez
  return world.slice(a,b).replace(/avisa\([^)]*\);?|await cede\(\);?/g,'')
}
const src=`
import {apoyos} from './apoyo32'
import {asientos,portales} from './asiento'
import {escaparates} from './constructivo'
import {replaced} from './barrio'
import * as T from 'three'
import {urban,district,batch,H,anclaTemplo} from './urban'
import {build} from './model'
import {adaptarEscena,rigidoHuella,rigidoEdificio,niveles,transitable,suelo} from './altimetria'
import {tejados} from './tejados'
import {SM} from './santamaria'
import {SF} from './sanfrancisco'
import {cotaConvento} from './convento'
import mapData from './mapa368.mjs'
import extra from './volumes.json'
import {este} from './este27'
import {lodeiro} from './lodeiro28'
import {singular40} from './real/singular40'
function crear(){
 const scene=new T.Scene(),city=urban(scene)
 ${tramo('const groups = build(scene);','const applyProfile =')}
 ${tramo('const roofs = tejados();','const sincronizarCapilla=')}
 let smGroup
 ${tramo('const smH=','smC=')}smC=0
 ${tramo('function smInterior(){','function enterSM(')}
 city.update(-60,400,150,2,1300)
 return {scene,city,groups,roofs,capillaY}
}
export {escaparates,asientos,portales,apoyos,replaced,crear,T,district,batch,H,rigidoEdificio,niveles,transitable,suelo,mapData,extra,este,lodeiro,singular40}`
const result=await build({stdin:{contents:src,resolveDir:process.cwd()},loader:{'.bin':'binary'},format:'esm',platform:'node',bundle:true,write:false,plugins:[{name:'geometria',setup(api){
 api.onLoad({filter:/[/]urban\.js$/},args=>({contents:read(args.path,'utf8')+'\nexport {district}'}))
}}]})
const {escaparates,asientos,portales,apoyos,replaced,crear,T,district,batch,H,rigidoEdificio,niveles,transitable,suelo,mapData,extra,este,lodeiro,singular40}=await import('data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].contents).toString('base64'))
const cells=json('Atlas-0368.geojson').features.map(f=>f.properties)
const modelos=[json('este27.json'),json('lodeiro28.json')]
const stub=new Proxy({getImageData:()=>({data:new Uint8Array(0)}),createLinearGradient:()=>stub,createRadialGradient:()=>stub},{get:(obj,key)=>obj[key]??(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>stub})}
const {scene,city,groups,roofs,capillaY}=crear()
export {escaparates,asientos,portales,apoyos,replaced,scene,city,T,suelo,district,mapData,extra,groups,roofs,cells,modelos,json,batch,H,rigidoEdificio,niveles,transitable,este,lodeiro,singular40}
