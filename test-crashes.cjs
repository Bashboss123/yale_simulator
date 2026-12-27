// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
heightAt=ground=()=>0;doorBlocks=()=>false;collideStreet=()=>{};
menu=null;started=true;
function scene(mine,speed,other,parked=false){
 fleet.length=riders.length=0;
 const car={x:0,z:3.1,s:mine?other:speed,a:0,id:0,paint:paintwork[0],slip:0,cruise:11,e:{dx:0,dz:-1,p:[0,10],offset:0,len:200,w:11.5,next:[]},t:6.9};
 const bike={motor:true,x:0,z:0,a:0,s:mine?speed:other,id:1,lift:0,lean:0,slip:0,parked};
 fleet.push(car);riders.push(bike);driving=mine?bike:car;mode=3;
 Object.assign(player,{x:0,z:driving.z,a:0,s:speed});driveYaw=heading=0;keys={};
 return {bike,car}
}
for(const fps of [20,60,120]){
 const dt=1/fps;
 for(const parked of [true,false]){
  const {car,bike}=scene(false,22,parked?0:5,parked);
  driveStep(dt);assert(bike.wreck&&bike.wreck.occupied===!parked&&player.s>12);
  for(let i=0;i<fps*.45;i++)stepWreck(bike,dt);
  assert(bike.z<-4&&bike.wreck.bike.h>.45);
  batch=[];drawMotor(bike);assert(batch.length&&batch.every(Number.isFinite));
  for(let i=0;i<fps*12&&bike.wreck;i++)stepWreck(bike,dt);
  assert(!bike.wreck&&(parked?bike.parked:bike.rejoin));
 }
 const {bike,car}=scene(true,0,10);trafficStep(dt);driveStep(dt);
 assert(bike.wreck&&bike.wreck.mine);
 for(let i=0;i<fps*2.6&&driving;i++){
  stepWreck(bike,dt);if(driving)driveStep(dt);
  assert(cam.every(Number.isFinite))
 }
 assert(!driving&&mode===0&&bike.parked&&!bike.wreck&&bike.z<-3);
 [player.x,player.z]=stepOutSpot(bike);assert(closestCar(riders)===bike);
 const slow=scene(false,2,0,true);slow.car.z=player.z=3.06;driveStep(dt);assert(!slow.bike.wreck);
 const miss=scene(false,22,0);miss.bike.x=1.4;driveStep(dt);assert(!miss.bike.wreck);
 const cross=scene(true,17,0);cross.car.z=-1.92;cross.car.a=PI/2;driveStep(dt);assert(cross.bike.wreck);
 const rear=scene(true,0,11);
 rear.car.z=6.8;rear.car.t=3.2;
 for(let j=0;j<fps&&!rear.bike.wreck;j++){trafficStep(dt);driveStep(dt)}
 assert(rear.bike.wreck,'traffic must have stopping distance');
 const barrier=scene(true,21,0);heightAt=(x,z)=>z<-1?8:0;driveStep(dt);heightAt=()=>0;
 assert(barrier.bike.wreck&&player.s===0);
 const bumper=scene(false,18,0);riders.length=0;
 const target={x:0,z:-1,a:0,s:0,slip:0,parked:true};
 fleet.push(target);driveStep(dt);
 // The parked car is knocked forward and slides, and the driver loses speed.
 assert(target.skid&&target.skid.vz<-5&&player.s<12&&player.s<-target.skid.vz+.5,'bumper '+player.s);const at=target.z;
 for(let i=0;i<fps*3&&target.skid;i++)skidStep(target,dt);assert(!target.skid&&target.z<at-1);
 console.log('PASS',fps,'FPS, moving, parked, rear impact, recovery, low speed, near miss and cross traffic');
}
`,context)
