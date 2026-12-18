// Se ejecuta exclusivamente en la copia Playwright de auditoría. Cada malla
// procede de la escena o de district sobre las mismas filas del lote fino.
()=>{
 const T=__T, rows=[], objects=[], mm=new T.Matrix4(),v=new T.Vector3(),col=new T.Color()
 const city=__city, S=__scene
 city.update(-64,400,65,2,1300)
 const interior=city.santaInterior();interior.updateMatrixWorld(true)
 S.updateMatrixWorld(true)
 const push=(o,name,group,id='')=>{
   if(!o.isMesh||!o.geometry.attributes.position?.count)return
   const g=o.geometry, a=g.attributes.position
   // El índice de las mallas sectorizadas se reescribe con el frustum.
   // Los triángulos originales están en el atributo de posición, sin indexar.
   const indexed=g.index&&g.index.usage!==T.DynamicDrawUsage
   const count=(indexed?g.index.count:a.count)*(o.isInstancedMesh?o.count:1)
   if(!count)return
   rows.push({name,group,id,count})
   objects.push({o,indexed})
 }
 function add(root,group,prefix='',id=''){
   root.traverse(o=>push(o,prefix+(o.name||root.name||group),group,id))
 }
 const {fixed,tiles,coast,zona,wharf,zoomBridge,one}=city.inspeccion29()
 push(city.inspeccion29().mdt(),'Terreno_MDT','Red de referencia')
 for(const o of fixed){
   if(o===fixed[1])continue
   const id=/^Santa_Maria/.test(o.name)?'151228821':/^San_Francisco/.test(o.name)?'151229065':/^Convento/.test(o.name)?'r3394133':/^Concepcionistas/.test(o.name)?'r2531121':''
   add(o,o.userData.suelo?'Terreno y viario':'Patrimonio',o===fixed[0]?'Base_':'',id)
 }
 add(interior,'Interior de Santa María','','151228821')
 add(zoomBridge,'Puente')
 add(wharf,'Ribeira')
 add(coast.get(true),'Paseo')
 add(zona,'Barrio de la Misericordia')
 const seen=new Set()
 for(const [k,o] of Object.entries(__groups))if(o?.isObject3D&&!seen.has(o)){
   seen.add(o);add(o,k==='town'?'Entorno':'Recinto de la Misericordia',k+'_')
 }
 for(const tile of tiles.values())for(const row of tile.rows){
   const id=row[0]
   for(const [name,obj] of one(row)){obj.updateMatrixWorld(true);push(obj,name,'Edificios',id)}
 }
 window.pack29=i=>{
   const {o,indexed}=objects[i],g=o.geometry,p=g.attributes.position,c=g.attributes.color
   const len=indexed?g.index.count:p.count,buf=new Float32Array(rows[i].count*6)
   let k=0
   for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
     if(o.isInstancedMesh){o.getMatrixAt(j,mm);mm.premultiply(o.matrixWorld)}else mm.copy(o.matrixWorld)
     for(let q=0;q<len;q++){
       const t=indexed?g.index.getX(q):q
       v.fromBufferAttribute(p,t).applyMatrix4(mm)
       buf[k++]=v.x;buf[k++]=-v.z;buf[k++]=v.y
       if(c)col.fromBufferAttribute(c,t);else col.copy(o.material.color||new T.Color(0xffffff))
       if(o.instanceColor)col.multiply(new T.Color().fromBufferAttribute(o.instanceColor,j))
       buf[k++]=col.r;buf[k++]=col.g;buf[k++]=col.b
     }
   }
   if(rows[i].group==='Edificios'){
     let lo=Infinity,hi=-Infinity,min=Infinity,max=-Infinity
     for(let q=0;q<buf.length;q+=6){
       const y=buf[q+2],z=y-__altimetria.suelo(buf[q],-buf[q+1])
       lo=Math.min(lo,z);hi=Math.max(hi,z);min=Math.min(min,y);max=Math.max(max,y)
     }
     window.test29=[lo,hi,min,max]
   }
   window.mmBytes=new Uint8Array(buf.buffer)
   return mmBytes.length
 }
 return rows
}