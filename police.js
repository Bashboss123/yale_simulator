// Yale Police. Patrol cars share the road graph, but never become selectable rides.
// Pursuit uses sightings, not continuous GPS tracking. Keep the hunt save independent.
const arrestSeconds=.28;
const ypd={cars:[],level:0,siren:0,seen:false,scan:0,lost:0,hold:0,clock:0,delay:0,last:{},dispatch:0};
const ypdNavy=[.045,.114,.233],ypdGold=[1,.75,.27];
const crimeTitles={collision:'Vehicle collision',theft:'Carjacking',burglary:'Motor vehicle burglary',motor:'Motorcycle theft',hit:'Pedestrian struck',damage:'Property damage'};
function dismissAlert(){
 $('yaleAlert').hidden=true;ypd.noticeUntil=0
}
$('alertDismiss').onclick=dismissAlert;
function yaleNotice(title,body,clear=false){
 const card=$('yaleAlert');
 card.classList.toggle('clear',clear);
 $('alertTime').textContent=(campusSky?.label||eastern.format(new Date()))+' ET';
 $('alertSubject').textContent=title;
 $('alertBody').textContent=body;
 card.hidden=false;ypd.noticeUntil=ypd.clock+(clear?6:8)
}
function incidentArea(){
 let best=Infinity,area='campus';
 for(const [name,,,,x,z] of sites){
  const gap=Math.hypot(player.x-x,player.z-z);
  if(gap<best){best=gap;area=name}
 }
 return best<240?'near '+area:'in the campus area'
}
function policeReport(type){
 if(!started||menu||duel)return;
 const p=ypd,was=p.level;
 if(p.clock<(p.last[type]||0))return;
 p.last[type]=p.clock+(type==='damage'?1.45:.65);
 p.level=Math.min(5,p.level+(type==='hit'?2:1));
 p.x=player.x;p.z=player.z;p.lost=0;p.seen=true;p.scan=0;
 if(!was){
  p.delay=.45;p.dispatch=0;p.hold=0;
  // Free a dispatch slot when both routine patrols have already passed the incident.
  p.cars=p.cars.filter(c=>Math.hypot(c.x-p.x,c.z-p.z)<52)
 }
 const area=incidentArea();
 if(!was||p.incident!==type||p.area!==area||p.clock>=p.noticeUntil){
  p.area=area;p.incident=type;
  yaleNotice(crimeTitles[type]+' reported','Yale Police are responding to a report '+area+'. Avoid the area while officers investigate.')
 }
}
// The routine patrols of a friend nearby are enough for both.
const sharedPatrols=()=>following()&&friendPatrols.filter(c=>!c.hot&&Math.hypot(c.x-player.x,c.z-player.z)<190).length>0;
function policeUnit(i){
 const p=ypd,x=p.level?p.x:player.x,z=p.level?p.z:player.z;
 let best=Infinity,choice;
 for(const e of roadEdges){
  if(e.len<9||!e.next.length)continue;
  const raw=(x-e.p[0])*e.dx+(z-e.p[1])*e.dz;
  const t=clamp(raw-(p.level?39+i*8:60+i*32),3,e.len-3);
  const [u,v]=lanePoint(e,t),d=Math.hypot(u-x,v-z);
  if(d<27||d>185||p.cars.some(c=>Math.hypot(c.x-u,c.z-v)<20))continue;
  const score=Math.abs(d-(p.level?39+i*8:60+i*32))+d-(raw-t);
  if(score>=best||heightAt(u,v)||vehicleAt(u,v))continue;
  best=score;choice={ypd:true,id:i,e,t,x:u,z:v,a:Math.atan2(e.dx,-e.dz),paint:[.89,.925,.97],s:6,brake:false}
 }
 return choice
}
function policeSight(o){
 const dx=player.x-o.x,dz=player.z-o.z,d=Math.hypot(dx,dz);
 if(d>49+ypd.level*5)return false;
 const n=Math.ceil(d/(d<8?.38:1.3));
 for(let i=1;i<n;i++){
  const x=o.x+dx*i/n,z=o.z+dz*i/n;
  if(heightAt(x,z)>1.1||doorBlocks(x,z,.52))return false
 }
 return true
}
// An officer on foot: around walls when the straight way is blocked, spread out around the
// suspect, and back to the cruiser when the suspect drives off or the call is over.
function officerStep(c,o,dt){
 const p=ypd,far=Math.hypot(p.x-o.x,p.z-o.z),door=localXZ(c.x,c.z,c.a,-1.5,.25);
 o.back=!p.level||(o.back?far>26:far>38);
 let X=door[0],Z=door[1];
 if(!o.back){const b=c.id*2.4+Math.atan2(c.x-p.x,p.z-c.z)*.3,r=far<9?(driving?1.75:.98):0;X=p.x+r*Math.sin(b);Z=p.z-r*Math.cos(b)}
 const gap=Math.hypot(X-o.x,Z-o.z);
 if(o.back&&(gap<.75||!p.level&&(o.late=(o.late||0)+dt)>25&&Math.hypot(o.x-player.x,o.z-player.z)>40)){
  // In again, and on to the nearest street.
  c.officer=null;policeRejoin(c);return
 }
 o.moving=false;if(gap<.12)return;
 // Every second, see whether that got anywhere. If not, find a way along the paths.
 if(!(o.check>p.clock)){
  if(o.way&&(o.way.length<1||far<30&&policeClear(o,X,Z)))o.way=null;
  if(!o.way&&o.last-gap<.8&&gap>2.5&&!(o.asked>p.clock)){
   o.asked=p.clock+3;const near=gap<26&&footDetour([o.x,o.z],[X,Z],.24);
   o.way=near?near.slice(1).map(q=>({x:q[0],z:q[1]})):shortWalk(pathNodeBy(o.x,o.z),pathNodeBy(X,Z)).toReversed()
  }
  o.check=p.clock+1;o.last=gap
 }
 while(o.way?.length&&Math.hypot(o.way[0].x-o.x,o.way[0].z-o.z)<.7)o.way.shift();
 const to=o.way?.[0]||{x:X,z:Z},a=Math.atan2(to.x-o.x,o.z-to.z),step=Math.min(Math.hypot(to.x-o.x,to.z-o.z),dt*(p.level?4.15+p.level*.37:1.9));
 for(const da of [0,.78,-.78,1.52,-1.52]){
  const x=o.x+step*Math.sin(a+da),z=o.z-step*Math.cos(a+da);
  if(heightAt(x,z)||doorBlocks(x,z,.21)||vehicleAt(x,z)&&!vehicleAt(o.x,o.z))continue;
  o.x=x;o.z=z;o.a=footTurn(o.a,a+da,dt*2);o.step+=step*2.65;o.moving=step>dt*.2;break
 }
 for(const d of p.cars){
  const q=d.officer;if(!q||q===o||q.hit)continue;
  let u=o.x-q.x,v=o.z-q.z,r=Math.hypot(u,v);if(r>.75)continue;if(r<.02){u=Math.cos(c.id);v=Math.sin(c.id);r=1}
  const k=Math.min(.75-Math.min(r,.75)+.01,dt*2.5),x=o.x+u/r*k,z=o.z+v/r*k;if(!heightAt(x,z)&&!doorBlocks(x,z,.21)){o.x=x;o.z=z}
 }
 if(!o.moving&&!o.back)o.a=footTurn(o.a,Math.atan2(p.x-o.x,o.z-p.z),dt)
}
const policeClear=(o,x,z)=>{const d=Math.hypot(x-o.x,z-o.z),n=Math.ceil(d/.4);for(let i=1;i<n;i++){const u=blend(o.x,x,i/n),v=blend(o.z,z,i/n);if(heightAt(u,v)||doorBlocks(u,v,.21))return false}return true};
// Back to the closest lane, driven rather than snapped.
function policeRejoin(c){
 let best=Infinity;
 for(const e of roadEdges){
  if(!e.next.length||e.len<6)continue;const t=clamp((c.x-e.p[0])*e.dx+(c.z-e.p[1])*e.dz,1,e.len-1),[x,z]=lanePoint(e,t),d=Math.hypot(x-c.x,z-c.z)+3*(1-Math.sin(c.a)*e.dx+Math.cos(c.a)*e.dz);
  if(d<best){best=d;c.e=e;c.t=t}
 }
 c.free=c.stuck=false;c.shift=0;c.rejoin=true;c.calm=ypd.clock+4
}
function policeCruise(c,dt){
 const p=ypd,ax=p.x-c.x,az=p.z-c.z,d=Math.hypot(ax,az);
 if(c.officer||p.level&&(c.stuck&&d<34||d<(driving?8:22)&&Math.abs(player.s)<6)){
  c.s=0;c.brake=true;
  if(!c.officer){
   const [x,z]=clearPoint(...localXZ(c.x,c.z,c.a,-1.28,.25));
   c.officer={x,z,a:c.a,step:0}
  }
  const o=c.officer;
  // Struck by a car: down for a moment, then back up and after the driver.
  if(o.hit){o.moving=false;advancePerson(o,dt);o.a=o.face;return}
  officerStep(c,o,dt);return
 }
 if(c.stuck||c.free&&!p.level)policeRejoin(c);
 if(c.rejoin){
  const [x,z]=lanePoint(c.e,c.t),u=x-c.x,v=z-c.z,r=Math.hypot(u,v);
  if(r<.25)c.rejoin=false;
  else{
   // Curve into the lane while rolling along it.
   c.s=Math.min(6,(c.s||0)+dt*4);const along=c.e.len-c.t>c.s*dt+2?c.s*dt:0;c.t+=along;
   const k=Math.min(1,dt*Math.max(2.2,c.s*.8)/r),X=c.x+u*k+c.e.dx*along,Z=c.z+v*k+c.e.dz*along;
   c.a+=clamp(Math.atan2(Math.sin(Math.atan2(X-c.x,c.z-Z)-c.a),Math.cos(Math.atan2(X-c.x,c.z-Z)-c.a)),-dt*2.6,dt*2.6);c.x=X;c.z=Z;c.brake=false;return
  }
 }
 const e=c.e;
 const run=p.level&&c.visible&&!c.stuck&&!(c.calm>p.clock);
 let a=Math.atan2(e.dx,-e.dz);
 if(run||c.free)a=Math.atan2(ax,-az);
 const turn=Math.atan2(Math.sin(a-c.a),Math.cos(a-c.a));
 c.a+=clamp(turn,-dt*3.9,dt*3.9);
 let target=p.level?Math.min(13+p.level*2.65,Math.max(0,(d-4)*1.6)):Math.min(patrolPace(c,7),Math.max(0,(redAhead(e,c.t??0,null,c.s)-.4)*.95));
 const folk=folkAhead(c,dt);if(folk<Infinity)target=Math.min(target,c.manners>7?1.1:slowFor(folk-5.4,0,p.level?7:3.4));
 c.s+=clamp(target-c.s,-dt*17,dt*7);
 c.brake=c.s>target+1;
 if(run||c.free){
  c.free=true;
  if(!p.level||d<4||c.stuck){c.s=0;c.brake=true;return}
  const x=c.x+Math.sin(c.a)*dt*c.s,z=c.z-Math.cos(c.a)*dt*c.s;
  // Do not let cruisers cut through walls, gates or the corners of buildings.
  for(const r of [-.85,.85]){
   const [u,v]=localXZ(x,z,c.a,r,2);
   if(heightAt(u,v)||doorBlocks(u,v,.18)){c.stuck=true;c.s=0;return}
  }
  c.x=x;c.z=z;patrolKnocks(c);return
 }
 c.t+=dt*c.s;
 if(c.t>e.len){
  if(!e.next.length){c.t=e.len;c.s=0;return}
  let next=e.next[(c.id+Math.floor(p.clock/8))%e.next.length];
  if(p.level)for(const n of e.next)if(n.dx*ax+n.dz*az>next.dx*ax+next.dz*az)next=n;
  c.t-=e.len;c.e=next
 }
 // Move over a little for cars parked at the curb, or the two would touch.
 const s=Math.sin(c.a),b=Math.cos(c.a),beside=fleet.some(o=>{
  if(!o.parked)return false;
  const dx=o.x-c.x,dz=o.z-c.z,d=dx*s-dz*b,right=dx*b+dz*s;return d>-7&&d<14&&right>.6&&right<2.7
 });
 c.shift=(c.shift||0)+clamp((beside?.6:0)-(c.shift||0),-dt*.7,dt*.7);
 const [x,z]=lanePoint(c.e,c.t,c.e.offset-c.shift),k=1-Math.exp(-dt*13);
 c.x+=(x-c.x)*k;c.z+=(z-c.z)*k
}
// Off duty, a cruiser keeps its distance from the traffic in front like anyone else.
function patrolPace(c,pace){
 const s=Math.sin(c.a),b=Math.cos(c.a);
 for(const l of [fleet,shuttleBuses,riders])for(const o of l){
  const dx=o.x-c.x,dz=o.z-c.z,d=dx*s-dz*b;
  if(d>0&&d<14&&Math.abs(dx*b+dz*s)<1.6&&(o.parked||Math.cos(o.a-c.a)>.5))pace=Math.min(pace,Math.max(0,(o.s||0)+(d-8)*.9))
 }
 return pace
}
function policeEnd(caught){
 const p=ypd;
 if(p.level)yaleNotice('Police activity · All clear','Yale Police have cleared the scene '+(p.area||'on campus')+'. '+(caught?'A suspect was detained.':'The search has ended.'),true);
 p.level=p.siren=p.lost=p.hold=p.dispatch=0;p.seen=false;p.last={};
 // Officers walk back to their cruisers and drive on. The busy ones far away go off duty.
 p.cars=p.cars.filter(c=>Math.hypot(c.x-player.x,c.z-player.z)<130);for(const c of p.cars)c.visible=false;
 if(!caught)return toast('Lost the patrol · Wanted level cleared');
 const vehicle=driving;
 resetMotion();mode=0;player.h=0;keys={};joystick=[0,0];
 // Relocate the confiscated ride to a legal roadside spawn, keeping fleet size fixed.
 if(vehicle){
  repairCar(vehicle);vehicle.taken=false;vehicle.wreck=null;vehicle.rejoin=false;
  if(vehicle.e){
   const e=vehicle.e;[vehicle.x,vehicle.z]=lanePoint(e,vehicle.t,curbSide(e,.9));
   vehicle.a=Math.atan2(e.dx,-e.dz)
  }
  vehicle.parked=true;vehicle.s=0
 }
 // Prison is the courtyard just inside the Timothy Dwight gate.
 const gate=collegeGates.find(g=>g.name.startsWith('Timothy Dwight'));
 if(gate){[player.x,player.z]=clearPoint(...gate.pos(gate.hi+6));player.a=heading=Math.atan2(gate.dx,-gate.dz);look=.06}
 else{[player.x,player.z]=clearPoint(H[4],H[5]);player.a=heading=-.89;look=-.08}
 refresh();prisonBanner();
 if(vehicle)toast('Vehicle impounded',4200)
}
let prisonTimer;
function prisonBanner(){
 const b=$('prison');b.hidden=false;
 clearTimeout(prisonTimer);prisonTimer=setTimeout(()=>b.hidden=true,6500)
}
function policeStep(dt){
 const p=ypd;
 p.clock+=dt;
 if(p.noticeUntil&&p.clock>=p.noticeUntil)dismissAlert();
 if(sequence){p.siren=0;return}
 // Nobody flies away from a chase. Someone already in the air is brought down to walk.
 if(p.grounded!==!!p.level){p.grounded=!!p.level;modes[2].classList?.toggle?.('grounded',p.grounded)}
 if(p.level&&mode===2){choose(0);if(mode!==2)toast('Police chase · No flying')}
 const visible=!dorm&&!peal.inside&&!below&&!bkRide&&!bkUp&&!inBass&&!sciAway&&!smlTier&&!gilUp&&!player.rooftop&&player.h<3&&mode!==2;
 if(p.level)p.delay=Math.max(0,p.delay-dt);
 if((p.dispatch-=dt)<=0){
  p.dispatch=p.level?1.25:5;
  p.cars=p.cars.filter(c=>Math.hypot(player.x-c.x,player.z-c.z)<(p.level?240:190));
  // One of the two routine shifts takes a 20 second break every 80 seconds.
  // Retire only distant units so a nearby cruiser never pops out of sight.
  const target=p.level?1+p.level:sharedPatrols()?0:Math.floor(p.clock/20)%4===3?1:2;
  if(!p.level&&p.cars.length>target){
   const i=p.cars.findIndex(c=>!c.officer&&Math.hypot(player.x-c.x,player.z-c.z)>75);
   if(i>=0)p.cars.splice(i,1)
  }
  if(p.cars.length<target){
   let slot=0;while(p.cars.some(c=>c.id===slot))slot++;
   const c=policeUnit(slot);if(c)p.cars.push(c)
  }
 }
 if(p.level&&(p.scan-=dt)<=0){
  p.scan=.15;p.seen=false;
  for(const c of p.cars){
   c.visible=visible&&policeSight(c.officer||c);
   if(c.visible)p.seen=true
  }
  if(p.seen){p.x=player.x;p.z=player.z;p.lost=0}
 }
 let near=false;p.siren=0;
 for(const c of p.cars){
  solidPatrol(c,dt,visible&&!shuttleRiding());
  if(!p.level)continue;
  const distance=Math.hypot(c.x-player.x,c.z-player.z);
  p.siren=Math.max(p.siren,clamp(1-distance/100,0,1));
  const o=c.officer;
  if(visible&&c.visible&&o&&!o.hit&&Math.hypot(o.x-player.x,o.z-player.z)<(driving?3.45:2.4)&&(!driving||Math.abs(player.s)<5.5)&&policeSight(o))near=true
 }
 if(!p.level)return;
 p.hold=near&&!p.delay?p.hold+dt:0;
 if(p.hold>=arrestSeconds){const by=p.cars.find(c=>c.visible&&c.officer&&!c.officer.hit&&Math.hypot(c.officer.x-player.x,c.officer.z-player.z)<3.5);return by?startBust(by.officer):policeEnd(true)}
 if(!p.seen)p.lost+=dt;
 if(p.lost>8+p.level*3)policeEnd(false)
}
function ypdDecal(){
 const ctx=canvas(512).getContext('2d');
 ctx.fillStyle='#082953';ctx.fillRect(0,0,512,512);
 ctx.fillStyle='#f8cb66';for(const y of [0,488])ctx.fillRect(0,y,512,24);
 ctx.scale(1,5.35);ctx.font='900 70px Arial';ctx.textAlign='center';ctx.fillStyle='white';
 ctx.fillText('YALE POLICE',256,73,475);
 return ctx.getImageData(0,0,512,512).data
}
function policeLivery(c,pt,top){
 quad(pt(-.705,.72,-2.163),pt(.705,.72,-2.163),pt(.705,.943,-2.163),pt(-.705,.943,-2.163),77,1.23);
 const hot=c.owner?c.hot:ypd.level,flash=hot&&Math.floor(time*5)%2;
 for(const r of [-1,1]){
  const light=hot&&(r>0)===!!flash?(r>0?[1,.085,.035]:[.09,.55,1]):ypdNavy;
  const a=r*.68,b=r*.035,h=top+.14;
  for(const z of [-.32,-.09])quad(pt(a,h,z),pt(b,h,z),pt(b,top,z),pt(a,top,z),13,light);
  quad(pt(a,h,-.32),pt(b,h,-.32),pt(b,h,-.09),pt(a,h,-.09),13,light);
  const side=(z,y,x=.918)=>pt(r*x,y,z);
  quad(side(-1.9,.49),side(1.9,.49),side(1.9,.707),side(-1.9,.707),13,ypdNavy);
  quad(side(-1.9,.715),side(1.9,.715),side(1.9,.746),side(-1.9,.746),13,ypdGold);
  quad(side(-r*1.26,.397,.93),side(r*1.26,.397,.93),side(r*1.26,.803,.93),side(-r*1.26,.803,.93),77,1.22);
  const shield=(z,y)=>side(z+1.23,y,.935);
  quad(shield(.03,.79,.925),shield(.38,.79),shield(.34,.51),shield(.205,.414),13,ypdGold);
  quad(shield(.03,.79),shield(.205,.414),shield(.06,.51),shield(.03,.79),13,ypdGold);
  quad(pt(r*.73,.39,2.16),pt(r*.48,.39,2.16),pt(r*.48,.49,2.16),pt(r*.73,.49,2.16),13,light)
 }
}
const ypdLook={top:'shirt',cut:'officer',legs:[.1,.115,.17],shoes:[.05,.05,.06],belt:[.055,.056,.065],metal:[.95,.74,.24],skirt:false,scarf:false,phones:false,tote:false,glasses:false,beard:false,pack:false,watch:true};
function drawPolice(){
 for(const c of patrols()){
  const o=c.officer;if(!o||Math.hypot(cam[0]-o.x,cam[2]-o.z)>85)continue;
  const h=o.hit,start=batch.length,lift=h?Math.max(0,h.y-ground(o.x,o.z))-.69*Math.abs(Math.sin(h.angle))*(h.bounced?1:.22):0;
  person(o.x,o.z,o.a,o.step,false,ypdNavy,skins[c.id%skins.length],ink,o.moving,lift,false,h&&!h.rest?{spread:.86,look:ypdLook}:{easy:true,look:ypdLook,hands:o.hands});
  const y=ground(o.x,o.z)+lift+(o.moving?.042*Math.abs(Math.sin(o.step)):0);
  const patch=(r,h)=>{const [x,z]=localXZ(o.x,o.z,o.a,r*.93,-.139);return [x,y+h,z]};
  quad(patch(-.185,1.18),patch(.185,1.18),patch(.185,1.285),patch(-.185,1.285),77,1.25);
  if(h?.angle)rotateFall(start,o.x,ground(o.x,o.z)+lift+.91,o.z,h.dx,h.dz,h.angle)
 }
}
function policeMap(c,X,Z,big){
 for(const u of patrols()){
  const o=u.officer||u,x=X(o.x),y=Z(o.z),r=big?14:8;
  dot(c,x,y,r+2,'#061026');dot(c,x,y,r,(u.owner?u.hot:ypd.level)&&Math.floor(time*5)%2?'#ff4b57':'#51afff');
  dot(c,x,y,r*.45,'white')
 }
}
function policeHUD(){
 const p=ypd;
 if(!p.level){if(p.badge)p.badge.hidden=true;return}
 if(!p.badge){
  p.badge=document.createElement('div');p.badge.className='glass';
  if(p.badge.style)p.badge.style.cssText='position:absolute;padding:7px 11px;border-radius:12px;font:600 12px system-ui;white-space:pre;text-shadow:0 1px 2px #041124;line-height:1.55;pointer-events:none';
  $('hud').append(p.badge)
 }
 const b=p.badge;b.hidden=false;
 if(b.style){b.style.left=innerWidth<=850?'14px':'24px';b.style.top=innerWidth<=850?'176px':'90px';
 b.style.color=p.hold?'#ff9393':p.seen?'#ffdb8f':'#98dcff'}
 b.textContent='Yale Police  '+'★'.repeat(p.level)+'☆'.repeat(5-p.level)+'\n'+(p.hold?'Busted in '+(arrestSeconds-p.hold).toFixed(1)+'s':p.seen?'In pursuit':'Search · '+Math.ceil(8+3*p.level-p.lost)+'s')
}
