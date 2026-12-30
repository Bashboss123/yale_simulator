// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();beginSession('explore');
// Only the shuttles move here, and they would wait for ever behind frozen cars.
fleet.length=0;let rides=0;
for(const [j,line] of shuttleRoutes.entries()){
const stops=[...new Set(line.calls.map(c=>c.stop).filter(Boolean))];
for(const [i,s] of stops.entries()){
 if(i%4)continue;
 player.x=s.x;player.z=s.z;transitPanel();$('line'+j).onclick();$('rideNow').onclick();assert(shuttleSeat.line===line);rides++;
 assert(shuttleSeat&&shuttleSeat.stop===s&&menu==='transit');
 assert(passengerView);closePanel();shuttleTick(.05);assert(cam.every(Number.isFinite));toggleSeatView();shuttleTick(.05);assert(!passengerView&&cam.every(Number.isFinite));toggleSeatView();
 transitPanel();$('stop'+((i+2)%stops.length)).onclick();const goal=rideTo;assert(goal===stops[(i+2)%stops.length]);
 for(let j=0;j<9000&&shuttleSeat;j++){time+=.1;lightsStep(.1);shuttleTick(.1)}
 assert(!shuttleSeat&&!rideTo&&stopDistance(goal)<5);
}}
// The cabin: walk the aisle end to end, sit down again, and get off between stops.
let hops=0,wet=0;
for(const line of shuttleRoutes)for(let n=0;n<14;n++){
 const b=shuttleBuses.find(b=>b.line===line);b.t=line.trip*(n+.37)/14;b.hold=0;shuttleMove(b,0);if(b.away||b.stop)continue;
 boardShuttle(b);shuttleTick(.05);batch=[];shuttleDraw();assert(batch.length&&batch.every(Number.isFinite));
 if(!hops){
  keys={KeyW:true};heading=b.a;for(let i=0;i<120;i++){heading=b.a;busWalk(b,.05)}assert(!busRider.sit&&busRider.f===1.35);
  keys={KeyS:true};for(let i=0;i<120;i++){heading=b.a;busWalk(b,.05)}assert(busRider.f===-3.3);
  keys={};busSit();assert(busRider.sit&&!busRiders(b).some(s=>s.n===busRider.seat));
  onkeydown({code:'Space',preventDefault(){}});assert(!busRider.sit)
 }
 assert.equal(shuttleHint(),'Get off here');const at=[b.x,b.z];useThreshold();hops++;
 assert(!shuttleSeat&&mode===0&&b.hold>0);assert(!heightAt(player.x,player.z)&&!doorBlocks(player.x,player.z,.3)&&!vehicleAt(player.x,player.z),'let out into something on '+line.name);
 assert(dist([player.x,player.z],at)<20);if(streetNear(player.x,player.z))wet++
}
assert(hops>40&&wet<3,'hops '+hops+', left in the road '+wet);
const stops=shuttleStops;
console.log('PASS quick board, front seat, requested second stop on',rides,'rides over five lines');
heightAt=ground=()=>0;doorBlocks=()=>false;fleet.length=riders.length=0;
const bus=shuttleBuses[0];Object.assign(bus,{hold:0,pace:1,behind:0,jam:0});bus.t=bus.line.calls[0].dwell+4;shuttleMove(bus,0);
assert(vehicleAt(bus.x,bus.z));player.x=bus.x;player.z=bus.z;
shuttlePhysics(bus,.02);assert(bus.hold>0&&!insideShuttle(bus,player.x,player.z));
const car={x:0,z:0,a:0,s:20,slip:0};driving=car;mode=3;player.s=20;
const busMock={x:0,z:-6,a:0,s:0,next:stops[0]};
const h=roadContact(car,0,0,0,20,busMock);assert(h);roadImpact(car,busMock,h);
assert(busMock.hold>0&&player.s<0);
console.log('PASS shuttle brake, body blocking, car rebound');
for(const v of [...roamers.slice(1),...roommates]){
 player.x=v.x;player.z=v.z;player.s=16;collideStreet(v.x,v.z,v.x,v.z+2,0,16);
 assert(v.flinch>time&&player.s<16);
 if(v.profile){assert(v.hit);walkVisitors(.05);batch=[];roommateModel(v);assert(batch.every(Number.isFinite))}
 for(let j=0;j<160;j++){time+=.05;walkVisitors(.05)}
 assert(!v.hit&&Number.isFinite(v.x+v.z))
}
console.log('PASS leaders, roommates and recovery');
driving=null;mode=0;player.s=0;
Object.assign(ypd,{level:1,delay:0,hold:0,dispatch:4,scan:0,cars:[{id:1,a:0,x:player.x,z:player.z+3,officer:{x:player.x,z:player.z+1,a:0,step:0},s:0}]});
for(let j=0;j<5;j++)policeStep(.05);
assert(ypd.level);policeStep(.05);for(let i=0;i<90&&sequence;i++)sequenceStep(.05);assert(!ypd.level);
console.log('PASS arrest in 0.30s at 20 FPS')
`,context)
