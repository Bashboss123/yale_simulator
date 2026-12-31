// Two complete copies of the game in one multiplayer room, joined by a slow line.
// Both must show the same people, cars, stoplights and police, whoever runs the campus.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
exports.page=function(extra=''){
 const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
 vm.runInNewContext('(function(){'+s+`
// An afternoon in October, whenever the test runs. Three in four students stay in after 11 PM.
{const clockNow=syncClock;syncClock=()=>clockNow(Date.UTC(2026,9,15,18,20))}syncClock();
start();beginSession('multi');while(lifeQueue.length)lifeQueue.shift()();
globalThis.G={out:[],ev:c=>eval(c),
 room(o){duo=o},step(dt){time+=dt;tick(dt);shuttleTick(dt);duoTick(dt)},read(v){readPeer(duo,v)}};
duoSend=(d,v)=>{const s=JSON.stringify(v);G.max=Math.max(G.max||0,s.length);G.bytes=(G.bytes||0)+s.length;G.out.push(s)};
${extra}
})()`,context);return context.G};
const page=exports.page,A=page(),B=page(),J=(P,e)=>JSON.parse(P.ev('JSON.stringify('+e+')'));
A.ev("graphicsMode=0");B.ev("graphicsMode=0;player.x+=6;player.z+=4");
const start=J(A,"[player.x,player.z]");
const room=h=>`G.room({live:true,host:${h},channel:{},sendAt:0,progress:0})`;A.ev(room(true));B.ev(room(false));
let queue=[],clock=0;
const run=sec=>{for(let i=0;i<sec*30;i++){clock++;A.step(1/30);B.step(1/30);queue.push([clock+3,B,A.out.splice(0)],[clock+3,A,B.out.splice(0)]);while(queue.length&&queue[0][0]<=clock){const [,P,m]=queue.shift();for(const s of m)P.read(s)}}};
const people=P=>new Map(J(P,"nearPeople.filter(w=>w.trip).map(w=>[walkers.indexOf(w),w.x,w.z])").map(q=>[q[0],q]));
const cars=P=>new Map(J(P,"fleet.filter(c=>!c.parked&&Math.hypot(c.x-player.x,c.z-player.z)<140).map(c=>[fleet.indexOf(c),c.x,c.z])").map(q=>[q[0],q]));
const alike=(name,limit=2.5)=>{for(const list of [people,cars]){const a=list(A),b=list(B);let n=0,worst=0;for(const [i,q] of a)if(b.has(i)){n++;const o=b.get(i);worst=Math.max(worst,Math.hypot(o[1]-q[1],o[2]-q[2]))}assert(n>=.75*Math.min(a.size,b.size)&&n>3,name+' shares '+n+' of '+a.size+'/'+b.size);assert(worst<limit,name+' apart by '+worst)}};
run(4);assert.equal(A.ev("duo.world.role"),'lead');assert.equal(B.ev("duo.world.role"),'follow');alike('joined');
assert.equal(A.ev("trafficLights.map(l=>l.phase+l.c).join()"),B.ev("trafficLights.map(l=>l.phase+l.c).join()"));
assert(A.ev("G.max")<12000);
// Somebody drives; the friend gets in, rides along and gets out when the ride is over.
const k=J(B,"fleet.indexOf(fleet.filter(c=>!c.guest&&c.x<1e5&&!c.parked&&carSeats(c)>1).sort((a,b)=>nearVisitor(a)-nearVisitor(b))[0])");
B.ev(`(()=>{const c=fleet[${k}];[player.x,player.z]=stepOutSpot(c);takeWheel(c);sequence=null})()`);run(1.5);
assert(A.ev(`!!fleet[${k}].guest`));A.ev(`(()=>{[player.x,player.z]=stepOutSpot(fleet[${k}])})()`);run(.3);
assert(A.ev("friendCarHint()").startsWith('Ride with'));A.ev("useThreshold()");run(.7);
assert(A.ev("carShare&&!driving"));assert(B.ev("!!duo.remote.rides"));
assert.equal(B.ev("(()=>{batch=[];cam=[player.x,8,player.z];drawGuest(duo.remote);return batch.length})()"),0,'a passenger must not stand in the car');
B.ev("keys={KeyW:true}");run(1.2);const a=J(A,"[player.x,player.z]"),b=J(B,"[player.x,player.z]");assert(Math.hypot(a[0]-b[0],a[1]-b[1])<5);
B.ev("keys={};if(driving)exitCar()");run(1.5);assert(!A.ev("!!carShare"));
// The police after one player are seen by the other.
B.ev("ypd.level=0;ypd.last={};policeReport('theft')");
// A patrol that is already close can catch them within two seconds, so look all along.
let chased=0;for(let i=0;i<25;i++){run(.1);chased+=A.ev("friendPatrols.some(c=>c.hot)")}
assert(chased>3,'chased '+chased);assert(!A.ev("ypd.level"));assert(A.ev("(()=>{batch=[];cam=[player.x,20,player.z];drawPolice();return batch.every(Number.isFinite)})()"));
B.ev("ypd.level=0;policeEnd(false)");
// The first player goes; the second runs the same campus on, without anybody jumping.
for(const [P,k] of [[A,0],[B,3]])P.ev(`sequence=null;if(driving)exitCar();sequence=null;player.x=${start[0]+k};player.z=${start[1]+k}`);
run(6);alike('side by side again');
const was=people(B);A.ev("duo.disconnected=true;duo.live=false");B.ev("G.room(Object.assign(duo,{disconnected:true,remote:null}))");
for(let i=0;i<3;i++)B.step(1/30);const now=people(B);for(const [i,q] of was)if(now.has(i))assert(Math.hypot(now.get(i)[1]-q[1],now.get(i)[2]-q[2])<1.5);
for(let i=0;i<150;i++)B.step(1/30);assert(people(B).size>3&&cars(B).size>3);
// Everybody has somewhere to go again. Someone caught in the middle of a chat picks a place once it ends.
const bound='walkers.every(w=>!w.trip||w.trip.lost||w.trip.goal)';assert(B.ev(bound.replace('w.trip.goal','w.trip.goal||w.act||w.hit')));
for(let i=0;i<1800&&!B.ev(bound);i++)B.step(1/30);assert(B.ev(bound));
console.log('PASS shared people, cars, stoplights and police, riding along, hand-over')
