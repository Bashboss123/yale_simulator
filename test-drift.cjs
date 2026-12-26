// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();assert(fleet.length>50);console.log('cars',fleet.length,'parked',fleet.filter(c=>c.parked).length);
assert(fleet.length>600);const moving=riders.filter(r=>!r.parked);assert.equal(moving.length,34);
// Riders use both lanes of the one-way streets and both sides of the two-way ones.
const lanes=moving.map(r=>r.e.lane||0);assert(lanes.includes(1)&&lanes.includes(-1)&&lanes.includes(0),'lanes '+lanes);
watchElm();console.log('Elm route',elmLength,'viewpoint',player.x-campusOrigin[0],player.z-campusOrigin[1],heightAt(player.x,player.z));
assert(!heightAt(player.x,player.z));assert(elmLength>680);
let raised=false,down=false,r0=null;
for(let i=0;i<4800&&!down;i++){
 time+=1/60;lightsStep(1/60);rideElm(1/60);
 const r=r0||riders.find(r=>r.lift>.6);if(!r)continue;
 if(r.lift>.6){r0=r;raised=true;batch=[];drawMotor(r);assert(batch.length&&batch.every(Number.isFinite))}
 if(raised&&r.lift<.02)down=true
}
assert(raised&&down);
const car=fleet[0];takeWheel(car);assert(!driving);
[player.x,player.z]=stepOutSpot(car);player.rooftop=true;assert(!closestCar());player.rooftop=false;
takeWheel(car);assert(driving===car);
// Isolate handling from traffic and buildings on a clear test surface.
fleet.splice(1);riders.length=0;heightAt=ground=()=>0;doorBlocks=()=>false;collideStreet=()=>{};
player.a=player.x=player.z=0;player.s=21;keys={KeyD:true,Space:true,KeyW:true};
for(let i=0;i<35;i++)driveStep(1/60);
const slip=car.slip;assert(slip>.35&&tireMarks.length>5);assert(player.s>15);
const prevDrift=[player.x,player.z];driveStep(1/60);
assert(player.a-Math.atan2(player.x-prevDrift[0],prevDrift[1]-player.z)>.35);
keys={};for(let i=0;i<60;i++)driveStep(1/60);
assert(Math.abs(car.slip)<.01);console.log('PASS wheelie, proximity, drift and recovery',slip,car.slip)
`,context);
