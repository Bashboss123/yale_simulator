// The two mapped pavilions have a separate walkable level beneath Cross Campus.
// South threshold from OSM node 7502344062. North door and interior estimated.
const bassOrigin=campusXY(169.4,-133.4),bassDoors=[{u:4.4,v:-23,side:'North'},{u:1.7,v:25.5,side:'South'}];
for(const d of bassDoors)d.name='Bass Library ('+d.side+')';
let wrightHint=false,bassReady=false,inBass=false,bassFloor=0;
const bassFurniture=[];
function bassXZ(u,v){return [bassOrigin[0]+u*bkC-v*bkS,bassOrigin[1]+u*bkS+v*bkC]}
function bassUV(x,z){
 const a=x-bassOrigin[0],b=z-bassOrigin[1];return [a*bkC+b*bkS,b*bkC-a*bkS]
}
function bassClear(x,z){
 if(!bassReady||Math.abs(x-bassOrigin[0])>25||Math.abs(z-bassOrigin[1])>32)return false;
 const [u,v]=bassUV(x,z);
 return bassDoors.some(d=>u>=-5&&u<d.u+5&&Math.abs(v-d.v)<2.2)
}
function bassPass(x,z){
 if(bassReady&&Math.abs(x-bassOrigin[0])<105&&Math.abs(z-bassOrigin[1])<75){
  const [i,j]=bassUV(x,z);
  if(bassCourt(i,j,.32)||Math.hypot(i+99,j-12.15)<2.29)return -1
 }
 if(!bassReady||Math.abs(x-bassOrigin[0])>24||Math.abs(z-bassOrigin[1])>32)return 0;
 const [u,v]=bassUV(x,z);
 for(const d of bassDoors)if(u>=-5&&u<d.u+.23&&Math.abs(v-d.v)<1.81)
  return u>d.u-.96&&Math.abs(v-d.v)<1.21?1:-1;
 return 0
}
// Yale's two-level Bass guide defines the zones. The 2019 renovation moved
// the main collection downstairs. Coordinates below are in the pavilion frame.
let bassLower=false,bassFlight=null,wrightRide=null;
const bassFlights=[[-41,-33],[-22,-30]];
const wrightCenter=[-99,12.15],wrightRise=1.6;
const bassCourts=[-12.5,14.5];
function bassCourt(u,v,pad=0){
 return Math.abs(u+56)<5+pad&&Math.abs(Math.abs(v-1)-13.5)<5+pad
}
// The mouth of the stair, where the railing opens toward the nave.
const wrightMouth=[-99,9.72];
let wrightPending=false,wrightEase=null;
function wrightNear(){
 if(dcDeep||!bassReady||!naveFrame||mode||below||dorm||peal.inside||smlTier||player.rooftop||resting||sequence||bassLower||wrightRide)return false;
 const [u,v]=bassUV(player.x,player.z);
 return Math.hypot(u-wrightMouth[0],v-wrightMouth[1])<3.3&&v<11&&u< -96.4&&(inBass||smlHere()>=0)
}
// Walking into the mouth takes the stairs without a key.
function wrightWalkIn(p){
 if(p.s<.3||p.h>.6)return;
 const [u,v]=bassUV(p.x,p.z);
 if(Math.abs(u-wrightMouth[0])>.95||v<9.2||v>10.4||!wrightNear())return;
 const a=time-(p.wayAt??-9)<.25&&!first?p.course:p.a;
 if(-Math.cos(a)*bkC-Math.sin(a)*bkS>.45)wrightPending=true
}
const wrightTurn=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
function wrightStart(){
 wrightPending=false;
 const from=bassUV(player.x,player.z),lead=clamp(Math.hypot(from[0]+99,from[1]-10.84)/2.5,.2,1.5);
 wrightRide={up:inBass,t:0,from,lead,time:lead+3.3+.75,cam:[...cam],yaw,pitch};
 inBass=true;wrightEase=null;keys={};joystick=[0,0];player.h=player.v=player.s=0;
 wrightTick(0)
}
function wrightTick(dt){
 const r=wrightRide,ring=1.31,start=r.up?1.5*PI:-.5*PI,way=r.up?-1:1;
 if(!menu)r.t=Math.min(1,r.t+dt/r.time);
 const s=r.t*r.time,k=clamp((s-r.lead)/3.3,0,1),out=clamp((s-r.lead-3.3)/.75,0,1);
 // Walk from wherever F was pressed to the first tread, around once, and off past the mouth.
 const a=start+way*k*2*PI,exit=[-99+way*1.9,9.25];
 let u=-99+ring*Math.cos(a),v=12.15+ring*Math.sin(a),du=-way*Math.sin(a),dv=way*Math.cos(a);
 if(s<r.lead){
  const t=s/r.lead,m=[-99-way*.5,9.75],q=1-t;du=2*q*(m[0]-r.from[0])+2*t*(u-m[0]);dv=2*q*(m[1]-r.from[1])+2*t*(v-m[1]);
  u=q*q*r.from[0]+2*q*t*m[0]+t*t*u;v=q*q*r.from[1]+2*q*t*m[1]+t*t*v
 }else if(out){
  const m=[-99+way*.7,10.1],q=1-out;du=2*q*(m[0]-u)+2*out*(exit[0]-m[0]);dv=2*q*(m[1]-v)+2*out*(exit[1]-m[1]);
  u=q*q*u+2*q*out*m[0]+out*out*exit[0];v=q*q*v+2*q*out*m[1]+out*out*exit[1]
 }
 [player.x,player.z]=bassXZ(u,v);
 const X=du*bkC-dv*bkS,Z=du*bkS+dv*bkC,facing=Math.atan2(X,-Z);
 player.a=s?wrightTurn(player.a,facing,1-Math.exp(-14*dt)):player.a;
 const low=bassFloor+wrightRise,step=r.up?blend(low,naveFrame.Y,k):blend(naveFrame.Y,low,k);
 const settle=smoothGrade(clamp(s/(r.lead+.7),0,1));
 // Trail behind on the same spiral, looking down at the climber.
 const b=a-way*1.15,[x,z]=bassXZ(-99+1.55*Math.cos(b),12.15+1.55*Math.sin(b));
 const tilt=first?(r.up?.16:-.38)*(1-out):-.34,high=step+(first?1.65:r.up?1.9:2.22);
 if(first){cam=[player.x,step+1.65,player.z];cam=cam.map((q,i)=>blend(r.cam[i],q,settle));yaw=wrightTurn(r.yaw,player.a,settle)}
 else{
  // Swing around the walker: first to the open side of the mouth, then in behind them on the
  // spiral. That way round neither the wall, the post nor the railing comes between.
  const [X0,Z0]=bassXZ(...r.from),p=r.cam[0]-X0,q=r.cam[2]-Z0,near=Math.hypot(p,q)<.3,e=x-player.x,f=z-player.z;
  const lead=smoothGrade(clamp(s/r.lead,0,1)),turnIn=smoothGrade(clamp((s-r.lead)/1.1,0,1));
  let turn=wrightTurn(near?r.yaw:Math.atan2(-p,q),.5+PI,lead);turn=wrightTurn(turn,Math.atan2(-e,f),turnIn);
  let reach=blend(blend(Math.hypot(p,q),1.75,lead),Math.hypot(e,f),turnIn);
  if(lead<1)for(let t=.3;t<reach+.3;t+=.15){
   const c=player.x-Math.sin(turn)*t,d=player.z+Math.cos(turn)*t;
   if(!(r.up?bassMove(c,d,true):smlOpen(c,d))&&Math.hypot(...bassUV(c,d).map((v,i)=>v-wrightCenter[i]))>2.45){reach=Math.max(.6,t-.3);break}
  }
  cam=[player.x-Math.sin(turn)*reach,blend(r.cam[1],high,settle),player.z+Math.cos(turn)*reach];yaw=turn
 }
 pitch=blend(r.pitch,tilt,settle);
 indoorFloor=step;stride=.8;phase+=dt*(menu?0:5);
 if(r.t<1)return;
 inBass=!r.up;wrightRide=null;armLength=Infinity;
 wrightEase={cam:[...cam],yaw,pitch,t:0};
 heading=player.a=.5+way*PI/2;look=-.09;
 toast(inBass?'Wright Reading Room · Turn right at the center aisle for Bass':'Sterling · South aisle',3900)
}
// Hand the view back to the ordinary camera without a cut.
function wrightSettle(dt){
 if(!wrightEase||wrightRide)return;
 const e=wrightEase;e.t+=dt/.6;
 if(e.t>=1){wrightEase=null;return}
 const k=1-smoothGrade(e.t);
 cam=cam.map((q,i)=>blend(q,e.cam[i],k));yaw=wrightTurn(yaw,e.yaw,k);pitch=blend(pitch,e.pitch,k)
}
function bassTransition(p){
 if(deepTransition(p))return;
 if(!bassReady)return;
 wrightWalkIn(p);
 const [u,v]=bassUV(p.x,p.z);
 if(!inBass&&!wrightHint&&u< -91&&u> -95&&Math.abs(v-1)<4&&smlHere()===0){
  wrightHint=true;
  toast('To Bass Library · Take the spiral stairs on the left as you enter Sterling',4400)
 }
 if(inBass){
  if(bassFlight){
   const [a,b]=bassFlight,t=(u-a)/(b-a);
   if(t<=0||t>=1){bassLower=t>=1;bassFlight=null}
   return
  }
  if(Math.abs(v-1)<1.2)for(const f of bassFlights){
   const t=(u-f[0])/(f[1]-f[0]);
   if(t>0&&t<1){bassFlight=f;return}
  }
  if(bassLower)return
 }
 for(const d of bassDoors)if(Math.abs(v-d.v)<1.29&&Math.abs(u-d.u)<.6){
  if(!inBass&&u<d.u&&entrances.some(e=>e.id===d.name&&e.angle>=1.26)){
   inBass=true;p.v=p.h=0;toast('Bass Library · Follow the stairs down')
  }else if(inBass&&u>=d.u)inBass=false
 }
}
function bassMove(x,z,view=false){
 if(dcDeep)return deepMove(x,z,view);
 const [u,v]=bassUV(x,z);
 if(bassFlight)return Math.abs(v-1)<1.16;
 for(const [a,b] of bassFlights){
  const t=(u-a)/(b-a);
  if(t>0&&t<1&&Math.abs(v-1)<1.81){
   if(view)return !bassLower;
   const [old]=bassUV(player.x,player.z);
   return Math.abs(v-1)<1.16&&Math.abs(old-(bassLower?b:a))<.46
  }
 }
 if(!bassLower){
  for(const d of bassDoors)if(u>=-5&&u<=d.u+.45&&Math.abs(v-d.v)<1.16)return !doorBlocks(x,z,.25);
  if(u< -90){
   if(u< -117.6||Math.abs(v-1)>14.55||Math.hypot(u+99,v-12.15)<2.36)return false
  }else if(u< -70){if(Math.abs(v-1)>2.37)return false}
  else if(u< -65){if(Math.abs(v-1)>7.6)return false}
  else if(u> -4.8||Math.abs(v-1)>21.6&&!(u> -15.6&&Math.abs(v-1)<25.65))return false
 }else if(u< -65.6||u> -8.4||Math.abs(v-1)>21.56)return false;
 // The camera only stops at walls and stacks, not at tables and chairs.
 const room=view?.06:.28;
 return !bassFurniture.some(([i,j,w,h,lower,tall])=>lower===bassLower&&(tall||!view)&&Math.abs(u-i)<w*.5+room&&Math.abs(v-j)<h*.5+room)
}
function bassHeight(x,z){
 if(dcDeep)return deepHeight(x,z);
 const [u,v]=bassUV(x,z);
 if(bassFlight)return bassFloor-4.05*clamp((u-bassFlight[0])/(bassFlight[1]-bassFlight[0]),0,1);
 if(bassLower)return bassFloor-4.05;
 if(u< -70)return bassFloor+wrightRise*clamp((-u-70)/4,0,1);
 for(const d of bassDoors)if(u> -4.5&&Math.abs(v-d.v)<1.5){
  const t=clamp((d.u-.48-u)/d.run,0,1);
  return d.y+(bassFloor-d.y)*t
 }
 return bassFloor
}
// Nothing of the campus can be seen from most rooms, so it need not be drawn there.
function bassSealed(){
 if(dcDeep)return deepSealed();
 if(!inBass||wrightRide)return false;
 const [u]=bassUV(player.x,player.z);
 return bassLower&&!bassFlight||u>-38&&u<-17||u>-89&&u<-77
}
function bassPlace(){
 if(dcDeep)return deepRoom().name;
 const [u,v]=bassUV(player.x,player.z);
 if(wrightRide)return 'Sterling · Spiral stair';
 if(bassFlight)return 'Bass · Central stairs';
 if(bassLower)return u> -18?'Bass · Media & classrooms':u< -54?'Bass · Seminar rooms':Math.abs(v-1)>17?'Bass · Group study rooms':Math.abs(v-1)>5?'Bass · Lower stacks':'Bass · Lower reading room';
 if(u< -90)return 'Sterling · Wright Reading Room';
 if(u< -70)return 'Sterling ↔ Bass · Tunnel';
 if(bassCourt(u,v))return 'Bass · Sunken courtyard';
 return u> -16?'Thain Family Café':u< -49?'Bass · Courtyard lobby':v< -5?'Bass · Library Services':'Bass · Courtyard level'
}
function visitBass(d){
 if(noTeleport())return;
 mode=0;resetMotion();route=-1;keys={};
 [player.x,player.z]=bassXZ(d.u+3.75,d.v);
 heading=player.a=Math.atan2(-bkC,bkS);look=-.16;closePanel();refresh();
 toast(d.name+' · Press F and walk downstairs',4200)
}
// The architects' small stone gatehouses stand over the outer edge of each court.
function bassGatehouse(o){
 if(o.name||o.p.length!==4||!campusActive)return false;
 const [u,v]=bassUV(...center(o.p)),s=Math.sign(v-1);
 if(Math.abs(u+53.2)>1.5||Math.abs(Math.abs(v-1)-19.5)>1.6)return false;
 group(...bassOrigin);
 const trim=[1.02,.99,.92],iron=[.09,.10,.10],y=Math.max(...o.p.map(p=>ground(...p))),L=5.2,D=4.4,H=3.5,lean=Math.min(...o.p.map(p=>ground(...p)))-.6;
 o.h=H;
 const at=(a,h,b)=>{const [x,z]=bassXZ(u+a,v+b);return [x,y+h,z]};
 const box=(a,b,h,w,d,H,c,t=13)=>{const p=at(a,0,b);cube(p[0],y+h,p[2],w,d,H,t,c,.5)};
 box(0,0,lean-y,L,D,H-lean+y,white,15);box(0,0,H-.42,L+.16,D+.16,.16,trim);box(0,0,H-.06,L+.3,D+.3,.2,trim);
 for(const a of [-1,1])for(const b of [-1,1]){box(a*(L/2-.05),b*(D/2-.05),lean-y,.62,.62,2.3-lean+y,white,15);box(a*(L/2-.05),b*(D/2-.05),2.3,.7,.7,.14,trim);box(a*(L/2-.05),b*(D/2-.05),2.44,.44,.44,.9,trim)}
 // A pointed arch with an iron gate on each long side, beside a slit window.
 for(const b of [-1,1]){
  const face=b*(D/2+.012),A=1.02,w=1.18,rise=t=>1.75+Math.sqrt(Math.max(0,1-t*t))*.62+.18*(1-Math.abs(t)),n=12;
  quad(at(A-w,0,face),at(A+w,0,face),at(A+w,1.75,face),at(A-w,1.75,face),13,[.13,.13,.13]);
  for(let i=0;i<n;i++){
   const t=i/n*2-1,q=(i+1)/n*2-1,X=t=>A+t*w,O=t=>A+t*(w+.26);
   quad(at(X(t),1.75,face),at(X(q),1.75,face),at(X(q),rise(q),face),at(X(t),rise(t),face),13,[.13,.13,.13]);
   quad(at(X(t),rise(t),face+b*.05),at(X(q),rise(q),face+b*.05),at(O(q),rise(q)+.26,face+b*.05),at(O(t),rise(t)+.26,face+b*.05),13,trim)
  }
  for(const k of [-1,1])box(A+k*(w+.13),face,0,.26,.16,1.82,trim);
  for(let i=-4;i<=4;i++)box(A+i*.25,face+b*.03,.08,.035,.035,1.5+.35*Math.cos(i*.33),iron);for(const h of [.2,1.2])box(A,face+b*.03,h,2.2,.045,.05,iron);
  box(-1.5,face,.75,.62,.12,1.7,trim);box(-1.5,face+b*.03,.87,.3,.12,1.4,[.16,.2,.22])
 }
 // Hipped slate roof with an iron crest.
 const e=[[-L/2-.2,-D/2-.2],[L/2+.2,-D/2-.2],[L/2+.2,D/2+.2],[-L/2-.2,D/2+.2]].map(([a,b])=>at(a,H+.1,b)),r=[at(-L/2+1.9,H+1.25,0),at(L/2-1.9,H+1.25,0)];
 quad(e[0],e[1],r[1],r[0],2,[1.05,1.1,1.14],3,1);quad(e[2],e[3],r[0],r[1],2,[1.05,1.1,1.14],3,1);quad(e[1],e[2],r[1],r[1],2,[.95,1,1.05],2,1);quad(e[3],e[0],r[0],r[0],2,[.95,1,1.05],2,1);
 for(let i=0;i<=8;i++)box(blend(-L/2+1.9,L/2-1.9,i/8),0,H+1.2,.03,.03,.24,iron);box(0,0,H+1.34,L-3.7,.04,.04,iron);for(const k of [-1,1])box(k*(L/2-1.9),0,H+1.2,.09,.09,.62,iron);
 return true
}
function bassBuilding(o){
 if(bassGatehouse(o))return true;
 if(!/^Bass Library \((North|South)\)$/.test(o.name))return false;
 if(bassReady)return true;
 bassReady=true;bassFurniture.length=0;group(...bassOrigin);
 const wood=[.53,.31,.16],oak=[.76,.52,.29],iron=[.106,.132,.14],cream=[.9,.845,.71],lit=[1.62,1.39,.99],navy=[.13,.24,.28];
 const pt=(u,y,v)=>point(bassXZ(u,v),y);
 const box=(u,v,y,w,d,h,c,t=13)=>{let [x,z]=bassXZ(u,v);cube(x,y,z,w,d,h,t,c,.5)};
 for(const d of bassDoors){d.y=ground(...bassXZ(d.u,d.v));d.run=d.u+4.02}
 bassFloor=Math.min(...bassDoors.map(d=>d.y))-4.65;
 const b=bassFloor;
 for(const d of bassDoors){
  const {u,v,y,run}=d,n=Math.ceil((y-b)/.18),a=(u-4.5)/2,L=u+4.5;
  const s=v<0?1:-1;
  // Stair cheeks, handrails and a glazed side wing.
  box(a,v+s*3.72,y-1,L-.47,3.96,4.42,white,15);
  box(a,v+s*3.72,y+3.42,L-.18,4.22,.24,chalk);
  for(let j=0;j<3;j++){
   const z=v+s*(2.25+j*1.34),x=u-.217;
   quad(pt(x,y+.47,z-.56),pt(x,y+.47,z+.56),pt(x,y+3,z+.56),pt(x,y+3,z-.56),21);
   box(x,z,y+.31,.31,1.27,.16,chalk)
  }
  for(const r of [-1,1]){
   box(a,v+r*1.61,b-.1,L,.32,y-b+3.82,white,15);
   box(u,v+1.56*r,y-.62,.59,.56,3.44,chalk);
   box(u,v+1.56*r,y+2.49,.75,.78,.19,cream);
   box(u+.35,v+1.56*r,y+1.61,.25,.23,.58,iron);
   box(u+.38,v+1.56*r,y+1.69,.26,.24,.41,lit);
   box(a,v+1.74*r,y+3.67,L+.58,.39,.26,chalk);
   quad(pt(-4.84,y+3.89,v+r*2),pt(u+.37,y+3.89,v+r*2),pt(u+.37,y+5.08,v),pt(-4.84,y+5.08,v),2,[1.26,1.34,1.4],L/4,1);
   quad(pt(u+.26,y+3.8,v+r*2),pt(u+.26,y+3.8,v),pt(u+.26,y+5.08,v),pt(u+.26,y+5.08,v),15);
   for(let i=0;i<10;i++){
    const P=(j,k)=>pt(u+.31,y+2.57+Math.sin(j*PI/20)*k*.8,v+r*Math.cos(j*PI/20)*k);
    quad(P(i,1.26),P(i,1.69),P(i+1,1.69),P(i+1,1.26),13,i%2?chalk:cream);
    quad(pt(u+.04,y+2.55,v),P(i,1.26),P(i+1,1.26),pt(u+.04,y+2.55,v),13,navy)
   }
   const rail=(i,h)=>pt(u-.48-run*i,y+(b-y)*i+h,v+r*1.29);
   quad(rail(0,.87),rail(1,.87),rail(1,.95),rail(0,.95),13,iron);
   for(let i=0;i<=12;i++)box(u-.48-run*i/12,v+r*1.29,y+(b-y)*i/12-.18,.041,.041,1.12,iron)
  }
  box(-4.68,v,b+3.44,.36,3.61,y-b+.6,white,15);
  quad(pt(-4.54,y+3.69,v-1.6),pt(u,y+3.69,v-1.6),pt(u,y+3.69,v+1.6),pt(-4.54,y+3.69,v+1.6),13,cream);
  box(a,v,y+3.7,L,3.45,.19,sand);
  box(u,v,y+3.53,.51,3.4,.39,chalk);
  box(u-.24,v,y-.13,.49,2.99,.14,ash);
  for(let j=0;j<n;j++){
   let x=u-.48-(j+.5)*run/n,h=y-(j+1)*(y-b)/n;
   box(x,v,h-.24,run/n+.002,2.99,.24,ash);
   box(x-run/n*.39,v,h-.037,.059,2.98,.047,cream)
  }
  box(-4.28,v,b-.22,.57,3,.22,ash)
 }
 return true
}
function bassInterior(){
 if(!bassReady||!naveFrame)return;
 group(...bassOrigin);
 const wood=[.44,.215,.094],oak=[.72,.44,.21],iron=[.12,.15,.17],paper=[.84,.8,.69],tile=[.68,.63,.53];
 const pt=(u,v,y)=>point(bassXZ(u,v),y);
 let y;
 const box=(u,v,h,w,d,H,c,t=13)=>cube(...pt(u,v,y+h),w,d,H,t,c,.5);
 // South aisle spiral. The top and bottom openings both face the nave.
 const base=bassFloor+wrightRise,top=naveFrame.Y+.047;
 y=base;
 const polar=(a,r,h)=>pt(-99+r*Math.cos(a),12.15+r*Math.sin(a),h);
 for(let i=0;i<32;i++){
  const a=-PI/2+i*PI/16,b=a+PI/16,h=blend(top,base,(i+1)/32);
  quad(polar(a,.42,h),polar(a,2.05,h),polar(b,2.05,h),polar(b,.42,h),13,i%2?tile:paper);
  quad(polar(a,.42,h),polar(a,2.05,h),polar(a,2.05,h+(top-base)/32),polar(a,.42,h+(top-base)/32),13,wood);
  for(const r of [.46,2]){
   box(-99+r*Math.cos(a),12.15+r*Math.sin(a),h-base,.047,.047,1,iron);
   quad(polar(a,r,h+1),polar(b,r,h+.83),polar(b,r,h+.91),polar(a,r,h+1.08),13,oak)
  }
  if(i>2&&i<29){
   box(-99+2.13*Math.cos(a),12.15+2.13*Math.sin(a),top-base,.065,.065,1.08,iron);
   quad(polar(a,2.13,top+.99),polar(b,2.13,top+.99),polar(b,2.13,top+1.09),polar(a,2.13,top+1.09),13,wood)
  }
 }
 // A round newel with a turned cap, and a stone curb around the opening in Sterling's floor.
 const newel=(r,q,h,k,c)=>{for(let i=0;i<16;i++){const a=i*PI/8,b=a+PI/8;quad(polar(a,r,h),polar(b,r,h),polar(b,q,k),polar(a,q,k),13,shade(c,.82+.2*Math.cos(a-1)))}};
 newel(.37,.37,base,top+.98,wood);newel(.37,.44,top+.98,top+1.03,oak);newel(.44,.44,top+1.03,top+1.1,oak);newel(.44,0,top+1.1,top+1.16,oak);
 const curb=naveFrame.Y+.112,stone=[.74,.68,.57];
 for(let i=0;i<48;i++){
  const a=i*PI/24,b=a+PI/24,c=shade(stone,.95+.05*(i%3));
  quad(polar(a,2.085,curb),polar(b,2.085,curb),polar(b,2.4,curb),polar(a,2.4,curb),13,shade(c,1.1));
  quad(polar(a,2.085,curb-.75),polar(b,2.085,curb-.75),polar(b,2.085,curb),polar(a,2.085,curb),13,c);
  quad(polar(a,2.4,curb-.2),polar(b,2.4,curb-.2),polar(b,2.4,curb),polar(a,2.4,curb),13,shade(c,.86))
 }
 bassRooms()
}
function bassMap(){
 if(dcDeep)return deepMap();
 const [u,v]=bassUV(player.x,player.z);
 let svg='<svg viewBox="-120 -28 126 59" width="100%" style="background:#0a2138;border-radius:12px">';
 function rect(x,z,w,d,col){svg+='<rect x="'+(x-w/2)+'" y="'+(z-d/2)+'" width="'+w+'" height="'+d+'" fill="'+col+'"/>'}
 const paper='#244967';
 if(!bassLower){
  rect(-104,1,28,30,paper);rect(-80,1,20,5.6,paper);rect(-67.5,1,5,16,paper);
  rect(-40.5,1,49,44,paper);rect(-10.25,1,11.5,52,paper);
  for(const d of bassDoors)rect((d.u-4.5)/2,d.v,d.u+4.5,3,'#eeb766');
  for(const a of bassCourts)rect(-56,a,10,10,'#41755a');
  rect(-99,12.15,4,4,'#eeb766')
 }else rect(-37,1,58,44,paper);
 for(const [x,z,w,d,l] of bassFurniture)if(l===bassLower)rect(x,z,w,d,'#7091a8');
 for(const [a,b] of bassFlights)rect((a+b)/2,1,8,2.8,'#eeb766');
 const labels=bassLower?[[-96,1,'Lower level'],[-61.7,15,'Seminar'],[-61.7,-13,'Seminar'],[-52,2,'Lounge'],[-36,13,'Stacks'],[-46,-9,'Stacks'],[-35,-9,'Carrels'],[-13,2,'Media'],[-13,16,'Class'],[-13,-13,'Class'],[-36,22,'Group rooms']]:[[-104,1,'Wright'],[-80,2,'Tunnel'],[-66,2,'Lobby'],[-54,2,'Lounge'],[-36,-17,'Services'],[-33,18,'Study'],[-10,2,'Café']];
 for(const [x,z,label] of labels)svg+='<text x="'+x+'" y="'+z+'" text-anchor="middle" fill="white" stroke="#0c2539" stroke-width=".8" paint-order="stroke" font-size="3.3">'+label+'</text>';
 svg+='<circle cx="'+u+'" cy="'+v+'" r="1.26" stroke="white" stroke-width=".38" fill="#ff6245"/></svg>';
 panel('sml',bassPlace(),svg+'<p>Red marks your position. Gold marks the stairs.</p><p>'+(bassLower?'Climb either central staircase to reach the café and the tunnel to Sterling.':'Walk along either side of the central stairs. The tunnel leads west to Wright Reading Room. Press F by the spiral stair to go up to Sterling.')+'</p>')
}
