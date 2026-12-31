// Yale's weekday daytime lines on their real streets and stops. The route data in
// shuttle-lines.js comes from the public shuttle map, traced on the same directed
// street graph as traffic. Stops are on the right curb. Distances are in metres
// and time in game seconds. A line that runs off the map comes back after a pause.
const shuttleRoutes=[],shuttleStops=[],shuttleBuses=[];
let rideTo=null,passengerView=true;
let shuttleSeat=null,shuttleQueue=null,shuttleView=0;
const shuttleDwell=6,shuttleAway=18;
function shuttleReset(){shuttleSeat=shuttleQueue=rideTo=null;passengerView=true}
function shuttleRiding(){return !!shuttleSeat}
function shuttleBuild(){
 shuttleReset();
 shuttleRoutes.length=shuttleStops.length=shuttleBuses.length=0;
 if(!campusActive)return;
 for(const data of shuttleLines){
  const route={name:data.name+' Line',hours:data.hours,color:data.color,closed:data.closed,path:[],miles:[],calls:[],lights:[],trip:0};
  const add=(p,gap)=>{const n=route.path.length;route.miles.push(n?route.miles[n-1]+(gap??dist(p,route.path[n-1])):0);route.path.push(p)};
  for(const leg of data.legs){
   const at=i=>campusXY(leg.nodes[2*i],leg.nodes[2*i+1]),edges=[];
   for(let i=1;i*2<leg.nodes.length;i++){
    const q=at(i),e=i===1?roadEdges.find(e=>dist(e.p,at(0))<.05&&dist(e.q,q)<.05):edges.at(-1)?.any.find(e=>dist(e.q,q)<.05);
    if(!e)break;edges.push(e)
   }
   if((edges.length+1)*2!==leg.nodes.length)continue;
   const offset=e=>e.w*.29,lo=route.path.length?route.miles.at(-1)+12:0,calls=[];
   edges.forEach((e,i)=>{
    const prev=i?edges[i-1]:route.closed?edges.at(-1):null;
    // Round street corners with a short quadratic, preserving long straight stretches.
    if(prev){
     const a=lanePoint(prev,prev.len-Math.min(9,prev.len*.36),offset(prev)),b=lanePoint(e,Math.min(9,e.len*.36),offset(e));
     const c=lanePoint(e,0,offset(e)),d=lanePoint(prev,prev.len,offset(prev));
     for(let j=0;j<=6;j++){const t=j/6,u=1-t;add(a.map((v,k)=>v*u*u+(c[k]+d[k])*u*t+b[k]*t*t))}
    }else add(lanePoint(e,0,offset(e)),route.path.length?12:undefined);
    if(e.signal&&e.signal.at>4)add(lanePoint(e,e.signal.at,offset(e))),route.lights.push({m:route.miles.at(-1),ctl:e.signal.ctl,phase:e.signal.phase});
    for(const [name,k,f] of leg.stops)if(k===i){
     const t=clamp(e.len*f,Math.min(9,e.len*.36),e.signal?Math.max(e.signal.at-6,e.len*.36):e.len*.64),p=lanePoint(e,t,offset(e));
     add(p);if(e.signal&&e.signal.at>4&&route.miles.length>1){
      // Keep the path in order when the stop comes before the stop line.
      const n=route.path.length,l=route.lights.at(-1);
      [route.path[n-1],route.path[n-2]]=[route.path[n-2],route.path[n-1]];
      const base=route.miles[n-3]??0;route.miles[n-2]=base+dist(route.path[n-2],route.path[n-3]||route.path[n-2]);
      route.miles[n-1]=route.miles[n-2]+dist(route.path[n-1],route.path[n-2]);l.m=route.miles[n-1];
      calls.push({stop:shuttleStop(name,e,t,route),m:route.miles[n-2]})
     }else calls.push({stop:shuttleStop(name,e,t,route),m:route.miles.at(-1)})
    }
    if(!route.closed&&i===edges.length-1)add(lanePoint(e,e.len,offset(e)))
   });
   const hi=route.miles.at(-1);
   if(!route.closed)calls.unshift({away:true,m:lo,lo,hi});
   for(const c of calls)Object.assign(c,{lo,hi});
   route.calls.push(...calls)
  }
  if(!route.calls.length)continue;
  if(route.closed)add(route.path[0]);
  route.length=route.miles.at(-1);
  route.calls.forEach((c,i)=>{
   const next=c.next=route.calls[(i+1)%route.calls.length];
   c.len=next.away?c.hi-c.m:next.m-c.m+(route.closed&&next.m<=c.m?route.length:0);
   c.travel=c.len/10.5+3;c.dwell=c.away?shuttleAway:shuttleDwell;c.at=route.trip;route.trip+=c.dwell+c.travel
  });
  shuttleRoutes.push(route)
 }
 // Keep parked cars clear of the boarding bays.
 for(let i=fleet.length-1;i>=0;i--){
  const c=fleet[i];
  if(c.parked&&shuttleStops.some(s=>Math.hypot(s.x-c.x,s.z-c.z)<9))fleet.splice(i,1)
 }
 shuttleRoutes.forEach((route,j)=>{
  const n=clamp(Math.round(route.trip/150),3,6);
  for(let i=0;i<n;i++){const b={line:route,t:((i+j*.23)/n*route.trip)%route.trip,hold:0,jam:0};shuttleBuses.push(b);shuttleMove(b,0)}
 })
}
// One sign per published stop, however many lines call there.
function shuttleStop(name,e,t,route){
 let s=shuttleStops.find(s=>s.name===name);
 if(!s){
  let x,z;
  for(const extra of [1.2,1.8,.7,2.4]){
   [x,z]=lanePoint(e,t+2.72,e.w/2+extra);
   if(!heightAt(x,z)&&!doorBlocks(x,z,.4))break
  }
  [x,z]=clearPoint(x,z);
  s={name,x,z,a:Math.atan2(e.dx,-e.dz),lines:[]};shuttleStops.push(s)
 }
 if(!s.lines.includes(route))s.lines.push(route);
 return s
}
function shuttlePoint(route,m,lo,hi){
 const {miles,path}=route;m=route.closed?(m+route.length)%route.length:clamp(m,lo,hi-.01);
 let l=0,h=miles.length-1;
 while(h-l>1){const j=(l+h)>>1;if(miles[j]<=m)l=j;else h=j}
 const f=(m-miles[l])/(miles[h]-miles[l]||1);
 return path[l].map((x,i)=>blend(x,path[h][i],f))
}
function shuttleMove(b,dt){
 const route=b.line;b.t=(b.t+dt)%route.trip;
 let c=route.calls[0];for(const call of route.calls)if(call.at<=b.t)c=call;
 const t=b.t-c.at-c.dwell,T=c.travel,short=c.len<34;
 b.call=c;b.away=!!c.away&&t<0;b.stop=t<0&&!c.away?c.stop:null;let n=c.next;for(let i=0;i<4&&(n.away||!n.stop);i++)n=n.next;b.next=n.stop;
 if(b.away){b.x=b.z=1e6;b.s=0;return}
 b.s=t<0?0:short?6*c.len/T*(t/T)*(1-t/T):clamp(Math.min(t,T-t)*3.5,0,10.5);
 const m=b.m=c.m+(t<=0?0:short?c.len*smoothGrade(t/T):t<3?t*t*1.75:t>T-3?c.len-(T-t)**2*1.75:(t-1.5)*10.5);
 const p=shuttlePoint(route,m-2.6,c.lo,c.hi),q=shuttlePoint(route,m+2.6,c.lo,c.hi);
 b.x=(p[0]+q[0])/2;b.z=(p[1]+q[1])/2;b.a=Math.atan2(q[0]-p[0],p[1]-q[1])
}
// Seconds until this bus next calls at a stop. Infinity when its line doesn't.
function untilStop(b,s){
 if(b.stop===s)return 0;
 let eta=Infinity;for(const c of b.line.calls)if(c.stop===s)eta=Math.min(eta,(c.at-b.t+b.line.trip)%b.line.trip);
 return eta+(b.hold||0)
}
function shuttleSoonest(s,line=null){
 let best=null,eta=Infinity;
 for(const b of shuttleBuses)if(!line||b.line===line){const t=untilStop(b,s);if(t<eta){eta=t;best=b}}
 return {bus:best,eta:Math.ceil(eta)}
}
function shuttleETA(s,line=null){return shuttleSoonest(s,line).eta}
function shuttleNear(){
 if(!started||menu||mode!==0||duo?.racing||driving||sequence||player.h>.7||player.rooftop||resting||below||inBass||sciAway||dorm||peal.inside||bkRide||bkUp||duel||ypd.level)return null;
 let best=null,near=6;
 for(const s of shuttleStops){const d=Math.hypot(s.x-player.x,s.z-player.z);if(d<near){near=d;best=s}}
 return best||shuttleBuses.find(b=>b.stop&&Math.hypot(player.x-b.x,player.z-b.z)<5.7)?.stop
}
function shuttleHint(){
 const b=shuttleSeat;
 if(b)return 'Get off '+(b.stop?'· '+b.stop.name:'here');
 const s=shuttleNear();if(!s)return '';
 const {eta,bus}=shuttleSoonest(s);if(!bus)return '';
 return eta?(s===shuttleQueue?'Cancel wait':'Wait')+' · '+bus.line.name+' in '+eta+'s':'Board the '+bus.line.name
}
function shuttleExit(){
 const s=shuttleSeat.stop;
 let x=s.x,z=s.z;
 for(const d of [0,-1,1,-2,2,-3,3]){
  const u=s.x+d*Math.sin(s.a),v=s.z-d*Math.cos(s.a);
  if(!heightAt(u,v)&&!doorBlocks(u,v,.45)&&!vehicleAt(u,v)){x=u;z=v;break}
 }
 shuttleReset();resetMotion();keys={};joystick=[0,0];player.x=x;player.z=z;heading=player.a=s.a+PI*.5;look=-.13;
 refresh();toast(s.name)
}
// Between stops the bus pulls up and lets you out on the nearest sidewalk, never into the
// road, a wall or another vehicle.
function streetNear(x,z){return roadEdges.some(e=>{const u=x-e.p[0],v=z-e.p[1],t=clamp(u*e.dx+v*e.dz,0,e.len);return Math.hypot(u-t*e.dx,v-t*e.dz)<e.w/2+.35})}
function curbSpot(b){
 const clear=(x,z)=>!heightAt(x,z)&&!doorBlocks(x,z,.45)&&!vehicleAt(x,z)&&Math.abs(ground(x,z)-ground(b.x,b.z))<1.6;
 for(const dry of [true,false])for(let r=2.1;r<19;r+=.5)for(const k of [1,-1])for(const f of [1.4,0,3,-2,5,-4]){
  const [x,z]=localXZ(b.x,b.z,b.a,k*r,f);
  if(clear(x,z)&&!(dry&&streetNear(x,z)))return [x,z]
 }
 return clearPoint(b.x,b.z)
}
function shuttleHop(){
 const b=shuttleSeat,[x,z]=curbSpot(b),a=Math.atan2(x-b.x,b.z-z);
 brakeShuttle(b,2.6);shuttleReset();resetMotion();keys={};joystick=[0,0];player.x=x;player.z=z;heading=player.a=a;look=-.1;
 refresh();toast('Off the '+b.line.name)
}
function shuttleAction(){
 if(shuttleSeat){
  if(shuttleSeat.stop)shuttleExit();else shuttleHop();
  return true
 }
 const s=shuttleNear();if(!s)return false;
 const b=shuttleBuses.find(bus=>bus.stop===s);
 if(!b){
  shuttleQueue=shuttleQueue===s?null:s;toast(shuttleQueue?'Stay by the sign to board · '+shuttleETA(s)+'s':'Wait canceled');return true
 }
 return boardShuttle(b)
}
function boardShuttle(b){
 resetMotion();mode=0;player.h=0;trackedStop=null;player.x=b.x;player.z=b.z;player.a=b.a;
 shuttleQueue=null;shuttleSeat=b;first=false;boardRoom();
 heading=shuttleView=b.a;keys={};joystick=[0,0];look=-.1;refresh();
 $('tips').hidden=true;toast(b.line.name+' · Next up, '+b.next.name+' · Walk the aisle, Space to sit, V to look from outside',5200);return true
}
function shuttleTick(dt){
 if(!started||menu||!shuttleBuses.length)return;
 for(const b of shuttleBuses)shuttlePhysics(b,dt);
 if(shuttleQueue){
  if(shuttleNear()!==shuttleQueue)shuttleQueue=null;
  else if(!shuttleETA(shuttleQueue))shuttleAction()
 }
 const b=shuttleSeat;if(!b)return;
 if(b.away){
  // Nobody waits through the part of the route that is off the map.
  b.t=b.call.at+b.call.dwell;shuttleMove(b,0);if(following()){tellCampus('u',shuttleBuses.indexOf(b),b.t);b.tt=b.told=undefined}heading+=b.a-shuttleView;shuttleView=yaw=b.a;heading=b.a;
  toast('The '+b.line.name+' left the map and came back · Next, '+b.next.name,3800)
 }
 if(b.stop&&rideTo===b.stop){shuttleExit();return}
 player.x=b.x;player.z=b.z;player.a=b.a;
 if(passengerView){
  heading+=b.a-shuttleView;shuttleView=b.a;busWalk(b,dt);busCamera(b);return
 } heading+=b.a-shuttleView;shuttleView=b.a;
 const turn=heading-yaw;yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*6));
 pitch=clamp(look,-.8,-.19);
 const dx=-Math.sin(yaw),dz=Math.cos(yaw),y=ground(b.x,b.z)+1.8;
 let arm=clamp(zoom+6,8,17);
 for(let i=3;i<arm;i+=.5)if(ground(b.x+i*dx,b.z+i*dz)+heightAt(b.x+i*dx,b.z+i*dz)>y-i*Math.tan(pitch)){
  arm=Math.max(i-.5,5.6);pitch=Math.min(pitch,-.48);break
 }
 cam=[b.x+arm*dx,y-arm*Math.tan(pitch),b.z+arm*dz]
}
// Stop signs along the route, then the buses themselves.
const shuttleGlyph=['101101010010010'];
function shuttleDraw(){
 const blue=[.025,.16,.37],sky=[.17,.57,.89],cream=[.93,.95,.94],trim=[.07,.09,.12];
 for(const s of shuttleStops){
  const d=Math.hypot(cam[0]-s.x,cam[2]-s.z);if(d>95)continue;
  const y=ground(s.x,s.z),sn=Math.sin(s.a),cs=Math.cos(s.a);
  // One color band for each line that calls here.
  s.lines.forEach((l,i)=>cube(s.x,y+1.86-.13*i,s.z,.5,.09,.11,13,l.color,s.a));
  cube(s.x,y,s.z,.078,.078,2.86,13,trim,s.a);
  cube(s.x,y+1.98,s.z,.71,.112,.95,13,blue,s.a);
  cube(s.x,y+1.97,s.z,.725,.12,.095,13,sky,s.a);
  if(d<48)for(let i=0;i<15;i++)if(shuttleGlyph[0][i]==='1'){
   const r=(i%3-1)*.138;
   cube(s.x+cs*r,y+2.69-.126*Math.floor(i/3),s.z+sn*r,.14,.132,.13,13,cream,s.a)
  }
 }
 for(const b of shuttleBuses){
  if(b===shuttleSeat&&passengerView){drawShuttleRoom(b);continue}
  const d=Math.hypot(cam[0]-b.x,cam[2]-b.z);if(d>170)continue;
  drawShuttleBody(b,d,shuttleBuses.indexOf(b))
 }
}

// All contact checks use the painted body dimensions plus pedestrian clearance.
function insideShuttle(b,x,z,pad=.26){
 const u=x-b.x,v=z-b.z;
 if(Math.abs(u)>6||Math.abs(v)>6)return false;
 const s=Math.sin(b.a),c=Math.cos(b.a);
 return Math.abs(u*c+v*s)<1.22+pad&&Math.abs(u*s-v*c)<4.34+pad
}
function brakeShuttle(b,duration){
 if(following())tellCampus('s',shuttleBuses.indexOf(b),duration);
 b.hold=Math.max(b.hold||0,duration);b.s=0
}
// One step along the line for whoever runs the campus. False when nobody can be in the way.
function driveShuttle(b,dt,before,old){
 // Ease up to a red light and wait there. The timetable waits too.
 // Drivers also keep back from cars in their lane, then pull away gradually.
 const folk=b.away||b.stop||spotGap(b.x,b.z)>130?Infinity:folkAhead(b,dt,1.2);
 const slow=b.away||b.stop?1:Math.min(shuttleLight(b),shuttleRoom(b,dt),folk<Infinity?b.manners>7?.15:clamp((folk-6.2)/9,0,1):1);
 b.pace=b.away||b.stop?1:slow<(b.pace??1)?Math.max(slow,(b.pace??1)-dt*1.3):Math.min(slow,(b.pace??1)+dt*.3);
 if(b.pace<=.01&&slow<=0){b.s=0;return false}
 shuttleMove(b,dt*b.pace);b.s*=b.pace;
 if(b.away)return false;
 // Two buses that wait for each other too long let the first one pass.
 const bus=b.jam<4&&shuttleBuses.some(o=>o!==b&&deeperContact(b,b.x,b.z,b.a,o,old));
 if(bus||shuttleTraffic(b,old)){
  b.jam+=bus?.25+dt:0;b.t=before;shuttleMove(b,0);brakeShuttle(b,.25);return false
 }
 b.jam=Math.max(0,b.jam-dt*.5);
 return true
}
function shuttlePhysics(b,dt){
 if(b.hold>0){b.hold=Math.max(0,b.hold-dt);return}
 const before=b.t,old={x:b.x,z:b.z,a:b.a},led=following();
 if(led){mirrorBus(b,dt);if(b.away)return}
 else if(!driveShuttle(b,dt,before,old))return;
 if(shuttleSeat||inMatch()||duo?.racing||sequence||mode===2||below||inBass||sciAway||player.rooftop||dorm||peal.inside||player.h>3.1)return;
 if(Math.abs(player.x-b.x)>9||Math.abs(player.z-b.z)>9)return;
 if(driving){
  if(driving.wreck||!deeperContact(b,b.x,b.z,b.a,driving,old))return;
  const h=roadContact(driving,player.x,player.z,player.a,player.s,b);
  b.t=before;shuttleMove(b,0);brakeShuttle(b,.75);
  if(h){
   roadImpact(driving,b,h);driving.s=player.s
  }
  return
 }
 if(!insideShuttle(b,player.x,player.z,.29))return;
 const s=Math.sin(b.a),c=Math.cos(b.a);
 const side=(player.x-b.x)*c+(player.z-b.z)*s>=0?1:-1;
 const f=clamp((player.x-b.x)*s-(player.z-b.z)*c,-4.2,4.2);
 const speed=Math.max(Math.abs(player.s),b.s);
 b.t=before;shuttleMove(b,0);brakeShuttle(b,1.1);
 for(const sign of [side,-side]){
  const [x,z]=localXZ(b.x,b.z,b.a,sign*1.75,f);
  if(heightAt(x,z)||doorBlocks(x,z,.27)||vehicleAt(x,z,b))continue;
  player.x=x;player.z=z;break
 }
 player.s=0;crashSound(speed);toast('Shuttle braking · Watch the road',1600)
}
// Share of normal speed allowed by the next light: 1 when clear, 0 at the line.
function shuttleLight(b){
 let gap=Infinity,light=null;
 for(const l of b.line.lights){const d=l.m-b.m-4.6;if(d>-1.2&&d<gap){gap=d;light=l}}
 if(!light||gap>17||lightOpen(light.ctl,light.phase,gap,b.s))return 1;
 return gap<.35?0:clamp(gap/13,.06,1)
}
// The same for whoever drives in front. After a long wait the bus edges on, so a
// blocked junction clears.
function shuttleRoom(b,dt){
 if(spotGap(b.x,b.z)>330)return 1;
 const s=Math.sin(b.a),c=-Math.cos(b.a);let gap=Infinity;
 for(const group of [fleet,patrols(),shuttleBuses])for(const o of group){
  if(o===b||o===driving||o.parked||o.wreck)continue;
  const x=o.x-b.x,z=o.z-b.z;if(Math.abs(x)>20||Math.abs(z)>20)continue;
  const d=x*s+z*c-(o.next?4.7:2.4),side=Math.abs(x*c-z*s),along=Math.sin(o.a)*s-Math.cos(o.a)*c;
  if(d<2||along<-.7||side>(Math.abs(along)<.7?3.1:1.9))continue;
  gap=Math.min(gap,d+(along>.7?(o.s||0)*1.2:0))
 }
 // Edging on clears a blocked junction, and only after a long wait right behind a bumper.
 const slow=clamp((gap-6.4)/9,0,1);
 b.behind=slow<.05?(b.behind||0)+dt:Math.max(0,(b.behind||0)-dt*2);
 return b.behind>(gap>5.1?12:17)&&!fleet.some(o=>o.queue&&Math.hypot(o.x-b.x,o.z-b.z)<14)?.35:slow
}
// Buses stay on their timetable path. Traffic yields sideways when a bus
// swings out through a junction, preserving the vehicle's actual footprint.
function shuttleTraffic(b,old){
 if(spotGap(b.x,b.z)>110)return false;
 const s=Math.sin(b.a),c=Math.cos(b.a);
 for(const group of [fleet,riders,patrols()])for(const o of group){
  if(o===driving||o.wreck||Math.abs(b.x-o.x)>7||Math.abs(b.z-o.z)>7)continue;
  const hit=deeperContact(b,b.x,b.z,b.a,o,old);
  if(!hit)continue;
  if(o.motor&&b.s>5){tossBike(o,hit.nx,hit.nz,b.s);crashSound(b.s);return true}
  const side=(o.x-b.x)*c+(o.z-b.z)*s>=0?1:-1;
  for(const [dx,dz] of [[side*c,side*s],[hit.nx,hit.nz]]){
   const step=Math.max(.09,hit.depth+.025),x=o.x+step*dx,z=o.z+step*dz;
   if(heightAt(x,z)||doorBlocks(x,z,.35)||bodyOverlap(o,x,z,o.a,b)?.depth>=hit.depth)continue;
   if(driving?deeperContact(o,x,z,o.a,driving):!shuttleSeat&&Math.hypot(x-player.x,z-player.z)<2.45)continue;
   if([fleet,riders,patrols(),shuttleBuses].some(list=>list.some(q=>q!==b&&q!==o&&Math.abs(q.x-x)<7&&Math.abs(q.z-z)<7&&deeperContact(o,x,z,o.a,q))))continue;
   o.x=x;o.z=z;o.s=0;o.brake=true;break
  }
  if(bodyOverlap(b,b.x,b.z,b.a,o))return true
 }
 return false
}
