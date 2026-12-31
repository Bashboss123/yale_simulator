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
 return (c*1000+leap.jumps%10*100+leap.flips%10*10+ +offGround())/1e5
}
// A new packet for visitor r. coded is false for a page from before jumps were sent.
function guestNews(r,old,coded){
 if(old){r.wheel=old.wheel;r.rides=old.rides} // the car under a friend stays theirs between two messages
 const n=coded?Math.round(r.cycle*1e5):0,air=n%10===1,flips=Math.floor(n/10)%10,jumps=Math.floor(n/100)%10,key=[r.X,r.Z,r.h,r.a,n].join();
 let m=r.mv=old?.mv;r.go=old?.go||0;r.step=old?.step||0;r.leap=old?.leap;
 if(!m){
  m=r.mv={key,span:.15,since:0,t:9,x:r.X,z:r.Z,from:r.h,h:r.h,base:air?0:r.h,turn:r.a,a:r.a,air,jumps,flips,hop:-1,up:0,flip:0,v:0,speed:0,squash:0};
  r.leap={lift:0,flip:0,v:0,squash:0};return
 }
 if(key===m.key){r.a=m.a;return}
 // Learn how often news comes, but not from a pause when nothing happened.
 if(m.since<1.7&&(m.since<2.4*m.span||r.moving&&m.moving))m.span=blend(m.span,clamp(m.since,.06,1.4),.4);
 const far=Math.hypot(r.x-r.X,r.z-r.Z)>=15;
 Object.assign(m,{key,since:0,t:0,x:far?r.X:r.x,z:far?r.Z:r.z,from:m.h,turn:r.a,air,moving:r.moving});
 r.a=m.a;if(!air)m.base=r.h;
 // With frequent news the reported height draws the jump. Otherwise play the whole arc here.
 const unseen=!air||m.span>.4;
 if(jumps!==m.jumps){m.jumps=jumps;if(unseen&&m.hop<0){m.hop=0;m.up=6.4}}
 if(flips!==m.flips){m.flips=flips;m.flip=.001;if(unseen){if(m.hop<0)m.hop=0;m.up=8}}
}
function guestMove(r,dt){
 const m=r.mv;if(!m||!(dt>0))return;
 m.since+=dt;m.t+=dt;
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
const guestHeight=r=>(r.mv?r.mv.h:r.h)+2.78*r.level;
// Turn whatever was just drawn once around its middle, for a flip that is t of the way through.
function flipAround(start,x,y,z,a,t){
 if(t>0&&t<1)rotateFall(start,x,y,z,Math.sin(a),-Math.cos(a),2*PI*(t+(t*t*(3-2*t)-t)*.65))
}
