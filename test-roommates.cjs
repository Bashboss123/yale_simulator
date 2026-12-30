// Reuse the offline test's isolated browser mocks, with the actual embedded campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
start();beginSession('explore');assert.equal(roommates.length,5);
startRoaming();assert.equal(campusPeople().length,8);assert.equal(new Set(campusPeople().map(v=>v.name)).size,8);
for(const v of roommates){
 const s=sites[v.profile.places[0]],t=sites[v.profile.places[1]];
 const end=v.route[0];console.log(v.name,v.route.length,Math.round(Math.hypot(s[4]-v.x,s[5]-v.z)),end&&Math.round(Math.hypot(t[4]-end.x,t[5]-end.z)));
}
for(const v of roommates){
 assert(v.route.length>0);assert(v.route.at(-1)===v.n);
 player.x=v.x;player.z=v.z;cam=[v.x,ground(v.x,v.z)+1.8,v.z+2];batch=[];closeGuestModels=0;
 roommateModel(v);assert(batch.length&&batch.every(Number.isFinite));
 const action=nearbyAction();assert.equal(action,'Talk to '+v.name);
 const before=questBits;doAction(action);assert.equal(menu,'talk');$('suiteReply').onclick();$('suiteBack').onclick();assert.equal(questBits,before);
 assert(visitorLabel(500,500,v.i,1060).every(Number.isFinite));
}
assert(!visitorTags().includes('tee'));
// The map lists Handsome Dan, the president and the dean, and none of the roommates.
map();assert.equal(mapPeople().length,3);
const mapHTML=$('content').innerHTML;assert(mapHTML.includes('McInnis'));
for(const v of roommates)assert(!mapHTML.includes(v.name),v.name+' is still on the map');
closePanel();
const mate=roommates[0];mode=3;const beforeX=mate.x;
collideStreet(mate.x,mate.z,mate.x,mate.z+3,0,9);assert(mate.flinch>time&&reaction.w===mate);
walkVisitors(.04);assert(mate.x!==beforeX||mate.flinch>time);time+=3;mode=0;
const points=roommates.map(v=>[v.x,v.z]);player.x=500;player.z=700;
for(let i=0;i<400;i++)walkVisitors(.05);
assert(roommates.every((v,i)=>Math.hypot(v.x-points[i][0],v.z-points[i][1])>1));
assert.equal(roommates.length,5);console.log('PASS unique spawns, models, dialogue, movement and quest isolation')
`,context)
