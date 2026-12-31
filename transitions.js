// Short real-time sequences in world space. Mode changes and teleports can cancel them.
let sequence=null,formerDriver=null;
// The world is built in meters. What players read is in feet, miles and miles an hour.
const feet=m=>m*3.28084,mph=v=>Math.round(Math.abs(v)*2.23694);
const farText=m=>feet(m)<1000?Math.round(feet(m))+' ft':(m/1609.344).toFixed(m<16093?1:0)+' mi';
const blend=(x,y,t)=>x+(y-x)*t;
function easeAt(t,a,b){let u=clamp((t-a)/(b-a),0,1);return u*u*(3-2*u)}
function turnTo(a,b,t){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t}
function localXZ(x,z,a,r,f){return [x+Math.cos(a)*r+Math.sin(a)*f,z+Math.sin(a)*r-Math.cos(a)*f]}
function landingSequence(from,next){
 const roof=next===0?roofY(from.x,from.z):-Infinity;
 const onRoof=Number.isFinite(roof);
 const [x,z]=onRoof?[from.x,from.z]:clearPoint(from.x,from.z);
 let safe=onRoof?[x,z]:null;
 for(let r=0;r<10&&!safe;r++)for(let k=0;k<12;k++){
  const u=x+r*Math.cos(k*PI/6),v=z+r*Math.sin(k*PI/6);
  if(!heightAt(u,v)&&!vehicleAt(u,v)&&!doorBlocks(u,v,.35)){safe=[u,v];break}
 }
 const [u,v]=safe||[x,z],slide=Math.hypot(u-from.x,v-from.z);
 const target=onRoof?roof:ground(u,v);
 const duration=clamp(Math.sqrt(2*Math.max(0,ground(from.x,from.z)+from.h-target)/29),.42,3.55);
 Object.assign(player,from,{v:0,s:0});
 sequence={kind:'drop',t:0,from,next,u,v,onRoof,target,alt:ground(from.x,from.z)+from.h,slide:Math.min(1.2,slide/18),duration,angle:yaw,tilt:pitch}
}
function summonBike(){
 const p=player;
 // Approach along the clearest line, with the front fork turning into the rider.
 let best=-1,side=1,angle=heading,reach=1;
 for(const delta of [0,.65,-.65,1.4,-1.4,PI])for(const sign of [-1,1]){
  let len=0;
  for(let d=.25;d<=5;d+=.25){
   const [x,z]=localXZ(p.x,p.z,heading+delta,sign*Math.min(1,d*.7),d);
   if(heightAt(x,z)||doorBlocks(x,z,.3)||vehicleAt(x,z))break;
   len=d
  }
  const score=len-Math.abs(delta)*.48;
  if(score>best){best=score;side=sign;angle=heading+delta;reach=Math.max(.45,len)}
 }
 sequence={kind:'bike',t:0,side,angle,reach,heading,origin:[p.x,p.z],duration:1.36};
}
function startTakeover(c,old){
 sequence={kind:'car',t:0,car:c,old,duration:2.32,door:0};
 formerDriver=null;c.s=player.s=0;c.brake=true
}
function sequenceCamera(x,y,z,a,tilt,arm){
 const sx=-Math.sin(a)*Math.cos(tilt),sz=Math.cos(a)*Math.cos(tilt),sy=-Math.sin(tilt);
 let stop=arm;
 for(let j=.45;j<arm;j+=.22){
  const u=x+sx*j,v=z+sz*j;
  if(sequence?.onRoof?skyline(u,v)>y+j*sy-.2:ground(u,v)+heightAt(u,v)>y+j*sy-.2||doorBlocks(u,v,.12)){stop=Math.max(.38,j-.28);break}
 }
 cam=[x+sx*stop,y+sy*stop,z+sz*stop];yaw=a;pitch=tilt
}
function sequenceStep(dt){
 const q=sequence,p=player;
 if(!q)return false;
 q.t+=dt;const t=q.t;
 if(q.kind==='drop'){
  const drift=q.slide?easeAt(t,0,q.slide):1;
  p.x=blend(q.from.x,q.u,drift);p.z=blend(q.from.z,q.v,drift);
  const fall=clamp((t-q.slide)/q.duration,0,1);
  const alt=blend(q.alt,q.target,fall*fall);
  p.h=Math.max(0,alt-ground(p.x,p.z));p.a=turnTo(q.from.a,heading,easeAt(t,0,.45));
  if(fall>0&&fall<1)collideStreet(p.x,p.z,p.x,p.z,p.a,fall*22,true);
  const elapsed=t-q.slide-q.duration;
  q.bend=elapsed<0?0:Math.sin(PI*clamp(elapsed/.34,0,1));
  q.spread=1-easeAt(fall,.84,1);
  const settle=easeAt(elapsed,-.31,.34);
  const a=turnTo(q.angle,heading,easeAt(t,0,.48));
  const tilt=blend(blend(q.tilt,-.59,easeAt(t,0,.4)),-.09,settle);
  sequenceCamera(p.x,ground(p.x,p.z)+p.h+1.19-.19*q.bend,p.z,a,tilt,zoom+1.3*Math.sin(PI*fall));
  if(elapsed>=.34){
   p.h=Math.max(0,q.target-ground(p.x,p.z));p.rooftop=p.supported=q.onRoof;
   look=q.onRoof?-.19:-.09;sequence=null;
   if(q.onRoof)toast('Rooftop · Space to jump · 3 to fly',2400);
   if(q.next===1)summonBike()
  }
 }else if(q.kind==='bike'){
  const roll=1-Math.pow(1-clamp(t/.97,0,1),2),mount=easeAt(t,.86,q.duration);
  // Take short steps to meet the bike if movement is held.
  const [u,v]=localXZ(p.x,p.z,q.heading,0,dt*1.15*(pressed('KeyW')-pressed('KeyS')));
  if(t<.81&&!heightAt(u,v)&&!doorBlocks(u,v,.34)&&!vehicleAt(u,v)){p.x=u;p.z=v}
  const [bx,bz]=localXZ(...q.origin,q.angle,q.side*Math.min(1,q.reach*.7),q.reach);
  [q.bx,q.bz]=localXZ(blend(bx,p.x,roll),blend(bz,p.z,roll),q.heading,q.side*.39*roll*(1-mount),0);
  q.a=turnTo(q.angle+PI,q.heading,easeAt(t,.28,.99));
  q.spin=roll*q.reach/.35;q.mount=mount;q.roll=roll;
  const swing=Math.sin(PI*t/q.duration);
  sequenceCamera(p.x,ground(p.x,p.z)+1.04,p.z,q.heading+q.side*(.33*mount+.75*swing),-.19,zoom+1.15*mount+.55*swing);
  if(t>=q.duration){sequence=null;p.a=heading=q.heading;look=-.19;phase=0}
 }else if(q.kind==='bust')bustStep(q);
 else if(q.kind==='scoot')scooterMount(q);
 else if(q.kind==="motor"){motorCamera(q)
 }else{
  const c=q.car,open=easeAt(t,.32,.72),close=easeAt(t,1.94,2.27);
  q.door=open*(1-close);
  const finish=easeAt(t,1.83,2.32);
  const [x,z]=localXZ(c.x,c.z,c.a,-1.22*(1-finish),0);
  sequenceCamera(x,ground(x,z)+1.05,z,c.a+(1.33+.26*easeAt(t,.3,1.35))*(1-finish),-.22,5.3+2*finish);
  if(t>=q.duration){
   formerDriver={c:{...c},age:0};sequence=null;c.brake=false;driveYaw=heading=c.a
  }
 }
 return true
}
function sequenceActors(){
 const q=sequence,p=player,t=q.t;
 const hero=(x,z,a,pose,h=0)=>person(x,z,a,t*9,false,colors[hood],skins[skin],hairs[hair],0,h,false,pose,true);
 if(q.kind==='drop'){
  hero(p.x,p.z,p.a,{crouch:q.bend,spread:q.spread},p.h);return
 }
 if(q.kind==='bike'){
  person(q.bx??p.x,q.bz??p.z,q.a??p.a,q.spin||0,true,ink,ink,ink,0,0,false,{bikeOnly:true});
  const m=q.mount||0;
  hero(p.x,p.z,turnTo(q.heading,q.heading+q.side*.52,Math.sin(PI*t/q.duration)),{mount:m,leg:q.side,reach:easeAt(t,.64,.96)*(1-m),step:dist(q.origin,[p.x,p.z])});
  return
 }
 if(q.kind==='bust')return bustActors(q,hero);
 if(q.kind==='scoot')return scooterMountActors(q,hero);
 if(q.kind==="motor")return motorActors(q,hero);
 const c=q.car,approach=easeAt(t,0,.37),pull=easeAt(t,.71,1.34),enter=easeAt(t,1.38,2.02);
 const [u,v]=localXZ(c.x,c.z,c.a,-1.20-.78*pull,-.23-.15*pull);
 const [x,z]=localXZ(blend(q.old.x,u,approach),blend(q.old.z,v,approach),c.a,1.53*enter,.51*enter);
 const a=turnTo(turnTo(q.old.a,c.a+1.27-1.15*pull,approach),c.a,enter);
 // Track both shoulders through the pull, then release before the driver steps away.
 const grip=easeAt(t,.58,.76)*(1-easeAt(t,1.17,1.39));
 const [tx,tz]=localXZ(c.x,c.z,c.a,-.61-1.58*pull,.02+.31*pull);
 const forward=(tx-x)*Math.sin(a)-(tz-z)*Math.cos(a);
 const lateral=(tx-x)*Math.cos(a)+(tz-z)*Math.sin(a);
 const hand={grip,forward,lateral,height:1.24-.29*(1.45*(1-pull)+.66*Math.sin(PI*pull))};
 if(t<1.99)hero(x,z,a,{hand,reach:(easeAt(t,.22,.54)-easeAt(t,1.18,1.43))+.65*Math.sin(PI*enter),crouch:.62*Math.sin(PI*pull)+1.33*enter,step:approach+enter});
 if(t>.67)driverWalk(c,t);
}
function driverWalk(c,t){
 const pull=easeAt(t,.71,1.34),recover=easeAt(t,1.24,1.68),leave=Math.max(0,t-1.42);
 const [x,z]=localXZ(c.x,c.z,c.a,-.51-1.68*pull-.39*leave,.02+.31*pull+1.33*leave);
 if(heightAt(x,z)||Math.hypot(x-player.x,z-player.z)>75){if(t>2.32)formerDriver=null;return}
 person(x,z,c.a-1.5+recover*1.19,leave*8,false,[.73,.29,.12],skins[c.id%4],hairs[(c.id+2)%4],clamp(leave*4,0,1),0,false,{crouch:1.45*(1-pull)+.66*Math.sin(PI*pull),reach:.5*Math.sin(PI*pull)});

}
function hingedDoor(pt,angle,paint){
 const point=(d,h)=>pt(-.92-d*Math.sin(angle),h,.82-d*Math.cos(angle));
 function sheet(a,b,h,k,color){quad(point(a,h),point(b,h),point(b,k),point(a,k),13,color)}
 sheet(0,1.14,.23,.9,paint);sheet(.04,1.1,.9,1.38,[.165,.25,.31]);
 sheet(0,.055,.89,1.42,paint);sheet(1.085,1.14,.89,1.42,paint);sheet(0,1.14,1.38,1.43,paint);
 sheet(0,1.14,.85,.916,ink);
 const handle=(d,h)=>pt(-.945-d*Math.sin(angle),h,.82-d*Math.cos(angle));
 quad(handle(.82,.72),handle(1.03,.72),handle(1.03,.76),handle(.82,.76),13,shoe)
}

// Motorcycle handoff. The rider steps toward the approaching player, then
// walks forward and away while the player swings a leg over the saddle.
function helmet(x,z,a,color,offset=0,dy=0){
 // A rounded shell with a dark visor across the front.
 const y=ground(x,z)+1.5+dy,rows=[[0,.085,.1],[.02,.12,.14],[.09,.15,.175],[.17,.155,.18],[.24,.138,.165],[.3,.09,.11],[.325,.04,.05],[.33,0,0]];
 smoothRows(rows.map(([h,w,d])=>Array.from({length:16},(_,i)=>{const b=2*PI*(i+.5)/16,[u,v]=localXZ(x,z,a,w*Math.sin(b),.2+offset+d*Math.cos(b));return [u,y+h,v]})),(k,i)=>k>=3&&k<=4&&(i<3||i>11)?ink:color,(k,i)=>k>=3&&k<=4&&(i<3||i>11)?clear:gloss);
}
function startMotor(c,old,occupied){
 const side=(old.x-c.x)*Math.cos(c.a)+(old.z-c.z)*Math.sin(c.a)<0?-1:1;
 sequence={kind:'motor',car:c,side,old,occupied,initialLift:c.lift,t:0,duration:occupied?2.2:1.12};
 c.lean=c.s=player.s=0;
 if(occupied)formerDriver=null
}
function riderExit(c,side,t){
 const pull=easeAt(t,.53,1.13),walk=Math.max(0,t-1.26);
 const [x,z]=localXZ(c.x,c.z,c.a,side*(1.46*pull+.52*walk),.32*pull+1.18*walk);
 return [x,z,c.a+side*(1.24*pull-.82*easeAt(t,1.12,1.54))]
}
function motorCamera(q){
 const c=q.car,finish=easeAt(q.t,q.duration-.65,q.duration);
 c.lift=q.initialLift*(1-easeAt(q.t,0,.36));
 sequenceCamera(c.x,ground(c.x,c.z)+1.14,c.z,c.a-q.side*1.17*(1-finish),-.23,4.55+2.65*finish);
 if(q.t>=q.duration){
  if(q.occupied)formerDriver={c:{...c},age:0,side:q.side};
  sequence=null;driveYaw=heading=c.a
 }
}
function motorActors(q,hero){
 const {car:c,t,side,old,occupied}=q;
 const approach=easeAt(t,0,.4),pull=occupied?easeAt(t,.53,1.13):0;
 const mount=easeAt(t,q.duration-.7,q.duration),returning=easeAt(t,1.12,1.55);
 const [u,v]=localXZ(c.x,c.z,c.a,side*(.77+.84*pull*(1-returning))*(1-mount),-.53*pull*(1-returning));
 const x=blend(old.x,u,approach),z=blend(old.z,v,approach);
 const a=turnTo(old.a,c.a-side*1.34*(1-mount)*(1-.54*pull),approach);
 let hand;
 if(occupied){
  const [rx,rz,ra]=riderExit(c,side,t),bend=.8*Math.sin(PI*pull),walk=easeAt(t,1.26,1.55);
  const pose={mount:1-pull,leg:-side,crouch:bend,spread:.68*Math.sin(PI*pull)};
  const riderStart=batch.length;
  person(rx,rz,ra,(t-1.26)*7,t<.53,ink,skins[1],ink,walk,0,false,t<.53?{motor:true}:pose);
  helmet(rx,rz,ra,paintwork[c.id%paintwork.length],-.19*pull+.15*bend,-.05*pull-.29*bend+.09*Math.sin(PI*pull));
  if(c.lift){
   const s=Math.sin(c.a),b=Math.cos(c.a);
   rotateFall(riderStart,c.x-.71*s,ground(c.x,c.z)+.335,c.z+.71*b,s,-b,-c.lift)
  }
  const dx=rx-x,dz=rz-z;
  hand={grip:easeAt(t,.31,.54)*(1-easeAt(t,.94,1.17)),lateral:dx*Math.cos(a)+dz*Math.sin(a),
   forward:dx*Math.sin(a)-dz*Math.cos(a),height:1.38-.26*bend}
 }
 hero(x,z,a,{hand,leg:side,mount,step:approach+pull+returning,crouch:.51*Math.sin(PI*pull),reach:.45*Math.sin(PI*mount)});
 if(mount>.73)helmet(x,z,a,paintwork[c.id%paintwork.length],0,.09*Math.sin(PI*mount))
}
