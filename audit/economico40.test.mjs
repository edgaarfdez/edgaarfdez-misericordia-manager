import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {economico,seleccionarCPU} from '../grafico/economico.mjs'
import {vestir} from '../grafico/superficies.js'
import {material38} from '../grafico/material.js'
test('El modo CPU se limita al perfil mínimo del rasterizador por software',()=>{
 assert(!seleccionarCPU('ANGLE (Apple M2)','minimal'));assert(!economico)
 assert(seleccionarCPU('ANGLE (Google, Vulkan 1.3.0 SwiftShader Device)','medium'));assert(!economico)
 assert(seleccionarCPU('Mesa llvmpipe','minimal'));assert(economico)
 assert(material38().isMeshLambertMaterial)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute([1,0,0,0,1,0,0,0,1],3))
 g.setAttribute('color',new T.Float32BufferAttribute([.1,.2,.3,.2,.3,.4,.4,.5,.5],3))
 g.computeVertexNormals()
 const a=g.clone()
 vestir(g)
 for(const k of ['capa38','uv38','acabado35'])assert.equal(g.attributes[k].count,3)
 for(const k of ['position','color','normal'])assert.deepEqual(g.attributes[k].array,a.attributes[k].array)
 seleccionarCPU('WebGL','high')
 assert(material38().isMeshStandardMaterial)
})
