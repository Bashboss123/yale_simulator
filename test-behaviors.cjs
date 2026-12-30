// What people do on their own, and how they answer to the player.
const fs=require('fs'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync('test-offline.cjs','utf8').split('vm.runInNewContext')[0].split('\n').slice(1).join('\n');
const {context,s}=new Function('require','assert','fs',src+';return {context,s}')(require,assert,fs);
vm.runInNewContext(s+`
initGL=()=>{};start();play();weather=0;campusSky={...campusSky,night:0,label:'2:20 PM'};syncClock=()=>{};clockMinute=1;
let seedling=7;Math.random=()=>{seedling=(seedling*16807)%2147483647;return seedling/2147483647};
trafficStep=()=>{};const steady=policeStep;policeStep=()=>{};
const finite=l=>{for(let i=0;i<batch.length;i++)if(!Number.isFinite(batch[i]))throw Error('bad '+l+' '+i%9)};
const seen={},jumps=[];let worst=0,pushed=0;
const watch=(n,each)=>{for(let i=0;i<n;i++){
 const before=new Map(nearPeople.map(w=>[w,[w.x,w.z,!!w.hit]]));time+=1/30;streetPeople(1/30);scooterStep(1/30);each?.(i);
 for(const w of nearPeople){
  if(w.act)seen[w.act.kind]=(seen[w.act.kind]||0)+1;if(w.ride)seen.ride=(seen.ride||0)+1;
  assert(Number.isFinite(w.x+w.z+w.face));const b=before.get(w);if(!b||b[2]||w.hit)continue;
  const d=Math.hypot(w.x-b[0],w.z-b[1]);worst=Math.max(worst,d);if(d>.75)jumps.push([w.act?.kind||'walk',+d.toFixed(2)])
 }
 if(i%40===0){batch=[];cam=[player.x,ground(player.x,player.z)+1.6,player.z];drawPeople();finite(nearPeople.map(w=>w.act?.kind).join())}
}};
// An ordinary afternoon in four busy places, and a second look if nobody happened to sit or ride.
for(const k of [4,1,3,18,4,1,3,18]){if(jumps.length>3||k===4&&['meet','bench','ride'].filter(k=>seen[k]).length>1)break;[player.x,player.z]=clearPoint(sites[k][4],sites[k][5]);scooterLook=0;mode=0;player.s=0;watch(1200)}
console.log('by choice',JSON.stringify(seen),'largest step',worst.toFixed(2),'jumps',jumps.length,JSON.stringify(jumps.slice(0,6)));
assert(['meet','bench','ride'].filter(k=>seen[k]).length>=2&&jumps.length<4);
// Nobody holds on to a bench or a scooter after leaving it.
for(const b of seats)if(b.taken)assert(b.taken.act?.seat===b);
for(const q of scooters)if(q.gone)assert(walkers.some(w=>w.ride?.s===q));
{const t=Date.now(),n=400;for(let i=0;i<n;i++){time+=1/60;streetPeople(1/60)}console.log('one step takes',((Date.now()-t)/n).toFixed(2),'ms')}
const near=()=>nearPeople.filter(w=>w.trip&&!w.hit&&!w.ride&&!w.act&&!w.halted);
const crowd=()=>{for(const k of [4,1,2,16,0,3]){[player.x,player.z]=clearPoint(sites[k][4],sites[k][5]);watch(20);if(near().length>4)return near()}return near()};
// Applause for a flip.
{const g=crowd();assert(g.length>2);const w=g[0];player.x=w.x+3;player.z=w.z;watch(2);campusEvent('flip',player.x,player.z);watch(5);assert(nearPeople.some(q=>q.act?.kind==='clap'),'clap');watch(200)}
// Somebody goes down: one helper, others run or film, and all of it ends.
{const g=crowd(),by=w=>g.filter(q=>dist([q.x,q.z],[w.x,w.z])<13).length,w=g.sort((a,b)=>by(b)-by(a))[0];player.x=w.x+9;player.z=w.z;watch(3);mode=3;driving={id:1,s:12};player.s=0;launchPerson(w,1,0,12);watch(6);const kinds=nearPeople.map(q=>q.act?.kind);console.log('after a hit',kinds.filter(Boolean).join(' '));
 assert(kinds.some(k=>['help','run','film'].includes(k)));assert(nearPeople.filter(q=>q.act?.kind==='help').length<2);
 driving=null;mode=0;watch(600);assert(!w.hit);assert(!nearPeople.some(q=>['help','run','film'].includes(q.act?.kind)),'still busy')}
// A bicycle bell clears the way; some look up for a car in time.
{let aside=0,tries=0;for(let round=0;round<8;round++){const w=crowd()[round%3];if(!w)continue;w.rested=0;mode=1;player.a=heading=0;player.x=w.x;player.z=w.z+8;player.s=7;tries++;watch(3);if(w.act?.kind==='dodge')aside++;player.s=0;mode=0;watch(120)}
 console.log('stepped aside',aside,'of',tries);assert(aside>=tries*.7)}
{const w=crowd()[0];startAct(w,'bench',{seat:seats[0],front:-.62,off:0,long:9});seats[0].taken=w;launchPerson(w,1,0,9);assert(!w.act&&!seats[0].taken)}
{const w=crowd()[0],q=nearScooters[0]||scooters[0];w.ride={s:q,left:50};q.gone=true;batch=[];drawPeople();finite('ride');launchPerson(w,1,0,9);assert(!w.ride&&!q.gone&&q.slide)}
// Every choice and every scene draws.
{const w=crowd()[0],o=crowd()[1]||w;cam=[w.x+2,ground(w.x,w.z)+1.6,w.z+2];nearPeople.length=0;nearPeople.push(w);
 for(const kind in acts)for(const t of [.2,1.5,2.8,5]){w.act={kind,t,go:t<1?4:0,x:1,z:0,long:9,with:o,who:o,near:true,down:1,seat:seats[0],cross:true};batch=[];drawPeople();assert(batch.length>500);finite(kind)}
 w.act=null;w.words={text:'Hey',until:time+9};w.distance=4;assert.equal(typeof wordTags(),'string')}
while(lifeQueue.length)lifeQueue.shift()();
for(const kind of ['scoot','cycle','busk','rake'])for(const q of lifeScenes.filter(q=>q.kind===kind))for(const t of [0,5.5,19.5]){q.reach=1e9;batch=[];lifeGroup=q;lifeDraw[kind](q,t);lifeGroup=null;assert(batch.length>500,kind);finite(kind)}
assert(['scoot','cycle','busk','rake'].every(k=>lifeScenes.some(q=>q.kind===k)));
console.log('PASS people rest, meet, ride, help, run, film, applaud and step aside')
`,context)
