// Good manners in the street. Drivers stop for people, people look before they step off the
// curb, and joggers, riders and tours wait for lights and for whoever is in the way.
let streetFolk=[],streetFolkAt=-1;
function peopleInStreet(){
 if(streetFolkAt===time)return streetFolk;
 streetFolkAt=time;streetFolk=[];
 // Whoever waits at the curb for the light is not in anybody's way.
 const add=(q,w)=>{const g=streetGap(q.x,q.z);if(g<.5&&!(g>-.5&&(w.halted||w.group?.held))&&!(q.hit&&!q.hit.rest&&q.hit.y-ground(q.x,q.z)>2))streetFolk.push({x:q.x,z:q.z,w})};
 for(const w of nearPeople){if(w.driver)continue;add(w,w);if(w.mate?.t>time-.3)add(w.mate,w)}
 for(const q of lifePeople)if(!q.group?.trip)add(q,q);
 for(const v of campusPeople())if(spotGap(v.x,v.z)<110)add(v,v);
 for(const r of friendBodies)add(r,r);
 for(const c of patrols())if(c.officer)add(c.officer,c.officer);
 return streetFolk
}
// How far ahead somebody stands or walks in the way of a vehicle, or Infinity. After a long
// wait the driver creeps on and whoever dawdles there steps aside.
function folkAhead(c,dt,wing=.95){
 const list=peopleInStreet();if(!list.length)return Infinity;
 const s=Math.sin(c.a),k=-Math.cos(c.a);let gap=Infinity,who=null;
 for(const q of list){
  const u=q.x-c.x,v=q.z-c.z;if(Math.abs(u)>32||Math.abs(v)>32)continue;
  const f=u*s+v*k;if(f<.3||f>30||f>=gap)continue;
  const r=-u*k+v*s,to=(-(q.w.vx||0)*k+(q.w.vz||0)*s)*Math.min(1.6,f/Math.max(2,c.s||0));
  if(Math.abs(r)<wing+.55||Math.abs(r)<4.5&&(r+to)*r<0||Math.abs(r+to)<wing+.4){gap=f;who=q.w}
 }
 c.manners=who&&gap<8&&(c.s||0)<.4?(c.manners||0)+dt:Math.max(0,(c.manners||0)-dt*.4);
 if(who&&c.manners>7){
  if(who.trip&&!who.act&&!who.hit&&gap<6){const r=(who.x-c.x)*-k+(who.z-c.z)*s,j=r<0?-1:1;startAct(who,'dodge',{x:-k*j,z:s*j,cross:false})}
  return gap<4.2&&wing>.6||gap<2.2?gap:Infinity
 }
 return gap
}
// Is something coming too fast to stop for a person who steps into the street here?
function carComing(x,z){
 for(const l of [fleet,riders,shuttleBuses,patrols()])for(const c of l){
  const v=c===driving?Math.abs(player.s):c.s||0;if(v<2.5||c.parked||c.wreck)continue;
  const p=c===driving?player:c,u=x-p.x,w=z-p.z;if(Math.abs(u)>36||Math.abs(w)>36)continue;
  const s=Math.sin(p.a),k=-Math.cos(p.a),f=u*s+w*k;
  if(f>0&&f<4+v*v/7&&Math.abs(-u*k+w*s)<5.5)return true
 }
 return false
}
// About to step from the sidewalk into a street, on this heading?
const atCurb=(x,z,a)=>{const g=streetGap(x,z);return g>-.1&&g<1.1&&streetGap(x+1.5*Math.sin(a),z-1.5*Math.cos(a))<Math.min(0,g-.6)};
const mustWait=(x,z,a)=>curbWait(x,z,a)||atCurb(x,z,a)&&carComing(x,z);
// Holds a scene that moves along a route while its first person has to wait, and moves them
// over a little for somebody in front. Returns the seconds they were held up just now: the
// caller takes them off its clock, or a waiting rider would shake with every uneven frame.
function sceneManners(s,distance,lane=0){
 const gone=time-(s.minded??time),was=s.delay||0,clock=lifeNow(),passed=clock-(s.clockAt??clock);s.minded=time;s.clockAt=clock;if(gone<=0||gone>.5)return 0;
 if(s.led>time-1.6){
  // Somebody else's page runs this scene. Small differences in what it says about a waiting
  // group are only the line, and larger ones are made up for smoothly.
  if(s.ledHold)s.delay=was+passed;
  if(Math.abs(s.slip||0)>(s.ledHold?.3:.02)){const fix=s.slip*(1-Math.exp(-3*gone));s.delay=(s.delay||0)+fix;s.slip-=fix}
  return (s.delay||0)-was
 }
 const [x,z,a]=routeStep(s.route,distance,lane),u=Math.sin(a),v=-Math.cos(a);
 s.held=(s.heldFor||0)<40&&spotGap(x,z)<120&&mustWait(x,z,a);
 s.heldFor=s.held?(s.heldFor||0)+gone:Math.max(0,(s.heldFor||0)-gone*4);
 let aside=0,block=false;
 for(const list of [nearPeople,lifePeople])for(const q of list){
  if(q.group===s||q.hit)continue;const f=(q.x-x)*u+(q.z-z)*v;if(f<-.3||f>2+s.speed*1.5)continue;
  const r=-(q.x-x)*v+(q.z-z)*u;if(Math.abs(r)>.8)continue;aside=r>0?-1:1;if(f<.9&&f>.1&&Math.abs(r)<.42)block=true
 }
 s.aside=blend(s.aside||0,aside*.95,1-Math.exp(-4*gone));
 if(s.held||block&&(s.blocked=(s.blocked||0)+gone)<2.5)s.delay=was+passed;else if(!block)s.blocked=0;
 return (s.delay||0)-was
}
