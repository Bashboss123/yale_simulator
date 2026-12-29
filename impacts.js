// The static index is rebuilt with the world. Only query cells touching the player.
const wreckage=[];
const obstacleCells=new Map(),lampRanges=new Map(),falling=[],nearPeople=[];
let impactClock=0;
function resetImpacts(){
 wreckage.length=0;obstacleCells.clear();lampRanges.clear();falling.length=nearPeople.length=0;formerDriver=null
}
function obstacleKey(x,z){return Math.floor(x/8)*65536+Math.floor(z/8)}
function indexObstacle(obj){
 const key=obstacleKey(obj.x,obj.z);
 if(!obstacleCells.has(key))obstacleCells.set(key,[]);
 obstacleCells.get(key).push(obj)
}
function registerLamp(x,z,h,start){
 const item={kind:'lamp',x,z,h,r:.16,start,shape:new Float32Array(batch.slice(start))};
 if(!lampRanges.has(batch))lampRanges.set(batch,[]);
 lampRanges.get(batch).push(item);indexObstacle(item)
}
// A stoplight pole is steel set in concrete. It stops a car and never falls.
function registerPole(x,z){indexObstacle({kind:'post',x,z,h:6,r:.2})}
// The bench drawn since "start" stands where the last seat was registered.
function registerBench(start){
 const base=lowProps.at(-1),item={kind:'bench',x:base.x,z:base.z,h:.9,r:.3,start,base,shape:new Float32Array(batch.slice(start))};
 base.piece=item;
 if(!lampRanges.has(batch))lampRanges.set(batch,[]);
 lampRanges.get(batch).push(item)
}
function removeBench(b){
 for(const list of [lowProps,seats,...propCells.values()]){const i=list.indexOf(b);if(i>=0)list.splice(i,1)}
 if(resting===b)standUp()
}
// How far the footprint of a car reaches into an upright box, or 0. A box has a
// middle, the direction of its long side and half its width and depth.
function footprintDepth(x,z,a,wing,half,X,Z,c,s,w,d){
 const S=Math.sin(a),C=Math.cos(a),u=X-x,v=Z-z;let depth=Infinity;
 for(const [i,j] of [[C,S],[S,-C],[c,s],[-s,c]]){
  const gap=wing*Math.abs(i*C+j*S)+half*Math.abs(i*S-j*C)+w*Math.abs(i*c+j*s)+d*Math.abs(j*c-i*s)-Math.abs(i*u+j*v);
  if(gap<=0)return 0;
  depth=Math.min(depth,gap)
 }
 return depth
}
// Speeds in meters a second from which a car takes the thing with it.
const lampSnaps=5,benchSnaps=6;
// Poles, benches, tables and planters that hold a car at this speed. One that already
// touches it may still back out.
function streetSolid(x,z,a,old,motor,speed){
 const wing=motor?.32:.93,half=motor?.95:2.13;
 const stops=(X,Z,c,s,w,d)=>{
  if(Math.abs(X-x)>half+w+d||Math.abs(Z-z)>half+w+d)return false;
  const now=footprintDepth(x,z,a,wing,half,X,Z,c,s,w,d);
  if(!now)return false;
  const was=footprintDepth(old.x,old.z,old.a,wing,half,X,Z,c,s,w,d);
  return !(was&&now<=was+1e-7)
 };
 for(let i=Math.floor((x-2.6)/8);i<=Math.floor((x+2.6)/8);i++)for(let j=Math.floor((z-2.6)/8);j<=Math.floor((z+2.6)/8);j++)
  for(const o of obstacleCells.get(i*65536+j)||[]){
   if(o.broken||o.kind==='tree'||o.kind==='lamp'&&speed>=lampSnaps)continue;
   if(stops(o.x,o.z,1,0,o.r,o.r))return o
  }
 for(let i=Math.floor((x-2.6)/6);i<=Math.floor((x+2.6)/6);i++)for(let j=Math.floor((z-2.6)/6);j<=Math.floor((z+2.6)/6);j++)
  for(const b of propCells.get(i*65536+j)||[]){
   if(b.piece&&speed>=benchSnaps||b.y+b.h-ground(x,z)<.3)continue;
   if(stops(b.x,b.z,b.c,b.s,b.w/2,b.d/2))return b
  }
 return null
}
// Somebody on foot or on a bike walks around a pole instead of through it.
function postBlocks(x,z){
 for(let i=Math.floor((x-.5)/8);i<=Math.floor((x+.5)/8);i++)for(let j=Math.floor((z-.5)/8);j<=Math.floor((z+.5)/8);j++)
  for(const o of obstacleCells.get(i*65536+j)||[]){
   if(o.broken||o.kind==='tree')continue;
   const gap=Math.hypot(x-o.x,z-o.z);
   if(gap<o.r+.24&&gap<Math.hypot(player.x-o.x,player.z-o.z))return true
  }
 return false
}
// A patrol car on a chase takes lampposts with it.
function patrolKnocks(c){
 const x=c.x+1.9*Math.sin(c.a),z=c.z-1.9*Math.cos(c.a);
 for(let i=Math.floor((x-1)/8);i<=Math.floor((x+1)/8);i++)for(let j=Math.floor((z-1)/8);j<=Math.floor((z+1)/8);j++)
  for(const o of obstacleCells.get(i*65536+j)||[])
   if(o.kind==='lamp'&&!o.broken&&Math.hypot(o.x-x,o.z-z)<1.05){breakProp(o,Math.sin(c.a),-Math.cos(c.a),c.s,true);crashSound(c.s)}
}
function indexTrunks(data,groups,vertices){
 for(const cell of groups)for(const range of cell.ranges){
  const model=range.levels[1],shape=vertices.subarray(model.first*9,(model.first+model.count)*9);
  for(let j=0;j<range.n;j++){
   const i=range.offset/4+j*8,h=data[i+3];
   indexObstacle({kind:'tree',x:data[i],z:data[i+2],h,r:Math.max(.11,.019*h),i,shape,
    tint:data.slice(i+4,i+7),a:data[i+7]})
  }
 }
}
function breakProp(o,dx,dz,speed,quiet=false){
 campusEvent('crash',o.x,o.z);
 if(mode===3&&speed>4&&!quiet)policeReport('damage');
 o.broken=true;if(o.kind==='tree')o.shape=flattenSprays(o.shape);
 // Retire one instance or just the triangles of the individual post.
 if(o.kind==='tree'){
  gl.bindBuffer(gl.ARRAY_BUFFER,groveState.instances);
  gl.bufferSubData(gl.ARRAY_BUFFER,o.i*4,new Float32Array([0,-8000,0,2]))
 }else{
  if(o.base)removeBench(o.base);
  gl.bindBuffer(gl.ARRAY_BUFFER,o.buffer);
  gl.bufferSubData(gl.ARRAY_BUFFER,o.start*4,new Float32Array(o.shape.length));
  if(sunMap)sunMap.first=null
 }
 Object.assign(o,{born:impactClock,dx,dz,y:ground(o.x,o.z),duration:clamp(.49+o.h*.036-speed*.009,.36,1.25)});
 falling.push(o);wreckage.push(o);
 // Preserve a visible break point after the canopy or pole clears.
 if(wreckage.length>180)wreckage.shift()
}
function rotateFall(start,x,y,z,dx,dz,angle){
 const c=Math.cos(angle),s=Math.sin(angle),q=rawBatch();
 for(let i=start;i<batch.length;i+=9){
  const u=q[i]-x,v=q[i+1]-y,w=q[i+2]-z,along=u*dx+w*dz;
  const shift=along*(c-1)+v*s;
  q[i]+=dx*shift;q[i+1]=y+v*c-along*s;q[i+2]+=dz*shift;
  if(rounded(q[i+5])){
   const m=q[i+6]*dx+q[i+8]*dz,h=q[i+7],k=m*(c-1)+h*s;
   q[i+6]+=dx*k;q[i+7]=h*c-m*s;q[i+8]+=dz*k
  }
 }
}
function drawFalls(){
 for(const o of wreckage){
  if(o.kind==='bench'||Math.hypot(o.x-cam[0],o.z-cam[2])>95)continue;
  const tree=o.kind==='tree',radius=tree?o.r:.155;
  const bark=tree?[.34,.22,.14]:[.16,.18,.21],core=tree?[.82,.62,.39]:[.52,.54,.56];
  const ring=(i,top)=>{
   const a=i*PI/4,r=top?radius*.84:radius;
   return [o.x+Math.cos(a)*r,o.y+(top?(tree?.24:.12)+.057*(i%2):-.08),o.z+r*Math.sin(a)]
  };
  for(let j=0;j<8;j++){
   const a=ring(j,true),b=ring(j+1,true),mid=[o.x,o.y+(tree?.24:.12),o.z];
   quad(ring(j,false),ring(j+1,false),b,a,13,shade(bark,.85+.15*Math.sin(j)));
   quad(a,b,mid,mid,13,core)
  }
 }
 for(const o of falling){
  const age=impactClock-o.born,t=clamp(age/o.duration,0,1),tree=o.kind==='tree';
  const k=1-easeAt(age,o.duration+2.25,o.duration+2.8);
  if(k<=0||Math.hypot(o.x-cam[0],o.z-cam[2])>145)continue;
  const a=o.shape,start=batch.length,c=Math.cos(o.a||0),s=Math.sin(o.a||0);
  const lift=(tree?.25:.135)*k*t,base=o.y+lift;
  for(let i=0;i<a.length;i+=9){
   if(tree){
    batch.push(o.x+k*o.h*(a[i]*c+a[i+2]*s),base+k*o.h*a[i+1],o.z+k*o.h*(a[i+2]*c-a[i]*s),
     a[i+3],a[i+4],a[i+5],a[i+6]*o.tint[0],a[i+7]*o.tint[1],a[i+8]*o.tint[2])
   }else batch.push(o.x+(a[i]-o.x)*k,base+(a[i+1]-o.y)*k,o.z+(a[i+2]-o.z)*k,...a.subarray(i+3,i+9))
  }
  const rebound=Math.max(0,age-o.duration);
  rotateFall(start,o.x,base,o.z,o.dx,o.dz,1.54*(.23*t+.77*t*t)-.17*Math.abs(Math.sin(rebound*13))*Math.exp(-rebound*6));
  // Splinters or loose metal fragments, with a short ballistic arc.
  for(let j=0;j<14;j++){
   const a=j*2.4,dt=age-.015*j,v=2.6+j%5;
   if(dt<0||dt>v/7)continue;
   const x=o.x+dt*(Math.cos(a)*2+o.dx),z=o.z+dt*(Math.sin(a)*2+o.dz);
   cube(x,ground(x,z)+dt*(v-7*dt),z,.055,.21,.055,13,tree||o.kind==='bench'?[.65,.45,.21]:[.29,.31,.34],a+dt*6)
  }
 }
}
// Follow connected footpaths. Each student picks a destination from a rotating
// schedule, slowing for breaks, hurrying before class and sheltering at night.
let campusWalks=null;
function studentPaths(){
 const nodes=new Map(),node=p=>{
  const key=Math.round(p[0]*4)*100000+Math.round(p[1]*4);
  if(!nodes.has(key))nodes.set(key,{p,links:[]});
  return nodes.get(key)
 };
 for(const l of lines){
  if(l.w>5||l.w<1.7||l.under)continue;
  for(let i=1;i<l.p.length;i++){
   const a=node(l.p[i-1]),b=node(l.p[i]);
   if(a!==b){a.links.push(b);b.links.push(a)}
  }
 }
 return {group:walkers,node,nodes,minute:-2}
}
function campusPeriod(map){
 if(map.minute===clockMinute)return;
 const label=campusSky?.label||'10:30 AM',h=parseInt(label)%12+(/PM/i.test(label)?12:0),m=parseInt(label.split(':')[1]);
 map.minute=clockMinute;map.late=h<6||h>=23;
 map.rush=h>=8&&h<18&&(m>48||m<5);
 map.period=Math.floor((h*60+m)/50);
 map.targets=map.late?[1,0]:h<8?[8,15,4]:h===12||h===18?[15,15,9,1]:
  h<17?[21,16,19,4,2,5,12]:h<20?[8,15,7,1]:[2,3,2,1,0];
}
function studentStep(w,map,dt){
 if(!w.trip){
  const first=map.node(w.p),last=map.node(w.q),pos=w.off/w.len%2;
  w.trip={a:pos<1?first:last,b:pos<1?last:first,left:w.len*(pos<1?1-pos:2-pos),len:w.len,
   id:Math.floor(w.off*73),count:0,wait:0,cycle:w.off};
 }
 const tr=w.trip;
 // Only stretches that somebody can walk from end to end.
 if(!tr.way&&!footStart(tr)){tr.lost=true;return}
 if(tr.period!==map.period){
  tr.period=map.period;
  tr.goal=sites[map.targets[(tr.id+map.period)%map.targets.length]];
  tr.speed=(1.06+(tr.id%11)*.054)*(map.rush?1.34:1);
 }
 if(tr.wait>0)tr.wait-=dt;
 else{
  // Wait for the light before stepping off the curb.
  if(w.face!==undefined&&(w.x-player.x)**2+(w.z-player.z)**2<48400&&curbWait(w.x,w.z,w.course??w.face)){w.halted=true;return}
  w.halted=false;
  const travel=dt*tr.speed*(weather===2?1.21:1)*(w.ride?3.1:1);
  // The path waits for a body that was held up.
  tr.left-=travel*clamp(1.6-(w.gap||0),0,1);
  if(tr.left<=0){
   const prev=tr.a,here=tr.b,[x,z]=here.p,goal=tr.goal;
   let next=prev,best=Infinity;
   for(const n of here.links){
    if(n===prev||!footWay(here,n))continue;
    const d=Math.hypot(n.p[0]-goal[4],n.p[1]-goal[5]);
    if(d<best){best=d;next=n}
   }
   const arrived=Math.hypot(x-goal[4],z-goal[5])<24;
   tr.count++;
   if(arrived||tr.count%11===0){
    tr.goal=sites[map.targets[(tr.id+map.period+tr.count)%map.targets.length]];
    const open=here.links.filter(n=>footWay(here,n));if(open.length>1)next=open[(tr.id+tr.count)%open.length]
   }
   if(arrived||next===prev||(tr.id+tr.count)%7===0)
    tr.wait=(arrived?12:1.2)+(tr.id%7)*(map.rush?.21:.69);
   tr.a=here;tr.b=next;tr.way=footWay(here,next);if(tr.way?.end)tr.b=tr.way.end;if(!tr.way&&!footStart(tr)){tr.lost=true;return}tr.left=tr.len=tr.way.len
  }
 }
 [w.x,w.z,w.course]=footSpot(tr.way,tr.len-tr.left);w.face=w.course;
 if(tr.wait>0){
  if((w.x-player.x)**2+(w.z-player.z)**2<16)w.face=Math.atan2(player.x-w.x,w.z-player.z);
  else w.face+=Math.sin(tr.id)*.78
 }
}
function streetPeople(dt){
 for(const q of lifeFalls){
  const group=q.group;
  if(group.route&&group.lastHold!==time){group.lastHold=time;group.delay=(group.delay||0)+dt}
  if(!group.kind&&Number.isFinite(group.x)){q.hit.x=group.x+.72*Math.cos(group.face);q.hit.z=group.z+.72*Math.sin(group.face)}
  advancePerson(q,dt);
  if(!q.hit)lifeFalls.delete(q)
 }
 impactClock+=dt;
 while(falling.length&&impactClock-falling[0].born>falling[0].duration+2.81)falling.shift();
 passers=nearPeople.slice();nearPeople.length=0;
 if(campusWalks?.group!==walkers)campusWalks=studentPaths();
 campusPeriod(campusWalks);recruit(campusWalks);
 for(const w of walkers){
  if(w.hit){advancePerson(w,dt);if(w.hit){nearPeople.push(w);continue}if(w.px!==undefined&&Math.hypot(w.x-w.px,w.z-w.pz)>1.2)startAct(w,'back')}
  if(!w.trip&&(Math.abs(w.p[0]-player.x)>w.len+115||Math.abs(w.p[1]-player.z)>w.len+115))continue;
  // Throttle students far outside the visible area.
  if(w.trip&&w.distance>130*130){
   w.idle=(w.idle||0)+dt;if(w.idle<1)continue
  }
  if(mindStep(w,dt)){}
  else if(w.gasp>time)w.face=Math.atan2(player.x-w.x,w.z-player.z);
  else routineStep(w,campusWalks,w.idle||dt);
  w.idle=0;
  if(w.trip.lost||campusWalks.late&&w.trip.id%4){w.distance=Infinity;continue}
  w.distance=(w.x-player.x)**2+(w.z-player.z)**2;
  if(w.distance<90*90&&!heightAt(w.x,w.z))nearPeople.push(w)
 }
 nearPeople.sort((a,b)=>(a.hit?-1:a.distance)-(b.hit?-1:b.distance));
 const most=graphicsMode?14:10;
 if(nearPeople.length>most)nearPeople.length=Math.max(most,nearPeople.filter(w=>w.hit).length);
 if(formerDriver){
  const w=formerDriver;
  if(w.hit){advancePerson(w,dt);if(!w.hit){formerDriver=null;return}}
  else{
   w.age+=dt;
   const d=.9+w.age;
   if(w.c.motor){
    [w.x,w.z,w.face]=riderExit(w.c,w.side,2.2+w.age)
   }else{
   [w.x,w.z]=localXZ(w.c.x,w.c.z,w.c.a,-2.19-.39*d,.33+1.33*d);
   w.face=w.c.a-.31}
   w.driver=true;
   if(heightAt(w.x,w.z)||Math.hypot(w.x-player.x,w.z-player.z)>75){formerDriver=null;return}
  }
  nearPeople.push(w)
 }
}
let reaction=null,remarkIndex=0;
function startled(w,speed){
 campusEvent('hit',w.x,w.z,w);
 const quotes=speed>12?['Hey! Slow down!','Do I look like a speed bump?','I have a final in ten minutes!','Who gave you a license?']:['Watch it!','Seriously?','I’m walking here!','Use your brakes!'];
 reaction={w,until:time+2.55,words:quotes[remarkIndex++%quotes.length]};
 for(const other of nearPeople){
  if(other===w||other.hit||Math.hypot(other.x-w.x,other.z-w.z)>8)continue;
  other.gasp=time+1.65
 }
}
function reactionTag(){
 if(!reaction||time>reaction.until||below||inBass||sciAway)return '';
 const w=reaction.w,p=[w.x-cam[0],(w.hit?.y??ground(w.x,w.z))+2.1-cam[1],w.z-cam[2]];
 const d=dot3(p,dir);
 let x=innerWidth*.5,y=innerHeight*.72;
 if(d>.5){
  x=clamp(innerWidth*.5*(1+dot3(p,side)/(d*aspect*fov)),125,innerWidth-125);
  y=clamp(innerHeight*.5*(1-dot3(p,up)/(d*fov))-26,105,innerHeight*.72)
 }
 return '<div class="reaction" style="left:'+x+'px;top:'+y+'px">“'+reaction.words+'”</div>'
}
function launchPerson(w,dx,dz,speed){
 if(w.trip)dropAct(w);
 startled(w,speed);
 if(mode===3&&speed>4)policeReport('hit');
 const kick=clamp(1.7+speed*.24,2,7);
 const previous=w.hit;
 const target=previous||w;
 w.hit={age:0,x:target.x,z:target.z,y:ground(w.x,w.z),vx:dx*kick,vz:dz*kick,
  vy:clamp(2.1+speed*.19,2.4,6.2),angle:0,bounced:false,rest:0,dx,dz,spin:0,stamp:previous?.stamp??time}
}
function advancePerson(w,dt){
 const h=w.hit;h.age+=dt;
 if(!h.rest){
  for(let i=0,n=Math.max(1,Math.ceil(dt*15/.18));i<n;i++){
   const step=dt/n,x=w.x+step*h.vx,z=w.z+step*h.vz;
   if(ground(x,z)+heightAt(x,z)>h.y+.4||doorBlocks(x,z,.24)){h.vx*=-.23;h.vz*=-.23}
   else{w.x=x;w.z=z}
   h.vy-=15*step;h.y+=step*h.vy;
   const floor=ground(w.x,w.z);
   if(h.y<=floor){
    h.y=floor;
    if(!h.bounced){h.bounced=true;h.spin=0;h.vy=Math.abs(h.vy)*.21;h.vx*=.42;h.vz*=.42}
    else{h.rest=h.age;break}
   }
  }
  h.angle=1.49*easeAt(h.age,0,.51)+h.spin*easeAt(h.age,0,1.34)
 }else{
  const wait=h.age-h.rest;
  h.angle=1.49*(1-easeAt(wait,.32,.93));
  if(wait>.93){
   if(wait<2.2){
    w.face=Math.atan2(player.x-w.x,w.z-player.z);return
   }
   const distLeft=Math.hypot(h.x-w.x,h.z-w.z);
   if(distLeft<.08||w.driver||w.badge){
    if(!w.driver&&!w.trip&&Number.isFinite(w.off))w.off-=1.34*(time-h.stamp);
    w.hit=null;return
   }
   w.face=Math.atan2(h.x-w.x,w.z-h.z);
   const t=Math.min(1,dt*2.5/distLeft);
   w.x=blend(w.x,h.x,t);w.z=blend(w.z,h.z,t);h.y=ground(w.x,w.z)
  }
 }
}
function drawPeople(){
 for(const w of nearPeople){
  if(inMatch()&&onPitch(w.x,w.z))continue;
  const h=w.hit,start=batch.length,run=h?h.rest&&h.age-h.rest>2.2:w.trip&&!w.act?(w.pace||0)>.22&&!(w.gasp>time):!(w.gasp>time);
  const offset=h?Math.max(0,h.y-ground(w.x,w.z))-.69*Math.abs(Math.sin(h.angle))*(h.bounced?1:.22):0;
  const n=w.driver?w.c.id:w.c;
  if(w.driver&&w.c.motor&&!h){
   person(w.x,w.z,w.face,time*7,false,ink,skins[1],ink,true);
   helmet(w.x,w.z,w.face,paintwork[n%paintwork.length],-.19,-.05);continue
  }
  // Fixed per walker even if the proximity list reorders.
  const signature=w.driver||!w.p?n:Math.abs(Math.floor(w.p[0]*13+w.p[1]*7));
  const woman=signature%2?1+signature%3:0;
  const protest=h&&h.rest&&h.age-h.rest>.93&&!run;
  const deed=!h&&(w.act||w.ride)?actLook(w):null,calm=!deed&&!h&&!protest&&!(w.gasp>time)&&!w.driver,habit=calm?walkerHabit(w,signature,run):null;
  const pose=deed?{easy:true,woman,pack:n%5<2,...deed.pose}:protest||w.gasp>time?{spread:.82+.16*Math.sin(12*time),woman}:h&&!run?{spread:h.rest?0:.86,woman}:{easy:true,woman,...habit?.pose};
  if(deed?.ride)drawScooter({x:w.x,z:w.z,a:w.face});
  person(w.x,w.z,w.face,!h&&w.trip?w.trip.cycle:time*(h?8:5)+(w.off||0),false,w.driver?[.73,.29,.12]:colors[n],
   skins[(n+(w.driver?0:1))%4],hairs[(n+(w.driver?2:0))%4],deed?deed.moving:!!run,offset+(deed?.lift||0),false,pose);
  if(deed)actThings(w,deed);
  if(habit){lifeGroup=w;walkerThings(w,habit,signature,run);lifeGroup=null}
  if(h&&h.angle)rotateFall(start,w.x,ground(w.x,w.z)+offset+.91,w.z,h.dx,h.dz,h.angle)
 }
}
function collideStreet(x,z,oldX,oldZ,angle,speed,descending=false){
 let struck=null;
 const length=Math.hypot(x-oldX,z-oldZ);
 if(length<.000001&&!descending)return;
 const dx=length?(x-oldX)/length:Math.sin(angle),dz=length?(z-oldZ)/length:-Math.cos(angle);
 const s=Math.sin(angle),c=Math.cos(angle),alt=mode===2||mode===0?player.h:0;
 // Sweep the relative segment against the rounded footprint. The closest
 // point on the path is sufficient for a circle. For a vehicle check the
 // straight sides and all four corner arcs so diagonal near misses stay clear.
 const motor=mode===3&&driving?.motor,car=mode===3&&!motor,bike=mode===1;
 const half=motor?.75:car?2.13:bike?.65:0,wing=car?.93:0;
 const ux=(oldX-x)*c+(oldZ-z)*s,uz=(oldX-x)*s-(oldZ-z)*c;
 function touches(o,r,h){
  if(alt>h)return false;
  const u=o.x-x,v=o.z-z;
  const rx=u*c+v*s,rz=u*s-v*c,border=r+(car?0:bike?.31:mode===2?.55:.32);
  if(Math.abs(rx)>wing+border+Math.abs(ux)||Math.abs(rz)>half+border+Math.abs(uz))return false;
  const inside=t=>{
   const a=Math.max(0,Math.abs(rx-ux*t)-wing),b=Math.max(0,Math.abs(rz-uz*t)-half);
   return a*a+b*b<=border*border
  };
  if(inside(0)||inside(1))return true;
  if(!length)return false;
  for(const i of [-1,1])for(const j of [-1,1]){
   const a=rx-i*wing,b=rz-j*half;
   if(inside(clamp((a*ux+b*uz)/(length*length),0,1)))return true;
   if(ux&&inside(clamp(a/ux,0,1))||uz&&inside(clamp(b/uz,0,1)))return true
  }
  return false
 }
 for(let i=Math.floor((Math.min(x,oldX)-3.5)/8);i<=Math.floor((Math.max(x,oldX)+3.5)/8);i++)
 for(let j=Math.floor((Math.min(z,oldZ)-3.5)/8);j<=Math.floor((Math.max(z,oldZ)+3.5)/8);j++){
  const list=obstacleCells.get(i*65536+j);if(!list)continue;
  for(const o of list){
   // Only a car, a motorcycle or a landing takes a lamppost down.
   if(o.broken||o.kind==='post'||o.kind==='lamp'&&mode<2&&!descending)continue;
   const radius=o.kind==='lamp'&&alt>2?.34:o.r;
   if(touches(o,radius,o.h)){breakProp(o,dx,dz,speed);if(!struck||o.kind==='tree')struck=o}
  }
 }
 if(mode===3)for(let i=Math.floor((Math.min(x,oldX)-3.5)/6);i<=Math.floor((Math.max(x,oldX)+3.5)/6);i++)
 for(let j=Math.floor((Math.min(z,oldZ)-3.5)/6);j<=Math.floor((Math.max(z,oldZ)+3.5)/6);j++)
  for(const b of [...propCells.get(i*65536+j)||[]]){
   if(!b.piece||b.piece.broken||speed<benchSnaps)continue;
   if([-.36,0,.36].some(k=>touches({x:b.x+k*b.w*b.c,z:b.z+k*b.w*b.s},.27,.9))){breakProp(b.piece,dx,dz,speed);struck??=b.piece}
  }
 if(mode===3)for(const s of nearScooters)if(s!==scoot&&!s.gone&&!s.slide&&touches({x:s.x,z:s.z},.3,1.1)){
  knockScooter(s,dx,dz,speed);crashSound(speed*.5);if(driving)player.s*=.93
 }
 if(inMatch())return struck;
 if(mode===3||bike)for(const car of ypd.cars){
  const o=car.officer,h=o?.hit;
  if(!o||h&&!(h.rest&&h.age-h.rest>.93)||!touches(o,.34,1.85))continue;
  o.face=o.a;o.badge=true;launchPerson(o,dx,dz,speed);
  if(driving){crashSound(speed);driving.shock=Math.min(.16,speed*.01);player.s*=.8}else player.s*=.5
 }
 if(mode===3||bike)for(const v of campusPeople()){
  if(!v.i||v.hit||v.flinch>time||!touches(v,.34,1.85))continue;
  const side=(v.x-x)*c+(v.z-z)*s<0?-1:1;
  v.evadeX=c*side;v.evadeZ=s*side;v.flinch=time+1.25;v.pause=2;
  if(v.profile&&speed>4){
   v.face=v.a;launchPerson(v,dx,dz,speed)
  }else{
   startled(v,speed);
   if(mode===3&&speed>4)policeReport('hit')
  }
  if(driving){
   crashSound(speed);driving.shock=Math.min(.16,speed*.01);
   player.s*=v.hit?.68:.18
  }else if(bike)player.s*=.38
 }
 if(!inMatch())for(const q of lifePeople){
  if(!q.hit&&touches(q,.32,1.84)){
   launchPerson(q,dx,dz,speed);lifeFalls.add(q)
  }
 }
 for(const w of nearPeople){
  const h=w.hit;
  if((!h||h.rest&&h.age-h.rest>.93)&&touches(w,.32,1.84))launchPerson(w,dx,dz,speed)
 }
 return struck
}
