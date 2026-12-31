// Contact normals from the four axes of the two oriented vehicle footprints.
// Positive closing speed means compression, including a moving car hitting a stopped bike.
function crashSound(force){
 if(ambientOn&&ambientMix&&force>2)ambientMix.crash(force)
}
function bodyOverlap(c,x,z,a,o){
 const u=o.x-x,v=o.z-z;
 if(o===c||o.wreck||Math.abs(u)>10||Math.abs(v)>10)return null;
 const s=Math.sin(a),b=Math.cos(a),S=Math.sin(o.a),B=Math.cos(o.a);
 const w=c.motor?.35:c.next?1.22:.91,l=halfLength(c);
 const W=o.motor?.35:o.next?1.22:.91,L=halfLength(o);
 let depth=Infinity,nx,nz;
 for(const [i,j] of [[b,s],[s,-b],[B,S],[S,-B]]){
  const q=i*u+j*v;
  const overlap=w*Math.abs(i*b+j*s)+l*Math.abs(i*s-j*b)+W*Math.abs(i*B+j*S)+L*Math.abs(i*S-j*B)-Math.abs(q);
  if(overlap<=0)return null;
  if(overlap<depth){depth=overlap;nx=q<0?-i:i;nz=q<0?-j:j}
 }
 return {nx,nz,depth}
}
// Resolve even a glancing or turning overlap, but let embedded vehicles back out.
function deeperContact(c,x,z,a,o,previous=c){
 const hit=bodyOverlap(c,x,z,a,o);
 if(!hit)return null;
 const was=bodyOverlap(c,previous.x,previous.z,previous.a,o);
 return was&&hit.depth<=was.depth+1e-7?null:hit
}
// Impulses in the ground plane. A positive angular velocity turns the nose right.
const autoMass=c=>[1.45,1.94,1.02,1.12,1.38,1.48,2.23,2.37][c.kind??(c.id%3===1?1:0)]||1.45;
function carVelocity(c,a=c.a,speed=c.s||0){
 if(c.skid)return c.skid;
 const course=a-(c.slip||0),side=c.sideV||0;
 return {vx:Math.sin(course)*speed+Math.cos(a)*side,vz:-Math.cos(course)*speed+Math.sin(a)*side,w:c.spinV||0}
}
function dampImpact(c,dt){
 c.sideV=(c.sideV||0)*Math.exp(-dt*3.5);
 c.spinV=(c.spinV||0)*Math.exp(-dt*4.6)
}
function exchangeImpact(c,o,hit,race=false){
 const {nx,nz,closing}=hit,A=carVelocity(c),B=carVelocity(o);
 const ma=autoMass(c),mb=autoMass(o),ia=ma*(halfLength(c)**2+.91**2)/3,ib=mb*(halfLength(o)**2+.91**2)/3;
 const u=o.x-c.x,v=o.z-c.z;
 // Center of the shared span of the two faces, measured along the contact tangent.
 const span=k=>.91*Math.abs(Math.sin(k.a)*nx-Math.cos(k.a)*nz)+halfLength(k)*Math.abs(Math.cos(k.a)*nx+Math.sin(k.a)*nz);
 const off=v*nx-u*nz,sa=span(c),sb=span(o);
 const armA=(Math.max(-sa,off-sb)+Math.min(sa,off+sb))/2,armB=armA-off;
 const dist=(u*nx+v*nz)*.5;
 const inverse=1/ma+1/mb;
 const impulse=closing*(1.08+.16*clamp(closing/15,0,1))/(inverse+armA*armA/ia+armB*armB/ib);
 const slide=(A.vz-B.vz)*nx-(A.vx-B.vx)*nz;
 const friction=clamp(slide/(inverse+dist*dist*(1/ia+1/ib)),-impulse*.2,impulse*.2);
 const jx=impulse*nx-friction*nz,jz=impulse*nz+friction*nx;
 const vx=A.vx-jx/ma,vz=A.vz-jz/ma,bx=B.vx+jx/mb,bz=B.vz+jz/mb;
 c.spinV=clamp(A.w+(armA*impulse-dist*friction)/ia,-2.5,2.5);
 c.sideV=clamp(vx*Math.cos(c.a)+vz*Math.sin(c.a),-17,17);
 c.s=clamp(vx*Math.sin(c.a)-vz*Math.cos(c.a),-11,35);c.slip=0;
 c.shock=Math.min(.23,closing*.014);c.brake=true;bruise(c,o,hit);
 const w=clamp(B.w-(armB*impulse+dist*friction)/ib,-3.2,3.2);
 if(race){
  o.s=clamp(bx*Math.sin(o.a)-bz*Math.cos(o.a),-6,32);
  o.sideV=bx*Math.cos(o.a)+bz*Math.sin(o.a);o.spinV=w
 }else{
  player.s=c.s;
  o.skid={vx:bx,vz:bz,w,age:0};if(!o.guest)tellCampus('c',fleet.indexOf(o),o.x,o.z,o.a%(2*PI),bx,bz,w);o.brake=true;o.s=0;o.move=false;o.dodge=null
 }
 if(closing>2&&!(o.hitUntil>time)){
  crashSound(closing);o.hitUntil=time+.35;
  if(!race&&hit.approach>3.5&&closing>6)policeReport(o.parked?'damage':'collision')
 }
}
// During a skid the traffic controller gives up lane following. Reproject the
// final position onto the same road so the driver can ease back into the lane.
function skidStep(c,dt){
 const b=c.skid;
 const n=Math.max(1,Math.ceil((Math.hypot(b.vx,b.vz)+Math.abs(b.w)*2)*dt/.23)),h=dt/n;
 const neighbors=[];
 for(const group of [fleet,riders,patrols(),shuttleBuses])for(const other of group)
  if(c!==other&&Math.abs(c.x-other.x)<11&&Math.abs(c.z-other.z)<11)neighbors.push(other);
 for(let i=0;i<n;i++){
  const x=c.x+h*b.vx,z=c.z+h*b.vz,a=c.a+h*b.w,S=Math.sin(a),C=Math.cos(a);
  let blocked=Math.max(Math.abs(x),Math.abs(z))>R-29;
  for(const f of [-halfLength(c),0,halfLength(c)])for(const r of [-.89,0,.89]){
   const px=x+S*f+C*r,pz=z-C*f+S*r;
   if(heightAt(px,pz)||doorBlocks(px,pz,.23))blocked=true
  }
  const post=blocked?null:streetSolid(x,z,a,c,c.motor,0);
  if(blocked||post||neighbors.some(o=>deeperContact(c,x,z,a,o))){
   const v=Math.hypot(b.vx,b.vz);
   if(post)markAt(c,post.x,post.z,v,true);else if(blocked&&v>3)markCar(c,(b.vx*C+b.vz*S)/v*.9,(b.vx*S-b.vz*C)/v*2,(b.vx*C+b.vz*S)/v,(b.vx*S-b.vz*C)/v,v);
   b.vx=b.vz=b.w=0;break}
  c.x=x;c.z=z;c.a=a;
  const drag=Math.exp(-h*(c.parked?3.1:2.3));
  b.vx*=drag;b.vz*=drag;b.w*=Math.exp(-h*3.7)
 }
 b.age+=dt;
 if(b.age<1.55&&Math.hypot(b.vx,b.vz,b.w)>.32)return;
 c.skid=null;c.brake=false;
 if(c.parked)return;
 const e=c.e,x=c.x-e.p[0],z=c.z-e.p[1];
 c.t=clamp(x*e.dx+z*e.dz,0,e.len);c.shift=e.offset-(z*e.dx-x*e.dz);
 c.lanes=time+2;c.free=0;c.stuck=0
}
function raceContacts(r){
 const c=r.me;if(c.finish)return;
 for(const o of r.others){
  if(o.finish)continue;
  const h=bodyOverlap(c,c.x,c.z,c.a,o);if(!h)continue;
  const hit=roadContact(c,c.x,c.z,c.a,c.s,o);
  if(hit){c.slideMeters=0;exchangeImpact(c,o,hit,true)}
  const d=(h.depth+.003)*.5;
  c.x-=h.nx*d;c.z-=h.nz*d;
  const q=r.locate(c.x,c.z,c.m);c.m=q.m;c.offset=q.offset;
  const p=r.locate(o.x+h.nx*d,o.z+h.nz*d,o.m);
  o.m=p.m;o.offset=clamp(p.offset,-raceEdge,raceEdge);
  Object.assign(o,r.pose(o.m,o.offset));o.a+=o.twist||0
 }
}
function roadContact(c,x,z,a,speed,o){
 const hit=bodyOverlap(c,x,z,a,o);
 if(!hit)return null;
 const {nx,nz}=hit,v=carVelocity(c,a,speed),u=carVelocity(o);
 const approach=v.vx*nx+v.vz*nz,closing=approach-u.vx*nx-u.vz*nz;
 return closing>.01?{nx,nz,closing,approach}:null
}
function tossBike(r,dx,dz,force){
 const mine=r===driving,occupied=!r.parked;
 if(!mine&&!r.guest&&riders.includes(r))tellCampus('b',riders.indexOf(r),r.x,r.z,r.a%(2*PI),r.s||0,dx,dz,force);
 const vx=Math.sin(r.a)*r.s,vz=-Math.cos(r.a)*r.s;
 const side=dx*Math.cos(r.a)+dz*Math.sin(r.a)>=0?1:-1;
 const body=(vx,vz,up)=>({x:r.x,z:r.z,vx,vz,h:0,up});
 // Retain tangential motion, but rebound when the bike strikes a stationary car.
 const kick=Math.max(Math.min(force*.89,23),-1.18*(vx*dx+vz*dz));
 r.wreck={mine,occupied,age:0,side,angle:r.a,spin:Math.min(9,force*.36),dx,dz,
  bike:body(vx+dx*kick,vz+dz*kick,Math.min(7,2+force*.19)),
  rider:body(vx*.68+dx*kick*.49-dz*side*2.3,vz*.68+dz*kick*.49+dx*side*2.3,Math.min(5.6,1.8+force*.13))};
 r.s=r.lift=r.lean=0;
 if(mine){player.s=0;keys={};joystick=[0,0];toast('Wipeout!  ·  Walk back to the bike to ride again',3200)}
}
function tumbleBody(p,dt,bike){
 const n=Math.max(1,Math.ceil(dt*Math.hypot(p.vx,p.vz)/.24));
 for(let i=0;i<n;i++){
  const h=dt/n,x=p.x+p.vx*h,z=p.z+p.vz*h;
  if(Math.max(Math.abs(x),Math.abs(z))>R-29||heightAt(x,z)||doorBlocks(x,z,.35)){
   p.vx*=-.24;p.vz*=-.24
  }else{p.x=x;p.z=z}
  p.up-=14*h;p.h+=p.up*h;
  if(p.h<=0){p.h=0;p.up=p.up<-2?-p.up*(bike?.32:.16):0}
  const drag=Math.exp(-h*(p.h?.42:bike?4:6));
  p.vx*=drag;p.vz*=drag
 }
}
function stepWreck(r,dt){
 const q=r.wreck,p=q.rider,b=q.bike;
 q.age+=dt;
 tumbleBody(b,dt,true);tumbleBody(p,dt,false);
 r.x=b.x;r.z=b.z;r.a=q.angle+q.side*q.spin*(1-Math.exp(-2*q.age))*.56;
 if(q.mine&&driving===r){
  player.x=p.x;player.z=p.z;
  if(q.age<2.35)return;
  const pos=vehicleAt(p.x,p.z)?stepOutSpot(r):[p.x,p.z];
  r.wreck=null;releaseCar();resetMotion();[player.x,player.z]=pos;
  heading=player.a=q.angle;refresh();return
 }
 if(q.age<2.35)return;
 if(q.occupied&&!q.mine){
  // Retrieve the bike before easing back onto the Elm Street route.
  const gap=Math.hypot(b.x-p.x,b.z-p.z);
  if(gap>.36){p.x+=(b.x-p.x)*dt*3.6/gap;p.z+=(b.z-p.z)*dt*3.6/gap;return}
  r.rejoin=true
 }else r.parked=true;
 r.wreck=null
}
function drawWreck(r,start,y){
 const q=r.wreck,t=q.age,b=q.bike,p=q.rider;
 const roll=q.side*(1.49*easeAt(t,0,.65)+(q.spin>5?2*PI:0)*easeAt(t,0,1.1));
 rotateFall(start,r.x,y+.51,r.z,Math.cos(r.a),Math.sin(r.a),roll);
 rotateFall(start,r.x,y+.51,r.z,Math.sin(r.a),-Math.cos(r.a),-.84*Math.sin(Math.min(PI,t*3.2)));
 let low=Infinity;
 for(let i=start+1,v=rawBatch();i<batch.length;i+=9)low=Math.min(low,v[i]);
 for(let i=start+1,v=rawBatch();i<batch.length;i+=9)v[i]+=y+b.h+.02-low;
 // A few short-lived hot flecks while steel scrapes pavement.
 if(b.h<.08&&Math.hypot(b.vx,b.vz)>2&&t>.3){
  for(let i=0;i<7;i++){
   const age=(t*6+i*.37)%1;
   cube(r.x-b.vx*age*.105+Math.sin(i*7)*age*.3,y+.04+.18*Math.sin(age*PI),r.z-b.vz*age*.105+Math.cos(i*7)*age*.3,.025,.13,.026,13,[1,.72-.42*age,.12],Math.atan2(b.vx,-b.vz))
  }
 }
 if(!q.occupied)return;
 const walking=t>2.35,face=walking?Math.atan2(b.x-p.x,p.z-b.z):q.angle;
 const fall=easeAt(t,0,.58)*(1-easeAt(t,1.48,2.32));
 const off=p.h+.21*(1-easeAt(t,0,.4))-.66*fall,k=batch.length;
 person(p.x,p.z,face,time*8,false,q.mine?colors[hood]:ink,q.mine?skins[skin]:skins[1],ink,walking,off,false,{spread:.83*fall},q.mine);
 if(!q.bare)helmet(p.x,p.z,face,paintwork[r.id%paintwork.length],-.18,off+.09);
 rotateFall(k,p.x,ground(p.x,p.z)+.91+off,p.z,q.dx,q.dz,1.55*fall+(q.flip?2*PI*easeAt(t,0,.72):0))
}
function roadImpact(c,o,hit){
 if(!c.motor&&!o.motor&&!o.next&&!o.ypd)return exchangeImpact(c,o,hit);
 const {nx,nz,closing,approach}=hit;
 crashSound(closing);bruise(c,o,hit,o.motor||c.motor?.45:1);
 if(o.next)brakeShuttle(o,.85);
 if(o.ypd){o.s=0;o.brake=true;o.hold=.55}
 if(closing>=4.2){
  if(c.motor)tossBike(c,-nx,-nz,closing*(o.motor?.6:1));
  if(o.motor)tossBike(o,nx,nz,closing*(c.motor?.6:1));
  if(!o.next&&!o.motor){
   o.s*=c.motor?.8:.26;
   o.jolt={x:nx,z:nz,age:0,k:Math.min(c.motor?.13:.42,closing*.02)}
  }
  if(approach>3.5&&closing>6)policeReport(o.parked?'damage':'collision')
 }
 if(!c.motor){
  c.shock=Math.min(.21,closing*.011);
  if(o.wreck){player.s*=.81;return}
  const along=Math.sin(c.a)*nx-Math.cos(c.a)*nz;
  player.s=closing>4?clamp(player.s-along*closing*(o.next?1.12:.86),-8,27):0;
  c.slip=0;c.brake=true
 }else player.s=0
}
function insideCruiser(c,x,z){
 const u=x-c.x,v=z-c.z;
 if(Math.abs(u)>3||Math.abs(v)>3)return false;
 const b=Math.cos(c.a),s=Math.sin(c.a);
 return Math.abs(u*b+v*s)<1.19&&Math.abs(u*s-v*b)<2.36
}
function serviceBarrier(c,old){
 for(const group of [patrols(),shuttleBuses])for(const o of group){
  if(Math.abs(o.x-c.x)>10||Math.abs(o.z-c.z)>10)continue;
  if(deeperContact(c,c.x,c.z,c.a,o,old))return true
 }
 return false
}
function solidPatrol(c,dt,visible){
 if(c.hold>0){c.hold-=dt;return}
 const old={x:c.x,z:c.z,a:c.a,e:c.e,t:c.t};
 policeCruise(c,dt);
 if(c.officer||c.x===old.x&&c.z===old.z&&c.a===old.a)return;
 const stop=()=>Object.assign(c,old,{s:0,brake:true,hold:.35});
 if(visible&&driving&&!driving.wreck&&deeperContact(c,c.x,c.z,c.a,driving,old)){
  const h=roadContact(driving,player.x,player.z,player.a,player.s,c);
  stop();
  if(h){roadImpact(driving,c,h);driving.s=player.s}
  return
 }
 if(visible&&!driving&&insideCruiser(c,player.x,player.z)){
  if(scoot&&c.s>3)scooterCrash(Math.sin(c.a),-Math.cos(c.a),Math.max(6,c.s));
  crashSound(c.s);stop();player.s=0;if(!scootSpill)toast('Yale Police · Watch the road',1100);return
 }
 // A calm patrol that has waited in contact for a while eases through.
 c.jam=Math.max(0,(c.jam||0)-dt*.2);
 if(!(!ypd.level&&c.jam>1.2)&&serviceBarrier(c,old)){stop();c.jam+=.35;if(ypd.level)c.stuck=true;return}
 for(const group of [fleet,riders])for(const o of group){
  if(o===driving||Math.abs(o.x-c.x)>5||Math.abs(o.z-c.z)>5)continue;
  const h=deeperContact(c,c.x,c.z,c.a,o,old);
  if(!h)continue;
  if(o.motor&&c.s>5)tossBike(o,h.nx,h.nz,c.s);
  // The same goes for a car it has been touching. It must not block the street.
  if(!ypd.level&&!o.motor&&c.jam>1.2)continue;
  crashSound(c.s);stop();c.jam+=.35;if(ypd.level)c.stuck=true;return
 }
}
