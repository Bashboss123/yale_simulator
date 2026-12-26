// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();syncClock();
const visited=new Set();
for(const g of collegeGates){
 jumpGate(g);const xx=player.x,zz=player.z;
 dormKey('KeyU');assert(dorm,g.name);assert.equal(dorm.i,g.index);
 visited.add(dorm.i);batch=[];drawDorm();assert(batch.length>30000&&batch.every(Number.isFinite));
 const n=batch.length;batch=[];drawDorm();assert.equal(batch.length,n);assert.equal(dorm.spots.length,7);
 const step=(key,n)=>{keys={[key]:true};for(let j=0;j<n;j++)dormTick(1/60);keys={}};
 step('KeyD',40);step('KeyW',234);assert(dorm.z<-3.2);
 const facing=heading;dormUse();assert(dorm.seat);dormUse();assert(!dorm.seat);heading=facing;
 step('KeyW',100);assert(dorm.z>-3.9);
 step('KeyS',135);step('KeyA',80);step('KeyW',135);assert(dorm.z<-2.5);
 step('KeyS',178);step('KeyD',40);dormUse();assert(!dorm);assert.equal(player.x,xx);assert.equal(player.z,zz)
}
assert.equal(visited.size,15);console.log('PASS all suite entrances, both bedrooms, seating, collision, return')
`,context)
