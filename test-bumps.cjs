// What a car, a bike and a walker run into: officers, poles, stoplights and benches.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();
const all=[...obstacleCells.values()].flat(),lamps=all.filter(o=>o.kind==='lamp'),posts=all.filter(o=>o.kind==='post'),benches=lowProps.filter(b=>b.piece);
console.log('lamps',lamps.length,'stoplight poles',posts.length,'benches',benches.length);
assert(posts.length===trafficLights.flatMap(l=>l.arms).filter(a=>a.pole).length&&posts.length>40&&lamps.length>300&&benches.length>50);
assert(benches.every(b=>b.piece.buffer&&b.piece.shape.length>500));
// One test car on open ground, everything else out of the way.
trafficStep=streetPeople=()=>{};fleet.length=riders.length=0;ypd.cars.length=shuttleBuses.length=0;walkers=[];nearPeople.length=0;
const real={heightAt,doorBlocks};policeReport=()=>{};
const run=(target,speed,o={})=>{
 heightAt=()=>0;doorBlocks=()=>false;
 const a=o.a??.3,car={id:2,motor:!!o.motor,x:target.x-9*Math.sin(a),z:target.z+9*Math.cos(a),a,s:speed,paint:paintwork[0],slip:0,lift:0,lean:0};
 driving=car;mode=3;steer=0;resetMotion();driving=car;mode=3;Object.assign(player,{x:car.x,z:car.z,a,s:speed,h:0});heading=driveYaw=a;
 let least=99;keys=o.gas?{KeyW:true}:{};
 for(let i=0;i<(o.steps||240);i++){time+=1/60;impactClock+=1/60;if(driving&&!o.gas)player.s=player.s>.05&&!o.free?speed:player.s;driveStep(1/60);least=Math.min(least,footprintDepth(player.x,player.z,player.a,.93,2.13,target.x,target.z,1,0,.05,.05)?0:1);if(!driving||car.wreck||player.s<=0)break}
 const past=(player.x-target.x)*Math.sin(a)-(player.z-target.z)*Math.cos(a);
 heightAt=real.heightAt;doorBlocks=real.doorBlocks;driving=null;mode=0;keys={};return {past,car,least}
};
const alone=o=>!all.some(p=>p!==o&&Math.hypot(p.x-o.x,p.z-o.z)<11)&&!lowProps.some(p=>p!==o&&Math.hypot(p.x-o.x,p.z-o.z)<11);
const post=posts.find(alone),slow=lamps.find(alone),fast=lamps.filter(alone)[1],seat=benches.find(alone),seat2=benches.filter(alone)[1];
assert(post&&slow&&fast&&seat&&seat2);
let r=run(post,14);assert(r.past< -1.9&&!post.broken,'stoplight '+r.past);
r=run(post,3);assert(r.past< -1.9);
r=run(slow,3);assert(r.past< -1.9&&!slow.broken,'slow lamp '+r.past);
r=run(fast,12);assert(fast.broken&&r.past>1,'fast lamp '+r.past);
r=run(seat,3);assert(r.past< -1.7&&!seat.piece.broken,'slow bench '+r.past);
r=run(seat2,14);assert(seat2.piece.broken&&r.past>1&&!lowProps.includes(seat2)&&!seats.includes(seat2),'fast bench '+r.past);
batch=[];cam=[seat2.x,2,seat2.z+4];falling.splice(0,falling.length,seat2.piece);impactClock=seat2.piece.born+.3;drawFalls();assert(batch.length>500,'fall '+batch.length+' '+seat2.piece.kind);for(let i=0;i<batch.length;i++)assert(Number.isFinite(batch[i]),'bench value '+i%9);falling.length=0;
// A motorcycle at speed throws its rider at a stoplight.
r=run(post,15,{motor:true});assert(r.car.wreck);
// A car that stands against a pole can back out.
{heightAt=()=>0;doorBlocks=()=>false;const car={id:2,x:post.x,z:post.z+2.2,a:0,s:0,paint:paintwork[0]};resetMotion();driving=car;mode=3;Object.assign(player,{x:car.x,z:car.z,a:0,s:0,h:0});heading=driveYaw=0;keys={KeyS:true};
 for(let i=0;i<90;i++)driveStep(1/60);assert(player.z>post.z+3.5,'stuck '+(player.z-post.z));driving=null;mode=0;keys={}}
// On foot and by bike a pole is something to walk around.
for(const m of [0,1])for(const o of [post,slow]){
 mode=m;heightAt=()=>0;doorBlocks=()=>false;Object.assign(player,{x:o.x,z:o.z+3,h:0,s:0,v:0});heading=player.a=0;keys={KeyW:true};
 let near=9;for(let i=0;i<240;i++){time+=1/60;tick(1/60);near=Math.min(near,Math.hypot(player.x-o.x,player.z-o.z))}
 keys={};assert(near>o.r+.2&&near<1.2&&!o.broken,m+' '+near)
}
// An officer goes down, cannot arrest anyone meanwhile, and gets up again.
mode=3;player.x=post.x+20;player.z=post.z;
for(const speed of [2,16]){
 const o={x:player.x,z:player.z-1,a:0,step:0,moving:false},cruiser={ypd:true,id:0,x:player.x+15,z:player.z,a:0,s:0,officer:o,visible:true};
 ypd.cars=[cruiser];ypd.level=2;ypd.x=player.x;ypd.z=player.z;driving={id:1,s:speed};player.s=speed;
 collideStreet(player.x,player.z,player.x,player.z+1,0,speed);assert(o.hit,'officer '+speed);
 cam=[o.x,2,o.z+6];yaw=pitch=0;batch=[];const bad=(k,...v)=>{for(const n of v)if(!Number.isFinite(n))throw Error('bad '+k+' '+v)};bad('officer',o.x,o.z,o.a,o.step,ground(o.x,o.z),o.hit.y,o.hit.angle,o.hit.dx,o.hit.dz);drawPolice();assert(batch.length>500);for(let i=0;i<batch.length;i++)assert(Number.isFinite(batch[i]),'officer value '+i%9+' '+batch[i]);
 let top=0,held=0;for(let i=0;i<60*7&&o.hit;i++){policeCruise(cruiser,1/60);top=Math.max(top,o.hit?.y-ground(o.x,o.z)||0)}
 assert(!o.hit&&top>.1&&Number.isFinite(o.x+o.z+o.a),'recovers');driving=null
}
console.log('PASS poles, stoplights and benches stop or fall, walkers go around, officers go down and get up')
`,context)
