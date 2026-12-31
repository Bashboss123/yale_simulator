// One campus for everybody in a multiplayer room. One player's page runs the people, cars,
// stoplights and shuttles, and the others follow it. Everybody runs the police cars that
// are after them and the vehicle they drive, and tells the rest. When the page in charge
// leaves, goes indoors or is hidden, the next one carries on from what it saw last.
//
// News is one short text, split by |, a few times a second. Numbers are packed into
// printable characters, so a whole street fits in about two kilobytes.
const packBase=90,packSet=(()=>{let s='';for(let i=35;i<127;i++)if(i!==92&&i!==124)s+=String.fromCharCode(i);return s})();
const packAt=new Uint8Array(128);for(let i=0;i<packBase;i++)packAt[packSet.charCodeAt(i)]=i;
function packNum(v,n){
 const most=packBase**n-1;v=Math.max(0,Math.min(most,Math.round(v)||0));let s='';
 while(n--){s=packSet[v%packBase]+s;v=Math.floor(v/packBase)}
 return s
}
const packPlace=v=>packNum((v+1800)*200,3),packTurn=a=>packNum((a%(2*PI)+2*PI)%(2*PI)*1280,2);
function packReader(s){
 let i=0;const num=n=>{let v=0;while(n--)v=v*packBase+(packAt[s.charCodeAt(i++)]||0);return v};
 return {num,place:()=>num(3)/200-1800,turn:()=>num(2)/1280,more:n=>i+n<=s.length}
}
// Where players are. Streets and paths are kept busy around each of these places.
let crowdSpots=[player],friendPatrols=[],sharedWas=null,lifeShift=0;
const lifeNow=()=>time+lifeShift;
const spotGap=(x,z)=>{let d=Infinity;for(const p of crowdSpots)d=Math.min(d,Math.hypot(p.x-x,p.z-z));return d};
const spotKey=p=>p===player?'me':p.id||'peer';
const patrols=()=>friendPatrols.length?ypd.cars.concat(friendPatrols):ypd.cars;
// Somebody else's avatar outdoors on foot or on two wheels, for drivers and walkers to mind.
let friendBodies=[];
const sharedRoom=()=>duo?.live&&!duo.disconnected&&!duo.cars&&!duo.ball?duo:null;
const following=()=>sharedWas?.world.role==='follow';
const roomPeers=d=>d.public?Array.from(d.roster.values()):d.remote?[d.remote]:[];
const myRoomId=d=>d.public?d.id||'~':d.host?'0host':'1guest';
const peerRoomId=(d,r)=>d.public?r.id:d.host?'1guest':'0host';
const campusAble=()=>started&&document.hidden!==true&&!dorm&&!peal.inside&&!below&&!duel&&!circuit&&!runningNave()&&!wrightRide&&!chamber&&!inMatch();
function campusWorld(d){return d.world??={role:'listen',hush:0,age:0,span:.12,events:[],seq:0,sendAt:0,guests:new Map(),streets:new Map(),wheel:-1}}
const vehicleBy=k=>k>=1000?riders[k-1000]:fleet[k];
const vehicleCode=c=>!c?-1:c.motor?1000+riders.indexOf(c):fleet.indexOf(c);

// ---- Things that happen once: a knock, a crash, a parked car.
let hearing=false;
function tellCampus(kind,...a){
 const d=sharedWas;if(!d||hearing)return;const w=d.world;
 w.events.push({text:[++w.seq,kind,...a.map(v=>typeof v==='number'?+v.toFixed(3):v)].join('~'),until:time+2.6});
 if(w.events.length>24)w.events.shift();w.sendAt=0
}
function tellKnock(w,dx,dz,speed){
 if(!sharedWas||hearing)return;
 let k=walkers.indexOf(w);if(k>=0)return tellCampus('h',k,dx,dz,speed);
 k=campusPeople().indexOf(w);if(k>=0)return tellCampus('v',k,dx,dz,speed);
 if(w.group)return tellCampus('l',lifeScenes.indexOf(w.group),w.seed,dx,dz,speed);
 const c=friendPatrols.find(c=>c.officer===w);if(c)tellCampus('o',c.owner,c.id,dx,dz,speed)
}
const heardKinds={
 h(a){const w=walkers[a[0]];if(!w||w.hit&&!w.hit.rest)return;if(w.x===undefined)return;if(w.trip)dropAct(w);tossPerson(w,a[1],a[2],a[3]);campusEvent('hit',w.x,w.z,w)},
 v(a){const v=campusPeople()[a[0]];if(!v||v.hit)return;v.face=v.a;tossPerson(v,a[1],a[2],a[3]);campusEvent('hit',v.x,v.z,v)},
 e(a){const v=campusPeople()[a[0]];if(!v||following())return;v.evadeX=a[1];v.evadeZ=a[2];v.flinch=time+1.25;v.pause=2},
 l(a){const q=lifeScenes[a[0]]?.members?.get(a[1]);if(!q||q.hit||q.x===undefined)return;tossPerson(q,a[2],a[3],a[4]);lifeFalls.add(q)},
 o(a){if(a[0]!==myRoomId(sharedWas))return;const o=ypd.cars.find(c=>c.id===a[1])?.officer;if(!o||o.hit)return;o.face=o.a;o.badge=true;tossPerson(o,a[2],a[3],a[4])},
 c(a){const c=fleet[a[0]];if(!c||c===driving||c.guest)return;Object.assign(c,{x:a[1],z:a[2],a:a[3],s:0,brake:true,move:false,dodge:null,skid:{vx:clamp(a[4],-40,40),vz:clamp(a[5],-40,40),w:clamp(a[6],-4,4),age:0}})},
 b(a){const r=riders[a[0]];if(!r||r===driving||r.guest||r.wreck)return;Object.assign(r,{x:a[1],z:a[2],a:a[3],s:clamp(a[4],0,40)});tossBike(r,a[5],a[6],clamp(a[7],0,40))},
 p(a,id){const c=vehicleBy(a[0]);if(!c||c===driving)return;if(c.guest===id)c.guest=null;Object.assign(c,{x:a[1],z:a[2],a:a[3],s:0,parked:true,taken:true,skid:null,wreck:null,rejoin:false,mv:null,lock:time+1})},
 s(a){const b=shuttleBuses[a[0]];if(b&&!following())brakeShuttle(b,clamp(a[1],0,2))},
 u(a){const b=shuttleBuses[a[0]];if(b&&!following()){b.t=Math.max(0,a[1]);shuttleMove(b,0)}}
};
function hearEvents(g,text,id){
 hearing=true;
 try{for(const one of text.split(';').slice(0,30)){
  const [seq,kind,...a]=one.split('~');if(!(+seq>g.seq))continue;g.seq=+seq;
  const v=a.map((s,i)=>kind==='o'&&i===0?s:+s);
  if(Object.hasOwn(heardKinds,kind)&&v.every(n=>typeof n==='string'||Number.isFinite(n)&&Math.abs(n)<1e5))heardKinds[kind](v,id)
 }}finally{hearing=false}
}

// ---- Writing.
const actCodes=Object.keys(acts);
function packPeople(){
 let s='',n=0;
 for(const w of nearPeople){
  const k=walkers.indexOf(w);if(k<0||!w.trip||n++>150)continue;const a=w.act;
  const more=!a?0:a.kind==='bench'?(a.down||0)*88:a.kind==='dodge'?+!!a.cross:a.kind==='help'?+!!a.near:(a.long||0)*2;
  const ref=!a?0:a.kind==='bench'?seats.indexOf(a.seat)+1:a.with||a.who?walkers.indexOf(a.with||a.who)+1:0;
  s+=packNum(k,2)+packPlace(w.x)+packPlace(w.z)+packTurn(w.face||0)+packNum((w.pace||0)*18,1)+packNum(+!!w.halted+2*!!w.ride+4*(w.gasp>time)+8*(w.trip.wait>0),1)+
   packNum(a?actCodes.indexOf(a.kind)+1:0,1)+packNum((a?.t||0)*20,2)+packNum((a?.go||0)*18,1)+packNum(more,1)+packNum(ref,2)
 }
 return s
}
const packCar=(c,k)=>packNum(k,2)+packPlace(c.x)+packPlace(c.z)+packTurn(c.a)+packNum((c.s||0)*4,1)+packNum(+!!c.brake+2*((c.blink||0)+1)+6*!!c.parked,1);
const strayed=c=>!c.parked||!c.home||Math.abs(c.x-c.home[0])>.2||Math.abs(c.z-c.home[1])>.2;
function packCars(list,reach,most,extra){
 let near=[];list.forEach((c,k)=>{if(c===driving||c.guest||!strayed(c))return;const d=spotGap(c.x,c.z);if(d<reach)near.push([d,k,c])});
 if(near.length>most)near=near.sort((a,b)=>a[0]-b[0]).slice(0,most);
 return near.map(([,k,c])=>packCar(c,k)+(extra?extra(c):'')).join('')
}
function packPatrols(){
 return ypd.cars.slice(0,8).map(c=>{const o=c.officer;return packNum(c.id,1)+packPlace(c.x)+packPlace(c.z)+packTurn(c.a)+packNum((c.s||0)*3,1)+packNum(+!!c.brake+2*!!o+4*!!ypd.level+8*!!o?.moving+16*!!o?.hit,1)+(o?packPlace(o.x)+packPlace(o.z)+packTurn(o.a):packNum(0,8))}).join('')
}
function packScenes(){
 let s='';lifeScenes.forEach((q,k)=>{if(q.route&&q.minded>time-.4)s+=packNum(k,1)+packNum((q.delay||0)*20,4)+packNum(((q.aside||0)+1)*40,1)});return s
}
function campusNews(d){
 const w=campusWorld(d);w.events=w.events.filter(e=>e.until>time);
 const f=['1',carShare?'r'+vehicleCode(carShare.car):w.wheel,packPatrols(),w.events.map(e=>e.text).join(';'),packScenes(),w.role==='lead'?'L':w.down>time?'R':'F'];
 if(w.role==='lead'){
  f.push(w.age.toFixed(1),lifeNow().toFixed(2),(w.outside||[]).join(','),
   trafficLights.map(l=>packNum(l.phase*3+'gyr'.indexOf(l.c),1)).join(''),
   packCars(fleet,215,320),packCars(riders,190,34,r=>packNum((r.lift||0)*80,1)),
   shuttleBuses.map(b=>packNum(b.t*100,4)+packNum((b.pace??1)*80,1)).join(''),
   packPeople(),
   campusPeople().map(v=>packPlace(v.x)+packPlace(v.z)+packTurn(v.a)+packNum(+!!v.moving,1)+packNum(v.haunt||0,1)).join(''))
 }
 return f.join('|')
}

// ---- Reading. Nothing here trusts its sender: numbers land inside the map or are skipped.
function campusHear(d,id,text){
 if(typeof text!=='string'||text.length>14000||!/^1\|[\x20-\x7e]*$/.test(text)||!sharedRoom())return;
 const w=campusWorld(d),f=text.split('|');if(f.length<6)return;
 const first=!w.guests.has(id),g=first?{seq:0,patrols:new Map(),wheel:-1,ride:-1}:w.guests.get(id);w.guests.set(id,g);g.heard=time;sharedWas=d;
 const seat=/^r(\d{1,4})$/.exec(f[1]),wheel=seat?-1:Number(f[1]);
 if(seat&&driving&&g.ride!==+seat[1]&&fleet[+seat[1]]===driving)toast((d.public?publicName(id):'Your friend')+' got in',2600);
 g.ride=seat&&fleet[+seat[1]]?+seat[1]:-1;setGuestWheel(d,id,g,Number.isInteger(wheel)&&vehicleBy(wheel)?wheel:-1);
 hearPatrols(g,f[2],id);
 const leads=f[5]==='L'&&f.length>=15;
 if(leads)hearLeader(d,w,id,f);
 else if(f[5]==='R'&&w.leader===id){w.leader=null;w.hush=99}
 hearEvents(g,f[3],id);
 const r=packReader(f[4]);
 while(r.more(6)){
  const s=lifeScenes[r.num(1)],delay=r.num(4)/20,aside=r.num(1)/40-1;if(!s?.route)continue;
  // The page in charge knows best. From anybody else, only what is not on this screen.
  if(w.leader===id&&w.role==='follow'){hearDelay(s,delay);s.aside=blend(s.aside||0,aside,.3);}
  else if(!(s.minded>time-1)&&!(s.led>time-2)){s.delay=delay;s.aside=aside}
 }
}
// A group is held up for as long as its delay keeps growing.
function hearDelay(s,delay){
 s.ledHold=s.led>time-1.6&&delay>s.ledDelay+.03;s.ledDelay=delay;s.slip=delay-(s.delay||0);s.led=time;
 if(Math.abs(s.slip)>2.5){s.delay=delay;s.slip=0}
}
function setGuestWheel(d,id,g,wheel){
 if(g.wheel===wheel)return;
 const was=vehicleBy(g.wheel);if(was?.guest===id)freeGuest(was);
 g.wheel=wheel;const c=vehicleBy(wheel);if(!c)return;
 if(c===driving){
  // Two players took the same one at the same moment. The first in line keeps it.
  if(id<myRoomId(d)){exitCar();toast('Your friend was faster to this one',2600)}else return
 }
 Object.assign(c,{guest:id,parked:true,taken:true,skid:null,wreck:null,rejoin:false,mv:null})
}
function freeGuest(c){c.guest=null;c.s=0;c.parked=true;c.lock=time+1}
function hearLeader(d,w,id,f){
 const age=Number(f[6]),clock=Number(f[7]);if(!Number.isFinite(age)||!Number.isFinite(clock))return;
 // Whoever has been in charge longest stays in charge.
 if(w.role==='lead'&&!(age>w.age+.5||Math.abs(age-w.age)<=.5&&id<myRoomId(d)))return;
 if(w.role==='follow'&&w.leader&&w.leader!==id&&!(age>w.age+.5))return;
 if(f[8].split(',').includes(id_tail(myRoomId(d)))){if(w.role==='follow')campusResume(w);w.role='listen';w.hush=0;w.leader=null;return}
 if(!campusAble()&&w.role!=='follow'){w.hush=0;return}
 const fresh=w.role!=='follow';if(fresh)campusFollow(w);
 if(w.hush<2.5)w.span=blend(w.span,clamp(w.hush,.04,1.6),fresh?1:.3);
 Object.assign(w,{role:'follow',leader:id,age,hush:0});
 const shift=clock-time;lifeShift=fresh||Math.abs(shift-lifeShift)>1.5?shift:blend(lifeShift,shift,.1);
 [...f[9]].forEach((ch,k)=>{const l=trafficLights[k];if(!l)return;const v=packAt[ch.charCodeAt(0)],c='gyr'[v%3],p=Math.floor(v/3);if(l.c!==c||l.phase!==p)Object.assign(l,{c,phase:p,age:0})});
 hearCars(fleet,f[10]);hearCars(riders,f[11],(r,q)=>{r.liftTo=q.num(1)/80});
 let r=packReader(f[12]);for(const b of shuttleBuses){if(!r.more(5))break;const t=r.num(4)/100,p=r.num(1)/80;b.tt=t%b.line.trip;b.pace=p}
 hearPeople(w,f[13]);
 r=packReader(f[14]);for(const v of campusPeople()){
  if(!r.more(10))break;aim(v,r.place(),r.place(),r.turn(),0);v.mv.on=r.num(1)&1;const haunt=r.num(1);
  if(v.i&&!v.profile&&leaderHaunts[v.i][haunt]&&v.haunt!==haunt){v.haunt=haunt;leaderClues()}
 }
}
const id_tail=id=>id.slice(-5);
// The place somebody was last seen, and from there on the way they were going.
function aim(o,X,Z,A,S){
 if(o.x===undefined||Math.hypot(o.x-X,o.z-Z)>13){o.x=X;o.z=Z;o.a=A;o.wheelX=undefined}
 const m=o.mv??={};m.X=X;m.Z=Z;m.A=A;m.S=S;m.since=0
}
function glide(o,dt,key='a',quick=7){
 const m=o.mv;if(!m)return 0;m.since+=dt;
 const go=m.since<1.4?m.S:0,far=Math.min(m.since,1.4)*m.S,s=Math.sin(m.A),c=-Math.cos(m.A),k=1-Math.exp(-quick*dt),x=o.x,z=o.z;
 o.x+=s*go*dt;o.z+=c*go*dt;o.x+=(m.X+s*far-o.x)*k;o.z+=(m.Z+c*far-o.z)*k;
 const swung=Math.atan2(Math.sin(m.A-o[key]),Math.cos(m.A-o[key]))*(1-Math.exp(-9*dt));o[key]+=swung;m.swung=swung;
 return Math.hypot(o.x-x,o.z-z)
}
const offMap=1e6;
function hearCars(list,text,extra){
 const r=packReader(text),here=new Set(),size=extra?13:12;
 while(r.more(size)){
  const c=list[r.num(2)],x=r.place(),z=r.place(),a=r.turn(),s=r.num(1)/4,flags=r.num(1);
  const skip=!c||c===driving||c.guest||c.lock>time||c.skid||c.wreck;
  if(extra)extra(skip?{}:c,r);if(c)here.add(c);if(skip)continue;
  aim(c,x,z,a,s);c.s=s;c.brake=!!(flags&1);c.blink=(flags>>1)%3-1;c.parked=flags>=6;c.rejoin=false;if(c.parked)c.taken=true
 }
 for(const c of list){
  if(here.has(c)||c===driving||c.guest||c.lock>time||c.skid||c.wreck)continue;
  if(c.home&&c.parked){if(strayed(c)){[c.x,c.z,c.a]=c.home}c.mv=null;continue}
  // Too far away for anybody to see.
  c.x=c.z=offMap;c.s=0;c.mv=null
 }
}
function hearPeople(w,text){
 const r=packReader(text),here=new Set();
 while(r.more(21)){
  const q=walkers[r.num(2)],x=r.place(),z=r.place(),f=r.turn(),pace=r.num(1)/18,flags=r.num(1),kind=actCodes[r.num(1)-1],t=r.num(2)/20,go=r.num(1)/18,more=r.num(1),ref=r.num(2);
  if(!q)continue;here.add(q);if(q.hit)continue;
  if(!q.trip)newTrip(q,null);
  if(q.x===undefined||!q.shown)q.x=undefined;
  aim(q,x,z,f,pace);if(q.face===undefined||!q.shown)q.face=f;q.shown=true;q.told=true;
  q.halted=!!(flags&1);q.trip.wait=flags&8?1:0;if(flags&4)q.gasp=Math.max(q.gasp||0,time+.3);
  q.ride=flags&2?q.ride||{s:{},left:200}:null;
  if(!kind){q.act=null;continue}
  const a=q.act?.kind===kind?q.act:q.act={kind,t};if(Math.abs(a.t-t)>.6)a.t=t;a.go=go;
  const other=walkers[ref-1];
  if(kind==='bench'){a.seat=seats[ref-1];a.down=more/88;if(!a.seat)q.act=null}
  else if(kind==='meet'){a.with=other;a.long=more/2;if(!other?.trip||other.x===undefined)q.act=null}
  else if(kind==='help'){a.near=!!more;a.who=other||{x:x+Math.sin(f),z:z-Math.cos(f),hit:null}}
  else if(kind==='film'){a.who=other;a.x=x+Math.sin(f);a.z=z-Math.cos(f)}
  else if(kind==='dodge')a.cross=!!more;else a.long=more/2
 }
 for(const q of walkers)if(!here.has(q)&&!q.hit){q.shown=q.told=false;q.distance=Infinity;q.mv=null}
}
function hearPatrols(g,text,id){
 const r=packReader(text),here=new Set();
 while(r.more(19)){
  const k=r.num(1),x=r.place(),z=r.place(),a=r.turn(),s=r.num(1)/3,flags=r.num(1),ox=r.place(),oz=r.place(),oa=r.turn();here.add(k);
  let c=g.patrols.get(k);if(!c)g.patrols.set(k,c={ypd:true,owner:id,id:k,paint:[.89,.925,.97],x,z,a});
  aim(c,x,z,a,s);c.s=s;c.brake=!!(flags&1);c.hot=!!(flags&4);
  if(flags&2){const o=c.officer??={x:ox,z:oz,a:oa,step:0};if(!o.hit)aim(o,ox,oz,oa,0);o.moving=!!(flags&8)}else c.officer=null
 }
 for(const k of g.patrols.keys())if(!here.has(k))g.patrols.delete(k)
}

// ---- Following: everything moves the way it was last reported.
function mirrorVisitor(v,dt){
 // A quest, a stroll or a pat on the head is between this player and them.
 if(!v.mv||!v.i&&(petTimer>0||questActive)||v.i===1&&(stroll?.v===v||strollRest===v)||v.i&&menu==='talk')return false;
 if(v.flinch>time)return false;
 const gone=glide(v,dt,'a',5);v.moving=!!v.mv.on;v.cycle+=gone*(v.i?3.4:7.6);return true
}
function mirrorPeople(dt){
 nearPeople.length=0;
 for(const w of walkers){
  if(w.hit){advancePerson(w,dt);nearPeople.push(w);continue}
  if(!w.told||!w.mv)continue;
  const gone=glide(w,dt,'face',6);w.course=w.face;w.px=w.x;w.pz=w.z;w.trip.cycle+=gone*3.72;w.pace=blend(w.pace||0,w.mv.since<1.4?w.mv.S:0,1-Math.exp(-9*dt));
  if(w.act)w.act.t+=dt;
  w.distance=(w.x-player.x)**2+(w.z-player.z)**2;if(w.distance<90*90)nearPeople.push(w)
 }
 nearPeople.sort((a,b)=>a.distance-b.distance)
}
function mirrorTraffic(dt){
 for(const l of trafficLights)l.age+=dt;
 for(const c of fleet){
  if(c===driving||c.guest)continue;
  if(c.skid){skidStep(c,dt);if(!c.skid)c.lock=time+.3;continue}
  if(!c.mv)continue;
  glide(c,dt);if(!c.parked)turnRack(c,c.mv.swung,dt)
 }
 for(const r of riders){
  if(r.wreck){stepWreck(r,dt);if(!r.wreck){r.rejoin=false;r.lock=time+.3}continue}
  if(r===driving||r.guest||!r.mv)continue;
  glide(r,dt);const bend=r.mv.swung/Math.max(dt,.001)*.06;
  r.lean=(r.lean||0)+(clamp(bend*r.s,-.5,.5)-(r.lean||0))*(1-Math.exp(-dt*5));r.lift=blend(r.lift||0,r.liftTo||0,1-Math.exp(-6*dt))
 }
}
function mirrorBus(b,dt){
 if(b.tt===undefined)return shuttleMove(b,dt);
 if(b.tt!==b.told){b.told=b.tt;b.goal=b.tt}else b.goal=(b.goal+dt*(b.pace??1))%b.line.trip;
 const T=b.line.trip,off=((b.goal-b.t)%T+1.5*T)%T-T/2;
 shuttleMove(b,Math.abs(off)>4?off+T:clamp(dt*(b.pace??1)+off*Math.min(1,dt*3),0,dt*3));b.s*=b.pace??1
}

// ---- Taking over, giving up, and coming back to a campus of one's own.
function campusFollow(w){
 for(const q of walkers){if(q.act?.seat)q.act.seat.taken=null;if(q.act?.scooter)q.act.scooter.used=null;q.act=null;q.shown=false;
  if(q.ride?.s?.gone){Object.assign(q.ride.s,{x:q.x,z:q.z,a:q.face||0,gone:false,used:null});scooterLook=0}q.ride=null}
 for(const b of shuttleBuses){b.tt=b.told=undefined;b.hold=0}
}
function campusResume(w){
 const far=roadEdges.filter(e=>e.len>14&&e.next.length&&!heightAt(...lanePoint(e,e.len/2)));
 // The closest lane that leads the same way.
 const lane=c=>{
  let best=Infinity;const s=Math.sin(c.a),k=-Math.cos(c.a);
  for(const e of roadEdges){
   if(!e.next.length||Math.abs(e.p[0]-c.x)>e.len+14||Math.abs(e.p[1]-c.z)>e.len+14)continue;
   const t=clamp((c.x-e.p[0])*e.dx+(c.z-e.p[1])*e.dz,0,e.len),[x,z]=lanePoint(e,t),d=Math.hypot(x-c.x,z-c.z)+5*(1-s*e.dx-k*e.dz);if(d<best){best=d;c.e=e;c.t=t}
  }
  const e=c.e;c.shift=c.motor?0:clamp(e.offset-((c.z-e.p[1])*e.dx-(c.x-e.p[0])*e.dz),-3,3);c.rejoin=!!c.motor;return best<14
 };
 for(const list of [fleet,riders])list.forEach((c,i)=>{
  if(c===driving||c.guest||c.parked||c.skid||c.wreck)return;
  Object.assign(c,{go:null,from:null,wait:0,stuck:0,tight:0,yield:0,free:0,held:0,pass:null,dodge:null,across:0,queue:false,move:false,mv:null});
  if(c.x<offMap/2&&lane(c))return;
  for(let k=0;k<far.length;k++){
   const e=far[(i*97+k*31)%far.length],[x,z]=lanePoint(e,e.len*(.3+i%5*.1));if(spotGap(x,z)<240||[fleet,riders].some(l=>l.some(o=>o!==c&&Math.hypot(o.x-x,o.z-z)<11)))continue;
   Object.assign(c,{e,t:e.len*(.3+i%5*.1),shift:0,rejoin:false,s:6});[c.x,c.z,c.a]=carPose(c);break
  }
 });
 campusWalks??=studentPaths();
 for(const q of walkers)if(q.mv||q.told){
  q.mv=null;q.told=false;q.act=null;const n=campusWalks.node([q.x,q.z]);if(!n||!q.trip){q.trip=null;continue}
  Object.assign(q.trip,{a:n,b:n,way:null,lost:false,stand:null,left:0,len:0,gone:0,wait:0});q.goalless=!q.trip.goal;if(q.goalless)q.trip.period=undefined;
  Object.assign(q,{px:q.x,pz:q.z,ox:0,oz:0,lx:0,lz:0,vx:0,vz:0,gap:0,lag:0,idle:0})
 }
 for(const v of campusPeople())if(v.mv){
  v.mv=null;v.n=pathNodeBy(v.x,v.z);v.route=[];v.home=false;v.posted=!!v.i;
  if(v.i&&!v.profile){const [,,x,z]=leaderHaunt(v);if(Math.hypot(x-v.x,z-v.z)>4)v.route=[...shortWalk(v.n,pathNodeBy(x,z)),v.n];v.stay??=120}
 }
 for(const b of shuttleBuses){b.tt=b.told=undefined;b.jam=b.jam||0}
}
function campusReturn(d){
 const w=d.world;sharedWas=null;if(carShare)leaveCarShare();friendPatrols=[];friendBodies=[];crowdSpots=[player];
 for(const list of [fleet,riders])for(const c of list)if(c.guest)freeGuest(c);
 if(w.role==='follow')campusResume(w);w.role='listen'
}
function campusStepDown(w){w.role='listen';w.hush=-3;w.down=time+1.5;w.sendAt=0}
// How long this page waits before it takes over: the first in line at once, the next ones later.
function campusTurn(d){const me=myRoomId(d);let n=0;for(const r of roomPeers(d))if(d.world.guests.has(peerRoomId(d,r))&&peerRoomId(d,r)<me)n++;return n}
function sharedTick(dt){
 const d=sharedRoom();
 if(sharedWas&&sharedWas!==d)campusReturn(sharedWas);
 if(!d)return;
 sharedWas=d;const w=campusWorld(d),peers=roomPeers(d);
 // The vehicle under this player.
 const code=vehicleCode(driving);
 if(code!==w.wheel){
  const c=vehicleBy(w.wheel);w.wheel=code;w.sendAt=0;
  if(c&&c!==driving){c.lock=time+2.2;c.mv=null;tellCampus('p',vehicleCode(c),c.x,c.z,(c.a%(2*PI)))}
 }
 // Everybody else, and what they brought along.
 friendPatrols=[];friendBodies=[];const spots=[player],outside=[],ids=new Set();
 for(const r of peers){
  const id=peerRoomId(d,r),g=w.guests.get(id);ids.add(id);r.wheel=r.rides=null;
  if(g){
   const c=vehicleBy(g.wheel);
   if(c?.guest===id&&r.m===3){
    r.wheel=c;c.x=r.x;c.z=r.z;c.a=r.a;c.s=r.mv?.speed||0;c.skid=null;if(!c.motor)turnRack(c,Math.atan2(Math.sin(r.a-(c.wasA??r.a)),Math.cos(r.a-(c.wasA??r.a))),dt);c.wasA=r.a
   }
   if(g.ride>=0){r.rides=fleet[g.ride];if(r.rides.x<offMap/2){r.x=r.rides.x;r.z=r.rides.z}}
   for(const q of g.patrols.values()){
    glide(q,dt);const o=q.officer;if(o){if(o.hit)advancePerson(o,dt);else if(o.mv)o.step+=glide(o,dt,'a',6)*2.65}
    friendPatrols.push(q)
   }
  }
  if(!r.hidden&&!r.rides&&r.m<2&&r.level===0&&(r.mv?.h??r.h)<1.4)friendBodies.push(r);
  if(r.hidden)continue;
  if(spotNear(spots,r)<25)continue;
  if(spots.length<8)spots.push(r);else if(spotNear(spots,r)>110)outside.push(id_tail(id))
 }
 for(const [id,g] of w.guests)if(!ids.has(id)&&time-g.heard>(d.public?4:1)){const c=vehicleBy(g.wheel);if(c?.guest===id)freeGuest(c);w.guests.delete(id);if(w.leader===id)w.hush=99}
 w.outside=outside;
 // Who runs the campus?
 // A page that stood still for a while, or one too slow to keep the streets moving, hands over
 // to somebody else. It does so for being slow only once, in case everybody is.
 const now=Date.now(),gap=now-(w.seenAt??now);w.seenAt=now;
 if(!d.public||d.state==='Online')w.hush+=Math.max(dt,Math.min(gap/1000,.6));
 w.lag=blend(w.lag??.03,Math.min(gap/1000,1),.03);
 const tired=w.lag>.085&&!w.rested&&w.age>5&&w.guests.size>0;if(w.role==='lead'&&tired){w.rested=true;w.hush=0}
 if(w.role==='lead'){w.age+=dt;if(!campusAble()||gap>2500||tired)campusStepDown(w)}
 else if(campusAble()){
  const wait=w.role==='follow'?(d.public?3.4:2):w.hush<0?0:d.public?2.4:d.host?.25:2.2;
  if(w.hush>wait+(w.hush>90?90:0)+campusTurn(d)*1.1){const was=w.role;w.role='lead';w.leader=null;if(was==='follow')campusResume(w);else w.age=0;w.down=0;w.sendAt=0}
 }
 crowdSpots=w.role==='lead'?spots:[player];
 if(!d.public&&time>=w.sendAt){w.sendAt=time+(w.role==='lead'?.1:ypd.cars.length||w.events.length?.15:.6);duoSend(d,['w',campusNews(d)])}
}
const spotNear=(spots,r)=>spots.reduce((d,p)=>Math.min(d,Math.hypot(p.x-r.x,p.z-r.z)),Infinity);
// For the public room: the text for this pulse, or nothing to say.
function publicNews(d){
 if(!sharedWas||sharedWas!==d||!d.roster.size)return null;const w=campusWorld(d);
 if(w.role!=='lead'&&time<w.sendAt)return null;
 w.sendAt=time+(ypd.cars.length||w.events.length?.15:.9);return campusNews(d)
}
// A panel stops the picture, but not a campus that others are walking in.
function sharedPause(dt){
 if(!sharedRoom()||!started)return;
 time+=dt;
 if(sharedWas?.world.role==='lead'&&campusAble()){walkVisitors(dt);streetPeople(dt);trafficStep(dt);for(const b of shuttleBuses)shuttlePhysics(b,dt)}
 duoTick(dt)
}
if(typeof window!=='undefined'&&window.addEventListener)document.addEventListener('visibilitychange',()=>{
 const d=sharedWas,w=d?.world;if(!w||w.role!=='lead'||!document.hidden)return;
 campusStepDown(w);if(d.public){d.socket?.readyState===1&&d.socket.send(JSON.stringify([d.key,campusPacket(),campusNews(d)]))}else duoSend(d,['w',campusNews(d)])
});
