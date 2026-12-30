// People keep out of walls, posts and each other, and their legs match what they do.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();weather=0;campusSky={...campusSky,night:0,label:'2:20 PM'};syncClock=()=>{};clockMinute=1;
let seedling=11;Math.random=()=>{seedling=(seedling*16807)%2147483647;return seedling/2147483647};
trafficStep=()=>{};policeStep=()=>{};
// Every stretch in use is clear from end to end, on the way there and back.
{const map=campusWalks;let open=0,shut=0,round=0;assert(map.list.length>20000);
 for(const n of map.around(80,40,130))for(const q of n.links){const way=footWay(n,q);if(!way||way.end){shut++;continue}open++;if(way.pts.length>2)round++;
  assert(way.far.every((v,i)=>!i||v>way.far[i-1])&&Math.abs(way.far.at(-1)-way.len)<.02);
  for(let d=0;d<way.len;d+=.4){const [x,z,a]=footSpot(way,d);assert(Number.isFinite(a)&&!heightAt(x,z)&&!indoorsAt(x,z),'in a wall at '+x.toFixed(1)+' '+z.toFixed(1))}}
 console.log('stretches',open,'closed',shut,'with a way around',round);assert(open>1500&&shut<open*.03&&round);
 // One network: from anywhere, following the numbers leads to the door of every destination.
 for(const g of [16,4,2]){wayField(map,sites[g]);while(map.jobs.size)wayWork(map);const far=wayField(map,sites[g]);let lost=0;
  for(const p of [[40,262],[-150,-60],[431,-600],[285,-72]]){let q=map.node(p),n=0;while(far[q.i]>.1&&n++<4000){const b=q.links.reduce((a,b)=>far[a.i]+wayCost(q,a)<far[b.i]+wayCost(q,b)?a:b);if(far[b.i]>=far[q.i]){lost++;break}q=b}}
  assert(!lost)}}
// Two people who meet head-on, and two pairs of friends, get past each other.
{const n=campusWalks.around(40,262,60).find(n=>!n.road&&n.links.some(m=>footWay(n,m)&&dist(n.p,m.p)>2&&[1,2,3,4].every(k=>{const x=n.p[0]+k*(n.p[0]-m.p[0]),z=n.p[1]+k*(n.p[1]-m.p[1]);return clearStep(x,z)&&clearStep(x+1,z+1)&&clearStep(x-1,z-1)}))),[x,z]=n.p;
 [player.x,player.z]=[x+14,z+14];
 for(const side of [0,.1,-.3]){
  const make=(s,id)=>({x:x+s*3,z:z+side*s,face:s>0?-PI/2:PI/2,distance:200,trip:{id,cycle:0,speed:1.3,wait:0},act:null}),a=make(-1,1),b=make(1,2);passers=[a,b];let near=0;
  for(let i=0;i<120;i++){time+=.05;footMove(a,Math.min(x+4,a.x+1.4),z-side,1.9,.05,0);footMove(b,Math.max(x-4,b.x-1.4),z+side,1.9,.05,0);if(Math.hypot(a.x-b.x,a.z-b.z)<.8)near+=.05}
  assert(a.x>x+2.5&&b.x<x-2.5&&near<1.6,'stuck '+side+' '+near)}
 passers=[];console.log('head-on: both get past')}
// Two minutes in busy places, Sterling's front steps first.
const spots=[naveXY(0,-8),[165,0],[40,262],[-150,-60]];let frames=0,close=0,circling=0,people=0,inwall=0,skate=0,leaps=0,spinning=0;
for(const p of spots){[player.x,player.z]=clearPoint(...p);mode=0;player.s=0;const last=new Map();
 const walked=new Map();
 for(let i=0;i<700;i++){time+=1/20;streetPeople(1/20);
  for(const w of nearPeople)if(w.trip&&!w.hit){const q=walked.get(w);if(!q)walked.set(w,[w.x,w.z,0,w.x,w.z]);else{q[2]+=Math.hypot(w.x-q[3],w.z-q[4]);q[3]=w.x;q[4]=w.z}}
  for(const w of nearPeople){if(w.hit||!w.trip||w.distance>45*45)continue;frames++;
   if(!w.act&&!w.ride&&heightAt(w.x,w.z))inwall++;
   for(const q of nearPeople)if(q!==w&&w.x<q.x&&Math.hypot(q.x-w.x,q.z-w.z)<.3)close++;
   const b=last.get(w);if(b&&b[3]===i-1){const v=Math.hypot(w.x-b[0],w.z-b[1])*20,t=Math.abs(Math.atan2(Math.sin(w.face-b[2]),Math.cos(w.face-b[2])))*20;
    if(v>7)leaps++;if(t>10)spinning++;if(!w.act&&w.pace>.5&&v<.05)skate++}
   last.set(w,[w.x,w.z,w.face,i])}}
 for(const q of walked.values()){people++;if(q[2]>20&&Math.hypot(q[3]-q[0],q[4]-q[1])<q[2]*.2)circling++}}
console.log(people,'people, walking in circles',circling);assert(people>40&&circling<=people*.1);
{const t=Date.now();for(let i=0;i<400;i++){time+=1/60;streetPeople(1/60)}console.log('one step takes',((Date.now()-t)/400).toFixed(2),'ms')}
console.log(frames,'moments: too close',close,'in a wall',inwall,'skating',skate,'jumps',leaps,'spins',spinning);
assert(frames>4500&&close<frames*.004&&!inwall&&skate<frames*.002&&leaps<6&&!spinning);
// Loops for joggers, dogs, bicycles and scooters stay clear of posts and walls.
while(lifeQueue.length)lifeQueue.shift()();
for(const q of lifeScenes.filter(q=>q.route)){let bad=0,n=0;for(let d=0;d<q.route.total;d+=.4){n++;if(footSolid(...routeStep(q.route,d,0)))bad++}assert(bad<=n*.004,q.kind+' '+bad)}
// The player faces one way along a rough wall instead of twitching.
{const [x,z]=clearPoint(180,362),a=4*PI/3;player.x=x;player.z=z;player.h=player.v=0;keys={KeyW:1};first=false;let flips=0,was=0,before=0;
 for(let i=0;i<240;i++){heading=Math.atan2(Math.cos(a),-Math.sin(a));time+=1/30;tick(1/30);const t=Math.atan2(Math.sin(player.a-before),Math.cos(player.a-before));if(i>15&&Math.abs(t)>.08&&t*was<0)flips++;was=t;before=player.a}
 keys={};console.log('twitches along a wall',flips);assert(flips<6)}
console.log('PASS people walk around things, give each other room and move their legs when they move')
`,context)
