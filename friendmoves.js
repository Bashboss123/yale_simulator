// How other players move on this screen. Packets arrive a few times a second, so each
// visitor glides from one reported place to the next, and the legs follow the ground
// they really cover: walking, running, or standing with both feet down.
//
// Jumps and flips travel in the spare decimals of the walk cycle, so older pages and the
// room server still accept the packet: 0.00 cycle, then jumps, flips and "in the air".
// Counting them means a jump between two packets is still seen.
const offGround=()=>mode===0&&!resting&&!perched&&!(player.rooftop&&player.supported)&&player.v!==0;
function moveCode(){
 const c=Math.floor((phase%(2*PI)+2*PI)%(2*PI)*100);
 return (c*1000+leap.jumps%10*100+leap.flips%10*10+ +offGround())/1e5+moveStamp()
}
// Cars move many meters between two packets, and packets arrive in fits and starts. So each
// packet also says when it was written, in decimals that older pages round away, and a car
// is shown a moment late, where its driver really was at that time.
const moveStamp=()=>(1+Math.floor(time*1000)%4000)*1e-9;
function trackCar(r,m){
 const code=r.cycle*1e5,ms=Math.round((code-Math.round(code))*1e4);if(r.m!==3||ms<1||ms>4000){m.track=null;return}
 let q=m.track;if(!q||time-q.heard>2.5)q=m.track={ms,T:0,list:[],off:time,late:.03,every:.12,delay:.2,heard:time};
 const step=(ms-q.ms+4000)%4000/1000;if(q.list.length&&(!step||step>3.2))return;
 q.T+=step;q.ms=ms;q.off=Math.min(q.off+(time-q.heard)*.03,time-q.T);q.late=Math.max(q.late*.97,time-q.T-q.off);q.heard=time;
 if(step)q.every=blend(q.every,step,.2);
 const last=q.list.at(-1);if(last&&Math.hypot(last.x-r.X,last.z-r.Z)>40)q.list.length=0;
 q.list.push({T:q.T,x:r.X,z:r.Z,a:r.a});if(q.list.length>24)q.list.shift()
}
function rideTrack(r,dt){
 const m=r.mv,q=m.track,L=q.list;q.delay+=(clamp(q.every+q.late+.03,.08,.7)-q.delay)*(1-Math.exp(-1.5*dt));
 // The clock of this view runs evenly, and only leans toward where it should be.
 const due=time-q.off-q.delay,late=due-(q.clock??due);q.clock=Math.abs(late)>.6||q.clock===undefined?due:q.clock+dt*(1+clamp(late*1.5,-.1,.1));
 const t=q.clock;while(L.length>3&&L[2].T<=t)L.shift();
 let k=0;while(k<L.length-2&&L[k+1].T<=t)k++;
 const a=L[k],b=L[k+1],x=r.x,z=r.z;
 if(!b){r.x=a.x;r.z=a.z;m.a=m.turn=a.a}
 else{
  const w=Math.max(.02,b.T-a.T),swing=Math.atan2(Math.sin(b.a-a.a),Math.cos(b.a-a.a)),u=(t-a.T)/w;
  if(u<=1){
   // A curve through the places before and after, so that speed has no steps in it.
   const p=L[k-1],n=L[k+2],s=Math.max(0,u),g=(i,o,e)=>o&&e&&e.T-o.T>.02?(e[i]-o[i])/(e.T-o.T)*w:b[i]-a[i],mix=i=>{const s2=s*s,s3=s2*s;return (2*s3-3*s2+1)*a[i]+(s3-2*s2+s)*g(i,p,b)+(3*s2-2*s3)*b[i]+(s3-s2)*g(i,a,n)};
   r.x=mix('x');r.z=mix('z');m.a=a.a+swing*s
  }else{const far=Math.min(u-1,.35/w);r.x=b.x+(b.x-a.x)*far;r.z=b.z+(b.z-a.z)*far;m.a=b.a+swing*Math.min(far,.3)}
 }
 r.a=m.turn=m.a;m.h=m.base=m.from=r.h;m.x=r.x;m.z=r.z;m.t=9;m.hop=-1;m.flying=false;r.go=0;r.leap.lift=0;
 const pace=Math.hypot(r.x-x,r.z-z)/dt;m.speed+=((pace<60?pace:0)-m.speed)*(1-Math.exp(-9*dt))
}
// A new packet for visitor r. coded is false for a page from before jumps were sent.
function guestNews(r,old,coded){
 if(old){r.wheel=old.wheel;r.rides=old.rides} // the car under a friend stays theirs between two messages
 const n=coded?Math.round(r.cycle*1e5):0,air=n%10===1,flips=Math.floor(n/10)%10,jumps=Math.floor(n/100)%10,key=[r.X,r.Z,r.h,r.a,n].join();
 let m=r.mv=old&&(old.zone||0)===(r.zone||0)?old.mv:null;r.go=old?.go||0;r.step=old?.step||0;r.leap=old?.leap;
 if(!m){
  m=r.mv={key,span:.15,since:0,t:9,x:r.X,z:r.Z,from:r.h,h:r.h,base:air?0:r.h,turn:r.a,a:r.a,air,jumps,flips,hop:-1,up:0,flip:0,v:0,speed:0,squash:0};
  r.leap={lift:0,flip:0,v:0,squash:0};if(r.zone&&!r.room)m.g0=m.g1=ground(r.X,r.Z);return
 }
 trackCar(r,m);
 if(key===m.key){r.a=m.a;return}
 // Learn how often news comes, but not from a pause when nothing happened.
 if(m.since<1.7&&(m.since<2.4*m.span||r.moving&&m.moving))m.span=blend(m.span,clamp(m.since,.06,1.4),.4);
 const far=Math.hypot(r.x-r.X,r.z-r.Z)>=15,guestGround=m.g1===undefined?undefined:blend(m.g0??m.g1,m.g1,Math.min(1,m.t/(m.span*1.15)));
 Object.assign(m,{key,since:0,t:0,x:far?r.X:r.x,z:far?r.Z:r.z,from:m.h,turn:r.a,air,moving:r.moving});
 r.a=m.a;if(!air)m.base=r.h;
 if(r.zone&&!r.room){m.g0=far?undefined:guestGround;m.g1=ground(r.X,r.Z)}
 // With frequent news the reported height draws the jump. Otherwise play the whole arc here.
 const unseen=!air||m.span>.4;
 if(jumps!==m.jumps){m.jumps=jumps;if(unseen&&m.hop<0){m.hop=0;m.up=6.4}}
 if(flips!==m.flips){m.flips=flips;m.flip=.001;if(unseen){if(m.hop<0)m.hop=0;m.up=8}}
}
function guestMove(r,dt){
 const m=r.mv;if(!m||!(dt>0))return;
 m.since+=dt;m.t+=dt;
 if(m.track&&r.m===3)return rideTrack(r,dt);
 const k=Math.min(1,m.t/(m.span*1.15)),x=r.x,z=r.z,was=m.h;
 r.x=m.x+(r.X-m.x)*k;r.z=m.z+(r.Z-m.z)*k;
 m.a+=Math.atan2(Math.sin(m.turn-m.a),Math.cos(m.turn-m.a))*(1-Math.exp(-14*dt));r.a=m.a;
 const live=m.air&&m.span<=.4;
 if(m.hop>=0){
  m.hop+=dt;m.h=m.base+m.up*m.hop-7*m.hop*m.hop;
  if(m.h<=m.base){m.h=m.base;m.hop=-1;m.from=m.base;m.squash=.5}
 }else m.h=m.from+((live||r.m!==0?r.h:m.base)-m.from)*k;
 const lift=r.m===0?m.h-m.base:0,up=r.m===0&&(m.hop>=0||live||lift>.05&&m.flying);
 if(m.flying&&!up)m.squash=.5;m.flying=up;
 m.squash=Math.max(0,m.squash-dt*3.1);if(m.flip){m.flip+=dt/.6;if(m.flip>=1)m.flip=0}
 m.v+=((m.h-was)/dt-m.v)*(1-Math.exp(-20*dt));
 r.leap.lift=up?clamp(Math.max(lift,.1)*1.8,0,1):0;r.leap.flip=m.flip;r.leap.v=m.v;r.leap.squash=m.squash;
 const gone=Math.hypot(r.x-x,r.z-z),pace=gone/dt<30?gone/dt:0;
 m.speed+=(pace-m.speed)*(1-Math.exp(-(pace?10:14)*dt));
 const run=clamp((m.speed-2.45)/2.9,0,1),goal=up||!r.moving&&k>=1?0:clamp(m.speed/2.45,0,1)*(1+.23*run);
 r.go+=(goal-r.go)*(1-Math.exp(-14*dt));if(!goal&&r.go<.02)r.go=0;
 if(!up&&pace)r.step+=gone*(r.m===1?1.7:2*PI/(1.91+1.03*run))
}
const guestHeight=r=>(r.mv?r.mv.h:r.h)+(r.zone?0:2.78*r.level);
// Turn whatever was just drawn once around its middle, for a flip that is t of the way through.
function flipAround(start,x,y,z,a,t){
 if(t>0&&t<1)rotateFall(start,x,y,z,Math.sin(a),-Math.cos(a),2*PI*(t+(t*t*(3-2*t)-t)*.65))
}
// Which floor somebody is on. Places away from the open campus have a number of their own, so
// that friends meet on the lower floors of Bass or in a dorm room. The number, the height of the
// floor and, in rooms with a plan of their own, the place in that plan travel together in the
// height of the message. Older pages only see "indoors", as before.
const floorNames=['','Bass Library','Davenport, downstairs','Science Hill','Underground','Beinecke, upstairs','Davenport rooms','College room','Classroom'];
const roomDoors=['WLH','SSS','SPL','SCL'];
function myZone(){
 if(peal.inside||duel||typeof chamber!=='undefined'&&chamber||mode!==0&&!dorm)return 0;
 if(dorm)return !dorm.third?0:dorm.house?6:dorm.academic?roomDoors.includes(dorm.academic.id)?8:0:7;
 return dcDeep?2:inBass?1:sciAway?3:below?4:bkUp||bkRide?5:0
}
const myRoom=()=>dorm?dorm.house?0:dorm.academic?roomDoors.indexOf(dorm.academic.id):dorm.i:smlTier;
// Feet of the player above the terrain. In the music library that is the mezzanine.
const myLift=()=>player.h+(indoorFloor===null?0:indoorFloor-ground(player.x,player.z)-2.78*smlTier);
function myHeight(){
 const zone=myZone(),cent=n=>Math.round(n*100)/100;
 if(!zone)return cent(peerHidden()||mode!==0||player.rooftop||driving?player.h:clamp(myLift(),-900,900));
 const d=dorm,at=n=>clamp(Math.round((n+200)*20),0,9999),spot=d?.seat||d;
 const y=d?d.floor?d.floor(spot.x,spot.z):0:below?vaultGround(player.x,player.z)-ground(player.x,player.z)+player.h:myLift();
 return Number((zone*40+20+cent(clamp(y,-19.9,19.9))+(d?(at(spot.x)*1e4+at(spot.z))*1e-10:0)).toFixed(10))
}
// Read such a height back into the visitor. Anything else stays hidden.
function readZone(r,old){
 r.zone=0;if(!r.hidden||!(r.h>=40))return;
 const n=Math.round(r.h*1e10),spot=n%1e8,cents=(n-spot)/1e8,zone=Math.floor(cents/4000);
 if(!floorNames[zone])return;
 r.zone=zone;r.h=cents/100-zone*40-20;r.room=zone>5;
 if(r.room){
  r.X=Math.floor(spot/1e4)/20-200;r.Z=spot%1e4/20-200;const near=old?.zone===zone&&Math.hypot(old.x-r.X,old.z-r.Z)<15;
  r.x=near?old.x:r.X;r.z=near?old.z:r.Z
 }
}
// Is this visitor somewhere that the player's own view shows?
function seesGuest(r){
 if(!r||r.hidden&&!r.zone)return false;
 const mine=myZone();if(!mine&&peerHidden())return false;
 if(r.room||mine>5)return r.zone===mine&&r.level===myRoom();
 return r.level===smlTier&&(r.zone===mine||Math.hypot(r.x-player.x,r.z-player.z)<70)
}
// Height of a visitor's floor and feet. Under a hillside the floor stays level while the grass
// above it rises, so the floor goes by the terrain at the two ends of the last step.
function guestFeet(r){
 if(r.room)return guestHeight(r);
 const g=ground(r.x,r.z),m=r.mv;if(!r.zone||!m)return g+guestHeight(r);
 return blend(m.g0??m.g1,m.g1,Math.min(1,m.t/(m.span*1.15)))+m.h
}
function drawRoomFriends(){
 for(const r of duo?.live&&!duo.cars&&!duo.ball?roomPeers(duo):[])if(r.room&&seesGuest(r)){
  const from=batch.length,lift=guestFeet(r)-ground(r.x,r.z);
  if(r.dog)drawDan(r.x,r.z,r.a,r.step*2.25,r.go,0,0);else drawNetworkAvatar(r,0);
  drawFriendMark(r,0);
  for(let i=from+1;i<batch.length;i+=9)batch.data[i]+=lift
 }
}
