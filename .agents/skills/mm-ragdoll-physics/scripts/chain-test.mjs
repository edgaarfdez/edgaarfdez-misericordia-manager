// Cadena articulada en Rapier: cae, queda apoyada y no explota.
import R from '@dimforge/rapier3d-compat'
await R.init()
const w=new R.World({x:0,y:-9.81,z:0});w.createCollider(R.ColliderDesc.cuboid(10,.5,10).setTranslation(0,-.5,0))
const b=[];for(let i=0;i<5;i++){const rb=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(i*.02,1+i*.34,0).setLinearDamping(.2).setAngularDamping(.8).setCcdEnabled(true))
 w.createCollider(R.ColliderDesc.capsule(.1,.07).setDensity(985),rb);b.push(rb)
 if(i)w.createImpulseJoint(R.JointData.spherical({x:0,y:.17,z:0},{x:0,y:-.17,z:0}),b[i-1],rb,true).setContactsEnabled(false)}
for(let i=0;i<600;i++)w.step()
const v=Math.max(...b.map(x=>Math.hypot(...Object.values(x.linvel())))),y=b.map(x=>x.translation().y)
console.log('OK velmax',v.toFixed(3),'ymin',Math.min(...y).toFixed(3),'ymax',Math.max(...y).toFixed(3))
if(!(v<.5&&Math.min(...y)>0&&Math.max(...y)<1))process.exit(1)
