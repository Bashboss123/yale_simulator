// Shared Veo scooters. They stand where Veo's public New Haven feed (GBFS, read on
// 2026-12-29) showed them parked: east and south of the campus origin in meters, then how
// many stood together. Each group moves to the nearest open pavement.
// Feed: https://cluster-prod.veoride.com/api/shares/name/nhv/gbfs
const scooterGroups=[[165,359,11],[213,-3,10],[-86,-453,10],[328,-760,8],[522,-5,8],[358,600,7],[423,178,6],[510,-449,5],[80,227,5],[331,-277,5],[1023,-615,4],[588,202,4],[244,1242,4],[958,713,4],[1142,176,4],[-901,-113,4],[1447,-1328,4],[505,-1255,4],[-159,297,4],[-167,636,3],[-1396,190,3],[1386,631,3],[-487,14,3],[-1102,-813,2],[1178,-274,2],[590,-114,2],[-470,900,2],[1430,90,2],[90,-382,2],[415,-208,2],[-762,-474,2],[-328,845,2],[1478,-529,2],[-1445,395,2],[439,136,2],[-403,-1231,2],[-173,664,2],[1149,632,1],[-685,-923,1],[-355,-1066,1],[905,-62,1],[-788,270,1],[904,50,1],[976,623,1],[-614,175,1],[-33,-156,1],[-798,360,1],[-727,-859,1],[-679,-945,1],[636,416,1],[774,744,1],[1161,-841,1],[-309,331,1],[-535,-1283,1],[775,699,1],[509,627,1],[-365,767,1],[288,1172,1],[765,-175,1],[381,207,1],[607,-252,1],[520,294,1],[-407,1307,1],[-742,-344,1],[1188,936,1],[1122,1469,1],[-201,396,1],[754,722,1],[204,1287,1]];
const scooters=[],scooterStands=[],scooterTeal=[.03,.6,.59],scooterDeck=.17,scooterPace=10,scooterRush=14.5;
let scoot=null,nearScooters=[],scooterLook=0;
// Room for one parked scooter: pavement or grass, clear of the roadway, doors and furniture.
function scooterRoom(x,z){
 if(Math.abs(x)>R-40||Math.abs(z)>R-40||onSteps(x,z)||supportAt(x,z)>-Infinity||streetGap(x,z)<.45||doorBlocks(x,z,.5))return false;
 for(const [u,v] of [[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]])if(heightAt(x+u,z+v))return false;
 if(Math.abs(ground(x+.6,z)-ground(x-.6,z))>.17||Math.abs(ground(x,z+.6)-ground(x,z-.6))>.17)return false;
 for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const o of obstacleCells.get(obstacleKey(x+i*8,z+j*8))||[])if(Math.hypot(o.x-x,o.z-z)<o.r+.75)return false;
 return !entrances.some(d=>Math.abs(d.x-x)<2.6&&Math.abs(d.z-z)<2.6)
}
function placeScooters(){
 scooters.length=scooterStands.length=0;scoot=null;nearScooters=[];scooterLook=0;
 if(!campusActive||pathNodes.length<3)return;
 for(const [east,south,count] of scooterGroups){
  const [X,Z]=campusXY(east,south),n=Math.min(8,count);
  if(Math.abs(X)>R-60||Math.abs(Z)>R-60)continue;
  const near=[],along=(x,z,u,v)=>near.push([Math.hypot(x-X,z-Z),x,z,u,v]);
  for(const p of pathNodes){
   if(Math.abs(p.x-X)>60||Math.abs(p.z-Z)>60)continue;
   const q=p.adj[0];if(!q)continue;
   const l=Math.hypot(q.x-p.x,q.z-p.z)||1;along(p.x,p.z,(q.x-p.x)/l,(q.z-p.z)/l)
  }
  // Streets beyond the campus have no footpaths on the map, so follow the curb there.
  if(near.length<12)for(const s of streetCells.get(Math.floor(X/24)*65536+Math.floor(Z/24))||[])if(s.wide)
   for(let t=1;t<s.L;t+=3)for(const k of [-1,1])along(s.x+s.u*t-k*s.v*(s.r+1),s.z+s.v*t+k*s.u*(s.r+1),s.u,s.v);
  near.sort((a,b)=>a[0]-b[0]);let best=null;
  for(const [d,px,pz,u,v] of near.slice(0,90)){
   if(best&&d+2.3>best.cost)break;
   for(const off of [1.15,-1.15,1.8,-1.8,2.5,-2.5]){
    // A row along the path, each one square to it.
    const cost=d+Math.abs(off)*2,row=[];if(best&&cost>=best.cost)continue;
    let missed=0;
    for(let k=0;k<n&&missed<=n*.3;k++){
     const i=k%2?n-1-(k>>1):k>>1,t=(i-(n-1)/2)*.66,x=px+u*t-v*off,z=pz+v*t+u*off;
     if(scooterRoom(x,z)&&!scooters.some(o=>Math.abs(o.x-x)<.9&&Math.abs(o.z-z)<.9))row.push([x,z]);else missed++
    }
    if(missed>n*.3)continue;
    best={cost:cost+missed*6,row,a:Math.atan2(v*off,u*off)}
   }
  }
  if(!best)continue;
  const spot={x:0,z:0,count:best.row.length};
  best.row.forEach(([x,z],i)=>{
   spot.x+=x/best.row.length;spot.z+=z/best.row.length;
   scooters.push({id:scooters.length,x,z,a:best.a+.09*Math.sin(i*7.3+east),lean:.085,tip:0})
  });
  scooterStands.push(spot)
 }
}
// The machine itself, front along -z: a wide deck on two small wheels, a tall stem with
// the battery in it, a display between the grips, mudguards and lamps.
const scooterModels={};
function scooterModel(near){
 if(scooterModels[near])return scooterModels[near];
 const start=batch.length,black=[.075,.08,.088],dark=[.15,.155,.165],steel=[.5,.52,.54],pt=(r,h,f)=>[r,h,-f],n=near?10:5,ring=bikeRing(n);
 const pipe=(points,r,color,id=gloss)=>smoothRows(points.map((p,k)=>{
  const a=points[Math.max(0,k-1)],b=points[Math.min(points.length-1,k+1)],y=b[1]-a[1],z=b[2]-a[2],l=Math.hypot(y,z)||1,q=Array.isArray(r)?r[k]:r;
  return ring.map(([u,v])=>pt(p[0]+q*u,p[1]+q*v*z/l,p[2]-q*v*y/l))
 }),color,id);
 const across=(a,b,h,f,r,color,id=gloss)=>smoothRows([[a,0],[a,r],[b,r],[b,0]].map(([x,q])=>ring.map(([u,v])=>pt(x,h+q*u,f+q*v))),color,id);
 // Rounded slabs stacked from below: height, half width, back and front.
 const slab=(rows,color,id=gloss)=>smoothRows(rows.map(([h,w,b,f])=>[[-w,b+.03],[-w+.03,b],[w-.03,b],[w,b+.03],[w,f-.05],[w-.05,f],[-w+.05,f],[-w,f-.05]].map(([r,z])=>pt(r,h,z))),color,id);
 for(const f of [-.5,.52]){
  const m=near?18:9,w=bikeRing(m),at=(u,r)=>w.map(([i,k])=>pt(u,.125+r*i,f+r*k));
  smoothRows([at(-.03,.06),at(-.036,.1),at(-.02,.122),at(0,.126),at(.02,.122),at(.036,.1),at(.03,.06)],black,matte);
  smoothRows([at(-.034,0),at(-.034,.07),at(.034,.07),at(.034,0)],dark);
  // Mudguard over the back of the wheel.
  if(near)smoothRows(Array.from({length:7},(_,k)=>{const t=(f<0?.45:.3)+k*.33,q=.15;return [-.05,-.044,0,.044,.05].map((u,i)=>{const d=q+(i%4?.008:-.012);return pt(u,.125+d*Math.sin(t),f+(f<0?-1:1)*-d*Math.cos(t)*(f<0?1:-1))})}),black,gloss,false)
 }
 slab([[.085,.0,-.36,.34],[.085,.07,-.36,.34],[.1,.09,-.39,.36],[.15,.096,-.4,.37],[.158,.09,-.39,.36]],scooterTeal);
 slab([[.156,.084,-.38,.33],[.17,.084,-.38,.33],[.171,.08,-.375,.325],[.171,0,-.375,.325]],black,matte);
 for(const s of near?[-1,1]:[])pipe([[s*.06,.13,-.36],[s*.055,.125,-.5]],.013,steel);
 // Neck, battery stem and headset.
 pipe([[0,.13,.3],[0,.2,.4],[0,.33,.455]],[.045,.05,.052],scooterTeal);
 pipe([[0,.125,.54],[0,.27,.5],[0,.34,.468]],[.022,.034,.05],dark);
 pipe([[0,.32,.47],[0,.36,.462],[0,.86,.372],[0,.9,.365]],[.04,.056,.053,.035],scooterTeal);
 pipe([[0,.88,.368],[0,1.13,.325]],.024,dark);
 // Bars, grips, levers, bell, display and lamps.
 across(-.29,.29,1.14,.323,.014,dark);
 for(const s of [-1,1])across(s*.17,s*.3,1.14,.323,.021,black,matte);
 slab([[1.135,.0,.29,.4],[1.135,.055,.29,.4],[1.185,.055,.295,.38],[1.19,.045,.3,.37],[1.19,0,.3,.37]],black);
 const flat=(w,h,k,f,g,color)=>flatPanel(pt(-w,h,f),pt(w,h,f),pt(w,k,g),pt(-w,k,g),color,gloss);
 flat(.032,1.192,1.193,.31,.36,[.2,.95,.86]);flat(.03,.94,.985,.415,.408,[1.7,1.66,1.5]);
 flatPanel(pt(.035,.19,-.405),pt(-.035,.19,-.405),pt(-.035,.225,-.4),pt(.035,.225,-.4),[1.35,.05,.04],gloss);
 if(near){
  slab([[.93,.0,.35,.4],[.93,.036,.35,.4],[1.0,.036,.335,.395],[1.0,0,.335,.395]],black);
  for(const s of [-1,1])across(s*.13,s*.25,1.13,.365,.006,steel);
  // Kickstand on the left.
  pipe([[-.085,.1,-.05],[-.2,.012,-.09]],.009,steel);
  // Light band down the stem.
  flat(.012,.42,.82,.505,.433,[.72,1.05,.98])
 }
 const v=new Float32Array(batch.slice(start));batch.length=start;
 return scooterModels[near]=v
}
function drawScooter(s){
 const {x,z,a}=s,d=Math.hypot(cam[0]-x,cam[2]-z);
 const v=scooterModel(d<13),y=ground(x,z)+(s.h||0),c=Math.cos(a),q=Math.sin(a),start=batch.length;
 for(let i=0;i<v.length;i+=9)batch.push(x+v[i]*c-v[i+2]*q,y+v[i+1],z+v[i]*q+v[i+2]*c,v[i+3],v[i+4],v[i+5],v[i+6]*c-v[i+8]*q,v[i+7],v[i+6]*q+v[i+8]*c);
 const lean=s.tip?s.tip*1.44*(s.way||1):-(s.lean||0);
 if(lean)rotateFall(start,x,y+.02,z,c,q,lean)
}
function drawScooters(){
 if(below||inBass||sciAway)return;
 for(const s of scooters){
  const dx=s.x-cam[0],dz=s.z-cam[2],d=dx*dx+dz*dz;
  if(s===scoot||s.gone||d>105*105||d>64&&dx*dir[0]+dz*dir[2]<-2)continue;
  drawScooter(s)
 }
}
// Standing on the deck, one foot ahead of the other, both hands on the bars.
const scooterPose=()=>({scoot:true,hands:[[-.24,.98,.3],[.24,.98,.3]],...(Math.abs(player.s)>8?{lean:.07}:{})});
function scooterRider(p){
 const from=batch.length;
 drawScooter({x:p.x,z:p.z,a:p.a});
 person(p.x,p.z,p.a,0,false,colors[hood],skins[skin],hairs[hair],0,scooterDeck,false,scooterPose(),true);
 if(p.lean)rotateFall(from,p.x,floorUnder(p),p.z,Math.cos(p.a),Math.sin(p.a),p.lean*.85)
}
function scooterNear(){
 if(scootSpill||mode!==0||driving||player.h>.3||player.rooftop||sequence||resting||below||inBass||sciAway||inMatch()||danActive())return null;
 let best=null,gap=1.9;
 for(const s of nearScooters){const d=Math.hypot(s.x-player.x,s.z-player.z);if(d<gap&&!s.slide&&!s.gone&&!s.used){gap=d;best=s}}
 return best
}
function takeScooter(s){
 if(travelLock())return toast(travelLock());
 const p=player;standUp();resetMotion();mode=1;keys={};joystick=[0,0];p.h=0;
 scoot=s;s.fresh=time+2.5;s.lean=s.tip=0;
 sequence={kind:'scoot',t:0,duration:.85,from:[p.x,p.z,p.a],at:[s.x,s.z,s.a],heading};
 refresh();toast('Veo scooter · Shift for full speed · F to step off',2800)
}
function scooterMount(q){
 // The machine rolls out of the rack toward the rider and turns to face the street ahead.
 const p=player,t=easeAt(q.t,0,.6),s=scoot;if(!s){sequence=null;return}
 const x=blend(q.at[0],q.from[0],.45*t),z=blend(q.at[1],q.from[1],.45*t);
 const ok=!heightAt(x,z)&&!doorBlocks(x,z,.25);
 s.x=ok?x:q.at[0];s.z=ok?z:q.at[1];s.a=turnTo(q.at[2],q.heading,t);
 const on=easeAt(q.t,.2,.8);
 p.x=blend(q.from[0],s.x,on);p.z=blend(q.from[1],s.z,on);p.a=turnTo(q.from[2],q.heading,t);
 sequenceCamera(p.x,ground(p.x,p.z)+1.12,p.z,q.heading,look,zoom);
 if(q.t>=q.duration){sequence=null;p.x=s.x;p.z=s.z;p.a=heading=q.heading;p.lastTurn=heading}
}
function scooterMountActors(q,hero){
 const p=player,on=easeAt(q.t,.2,.8);
 drawScooter({...scoot,tip:0,lean:0});
 hero(p.x,p.z,p.a,q.t>.62?scooterPose():{step:on,reach:.25*Math.sin(PI*on)},scooterDeck*easeAt(q.t,.45,.75))
}
// Leave it on its stand beside the rider.
function parkScooter(){
 const s=scoot,p=player;if(!s)return;
 scoot=null;sequence=sequence?.kind==='scoot'?null:sequence;
 let spot=[p.x,p.z];
 for(const side of [.62,-.62]){const at=localXZ(p.x,p.z,p.a,side,0);if(!heightAt(...at)&&!doorBlocks(...at,.2)&&!vehicleAt(...at)){spot=at;break}}
 Object.assign(s,{x:spot[0],z:spot[1],a:p.a,lean:.085,tip:0,slide:null});
 if(mode===1)mode=0;
 p.s=0;p.lean=0;phase=0;scooterLook=0
}
function leaveScooter(){
 parkScooter();keys={};refresh();toast('Scooter parked',1500)
}
// Crashing, by the rules of a motorcycle crash: rider and scooter part ways, tumble and
// slide, and the rider gets up while the scooter stays where it fell.
const scooterFall=4.2,spillTime=2.35;
let scootSpill=null;
// force is the speed of the blow and (dx, dz) the way it pushes.
function scooterCrash(dx,dz,force,over=false){
 const s=scoot,p=player;if(!s||scootSpill)return;
 // However fast the ride was, nobody is thrown further than a street's width.
 const speed=p.s,r={x:p.x,z:p.z,a:p.a,s:clamp(speed,-9.6,9.6),id:s.id,parked:false};
 tossBike(r,dx,dz,Math.min(force,13));const q=r.wreck;q.mine=q.bare=true;
 if(over){
  // Nothing behind the thing we hit: over the bars, headfirst.
  const X=Math.sin(p.a)*Math.sign(speed||1),Z=-Math.cos(p.a)*Math.sign(speed||1),v=Math.min(10.5,Math.abs(speed));
  Object.assign(q.rider,{vx:X*v*.62,vz:Z*v*.62,up:3.4+v*.2});q.dx=X;q.dz=Z;q.flip=Math.abs(speed)>11
 }
 scoot=null;mode=0;s.gone=true;s.slide=null;p.s=p.lean=p.h=p.v=0;phase=0;stride=0;keys={};joystick=[0,0];
 scootSpill={r,s};crashSound(Math.max(4,force*.7));campusEvent('crash',p.x,p.z);
 toast('Wipeout!  ·  Walk back to the scooter to ride again',3200);refresh()
}
// Riding into something solid. (ox, oz) is where this frame began.
function scooterBump(moved,wanted){
 const p=player,v=Math.abs(p.s);
 if(!scoot||sequence||v<scooterFall||moved>.45*wanted)return false;
 const k=Math.sign(p.s),X=Math.sin(p.a)*k,Z=-Math.cos(p.a)*k,wall=[.5,.9,1.3].some(d=>heightAt(p.x+X*d,p.z+Z*d)||vehicleAt(p.x+X*d,p.z+Z*d)||doorBlocks(p.x+X*d,p.z+Z*d,.25));
 scooterCrash(-X,-Z,v*1.35,!wall);return true
}
function scooterStruck(){
 if(!scoot||sequence||scoot.fresh>time)return;
 const p=player,c=Math.cos(p.a),s=Math.sin(p.a);
 for(const group of [fleet,riders,shuttleBuses,patrols()])for(const o of group){
  if(o.wreck||!(o.s>3)||Math.abs(o.x-p.x)>9||Math.abs(o.z-p.z)>9)continue;
  if(!footprintDepth(o.x,o.z,o.a,(o.motor?.35:o.next?1.22:.91)+.12,halfLength(o)+.12,p.x,p.z,c,s,.22,.58))continue;
  // Only when it runs into us, not when we brush along its side.
  const X=Math.sin(o.a),Z=-Math.cos(o.a),near=(p.x-o.x)*X+(p.z-o.z)*Z;
  if(near<halfLength(o)*.45||o.s-p.s*(s*X-c*Z)<2.5)continue;
  scooterCrash(X,Z,Math.max(6,o.s));o.s*=.2;o.brake=true;return
 }
}
function spillStep(dt){
 const {r}=scootSpill,q=r.wreck,p=player,b=q.bike;
 // A step of no time would count as a landing and lose the launch.
 if(dt){q.age+=dt;tumbleBody(b,dt,true);tumbleBody(q.rider,dt,false)}
 r.x=b.x;r.z=b.z;r.a=q.angle+q.side*q.spin*(1-Math.exp(-2*q.age))*.56;
 p.x=q.rider.x;p.z=q.rider.z;
 if(q.age>=spillTime){
  endSpill();p.a=heading=q.angle;
  const free=(x,z)=>!heightAt(x,z)&&!doorBlocks(x,z,.3)&&!vehicleAt(x,z);
  if(!free(p.x,p.z)){let at=null;for(let i=0;i<40&&!at;i++){const x=p.x+(.8+i*.09)*Math.sin(i*2.4),z=p.z+(.8+i*.09)*Math.cos(i*2.4);if(free(x,z))at=[x,z]}[p.x,p.z]=at||clearPoint(p.x,p.z)}
  refresh();return
 }
 sequenceCamera(blend(p.x,r.x,.28),ground(p.x,p.z)+1.15+q.rider.h*.38,blend(p.z,r.z,.28),heading,-.3,6.2)
}
function endSpill(){
 const {r,s}=scootSpill,q=r.wreck;scootSpill=null;scooterLook=0;
 Object.assign(s,{x:r.x,z:r.z,a:r.a,h:0,lean:0,tip:1,way:q.side,slide:null,gone:false})
}
function drawSpill(){
 const {r}=scootSpill,start=batch.length;
 drawScooter({x:r.x,z:r.z,a:r.a});drawWreck(r,start,ground(r.x,r.z))
}
// Parked scooters stop people on foot and on a bike, and go flying when a car meets one.
function scooterBlocks(x,z){
 if(player.h>.85)return false;
 for(const s of nearScooters){
  if(s===scoot||s.gone||s.slide||scoot?.fresh>time)continue;
  const reach=s.tip?.2:.33,gap=Math.hypot(x-s.x,z-s.z);
  if(gap<reach&&gap<Math.hypot(player.x-s.x,player.z-s.z))return true
 }
 return false
}
function knockScooter(s,dx,dz,speed){
 const c=Math.cos(s.a),q=Math.sin(s.a),k=clamp(speed*.55,1.4,9);
 s.way=dx*c+dz*q<0?-1:1;s.slide={vx:dx*k,vz:dz*k,vy:clamp(speed*.2,.4,3.4),spin:(s.id%2?1:-1)*k*.3};
 s.h=s.h||0;s.tip=s.tip||.05
}
function scooterStep(dt){
 scooterLook-=dt;
 if(scooterLook<=0){scooterLook=.4;nearScooters=scooters.filter(s=>s!==scoot&&Math.abs(s.x-player.x)<75&&Math.abs(s.z-player.z)<75)}
 if(scoot&&!sequence){if(mode!==1)parkScooter();else{scoot.x=player.x;scoot.z=player.z;scoot.a=player.a}}
 scooterStruck();
 for(const s of nearScooters){
  const m=s.slide;if(s.gone)continue;
  if(!m){
   for(const group of [fleet,patrols()])for(const c of group){
    if(c===driving||!(c.s>2)||Math.abs(c.x-s.x)>2.4||Math.abs(c.z-s.z)>2.4)continue;
    if(footprintDepth(c.x,c.z,c.a,.93,2.13,s.x,s.z,1,0,.2,.2)){knockScooter(s,Math.sin(c.a),-Math.cos(c.a),c.s);break}
   }
   continue
  }
  const x=s.x+m.vx*dt,z=s.z+m.vz*dt;
  if(heightAt(x,z)||doorBlocks(x,z,.25)){m.vx*=-.25;m.vz*=-.25}else{s.x=x;s.z=z}
  s.a+=m.spin*dt;s.h=Math.max(0,s.h+m.vy*dt);m.vy-=13*dt;s.tip=Math.min(1,s.tip+dt*3.2);
  if(!s.h){const k=Math.exp(-dt*3.4);m.vx*=k;m.vz*=k;m.spin*=k;if(m.vy<-2)m.vy*=-.24;else m.vy=0;if(s.tip>=1&&Math.hypot(m.vx,m.vz)<.15)s.slide=null}
 }
}
function scooterMap(c,X,Z,w,big){
 for(const s of scooterStands){
  const x=X(s.x),y=Z(s.z);if(x<0||y<0||x>w||y>w)continue;
  dot(c,x,y,big?7:6,'#06302f');dot(c,x,y,big?5:4,'#22d3c5')
 }
}
