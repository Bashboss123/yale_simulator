// The doors of Davenport's entries. Each opens as somebody walks up to it, onto a stair hall
// with a way into a suite. Entry H has two doors: the round porch on the terrace and the dark
// green door under it, joined by a stair. What lies behind the doors is not published, so the
// halls are inventions in the manner of the college's other rooms.
//
// Every hall has its own frame: a runs along the front of the building and d runs inward from
// the door's face. Heights are above the threshold. Rooms marked low lie under the terrace.
const dcHalls=new Map(),dcLeaves=[];
let dcLobby=null,dcLow=false;
const porterHalf=1.95,porterWall=.36;
function porterDepth(k){return k==='B'?3.9:k==='C'||k==='D'?4.7:4.5}
function porterReset(){dcHalls.clear();dcLeaves.length=0;dcLobby=null;dcLow=false}
// Called as each doorway is drawn, so that the door is where the wall has it.
function dcOpening(key,f,x,b,{w=.81,h=2.39,low=false,leaf='pine',step=.025}={}){
 const o=f.pt(x,b,0),q=f.pt(x,b,1),e=f.pt(x+1,b,0),n=[q[0]-o[0],q[2]-o[2]],t=[e[0]-o[0],e[2]-o[2]];
 let hall=dcHalls.get(key);
 if(!hall||key==='H'&&!low){
  const old=hall;hall={key,name:'Entry '+key,x:o[0],z:o[2],y:o[1]+step,n,t,blocks:[],spots:[]};
  if(key==='H')Object.assign(hall,{rooms:[
    {name:'Under the terrace',a0:-1.95,a1:1.95,d0:-7.1,d1:-4.9,f:-2.7,c:-.45,low:1,open:true},
    {name:'Garden hall',a0:-3.5,a1:8,d0:-3.85,d1:-.45,f:-2.7,c:-.45,low:1},
    {name:'Stairs to the terrace',a0:5.6,a1:8,d0:-.45,d1:7,f:0,c:3,low:2,ramp:[.3,5.4,-2.7,0]},
    {name:'Entry H',a0:-3.5,a1:5.2,d0:porterWall,d1:7,f:0,c:3.05},
    {name:'Entry H',a0:-3.5,a1:8,d0:7,d1:9.7,f:0,c:3.05}],
   ways:[{a0:5.6,a1:8,d0:-.45,d1:-.45,low:2},{a0:-3.5,a1:5.2,d0:7,d1:7},{a0:5.6,a1:8,d0:7,d1:7}]});
  else Object.assign(hall,{rooms:[{name:'Entry '+key,a0:-porterHalf,a1:porterHalf,d0:porterWall,d1:porterDepth(key),f:0,c:3.05}],ways:[]});
  dcHalls.set(key,hall);if(old)for(const d of old.pending||[]){d.hall=hall;dcLeaves.push(d)}
 }
 const door={hall,x:o[0],z:o[2],y:o[1]+step,n,t,w,h,low,leaf,angle:0};
 if(hall.x===o[0]&&hall.z===o[2]&&!low){door.a=door.d=0;dcLeaves.push(door)}
 else (hall.pending??=[]).push(door)
}
// Once the whole college stands, measure the lower door in its hall's frame.
function porterPlan(){
 for(const d of dcLeaves){[d.a,d.d]=porterLocal(d.hall,d.x,d.z);if(d.low)d.inner=true}
 const h=dcHalls.get('H');if(!h)return;
 const y=dcLeaves.find(d=>d.low)?.y;
 if(y)for(const r of h.rooms){if(r.low===1)r.f=y-h.y;if(r.ramp)r.ramp[2]=y-h.y}
 const [x,z]=porterWorld(h,0,-7.2);dcLeaves.push({hall:h,x,z,y:y||h.y-2.7,n:h.n,t:h.t,w:1.05,h:2.2,low:true,portal:true,angle:0,a:0,d:-7.2})
}
const porterLocal=(o,x,z)=>[(x-o.x)*o.t[0]+(z-o.z)*o.t[1],-(x-o.x)*o.n[0]-(z-o.z)*o.n[1]];
const porterWorld=(o,a,d)=>[o.x+o.t[0]*a-o.n[0]*d,o.z+o.t[1]*a-o.n[1]*d];
const porterLevel=r=>r.low===2||!!r.low===dcLow;
function porterRoom(a,d){
 let best=null,gap=Infinity;
 for(const r of dcLobby.rooms)if(porterLevel(r)){const q=Math.max(r.a0-a,a-r.a1,r.d0-d,d-r.d1,0);if(q<gap){gap=q;best=r}}
 return best||dcLobby.rooms[0]
}
function porterFloor(x,z){
 const [a,d]=porterLocal(dcLobby,x,z),r=porterRoom(a,d),s=r.ramp;
 return dcLobby.y+(s?blend(s[2],s[3],clamp((d-s[0])/(s[1]-s[0]),0,1)):r.f)
}
function porterPass(x,z,view=false){
 const [a,d]=porterLocal(dcLobby,x,z),r=view?.1:.3;let free=false;
 // Looking up or down the inside stair, the view may hang back over the other floor.
 for(const o of dcLobby.rooms)if((porterLevel(o)||view&&a>5.6)&&a>=o.a0+r&&a<=o.a1-r&&d>=o.d0+r&&d<=o.d1-r){free=true;break}
 if(!free)for(const o of dcLobby.ways)if((o.low===2||!dcLow||view&&a>5.6)&&a>=o.a0+r&&a<=o.a1-r&&d>=o.d0-r-.04&&d<=o.d1+r+.04){free=true;break}
 if(!free)for(const o of dcLeaves)if(o.hall===dcLobby&&o.low===dcLow&&(o.portal||o.angle>.6)&&Math.abs(a-o.a)<o.w-r*.7&&d>o.d-(o.inner?r+.3:view?4.4:.9)&&d<o.d+(o.portal?.4:o.inner?dcLobby.rooms[1].d0-o.d:porterWall)+r+.06){free=true;break}
 if(!free)return false;
 return !dcLobby.blocks.some(([i,j,w,l,tall,low])=>(tall||!view)&&!!low===dcLow&&Math.abs(a-i)<w/2+r*.8&&Math.abs(d-j)<l/2+r*.8)
}
// The outside door a person stands in, if they are on its level.
function porterDoorAt(x,z){
 if(!dcLeaves.length||mode||driving||player.rooftop||Math.abs(x-dcOrigin[0])>150||Math.abs(z-dcOrigin[1])>110)return null;
 const [u,v]=dcLocal(x,z);if(u>2||u<-134||Math.abs(v)>36)return null;
 for(const o of dcLeaves){
  if(o.inner)continue;
  const [a,d]=porterLocal(o.hall,x,z);
  if(Math.abs(a-o.a)<o.w-.18&&d>o.d-.5&&d<o.d+.5&&Math.abs(floorUnder(player)+player.h-o.y)<.9)return o
 }
 return null
}
function porterTransition(p){
 if(!dcLobby){
  if(inBass||!dcLeaves.length)return false;
  const o=porterDoorAt(p.x,p.z);if(!o||o.angle<.6)return false;
  const [,d]=porterLocal(o.hall,p.x,p.z);if(d<o.d+(o.portal?.02:.16))return false;
  dcLobby=o.hall;dcLow=!!o.low;inBass=dcDeep=true;
  if(!first)wrightEase={cam:[...cam],yaw,pitch,t:0};return true
 }
 const [a,d]=porterLocal(dcLobby,p.x,p.z);
 if(dcLobby.key==='H'&&a>5.3&&d>-.45)dcLow=d<2.7;
 for(const o of dcLeaves)if(o.hall===dcLobby&&!o.inner&&o.low===dcLow&&Math.abs(a-o.a)<o.w&&d<o.d-.12&&d>o.d-2){
  inBass=dcDeep=false;dcLobby=null;if(!first)wrightEase={cam:[...cam],yaw,pitch,t:0};return true
 }
 return true
}
function porterDoors(dt){
 if(!dcLeaves.length)return;
 const on=!mode&&!driving&&!player.rooftop&&!dorm&&!below&&!shuttleRiding()&&(!inBass||dcLobby),y=dcLobby?porterFloor(player.x,player.z):on?floorUnder(player):0;
 for(const o of dcLeaves){
  let near=on&&(!dcLobby||dcLobby===o.hall)&&Math.abs(player.x-o.x)<4&&Math.abs(player.z-o.z)<4;
  if(near){const [a,d]=porterLocal(o.hall,player.x,player.z);near=Math.hypot((a-o.a)*.8,d-o.d-.15)<(o.portal?3.4:2.4)&&Math.abs(y-o.y)<1.3}
  o.angle=clamp(o.angle+(near?1:-1)*dt*3.4,0,1.5)
 }
}
const porterOpen=()=>dcLeaves.some(d=>d.angle>0);
// The opened leaf nearest the camera. The wall there is cut away while it is ajar.
function porterCut(){
 let best=null,gap=Infinity;
 for(const o of dcLeaves)if(!o.portal&&o.angle>0){const q=Math.hypot(player.x-o.x,player.z-o.z);if(q<gap){gap=q;best=o}}
 return best
}
function porterSpot(){
 if(!dcLobby||dorm)return null;
 const [a,d]=porterLocal(dcLobby,player.x,player.z);
 return dcLobby.spots.find(s=>!!s.low===dcLow&&Math.hypot(a-s.a,d-s.d)<s.r)||null
}
function porterUse(){
 const s=porterSpot();if(!s)return false;
 dorm={i:4,name:collegePlan[4][0],unit:s.unit,x:0,z:2.06,base:ground(player.x,player.z)+4.2,angle:heading+PI,tilt:-.05,blocks:[],spots:[],seat:null};
 player.s=0;heading=0;look=-.14;dormTick(0);toast('Davenport · Suite '+dorm.unit+' · X to return to the hall');return true
}
const pineDoor=[.08,.164,.142],plainTrim=[.95,.94,.9];
// The halls themselves, in one mesh that is only drawn while a door is open or somebody is inside.
function porterRooms(){
 if(!dcHalls.size)return;
 const saved=batch,mid=dcWorld(-60,-10),part={x:mid[0],z:mid[1],a:new Strip(),reach:150,deep:true};
 batches.set('dcentries',part);batch=part.a;
 for(const hall of dcHalls.values()){
  hall.blocks.length=hall.spots.length=0;let low=false;
  const at=(a,d,h)=>{const [x,z]=porterWorld(hall,a,d);return [x,hall.y+h,z]};
  const {face,sheet,kit,box}=roomKit(at,{mark:(a,d,L,D,tall)=>hall.blocks.push([a,d,L,D,!!tall,low])}),{oak,black}=fitout;
  const cream=[.93,.88,.76],trim=plainTrim,green=[.12,.24,.20],glow=[1.55,1.38,1.05],lit=[1.7,1.6,1.36],stop=(a,d,L,D,tall=true)=>hall.blocks.push([a,d,L,D,tall,low]);
  const key=hall.key.charCodeAt(0);
  // One stretch of wall: painted wainscot, a rail, and plaster above. s points into the room.
  const wall=(a,d,A,D,f,c)=>{
   const L=Math.hypot(A-a,D-d);if(L<.02)return;const n=[-(D-d)/L,(A-a)/L],P=(t,h,z)=>at(a+(A-a)*t+n[0]*z,d+(D-d)*t+n[1]*z,h);
   face(P(0,f+1.05,0),P(1,f+1.05,0),P(1,c,0),P(0,c,0),bsPlain,cream);face(P(0,f,0),P(1,f,0),P(1,f+1.05,0),P(0,f+1.05,0),bsPlain,green);
   for(const s of [-1,1])for(const [h,t,z] of [[0,.16,.025],[1.03,.07,.035],[c-f-.1,.1,.05]]){face(P(0,f+h,s*z),P(1,f+h,s*z),P(1,f+h+t,s*z),P(0,f+h+t,s*z),bsPlain,trim);face(P(0,f+h+t,-z),P(1,f+h+t,-z),P(1,f+h+t,z),P(0,f+h+t,z),bsPlain,trim)}
  };
  const above=(a,d,A,D,h,c)=>face(at(a,d,h),at(A,D,h),at(A,D,c),at(a,d,c),bsPlain,cream);
  // A white six-panel door in a wall, with a number beside it.
  const suite=(a,d,turn,f,unit,r=1.0)=>{
   const K=kit(a,d,turn);K.box(0,.03,f,1.14,.06,2.24,trim);K.box(0,.06,f+.02,.92,.05,2.12,shade(trim,.93));
   for(const x of [-.21,.21])for(const [y,h] of [[.2,.6],[.94,.66],[1.72,.28]]){K.box(x,.088,f+y,.31,.01,h,shade(trim,.76));K.box(x,.095,f+y+.03,.25,.012,h-.06,trim)}
   K.box(.37,.12,f+.98,.13,.07,.03,black);K.box(.37,.095,f+.92,.05,.02,.16,black);K.box(.78,.03,f+1.42,.2,.03,.14,[.05,.12,.24]);K.box(.78,.05,f+1.47,.13,.01,.04,[.9,.88,.8]);
   const s=Math.sin(turn),c=Math.cos(turn);hall.spots.push({a:a-s*.62,d:d+c*.62,r,unit,label:'Enter suite '+unit,low})
  };
  const board=(a,d,turn,f)=>{
   const K=kit(a,d,turn);K.box(0,.02,f+1.2,1.3,.04,.85,oak,bsOak);K.box(0,.045,f+1.25,1.2,.012,.75,[.62,.45,.29]);
   for(let i=0;i<9;i++){const g=(i*47+key*13)%17/17;K.box(-.48+(i%5)*.24+g*.05,.056+i*.0006,f+1.3+Math.floor(i/5)*.36+g*.05,.17,.004,.22,[[.96,.94,.88],[.93,.78,.32],[.55,.72,.84],[.86,.45,.38],[.72,.84,.62]][(i+key)%5])}
  };
  const lamp=(a,d,c)=>{if(low){box(a,d,c-.16,.34,.34,.13,lit);box(a,d,c-.05,.4,.4,.05,[.3,.23,.12]);return}box(a,d,c-.5,.03,.03,.5,[.55,.42,.2]);box(a,d,c-.74,.27,.27,.26,lit);for(const x of [-.14,.14])for(const z of [-.14,.14])box(a+x,d+z,c-.77,.025,.025,.32,[.3,.23,.12]);box(a,d,c-.46,.33,.33,.03,[.3,.23,.12])};
  // Risers in stone with an oak rail. dir is the way it climbs along d.
  const stairs=(a0,a1,d0,dir,f,n,rise,run,sides)=>{
   for(let k=0;k<n;k++)box((a0+a1)/2,d0+dir*(k+.5)*run,f,a1-a0,run+.02,(k+1)*rise,shade([.62,.61,.58],.94+.06*(k%2)));
   for(const a of sides){
    for(let k=0;k<n;k++)box(a,d0+dir*(k+.5)*run,f+(k+1)*rise,.03,.03,.88,black);
    const P=(k,h,x)=>at(a+x,d0+dir*k*run,f+k*rise+h);for(const [h,t] of [[.92,.06]])for(const x of [-.035,.035])face(P(0,h,x),P(n,h,x),P(n,h+t,x),P(0,h+t,x),bsBeam,oak);face(P(0,.98,-.035),P(n,.98,-.035),P(n,.98,.035),P(0,.98,.035),bsBeam,oak);box(a,d0,f,.1,.1,1.12,oak,bsBeam)
   }
  };
  // The lining of a doorway through the thick wall.
  const reveal=(a,d,w,h,f,deep)=>{sheet(a-w,d,a+w,d+deep,f+.004,bsLime);sheet(a-w,d,a+w,d+deep,f+h,bsPlain,shade(trim,.8));for(const s of [-1,1])face(at(a+s*w,d,f),at(a+s*w,d+deep,f),at(a+s*w,d+deep,f+h),at(a+s*w,d,f+h),bsPlain,trim);for(const s of [-1,1])box(a+s*(w+.07),d+deep+.02,f,.14,.05,h+.12,trim);box(a,d+deep+.02,f+h,2*w,.05,.12,trim)};
  if(hall.key!=='H'){
   const r=hall.rooms[0],D=r.d1,W=porterHalf,o=dcLeaves.find(q=>q.hall===hall),w=o.w,n=Math.floor((D-1.55)/.28);
   sheet(-W,r.d0,W,D,0,bsSlate);
   sheet(-W,r.d0,.72,D,r.c,bsPlain,shade(trim,.96));sheet(.72,r.d0,W,2.5,r.c,bsPlain,shade(trim,.96));
   wall(-W,r.d0,-w,r.d0,0,r.c);wall(w,r.d0,W,r.d0,0,r.c);above(-w,r.d0,w,r.d0,o.h,r.c);reveal(0,.02,w,o.h,0,porterWall);
   wall(-W,D,-W,r.d0,0,r.c);wall(W,r.d0,W,D,0,4.7);wall(-W,D,W,D,0,r.c);above(.72,D,W,D,r.c,4.7);above(.72,2.5,W,2.5,r.c,4.7);above(.72,2.5,.72,D,r.c,4.7);sheet(.72,2.5,W,D,4.7,bsPlain,trim);
   stairs(.78,W-.03,1.5,1,0,n,.175,.28,[.78]);stop((.74+W)/2,(1.5+D)/2,W-.74,D-1.5);
   suite(-.7,D,PI,0,hall.key+'12');suite(-W,2.75,-PI/2,0,hall.key+'11',.95);board(W,.98,PI/2,0);
   hall.spots.push({a:1.3,d:1.05,r:.62,unit:hall.key+(31+key%4),label:'Go up to suite '+hall.key+(31+key%4),low});
   lamp(-.5,2.1,r.c);box(0,1.0,.008,1.5,.9,.012,[.20,.21,.2]);
   continue
  }
  const [under,garden,rise,upper,back]=hall.rooms,f=garden.f,door=dcLeaves.find(q=>q.hall===hall&&q.inner),porch=dcLeaves.find(q=>q.hall===hall&&!q.low);
  low=true;
  sheet(garden.a0,garden.d0,garden.a1,garden.d1,f,bsSlate);sheet(garden.a0,garden.d0,garden.a1,garden.d1,garden.c,bsPlain,shade(trim,.96));
  if(door){const {a,w,h}=door;wall(garden.a0,garden.d0,a-w,garden.d0,f,garden.c);wall(a+w,garden.d0,garden.a1,garden.d0,f,garden.c);above(a-w,garden.d0,a+w,garden.d0,f+h,garden.c);reveal(a,door.d+.01,w,h,f,garden.d0-door.d);
   box(a+.89,garden.d0+.03,f+.62,.5,.05,1.6,[.98,.7,.33])}
  wall(garden.a0,garden.d1,garden.a0,garden.d0,f,garden.c);wall(garden.a1,garden.d0,garden.a1,garden.d1,f,garden.c);wall(garden.a0,garden.d1,rise.a0,garden.d1,f,garden.c);
  suite(garden.a0,-2.4,-PI/2,f,'H01');suite(2.2,garden.d1,PI,f,'H02');board(-1.2,garden.d1,PI,f);
  for(const a of [-1.8,2.4,6.4])lamp(a,-2.5,garden.c);box(door?.a||0,-3.8,f+.008,1.5,.95,.012,[.2,.21,.2]);
  box(4.3,-.78,f+.42,1.7,.42,.06,oak,bsBeam);for(const x of [-.7,.7])box(4.3+x,-.78,f,.08,.38,.42,oak,bsOak);stop(4.3,-.78,1.7,.46,false);
  low=false;
  // The stair between the two levels.
  const N=16,step=-f/N,run=(rise.ramp[1]-rise.ramp[0])/N;
  stairs(rise.a0+.02,rise.a1-.02,rise.ramp[0],1,f,N,step,run,[rise.a0+.07,rise.a1-.07]);
  sheet(rise.a0,garden.d1,rise.a1,rise.ramp[0],f,bsSlate);sheet(rise.a0,rise.ramp[1],rise.a1,rise.d1,0,bsSlate);
  wall(rise.a1,garden.d1,rise.a1,rise.d1,f,rise.c);wall(rise.a0,rise.d1,rise.a0,garden.d1,f,rise.c);above(rise.a0,garden.d1,rise.a1,garden.d1,garden.c,rise.c);sheet(rise.a0,garden.d1,rise.a1,rise.d1,rise.c,bsPlain,shade(trim,.96));lamp(6.8,2.6,rise.c);
  for(const r of [upper,back]){sheet(r.a0,r.d0,r.a1,r.d1,0,bsOak,[.62,.42,.24]);sheet(r.a0,r.d0,r.a1,r.d1,r.c,bsPlain,shade(trim,.96))}
  const pw=porch.w;wall(upper.a0,upper.d0,-pw,upper.d0,0,upper.c);wall(pw,upper.d0,upper.a1,upper.d0,0,upper.c);above(-pw,upper.d0,pw,upper.d0,porch.h,upper.c);reveal(0,.02,pw,porch.h,0,porterWall);
  wall(upper.a0,back.d1,upper.a0,upper.d0,0,upper.c);wall(upper.a1,upper.d0,upper.a1,upper.d1,0,upper.c);wall(upper.a1,upper.d1,rise.a0,upper.d1,0,upper.c);wall(back.a1,back.d0,back.a1,back.d1,0,back.c);wall(back.a0,back.d1,back.a1,back.d1,0,back.c);
  suite(-2.2,back.d1,PI,0,'H11');suite(1.1,back.d1,PI,0,'H12');suite(4.4,back.d1,PI,0,'H14');board(6.7,back.d1,PI,0);
  // A mantel with two armchairs, a rug and a round table for the mail.
  {const K=kit(upper.a0,3.6,-PI/2);K.box(0,.16,0,2.1,.32,1.25,trim);K.box(0,.2,1.25,2.35,.42,.08,trim);K.box(0,.33,.1,1.1,.02,.86,black);K.box(0,.34,.1,.7,.02,.12,[1.6,.62,.18]);K.box(0,.06,1.5,1.5,.05,1.0,[.3,.2,.11],bsOak);K.box(0,.09,1.58,1.34,.02,.84,[.36,.46,.44]);stop(upper.a0+.2,3.6,.45,2.3,false)}
  box(-1.1,3.6,.006,2.6,2.6,.012,[.10,.17,.30]);box(-1.1,3.6,.012,2.2,2.2,.01,[.52,.42,.28]);box(-1.1,3.6,.017,2.0,2.0,.01,[.12,.2,.34]);
  for(const s of [-1,1]){const K=kit(-1.35,3.6+s*1.5,s>0?PI:0);K.box(0,0,.12,.78,.74,.3,[.38,.1,.08]);K.box(0,-.32,.12,.78,.18,.85,[.36,.09,.075]);for(const x of [-.36,.36])K.box(x,.02,.12,.14,.7,.52,[.36,.09,.075]);K.box(0,.04,.42,.52,.56,.1,[.46,.13,.1]);stop(-1.35,3.6+s*1.5,.85,.85,false)}
  box(3.4,4.4,0,.12,.12,.7,oak,bsBeam);box(3.4,4.4,.7,.9,.9,.04,oak,bsBeam);box(3.4,4.4,.74,.2,.2,.24,[.2,.3,.42]);for(let k=0;k<5;k++)box(3.4+.09*Math.cos(k*1.26),4.4+.09*Math.sin(k*1.26),.98,.12,.12,.13,[[.9,.8,.3],[.86,.86,.82],[.72,.3,.36]][k%3]);stop(3.4,4.4,.9,.9,false);
  lamp(-1.1,3.6,upper.c);lamp(3.2,2.4,upper.c);lamp(.5,8.4,back.c);lamp(5.4,8.4,back.c)
 }
 batch=saved
}
// Leaves in the opening that is cut away at the moment.
function drawPorterLeaves(){
 const o=porterCut();if(!o)return;
 const at=(a,d,h)=>[o.x+o.t[0]*a-o.n[0]*d,o.y+h,o.z+o.t[1]*a-o.n[1]*d],one=o.leaf==='green',color=o.leaf==='green'?[.05,.10,.085]:o.leaf==='dark'?[.05,.075,.075]:pineDoor;
 for(const s of one?[-1]:[-1,1]){
  const w=(one?2:1)*o.w-.012,c=Math.cos(o.angle),q=Math.sin(o.angle),P=(x,h,z)=>at(s*o.w-s*(x*c-z*q),x*q+z*c+.05,h);
  const slab=(a,b,h,t,e,f,col)=>{for(const z of [e,f])quad(P(a,h,z),P(b,h,z),P(b,t,z),P(a,t,z),bsPlain,col);quad(P(b,h,e),P(b,h,f),P(b,t,f),P(b,t,e),bsPlain,shade(col,.8));quad(P(a,t,e),P(b,t,e),P(b,t,f),P(a,t,f),bsPlain,col)};
  slab(.01,w,.01,o.h-.02,-.025,.025,color);
  const cols=one?[[.12,w/2-.05],[w/2+.05,w-.12]]:[[.1,w-.1]];
  for(const z of [-1,1]){for(const [a,b] of cols)for(const [h,t] of [[.18,.72],[.86,1.4],[1.54,o.h-.2]]){slab(a,b,h,t,z*.025,z*.034,shade(color,1.9));slab(a+.03,b-.03,h+.03,t-.03,z*.034,z*.04,shade(color,1.3))}slab(w-.12,w-.05,.98,1.08,z*.03,z*.075,[1,.732,.304])}
 }
}
