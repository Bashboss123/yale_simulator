// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();assert(fleet.length>50);console.log('cars',fleet.length,'parked',fleet.filter(c=>c.parked).length);
const step=n=>{for(let i=0;i<n;i++){time+=1/60;tick(1/60)}};
const key=code=>{onkeydown({code,preventDefault(){}});onkeyup({code})};
const check=()=>{batch=[];actors();assert(batch.length>0&&batch.every(Number.isFinite));assert(cam.every(Number.isFinite))};
watchElm();step(2);
const parked=riders.find(r=>r.parked);assert(parked);
console.log('Parked distance from map stop',Math.hypot(player.x-parked.x,player.z-parked.z));
key('KeyF');assert(!driving);
[player.x,player.z]=stepOutSpot(parked);hud();console.log($('useDoor').textContent);
key('KeyF');assert(driving===parked&&!sequence.occupied);step(39);check();step(32);assert(!sequence);
keys={KeyW:true,Space:true};step(19);assert.equal(parked.lift,0);step(60);check();
console.log('Speed and lift',player.s,parked.lift);assert(parked.lift>.6);
keys={KeyA:true};step(15);assert(parked.lean<0);step(30);assert(parked.lift<.02);
keys={KeyS:true};step(60);assert.equal(player.s,0);
key('KeyF');assert(!driving&&parked.parked);const here=[parked.x,parked.z];step(5);assert.deepEqual(here,[parked.x,parked.z]);
const moving=riders.find(r=>!r.parked&&r.s>5);
[player.x,player.z]=stepOutSpot(moving);hud();console.log($('useDoor').textContent);
moving.lift=.62;key('KeyF');assert(sequence?.kind==='motor'&&sequence.occupied&&driving===moving);
const position=[moving.x,moving.z];
for(let i=0;i<14;i++){step(10);check();if(!i)assert(moving.lift>0&&moving.lift<.62);if(i>2)assert.equal(moving.lift,0);assert.deepEqual(position,[moving.x,moving.z])}
assert(!sequence&&formerDriver.c.motor&&driving===moving);
keys={KeyW:true,Space:true};step(75);check();assert(moving.lift>.4);
key('KeyF');assert(!driving&&moving.parked&&!moving.lift);key('KeyF');assert(sequence&&!sequence.occupied);
ypd.level=0;choose(2);assert(!sequence&&!driving&&mode===2);console.log('PASS motorcycle mount, steering, wheelie, braking, rider handoff, parking and interruption')
`,context)
