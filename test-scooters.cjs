// Shared scooters: where they stand, riding, leaving, traffic and the other player's view.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};const t0=Date.now();start();play();
const far=scooterStands.map(q=>Math.min(...scooterGroups.map(([a,b])=>Math.hypot(campusXY(a,b)[0]-q.x,campusXY(a,b)[1]-q.z))));
console.log('scooters',scooters.length,'stands',scooterStands.length,'of',scooterGroups.length,'moved at most',Math.max(...far).toFixed(1),'m, middle',far.slice().sort((a,b)=>a-b)[far.length>>1].toFixed(1));
{const t=Date.now();placeScooters();console.log('placing took',Date.now()-t,'ms')}
for(const [a,b,n] of scooterGroups){const [x,z]=campusXY(a,b);if(!scooterStands.some(q=>Math.hypot(q.x-x,q.z-z)<62))console.log('no room',a,b,n,'paths',pathNodes.filter(p=>Math.hypot(p.x-x,p.z-z)<60).length,'streets',(streetCells.get(Math.floor(x/24)*65536+Math.floor(z/24))||[]).filter(s=>s.wide).length)}
assert(scooters.length>130&&scooterStands.length>=48&&Math.max(...far)<85);
for(const q of scooters){assert(!heightAt(q.x,q.z)&&streetGap(q.x,q.z)>.4,'blocked '+q.id);assert(scooters.every(o=>o===q||Math.hypot(o.x-q.x,o.z-q.z)>.6))}
const finite=l=>{assert(batch.length>500);for(let i=0;i<batch.length;i++)if(!Number.isFinite(batch[i]))throw Error('bad '+l+' '+i%9)};
trafficStep=streetPeople=venueStep=policeStep=()=>{};walkers=[];nearPeople.length=0;fleet.length=riders.length=0;ypd.cars.length=0;lifeScenes.length=lifeQueue.length=0;lifePeople.length=0;
const go=(n)=>{for(let i=0;i<n;i++){time+=1/60;tick(1/60)}};
const near=scooters.slice().sort((a,b)=>Math.hypot(a.x-H[1],a.z-H[2])-Math.hypot(b.x-H[1],b.z-H[2]));
let rides=0;
for(const s of near.slice(0,6)){
 resetMotion();mode=0;menu=null;sequence=null;[player.x,player.z]=localXZ(s.x,s.z,s.a,0,-1.1);player.h=0;heading=player.a=s.a;keys={};
 if(nearestThreshold())continue;
 go(30);assert(scooterNear(),'in reach');showThreshold();assert(/Veo/.test($('useDoor').textContent));
 const mine=scooterNear();useThreshold();assert(scoot===mine&&mode===1&&sequence.kind==='scoot');
 for(let i=0;i<60;i++){go(1);if(sequence&&i%8===0){batch=[];cam=[player.x,3,player.z+5];actors();finite('mount')}}
 assert(!sequence);showThreshold();assert(/Step off/.test($('useDoor').textContent));
 const from=[player.x,player.z];keys={KeyW:true};go(100);keys={KeyW:true,KeyA:true};go(40);
 batch=[];cam=[player.x,ground(player.x,player.z)+2,player.z+5];actors();finite('ride');
 rides+=Math.hypot(player.x-from[0],player.z-from[1])>4;assert(player.s<=scooterPace+.01);
 keys={KeyW:true,ShiftLeft:true};go(60);keys={Space:true};go(80);assert(player.s<.3,'brakes');
 keys={};useThreshold();assert(!scoot&&mode===0&&Math.hypot(mine.x-player.x,mine.z-player.z)<1);
 go(30);useThreshold();
 if(scoot){go(60);choose(1);assert(!scoot&&mode===1);sequence=null;choose(0)}
}
assert(rides>=3,'rides '+rides);
// Teleports and arrests leave the machine behind.
{const s=near[0];resetMotion();mode=0;sequence=null;player.x=s.x;player.z=s.z+.6;takeScooter(s);go(60);jump(4);assert(!scoot&&mode===0);
 player.x=s.x;player.z=s.z;takeScooter(s);go(60);startBust({x:player.x+1,z:player.z,a:0,step:0});assert(!scoot&&sequence.kind==='bust'&&!sequence.ride);sequence=null}
// A car sends one flying and it comes to rest.
{const s=near[9];resetMotion();mode=0;player.x=s.x+3;player.z=s.z;scooterLook=0;scooterStep(.01);driving={id:1,s:12};mode=3;player.s=12;
 collideStreet(s.x,s.z,s.x,s.z+1,0,12);assert(s.slide&&s.tip);for(let i=0;i<400&&s.slide;i++)scooterStep(1/60);assert(!s.slide&&s.tip===1&&s.h<.01&&Number.isFinite(s.x+s.z+s.a));
 cam=[s.x,2,s.z+3];batch=[];drawScooters();finite('fallen');driving=null;mode=0}
// Riding hard into a wall, a pole or a parked car throws the rider, as on a motorcycle.
{const s=near[3],plain=()=>{resetMotion();mode=0;sequence=null;menu=null;keys={};if(scootSpill)endSpill()};
 const lamp=[...obstacleCells.values()].flat().find(o=>o.kind==='lamp'&&!o.broken&&[0,1,2,3,4,5,6,7].some(k=>{const a=k*PI/4;for(let d=.5;d<14;d+=.4)if(!walkable(o.x-Math.sin(a)*d,o.z+Math.cos(a)*d,o.x-Math.sin(a)*d,o.z+Math.cos(a)*d,99)||heightAt(o.x-Math.sin(a)*d,o.z+Math.cos(a)*d))return false;o.way=a;return true}));assert(lamp);
 const ride=(x,z,a,v)=>{plain();Object.assign(s,{gone:false,slide:null,x,z,a});scoot=s;s.fresh=0;mode=1;Object.assign(player,{x,z,a,s:v,h:0,v:0,lean:0,lastTurn:a});heading=a};
 // Slowly, it only stops.
 ride(lamp.x-Math.sin(lamp.way)*3,lamp.z+Math.cos(lamp.way)*3,lamp.way,2);keys={KeyW:true};for(let i=0;i<60&&player.s<3.4;i++)go(1);assert(!scootSpill);
 for(const v of [8.6,scooterRush-.3]){
  ride(lamp.x-Math.sin(lamp.way)*4,lamp.z+Math.cos(lamp.way)*4,lamp.way,v);keys={KeyW:true,ShiftLeft:v>11};
  for(let i=0;i<90&&!scootSpill;i++)go(1);assert(scootSpill&&!scoot&&mode===0,'thrown at '+v);assert(!lamp.broken);
  assert(scootSpill.r.wreck.flip===(v>11||undefined)||scootSpill.r.wreck.flip===v>11);assert(!scooterNear());useThreshold();assert(!scoot);
  let high=0,n=0;while(scootSpill&&n++<200){go(1);if(!scootSpill)break;high=Math.max(high,scootSpill.r.wreck.rider.h);assert(cam.every(Number.isFinite));if(n%12===0){batch=[];actors();finite('spill')}}
  assert(high>.35&&n>130&&n<150,[high,n].join());assert(mode===0&&!heightAt(player.x,player.z)&&s.tip===1&&!s.gone);
  assert(Math.hypot(s.x-player.x,s.z-player.z)<8);go(3);
  player.x=s.x+.5;player.z=s.z;scooterLook=0;go(1);assert(scooterNear());takeScooter(s);go(60);assert(scoot===s&&!s.tip,'back on')
 }
 // A car that runs into the rider.
 const c={id:1,x:0,z:0,a:0,s:11,kind:0};const [x,z]=[lamp.x-Math.sin(lamp.way)*7,lamp.z+Math.cos(lamp.way)*7];ride(x,z,lamp.way,3);
 Object.assign(c,{a:lamp.way+PI/2});c.x=x-Math.sin(c.a)*2.3;c.z=z+Math.cos(c.a)*2.3;fleet.push(c);scooterStruck();assert(scootSpill&&c.s<3);
 const push=scootSpill.r.wreck.rider;assert(push.vx*Math.sin(c.a)-push.vz*Math.cos(c.a)>2,'thrown the way the car was going');
 // Leaving halfway keeps the scooter in the world.
 go(20);jump(4);assert(!scootSpill&&s.tip===1&&!s.gone);fleet.length=0;plain()
}
// A friend sees the same thing.
batch=[];drawNetworkAvatar({x:player.x,z:player.z,a:1,cycle:0,m:1,motor:true,j:1,t:1,k:1,moving:true,k2:0},0);finite('friend');
{const m=scooterModel(true).length/27,f=scooterModel(false).length/27;console.log('triangles near',m,'far',f);assert(m<2600&&f<800)}
console.log('PASS scooters stand on open paving, ride, park, fall and show for friends')
`,context)
