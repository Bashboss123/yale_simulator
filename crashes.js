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
function roadContact(c,x,z,a,speed,o){
 const hit=bodyOverlap(c,x,z,a,o);
 if(!hit)return null;
 const {nx,nz}=hit,S=Math.sin(o.a),B=Math.cos(o.a);
 const course=a-(c.slip||0),approach=speed*(Math.sin(course)*nx-Math.cos(course)*nz);
 const closing=approach-(o.s||0)*(S*nx-B*nz);
 return closing>.01?{nx,nz,closing,approach}:null
}
function tossBike(r,dx,dz,force){
 const mine=r===driving,occupied=!r.parked;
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
 helmet(p.x,p.z,face,paintwork[r.id%paintwork.length],-.18,off+.09);
 rotateFall(k,p.x,ground(p.x,p.z)+.91+off,p.z,q.dx,q.dz,1.55*fall)
}
function roadImpact(c,o,hit){
 const {nx,nz,closing,approach}=hit;
 crashSound(closing);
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
 for(const group of [ypd.cars,shuttleBuses])for(const o of group){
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
  crashSound(c.s);stop();player.s=0;toast('Yale Police · Watch the road',1100);return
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
