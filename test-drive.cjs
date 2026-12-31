// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();assert(fleet.length>50);console.log('cars',fleet.length,'parked',fleet.filter(c=>c.parked).length);
const step=n=>{for(let i=0;i<n;i++){time+=1/60;tick(1/60)}};
const key=code=>{onkeydown({code,preventDefault(){}});onkeyup({code})};
step(180);console.log('driving',fleet.filter(c=>c.s>0).length);
const spawn=[player.x,player.z];key('Digit4');assert.deepEqual([player.x,player.z],spawn);[player.x,player.z]=stepOutSpot(fleet[1]);step(1);hud();assert(closestCar());console.log('vehicle',closestCar().id,player.x,player.z,$('useDoor').textContent);
key('KeyF');assert(driving);const car=driving;
const old=[player.x,player.z];keys.KeyW=true;step(80);
console.log('travel',dist(old,[player.x,player.z]),player.s);
assert(dist(old,[player.x,player.z])>2);
keys.KeyD=true;const oldA=player.a;step(8);assert(Math.abs(player.a-oldA)>.01);
batch=[];drawVehicles();assert(batch.length&&batch.every(Number.isFinite));
keys={Space:true};step(50);assert.equal(player.s,0);
keys={KeyS:true};step(16);assert(player.s<0);
key('KeyF');assert(!driving&&car.parked&&!heightAt(player.x,player.z));
key('KeyF');assert(driving===car);jump(2);assert(!driving&&mode===0);
let moving=fleet.find(c=>c.s>3);assert(moving);
[player.x,player.z]=stepOutSpot(moving);key('KeyF');assert(driving===moving);step(20);if(ypd.level){key('Digit3');assert(driving===moving&&mode!==2);ypd.level=0}key('Digit3');assert(!driving&&mode===2);
console.log('PASS takeover, acceleration, steering, braking, reverse, exit, travel and flight')
`,context);
