// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();assert(fleet.length>50);console.log('cars',fleet.length,'parked',fleet.filter(c=>c.parked).length);
const step=n=>{for(let i=0;i<n;i++){time+=1/60;tick(1/60)}};
const key=code=>{onkeydown({code,preventDefault(){}});onkeyup({code})};
const check=()=>{batch=[];actors();assert(batch.length>0&&batch.every(Number.isFinite));assert(cam.every(Number.isFinite))};
step(1);choose(2);step(200);const altitude=player.h;assert(altitude>60);
choose(0);assert(sequence.kind==='drop'&&player.h===altitude);step(60);assert(player.h<altitude&&player.h>1);check();step(230);
assert(!sequence&&player.h===0&&!heightAt(player.x,player.z));
choose(1);step(1);assert(sequence.kind==='bike');check();
const far=Math.hypot(sequence.bx-player.x,sequence.bz-player.z);step(50);check();
assert(Math.hypot(sequence.bx-player.x,sequence.bz-player.z)<far);step(18);check();step(20);assert(!sequence&&mode===1);
choose(0);const c=fleet.find(c=>!c.parked&&c.s>2);
[player.x,player.z]=stepOutSpot(c);key('KeyF');assert(sequence.kind==='car'&&driving===c);
const pos=[c.x,c.z];step(50);check();assert(sequence.door>.9);step(20);check();step(33);check();step(38);
assert(!sequence&&driving===c&&formerDriver);check();assert.equal(dist(pos,[c.x,c.z]),0);
keys.KeyW=true;step(25);assert(dist(pos,[c.x,c.z])>.1);assert.deepStrictEqual([formerDriver.c.x,formerDriver.c.z],pos);
key('KeyF');assert(!driving);ypd.level=0;choose(2);step(120);choose(1);step(280);assert(mode===1&&!sequence);
choose(0);choose(1);step(4);jump(2);assert(!sequence);
console.log('PASS landing, mount, takeover, driving, fast travel and interruptions');
`,context)
