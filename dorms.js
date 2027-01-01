// Instanced upstairs suites. Preserve the exact street position while the
// camera and furniture use a separate, metre-based first-person floor plan.
let dorm=null;
function dormGate(){
 if(!campusActive||mode||driving||sequence||below||peal.inside||inBass||sciAway||bkRide||bkUp||player.rooftop||resting||player.h>.15)return null;
 return collegeGates.find(g=>{
  const [t,s]=g.project([player.x,player.z]);
  return t>=g.lo-g.back-1&&t<g.hi+10&&Math.abs(s)<g.w+3
 })
}
function dormKey(k){
 if(!dorm){
  if(k!=='KeyU')return;
  if(dcLobby)return porterUse()||toast('Walk up to a suite door');
  const g=dormGate();
  if(!g)return toast('Walk to a residential college gate to enter a suite');
  const i=g.index;
  dorm={i,name:collegePlan[i][0],unit:String.fromCharCode(65+i%6)+(21+i%5),x:0,z:2.06,base:ground(player.x,player.z)+4.2,angle:heading,tilt:look,blocks:[],spots:[],seat:null};
  player.s=0;heading=0;look=-.14;dormTick(0);
  toast(dorm.name+' · Suite '+dorm.unit+' · X to return outside');return
 }
 if(k==='Digit2'||k==='Digit3'||k==='KeyB')return toast(travelLock());
 if(k==='KeyX'||k==='KeyU'){
  heading=player.a=dorm.angle;look=dorm.tilt;dorm=null;player.s=0;refresh();return
 }
 if(k==='KeyF')dormUse();
 if(k==='KeyH'||k==='Slash')help()
}
function dormNear(){
 const d=dorm;if(d.academic)return academicAction(d);
 return d.spots.find(s=>Math.hypot(d.x-s.x,d.z-s.z)<s.r)
}
function dormUse(){
 if(!dorm)return;
 if(dorm.seat){dorm.seat=null;return}
 const s=dormNear();
 if(!s)return;
 if(s.exit){
  if(s.portal&&s.portal!==dorm.academic){
   [player.x,player.z]=s.portal.p;dorm.angle=Math.atan2(player.x-s.portal.aim[0],s.portal.aim[1]-player.z)
  }
  return dormKey('KeyX')
 }
 if(s.go)return s.go();
 if(s===dorm.demo){s.age=0;s.label='Restart pendulum';heading=0;look=.045;return}
 dorm.seat=s;heading=s.a;look=-.15;player.s=0
}
function dormHUD(){
 if(dorm.academic)return academicHUD(dorm);
 const d=dorm,b=$('useDoor'),s=dormNear();
 $('place').innerHTML='<small>'+d.name+' · '+d.unit+'</small>'+(d.z>-.82?'Common room':d.x<0?'Bedroom A':'Bedroom B');
 $('tags').innerHTML='';$('speed').textContent=mph(player.s);$('elev').textContent=Math.round(feet(d.base));
 b.hidden=!s&&!d.seat;b.textContent='F  ·  '+(d.seat?'Stand up':s?.label||'');
 $('goal').hidden=false;$('goal').textContent='Suite '+d.unit+' · U or X to leave';
}
function dormTick(dt){
 const d=dorm,wasX=d.x,wasZ=d.z;
 if(!menu){
  heading+=(pressed('ArrowRight')-pressed('ArrowLeft'))*dt*1.96;
  look=clamp(look+(pressed('ArrowUp')-pressed('ArrowDown'))*dt*1.36,-1.42,1.34);
  const f=pressed('KeyW')-pressed('KeyS')-joystick[1],r=pressed('KeyD')-pressed('KeyA')+joystick[0];
  if(f||r||keys.Space)d.seat=null;
  const fast=keys.ShiftLeft||keys.ShiftRight,rate=dt*(d.third?fast?5.35:2.45:fast?3.2:2.1)/Math.max(1,Math.hypot(f,r));
  const X=d.x+(Math.sin(heading)*f+Math.cos(heading)*r)*rate,Z=d.z+(Math.sin(heading)*r-Math.cos(heading)*f)*rate;
  const clear=d.clear||((x,z)=>Math.abs(x)<4.17&&z>-4.68&&z<2.72&&!d.blocks.some(([u,v,w,l])=>Math.abs(x-u)<w&&Math.abs(z-v)<l));
  const ox=d.x,oz=d.z;
  if(clear(X,d.z))d.x=X;if(clear(d.x,Z))d.z=Z;
  player.s=dt?Math.hypot(d.x-ox,d.z-oz)/dt:0
 }
 const s=d.seat;
 yaw=heading;pitch=look;
 if(d.third)return suiteTick(d,dt,wasX,wasZ);
 if(d.academic){
  const y=s?s.y+.72:d.floor(d.x,d.z)+1.62;
  d.eye=d.eye==null||dt===0||s?y:d.eye+(y-d.eye)*(1-Math.exp(-dt*17));
  cam=[s?s.x:d.x,d.eye,s?s.z:d.z];
  if(!menu&&d.demo)d.demo.update(d,dt);
  return
 }
 cam=[player.x+(s?s.u:d.x),d.base+(s?1.16:1.62),player.z+(s?s.v:d.z)]
}
function drawDorm(){
 const d=dorm;
 if(d.house){batch=[];return}
 if(!d.geometry){
  d.geometry=batch;buildDorm(d);
  d.geometry=new Float32Array(batch)
 }
 batch=d.geometry
}
// Finishes and furniture follow photographs of student rooms: narrow maple boards, cream
// plaster with a deep cove, white six-panel doors with black levers, a raised twin bed under
// a many-paned window, pale birch furniture, and a common room either lined with pine around
// a mantel or tucked under a sloping ceiling. The floor plan of the suite is invented.
function buildDorm(d){
 const {i,base}=d,modern=collegePlan[i][2]==='modern',attic=!modern&&i%2===1,pined=!modern&&!attic;
 const birch=[.86,.62,.36],maple=[.66,.47,.28],pine=[.40,.215,.105],cream=[.95,.89,.77],plaster=[.93,.91,.86],trim=[.95,.94,.9],black=[.06,.062,.068],steel=[.5,.52,.54],paper=[1,.985,.95],navy=[.055,.085,.19],wine=[.36,.05,.07],teal=[.16,.42,.46],orange=[.78,.31,.12];
 const B=(x,z,y,w,l,h,c)=>cube(player.x+x,base+y,player.z+z,w,l,h,13,c,0);
 const Q=(x,z,y)=>[player.x+x,base+y,player.z+z];
 const stop=(x,z,w,l)=>d.blocks.push([x,z,w/2+.205,l/2+.205]);
 const block=(x,z,y,w,l,h,c)=>{B(x,z,y,w,l,h,c);stop(x,z,w,l)};
 const seat=(x,z,u,v,a,label,r=1.05)=>d.spots.push({x,z,u,v,a,label,r});
 const speck=n=>{const v=Math.sin(n*127.1+i*31.7)*43758.5;return v-Math.floor(v)};
 // Narrow boards, each run broken at a different place.
 for(let j=0;j<108;j++){
  const x=-4.5+j*.0834;let z=-5;
  for(let k=0;z<3.1;k++){
   const e=Math.min(3.1,z+1.1+2.1*speck(j*7+k)),c=shade(maple,.86+.26*speck(j*13+k*5));
   quad(Q(x+.004,z+.004,0),Q(x+.0794,z+.004,0),Q(x+.0794,e-.004,0),Q(x+.004,e-.004,0),13,c);z=e
  }
 }
 B(0,-.95,-.1,9,8.2,.094,shade(maple,.6));
 quad(Q(-4.5,-5,3.12),Q(4.5,-5,3.12),Q(4.5,3.1,3.12),Q(-4.5,3.1,3.12),13,plaster);
 // Plaster walls, skirting, and a sloping cove where they meet the ceiling.
 for(const z of [-5,3.1]){B(0,z,0,9,.15,3.15,cream);B(0,z,0,9,.21,.17,trim)}
 for(const a of [-1,1]){
  B(a*4.5,-.95,0,.16,8.12,3.15,cream);B(a*4.5,-.95,0,.215,8.12,.17,trim);
  const x=a*1.4;
  for(const j of [-1,1])B(x+j*.665,-.82,0,.12,.24,2.27,trim);
  B(x,-.82,2.23,1.48,.24,.13,trim);
  block(a*3.245,-.82,0,2.51,.16,3.12,cream);B(a*3.245,-.82,0,2.51,.22,.17,trim)
 }
 block(0,-.82,0,1.55,.16,3.12,cream);B(0,-.82,0,1.55,.22,.17,trim);B(0,-.82,2.31,8.85,.17,.81,cream);
 block(0,-2.9,0,.14,4.1,3.12,cream);B(0,-2.9,0,.2,4.1,.17,trim);
 const cove=(x0,z0,x1,z1,nx,nz)=>quad(Q(x0,z0,2.72),Q(x1,z1,2.72),Q(x1+nx*.36,z1+nz*.36,3.115),Q(x0+nx*.36,z0+nz*.36,3.115),13,shade(plaster,.93));
 for(const a of [-1,1]){
  cove(a*4.42,-4.92,a*4.42,-.9,-a,0);cove(a*.07,-4.92,a*4.42,-4.92,0,1);cove(a*.07,-4.92,a*.07,-.9,a,0);cove(a*.07,-.9,a*4.42,-.9,0,-1)
 }
 // Six raised panels on a white door. n is the way the face looks along its thin side.
 const sixPanel=(x,z,along)=>{
  const D=(u,y,w,h,t,c)=>along?B(x,z+u,y,t,w,h,c):B(x+u,z,y,w,t,h,c);
  D(0,.02,.98,2.17,.045,trim);
  for(const u of [-.225,.225])for(const [y,h] of [[.2,.62],[.96,.68],[1.78,.28]]){D(u,y,.33,h,.053,shade(trim,.82));D(u,y+.035,.26,h-.07,.063,shade(trim,1.02))}
  D(.41,.98,.055,.17,.075,black);D(.35,1.04,.15,.028,.13,black)
 };
 B(0,3.0,0,1.24,.1,2.33,shade(trim,.94));sixPanel(0,2.935,false);
 d.spots.push({x:0,z:2.58,r:.92,label:'Leave suite',exit:true});
 const night=campusSky.night||0,lamp=[1.62,1.52,1.28],spine=[[.62,.1,.1],[.08,.09,.1],[.93,.9,.82],[.13,.24,.4],[.9,.62,.42],[.2,.34,.26],[.94,.93,.9]];
 for(const side of [-1,1]){
  const X=x=>side*x;
  // The door stands open against the wall beside its opening.
  sixPanel(X(.72),-1.42,true);
  // Window: deep reveal, two leaves of small panes, and a dark curtain drawn to one side.
  B(X(1.95),-4.9,.98,1.42,.09,1.62,trim);
  B(X(1.95),-4.852,1.05,1.26,.03,1.48,shade([1.0,1.2,1.38],1-night*.9));
  for(let j=0;j<=6;j++)B(X(1.95)-.63+j*.21,-4.825,1.05,j%3?.022:.055,.035,1.48,trim);
  for(let j=0;j<=6;j++)B(X(1.95),-4.823,1.04+j*.246,1.28,.035,j%6?.022:.05,trim);
  B(X(1.95),-4.79,.95,1.56,.24,.05,trim);B(X(1.95),-4.75,2.64,1.74,.035,.035,black);
  for(let j=0;j<7;j++)B(X(1.17)+side*j*.062,-4.74-.022*(j%2),1.0,.058,.055,1.63,shade(navy,.8+.35*(j%2)));
  // Twin bed raised on birch ends, a quilt over one side, and storage below.
  const bx=X(1.96),bz=-4.32,quilt=side<0?navy:[.13,.2,.27];
  block(bx,bz,.7,2.06,.98,.1,birch);
  for(const a of [-1,1]){for(const b of [-1,1])B(bx+a*1.03,bz+b*.44,0,.075,.075,1.12,birch);for(const y of [.5,.8,.99])B(bx+a*1.03,bz,y,.05,.86,.085,birch)}
  B(bx,bz,.8,1.98,.94,.19,[.55,.72,.68]);
  B(bx-side*.22,bz+.02,.98,1.5,1.0,.085,quilt);B(bx-side*.22,bz+.515,.62,1.5,.035,.42,shade(quilt,.86));
  for(let j=1;j<7;j++){B(bx-side*.22-.75+j*.214,bz+.53,.62,.012,.012,.42,shade(quilt,.55));B(bx-side*.22-.75+j*.214,bz+.02,1.062,.012,1,.006,shade(quilt,.6))}
  for(let j=0;j<3;j++)B(bx-side*.22,bz-.25+j*.27,1.063,1.5,.012,.006,shade(quilt,.6));
  B(bx+side*.76,bz-.03,.99,.42,.72,.15,shade(quilt,1.25));B(bx+side*.76,bz-.03,1.12,.3,.56,.05,shade(quilt,1.35));
  B(bx+side*.35,bz+.1,0,.62,.62,.66,birch);
  for(const y of [.05,.36]){B(bx+side*.35,bz+.415,y,.57,.02,.28,shade(birch,1.1));B(bx+side*.35,bz+.43,y+.235,.2,.02,.02,shade(birch,.5))}
  B(bx-side*.42,bz+.12,0,.5,.5,.36,black);for(let j=0;j<5;j++)B(bx-side*.42,bz+.375,.04+j*.066,.48,.012,.03,[.16,.17,.18]);
  seat(X(1.96),-3.42,bx,bz+.16,PI,'Sit on bed',.8);
  // Birch desk on the outer wall, a drawer pedestal, a task lamp and a laptop.
  const tx=X(4.06),tz=-3.02;
  block(tx,tz,.72,.66,1.26,.045,birch);
  for(const a of [-1,1])B(tx,tz+a*.6,0,.62,.045,.72,birch);B(tx+side*.29,tz,.3,.03,1.18,.42,shade(birch,.9));
  B(tx,tz-.38,.42,.58,.4,.29,shade(birch,.95));B(tx-side*.3,tz-.38,.45,.02,.36,.23,shade(birch,1.1));B(tx-side*.315,tz-.38,.62,.02,.14,.02,shade(birch,.5));
  B(tx-side*.04,tz+.08,.766,.25,.35,.016,steel);B(tx+side*.09,tz+.08,.78,.018,.35,.23,black);B(tx+side*.079,tz+.08,.795,.006,.32,.2,[.5,.72,.98]);
  B(tx+side*.17,tz-.45,.765,.15,.15,.02,black);B(tx+side*.17,tz-.45,.78,.018,.018,.42,black);B(tx+side*.09,tz-.45,1.19,.2,.05,.035,black);B(tx+side*.06,tz-.45,1.184,.12,.04,.008,lamp);
  for(let j=0;j<3;j++)B(tx+side*.12,tz+.47,.766+j*.034,.27,.2,.032,spine[(j*3+i)%7]);
  // The chair rocks on two bent runners.
  const cx=X(3.4),cz=tz+.05;
  block(cx,cz,.43,.44,.45,.035,birch);
  for(const a of [-1,1]){B(cx-side*.0,cz+a*.2,0,.62,.045,.05,birch);B(cx+side*.16,cz+a*.2,.03,.05,.04,.41,birch);B(cx-side*.2,cz+a*.2,.03,.05,.04,.86,birch)}
  B(cx-side*.21,cz,.62,.03,.42,.27,shade(birch,1.08));B(cx-side*.223,cz,.8,.012,.13,.03,shade(birch,.5));
  seat(X(2.93),cz,X(3.4),cz,side*PI/2,'Sit at study desk',.7);
  // Two-door birch wardrobe with a row of books on top.
  const wx=X(3.72),wz=-1.27;
  block(wx,wz,0,1.24,.66,1.92,birch);B(wx,wz,1.92,1.31,.72,.05,shade(birch,1.06));B(wx,wz-.335,0,1.24,.03,.09,shade(birch,.7));
  for(const a of [-1,1]){
   B(wx+a*.305,wz-.335,.11,.59,.03,1.76,shade(birch,1.04));B(wx+a*.305,wz-.352,.22,.43,.012,1.54,shade(birch,.72));B(wx+a*.305,wz-.358,.25,.38,.014,1.48,shade(birch,1.12));
   B(wx+a*.045,wz-.37,.94,.025,.035,.16,black)
  }
  for(let j=0;j<7;j++)B(wx+.12+j*.05,wz-.08,1.97,.036+.012*speck(j),.17,.2+.07*speck(j+3),spine[(j+i+(side>0?2:0))%7]);
  B(wx-.3,wz-.02,1.97,.4,.38,.14,paper);
  // Shag rug: short tufts in three tones.
  for(let a=0;a<17;a++)for(let b=0;b<12;b++){const k=speck(a*19+b*7+side);B(X(1.95)-.92+a*.115,-2.55-.63+b*.115,.004,.125,.125,.022+.024*k,shade(side<0?teal:[.44,.42,.4],.72+.5*k))}
  // Flush ceiling light, coat hooks and a hanging cap.
  B(X(2.3),-2.7,3.0,.4,.4,.09,lamp);B(X(2.3),-2.7,3.08,.46,.46,.03,steel);
  for(let j=0;j<3;j++)B(X(.1),-2.1-j*.28,1.62,.07,.03,.03,black);B(X(.17),-2.38,1.46,.15,.2,.15,navy)
 }
 // ---- Common room.
 const wallZ=-.735;
 if(pined){
  // Knotty pine boards from floor to ceiling around the mantel, and along the side walls.
  const plank=(x0,x1,y0,y1)=>{B((x0+x1)/2,wallZ,y0,x1-x0,.02,y1-y0,shade(pine,.45));const n=Math.max(1,Math.round((x1-x0)/.2)),w=(x1-x0)/n;for(let j=0;j<n;j++){const x=x0+j*w;B(x+w/2,wallZ+.012,y0,w-.012,.03,y1-y0,shade(pine,.86+.32*speck(j*3+x0*11)))}};
  plank(-4.42,-2.14,.17,2.98);plank(-.66,.66,.17,2.98);plank(2.14,4.42,.17,2.98);plank(-2.14,-.66,2.37,2.98);plank(.66,2.14,2.37,2.98);
  for(const a of [-1,1])B(a*4.41,1.15,.17,.03,3.72,2.81,shade(pine,.45));for(const a of [-1,1])for(let j=0;j<18;j++)B(a*4.4,-.62+j*.2,.17,.03,.188,2.81,shade(pine,.86+.32*speck(j*5+a)));
  B(0,wallZ+.05,2.96,8.8,.1,.15,shade(pine,.7));for(const a of [-1,1])B(a*4.37,1.15,2.96,.1,3.7,.15,shade(pine,.7));
  block(0,-.56,0,1.34,.36,1.2,shade(pine,.72));B(0,-.37,0,.86,.03,.84,black);B(0,-.36,.0,.62,.03,.6,[.1,.035,.02]);
  for(const a of [-1,1])B(a*.55,-.36,0,.16,.05,1.2,shade(pine,1.05));B(0,-.36,.92,1.2,.05,.2,shade(pine,1.1));
  B(0,-.52,1.2,1.62,.5,.075,shade(pine,.85));
  for(let j=0;j<5;j++)B(-.62+j*.29,-.5,1.275,.08+.05*speck(j),.08,.09+.12*speck(j+9),spine[(j+i)%7]);
  // Felt pennant hanging above the mantel.
  quad(Q(-.17,-.68,2.62),Q(.17,-.68,2.62),Q(.1,-.68,1.62),Q(-.1,-.68,1.62),13,navy);
  strokeText((a,b)=>Q(b-.075,-.665,2.54-a),'YALE',0,0,.15,paper)
 }else{
  block(0,-.56,0,1.2,.34,.5,shade(birch,.9))
 }
 // Television on a low stand, showing a tennis match.
 const sy=pined?.44:.5,sz=pined?-.08:-.52;
 if(pined){block(0,sz,.38,1.16,.42,.05,shade(pine,1.1));for(const a of [-1,1])for(const b of [-1,1])B(a*.52,sz+b*.16,0,.05,.05,.38,shade(pine,.9))}
 B(0,sz,sy,.4,.2,.03,black);B(0,sz,sy+.03,1.12,.045,.66,black);
 const T=(x0,x1,y0,y1,c,k=0)=>quad(Q(x0,sz+.026+k,sy+.06+y0),Q(x1,sz+.026+k,sy+.06+y0),Q(x1,sz+.026+k,sy+.06+y1),Q(x0,sz+.026+k,sy+.06+y1),13,c);
 T(-.53,.53,0,.6,[.28,.62,.38]);T(-.53,.53,.47,.6,[.1,.15,.3],.001);
 quad(Q(-.4,sz+.029,sy+.11),Q(.4,sz+.029,sy+.11),Q(.25,sz+.029,sy+.5),Q(-.25,sz+.029,sy+.5),13,[.16,.36,.85]);
 for(const [x0,x1,y] of [[-.4,.4,.05],[-.36,.36,.14],[-.25,.25,.44]])T(x0,x1,y,y+.008,[1.3,1.3,1.3],.005);T(-.34,.34,.24,.262,[.8,.82,.85],.005);
 // Dark red sofas around an orange-topped table.
 const sofa=(x,z,along,len)=>{
  const S=(u,w,y,L,D,h,c)=>along?B(x+w,z+u,y,D,L,h,c):B(x+u,z+w,y,L,D,h,c),f=along?-1:1;
  S(0,0,.1,len,.86,.3,shade(wine,.8));S(0,f*.34,.38,len,.2,.46,wine);
  for(const a of [-1,1]){S(a*(len/2-.08),0,.38,.17,.86,.24,shade(wine,1.12));for(const b of [-1,1])S(a*(len/2-.1),b*.34,0,.06,.06,.1,black)}
  const n=len>1.7?3:len>1.2?2:1,w=(len-.36)/n;
  const point=(u,v,h)=>along?Q(x+v,z+u,h):Q(x+u,z-v,h);
  for(let j=0;j<n;j++){
   const t=(j+.5-n/2)*w;
   roomCushion((u,v,h)=>point(t+u,.08+v,.4+h),w-.014,.66,.12,shade(wine,1.2));
   roomCushion((u,v,h)=>point(t+u,-.26-v*.16+h,.68+v),w-.018,.35,.16,shade(wine,1.08))
  }
  stop(x,z,along?.86:len,along?len:.86)
 };
 sofa(-3.92,1.1,true,2.2);seat(-3.1,1.1,-3.8,1.1,PI/2,'Sit on sofa',1.15);
 sofa(-2.2,2.52,false,1.5);seat(-2.2,1.88,-2.2,2.42,0,'Sit on small sofa',.6);
 block(-2.35,.98,.4,.62,1.2,.05,orange);B(-2.35,.98,.34,.58,1.16,.06,shade(maple,.8));for(const a of [-1,1])for(const b of [-1,1])B(-2.35+a*.24,.98+b*.52,0,.06,.06,.35,shade(maple,.75));
 B(-2.42,.72,.45,.07,.07,.23,black);B(-2.25,1.16,.45,.2,.2,.09,paper);B(-2.4,1.35,.45,.24,.17,.03,spine[i%7]);
 // The flag over the long sofa.
 const F=(a,b,k=0)=>Q(-4.375+k,1.1-a,1.42+b+.03*Math.cos(a*2.6));
 for(let j=0;j<8;j++){const a=-.78+j*.195,b=a+.195;quad(F(a,0),F(b,0),F(b,.95),F(a,.95),13,shade(navy,j%2?1.1:1))}
 {const size=.36,len=(4*4.1-1.1)*size/4;strokeText((a,b)=>F(a,b,.012),'YALE',-len/2,.32,size,paper)}
 // The far side: books, a small refrigerator with a microwave, folding chair, recycling bin.
 const tall=attic?1.06:2.1,rows=attic?3:6;
 block(4.2,.2,0,.36,1.4,.04,birch);for(const a of [-1,0,1])B(4.2,.2+a*.69,0,.36,.035,tall,birch);B(4.37,.2,0,.02,1.4,tall,shade(birch,.7));
 for(let l=0;l<=rows;l++){
  B(4.2,.2,l*(tall-.03)/rows,.36,1.4,.03,birch);if(l===rows)break;
  for(let j=0;j<20;j++)if(speck(l*31+j)>.16)B(4.22,-.44+j*.0665,.03+l*(tall-.03)/rows,.2,.03+.026*speck(j+l*5),.17+.09*speck(j*3+l),spine[(j*5+l*3+i)%7])
 }
 // Separate freezer and fridge doors, recessed toe grille and a clipped note.
 block(4.06,2.3,0,.56,.56,.86,black);
 for(const [y,h] of [[.075,.52],[.606,.24]]){
  B(3.76,2.3,y,.04,.54,h,[.22,.24,.26]);
  B(3.726,2.12,y+h-.057,.028,.12,.022,steel)
 }
 for(let k=0;k<3;k++)B(3.774,2.3,.014+k*.021,.015,.46,.007,steel);
 B(3.736,2.4,.385,.009,.11,.14,cream);B(3.727,2.4,.494,.012,.043,.03,navy);
 for(let j=0;j<3;j++)B(3.73,2.4,.466-.019*j,.005,.07-j*.01,.004,maple);
 // Microwave with a dark glass inset, pull handle, clock and keypad.
 B(4.1,2.3,.86,.4,.52,.29,[.75,.76,.77]);
 B(3.89,2.236,.885,.022,.363,.236,black);
 B(3.875,2.225,.91,.01,.296,.182,[.135,.18,.215]);
 B(3.858,2.398,.907,.038,.02,.19,steel);
 B(3.89,2.49,.885,.023,.1,.236,[.19,.21,.23]);
 B(3.874,2.49,1.067,.01,.073,.024,[.29,.85,.68]);
 for(let r=0;r<4;r++)for(let j=-1;j<=1;j++)B(3.875,2.49+.026*j,.913+.035*r,.01,.018,.017,r||j?paper:orange);
 block(2.95,2.72,0,.36,.28,.4,[.09,.18,.42]);
 B(2.95,2.72,.4,.38,.3,.028,navy);B(2.95,2.72,.428,.28,.2,.004,black);
 // Folding chair with crossed steel supports and open slatted back.
 const hx=2.7,hz=1.0,frame=[.26,.29,.32];
 stop(hx,hz,.44,.44);
 roomCushion((u,v,h)=>Q(hx+v,hz+u,.414+h),.43,.42,.061,navy);
 for(const side of [-1,1]){
  const z=hz+side*.192;
  roomBar(Q(hx-.19,z,0),Q(hx+.169,z,.45),.023,.023,frame);
  roomBar(Q(hx+.19,z,0),Q(hx-.16,z,.43),.023,.023,frame);
  roomBar(Q(hx+.169,z,.44),Q(hx+.23,z,.913),.026,.026,frame);
  B(hx,z,.21,.041,.037,.041,steel);
  for(const a of [-1,1])B(hx+a*.18,z,0,.042,.032,.036,black)
 }
 for(let j=0;j<3;j++)B(hx+.197+j*.01,hz,.66+j*.085,.035,.39,.067,shade(navy,1.4));
 B(hx-.09,hz,.098,.019,.384,.02,frame);
 if(attic){
  // Roof slope over the far side, with its dark rafters showing.
  quad(Q(4.42,-.74,1.62),Q(4.42,3.02,1.62),Q(2.75,3.02,3.11),Q(2.75,-.74,3.11),13,plaster);
  for(const z of [-.68,1.15,2.96])quad(Q(4.4,z-.09,1.6),Q(4.4,z+.09,1.6),Q(2.72,z+.09,3.09),Q(2.72,z-.09,3.09),13,shade(plaster,.8))
 }
 B(.4,1.1,3.0,.46,.46,.09,lamp);B(.4,1.1,3.08,.52,.52,.03,steel)
}
