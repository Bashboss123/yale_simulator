// Exercise the player-facing controls in the bundled campus with browser mocks.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();
const results=[];
$('places').append=b=>results.push(b);
$('places').replaceChildren=()=>results.length=0;
const search=value=>{map();$('findPlace').oninput({target:{value}})};
search('games');
assert(venues().every(v=>results.some(b=>b.textContent.startsWith(v.name))));
for(const [i,q] of ['Bladderball','Naked Run','Campus Circuit','racing','driving game','sprint','bladder ball'].entries()){
 const v=venues()[[0,1,2,2,2,1,0][i]];
 choose(2);search(q);
 const btn=results.find(b=>b.textContent.startsWith(v.name));
 assert(btn,q);btn.onclick();
 assert.equal(mode,0);assert.equal(venueHere(),v,q);
 if(v.drive){
  assert(streetGap(player.x,player.z)>2);
  assert(Math.hypot(v.x-player.x,v.z-player.z)>3);
  tick(.016);assert(Math.hypot(cam[0]-player.x,cam[2]-player.z)>1.05)
 }
}
questActive=true;
const old=[player.x,player.z];
search('Bladderball');results[0].onclick();
assert.equal(dist(old,[player.x,player.z]),0);
questActive=false;
help();assert($('content').innerHTML.includes('Circuit boost <kbd>Space'));
closePanel();
jumpGate(collegeGates[0]);dormKey('KeyU');hud();assert(dorm&&$('mode').hidden);
choose(2);assert.equal(mode,0);dormKey('KeyX');assert(!$('mode').hidden);
enterAcademic(academicDoors.find(d=>d.id==='SPL'));hud();assert($('mode').hidden);
dormKey('KeyX');assert(!$('mode').hidden);
const g=burialGround;
assert(!passage(g.x,g.z),'duplicate generic tunnel across the gate');
jump(10);
assert(dist(sites[10].slice(1,3),[g.x,g.z])<.01);
assert.equal(nearestThreshold()?.id,'Grove Street Cemetery gate');
showThreshold();assert($('useDoor').textContent.includes('Open Grove Street Cemetery gate'));
assert(Math.cos(heading)*g.cos+Math.sin(heading)*g.sin>.999);
// Park sideways across the camera arm. The eye must stay in front of
// the car, follow the player in first person, and ease back after clearing.
[player.x,player.z]=g.at(0,-5.9);
const car={kind:0,id:1,parked:true,a:heading+Math.PI/2};
[car.x,car.z]=g.at(0,-8.7);
fleet.length=riders.length=0;fleet.push(car);
first=false;look=pitch=0;yaw=heading;zoom=5;
tick(.016);
const gap=()=>Math.hypot(cam[0]-player.x,cam[2]-player.z);
assert(gap()>1.25&&gap()<1.9,'parked car gap '+gap());
assert(!vehicleAt(cam[0],cam[2]));
const height=ground(car.x,car.z);
assert.equal(vehicleCameraArm(player.x,height+4,player.z,-g.sin,0,g.cos,5),5);
first=true;tick(.016);assert(gap()<.01);
first=false;tick(.016);fleet.length=0;tick(.016);
assert(gap()>1.6&&gap()<3,'camera popped back '+gap());
for(let i=0;i<60;i++)tick(.016);
assert(gap()>4.9);
console.log('PASS map game search, travel rules, help, indoor controls, cemetery alignment and third-person car clearance')
`,context)
