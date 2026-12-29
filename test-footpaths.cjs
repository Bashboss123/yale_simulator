// People keep out of walls, posts and each other, and their legs match what they do.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();weather=0;campusSky={...campusSky,night:0,label:'2:20 PM'};syncClock=()=>{};clockMinute=1;
let seedling=11;Math.random=()=>{seedling=(seedling*16807)%2147483647;return seedling/2147483647};
trafficStep=()=>{};policeStep=()=>{};
// Every stretch in use is clear from end to end, on the way there and back.
{const map=studentPaths();let open=0,shut=0,porch=0,round=0;
 for(const n of map.nodes.values()){if(Math.hypot(n.p[0]-80,n.p[1]-40)>260)continue;
  for(const q of n.links){const way=footWay(n,q);if(!way){shut++;continue}open++;if(way.end){porch++;assert(footWay(way.end,n))}if(way.pts.length>2)round++;
   assert(way.far.every((v,i)=>!i||v>way.far[i-1])&&Math.abs(way.far.at(-1)-way.len)<.02);
   for(let d=0;d<way.len;d+=.4){const [x,z,a]=footSpot(way,d);assert(Number.isFinite(a)&&!heightAt(x,z)&&!indoorsAt(x,z),'in a wall at '+x.toFixed(1)+' '+z.toFixed(1))}}}
 console.log('stretches',open,'closed',shut,'to a doorstep',porch,'with a way around',round);assert(open>200&&shut&&porch&&round)}
// Two minutes in busy places, Sterling's front steps first.
const spots=[naveXY(0,-8),[165,0],[40,262],[-150,-60]];let frames=0,close=0,inwall=0,skate=0,leaps=0,spinning=0;
for(const p of spots){[player.x,player.z]=clearPoint(...p);mode=0;player.s=0;const last=new Map();
 for(let i=0;i<700;i++){time+=1/20;streetPeople(1/20);
  for(const w of nearPeople){if(w.hit||!w.trip||w.distance>45*45)continue;frames++;
   if(!w.act&&!w.ride&&heightAt(w.x,w.z))inwall++;
   for(const q of nearPeople)if(q!==w&&w.x<q.x&&Math.hypot(q.x-w.x,q.z-w.z)<.3)close++;
   const b=last.get(w);if(b&&b[3]===i-1){const v=Math.hypot(w.x-b[0],w.z-b[1])*20,t=Math.abs(Math.atan2(Math.sin(w.face-b[2]),Math.cos(w.face-b[2])))*20;
    if(v>7)leaps++;if(t>10)spinning++;if(!w.act&&w.pace>.5&&v<.05)skate++}
   last.set(w,[w.x,w.z,w.face,i])}}}
{const t=Date.now();for(let i=0;i<400;i++){time+=1/60;streetPeople(1/60)}console.log('one step takes',((Date.now()-t)/400).toFixed(2),'ms')}
console.log(frames,'moments: too close',close,'in a wall',inwall,'skating',skate,'jumps',leaps,'spins',spinning);
assert(frames>8000&&close<frames*.004&&!inwall&&skate<frames*.002&&leaps<6&&!spinning);
// Loops for joggers, dogs, bicycles and scooters stay clear of posts and walls.
while(lifeQueue.length)lifeQueue.shift()();
for(const q of lifeScenes.filter(q=>q.route)){let bad=0,n=0;for(let d=0;d<q.route.total;d+=.4){n++;if(footSolid(...routeStep(q.route,d,0)))bad++}assert(bad<=n*.004,q.kind+' '+bad)}
// The player faces one way along a rough wall instead of twitching.
{const [x,z]=clearPoint(180,362),a=4*PI/3;player.x=x;player.z=z;player.h=player.v=0;keys={KeyW:1};first=false;let flips=0,was=0,before=0;
 for(let i=0;i<240;i++){heading=Math.atan2(Math.cos(a),-Math.sin(a));time+=1/30;tick(1/30);const t=Math.atan2(Math.sin(player.a-before),Math.cos(player.a-before));if(i>15&&Math.abs(t)>.08&&t*was<0)flips++;was=t;before=player.a}
 keys={};console.log('twitches along a wall',flips);assert(flips<6)}
console.log('PASS people walk around things, give each other room and move their legs when they move')
`,context)
