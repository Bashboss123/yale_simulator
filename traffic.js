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
 let seed=8183;
 const pick=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function add(e,t,parked){
  const [x,z]=lanePoint(e,t,parked?e.w/2-.9:e.offset);
  if(heightAt(x,z)||fleet.some(c=>Math.hypot(x-c.x,z-c.z)<9))return;
  const car={x,z,a:Math.atan2(e.dx,-e.dz),e,t,parked,cruise:6+pick()*5,s:0,wait:0,paint:paintwork[fleet.length%paintwork.length],id:fleet.length};
  fleet.push(car);return car
 }
 // Leave a car within walking distance of each landmark.
 for(const site of [sites[1],...sites]){
  const [,,, ,x,z]=site;
  if(fleet.some(c=>Math.hypot(c.x-x,c.z-z)<38))continue;
  let best=Infinity,slot;
  for(const e of roadEdges)if(e.len>=10){
   const t=clamp((x-e.p[0])*e.dx+(z-e.p[1])*e.dz,4,e.len-4);
   const [u,v]=lanePoint(e,t,e.w/2-.9),d=Math.hypot(u-x,v-z);
   if(d<best&&!heightAt(u,v)){best=d;slot=[e,t]}
  }
  if(slot)add(...slot,true)
 }
 const starts=roadEdges.filter(e=>e.len>13&&e.next.length);
 for(let i=0;i<3200&&fleet.length<330&&starts.length;i++){
  const e=starts[Math.floor(pick()*starts.length)];add(e,4+pick()*(e.len-8),false)
 }
 setupStreets()
}
function trafficStep(dt){
 rideElm(dt);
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
 for(const c of fleet){
  if(c===driving||c.parked)continue;
  const e=c.e,near=Math.hypot(c.x-player.x,c.z-player.z)<12;
  let blocked=false;
  const ahead=(x,z,r)=>{let dx=x-c.x,dz=z-c.z,d=dx*e.dx+dz*e.dz;
   return d>0&&d<r&&Math.abs(dx*e.dz-dz*e.dx)<1.54};
  if(near&&mode!==2&&!driving&&ahead(player.x,player.z,5.8))blocked=true;
  const key=Math.floor(c.x/12)*4096+Math.floor(c.z/12);
  for(let i=-1;i<=1&&!blocked;i++)for(let j=-1;j<=1&&!blocked;j++){
   const local=cells.get(key+i*4096+j);
   if(local)for(const o of local)if(o!==c&&ahead(o.x,o.z,Math.min(12,(o.next?8:5.1)+c.s*.38))){blocked=true;break}
  }
  // A rider cutting in front of traffic may be inside stopping distance.
  if(blocked&&driving?.motor&&!driving.wreck&&!sequence&&near&&ahead(player.x,player.z,12)){
   c.s=Math.max(0,c.s-10*dt);
   if(c.s===0)continue
  }else if(blocked){c.s=0;continue}
  else c.s=Math.min(c.cruise,c.s+dt*3.7);
  const old={x:c.x,z:c.z,a:c.a,t:c.t,e:c.e};
  c.t+=dt*c.s;
  if(c.t>e.len){
   if(!e.next.length){
    if(near||Math.hypot(c.x-player.x,c.z-player.z)<130){c.t=e.len;c.s=0;continue}
    const next=roadEdges.find((o,i)=>i>=(c.id*37+Math.floor(time))%roadEdges.length&&o.len>14&&o.next.length&&Math.hypot(o.p[0]-player.x,o.p[1]-player.z)>160);
    if(!next){c.t=e.len;continue}
    c.e=next;c.t=2;[c.x,c.z]=lanePoint(next,2)
   }else{
    c.e=e.next[(c.id+Math.floor(time/6))%e.next.length];c.t-=e.len
   }
  }
  const [x,z]=lanePoint(c.e,c.t),delta=Math.atan2(c.e.dx,-c.e.dz)-c.a;
  c.a+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*9));
  const k=1-Math.exp(-dt*13);
  c.x+=(x-c.x)*k;c.z+=(z-c.z)*k;
  if(serviceBarrier(c,old))Object.assign(c,old,{s:0,brake:true})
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
  if(Math.abs(u*b+v*s)<1.11&&Math.abs(u*s-v*b)<2.34)return true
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
 drawStreetMotion();
 for(const c of fleet.concat(ypd.cars)){
  const d=Math.hypot(c.x-cam[0],c.z-cam[2]);
  if(d>215||c===driving&&menu==='custom')continue;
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
  if(d<60)quad(pt(-.86,.037,2.02),pt(.86,.037,2.02),pt(.86,.037,-2.01),pt(-.86,.037,-2.01),13,[.146,.158,.168]);
  const cabin=c.id%3===1,paint=c.paint,trim=[.09,.11,.13],steel=[.58,.62,.63];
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
  function strip(x,w,h,v,z,col){
   panel(pt(x-w/2,h,z),pt(x+w/2,h,z),pt(x+w/2,h+v,z),pt(x-w/2,h+v,z),col)
  }
  if(close){
   if(c.wheelX!==undefined)c.roll=((c.roll||0)-((c.x-c.wheelX)*s-(c.z-c.wheelZ)*b)/.335)%(2*PI);
   c.wheelX=c.x;c.wheelZ=c.z
  }
  const opening=sequence?.kind==='car'&&sequence.car===c&&sequence.door>.02;
  const base=ring(.86,.19,2.06,-2.04,.24),waist=ring(.91,.73,2.15,-2.13,.21),hood=ring(.86,.91,2.03,-2.04,.26);
  const top=cabin?1.61:1.45,back=cabin?-1.68:-1.16;
  const glass=ring(.83,.915,1.12,cabin?-1.93:-1.73,.08),roof=ring(.696,top,.48,back,.085);
  if(close){
   const skirt=ring(.898,.32,2.134,-2.115,.225),belt=ring(.903,.786,2.14,-2.117,.218);
   shell(base,skirt,shade(paint,.6));shell(skirt,waist,paint);
   shell(waist,belt,shade(paint,1.26));shell(belt,hood,shade(paint,1.12));
   const pane=ring(.771,.915+(top-.915)*.48,.813,cabin?-1.81:-1.456,.091);
   shell(glass,pane,[.125,.204,.264]);shell(pane,roof,[.215,.324,.418])
  }else{
   shell(base,waist,paint);shell(waist,hood,shade(paint,1.13));shell(glass,roof,[.18,.3,.39])
  }
  lid(hood,paint);
  if(medium){
   const crown=ring(.609,top+.036,.372,back+.11,.124);
   shell(roof,crown,shade(paint,1.035));lid(crown,shade(paint,1.15))
  }else lid(roof,shade(paint,1.15));
  if(c.ypd)policeLivery(c,pt,top);
  if(opening){
   hingedDoor(pt,sequence.door*1.22,paint);
   panel(pt(-.34,.2,-.34),pt(-.34,.2,.85),pt(-.34,top,.85),pt(-.34,top,-.34),trim)
  }
  for(const r of [-1,1]){
   strip(r*.558,.41,.61,.126,2.155,[1,.96,.78]);
   strip(r*.55,.435,.595,c.brake?.195:.13,-2.143,c.brake?[1,.17,.055]:[.68,.039,.022]);
   if(medium){
    const post=(x,z,w,col)=>panel(pt(.842*r,.91,x),pt(.842*r,.91,x+w),pt(.707*r,top,z+w),pt(.707*r,top,z),col);
    post(-.46,-.44,.092,trim);post(.945,.306,.096,paint);post((cabin?-1.84:-1.64),back+.08,.124,paint);
    if(!opening||r>0){
     panel(pt(.82*r,.955,.79),pt(1.053*r,.952,.78),pt(1.053*r,1.043,.64),pt(.82*r,1.047,.62),paint);
     if(close){
      panel(pt(.85*r,.965,.614),pt(1.048*r,.969,.61),pt(1.048*r,1.028,.61),pt(.85*r,1.03,.61),[.51,.67,.78]);
      for(const z of [-1.12,-.19]){
       panel(pt(.916*r,.757,z),pt(.916*r,.757,z+.196),pt(.916*r,.792,z+.196),pt(.916*r,.792,z),steel)
      }
      for(const z of [-.32,.82])panel(pt(.903*r,.32,z),pt(.903*r,.32,z+.012),pt(.916*r,.76,z+.012),pt(.916*r,.76,z),shade(paint,.43));
      panel(pt(.844*r,.909,-1.63),pt(.844*r,.909,.99),pt(.839*r,.931,.99),pt(.839*r,.931,-1.63),steel)
     }
    }
   }
   for(const z of [-1.32,1.32]){
    const n=close?16:medium?8:6,angles=rimAngles(n);
    const hub=pt(.96*r,.327,z);
    const edge=(i,rad,offset)=>pt(r*offset,.327+rad*angles[i][1],z+rad*angles[i][0]);
    if(!medium){
     // A distant tire is a single hexagonal face.
     panel(edge(0,.33,.93),edge(1,.33,.93),edge(2,.33,.93),edge(3,.33,.93),trim);
     panel(edge(3,.33,.93),edge(4,.33,.93),edge(5,.33,.93),edge(6,.33,.93),trim);
     continue
    }
    const tire=[.059,.061,.068],rubber=[.085,.088,.097],disc=[.23,.25,.27];
    let outer=edge(0,.335,.942),inner=edge(0,.335,.703),rim=edge(0,.204,.947);
    for(let i=1;i<=n;i++){
     const o=edge(i,.335,.942),u=edge(i,.335,.703),m=edge(i,.204,.947);
     panel(outer,o,u,inner,tire);panel(outer,o,m,rim,rubber);
     panel(rim,m,hub,hub,close?disc:i%2?steel:disc);
     if(close){
      const A=edge(i-1,.225,.952),B=edge(i,.225,.952);
      panel(A,B,m,rim,steel);
      if(i<=n/2)panel(edge(i-1,.355,.919),edge(i,.355,.919),edge(i,.382,.919),edge(i-1,.382,.919),shade(paint,.48))
     }
     outer=o;inner=u;rim=m
    }
    if(close){
     const spoke=(a,l)=>pt(r*.965,.327+l*Math.sin(a),z+l*Math.cos(a));
     for(let i=0;i<5;i++){
      const a=2*PI*i/5+(c.roll||0);
      panel(spoke(a-.49,.043),spoke(a+.49,.043),spoke(a+.26,.211),spoke(a+.015,.211),[.74,.78,.82]);
      panel(spoke(a-.63,.047),spoke(a+.63,.047),hub,hub,steel)
     }
    }
   }
  }
  if(d<78){
   if(close){
    for(const sign of [-1,1]){
     strip(sign*.555,.365,.707,.022,2.163,[1.46,1.42,1.25]);
     strip(sign*.554,.37,.68,.036,-2.152,c.brake?[2.3,.34,.12]:[1.04,.091,.048]);
     strip(sign*.644,.23,.293,.056,2.154,[.8,.87,.95])
    }
    for(let k=0;k<4;k++)strip(0,.57,.453+k*.052,.013,2.162,[.34,.37,.4])
   }
   strip(0,.64,.435,.265,2.155,trim);strip(0,.54,.474,.167,-2.145,[.79,.86,.91]);
   strip(0,.4,.54,.036,-2.15,[.17,.26,.42]);strip(0,1.51,.285,.093,-2.148,trim);
   strip(0,1.25,.248,.09,2.16,trim);strip(0,.29,.68,.038,2.164,steel)
  }
}
