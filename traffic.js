// Cars on the streets, including the parked ones.
const trafficSize=640,trafficNear=95;
// Street graph in campus metres. Exclude footpaths, courtyards and tunnels.
const fleet=[],roadEdges=[],paintwork=[[.76,.13,.095],[.12,.31,.58],[.89,.88,.83],[.21,.24,.29],[.86,.52,.11],[.12,.42,.37],[.53,.58,.63]];
let driving=null,steer=0,driveYaw=0;
function lanePoint(e,t,offset=e.offset){
 return [e.p[0]+t*e.dx-offset*e.dz,e.p[1]+t*e.dz+offset*e.dx]
}
// Where a car parks: along the curb next to its lane.
const curbSide=(e,gap)=>(e.lane<0?-1:1)*(e.w/2-gap);
function makeTraffic(){
 sequence=null;formerDriver=null;
 if(driving){driving=null;mode=0;resetMotion();refresh()}
 fleet.length=roadEdges.length=curbCount=0;
 const graph=new Map(),key=p=>p.map(x=>Math.round(x*10)).join('/');
 // lane: 1 for the right and -1 for the left lane of a wide one-way street, 0 elsewhere.
 function edge(p,q,w,lane=0){
  const len=dist(p,q);if(len<.1)return null;
  const e={p,q,len,w,lane,dx:(q[0]-p[0])/len,dz:(q[1]-p[1])/len,offset:w*(lane<0?-.196:.196)};
  const k=key(p);if(!graph.has(k))graph.set(k,[]);
  graph.get(k).push(e);roadEdges.push(e);return e
 }
 // At Sweetgreen the two one-way halves of Broadway meet at a shallow
 // angle. Their inner lanes cross. Merge before the fork and let the
 // outbound street widen again beyond the island.
 const fork=campusActive&&campusXY(-58.3,-152.3);
 for(const l of lines)if(l.w>=8&&!l.under&&(!campusActive||l.campus)){
  for(let i=1;i<l.p.length;i++){
   const narrow=fork&&(dist(l.p[i-1],fork)<.5||dist(l.p[i],fork)<.5);
   const two=l.oneway&&l.w>9&&!narrow,e=edge(l.p[i-1],l.p[i],l.w,two?1:0);
   if(two&&e){e.twin=edge(l.p[i-1],l.p[i],l.w,-1);e.twin.twin=e}
   if(!l.oneway)edge(l.p[i],l.p[i-1],l.w)
  }
 }
 for(const e of roadEdges){
  e.any=(graph.get(key(e.q))||[]).filter(o=>o.dx*e.dx+o.dz*e.dz>-.82);
  // Keep the lane going straight on. Turn right from the right lane and left from the left one.
  const keep=e.any.filter(o=>{
   const bend=e.dx*o.dz-e.dz*o.dx;
   if(e.dx*o.dx+e.dz*o.dz>.7)return !e.lane||!o.lane||e.lane===o.lane;
   return bend>0?e.lane>=0&&o.lane>=0:e.lane<=0&&o.lane<=0
  });
  e.next=keep.length?keep:e.any
 }
 for(const e of roadEdges)e.into=[];
 for(const e of roadEdges)for(const o of e.next)o.into.push(e);
 buildSignals();
 let seed=8183;
 const pick=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function add(e,t,parked){
  const [x,z]=lanePoint(e,t,parked?curbSide(e,.62):e.offset);
  if(heightAt(x,z)||fleet.some(c=>Math.hypot(x-c.x,z-c.z)<9))return;
  const car={x,z,a:Math.atan2(e.dx,-e.dz),e,t,parked,cruise:6+pick()*5,s:0,wait:0,shift:0,kind:carKind(fleet.length),paint:carPaint(carKind(fleet.length),fleet.length),id:fleet.length};
  if(parked)car.home=[x,z,car.a];
  fleet.push(car);return car
 }
 // Leave a car within walking distance of each landmark.
 for(const site of [sites[1],...sites]){
  const [,,, ,x,z]=site;
  if(fleet.some(c=>Math.hypot(c.x-x,c.z-z)<38))continue;
  let best=Infinity,slot;
  for(const e of roadEdges)if(e.len>=10){
   const t=clamp((x-e.p[0])*e.dx+(z-e.p[1])*e.dz,4,e.len-4);
   const [u,v]=lanePoint(e,t,curbSide(e,.62)),d=Math.hypot(u-x,v-z);
   if(d<best&&!heightAt(u,v)){best=d;slot=[e,t]}
  }
  if(slot)add(...slot,true)
 }
 const starts=roadEdges.filter(e=>e.len>13&&e.next.length);
 for(let i=0;i<9000&&fleet.length<trafficSize&&starts.length;i++){
  const e=starts[Math.floor(pick()*starts.length)];add(e,4+pick()*(e.len-8),false)
 }
 setupStreets()
}
// The street sets the pace and the body style scales it. Sports cars are quick.
function laneSpeed(c){
 return Math.min(10.4,6.9+c.e.w*.17)*(c.motor?1.32:carStyles[c.kind]?.pace||1)*(.98+c.id%5*.01)
}
// Drivers brake for a stop at an easy, even rate.
const easyBrake=2.7;
const slowFor=(d,speed=0,rate=easyBrake)=>d>0?Math.sqrt(speed*speed+2*rate*d):0;
// A turn is one curve from the lane of a street to the lane of the next.
function turnCurve(e,o,oe=e.offset,oo=o.offset){
 const bend=e.dx*o.dz-e.dz*o.dx,line=e.dx*o.dx+e.dz*o.dz;
 const a=Math.min(9,e.len*.45),b=Math.min(9,o.len*.45),A=lanePoint(e,e.len-a,oe),B=lanePoint(o,b,oo);
 // Aim for the crossing point of both lanes, or the middle where they are nearly in line.
 let M=null;
 if(Math.abs(bend)>.3){
  const k=((B[0]-A[0])*o.dz-(B[1]-A[1])*o.dx)/bend;if(k>.3&&k<a+14)M=[A[0]+e.dx*k,A[1]+e.dz*k]
 }
 if(!M){const p=lanePoint(e,e.len,oe),q=lanePoint(o,0,oo);M=[(p[0]+q[0])/2,(p[1]+q[1])/2]}
 return {a,b,A,M,B,turn:Math.atan2(bend,line)}
}
// Where a car is and which way it points, k metres beyond (or before) a corner.
function curvePose({a,b,A,M,B},k){
 const u=clamp((a+k)/(a+b),0,1),w=1-u,dx=w*(M[0]-A[0])+u*(B[0]-M[0]),dz=w*(M[1]-A[1])+u*(B[1]-M[1]);
 return [w*w*A[0]+2*u*w*M[0]+u*u*B[0],w*w*A[1]+2*u*w*M[1]+u*u*B[1],Math.atan2(dx,-dz)]
}
function carPose(c){
 const {e,go,from,t}=c,s=c.shift||0,lane=o=>o.offset-s;
 if(go&&t>e.len-Math.min(9,e.len*.45))return curvePose(turnCurve(e,go,lane(e),lane(go)),t-e.len);
 if(from&&t<Math.min(9,e.len*.45)&&from.next.includes(e))return curvePose(turnCurve(from,e,lane(from),lane(e)),t);
 return [...lanePoint(e,t,lane(e)),Math.atan2(e.dx,-e.dz)]
}
// Moving across the road is steering, not sliding. The nose turns in, sideways speed builds up,
// and the car straightens out as it arrives. How far it can turn depends on how fast it rolls.
function steerAcross(c,goal,dt,quick=1){
 const off=goal-(c.shift||0),pull=2.4*quick*quick,top=Math.min(2.1*quick,(c.s||0)*.4);
 const want=Math.sign(off)*Math.min(top,Math.sqrt(1.5*pull*Math.abs(off)),Math.abs(off)*2.4);
 c.across=clamp((c.across||0)+clamp(want-(c.across||0),-dt*pull,dt*pull),-top,top);
 c.shift=(c.shift||0)+c.across*dt;
 // The indicator goes on for the whole move and off again near the end of it.
 c.blink=Math.abs(off)>.45&&Math.abs(c.across)>.1?-Math.sign(off):0
}
const driftAngle=c=>c.s>.05?-Math.atan((c.across||0)/c.s):0;
// Turn the front wheels to match the way the car is swinging round.
function turnRack(c,swung,dt){
 const goal=clamp(Math.atan(2.7*swung/Math.max(dt,.001)/Math.max(c.s,1.2))*1.35,-.6,.6);
 c.rack=(c.rack||0)+(goal-(c.rack||0))*(1-Math.exp(-dt*9))
}
// Slow enough for a corner that nobody leans over: a jogging pace for
// a sharp right, a little faster for a wide left.
function cornerSpeed(e,o){
 const turn=Math.abs(Math.atan2(e.dx*o.dz-e.dz*o.dx,e.dx*o.dx+e.dz*o.dz));
 if(turn<.2)return 30;
 const right=e.dx*o.dz-e.dz*o.dx>0;
 return clamp((right?3.9:4.9)*(PI/2/turn)**.8,2.8,30)
}
// The next corner within reach, and the pace it asks for now.
function cornerLimit(c){
 const grip=carGrip(c);let limit=30,e=c.e,far=e.len-c.t,go=c.go;
 if(c.from&&c.t<Math.min(7,e.len*.45)&&c.from.next.includes(e))limit=cornerSpeed(c.from,e);
 for(let i=0;i<5&&go&&far<26*grip;i++){
  limit=Math.min(limit,slowFor(Math.max(.01,far-5),cornerSpeed(e,go)*(grip>1?1.15:1),2.2*grip));
  e=go;far+=e.len;go=e.next.length===1?e.next[0]:null
 }
 return limit
}
// Somebody turning left lets oncoming cars through first.
function leftWait(c){
 const {e,go}=c;if(e.signal?.ctl.split)return Infinity;if(!go||!e.signal&&!(e.into.length>1||go.into.length>1))return Infinity;
 const cross=e.dx*go.dz-e.dz*go.dx,far=e.len-c.t;
 if(cross>-.5||far>24||far<4.5)return Infinity;
 // Looking a few times a second is enough, and each driver looks at another moment.
 if(c.looked?.e===e&&time<c.looked.until)return c.looked.wait?Math.max(0,far-5.5):Infinity;
 const wait=oncomingAtCorner(c);
 c.looked={e,wait,until:time+.12+(c.id||0)%5*.02};
 return wait?Math.max(0,far-5.5):Infinity
}
function oncomingAtCorner(c){
 const {e}=c;
 for(const l of [fleet,shuttleBuses,riders])for(const o of l){
  if(o===c||o.parked||Math.abs(o.x-e.q[0])>40||Math.abs(o.z-e.q[1])>40)continue;
  if(Math.sin(o.a)*e.dx-Math.cos(o.a)*e.dz>-.75)continue;
  const d=(o.x-e.q[0])*e.dx+(o.z-e.q[1])*e.dz,side=(o.x-e.q[0])*e.dz-(o.z-e.q[1])*e.dx;
  // Of two who both turn left, one goes first; those held by a light don't count.
  if(side<0||side>6||d<-3||d>6+(o.s||0)*3.6||o.s<.6&&(o.queue||d>9))continue;
  if(o.go&&o.e&&o.e.dx*o.go.dz-o.e.dz*o.go.dx<-.5&&o.e.len-o.t<26&&(o.id>c.id||o.s<.6))continue;
  return true
 }
 return false
}
// After a long wait the turning car goes, and whoever comes toward it lets it by.
let turnClaims=[];
function claimAhead(c){
 const e=c.e,far=e.len-c.t;if(far<7||far>30)return Infinity;
 for(const o of turnClaims)if(o!==c&&Math.hypot(o.x-e.q[0],o.z-e.q[1])<15&&(o.x-e.q[0])*e.dx+(o.z-e.q[1])*e.dz>-4&&Math.sin(o.a)*e.dx-Math.cos(o.a)*e.dz<.3)return far-7;
 return Infinity
}
// True when the other car is behind this one on the same route.
function trailing(c,o){
 if(!o.e||!c.e)return false;
 if(o.e===c.e)return o.t<c.t||o.t===c.t&&o.id<c.id;
 if(o.go===c.e)return true;
 if(!c.go||o.go!==c.go)return false;
 const d=(c.e.len-c.t)-(o.e.len-o.t);return d<0||d===0&&o.id<c.id
}
const straightOn=e=>e.next.find(o=>o.dx*e.dx+o.dz*e.dz>.97);
// A fast car may overtake when the road beyond is straight and nobody is coming.
function clearToPass(c,lead){
 const e=c.e,sx=e.dx,sz=e.dz;
 if(e.lane||lead.next||lead.pass||lead.s<2||lead.motor)return false;
 // The gap after the slower car has to fit this one.
 const beyond=carAhead(lead,30);if(beyond&&beyond.gap<24)return false;
 let road=e.len-c.t,o=e;
 while(road<100){
  o=straightOn(o);if(!o||o.dx*sx+o.dz*sz<.95)return false;
  road+=o.len
 }
 return !oncoming(c,85)&&!laneTaken(c,lead)
}
// Room in the other lane of a one-way street, with somebody faster behind allowed for.
function twinFree(c){
 const e=c.e,over=e.twin.offset-e.offset+(c.shift||0);
 return ![fleet,riders,patrols(),shuttleBuses].some(l=>l.some(o=>{
  if(o===c)return false;
  const dx=o.x-c.x,dz=o.z-c.z;if(Math.abs(dx)>60||Math.abs(dz)>60)return false;
  const d=dx*e.dx+dz*e.dz,right=dz*e.dx-dx*e.dz,s=o.parked?0:o.s||0,long=o.next?3:0;
  return Math.abs(right-over)<1.7&&d>-10-long-Math.max(0,s-c.s)*3&&d<11+long+Math.max(0,c.s-s)*2.2
 }))
}
// Move over to the other lane. The place on the road stays the same and the shift eases away.
function changeLane(c){
 const e=c.e,o=e.twin;
 c.shift=o.offset-e.offset+(c.shift||0);c.e=o;c.from=null;c.go=chooseTurn(o,c.id);c.lanes=time+5;c.move=false
}
// Quick cars and motorcycles use the free lane as soon as somebody holds them up.
// Everyone else changes over when the other lane is clearly shorter.
function wantsLane(c,ahead){
 const e=c.e;
 if(!e.twin||c.dodge||c.lanes>time||Math.abs(c.shift||0)>.3||c.s<1.5||e.len-c.t<14&&!straightOn(e))return false;
 if(c.go&&c.go.dx*e.dx+c.go.dz*e.dz<.7&&e.len-c.t<60||e.signal&&e.signal.at-c.t<16&&e.signal.at>c.t)return false;
 const quick=c.motor||carStyles[c.kind]?.sport,own=laneSpeed(c);
 return !!ahead&&ahead.gap<(quick?14+c.s*1.6:12+c.s)&&(ahead.lead.s||0)<own*(quick?.9:.8)&&!(c.looks>time)&&(twinFree(c)||(c.looks=time+.3+c.id%5*.05,false))
}
// Nobody overtakes on the way up to a light or a corner.
function nearCorner(c,reach){
 let far=c.e.len-c.t,e=c.e,o=c.go;
 while(o&&far<reach){if(e.signal||e.next.length>1||o.dx*e.dx+o.dz*e.dz<.95)return true;e=o;far+=e.len;o=straightOn(e)}
 return !o&&far<reach
}
// On a wide street a slower car moves toward the curb and lets a fast one by.
function canSqueeze(c,lead){
 const e=c.e;
 if(e.lane||e.w<10||lead.next||lead.pass||lead.motor||lead.ypd||lead.s<2||lead.e!==e||e.len-c.t<32||carStyles[lead.kind]?.sport)return false;
 const beyond=carAhead(lead,24);if(beyond&&beyond.gap<17)return false;
 return ![fleet,shuttleBuses,patrols()].some(l=>l.some(o=>{
  if(o===c||o===lead)return false;
  const dx=o.x-c.x,dz=o.z-c.z,d=dx*e.dx+dz*e.dz,left=dx*e.dz-dz*e.dx;
  // Leave room beside parked cars, buses and anyone already going past.
  return d>-9&&d<46&&(left>.9&&left<3.2||o.next&&left>-5&&left<.9||o.parked&&left< -1.2&&left>-2.6)
 }))
}
// Motorcycles and other overtaking cars use the same lane.
function laneTaken(c,lead){
 const e=c.e;
 return [fleet,riders,patrols(),shuttleBuses].some(l=>l.some(o=>{
  if(o===c||o===lead)return false;
  const dx=o.x-c.x,dz=o.z-c.z,d=dx*e.dx+dz*e.dz,left=dx*e.dz-dz*e.dx;
  return d>-22&&d<48&&left>1.3&&left<7
 }))
}
function oncoming(c,reach){
 const e=c.e;
 return [fleet,riders,patrols(),shuttleBuses].some(l=>l.some(o=>{
  if(o===c||o.parked)return false;
  const dx=o.x-c.x,dz=o.z-c.z,d=dx*e.dx+dz*e.dz;
  return d>0&&d<reach&&Math.abs(dx*e.dz-dz*e.dx)<7&&Math.sin(o.a)*e.dx-Math.cos(o.a)*e.dz<.6
 }))
}
// At a junction prefer the turn with the most empty road.
function chooseTurn(e,id){
 if(e.next.length<2)return e.next[0];
 let best=null,least=Infinity;
 e.next.forEach((o,i)=>{
  let load=(o.traffic?.length||0)*24/Math.max(12,o.len);
  for(const n of o.next)load+=(n.traffic?.length||0)*8/Math.max(12,n.len);
  if(!o.next.length)load+=3;
  load+=(id*7+i*5+Math.floor(time/6))%9*.06;
  if(load<least){least=load;best=o}
 });
 return best
}
// The next car on this route, looking through the turn it is going to take.
function carAhead(c,reach){
 let lead=null,gap=reach;
 for(const o of c.e.traffic||[]){
  const d=o.t-c.t;if(o!==c&&!(o.shift>1.5&&d<9)&&(d>0||d===0&&o.id>c.id)&&d<gap){gap=d;lead=o}
 }
 let e=c.e,far=e.len-c.t;
 // Zipper merge. Follow a car from another street that reaches the turn first.
 if(c.go&&far<reach&&!(c.free>0))for(const from of c.go.into||[])if(from!==c.e)for(const o of from.traffic||[]){
  if(from.signal&&o.t<from.signal.at-1&&lightFor(from.signal.ctl,from.signal.phase)!=='g')continue;
  const d=far-(from.len-o.t);if(o.go===c.go&&(d>0||d===0&&o.id>c.id)&&d<gap){gap=d;lead=o}
 }
 // A turning car still occupies the approach until its tail clears the
 // bend. Keep following it even when our route goes straight through.
 if(far<reach&&c.e.next.length>1)for(const out of c.e.next)if(out!==c.go){
  for(const o of out.traffic||[])if(o.from===c.e&&o.t<Math.min(9,out.len*.45)&&far+o.t<gap){
   gap=far+o.t;lead=o
  }
 }
 const merge=lead;
 for(let i=0;(!lead||lead===merge&&!i)&&far<reach&&i<8;i++){
  e=i?e.next.length===1?e.next[0]:null:c.go;
  if(!e)break;
  for(const o of e.traffic||[]){
   const d=far+o.t;if(o!==c&&d<gap){gap=d;lead=o}
  }
  far+=e.len
 }
 return lead?{lead,gap}:null
}
// Keep the streets around the player busy. Cars far away are moved onto an
// empty stretch just beyond the drawing distance, so nobody sees them arrive.
// After a jump across campus the whole neighborhood fills at once.
let trafficSpawn=0,trafficPlace=new Map(),trafficTurn=0;
function trafficRefill(dt){
 if(fleet.length<trafficSize/2)return;
 for(const at of crowdSpots){
  const key=spotKey(at),was=trafficPlace.get(key),moved=!was||Math.hypot(at.x-was[0],at.z-was[1])>70;
  trafficPlace.set(key,[at.x,at.z]);
  if(moved){for(let i=0;i<trafficNear&&refillCar(24,at);i++);return}
 }
 trafficSpawn-=dt;if(trafficSpawn>0)return;
 trafficSpawn=.12/crowdSpots.length;refillCar(222,crowdSpots[trafficTurn++%crowdSpots.length])
}
function refillCar(from,at=player){
 const gap=c=>Math.hypot(c.x-at.x,c.z-at.z);
 let close=0,spare=null,most=430;
 for(const c of fleet){
  if(c.parked||c===driving||c.wreck)continue;
  if(gap(c)<300)close++;const d=spotGap(c.x,c.z);
  // Clear a stalled or crowded queue first, as long as it is out of sight.
  const rank=d>230&&(c.stuck>5||c.tight>6)?1000+(c.stuck||0)+(c.tight||0):d;
  if(rank>most){most=rank;spare=c}
 }
 if(!spare||close>=trafficNear&&most<1000)return false;
 const streets=roadEdges.filter(e=>{
  const d=Math.hypot((e.p[0]+e.q[0])/2-at.x,(e.p[1]+e.q[1])/2-at.z);
  return e.len>3&&e.next.length&&d>from-e.len/2&&d<300+e.len/2
 }),total=streets.reduce((n,e)=>n+e.len,0);
 for(let i=0;i<30&&total;i++){
  // Longer pieces of street get proportionally more cars.
  let pick=Math.random()*total,e;
  for(e of streets)if((pick-=e.len)<0)break;
  const t=(.1+Math.random()*.8)*e.len,[x,z]=lanePoint(e,t),d=Math.hypot(x-at.x,z-at.z);
  if(d<from||d>300||crowdSpots.some(p=>p!==at&&Math.hypot(p.x-x,p.z-z)<200)||heightAt(x,z))continue;
  const crowded=l=>l.some(o=>{
   const g=Math.hypot(o.x-x,o.z-z);
   return g<12||!o.parked&&g<26&&Math.sin(o.a)*e.dx-Math.cos(o.a)*e.dz>.5
  });
  if([fleet,riders,patrols(),shuttleBuses].some(crowded))continue;
  const old=spare.e.traffic,slot=old?old.indexOf(spare):-1;if(slot>=0)old.splice(slot,1);
  Object.assign(spare,{x,z,e,t,s:6,wait:0,stuck:0,tight:0,shift:0,across:0,blink:0,rack:0,pass:null,dodge:null,held:0,from:null,yield:0,go:chooseTurn(e,spare.id),a:Math.atan2(e.dx,-e.dz),wheelX:undefined,jolt:null});
  (e.traffic||=[]).push(spare);return true
 }
 return true
}
// Around somebody standing in the road: into the other lane.
const dodgeSwing=e=>e.offset*2;
let nextRoadHorn=-Infinity;
const streetBuckets=new Map(),streetPool=[];
function trafficStep(dt){
 const led=following();if(!led){lightsStep(dt);rideElm(dt);trafficRefill(dt)}stepDamage(dt);
 for(const c of [fleet,patrols()])for(const o of c)if(o.jolt){
  o.jolt.age+=dt;if(o.jolt.age>.65)o.jolt=null
 }
 // Bucket by the maximum following distance. Only inspect adjacent cells.
 const cells=streetBuckets;
 for(const list of cells.values()){list.length=0;streetPool.push(list)}
 cells.clear();
 for(const pool of [fleet,riders,shuttleBuses,patrols()])for(const c of pool){
  const key=Math.floor(c.x/12)*4096+Math.floor(c.z/12);
  let list=cells.get(key);if(!list){list=streetPool.pop()||[];cells.set(key,list)}list.push(c)
 }
 if(led)return mirrorTraffic(dt);
 turnClaims=turnClaims.filter(c=>c.claim>time);
 for(const e of roadEdges)if(e.traffic)e.traffic.length=0;
 for(const c of fleet)if(c!==driving&&!c.parked&&!c.wreck&&!c.skid){if(c.move&&c.e.twin)changeLane(c);(c.e.traffic||=[]).push(c)}
 for(const c of fleet){
  if(c!==driving&&c.skid){skidStep(c,dt);continue}
  if(c===driving||c.parked)continue;
  if(!c.go||!c.e.next.includes(c.go))c.go=chooseTurn(c.e,c.id);
  if(c.from&&!c.from.next.includes(c.e))c.from=null;
  const e=c.e,near=Math.hypot(c.x-player.x,c.z-player.z)<12;
  // limit is the fastest speed that keeps a safe gap to everything in front.
  let limit=Math.min(laneSpeed(c),cornerLimit(c)),queued=false,bus=null,sudden=false;
  const check=(x,z,room,speed=0)=>{
   const dx=x-c.x,dz=z-c.z,d=dx*e.dx+dz*e.dz;
   if(d<=0||d>room+1+c.s*c.s/6||Math.abs(dx*e.dz-dz*e.dx)>=1.54)return false;
   const pace=d>room?slowFor(d-room,speed):Math.max(0,speed+(d-room)*.95);
   if(pace<limit){limit=pace;if(d<room+c.s*c.s/11)sudden=true}
   return d<room+.4
  };
  const yields=o=>{
   if(!o.parked&&o!==driving&&trailing(c,o))return;
   const along=Math.sin(o.a)*e.dx-Math.cos(o.a)*e.dz;
   if(o.next){if(check(o.x,o.z,8,Math.max(0,along)*o.s))bus=o;return}
   // A rider and a car that both stopped would otherwise wait for each other for ever.
   if(o.motor&&o!==driving&&c.free>0)return;
   if(o.parked||o.motor&&(o===driving||c.wait<1))return check(o.x,o.z,5.1,Math.max(0,along)*(o.s||0));
   // Two merging cars can each see the other in front. Only one should wait.
   const mutual=(o.x-c.x)*Math.sin(o.a)-(o.z-c.z)*Math.cos(o.a)<.2;
   if(along>.6&&!mutual)return check(o.x,o.z,5.1,along*o.s);
   if(c.free>0&&along<.6&&o!==driving)return;
   if(along<-.6&&o!==driving&&!o.ypd&&!(o.shift>2.1)&&!(c.shift>2.1))return;
   // At a junction take turns, then go after a short pause.
   const before=limit;
   if(o===driving||c.wait<1+(c.id%5)*.25){check(o.x,o.z,5.1);queued||=limit<before&&limit<1}
  };
  // Red lights, and junctions that are still full.
  const red=boxFull(c)?Math.min(c.e.signal.at-c.t-2.5,30):redAhead(e,c.t,c.go,c.s),halt=red<Infinity;
  if(halt)limit=Math.min(limit,slowFor(red-.3,0,easyBrake*carGrip(c)));
  // Wait in the junction for a gap, but not for ever.
  const gap=c.free>0?Infinity:leftWait(c);c.yield=gap<3&&c.s<.5?(c.yield||0)+dt:0;
  if(c.yield>4+c.id%3){c.free=3;c.claim=time+3.2;c.yield=0;turnClaims.push(c)}
  if(gap<Infinity&&!halt)limit=Math.min(limit,slowFor(gap));
  if(turnClaims.length)limit=Math.min(limit,slowFor(claimAhead(c)));
  // Drop back gently until there is a comfortable stretch of road in front.
  const ahead=carAhead(c,38),room=9+c.s*.85;
  // A line of cars waiting at a light is not a jam. Nobody pulls out to pass it.
  c.queue=halt&&red<9||gap<4||!!ahead&&ahead.gap<13&&ahead.lead.queue;
  if(c.queue){c.tight=0;c.stuck=0}
  if(c.pass){
   const q=c.pass,past=(c.x-q.x)*e.dx+(c.z-q.z)*e.dz;
   c.passing+=dt;if(c.squeeze)q.giveWay=.6;
   if(past>9||past< -30||past<1&&nearCorner(c,48)||c.stuck>1.5||Math.abs((c.x-q.x)*e.dz-(c.z-q.z)*e.dx)>8)c.pass=null;
   else if(c.passing>8||!c.squeeze&&oncoming(c,past<0?55:30)){
    // Give up while there is still time. Fall in behind before moving back.
    if(past< -8)c.pass=null;else if(past<4)limit=Math.min(limit,q.s*.45)
   }
  }else if(!c.queue&&ahead&&ahead.gap<room&&!nearCorner(c,115)&&carStyles[c.kind]?.sport&&laneSpeed(c)>ahead.lead.s*1.2&&(canSqueeze(c,ahead.lead)||clearToPass(c,ahead.lead))){
   c.squeeze=canSqueeze(c,ahead.lead);
   c.pass=ahead.lead;c.passing=0;c.go=straightOn(e)||c.go
  }
  if(ahead&&ahead.lead!==c.pass){
   // Match the car in front with about a second in hand, and stop a few steps behind it.
   const lead=ahead.lead.s||0,h=.65*easyBrake;
   limit=Math.min(limit,Math.max(0,Math.sqrt(Math.max(0,h*h+lead*lead+2*easyBrake*(ahead.gap-7.9)))-h));
   if(ahead.gap<7+c.s*.5)sudden=true
  }
  if(c.giveWay)limit*=.8;
  c.move=wantsLane(c,ahead);
  c.tight=!c.queue&&ahead&&ahead.gap<10?(c.tight||0)+dt:0;
  const freeSpeed=limit,walker=near&&mode!==2&&!driving&&check(player.x,player.z,5.8);
  if(walker&&limit<freeSpeed&&limit<c.s&&c.s>.65&&time>=nextRoadHorn&&time>=(c.hornAfter||0)&&ambientOn&&mode===0&&!player.rooftop&&!below&&!inBass&&!sciAway&&!sequence&&!shuttleRiding()&&!c.wreck&&!c.dodge&&ambientMix?.ctx.state==='running'){
   c.hornAfter=time+10;nextRoadHorn=time+1.65;ambientMix.honk(c)
  }
  // Someone standing in the road holds a car for a moment. Then it goes around.
  c.held=walker&&c.s<1?(c.held||0)+dt:Math.max(0,(c.held||0)-dt*.3);
  if(c.held>1.4&&!c.dodge&&!oncoming(c,34))c.dodge={x:player.x,z:player.z};
  if(c.dodge){
   const dx=c.dodge.x-c.x,dz=c.dodge.z-c.z;
   if(dx*e.dx+dz*e.dz< -3||Math.hypot(player.x-c.dodge.x,player.z-c.dodge.z)>1.5)c.dodge=null;
   else if(walker&&Math.abs(c.shift-dodgeSwing(e))>.2)limit=Math.max(limit,1.3)
  }
  const key=Math.floor(c.x/12)*4096+Math.floor(c.z/12);
  if(!walker)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const local=cells.get(key+i*4096+j);
   if(local)for(const o of local)if(o!==c)yields(o)
  }
  c.wait=queued?(c.wait||0)+dt:Math.max(0,(c.wait||0)-dt*.5);
  // A rider cutting in front of traffic may be inside stopping distance.
  const cutIn=driving?.motor&&!driving.wreck&&!sequence&&near;
  if(bus?.stop&&c.shift<1.7&&limit<1.6&&Math.sin(bus.a)*e.dx-Math.cos(bus.a)*e.dz>.8)limit=1.6;
  // Brake gently unless something is suddenly close. A stopped car waits for a real gap.
  const folk=near||spotGap(c.x,c.z)<130?folkAhead(c,dt):Infinity;
  if(folk<Infinity)limit=Math.min(limit,c.manners>7?1.1:slowFor(folk-5.2,0,3.4));
  if(limit<c.s)c.s=Math.max(limit<.15?0:limit,c.s-(cutIn||walker||folk<6+c.s*c.s/8?12:sudden?8*carGrip(c):4.2*carGrip(c))*dt);
  else if(c.s>.05||limit>1.1)c.s=Math.min(limit,c.s+dt*(carStyles[c.kind]?.sport?4.5+carStyles[c.kind].sport*2:3.5));
  // If a corner locks up, one car after another gets to clear it.
  c.free=Math.max(0,(c.free||0)-dt);
  if(c.stuck>2+c.id%5*.7&&!walker&&!c.free)c.free=2.6;
  c.stuck=c.s<.3&&!c.queue&&folk>9?(c.stuck||0)+dt:0;
  if(c.s<.02){c.s=0;continue}
  // Pull out around a shuttle waiting at its stop, then ease back into the lane.
  const beside=(bus||c.shift>0)&&shuttleBuses.some(b=>b.stop&&Math.abs(b.x-c.x)<11&&Math.abs(b.z-c.z)<11&&(b.x-c.x)*e.dx+(b.z-c.z)*e.dz>-7.5&&Math.sin(b.a)*e.dx-Math.cos(b.a)*e.dz>.8);
  c.giveWay=Math.max(0,(c.giveWay||0)-dt);
  const swing=c.dodge?dodgeSwing(e):c.pass?c.squeeze?1.95:e.offset*2:beside?2:c.giveWay?-.95:0;
  const old={x:c.x,z:c.z,a:c.a,t:c.t,e:c.e,from:c.from,go:c.go,shift:c.shift,across:c.across,blink:c.blink,rack:c.rack};
  steerAcross(c,swing,dt,c.pass?1.3:c.lanes>time?1.28:.9);
  c.t+=dt*c.s;
  // A late merge or a refill can put a driver inside braking distance.
  // Stop at the line even if ordinary deceleration would overshoot it.
  if(halt&&red>=0&&dt*c.s>red){c.t=old.t+red;c.s=0;c.brake=true}
  if(c.t>e.len){
   if(!e.next.length){
    if(near||spotGap(c.x,c.z)<130){c.t=e.len;c.s=0;continue}
    const next=roadEdges.find((o,i)=>i>=(c.id*37+Math.floor(time))%roadEdges.length&&o.len>14&&o.next.length&&spotGap(...o.p)>160);
    if(!next){c.t=e.len;continue}
    c.e=next;c.t=2;c.from=c.go=null;[c.x,c.z]=lanePoint(next,2)
   }else{
    c.from=e;c.e=c.go;c.t-=e.len;c.go=c.pass&&straightOn(c.e)||chooseTurn(c.e,c.id)
   }
  }
  const [x,z,to]=carPose(c),delta=to+driftAngle(c)-c.a,swung=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*9));
  c.a+=swung;turnRack(c,swung,dt);
  const k=1-Math.exp(-dt*13);
  c.x+=(x-c.x)*k;c.z+=(z-c.z)*k;
  if(!c.free&&serviceBarrier(c,old))Object.assign(c,old,{s:0,brake:true})
 }
}
function closestCar(vehicles=fleet){
 if(mode!==0||player.h>.85||player.rooftop||sequence||menu)return null;
 let nearest=null,limit=3.55;
 for(const c of vehicles){
  const dx=c.x-player.x,dz=c.z-player.z,d=Math.hypot(dx,dz);
  if(c.wreck||c.guest||d>=limit)continue;
  let blocked=false;
  for(let t=.1;t<1;t+=.1){
   const x=player.x+dx*t,z=player.z+dz*t;
   if(heightAt(x,z)||doorBlocks(x,z,.18)){blocked=true;break}
  }
  if(!blocked){limit=d;nearest=c}
 }
 return nearest
}
function nearbyVehicle(){
 if(inBass)return null;
 const m=closestCar(riders),c=closestCar();
 return m&&(!c||Math.hypot(m.x-player.x,m.z-player.z)<Math.hypot(c.x-player.x,c.z-player.z))?m:c
}
function vehicleAt(x,z,except=null){
 for(const c of patrols())if(c!==except&&insideCruiser(c,x,z))return true;
 for(const bus of shuttleBuses)if(bus!==except&&insideShuttle(bus,x,z))return true;
 for(const m of riders)if(m!==except&&!(m.wreck?.bike.h>1.7)){
  const dx=x-m.x,dz=z-m.z,s=Math.sin(m.a),b=Math.cos(m.a);
  if(Math.abs(dx*b+dz*s)<.58&&Math.abs(dx*s-dz*b)<1.31)return true
 }
 for(const c of fleet){
  const u=x-c.x,v=z-c.z;
  if(c===except||Math.abs(u)>3||Math.abs(v)>3)continue;
  const b=Math.cos(c.a),s=Math.sin(c.a);
  if(Math.abs(u*b+v*s)<1.11&&Math.abs(u*s-v*b)<halfLength(c)+.26)return true
 }
 return false
}
// Length and width from the middle that a walker has to stay out of.
function vehicleReach(c){
 return patrols().includes(c)?[1.19,2.36]:shuttleBuses.includes(c)?[1.48,4.6]:c.motor?[.58,1.31]:[1.11,halfLength(c)+.26]
}
// A car can roll into someone, or be jumped into. Slide them out past the nearest
// side that is free, so nobody is ever held inside one.
function leaveVehicle(p,dt){
 if(!vehicleAt(p.x,p.z))return false;
 for(const group of [patrols(),shuttleBuses,fleet,riders])for(const c of group){
  if(Math.abs(p.x-c.x)>6||Math.abs(p.z-c.z)>6||c.motor&&c.wreck?.bike.h>1.7)continue;
  const s=Math.sin(c.a),b=Math.cos(c.a),u=p.x-c.x,v=p.z-c.z,side=u*b+v*s,front=u*s-v*b,[w,l]=vehicleReach(c);
  if(Math.abs(side)>=w||Math.abs(front)>=l)continue;
  const ways=[[w+.03-side,0],[-w-.03-side,0],[0,l+.03-front],[0,-l-.03-front]].sort((a,b)=>Math.abs(a[0]+a[1])-Math.abs(b[0]+b[1]));
  for(const [i,j] of ways){
   const dx=i*b+j*s,dz=i*s-j*b,x=p.x+dx,z=p.z+dz;
   if(heightAt(x,z)||doorBlocks(x,z,.3)||vehicleAt(x,z,c))continue;
   const k=Math.min(1,dt*(4.5+Math.abs(c.s||0)*1.3)/Math.hypot(dx,dz));
   p.x+=dx*k;p.z+=dz*k;return true
  }
  [p.x,p.z]=stepOutSpot(c);return true
 }
 return false
}
function stepOutSpot(c){
 for(const [side,front] of [[-1.65,0],[1.65,0],[0,-2.95],[0,2.95],[-2.4,-1],[2.4,-1]]){
  const x=c.x+side*Math.cos(c.a)+front*Math.sin(c.a),z=c.z+side*Math.sin(c.a)-front*Math.cos(c.a);
  if(!heightAt(x,z)&&!doorBlocks(x,z,.35)&&!vehicleAt(x,z,c))return [x,z]
 }
 return clearPoint(c.x,c.z+3)
}
function releaseCar(){
 if(!driving)return;
 if(driving.wreck)driving.wreck.occupied=false;
 if(driving.motor)driving.lean=driving.lift=0;
 driving.sideV=driving.spinV=driving.slip=driving.s=0;driving.parked=true;driving.brake=false;driving=null;mode=0;look=-.08
}
function exitCar(){
 const pos=stepOutSpot(driving);releaseCar();resetMotion();[player.x,player.z]=pos;
 keys={};joystick=[0,0];heading=player.a;refresh()
}
function takeWheel(c){
 if(duo?.racing)return toast('Walk or bike during the race');
 if(!c||closestCar(c.motor?riders:fleet)!==c)return;
 c.skid=null;c.sideV=c.spinV=c.wheel=c.slip=0;c.track=null;c.rejoin=false;c.shock=0;
 const occupied=!c.parked,old={...player};
 if(occupied||!c.taken){
  policeReport(c.motor?'motor':occupied?'theft':'burglary');
  c.taken=true
 }
 resetMotion();driving=c;mode=3;steer=0;driveYaw=heading=player.a=c.a;look=-.23;
 
 c.parked=false;player.s=c.s;player.x=c.x;player.z=c.z;route=-1;keys={};joystick=[0,0];refresh();
 if(c.motor)startMotor(c,old,occupied);
 else if(occupied)startTakeover(c,old)
}
// One handling model for cars. Angular velocity is limited by the tire
// budget left after braking. A short wheelbase turns in faster at low speed.
function roadGrip(){return snowfall?.73:weather===2?.82:weather===1?.96:1}
function chassis(c,axis,v,dt,slide,braking,race=false){
 const type=race?null:carStyle(c),sport=race||type.sport,heavy=type&&(type.name==='SUV'||type.name==='Van'||type.name==='Pickup');
 const speed=Math.abs(v),mu=roadGrip()*(sport?1.12:heavy?.91:1),base=race?2.68:2*type.axle;
 const lock=(type?.cute?.62:.56)/(1+.0038*speed*speed);
 const response=1-Math.exp(-dt*(heavy?6.5:sport?11:9));
 c.wheel=(c.wheel||0)+(axis-(c.wheel||0))*response;
 c.rack=lock*c.wheel;
 const wheel=c.wheel,turn=v*Math.tan(lock*wheel)/base;
 const grip=(slide?21:13.4)*mu*(braking&&!slide?.85:1)/(speed+.65);
 const yawRate=clamp(turn*(slide?1.35:1),-grip,grip);
 const counter=wheel*(c.slip||0)<0;
 const slip=slide?clamp(yawRate*.43/mu,-.63,.63):clamp(turn-yawRate,-1,1)*.087;
 c.slip=((c.slip||0)+(slip-(c.slip||0))*(1-Math.exp(-dt*(counter?12:slide?4.2:8)*mu)))*clamp(speed/3,0,1);
 // Damped body roll and pitch under lateral load and braking.
 const settle=1-Math.exp(-dt*(heavy?6:10));
 c.bank=(c.bank||0)+(-clamp(yawRate*v,-16,16)*(heavy?.0038:sport?.0016:.0026)-(c.bank||0))*settle;
 const accel=clamp((v-(c.lastV??v))/Math.max(.001,dt),-16,16);c.lastV=v;
 c.dive=(c.dive||0)+(-accel*.0017-(c.dive||0))*settle;
 return yawRate
}
function driveStep(dt){
 const p=player,c=driving,gas=clamp(pressed('KeyW')-pressed('KeyS')-joystick[1],-1,1);
 if(c.wreck){
  const q=c.wreck;
  sequenceCamera(blend(p.x,c.x,.28),ground(p.x,p.z)+1.25+q.rider.h*.38,blend(p.z,c.z,.28),heading,-.32,8);
  return
 }
 const turn=clamp(pressed('KeyD')-pressed('KeyA')+joystick[0],-1,1);
 steer+=(turn-steer)*(1-Math.exp(-dt*9));
 const motor=c.motor,brake=motor?gas<0:pressed('Space'),slide=!motor&&brake&&Math.abs(turn)>.25&&p.s>7;
 const mu=roadGrip(),style=motor?null:carStyle(c);
 const target=brake?0:motor?gas*34:gas*(gas<0?8:carPower(c)[0]*engineLeft(c));
 const accel=motor?(brake?17:gas?11:3.8):slide?(gas>0?2.4:5.5):brake?19:gas*p.s<0?13:gas?carPower(c)[1]*(1-.45*easeAt(p.s,.5*carPower(c)[0],carPower(c)[0])):3;
 const pull=accel*(brake||gas*p.s<0?mu*(style?.sport?1.08:1):gas?Math.sqrt(mu):1);
 p.s+=clamp(target-p.s,-dt*pull,dt*pull);
 if(slide)p.s*=Math.exp(-dt*.2*Math.abs(c.slip||0));
 const turnRate=motor?0:chassis(c,turn,p.s,dt,slide,brake||gas*p.s<0);
 // Reject traffic outside the swept area once per frame instead of doing
 // a collision test against the entire fleet at every wheel substep.
 const contacts=[],reach=11+Math.abs(p.s)*dt;
 for(const group of [riders,fleet,patrols(),shuttleBuses])for(const o of group){
  if(o!==c&&Math.abs(o.x-p.x)<reach&&Math.abs(o.z-p.z)<reach)contacts.push(o)
 }
 c.brake=brake||gas*p.s<0;
 if(motor){
  const up=pressed('Space')&&!brake&&p.s>4;
  const goal=up?.81*easeAt(p.s,4,9)*(1-.45*Math.abs(steer)):0;
  c.lift+=clamp((goal-c.lift)*(1-Math.exp(-dt*6)),-dt*2.5,dt*1.65);
  c.lean+=((.43-.32*c.lift)*steer*easeAt(p.s,1,12)-c.lean)*(1-Math.exp(-dt*7))
 }
 dampImpact(c,dt);
 const n=Math.max(1,Math.ceil((Math.hypot(p.s,c.sideV)+2*Math.abs(c.spinV))*dt/.28));
 for(let i=0;i<n;i++){
  const d=p.s*dt/n,rot=motor?steer*d*.29*(1-.65*c.lift)*Math.sqrt(mu)/(1+Math.abs(p.s)*.095):turnRate*dt/n;
  // Let the rider shuffle the motorcycle around when boxed in at a stop.
  const pivot=motor&&p.s<1?steer*(1-p.s)*1.55*dt/n:0;
  const a=p.a+rot+pivot+c.spinV*dt/n,s=Math.sin(a),b=Math.cos(a);
  // The chassis yaws faster than the velocity vector while the rear tires slide.
  if(motor)c.slip=0;
  const x=p.x+Math.sin(a-c.slip)*d+b*c.sideV*dt/n,z=p.z-Math.cos(a-c.slip)*d+s*c.sideV*dt/n;
  let hit=Math.max(Math.abs(x),Math.abs(z))>R-29,wallF=0,wallR=0,probes=0,post=null;
  for(const f of motor?[-1,0,1]:[-2,0,2])for(const r of motor?[-.32,0,.32]:[-.89,0,.89]){
   const u=x+s*f+b*r,v=z-b*f+s*r;
   if(heightAt(u,v)||doorBlocks(u,v,.23)){hit=true;wallF+=f;wallR+=r;probes++}
  }
  if(!hit&&(post=streetSolid(x,z,a,p,motor,Math.abs(p.s))))hit=true;
  if(hit){
   crashSound(Math.abs(p.s));
   if(motor&&Math.abs(p.s)>6)tossBike(c,-s,b,Math.abs(p.s)*1.32);
   else if(!motor){
    if(post)markAt(c,post.x,post.z,Math.abs(p.s),true);
    else{const end=!probes||Math.abs(wallF/probes)>.7;markCar(c,probes?wallR/probes:0,end?2*Math.sign(p.s):wallF/probes,end?0:Math.sign(wallR)||1,end?Math.sign(p.s)||1:0,Math.abs(p.s)*(end?1:.5))}
    c.shock=Math.min(.22,Math.abs(p.s)*.012);p.s=Math.abs(p.s)>5?-.16*p.s:0}
   if(motor)c.lift=c.lean=p.s=0;
   c.sideV=c.spinV=c.slip=0;c.brake=true;break
  }
  let contact=false;
  {
   for(const other of contacts){
    if(other.ypd||other.next){
     if(!deeperContact(c,x,z,a,other))continue;
     const h=roadContact(c,x,z,a,p.s,other);
     if(h){c.s=p.s;roadImpact(c,other,h)}
     else{p.s=0;c.slip=0;c.brake=true}
     contact=true;break
    }
    const h=roadContact(c,x,z,a,p.s,other);
    if(!h)continue;
    c.s=p.s;roadImpact(c,other,h);contact=true;break
   }
  }
  if(contact)break;
  const prop=collideStreet(x,z,p.x,p.z,a,Math.hypot(p.s,c.sideV));
  if(prop){
   const speed=Math.abs(p.s),hard=prop.kind==='tree';
   crashSound(speed);
   if(motor&&speed>(hard?8:14)){
    c.s=p.s;tossBike(c,-s,b,speed*.65);break
   }
   if(!motor)markAt(c,prop.x,prop.z,speed*(hard?.85:.45),true);
   c.shock=Math.min(.16,speed*.009);p.s*=hard?.59:.82
  }
  c.x=p.x=x;c.z=p.z=z;c.a=p.a=a
 }
 c.s=p.s;
 if(!motor)recordTracks(c);
 const diff=p.a-heading;
 heading+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*4));
 driveYaw+=(heading-driveYaw)*(1-Math.exp(-dt*10));yaw=driveYaw;pitch=clamp(look,-.72,-.13);
 let arm=clamp(zoom+2+Math.abs(p.s)*.065,5,13);
 const dx=-Math.sin(yaw),dz=Math.cos(yaw),y=ground(p.x,p.z)+1.2;
 for(let t=2;t<arm;t+=.45){
  const x=p.x+dx*t,z=p.z+dz*t;
  if(ground(x,z)+heightAt(x,z)>y+(.12-Math.tan(pitch))*t){arm=t-.35;break}
 }
 c.shock=(c.shock||0)*Math.exp(-dt*7);
 cam=[p.x+dx*arm,y+(.12-Math.tan(pitch))*arm+c.shock*Math.sin(time*53),p.z+dz*arm]
}
const autoRims=new Map();
function rimAngles(count){
 if(!autoRims.has(count))autoRims.set(count,Array.from({length:count+1},(_,i)=>[Math.cos(i*2*PI/count),Math.sin(i*2*PI/count)]));
 return autoRims.get(count)
}
function drawVehicles(){
 drawStreetMotion();drawSignals();
 for(const group of [fleet,patrols()])for(const c of group){
  const dx=c.x-cam[0],dz=c.z-cam[2],sq=dx*dx+dz*dz;
  if(sq>215*215)continue;
  const d=Math.sqrt(sq);
  if(d>215||c===driving&&menu==='custom')continue;
  // Skip cars well behind the camera.
  if(d>12&&(c.x-cam[0])*dir[0]+(c.z-cam[2])*dir[2]<-6||besideView(c.x,c.z,7))continue;
  const start=batch.length;
  drawCarBody(c,d);
  if(c.jolt){
   const {age,k,x,z}=c.jolt,move=k*Math.sin(PI*age/.65);
   rotateFall(start,c.x,ground(c.x,c.z)+.52,c.z,x,z,move*.18);
   for(let i=start,v=rawBatch();i<batch.length;i+=9){v[i]+=x*move;v[i+2]+=z*move}
  }
 }
}
function drawNetworkVehicle(r,h){
 const start=batch.length;
 if(r.motor){
  drawMotor({x:r.x,z:r.z,a:r.a,id:r.j,parked:true,lift:0});
  person(r.x,r.z,r.a,r.step,true,colors[r.j],skins[r.t],hairs[r.k],r.go,0,false,{motor:true},false,r);
  helmet(r.x,r.z,r.a,paintwork[r.j])
 }else{
  drawCarBody({x:r.x,z:r.z,a:r.a,id:r.j,paint:paintwork[r.j],roll:r.moving?-time*14:0},Math.hypot(r.x-cam[0],r.z-cam[2]))
 }
 if(h)for(let i=start+1,v=rawBatch();i<batch.length;i+=9)v[i]+=h
}

// Clip the camera segment against nearby oriented vehicle bodies once per frame.
// The extra metre beyond the padded bus radius allows for motion since bucketing.
function vehicleCameraArm(x,y,z,dx,dy,dz,reach){
 const stopX=x+reach*dx,stopZ=z+reach*dz;
 const right=Math.floor((Math.max(x,stopX)+6)/12),bottom=Math.floor((Math.max(z,stopZ)+6)/12);
 for(let i=Math.floor((Math.min(x,stopX)-6)/12);i<=right;i++)
 for(let j=Math.floor((Math.min(z,stopZ)-6)/12);j<=bottom;j++){
  const list=streetBuckets.get(i*4096+j);
  if(!list)continue;
  for(const c of list){
   const u=x-c.x,v=z-c.z;
   if(Math.abs(u)>reach+5||Math.abs(v)>reach+5)continue;
   const cos=Math.cos(c.a),sin=Math.sin(c.a),[w,l]=vehicleReach(c);
   const base=ground(c.x,c.z),top=c.next?3.45:c.motor?1.82:carStyle(c).top;
   let start=0,end=reach;
   function slab(p,d,r){
    if(Math.abs(d)<1e-7)return Math.abs(p)<=r;
    const a=(-r-p)/d,b=(r-p)/d;
    start=Math.max(start,Math.min(a,b));end=Math.min(end,Math.max(a,b));
    return start<=end
   }
   if(slab(u*cos+v*sin,dx*cos+dz*sin,w)&&slab(u*sin-v*cos,dx*sin-dz*cos,l)&&
      slab(y-base-top/2,dy,top/2+.2))reach=Math.max(0,start-.08)
  }
 }
 return reach
}
