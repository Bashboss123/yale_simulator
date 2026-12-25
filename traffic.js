// Cars on the streets, including the parked ones.
const trafficSize=640,trafficNear=95;
// Street graph in campus metres. Exclude footpaths, courtyards and tunnels.
const fleet=[],roadEdges=[],paintwork=[[.76,.13,.095],[.12,.31,.58],[.89,.88,.83],[.21,.24,.29],[.86,.52,.11],[.12,.42,.37],[.53,.58,.63]];
let driving=null,steer=0,driveYaw=0;
function lanePoint(e,t,offset=e.offset){
 return [e.p[0]+t*e.dx-offset*e.dz,e.p[1]+t*e.dz+offset*e.dx]
}
function makeTraffic(){
 sequence=null;formerDriver=null;
 if(driving){driving=null;mode=0;resetMotion();refresh()}
 fleet.length=roadEdges.length=0;
 const graph=new Map(),key=p=>p.map(x=>Math.round(x*10)).join('/');
 function edge(p,q,w){
  const len=dist(p,q);if(len<.1)return;
  const e={p,q,len,w,dx:(q[0]-p[0])/len,dz:(q[1]-p[1])/len,offset:w*.196};
  const k=key(p);if(!graph.has(k))graph.set(k,[]);
  graph.get(k).push(e);roadEdges.push(e)
 }
 for(const l of lines)if(l.w>=8&&!l.under&&(!campusActive||l.campus)){
  for(let i=1;i<l.p.length;i++){
   edge(l.p[i-1],l.p[i],l.w);
   if(!l.oneway)edge(l.p[i],l.p[i-1],l.w)
  }
 }
 for(const e of roadEdges)e.next=(graph.get(key(e.q))||[]).filter(o=>o.dx*e.dx+o.dz*e.dz>-.82);
 for(const e of roadEdges)e.into=[];
 for(const e of roadEdges)for(const o of e.next)o.into.push(e);
 buildSignals();
 let seed=8183;
 const pick=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function add(e,t,parked){
  const [x,z]=lanePoint(e,t,parked?e.w/2-.62:e.offset);
  if(heightAt(x,z)||fleet.some(c=>Math.hypot(x-c.x,z-c.z)<9))return;
  const car={x,z,a:Math.atan2(e.dx,-e.dz),e,t,parked,cruise:6+pick()*5,s:0,wait:0,shift:0,kind:carKind(fleet.length),paint:carPaint(carKind(fleet.length),fleet.length),id:fleet.length};
  fleet.push(car);return car
 }
 // Leave a car within walking distance of each landmark.
 for(const site of [sites[1],...sites]){
  const [,,, ,x,z]=site;
  if(fleet.some(c=>Math.hypot(c.x-x,c.z-z)<38))continue;
  let best=Infinity,slot;
  for(const e of roadEdges)if(e.len>=10){
   const t=clamp((x-e.p[0])*e.dx+(z-e.p[1])*e.dz,4,e.len-4);
   const [u,v]=lanePoint(e,t,e.w/2-.62),d=Math.hypot(u-x,v-z);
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
 return Math.min(10.4,6.9+c.e.w*.17)*(carStyles[c.kind]?.pace||1)*(.98+c.id%5*.01)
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
 if(lead.next||lead.pass||lead.s<2||lead.motor)return false;
 // The gap after the slower car has to fit this one.
 const beyond=carAhead(lead,30);if(beyond&&beyond.gap<24)return false;
 let road=e.len-c.t,o=e;
 while(road<100){
  o=straightOn(o);if(!o||o.dx*sx+o.dz*sz<.95)return false;
  road+=o.len
 }
 return !oncoming(c,85)&&!laneTaken(c,lead)
}
// On a wide street a slower car moves toward the curb and lets a fast one by.
function canSqueeze(c,lead){
 const e=c.e;
 if(e.w<10||lead.next||lead.pass||lead.motor||lead.ypd||lead.s<2||lead.e!==e||e.len-c.t<32||carStyles[lead.kind]?.sport)return false;
 const beyond=carAhead(lead,24);if(beyond&&beyond.gap<17)return false;
 return ![fleet,shuttleBuses,ypd.cars].some(l=>l.some(o=>{
  if(o===c||o===lead)return false;
  const dx=o.x-c.x,dz=o.z-c.z,d=dx*e.dx+dz*e.dz,left=dx*e.dz-dz*e.dx;
  // Leave room beside parked cars, buses and anyone already going past.
  return d>-9&&d<46&&(left>.9&&left<3.2||o.next&&left>-5&&left<.9||o.parked&&left< -1.2&&left>-2.6)
 }))
}
// Motorcycles and other overtaking cars use the same lane.
function laneTaken(c,lead){
 const e=c.e;
 return [fleet,riders,ypd.cars,shuttleBuses].some(l=>l.some(o=>{
  if(o===c||o===lead)return false;
  const dx=o.x-c.x,dz=o.z-c.z,d=dx*e.dx+dz*e.dz,left=dx*e.dz-dz*e.dx;
  return d>-22&&d<48&&left>1.3&&left<7
 }))
}
function oncoming(c,reach){
 const e=c.e;
 return [fleet,riders,ypd.cars,shuttleBuses].some(l=>l.some(o=>{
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
let trafficSpawn=0,trafficPlace=null;
function trafficRefill(dt){
 if(fleet.length<trafficSize/2)return;
 const moved=!trafficPlace||Math.hypot(player.x-trafficPlace[0],player.z-trafficPlace[1])>70;
 trafficPlace=[player.x,player.z];
 if(moved){for(let i=0;i<trafficNear&&refillCar(24);i++);return}
 trafficSpawn-=dt;if(trafficSpawn>0)return;
 trafficSpawn=.12;refillCar(222)
}
function refillCar(from){
 const gap=c=>Math.hypot(c.x-player.x,c.z-player.z);
 let close=0,spare=null,most=430;
 for(const c of fleet){
  if(c.parked||c===driving||c.wreck)continue;
  const d=gap(c);if(d<300)close++;
  // Clear a stalled or crowded queue first, as long as it is out of sight.
  const rank=d>230&&(c.stuck>5||c.tight>6)?1000+(c.stuck||0)+(c.tight||0):d;
  if(rank>most){most=rank;spare=c}
 }
 if(!spare||close>=trafficNear&&most<1000)return false;
 const streets=roadEdges.filter(e=>{
  const d=Math.hypot((e.p[0]+e.q[0])/2-player.x,(e.p[1]+e.q[1])/2-player.z);
  return e.len>3&&e.next.length&&d>from-e.len/2&&d<300+e.len/2
 }),total=streets.reduce((n,e)=>n+e.len,0);
 for(let i=0;i<30&&total;i++){
  // Longer pieces of street get proportionally more cars.
  let pick=Math.random()*total,e;
  for(e of streets)if((pick-=e.len)<0)break;
  const t=(.1+Math.random()*.8)*e.len,[x,z]=lanePoint(e,t),d=Math.hypot(x-player.x,z-player.z);
  if(d<from||d>300||heightAt(x,z))continue;
  const crowded=l=>l.some(o=>{
   const g=Math.hypot(o.x-x,o.z-z);
   return g<12||!o.parked&&g<26&&Math.sin(o.a)*e.dx-Math.cos(o.a)*e.dz>.5
  });
  if([fleet,riders,ypd.cars,shuttleBuses].some(crowded))continue;
  const old=spare.e.traffic,at=old?old.indexOf(spare):-1;if(at>=0)old.splice(at,1);
  Object.assign(spare,{x,z,e,t,s:6,wait:0,stuck:0,tight:0,shift:0,pass:null,dodge:null,held:0,go:chooseTurn(e,spare.id),a:Math.atan2(e.dx,-e.dz),wheelX:undefined,jolt:null});
  (e.traffic||=[]).push(spare);return true
 }
 return true
}
function trafficStep(dt){
 lightsStep(dt);rideElm(dt);trafficRefill(dt);
 for(const c of [fleet,ypd.cars])for(const o of c)if(o.jolt){
  o.jolt.age+=dt;if(o.jolt.age>.65)o.jolt=null
 }
 // Bucket by the maximum following distance. Only inspect adjacent cells.
 const cells=new Map();
 for(const c of [...fleet,...riders,...shuttleBuses,...ypd.cars]){
  const key=Math.floor(c.x/12)*4096+Math.floor(c.z/12);
  if(!cells.has(key))cells.set(key,[]);
  cells.get(key).push(c)
 }
 for(const e of roadEdges)if(e.traffic)e.traffic.length=0;
 for(const c of fleet)if(c!==driving&&!c.parked&&!c.wreck)(c.e.traffic||=[]).push(c);
 for(const c of fleet){
  if(c===driving||c.parked)continue;
  if(!c.go||!c.e.next.includes(c.go))c.go=chooseTurn(c.e,c.id);
  const e=c.e,near=Math.hypot(c.x-player.x,c.z-player.z)<12;
  // limit is the fastest speed that keeps a safe gap to everything in front.
  let limit=laneSpeed(c),queued=false,bus=null;
  const check=(x,z,room,speed=0)=>{
   const dx=x-c.x,dz=z-c.z,d=dx*e.dx+dz*e.dz;
   if(d<=0||d>room+c.s*1.1||Math.abs(dx*e.dz-dz*e.dx)>=1.54)return false;
   limit=Math.min(limit,Math.max(0,speed+(d-room)*.95));return d<room+.4
  };
  const yields=o=>{
   if(!o.parked&&o!==driving&&trailing(c,o))return;
   const along=Math.sin(o.a)*e.dx-Math.cos(o.a)*e.dz;
   if(o.next){if(check(o.x,o.z,8,Math.max(0,along)*o.s))bus=o;return}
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
  if(halt)limit=Math.min(limit,Math.max(0,(red-.4)*.95));
  // Drop back gently until there is a comfortable stretch of road in front.
  const ahead=carAhead(c,34),room=9+c.s*.85;
  // A line of cars waiting at a light is not a jam. Nobody pulls out to pass it.
  c.queue=halt&&red<9||!!ahead&&ahead.gap<13&&ahead.lead.queue;
  if(c.queue){c.tight=0;c.stuck=0}
  if(c.pass){
   const q=c.pass,past=(c.x-q.x)*e.dx+(c.z-q.z)*e.dz;
   c.passing+=dt;if(c.squeeze)q.giveWay=.6;
   if(past>9||past< -30||c.stuck>1.5||Math.abs((c.x-q.x)*e.dz-(c.z-q.z)*e.dx)>8)c.pass=null;
   else if(c.passing>8||!c.squeeze&&oncoming(c,past<0?55:30)){
    // Give up while there is still time. Fall in behind before moving back.
    if(past< -8)c.pass=null;else if(past<4)limit=Math.min(limit,q.s*.45)
   }
  }else if(!c.queue&&ahead&&ahead.gap<room&&carStyles[c.kind]?.sport&&laneSpeed(c)>ahead.lead.s*1.2&&(canSqueeze(c,ahead.lead)||clearToPass(c,ahead.lead))){
   c.squeeze=canSqueeze(c,ahead.lead);
   c.pass=ahead.lead;c.passing=0;c.go=straightOn(e)||c.go
  }
  if(ahead&&ahead.gap<room&&ahead.lead!==c.pass)limit=Math.min(limit,Math.max(limit*.4*clamp((ahead.gap-9)/7,0,1),ahead.lead.s-(room-ahead.gap)*.16));
  if(c.giveWay)limit*=.8;
  c.tight=!c.queue&&ahead&&ahead.gap<10?(c.tight||0)+dt:0;
  const walker=near&&mode!==2&&!driving&&check(player.x,player.z,5.8);
  // Someone standing in the road holds a car for a moment. Then it goes around.
  c.held=walker&&c.s<1?(c.held||0)+dt:Math.max(0,(c.held||0)-dt*.3);
  if(c.held>1.4&&!c.dodge&&!oncoming(c,34))c.dodge={x:player.x,z:player.z};
  if(c.dodge){
   const dx=c.dodge.x-c.x,dz=c.dodge.z-c.z;
   if(dx*e.dx+dz*e.dz< -3||Math.hypot(player.x-c.dodge.x,player.z-c.dodge.z)>1.5)c.dodge=null;
   else if(walker&&c.shift<e.offset*2-.2)limit=Math.max(limit,1.3)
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
  if(limit<c.s)c.s=Math.max(limit<.15?0:limit,c.s-(cutIn?10:limit<.15?40:16)*dt);
  else c.s=Math.min(limit,c.s+dt*(carStyles[c.kind]?.sport?6.5:3.7));
  // If a corner locks up, one car after another gets to clear it.
  c.free=Math.max(0,(c.free||0)-dt);
  if(c.stuck>2+c.id%5*.7&&!walker&&!c.free)c.free=2.6;
  c.stuck=c.s<.3&&!c.queue?(c.stuck||0)+dt:0;
  if(c.s<.02){c.s=0;continue}
  // Pull out around a shuttle waiting at its stop, then ease back into the lane.
  const beside=(bus||c.shift>0)&&shuttleBuses.some(b=>b.stop&&Math.abs(b.x-c.x)<11&&Math.abs(b.z-c.z)<11&&(b.x-c.x)*e.dx+(b.z-c.z)*e.dz>-7.5&&Math.sin(b.a)*e.dx-Math.cos(b.a)*e.dz>.8);
  c.giveWay=Math.max(0,(c.giveWay||0)-dt);
  const swing=c.dodge?e.offset*2:c.pass?c.squeeze?1.95:e.offset*2:beside?2:c.giveWay?-.95:0;
  c.shift=(c.shift||0)+clamp(swing-(c.shift||0),-dt*1.6,dt*(c.pass?2.6:1.7));
  const old={x:c.x,z:c.z,a:c.a,t:c.t,e:c.e};
  c.t+=dt*c.s;
  if(c.t>e.len){
   if(!e.next.length){
    if(near||Math.hypot(c.x-player.x,c.z-player.z)<130){c.t=e.len;c.s=0;continue}
    const next=roadEdges.find((o,i)=>i>=(c.id*37+Math.floor(time))%roadEdges.length&&o.len>14&&o.next.length&&Math.hypot(o.p[0]-player.x,o.p[1]-player.z)>160);
    if(!next){c.t=e.len;continue}
    c.e=next;c.t=2;[c.x,c.z]=lanePoint(next,2)
   }else{
    c.e=c.go;c.t-=e.len;c.go=c.pass&&straightOn(c.e)||chooseTurn(c.e,c.id)
   }
  }
  const [x,z]=lanePoint(c.e,c.t,c.e.offset-c.shift),delta=Math.atan2(c.e.dx,-c.e.dz)-c.a;
  c.a+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*9));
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
  if(c.wreck||d>=limit)continue;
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
 for(const c of ypd.cars)if(c!==except&&insideCruiser(c,x,z))return true;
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
 driving.s=0;driving.parked=true;driving.brake=false;driving=null;mode=0;look=-.08
}
function exitCar(){
 const pos=stepOutSpot(driving);releaseCar();resetMotion();[player.x,player.z]=pos;
 keys={};joystick=[0,0];heading=player.a;refresh()
}
function takeWheel(c){
 if(duo?.racing)return toast('Walk or bike during the race');
 if(!c||closestCar(c.motor?riders:fleet)!==c)return;
 c.slip=0;c.track=null;c.rejoin=false;c.shock=0;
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
function driveStep(dt){
 const p=player,c=driving,gas=clamp(pressed('KeyW')-pressed('KeyS')-joystick[1],-1,1);
 if(c.wreck){
  const q=c.wreck;
  sequenceCamera(blend(p.x,c.x,.28),ground(p.x,p.z)+1.25+q.rider.h*.38,blend(p.z,c.z,.28),heading,-.32,8);
  return
 }
 const turn=clamp(pressed('KeyD')-pressed('KeyA')+joystick[0],-1,1);
 steer+=(turn-steer)*(1-Math.exp(-dt*8));
 const motor=c.motor,brake=motor?gas<0:pressed('Space'),slide=!motor&&brake&&Math.abs(turn)>.25&&p.s>7;
 const target=brake?0:motor?gas*34:gas*(gas<0?8:27);
 const accel=motor?(brake?17:gas?11:3.8):slide?(gas>0?2.4:5.5):brake?19:gas*p.s<0?13:gas?7:3;
 p.s+=clamp(target-p.s,-dt*accel,dt*accel);
 c.brake=brake||gas*p.s<0;
 if(motor){
  const up=pressed('Space')&&!brake&&p.s>4;
  const goal=up?.81*easeAt(p.s,4,9)*(1-.45*Math.abs(steer)):0;
  c.lift+=clamp((goal-c.lift)*(1-Math.exp(-dt*6)),-dt*2.5,dt*1.65);
  c.lean+=((.43-.32*c.lift)*steer*easeAt(p.s,1,12)-c.lean)*(1-Math.exp(-dt*7))
 }
 const n=Math.max(1,Math.ceil(Math.abs(p.s)*dt/.28));
 for(let i=0;i<n;i++){
  const d=p.s*dt/n,rot=steer*d*(motor?.29*(1-.65*c.lift):slide?.31:.21)/(1+Math.abs(p.s)*.095);
  // Let the rider shuffle the motorcycle around when boxed in at a stop.
  const pivot=motor&&p.s<1?steer*(1-p.s)*1.55*dt/n:0;
  const a=p.a+rot+pivot,s=Math.sin(a),b=Math.cos(a);
  // The chassis yaws faster than the velocity vector while the rear tires slide.
  const grip=slide?1.6:Math.abs(c.slip)>.04?6.8:45;
  c.slip=!motor&&p.s>3?clamp((c.slip+rot)*Math.exp(-grip*dt/n),-.85,.85):0;
  const x=p.x+Math.sin(a-c.slip)*d,z=p.z-Math.cos(a-c.slip)*d;
  let hit=Math.max(Math.abs(x),Math.abs(z))>R-29;
  for(const f of motor?[-1,0,1]:[-2,0,2])for(const r of motor?[-.32,0,.32]:[-.89,0,.89]){
   const u=x+s*f+b*r,v=z-b*f+s*r;
   if(heightAt(u,v)||doorBlocks(u,v,.23))hit=true
  }
  if(hit){
   crashSound(Math.abs(p.s));
   if(motor&&Math.abs(p.s)>6)tossBike(c,-s,b,Math.abs(p.s)*1.32);
   else if(!motor){c.shock=Math.min(.22,Math.abs(p.s)*.012);p.s=Math.abs(p.s)>5?-.16*p.s:0}
   if(motor)c.lift=c.lean=p.s=0;
   c.slip=0;c.brake=true;break
  }
  let contact=false;
  for(const group of [riders,fleet,ypd.cars,shuttleBuses]){
   for(const other of group){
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
   if(contact)break
  }
  if(contact)break;
  const prop=collideStreet(x,z,p.x,p.z,a,Math.abs(p.s));
  if(prop){
   const speed=Math.abs(p.s),hard=prop.kind==='tree';
   crashSound(speed);
   if(motor&&speed>(hard?8:14)){
    c.s=p.s;tossBike(c,-s,b,speed*.65);break
   }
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
// Rounded body sections in local right, up and forward coordinates.
// The straight runs remain at indices 0, stride, 2*stride, 3*stride
// at every detail level, preserving the actual cutout for the opening door.
const autoRims=new Map();
function rimAngles(count){
 if(!autoRims.has(count))autoRims.set(count,Array.from({length:count+1},(_,i)=>[Math.cos(i*2*PI/count),Math.sin(i*2*PI/count)]));
 return autoRims.get(count)
}
function drawVehicles(){
 drawStreetMotion();drawSignals();
 for(const c of fleet.concat(ypd.cars)){
  const d=Math.hypot(c.x-cam[0],c.z-cam[2]);
  if(d>215||c===driving&&menu==='custom')continue;
  // Skip cars well behind the camera.
  if(d>12&&(c.x-cam[0])*dir[0]+(c.z-cam[2])*dir[2]<-6)continue;
  const start=batch.length;
  drawCarBody(c,d);
  if(c.jolt){
   const {age,k,x,z}=c.jolt,move=k*Math.sin(PI*age/.65);
   rotateFall(start,c.x,ground(c.x,c.z)+.52,c.z,x,z,move*.18);
   for(let i=start;i<batch.length;i+=9){batch[i]+=x*move;batch[i+2]+=z*move}
  }
 }
}
function drawNetworkVehicle(r,h){
 const start=batch.length;
 if(r.motor){
  drawMotor({x:r.x,z:r.z,a:r.a,id:r.j,parked:true,lift:0});
  person(r.x,r.z,r.a,r.cycle,true,colors[r.j],skins[r.t],hairs[r.k],r.moving,0,false,{motor:true},false,r);
  helmet(r.x,r.z,r.a,paintwork[r.j])
 }else{
  drawCarBody({x:r.x,z:r.z,a:r.a,id:r.j,paint:paintwork[r.j],roll:r.moving?-time*14:0},Math.hypot(r.x-cam[0],r.z-cam[2]))
 }
 if(h)for(let i=start+1;i<batch.length;i+=9)batch[i]+=h
}
function drawCarBody(c,d){
  const s=Math.sin(c.a),b=Math.cos(c.a),y=ground(c.x,c.z);
  const slope=(ground(c.x+2*s,c.z-2*b)-ground(c.x-2*s,c.z+2*b))/4;
  const pt=(r,h,f)=>[c.x+b*r+s*f,y+h+slope*f,c.z+s*r-b*f];
  const panel=(a,b,c,d,col)=>quad(a,b,c,d,13,col);
  const q=carStyle(c),{low,top,cowl,back,tail}=q,rise=q.rise||0,deck=low+rise,paint=c.paint,trim=[.09,.11,.13],steel=[.58,.62,.63];
  if(d<60)quad(pt(-.86,.037,q.front-.13),pt(.86,.037,q.front-.13),pt(.86,.037,.12-q.rear),pt(-.86,.037,.12-q.rear),13,[.146,.158,.168]);
  const close=d<30,medium=d<78,stride=close?4:medium?3:2;
  function ring(w,h,front,rear,cut=.18){
   const q=[];
   for(let k=0;k<4;k++){
    const r=k<2?1:-1,z=k===0||k===3?front-cut:rear+cut;
    for(let j=0;j<stride;j++){
     const [cos,sin]=rimAngles(4*(stride-1))[k*(stride-1)+j];
     q.push(pt(r*(w-cut)+sin*cut,h,z+cos*cut))
    }
   }
   q.unshift(q.pop());return q
  }
  function shell(A,B,col){
   const shades=[1.03,.81,.7,.95,1.03];
   for(let i=0;i<A.length;i++){
    const j=(i+1)%A.length,k=Math.floor(i/stride),v=(i%stride)/stride;
    const tone=shade(col,shades[k]+(shades[k+1]-shades[k])*v);
    if(opening&&i===3*stride){
     const cut=(v,f)=>pt((v[0]-c.x)*b+(v[2]-c.z)*s,v[1]-y-slope*((v[0]-c.x)*s-(v[2]-c.z)*b),f);
     panel(A[i],cut(A[i],-.32),cut(B[i],-.32),B[i],tone);
     panel(cut(A[j],.82),A[j],B[j],cut(B[j],.82),tone)
    }else panel(A[i],A[j],B[j],B[i],tone)
   }
  }
  function lid(q,col){
   const n=2*stride-1;
   for(let i=0;i<n;i++)panel(q[i+1],q[i+2],q[q.length-i-1],q[(q.length-i)%q.length],col)
  }
  function disc(x,h,rad,z,col){
   const n=close?12:8,a=rimAngles(n),at=i=>pt(x+rad*a[i][0],h+rad*a[i][1],z);
   for(let i=0;i<n/2;i++)panel(at(i),at(i+1),at(n-i-1),at(n-i),col)
  }
  function slab(r,k,h,v,front,rear,col){
   const p=[pt(r,h,front),pt(k,h,front),pt(k,h,rear),pt(r,h,rear)],u=[pt(r,v,front),pt(k,v,front),pt(k,v,rear),pt(r,v,rear)];
   for(let i=0;i<4;i++)panel(p[i],p[(i+1)%4],u[(i+1)%4],u[i],shade(col,[1,.8,.7,.9][i]));
   panel(...u,shade(col,1.12))
  }
  function carTrim(){
   if(q.wing){
    for(const r of [-.55,.55])slab(r-.03,r+.03,deck,deck+.2,B+.34,B+.2,trim);
    slab(-.83,.83,deck+.2,deck+.235,B+.42,B+.07,trim)
   }
   if(q.sport){
    // Side intakes, a dark splitter and twin exhausts.
    for(const r of [-1,1]){
     panel(pt(.914*r,.27,-.42),pt(.914*r,.27,-.83),pt(.914*r,.57,-.79),pt(.914*r,.47,-.42),trim);
     strip(r*.33,.15,.2,.09,B-.017,steel)
    }
    slab(-.84,.84,.09,.125,F+.03,F-.3,trim);
    if(c.id%2)for(const r of [-.17,.17]){
     const col=c.id%4===1?[.96,.96,.95]:trim,y=.006;
     panel(pt(r-.09,low+y,F-.17),pt(r+.09,low+y,F-.17),pt(r+.09,deck+y,cowl),pt(r-.09,deck+y,cowl),col);
     panel(pt(r-.09,top+.043,q.roof-.12),pt(r+.09,top+.043,q.roof-.12),pt(r+.09,top+.043,back+.12),pt(r-.09,top+.043,back+.12),col)
    }
   }
   if(q.bed){
    const wall=shade(paint,.94);
    for(const r of [-1,1])slab(r>0?.76:-.86,r>0?.86:-.76,low,low+.21,tail-.08,B+.1,wall);
    slab(-.76,.76,low,low+.21,B+.2,B+.1,wall);
    panel(pt(-.76,low+.012,tail-.08),pt(.76,low+.012,tail-.08),pt(.76,low+.012,B+.2),pt(-.76,low+.012,B+.2),[.15,.16,.17]);
    if(c.id%2)slab(-.5,.18,low+.012,low+.3,-1.0,-1.62,[.62,.43,.24])
   }
   if(q.stripe)for(const r of [-.2,.2])panel(pt(r-.07,low+.006,F-.17),pt(r+.07,low+.006,F-.17),pt(r+.07,low+.006,cowl+.02),pt(r-.07,low+.006,cowl+.02),[.95,.95,.91]);
   if(q.fender)for(const r of [-1,1])for(const z of [-q.axle,q.axle]){
    // Curved wings over the wheels.
    const arc=rimAngles(12),at=(i,x)=>pt(r*x,q.tire+.46*arc[i][1],z+.47*arc[i][0]);
    for(let i=0;i<6;i++){
     panel(at(i,.8),at(i+1,.8),at(i+1,.985),at(i,.985),shade(paint,1.13-.05*Math.abs(i-2.5)));
     const inner=j=>pt(r*.985,q.tire+.375*arc[j][1],z+.385*arc[j][0]);
     panel(at(i,.985),at(i+1,.985),inner(i+1),inner(i),paint)
    }
   }
  }
  function strip(x,w,h,v,z,col){
   panel(pt(x-w/2,h,z),pt(x+w/2,h,z),pt(x+w/2,h+v,z),pt(x-w/2,h+v,z),col)
  }
  if(close){
   if(c.wheelX!==undefined)c.roll=((c.roll||0)-((c.x-c.wheelX)*s-(c.z-c.wheelZ)*b)/q.tire)%(2*PI);
   c.wheelX=c.x;c.wheelZ=c.z
  }
  const opening=sequence?.kind==='car'&&sequence.car===c&&sequence.door>.02;
  // Rounder corners for the small cars, crisp ones for the wedges.
  const F=q.front,B=-q.rear,mid=low*.8,soft=q.cute===2?.46:q.cute?.31:q.sport?.15:.21;
  const base=ring(.86,q.sport?.13:.19,F-.09,B+.09,soft+.03),waist=ring(.91,mid,F,B,soft),hood=ring(.86,low,F-(q.cute===2?.2:.12),B+.09,soft+.05);
  const slim=q.cute===2?.62:q.sport?.64:.696,arch=q.cute===2?.24:.085;
  const glass=ring(.83,deck+.005,cowl,tail,.08),roof=ring(slim,top,q.roof,back,arch);
  if(close){
   const skirt=ring(.898,.32,F-.016,B+.015,soft+.015),belt=ring(.903,mid+.31*(low-mid),F-.01,B+.013,soft+.008);
   shell(base,skirt,shade(paint,.6));shell(skirt,waist,paint);
   shell(waist,belt,shade(paint,1.26));shell(belt,hood,shade(paint,1.12));
   const pane=ring((.83+slim)*.5+(q.cute===2?.045:.008),deck+(top-deck)*.48,cowl+(q.roof-cowl)*(q.cute===2?.35:.48),tail+(back-tail)*(q.cute===2?.3:.48),(.08+arch)*.52);
   shell(glass,pane,[.125,.204,.264]);shell(pane,roof,[.215,.324,.418])
  }else{
   shell(base,waist,paint);shell(waist,hood,shade(paint,1.13));shell(glass,roof,[.18,.3,.39])
  }
  lid(hood,paint);
  if(rise){
   // The bonnet slopes up to the windscreen; the haunches run level to the tail.
   const A=ring(.86,low,cowl,B+.09,.09),C=ring(.815,deck,cowl,B+.13,.09),n=F-.16;
   shell(A,C,shade(paint,1.08));lid(C,paint);
   panel(pt(-.62,low+.003,n),pt(.62,low+.003,n),pt(.74,deck,cowl-.02),pt(-.74,deck,cowl-.02),shade(paint,1.1));
   for(const r of [-1,1])panel(pt(r*.62,low+.003,n),pt(r*.84,low+.003,cowl),pt(r*.74,deck,cowl-.02),pt(r*.74,deck,cowl-.02),shade(paint,.88));
  }
  const cap=q.white?[.94,.94,.9]:paint;
  if(medium){
   const lift=q.cute===2?.085:.036,crown=ring(slim-(q.cute===2?.12:.087),top+lift,q.roof-(q.cute===2?.11:.108),back+(q.cute===2?.12:.11),arch+.039);
   shell(roof,crown,shade(cap,1.035));lid(crown,shade(cap,1.15))
  }else lid(roof,shade(cap,1.15));
  if(medium)carTrim();
  if(c.ypd)policeLivery(c,pt,top);
  if(opening){
   hingedDoor((r,h,f)=>pt(r,h<=.9?h*deck/.91:deck+(h-.9)*(top-deck)/.54,f),sequence.door*1.22,paint);
   panel(pt(-.34,.2,-.34),pt(-.34,.2,.85),pt(-.34,top,.85),pt(-.34,top,-.34),trim)
  }
  const lamp=mid-.12,lampX=q.cute===2?.4:.558,lampW=q.cute===2?.2:.41,red=c.brake?[1,.17,.055]:[.68,.039,.022];
  for(const r of [-1,1]){
   if(q.cute&&medium){
    // Round eyes and tail lights.
    for(const [R,z,col] of [[.158,F+.012,steel],[.128,F+.02,[1.25,1.2,.98]],[.1,B-.014,red]])disc(r*(q.cute===2?.44:.53),lamp+.04,R,z,col)
   }else{
    strip(r*lampX,lampW,lamp,q.sport?.062:.126,F+.005,[1,.96,.78]);
    strip(r*lampX,lampW,lamp-.015,q.sport?.075:c.brake?.195:.13,B-.013,red)
   }
   if(medium){
    const post=(x,z,w,col)=>panel(pt(.842*r,deck,x),pt(.842*r,deck,x+w),pt((slim+.011)*r,top,z+w),pt((slim+.011)*r,top,z),col);
    if(q.cute!==2){
     const door=Math.max(-.46,tail+.2);
     if(!q.sport&&!q.bed)post(door,Math.max(-.44,back+.2),.092,trim);
     post(cowl-.175,q.roof-.174,.096,paint);post(tail+.09,back+.08,q.sport?.2:.124,paint)
    }
    if(!opening||r>0){
     // Mirrors, handles and door seams follow the height of each body.
     const m=cowl-.33;
     panel(pt(.82*r,deck+.045,m),pt(1.053*r,deck+.042,m-.01),pt(1.053*r,deck+.133,m-.15),pt(.82*r,deck+.137,m-.17),paint);
     if(close){
      panel(pt(.85*r,deck+.055,m-.176),pt(1.048*r,deck+.059,m-.18),pt(1.048*r,deck+.118,m-.18),pt(.85*r,deck+.12,m-.18),[.51,.67,.78]);
      for(const z of q.front<2||q.sport||q.bed?[-.19]:[-1.12,-.19])panel(pt(.916*r,mid+.027,z),pt(.916*r,mid+.027,z+.196),pt(.916*r,mid+.062,z+.196),pt(.916*r,mid+.062,z),steel);
      for(const z of [-.32,Math.min(.82,cowl-.05)])panel(pt(.903*r,.32,z),pt(.903*r,.32,z+.012),pt(.916*r,mid+.03,z+.012),pt(.916*r,mid+.03,z),shade(paint,.43));
      panel(pt(.844*r,deck-.001,tail+.1),pt(.844*r,deck-.001,cowl-.13),pt(.839*r,deck+.021,cowl-.13),pt(.839*r,deck+.021,tail+.1),steel)
     }
    }
   }
   for(const z of [-q.axle,q.axle]){
    const size=q.tire/.335,axleY=q.tire-.008,n=close?16:medium?8:6,angles=rimAngles(n);
    const hub=pt(.96*r,axleY,z);
    const edge=(i,rad,offset)=>pt(r*offset,axleY+rad*size*angles[i][1],z+rad*size*angles[i][0]);
    if(!medium){
     // A distant tire is a single hexagonal face.
     panel(edge(0,.33,.93),edge(1,.33,.93),edge(2,.33,.93),edge(3,.33,.93),trim);
     panel(edge(3,.33,.93),edge(4,.33,.93),edge(5,.33,.93),edge(6,.33,.93),trim);
     continue
    }
    const tire=[.059,.061,.068],rubber=[.085,.088,.097],rimBack=q.cute?[.93,.92,.87]:q.sport?[.12,.13,.15]:[.23,.25,.27];
    let outer=edge(0,.335,.942),inner=edge(0,.335,.703),rim=edge(0,.204,.947);
    for(let i=1;i<=n;i++){
     const o=edge(i,.335,.942),u=edge(i,.335,.703),m=edge(i,.204,.947);
     panel(outer,o,u,inner,tire);panel(outer,o,m,rim,rubber);
     panel(rim,m,hub,hub,close?rimBack:i%2?steel:rimBack);
     if(close){
      const A=edge(i-1,.225,.952),B=edge(i,.225,.952);
      panel(A,B,m,rim,steel);
      if(i<=n/2)panel(edge(i-1,.355,.919),edge(i,.355,.919),edge(i,.382,.919),edge(i-1,.382,.919),shade(paint,.48))
     }
     outer=o;inner=u;rim=m
    }
    if(close){
     const spoke=(a,l)=>pt(r*.965,axleY+l*size*Math.sin(a),z+l*size*Math.cos(a));
     for(let i=0;i<5;i++){
      const a=2*PI*i/5+(c.roll||0);
      panel(spoke(a-.49,.043),spoke(a+.49,.043),spoke(a+.26,.211),spoke(a+.015,.211),[.74,.78,.82]);
      panel(spoke(a-.63,.047),spoke(a+.63,.047),hub,hub,steel)
     }
    }
   }
  }
  if(d<78){
   if(close&&!q.cute){
    for(const sign of [-1,1]){
     strip(sign*.555,.365,lamp+.02,.022,F+.013,[1.46,1.42,1.25]);
     strip(sign*.554,.37,lamp+.005,.03,B-.022,c.brake?[2.3,.34,.12]:[1.04,.091,.048]);
     if(!q.sport)strip(sign*.644,.23,.293,.056,F+.004,[.8,.87,.95])
    }
    if(!q.sport)for(let k=0;k<4;k++)strip(0,.57,.453+k*.052,.013,F+.012,[.34,.37,.4])
   }
   if(q.cute){
    // A small smiling grille between the lamps.
    strip(0,.5,.34,.075,F+.006,trim);strip(0,.62,.415,.022,F+.01,steel);strip(0,.44,.4,.14,B-.015,[.79,.86,.91])
   }else{
    strip(0,q.sport?1.1:.64,q.sport?.2:.435,q.sport?.14:.265,F+.005,trim);
    strip(0,.54,q.sport?.31:.474,q.sport?.13:.167,B-.015,[.79,.86,.91]);
    strip(0,.4,q.sport?.35:.54,.036,B-.02,[.17,.26,.42]);
    if(!q.sport){strip(0,1.51,.285,.093,B-.018,trim);strip(0,1.25,.248,.09,F+.01,trim);strip(0,.29,.68,.038,F+.014,steel)}
   }
  }
}
