// Inside the Yale Shuttle: seats either side of an aisle, the driver, a few riders and
// real window openings, so the street goes by outside. Measured from the exterior model.
const busFloor=.78,busCeiling=2.8,busWall=1.17;
// Seat pairs by row, as [side, distance ahead of the bus's center]. The kerb side starts
// behind the door, and its back corner is kept clear for the wheelchair lift.
const busRows=[[-1,.92],[-1,.1],[-1,-.72],[-1,-1.54],[-1,-2.36],[-1,-3.18],[1,.1],[1,-.72],[1,-1.54],[1,-2.36]];
const busRider={r:.63,f:-.72,sit:true,seat:7};
function busRiders(b){
 const i=shuttleBuses.indexOf(b);
 return busRows.map(([k,f],n)=>({k,f,n,taken:(n*5+i*3)%7<3&&n!==busRider.seat&&n!==busRider.seat-1})).filter(s=>s.taken)
}
function boardRoom(){Object.assign(busRider,{r:.63,f:-.72,sit:true,seat:7})}
// Walk the aisle with the usual keys. Space sits down on the nearest free seat.
function busWalk(b,dt){
 const m=busRider,go=clamp(pressed('KeyW')-pressed('KeyS')+pressed('ArrowUp')-pressed('ArrowDown')-joystick[1],-1,1),side=clamp(pressed('KeyD')-pressed('KeyA')+joystick[0],-1,1);
 const turn=heading-b.a,ahead=go*Math.cos(turn)-side*Math.sin(turn),k=1-Math.exp(-dt*9);
 if(m.sit&&(go||side))m.sit=false;
 if(m.sit){const [q,f]=busRows[m.seat];m.r+=(q*.63-m.r)*k;m.f+=(f-m.f)*k}
 else{m.r+=((m.f>.97?.12:0)-m.r)*k;m.f=clamp(m.f+ahead*dt*1.5,-3.3,1.35);m.step=(m.step||0)+Math.abs(ahead)*dt*7}
 m.h=(m.h??1.13)+((m.sit?1.13:1.6+.012*Math.sin(m.step||0))-(m.h??1.13))*k
}
function busSit(){
 const m=busRider,used=busRiders(shuttleSeat).map(s=>s.n);
 if(m.sit){m.sit=false;return}
 let best=-1,near=1.1;busRows.forEach(([,f],n)=>{const d=Math.abs(f-m.f);if(d<near&&!used.includes(n)){near=d;best=n}});
 if(best<0)return toast('No free seat here',900);
 m.seat=best;m.sit=true
}
function busCamera(b){
 const m=busRider,sn=Math.sin(b.a),cs=Math.cos(b.a);
 const rise=(ground(b.x+sn*4,b.z-cs*4)-ground(b.x-sn*4,b.z+cs*4))/8;
 yaw=heading;pitch=clamp(look,-.9,.6);
 cam=[b.x+m.r*cs+m.f*sn,ground(b.x,b.z)+busFloor+m.h+rise*m.f,b.z+m.r*sn-m.f*cs]
}
function drawShuttleRoom(b){
 const night=campusSky?.night||0,lit=1.1+.32*night,L=c=>c.map(v=>v*lit);
 const wall=L([.8,.82,.82]),panel=L([.56,.6,.64]),roof=L([.9,.91,.9]),floor=L([.2,.215,.235]),aisle=L([.27,.29,.31]),fabric=L([.05,.15,.4]),weave=L([.12,.3,.62]),shell=L([.13,.14,.16]),steel=L([.66,.69,.71]),yellow=L([.92,.68,.07]),black=L([.045,.05,.055]),lamp=[1.5,1.47,1.38].map(v=>v*(1+.5*night));
 const sn=Math.sin(b.a),cs=Math.cos(b.a),y=ground(b.x,b.z),rise=(ground(b.x+sn*4,b.z-cs*4)-ground(b.x-sn*4,b.z+cs*4))/8;
 const pt=(r,h,f)=>[b.x+r*cs+f*sn,y+h+rise*f,b.z+r*sn-f*cs],face=(p,q,s,t,col)=>quad(p,q,s,t,13,col);
 // A box shaded by face, so that seats and rails keep their form in soft light.
 const box=(r,h,f,w,v,d,col,tilt=0)=>{
  const a=r-w/2,e=r+w/2,k=f-d/2,j=f+d/2,p=(x,u,z)=>pt(x,u,z-tilt*(u-h));
  face(p(a,h+v,k),p(e,h+v,k),p(e,h+v,j),p(a,h+v,j),shade(col,1.08));
  face(p(a,h,j),p(e,h,j),p(e,h+v,j),p(a,h+v,j),shade(col,.92));face(p(e,h,k),p(a,h,k),p(a,h+v,k),p(e,h+v,k),shade(col,.8));
  face(p(a,h,k),p(a,h,j),p(a,h+v,j),p(a,h+v,k),shade(col,.86));face(p(e,h,j),p(e,h,k),p(e,h+v,k),p(e,h+v,j),shade(col,.86));
  if(h>1.6)face(p(a,h,j),p(e,h,j),p(e,h,k),p(a,h,k),shade(col,.7))
 };
 const side=(k,h,v,f0,f1,col,r=busWall)=>face(pt(k*r,h,f0),pt(k*r,h,f1),pt(k*r,h+v,f1),pt(k*r,h+v,f0),col);
 // Floor, a raised rubber aisle, the step well, ceiling and its two light strips.
 face(pt(-busWall,busFloor,-4.3),pt(busWall,busFloor,-4.3),pt(busWall,busFloor,.93),pt(-busWall,busFloor,.93),floor);
 face(pt(-busWall,busFloor,.93),pt(.45,busFloor,.93),pt(.45,busFloor,1.95),pt(-busWall,busFloor,1.95),floor);
 face(pt(-.27,busFloor+.006,-4.2),pt(.27,busFloor+.006,-4.2),pt(.27,busFloor+.006,1.9),pt(-.27,busFloor+.006,1.9),aisle);
 for(const [r,h] of [[.45,.6],[.8,.42]]){face(pt(r,h,.93),pt(busWall,h,.93),pt(busWall,h,1.91),pt(r,h,1.91),aisle);face(pt(r,h,.93),pt(r,h,1.91),pt(r,h+.18,1.91),pt(r,h+.18,.93),panel);face(pt(r,h+.13,.93),pt(r,h+.13,1.91),pt(r,h+.18,1.91),pt(r,h+.18,.93),yellow)}
 face(pt(-1,busCeiling,-4.3),pt(1,busCeiling,-4.3),pt(1,busCeiling,1.95),pt(-1,busCeiling,1.95),roof);
 for(const k of [-1,1]){
  face(pt(k*busWall,2.6,-4.3),pt(k*busWall,2.6,1.95),pt(k*1,busCeiling,1.95),pt(k*1,busCeiling,-4.3),shade(roof,.93));
  for(let f=-3.7;f<1.6;f+=1.32)face(pt(k*.62-.07,busCeiling-.012,f),pt(k*.62+.07,busCeiling-.012,f),pt(k*.62+.07,busCeiling-.012,f+1.1),pt(k*.62-.07,busCeiling-.012,f+1.1),lamp);
  // Walls with openings where the outside has windows.
  const open=k<0?[1.3,.22,-.86,-1.94,-3.02].map(f=>[f-.45,f+.45]):[[.97,1.87],[-.81,.09],[-1.89,-.99],[-2.97,-2.07],[-3.7,-3.46],[-4.1,-3.86]];
  if(k<0)side(k,busFloor,.77,-4.3,1.95,panel);else{side(k,busFloor,.77,-4.3,.93,panel);side(k,.42,.36,1.91,1.95,panel)}
  side(k,2.5,.12,-4.3,1.95,wall);
  let from=-4.3;for(const [f0,f1] of [...open].sort((p,q)=>p[0]-q[0]).concat([[1.95,1.95]])){if(f0>from)side(k,1.55,.95,from,f0,wall);from=f1}
  for(const [f0,f1] of open){
   if(k>0&&f0===.97)continue;
   for(const f of [f0,f1])face(pt(k*busWall,1.55,f),pt(k*1.225,1.55,f),pt(k*1.225,2.5,f),pt(k*busWall,2.5,f),black);
   for(const h of [1.55,2.5])face(pt(k*busWall,h,f0),pt(k*1.225,h,f0),pt(k*1.225,h,f1),pt(k*busWall,h,f1),black);
   if(f1-f0>.5)side(k,2.22,.03,f0,f1,black,1.215)
  }
  // Grab rail along the ceiling, with the yellow pull cord under it.
  box(k*.36,2.62,-1.2,.03,.03,6.1,steel);for(const f of [-4,-2.4,-.8,.8])box(k*.36,2.65,f,.022,.15,.022,steel);
  box(k*1.14,2.53,-1.2,.012,.012,6.1,yellow)
 }
 // Folding door: two glazed leaves with a yellow handle, pulled open at a stop.
 for(const e of [-1,1]){
  const hinge=1.42+e*.46,tip=1.42+e*(b.stop?.36:.012),out=b.stop?.34:0,q=(m,h)=>pt(1.2+out*m,h,hinge+(tip-hinge)*m);
  for(const [u,v,h,t] of [[0,.13,.42,2.16],[.87,1,.42,2.16],[.13,.87,.42,.2],[.13,.87,2.36,.22]])face(q(u,h),q(v,h),q(v,h+t),q(u,h+t),panel)
 }
 box(.5,busFloor,.93,.035,1.75,.035,yellow);box(.5,busFloor,1.93,.035,1.95,.035,yellow);box(.82,busFloor,.93,.64,.82,.03,panel);
 // Back wall and window, then the bulkhead and front end.
 const back=(r0,r1,h0,h1,col,f=-4.28)=>face(pt(r0,h0,f),pt(r1,h0,f),pt(r1,h1,f),pt(r0,h1,f),col);
 back(-busWall,busWall,busFloor,1.68,panel);back(-busWall,busWall,2.32,busCeiling,wall);back(-busWall,-.59,1.68,2.32,wall);back(.59,busWall,1.68,2.32,wall);
 back(-busWall,busWall,2.36,busCeiling,wall,1.95);back(-busWall,-1,busFloor,2.36,wall,1.95);back(.98,busWall,.42,2.36,wall,1.95);
 back(-.62,.62,2.4,2.72,black,1.94);shuttleDecal(pt(-.58,2.43,1.93),pt(.58,2.43,1.93),pt(.58,2.69,1.93),pt(-.58,2.69,1.93),'led',1.75);
 // Cab: floor, side doors with windows, pillars, dash, wheel, and the bonnet beyond the glass.
 face(pt(-1,.72,1.95),pt(.98,.72,1.95),pt(.98,.72,3.2),pt(-1,.72,3.2),floor);face(pt(-.98,2.12,1.95),pt(.98,2.12,1.95),pt(.85,2.08,2.68),pt(-.85,2.08,2.68),roof);
 face(pt(-1,2.36,1.95),pt(1,2.36,1.95),pt(1,2.12,1.96),pt(-1,2.12,1.96),wall);
 for(const k of [-1,1]){
  side(k,.72,.7,1.95,3.25,panel,.98);side(k,1.42,.68,1.95,2.12,wall,.96);
  face(pt(k*.95,1.4,3.2),pt(k*.88,1.4,3.24),pt(k*.8,2.08,2.66),pt(k*.9,2.08,2.62),black)
 }
 face(pt(-.98,1.36,3.24),pt(.98,1.36,3.24),pt(.98,1.4,2.84),pt(-.98,1.4,2.84),black);face(pt(-.98,.95,2.8),pt(.98,.95,2.8),pt(.98,1.4,2.84),pt(-.98,1.4,2.84),shell);
 box(.1,1.12,2.79,.34,.2,.03,[.1,.3,.5].map(v=>v*(1.5+night)));
 face(pt(-.92,1.24,4.02),pt(.92,1.24,4.02),pt(.95,1.35,3.26),pt(-.95,1.35,3.26),L([.95,.955,.95]));
 for(let i=0;i<14;i++){const w=a=>pt(-.45+.2*Math.cos(a),1.27+.17*Math.sin(a),2.62+.1*Math.sin(a)),a=i*PI/7,o=a+PI/7,p=w(a),q=w(o);face(p,q,[q[0],q[1]+.03,q[2]],[p[0],p[1]+.03,p[2]],black)}
 // Seats: moulded shell, cushion, tilted back with a lighter woven band, and an aisle grip.
 const pair=(k,f)=>{
  box(k*.72,busFloor,f+.02,.07,.34,.34,shell);
  for(const r of [.5,.93]){box(k*r,busFloor+.34,f+.05,.42,.1,.44,fabric);box(k*r,busFloor+.42,f-.2,.42,.62,.09,fabric,.16);box(k*r,busFloor+.62,f-.185,.34,.16,.095,weave,.16);box(k*r,busFloor+.42,f-.262,.42,.62,.03,shell,.16)}
  box(k*.3,busFloor+.95,f-.3,.035,.12,.05,yellow)
 };
 busRows.forEach(([k,f])=>pair(k,f));
 for(const r of [-.86,-.43,0,.43,.86]){box(r,busFloor+.34,-3.95,.41,.1,.44,fabric);box(r,busFloor+.42,-4.2,.41,.62,.08,fabric);box(r,busFloor+.62,-4.17,.33,.16,.05,weave)}
 // The driver, then a few riders reading, resting or on their phones.
 const who=(r,f,h,i,pose,coat)=>{const p=pt(r,0,f);person(p[0],p[2],b.a,0,false,coat||colors[(i*3+1)%colors.length],skins[(i*5+2)%skins.length],hairs[(i*7+1)%hairs.length],0,h,false,{sit:.36,woman:i%2,...pose})};
 box(-.45,.72,2.12,.46,.4,.46,shell);box(-.45,1.12,1.93,.46,.7,.09,shell,.1);
 const id=shuttleBuses.indexOf(b);
 who(-.45,2.16,.76,id+3,{hands:[[-.17,.62,.44],[.17,.62,.44]]},[.06,.12,.28]);
 for(const s of busRiders(b)){
  const m=busRider;if(Math.abs(s.f-m.f)<.3&&s.k*m.r>.3)continue;
  const phone=(s.n+id)%3;
  who(s.k*(s.n%2?.93:.5),s.f+.02,busFloor+.02,s.n+id*2,{hands:phone===0?[[-.05,.66,.3],[.07,.68,.3]]:null,nod:phone===0?.35:.04*Math.sin(time*.7+s.n)})
 }
}
