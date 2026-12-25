// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();
choose(0);
const set=(u,v)=>{[player.x,player.z]=steep.at(u,v);assert(!heightAt(player.x,player.z))};
set(0,-4);
for(const k of [1,-1]){
 heading=steep.a+(k<0?PI:0);keys={KeyW:true};
 for(let i=0;i<810;i++){tick(1/60);assert(cam.every(Number.isFinite))}
 keys={};console.log('walk',steep.local(player.x,player.z));assert(Math.abs(steep.local(player.x,player.z)[1]-(k>0?29.075:-4))<.25)
}
assert(heightAt(...steep.at(-6.5,14)));assert(heightAt(...steep.at(5.75,11.9)));
set(-4.85,14);assert.equal(nearbyAction(),'Choose a meal');useThreshold();$('meal1').onclick();assert(carryingTray());
const free=steep.seats[0],spot=steep.local(free.x,free.z);[player.x,player.z]=[free.x-.6*Math.sin(free.a),free.z+.6*Math.cos(free.a)];assert.equal(nearbyAction(),'Sit and eat');useThreshold();assert(resting);tick(.016);useThreshold();assert(!resting);
console.log('PASS cafe doors, ordering, eating, standing');
`,{...context,TextEncoder})
