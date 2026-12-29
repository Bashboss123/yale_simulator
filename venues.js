// Bladderball, the Naked Run and the Campus Circuit start from real places in the open
// campus. A hovering sign marks each place, an option pops up there, and the player comes
// back to the same spot afterwards.
let venueList=null,venueNow=null,venueBack=null,venueRide=null,venueRideTime=0;
function venues(){
 if(venueList||!campusActive||!naveFrame)return venueList||[];
 const ball=bbWorld(0,0),[u,v]=naveXY(-3.4,-8.6),line=buildCircuit().pose(0);
 // Keep the pedestrian marker on the Broadway sidewalk. The actual
 // starting grid and the shortcut from the old checkered line stay put.
 const [x,z]=campusXY(-52.5,-159.9);
 return venueList=[
  {id:'ball',name:'Bladderball',place:'Old Campus',note:'3 v 3 on the lawn',x:ball.x,z:ball.z,reach:20,ring:3,open:()=>matchPanel(true)},
  {id:'run',name:'Naked Run',place:'Sterling Library',note:'Dodge through the stacks · 5 levels',x:u,z:v,reach:9,ring:1.5,open:()=>runPanel(true)},
  {id:'race',name:'Campus Circuit',place:'Elm Street start line',note:'Time trial · AI · Multiplayer',x,z,line,a:line.a,reach:45,ring:1.8,drive:true,open:circuitMenu}
 ]
}
// Use the same sidewalk, steps and field as the gold signs. visitSpot
// checks travel permissions and puts the visitor on foot before arrival.
function venueSearch(q,add){
 if(!venueSession())return;
 const key=q.replace(/[\s-]+/g,'');
 if(!key)return;
 const all=['game','games','minigame','minigames'].includes(key);
 const aliases={ball:['bladderball'],run:['nakedrun','sprint','libraryrun'],race:['campuscircuit','race','racing','driving','drivinggame','carrace']};
 for(const v of venues()){
  if(!all&&!aliases[v.id].some(s=>s.includes(key)))continue;
  add(v.name+' · '+v.place,()=>{
   // Approach the flag along the sidewalk. Facing the grid from directly
   // under the flag would put the camera behind the storefront.
   const spot=v.drive?[v.x+3.4,v.z+2.8]:[v.x,v.z];
   const target=v.drive?[v.x,v.z]:v.id==='run'?naveXY(-2.24,0):[v.x,v.z-5];
   visitSpot(spot,target,v.name+' · '+(touchOnly?'Tap Play':'Press Enter'),-.12);
   if(!questActive&&venueHere()===v)venueSeen=null
  })
 }
}
// Your grades and your grid of friends run on their own clocks, so neither can be paused.
const venueSession=()=>sessionKind==='explore'||sessionKind==='challenge';
const venueOpen=()=>started&&!menu&&!circuit&&!duel&&!duo&&!sequence&&venueSession();
const atRaceStart=v=>Math.hypot(player.x-v.x,player.z-v.z)<5.6||Math.hypot(player.x-v.line.x,player.z-v.line.z)<5.6;
function venueHere(){
 if(!venueOpen()||shuttleRiding()||dorm||peal.inside||below||inBass||sciAway||bkRide||bkUp||player.rooftop||resting)return null;
 const near=v=>Math.hypot(v.x-player.x,v.z-player.z);
 const flag=venues().find(v=>v.drive);
 if(flag&&atRaceStart(flag)&&mode!==2&&!driving?.wreck)return flag;
 if(ypd.level)return null;
 if(driving){
  // Any street will do for the race: the option shows as you pull out and whenever you stop.
  const race=venues().find(v=>v.drive);
  return race&&!driving.wreck&&(near(race)<race.reach||venueRideTime<9||Math.abs(player.s)<.6)?race:null
 }
 if(mode===2)return null;
 return venues().find(v=>!v.drive&&(near(v)<v.reach||v.id==='run'&&smlHere()===0&&smlXY(player.x,player.z)[1]<14))||null
}
function venueStep(dt){
 if(driving!==venueRide){venueRide=driving;venueRideTime=0}
 else if(driving)venueRideTime+=dt
}
// The option leaves after ten seconds. Enter still starts the game while the player stays,
// and the option returns once they have been away for a moment. A touchscreen has no Enter
// key, so there it shrinks to a small Play button instead.
const venueShown=10;
let venueSeen=null,venueSince=0,venueLast=0;
function venueHUD(){
 const v=venueNow=venueHere(),b=$('venueBtn'),now=performance.now()/1000;
 if(v){if(venueSeen!==v){venueSeen=v;venueSince=now}venueLast=now}
 else if(menu)venueLast=now;
 else if(venueSeen&&now-venueLast>2)venueSeen=null;
 const left=v?.drive&&atRaceStart(v)?venueShown:v?venueShown-(now-venueSince):0;
 b.hidden=!v||left<=0&&!touchOnly;b.classList?.toggle('leaving',left<.6&&!touchOnly);b.classList?.toggle('small',left<=0);
 if(v&&b.dataset?.venue!==v.id){
  if(b.dataset)b.dataset.venue=v.id;
  b.innerHTML='<b>Play '+v.name+'</b><small>'+(v.drive?v.note:v.place+' · '+v.note)+'</small><kbd>Enter</kbd>'
 }
}
function venueStart(){
 const v=venueHere();if(!v)return false;
 const p=player;
 venueBack={pursuit:ypd.level?{...ypd}:null,kind:sessionKind,x:p.x,z:p.z,a:p.a,ride:driving,car:driving&&{x:driving.x,z:driving.z,a:driving.a,e:driving.e,t:driving.t}};
 $('venueBtn').hidden=true;v.open();return true
}
$('venueBtn').onclick=venueStart;
// Leaving a game puts you back where you started it, in the same car if you came by car.
function venueLeave(){
 const g=venueBack;if(!g)return titleScreen();
 venueBack=null;beginSession(g.kind);closePanel();
 if(g.pursuit)Object.assign(ypd,g.pursuit,{noticeUntil:0});
 const p=player;p.x=g.x;p.z=g.z;p.a=heading=g.a;look=-.08;
 const c=g.ride;
 if(c&&!c.wreck&&(c.motor?riders:fleet).includes(c)){
  Object.assign(c,g.car,{s:0,parked:false,taken:true,rejoin:false,brake:false,slip:0,track:null});
  driving=c;mode=3;steer=0;driveYaw=heading=p.a=c.a;look=-.23;p.x=c.x;p.z=c.z
 }else[p.x,p.z]=clearPoint(p.x,p.z);
 refresh();hud()
}
// Round navy signs, always turned to the viewer, over a ring of light on the ground.
const venueGold=[1.5,1.08,.16],venueInk=[.02,.07,.17],venueWhite=[1.35,1.33,1.25];
function venueSign(v){
 const y=ground(v.x,v.z),d=Math.hypot(cam[0]-v.x,cam[2]-v.z);
 if(d>240||d<1.2)return;
 const n=28,pulse=1+.05*Math.sin(time*2.6),ring=(a,r)=>{const x=v.x+Math.cos(a)*r,z=v.z+Math.sin(a)*r;return [x,ground(x,z)+(v.drive?.16:.07),z]};
 if(d<130)for(let i=0;i<n;i++){
  const a=2*PI*i/n,b=2*PI*(i+1)/n,r=v.ring*pulse;
  quad(ring(b,r),ring(a,r),ring(a,r-.17),ring(b,r-.17),13,venueGold);
  if(i%2)quad(ring(b,r*.8),ring(a,r*.8),ring(a,r*.8-.09),ring(b,r*.8-.09),13,venueWhite)
 }
 // Grow a little with distance so that the sign still reads from across the green.
 const s=clamp(d/26,1,3.4)*.92,h=y+(v.drive?5.2:3.5)+s*.5+.13*Math.sin(time*1.7),fx=(cam[0]-v.x)/d,fz=(cam[2]-v.z)/d,rx=-fz,rz=fx;
 const at=(r,u,f=0)=>[v.x-rx*r*s+fx*f*s,h+u*s,v.z-rz*r*s+fz*f*s];
 const disc=(cr,cu,r,f,col,k=n)=>{for(let i=0;i<k;i+=2){const p=j=>at(cr+r*Math.cos(2*PI*j/k),cu+r*Math.sin(2*PI*j/k),f);quad(at(cr,cu,f),p(i),p(i+1),p(i+2),13,col)}};
 const line=(a,b,w,col=venueWhite,f=.06)=>{const x=b[0]-a[0],u=b[1]-a[1],l=Math.hypot(x,u)||1,p=-u/l*w/2,q=x/l*w/2;quad(at(a[0]-p,a[1]-q,f),at(b[0]-p,b[1]-q,f),at(b[0]+p,b[1]+q,f),at(a[0]+p,a[1]+q,f),13,col)};
 disc(0,0,.8,0,venueGold);disc(0,0,.72,.02,venueInk);
 const tip=[at(-.2,-.86,.01),at(.2,-.86,.01),at(0,-1.22,.01)];quad(tip[2],tip[1],tip[0],tip[2],13,venueGold);
 if(v.id==='ball'){
  disc(0,0,.44,.04,venueWhite);
  line([-.4,.12],[.4,.12],.05,venueInk);line([-.4,-.12],[.4,-.12],.05,venueInk);line([0,-.43],[0,.43],.05,venueInk)
 }else if(v.id==='run'){
  const k=Math.sin(time*7);
  disc(.13,.43,.115,.06,venueWhite,14);line([.09,.3],[-.05,-.06],.17);
  line([.07,.25],[.27,.12+.05*k],.08);line([.27,.12+.05*k],[.4,.27+.05*k],.08);line([.05,.25],[-.2,.2-.05*k],.08);line([-.2,.2-.05*k],[-.27,.02],.08);
  line([-.03,-.05],[.21,-.15+.04*k],.1);line([.21,-.15+.04*k],[.15,-.43],.09);line([-.05,-.05],[-.17,-.29],.1);line([-.17,-.29],[-.43,-.3-.05*k],.09)
 }else{
  line([-.37,-.5],[-.37,.47],.07);
  for(let i=0;i<5;i++)for(let j=0;j<4;j++){
   const w=.15,x=-.33+i*w,u=.44-j*w,q=e=>.025*Math.sin(e*7+time*4);
   quad(at(x,u-w+q(x),.05),at(x+w,u-w+q(x+w),.05),at(x+w,u+q(x+w),.05),at(x,u+q(x),.05),13,(i+j)%2?venueWhite:[.05,.05,.06])
  }
 }
}
function drawVenues(){
 if(!started||circuit||inMatch()||runningNave()||duel||sequence||menu==='custom'||!venueSession())return;
 for(const v of venues())venueSign(v)
}
function venuePins(c,X,Z,big,w){
 if(!venueSession())return;
 c.save();c.font='bold 18px system-ui';
 for(const v of venues()){
  const x=X(v.x),y=Z(v.z);
  if(x<0||y<0||x>w||y>w)continue;
  dot(c,x,y,big?14:9,'#f2b233');dot(c,x,y,big?11:7,'#0b2a52');
  c.fillStyle='white';c.beginPath();c.moveTo(x-4,y-6);c.lineTo(x+6,y);c.lineTo(x-4,y+6);c.fill();
  if(big){
   const t=v.name,m=t.length*9.4;
   c.fillStyle='#0b2a52ee';c.fillRect(x-m/2-8,y+17,m+16,25);c.fillStyle='#ffdd95';c.fillText(t,x,y+30)
  }
 }
 c.restore()
}
