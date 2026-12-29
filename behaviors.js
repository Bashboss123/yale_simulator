// What people on the paths decide to do. Everyone walks to class by the campus clock;
// this adds the choices along the way. A person can jump clear of a car, run from a crash,
// help someone up, film it, stop for a friend, rest on a bench, take a call, ride a
// scooter, applaud a flip or keep an eye on a chase. One choice at a time, then back to
// the path where they left it.
const campusEvents=[];
let passers=[];
let cycleBellAt=0;
function campusEvent(kind,x,z,who=null){
 const last=campusEvents.at(-1);if(last&&last.kind===kind&&time-last.t<.5&&Math.hypot(last.x-x,last.z-z)<4)return;
 campusEvents.push({kind,x,z,who,t:time});if(campusEvents.length>8)campusEvents.shift()
}
const recentEvent=(x,z,reach,age,...kinds)=>campusEvents.findLast?.(e=>kinds.includes(e.kind)&&time-e.t<age&&time>=e.t&&Math.hypot(e.x-x,e.z-z)<reach);
const faceTo=(w,x,z)=>Math.atan2(x-w.x,w.z-z);
// Walls and posts hardly change, so each small square is looked up once and kept for a while.
let stepCells=new Map(),stepFresh=0;
const clearStep=(x,z)=>{
 if(Math.abs(time-stepFresh)>20||stepCells.size>4e4){stepCells=new Map();stepFresh=time}
 const i=Math.round(x*8),j=Math.round(z*8),k=i*65536+j;let open=stepCells.get(k);
 if(open===undefined){
  open=footSolid(i/8,j/8)&&!doorBlocks(i/8,j/8,.2)||indoorsAt(i/8,j/8)?0:entrances.some(d=>Math.abs(d.x-x)<4.4&&Math.abs(d.z-z)<4.4)?2:1;stepCells.set(k,open)
 }
 return open>0&&!(open===2&&doorBlocks(x,z,.2))&&!carsNear(x,z)&&!Number.isFinite(supportAt(x,z))
};
// Only the few vehicles close to the player are worth a closer look, listed once a moment.
let carList=[],carListAt=-1;
function carsNear(x,z){
 if(Math.abs(x-player.x)>60||Math.abs(z-player.z)>60)return false;
 if(carListAt!==time){carListAt=time;carList=[];for(const l of [fleet,shuttleBuses,riders,ypd.cars])for(const c of l)if(Math.abs(c.x-player.x)<74&&Math.abs(c.z-player.z)<74)carList.push(c)}
 return carList.some(c=>Math.abs(c.x-x)<9&&Math.abs(c.z-z)<9)&&!!vehicleAt(x,z)
}
// Walk straight to a spot. True on arrival, or when something is in the way for too long.
function stepToward(w,a,x,z,speed,dt){
 const dx=x-w.x,dz=z-w.z,d=Math.hypot(dx,dz);if(d<.07)return true;
 const step=Math.min(d,speed*dt);w.face=footTurn(w.face,Math.atan2(dx,-dz),dt);
 let u=dx/d,v=dz/d;
 if(!clearStep(w.x+u*.3,w.z+v*.3)&&d>.45){
  // Feel for a way past on either side.
  const side=[.7,-.7,1.3,-1.3].find(t=>clearStep(w.x+.4*(u*Math.cos(t)-v*Math.sin(t)),w.z+.4*(v*Math.cos(t)+u*Math.sin(t))));
  a.stuck=(a.stuck||0)+dt;if(side===undefined||a.stuck>2.5)return true;
  [u,v]=[u*Math.cos(side)-v*Math.sin(side),v*Math.cos(side)+u*Math.sin(side)]
 }
 w.x+=u*step;w.z+=v*step;a.go=speed;w.trip.cycle+=step*3.72;return false
}
const startAct=(w,kind,o={})=>{w.act={kind,t:0,go:0,...o};w.halted=false;return true};
const lineAct=(w,words)=>{w.words={text:words,until:time+2.6}};
const pick1=(list,n)=>list[Math.abs(n)%list.length];
// Back to the path after an excursion.
function actDone(w){
 if(w.act?.seat)w.act.seat.taken=null;
 w.rested=time+25+(w.trip.id%9)*6;startAct(w,'back')
}
const acts={
 back(w,a,dt){
  if(a.t>18||stepToward(w,a,w.px,w.pz,1.5,dt)){if(Math.hypot(w.x-w.px,w.z-w.pz)<1.2||w.distance>400){w.act=null;w.ox=w.x-w.px;w.oz=w.z-w.pz}else if(a.t>18)w.act=null}
 },
 // Out of the way of whatever is coming, then a word about it.
 dodge(w,a,dt){
  a.go=0;
  if(a.t<.62){
   const k=dt*4.2*(1-a.t/.8),x=w.x+a.x*k,z=w.z+a.z*k;if(clearStep(x,z)){w.x=x;w.z=z}
   w.face=footTurn(w.face,Math.atan2(a.x,-a.z),dt);w.trip.cycle+=k*4;a.go=3.6
  }else{w.face=footTurn(w.face,faceTo(w,player.x,player.z),dt);if(a.t>(a.cross?2.9:1.2))actDone(w)}
 },
 run(w,a,dt){
  if(a.t<a.long){
   a.go=0;if(stepToward(w,a,a.x,a.z,4.3,dt))a.long=a.t
  }else{a.go=0;w.face=footTurn(w.face,faceTo(w,a.fx,a.fz),dt);if(a.t>a.long+3.4)actDone(w)}
 },
 // Stop, get the phone out and record.
 film(w,a,dt){a.go=0;const e=a.who||a;w.face=footTurn(w.face,faceTo(w,e.x,e.z),dt);if(a.t>6.5)actDone(w)},
 // Hurry over to somebody on the ground and stay until they are up.
 help(w,a,dt){
  const q=a.who;a.go=0;
  if(!q.hit&&a.t>1.6||a.t>13){if(a.near&&!a.said){a.said=true;a.t=11.2;lineAct(w,'Glad you’re okay.')}else if(a.t>12.6||!a.near)actDone(w);return}
  if(!a.near){if(stepToward(w,a,q.x-.8*Math.sin(faceTo(w,q.x,q.z)),q.z+.8*Math.cos(faceTo(w,q.x,q.z)),3.4,dt)){a.near=true;lineAct(w,pick1(['Are you okay?','Let me help you up.','Take your time.'],w.trip.id))}}
  else w.face=footTurn(w.face,faceTo(w,q.x,q.z),dt)
 },
 clap(w,a,dt){a.go=0;w.face=footTurn(w.face,faceTo(w,player.x,player.z),dt);if(a.t>3)actDone(w)},
 // Two friends who cross paths stop, greet, talk and part.
 meet(w,a,dt){
  const q=a.with;a.go=0;
  if(q.act?.with!==w||q.hit||w.hit||a.t>a.long){if(q.act?.with===w&&!q.hit){lineAct(w,pick1(['See you at dinner!','Good luck on the midterm!','Text me later!'],w.trip.id));actDone(q)}actDone(w);return}
  w.face=footTurn(w.face,faceTo(w,q.x,q.z),dt);
  const d=Math.hypot(q.x-w.x,q.z-w.z);if(d>.95)stepToward(w,a,q.x,q.z,1.3,dt)
 },
 bench(w,a,dt){
  const b=a.seat;
  if(!a.sat){a.go=0;
   if(b===resting||b.piece?.broken||a.t>18)return actDone(w);
   if(stepToward(w,a,b.x-b.s*a.front+b.c*a.off,b.z+b.c*a.front+b.s*a.off,1.25,dt)){if(Math.hypot(w.x-b.x,w.z-b.z)>1.5)return actDone(w);a.sat=a.t;a.sx=w.x;a.sz=w.z}return}
  a.go=0;const k=easeAt(a.t,a.sat,a.sat+.7),up=easeAt(a.t,a.long-.7,a.long),on=k*(1-up);
  w.x=b.x-b.s*a.front*(1-on)+b.c*a.off;w.z=b.z+b.c*a.front*(1-on)+b.s*a.off;const near=clamp((a.t-a.sat)/.45,0,1);if(near<1&&a.sx!==undefined){w.x=blend(a.sx,w.x,near);w.z=blend(a.sz,w.z,near)}a.down=on;
  w.face=footTurn(w.face,Math.atan2(-b.s*Math.sign(a.front),-b.c*Math.sign(a.front)),dt);
  if(b.piece?.broken||a.t>a.long)actDone(w)
 },
 // Pace up and down with the phone at one ear.
 call(w,a,dt){
  const s=Math.sin(a.dir),c=-Math.cos(a.dir),leg=Math.floor(a.t/3.2)%2?-1:1,rest=a.t%3.2>2.3;a.go=0;
  if(!rest){const x=w.x+s*leg*.75*dt,z=w.z+c*leg*.75*dt;if(clearStep(x+s*leg*.3,z+c*leg*.3)){w.x=x;w.z=z;a.go=.8;w.trip.cycle+=.75*dt*3.72}w.face=footTurn(w.face,Math.atan2(s*leg,-c*leg),dt)}
  if(a.t>a.long)actDone(w)
 },
 // A visitor turns the map around, looks up, then picks a way.
 lost(w,a,dt){a.go=0;const look=Math.floor(a.t/2.4)%2;w.face=footTurn(w.face,a.dir+(look?1.15*Math.sin(Math.floor(a.t/2.4)*2.3):0),dt);if(a.t>a.long)actDone(w)},
 watch(w,a,dt){a.go=0;w.face=footTurn(w.face,faceTo(w,player.x,player.z),dt);if(a.t>3.6||Math.hypot(w.x-player.x,w.z-player.z)>32)actDone(w)},
 tie(w,a){a.go=0;if(a.t>3.6)actDone(w)},
 fetch(w,a,dt){
  const s=a.scooter;a.go=0;
  if(s===scoot||s.slide||s.used!==w||a.t>20){s.used=null;a.scooter=null;return actDone(w)}
  if(stepToward(w,a,s.x,s.z,1.6,dt)){if(Math.hypot(w.x-s.x,w.z-s.z)>.5){s.used=null;a.scooter=null;return actDone(w)}w.ride={s,left:90+(w.trip.id%8)*25};s.gone=true;a.scooter=null;w.face=s.a;startAct(w,'back')}
 }
};
// Something urgent right now? Otherwise, now and then, something they feel like doing.
function urgentAct(w){
 const n=w.trip.id,count=w.trip.count,wheels=driving||mode===1,speed=Math.abs(player.s);
 const dx=w.x-player.x,dz=w.z-player.z,d=Math.hypot(dx,dz);
 if(wheels&&speed>2.6&&d<26&&!w.ride){
  const s=Math.sin(player.a),c=-Math.cos(player.a),k=Math.sign(player.s)||1,ahead=(dx*s+dz*c)*k,side=dx*-c+dz*s;
  // Bikes ring and people step aside. With cars some look up too late.
  if(ahead>0&&ahead<speed*(driving?1.05:1.5)+1&&Math.abs(side)<(driving?1.75:1.05)){
   if(!driving&&time>cycleBellAt){cycleBellAt=time+4;if(ambientOn)ambientMix?.bell?.()}
   if(w.saw!==count||!driving){
    w.saw=count;
    if(!driving||(n+count)%5<2){const q=side<0?-1:1;if((n+count)%3===0&&driving)lineAct(w,pick1(['Whoa!','Watch the road!','Slow down!'],n));return startAct(w,'dodge',{x:-c*q,z:s*q,cross:!!driving})}
   }
  }
 }
 const hit=recentEvent(w.x,w.z,24,1.6,'hit','crash');
 if(hit&&hit.who!==w&&w.heard!==hit.t){
  w.heard=hit.t;const mood=(n+Math.floor(hit.t))%6;
  const helped=hit.who&&walkers.some(q=>q.act?.who===hit.who&&q.act.kind==='help');
  if(hit.who&&!helped&&mood!==2&&Math.hypot(hit.x-w.x,hit.z-w.z)<15)return startAct(w,'help',{who:hit.who});
  if(mood<3){
   const a=Math.atan2(w.x-hit.x,hit.z-w.z)+(mood-1)*.5;return startAct(w,'run',{x:w.x+11*Math.sin(a),z:w.z-11*Math.cos(a),fx:hit.x,fz:hit.z,long:2.6})
  }
  if(mood<5)return startAct(w,'film',{x:hit.x,z:hit.z,who:hit.who})
 }
 const flip=recentEvent(w.x,w.z,13,1.2,'flip');
 if(flip&&w.heard!==flip.t){w.heard=flip.t;if(n%4){if(n%4===1)lineAct(w,pick1(['Nice!','Ten out of ten!','Do it again!'],n+Math.floor(time)));return startAct(w,'clap')}}
 return false
}
function noticeAct(w,dt){
 const n=w.trip.id,d=Math.sqrt(w.distance);
 if(w.ride||w.halted||weather===2||w.trip.wait>0)return false;
 if(ypd.level>1&&d<20&&n%3===0&&!(w.watched>time)){w.watched=time+16;return startAct(w,'watch')}
 // Everything below is by choice, looked at about twice a second.
 w.mull=(w.mull||0)-dt;if(w.mull>0||w.rested>time)return false;w.mull=.45+(n%5)*.05;
 const chance=Math.random(),run=streetGap(w.x,w.z)<.3;if(run)return false;
 for(const q of passers)if(q!==w&&q.trip&&!q.act&&!q.hit&&!q.ride&&!q.halted&&!(q.rested>time)&&(q.trip.id+n)%3===0&&Math.hypot(q.x-w.x,q.z-w.z)<2.6){
  const long=6+(n+q.trip.id)%7;lineAct(w,pick1(['Hey, you!','There you are!','Long time!'],n));startAct(q,'meet',{with:w,long});return startAct(w,'meet',{with:q,long})
 }
 if(chance<.06)for(const b of seats){
  if(Math.abs(b.x-w.x)>13||Math.abs(b.z-w.z)>13||b.taken||b===resting||b.w<1.3||b.w>2.6)continue;
  const front=-.62;if(Math.abs(b.y-ground(w.x,w.z))>.7||!clearStep(b.x-b.s*front,b.z+b.c*front))continue;
  b.taken=w;return startAct(w,'bench',{seat:b,front,off:n%2?.42:-.42,long:16+n%20})
 }
 if(chance>.965)for(const s of nearScooters){
  if(s===scoot||s.used||s.gone||s.slide||s.tip||Math.hypot(s.x-w.x,s.z-w.z)>22||scooterStands.some(q=>q.busy>time&&Math.hypot(q.x-s.x,q.z-s.z)<9))continue;
  const q=scooterStands.find(q=>Math.hypot(q.x-s.x,q.z-s.z)<9);if(q)q.busy=time+35;
  s.used=w;return startAct(w,'fetch',{scooter:s})
 }
 if(chance>.062&&chance<.065)return startAct(w,'call',{dir:w.face,long:11+n%9});
 if(chance>.07&&chance<.075)return startAct(w,'lost',{dir:w.face,long:8});
 if(chance>.076&&chance<.08)return startAct(w,'tie');
 return false
}
const casualActs=new Set(['back','meet','call','lost','watch','tie','fetch','clap']);
// True while a person is busy with something other than walking their route.
function mindStep(w,dt){
 if(!w.trip||w.px===undefined)return false;
 if(w.distance>70*70&&w.act){if(w.act.seat)w.act.seat.taken=null;if(w.act.scooter)w.act.scooter.used=null;w.act=null;return false}
 if(w.distance<55*55&&(!w.act||casualActs.has(w.act.kind))){
  const was=w.act;
  if(urgentAct(w)){if(was?.seat)was.seat.taken=null;if(was?.scooter)was.scooter.used=null}
  else if(!was)noticeAct(w,dt)
 }
 if(!w.act)return false;
 w.act.t+=dt;acts[w.act.kind](w,w.act,dt);
 if(w.act&&w.distance<50*50&&!w.act.go&&['meet','call','lost','watch','film','clap','tie'].includes(w.act.kind))footNudge(w,dt);
 if(w.act&&w.distance<50*50&&!w.act.sat&&w.act.kind!=='help')footPart(w,dt);
 return !!w.act
}
// One step of an ordinary walk, starting from the path rather than from beside it.
function routineStep(w,map,dt){
 const {x,z,face}=w,first=w.px===undefined;if(!first){w.x=w.px;w.z=w.pz}
 studentStep(w,map,dt);if(w.trip.lost){w.distance=Infinity;return}
 const idle=w.face;strollAside(w,dt);const X=w.x,Z=w.z;
 // Out of sight there is no need for care.
 if(first||x===undefined||w.idle){w.gap=0;w.pace=0;return}
 w.x=x;w.z=z;w.face=face??idle;
 footMove(w,X,Z,w.trip.speed*(w.ride?3.1:1)*1.45,dt,idle);
 w.gap=Math.max(0,Math.hypot(X-w.x,Z-w.z)-.6)
}
// Whoever gets knocked down lets go of what they were doing.
function dropAct(w){
 if(w.act){if(w.act.seat)w.act.seat.taken=null;if(w.act.scooter)w.act.scooter.used=null;w.act=null}
 if(w.ride){const s=w.ride.s;Object.assign(s,{x:w.x,z:w.z,a:w.face||0,gone:false,used:null,lean:0});w.ride=null;knockScooter(s,Math.cos(s.a),Math.sin(s.a),4);scooterLook=0}
}
// Keep to the right, give way to people and to the player, and ease around corners.
function strollAside(w,dt){
 const s=Math.sin(w.course),c=-Math.cos(w.course);w.px=w.x;w.pz=w.z;
 if(w.ride){
  const r=w.ride;r.left-=w.trip.speed*3.1*dt;
  if(w.trip.wait>0)w.trip.wait=0;
  if(r.left<=0&&streetGap(w.x,w.z)>.6||r.s.slide){Object.assign(r.s,{x:w.x+(w.ox||0),z:w.z+(w.oz||0),a:w.face,gone:false,used:null,lean:.085});w.ride=null;scooterLook=0}
 }
 // Looked at eight times a second, and only for people close enough to watch.
 if(w.distance>50*50){w.lx=w.lz=0}
 else if(!(w.aim>time)){
  w.aim=time+.12;
  if(w.trip.wait>1&&!w.halted){const s=footPause(w);w.lx=s.x-w.x;w.lz=s.z-w.z}else{
  let lane=.34+(w.trip.id%5)*.06;
  for(const q of passers){
   if(q===w)continue;const dx=q.x-w.x,dz=q.z-w.z,f=dx*s+dz*c;if(f<.1||f>2.4)continue;
   const r=-dx*c+dz*s;if(Math.abs(r-lane)<.62)lane+=r-lane>0?-.42:.42
  }
  if(mode<2){const dx=player.x-w.x,dz=player.z-w.z,f=dx*s+dz*c,r=-dx*c+dz*s;if(f>-.3&&f<3&&Math.abs(r-lane)<.75)lane+=r-lane>0?-.7:.7}
  lane=clamp(lane,-.95,1.05);
  let X=-c*lane,Z=s*lane;if(!clearStep(w.x+X,w.z+Z)||streetGap(w.x,w.z)>0&&streetGap(w.x+X,w.z+Z)<.1)X=Z=0;
   w.lx=X;w.lz=Z}
 }
 const k=1-Math.exp(-2.6*dt);w.ox=blend(w.ox||0,w.lx||0,k);w.oz=blend(w.oz||0,w.lz||0,k);
 w.x+=w.ox;w.z+=w.oz
}
// Paths near the player stay as busy as a campus at midday: somebody far out of sight
// starts their next walk from around a corner instead.
let recruitAt=0;
function recruit(map){
 if(time<recruitAt||map.late||mode===2)return;recruitAt=time+.35;
 let near=0,spare=null;
 for(const w of walkers){if(w.distance<60*60)near++;else if(w.trip&&!w.act&&!w.hit&&!w.ride&&(!(w.distance<130*130)))spare??=w}
 if(near>=(weather===2?6:campusSky?.night>.6?7:14)||!spare)return;
 const first=[...map.nodes.values()],k=Math.floor(Math.random()*first.length);
 for(let i=0;i<first.length;i++){
  const n=first[(k+i)%first.length],dx=n.p[0]-player.x,dz=n.p[1]-player.z,d=dx*dx+dz*dz;
  if(d<38*38||d>72*72||!n.links.length||dx*dir[0]+dz*dir[2]>.35*Math.sqrt(d)&&d<62*62||heightAt(...n.p)||nearPeople.some(q=>Math.hypot(q.x-n.p[0],q.z-n.p[1])<4))continue;
  const next=n.links.reduce((a,b)=>Math.hypot(a.p[0]-player.x,a.p[1]-player.z)<Math.hypot(b.p[0]-player.x,b.p[1]-player.z)?a:b),t=spare.trip,way=footWay(n,next);
  if(!way)continue;
  if(Math.hypot(next.p[0]-player.x,next.p[1]-player.z)**2>d)continue;
  // Head past the player's part of campus first, then on to class.
  let goal=t.goal,best=Infinity;for(const s of sites)if(s){const q=Math.hypot(s[4]-player.x,s[5]-player.z);if(q<best&&q>12){best=q;goal=s}}
  Object.assign(t,{a:n,b:way.end||next,way,lost:false,stand:null,left:way.len,len:way.len,wait:0,goal});
  Object.assign(spare,{px:undefined,gap:0,pace:0,vx:0,vz:0,lag:0,mate:null,ox:0,oz:0,lx:0,lz:0,words:null,x:n.p[0],z:n.p[1],distance:d,idle:0,rested:time+Math.random()*6});return
 }
}
// How each choice looks. Returns the pose, whether the legs move, and what is in hand.
function actLook(w){
 if(w.ride)return {pose:{scoot:true,hands:scooterPose().hands},lift:scooterDeck,ride:true,moving:0};
 const a=w.act,t=a.t,beat=Math.sin(time*2.7+w.trip.id),pose={},q={pose,moving:a.go>.1?Math.min(1.15,.75+a.go*.1):0};
 if(a.go>3)pose.run=true;
 if(a.kind==='dodge'){if(t<.7){pose.spread=.8;pose.easy=false;pose.face='shock'}else if(a.cross){pose.face='squint';pose.hands=[null,[.3,1.55+.12*Math.sin(time*13),.2]]}else pose.smile=true}
 else if(a.kind==='run'){pose.face='shock';if(t>a.long)pose.hands=[[-.1,1.38,.17],[.1,1.38,.17]]}
 else if(a.kind==='film'){pose.busy=true;pose.hands=[[-.06,1.47,.38],[.07,1.47,.38]];q.phone=[0,1.5,.43,1];pose.face='curious'}
 else if(a.kind==='help'&&a.near){pose.crouch=a.who.hit?.9:.1;pose.hands=[[-.18,.95,.45],[.18,.95,.45]];pose.easy=false;pose.face='sad'}
 else if(a.kind==='clap'){const k=.075+.075*Math.abs(Math.sin(time*9+w.trip.id));pose.hands=[[-k,1.22,.32],[k,1.22,.32]];pose.smile=true}
 else if(a.kind==='meet'){
  const lead=w.trip.id>a.with.trip.id,near=Math.hypot(a.with.x-w.x,a.with.z-w.z)<1.15;pose.smile=true;
  if(!near||t<1.1)pose.hands=[null,[.36+.07*Math.sin(time*9),1.62,.12]];
  else if(t<2.3)pose.hands=(w.trip.id+a.with.trip.id)%2?[null,[.06,1.12,.46]]:[[-.24,1.28,.38],[.24,1.28,.38]];
  else if(t>a.long-1.2)pose.hands=[null,[.36+.07*Math.sin(time*9),1.6,.12]];
  else{const mine=Math.floor(t/2.6)%2===+lead;pose.talk=mine;pose.nod=mine?.03*beat:.06*Math.max(0,beat);if(mine)pose.hands=[[-.21,1.07+.12*Math.abs(beat),.3],[.2,1.1+.12*Math.abs(Math.cos(time*2.3)),.3]]}
 }
 else if(a.kind==='bench'){if(a.down>.02){pose.sit=blend(.777,a.seat.h,a.down);pose.busy=true;if(a.down>.9){if(w.trip.id%3){pose.hands=[[-.06,.72,.34],[.08,.72,.34]];pose.nod=.38;q.phone=[.02,.75,.4,0]}else{pose.gaze=.6*Math.sin(time*.4+w.trip.id);pose.smile=true}}}}
 else if(a.kind==='call'){pose.hands=[beat>.2?[-.25,1.15+.06*beat,.28]:null,[.15,1.56,.05]];pose.talk=Math.sin(time*.9+w.trip.id)>-.3;q.phone=[.155,1.57,.045,2]}
 else if(a.kind==='lost'){const look=Math.floor(t/2.4)%2;pose.hands=[[-.1,1.2,.33],[.1,1.2,.33]];pose.nod=look?-.08:.32;pose.face='think';q.map=true}
 else if(a.kind==='watch'){pose.face='curious';if(w.trip.id%2)pose.hands=[null,[.2,1.42,.42]]}
 else if(a.kind==='tie'){pose.easy=false;pose.crouch=1.5*Math.min(1,t*2.4,(3.6-t)*2.4);pose.hands=[[-.05,.32,.36],[.09,.32,.36]];pose.busy=true}
 return q
}
function actThings(w,q){
 if(Math.hypot(w.x-cam[0],w.z-cam[2])>35)return;
 const pt=lifePoint(w.x,w.z,w.face);
 if(q.phone){const [r,h,f,k]=q.phone;lifeBox(pt,w.face,r,h,f,k===1?.15:k===2?.014:.072,k===2?.07:k===1?.012:.13,k===0?.01:k===1?.075:.14,[.08,.085,.095])}
 if(q.map){const y=1.2;quad(pt(-.22,y,.22),pt(.22,y,.22),pt(.22,y+.13,.46),pt(-.22,y+.13,.46),13,[.93,.92,.84]);quad(pt(-.16,y+.03,.255),pt(.02,y+.03,.255),pt(.02,y+.11,.4),pt(-.16,y+.11,.4),13,[.42,.62,.4])}
}
// Short remarks over the heads of people close by.
function wordTags(){
 if(below||inBass||sciAway||!started)return '';
 let out='',n=0;
 for(const w of nearPeople){
  if(!w.words||w.words.until<time||w.hit||n>1||w.distance>18*18)continue;
  const p=[w.x-cam[0],ground(w.x,w.z)+2.1-cam[1],w.z-cam[2]],d=dot3(p,dir);if(d<1)continue;
  const x=innerWidth*.5*(1+dot3(p,side)/(d*aspect*fov)),y=innerHeight*.5*(1-dot3(p,up)/(d*fov));
  if(x<70||x>innerWidth-70||y<70||y>innerHeight*.75)continue;
  n++;out+='<div class="reaction" style="left:'+x.toFixed(1)+'px;top:'+(y-22).toFixed(1)+'px">'+w.words.text+'</div>'
 }
 return out
}
