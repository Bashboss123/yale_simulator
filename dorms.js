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
  const g=dormGate();
  if(!g)return toast('Walk to a residential college gate to enter a suite');
  const i=g.index;
  dorm={i,name:collegePlan[i][0],unit:String.fromCharCode(65+i%6)+(21+i%5),x:0,z:2.06,base:ground(player.x,player.z)+4.2,angle:heading,tilt:look,blocks:[],spots:[],seat:null};
  player.s=0;heading=0;look=-.14;dormTick(0);
  toast(dorm.name+' · Suite '+dorm.unit+' · X to return outside');return
 }
 if(k==='KeyX'||k==='KeyU'){
  heading=player.a=dorm.angle;look=dorm.tilt;dorm=null;player.s=0;refresh();return
 }
 if(k==='KeyF')dormUse();
 if(k==='KeyH'||k==='Slash')help()
}
function dormNear(){
 const d=dorm;
 return d.spots.find(s=>Math.hypot(d.x-s.x,d.z-s.z)<s.r)
}
function dormUse(){
 if(!dorm)return;
 if(dorm.seat){dorm.seat=null;return}
 const s=dormNear();
 if(!s)return;
 if(s.exit)return dormKey('KeyX');
 dorm.seat=s;heading=s.a;look=-.15;player.s=0
}
function dormHUD(){
 const d=dorm,b=$('useDoor'),s=dormNear();
 $('place').innerHTML='<small>'+d.name+' · '+d.unit+'</small>'+(d.z>-.82?'Common room':d.x<0?'Bedroom A':'Bedroom B');
 $('tags').innerHTML='';$('speed').textContent=Math.round(player.s*3.6);$('elev').textContent=Math.round(d.base);
 b.hidden=!s&&!d.seat;b.textContent='F  ·  '+(d.seat?'Stand up':s?.label||'');
 $('goal').hidden=false;$('goal').textContent='Suite '+d.unit+' · U or X to leave';
}
function dormTick(dt){
 const d=dorm;
 if(!menu){
  heading+=(pressed('ArrowRight')-pressed('ArrowLeft'))*dt*1.96;
  look=clamp(look+(pressed('ArrowUp')-pressed('ArrowDown'))*dt*1.36,-1.42,1.34);
  const f=pressed('KeyW')-pressed('KeyS')-joystick[1],r=pressed('KeyD')-pressed('KeyA')+joystick[0];
  if(f||r||keys.Space)d.seat=null;
  const rate=dt*(keys.ShiftLeft||keys.ShiftRight?3.2:2.1)/Math.max(1,Math.hypot(f,r));
  const X=d.x+(Math.sin(heading)*f+Math.cos(heading)*r)*rate,Z=d.z+(Math.sin(heading)*r-Math.cos(heading)*f)*rate;
  const clear=(x,z)=>Math.abs(x)<4.17&&z>-4.68&&z<2.72&&!d.blocks.some(([u,v,w,l])=>Math.abs(x-u)<w&&Math.abs(z-v)<l);
  const ox=d.x,oz=d.z;
  if(clear(X,d.z))d.x=X;if(clear(d.x,Z))d.z=Z;
  player.s=dt?Math.hypot(d.x-ox,d.z-oz)/dt:0
 }
 const s=d.seat;
 yaw=heading;pitch=look;
 cam=[player.x+(s?s.u:d.x),d.base+(s?1.16:1.62),player.z+(s?s.v:d.z)]
}
function drawDorm(){
 const d=dorm;
 if(!d.geometry){
  d.geometry=batch;buildDorm(d);
  d.geometry=new Float32Array(batch)
 }
 batch=d.geometry
}
function buildDorm(d){
 const {i,base}=d,modern=collegePlan[i][2]==='modern',oak=modern?[.73,.56,.38]:[.52,.296,.16],dark=shade(oak,.56),cream=[.96,.906,.81],gold=[.94,.73,.36],iron=[.15,.17,.2],paper=[1,.985,.95];
 const tones=[[.15,.27,.42],[.53,.174,.14],[.14,.35,.28],[.43,.23,.33],[.17,.38,.46]];
 const fabric=tones[i%5],trim=modern?[.44,.43,.39]:dark;
 const B=(x,z,y,w,l,h,c)=>cube(player.x+x,base+y,player.z+z,w,l,h,13,c,0);
 const Q=(x,z,y)=>[player.x+x,base+y,player.z+z];
 const stop=(x,z,w,l)=>d.blocks.push([x,z,w/2+.205,l/2+.205]);
 const block=(x,z,y,w,l,h,c)=>{B(x,z,y,w,l,h,c);stop(x,z,w,l)};
 const seat=(x,z,u,v,a,label,r=1.05)=>d.spots.push({x,z,u,v,a,label,r});
 const rug=(x,z,w,l,c)=>{
  B(x,z,.006,w,l,.012,c);B(x,z,.019,w-.12,l-.12,.008,gold);B(x,z,.028,w-.18,l-.18,.006,c);
  for(const a of [-1,1])for(let j=-3;j<=3;j++)B(x+j*w*.107,z+a*(l/2-.19),.035,.09,.06,.005,cream)
 };
 // Floorboards, cornices and plaster returns. Cube tops have no underside.
 for(let j=0;j<40;j++)B(0,-4.9+.2*j,-.09,8.94,.2,.09,shade(oak,.83+((j*7+i)%11)*.024));
 quad(Q(-4.5,-5,3.12),Q(4.5,-5,3.12),Q(4.5,3.1,3.12),Q(-4.5,3.1,3.12),13,cream);
 for(const z of [-5,3.1]){
  B(0,z,0,9,.15,3.15,cream);
  for(const y of [0,2.98])B(0,z,y,9,.23,.145,trim)
 }
 for(const a of [-1,1]){
  B(a*4.5,-.95,0,.16,8.12,3.15,modern?[.79,.79,.75]:cream);
  for(const y of [0,2.98])B(a*4.5,-.95,y,.235,8.12,.145,trim);
  const x=a*1.4;
  for(const j of [-1,1])B(x+j*.665,-.82,0,.12,.24,2.27,trim);
  B(x,-.82,2.23,1.48,.24,.13,trim);
  block(a*3.245,-.82,0,2.51,.16,3.12,cream);
  B(a*3.245,-.82,0,2.51,.22,.14,trim)
 }
 block(0,-.82,0,1.55,.16,3.12,cream);
 B(0,-.82,2.31,8.85,.17,.81,cream);
 block(0,-2.9,0,.14,4.1,3.12,cream);
 B(0,2.99,0,1.34,.1,2.28,trim);
 for(const y of [.22,1.1])B(0,2.91,y,1.05,.08,.75,oak);
 B(.46,2.82,.91,.086,.13,.08,gold);
 d.spots.push({x:0,z:2.58,r:.92,label:'Leave suite',exit:true});
 // Actual college name from gate-sign atlas over the common room mantel.
 B(0,-.697,1.48,1.46,.09,.26,oak);
 const mark=(a,b)=>vertex(Q(.69*a,-.643,1.61+.096*b),a<0?.006:.994,(32*i+16-14.9*b)/512,gateSignLayer,white);
 for(const [a,b] of [[-1,-1],[1,-1],[1,1],[1,1],[-1,1],[-1,-1]])mark(a,b);
 block(0,-.54,0,1.32,.39,1.03,trim);
 B(0,-.32,.11,.92,.06,.69,iron);B(0,-.53,1.03,1.49,.55,.09,oak);
 for(let j=0;j<5;j++)B(-.34+.17*j,-.274,.15,.12,.05,.12+(j%3)*.065,[1.5,.66,.19]);
 const night=campusSky.night||0;
 for(const side of [-1,1]){
  const x=side*2.1;
  B(x,-4.88,.85,2.23,.11,1.94,trim);
  B(x,-4.81,.93,2.07,.052,1.77,shade([1.11,1.29,1.42],1-night*.81));
  for(let j=-1;j<=1;j++)B(x+j*.52,-4.75,.93,.043,.077,1.77,trim);
  for(let j=1;j<4;j++)B(x,-4.755,.93+j*.44,2.08,.07,.044,trim);
  B(x,-4.78,.81,2.36,.34,.085,oak);
  for(let k=0;k<6;k++)B(x,-4.75,2.38+.065*k,2.12,.14,.036,cream);
  const c=tones[(i+(side>0?2:1))%5],bx=side*3.79;
  // Raised twin XL with underbed drawers, folded duvet and pillows.
  block(bx,-3.69,.44,1.05,2.07,.13,dark);
  for(const a of [-1,1]){
   B(bx,-3.69+a*.956,0,1.06,.09,a<0?1.09:.77,oak);
   B(bx,-3.69+a*.46,.05,.97,.84,.36,oak);
   B(bx-side*.49,-3.69+a*.46,.23,.044,.22,.045,gold)
  }
  B(bx,-3.69,.57,1,1.94,.19,paper);
  B(bx,-3.44,.76,1.016,1.42,.12,c);
  B(bx,-3.95,.881,1.03,.26,.055,cream);
  B(bx,-4.36,.76,.82,.36,.15,paper);
  for(let j=0;j<3;j++)B(bx,-2.9-.087*j,.883,1.02,.035,.012,gold);
  seat(2.93*side,-3.24,bx,-3.35,-side*PI/2,'Sit on bed',.82);
  const tx=side*1.51;
  block(tx,-4.34,.72,1.51,.73,.075,oak);
  for(const a of [-1,1])B(tx+a*.67,-4.34,0,.08,.65,.72,dark);
  B(tx,-4.22,.8,.48,.33,.032,iron);B(tx,-4.38,.83,.48,.029,.29,iron);
  B(tx,-4.363,.85,.444,.01,.25,[.45,.72,.96]);
  for(let j=0;j<4;j++)B(tx+.46,-4.2,.8+j*.05,.29,.36,.049,j%2?cream:c);
  B(tx-.45,-4.42,.8,.063,.063,.37,iron);B(tx-.45,-4.42,1.17,.23,.2,.17,[1.45,1.23,.8]);
  block(tx,-3.55,.43,.49,.46,.078,oak);B(tx,-3.77,.01,.085,.07,.42,iron);
  B(tx,-3.33,.18,.46,.06,.74,oak);
  seat(tx,-2.86,tx,-3.55,0,'Sit at study desk',.92);
  const wx=side*3.76;
  block(wx,-1.36,0,1.18,.72,2.1,dark);
  for(const a of [-1,1]){
   B(wx+a*.29,-1.735,.07,.55,.055,1.95,oak);B(wx+a*.087,-1.78,1,.032,.067,.17,gold)
  }
  rug(2.04*side,-2.19,1.85,1.34,c);
  B(side*2.42,-2.6,2.63,.43,.43,.44,[1.27,1.14,.9])
 }
 // Communal couch, woven rug, coffee table, lounge shelving and kitchenette.
 rug(-2.62,1.16,3.3,3.04,fabric);
 block(-3.82,1.16,.09,.96,2.53,.34,shade(fabric,.8));
 B(-4.22,1.16,.4,.2,2.52,.61,fabric);
 for(const a of [-1,1])B(-3.82,1.16+a*1.19,.39,.97,.15,.3,fabric);
 for(let j=-1;j<=1;j++){
  B(-3.72,1.16+j*.73,.43,.77,.708,.126,fabric);
  B(-4.04,1.16+j*.73,.56,.18,.696,.44,j===0?cream:shade(fabric,1.23))
 }
 seat(-3.01,1.13,-3.74,1.15,PI/2,'Sit on sofa',1.19);
 block(-2.18,1.14,.39,.74,1.26,.083,oak);
 for(const a of [-1,1])B(-2.18,1.14+a*.5,.04,.62,.075,.36,dark);
 B(-2.15,1.02,.475,.42,.32,.036,cream);B(-2.33,1.54,.475,.11,.11,.152,fabric);
 for(const a of [-1,1])B(4.13,.18+a*.72,0,.54,.073,2.23,dark);
 block(4.19,.18,0,.39,1.45,2.22,dark);
 for(let l=0;l<5;l++){
  B(4.13,.18,l*.433,.56,1.47,.068,oak);
  for(let j=0;j<12;j++)B(4.02,-.4+j*.101,.07+l*.433,.28,.093,.208+((i+j*3+l)%5)*.03,tones[(i+l+j)%5])
 }
 block(3.92,2.22,0,.87,1.3,.94,[.72,.75,.74]);
 B(3.46,2.22,.69,.06,1.29,.048,iron);
 B(3.44,2.67,.36,.09,.052,.31,iron);
 B(3.92,2.22,.94,.7,.92,.44,iron);
 B(3.55,2.12,1.02,.05,.59,.29,[.22,.28,.31]);
 for(let j=0;j<4;j++)B(3.55,2.55,1.03+j*.077,.053,.073,.04,paper);
 B(0,1,2.72,.53,.53,.39,[1.36,1.25,.97])
}
