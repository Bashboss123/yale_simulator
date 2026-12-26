// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();choose(0);
assert.equal(refectories.length,2);
for(const hall of refectories){
 const at=hall.dc?dcHall.at:halls.find(h=>!h.music).pos;
 const set=(u,v)=>{[player.x,player.z]=at(u,v);assert(!heightAt(player.x,player.z),'blocked '+hall.name+u+' '+v)};
 if(hall.dc)set(44.9,5.4);else set(44,-18.45);
 assert.equal(diningHere(),hall);
 assert.equal(nearbyAction(),'Choose a meal');
 useThreshold();assert.equal(menu,'dining');$('meal1').onclick();
 assert(carryingTray());assert(!menu);
 if(hall.dc)set(26.5,3.2);else set(24,-7.6);
 assert.equal(nearbyAction(),'Sit and eat');
 const before=[player.x,player.z];
 useThreshold();assert.equal(resting.dining,hall.name);
 assert.equal(diningBoost(),1.12);assert.equal(nearbyAction(),'Stand up');
 tick(.016);useThreshold();assert(!resting);
 assert.deepEqual([player.x,player.z],before);
 assert(!carryingTray());
 assert.equal(nearbyAction(),'Sit at table');
 time+=121;assert.equal(diningBoost(),1);
 console.log('PASS',hall.name, hall.seats.length,'open seats')
}
`,context);
