// Prueba del controlador cinemático de Rapier: escalón de 0,18 m, muro y suelo.
import R from '@dimforge/rapier3d-compat'
await R.init()
const w=new R.World({x:0,y:-9.81,z:0}),box=(x,y,z,hx,hy,hz)=>w.createCollider(R.ColliderDesc.cuboid(hx,hy,hz).setTranslation(x,y,z))
box(0,-.5,0,20,.5,20);box(3,.09,0,1,.09,3);box(6,1,0,.2,1,3)
const body=w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(0,.9,0)),col=w.createCollider(R.ColliderDesc.capsule(.6,.3),body)
const c=w.createCharacterController(.02);c.enableAutostep(.25,.2,false);c.enableSnapToGround(.3);c.setMaxSlopeClimbAngle(45*Math.PI/180)
let vy=0,ymax=0
for(let i=0;i<360;i++){const dt=1/60;vy-=9.81*dt;w.timestep=dt
 c.computeColliderMovement(col,{x:1.6*dt,y:vy*dt,z:0});const m=c.computedMovement();if(c.computedGrounded())vy=0
 const p=body.translation();body.setNextKinematicTranslation({x:p.x+m.x,y:p.y+m.y,z:p.z+m.z});w.step();ymax=Math.max(ymax,p.y)}
const p=body.translation();console.log('OK x=',p.x.toFixed(2),'ymax=',ymax.toFixed(2))
if(!(p.x>4.5&&p.x<5.5&&ymax>1.05&&p.y>.8))process.exit(1)
