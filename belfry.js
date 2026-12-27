// Harkness. The interior is an interpreted spiral in a separate render layer.
// Walking and rendering share a continuous step index over all seven turns.
const peal={inside:false,step:0,limit:224,angle:Math.PI/16,rise:.21,radius:2.2,
 base:0,model:null,note:0,strike:-10,next:0,context:null};
const bellDoor=(d,u=0)=>[H[1]+d*Math.cos(.495)+u*Math.sin(.495),H[2]+d*Math.sin(.495)-u*Math.cos(.495)];
function towerPortal(){
 const y=ground(...bellDoor(7.4)),f=landmarkFace(bellDoor(6.52,-2),bellDoor(6.52,2),y);
 f.lancet(2,-.05,2.7,4.24,.08,19,.27);
 f.block(2,0,.08,3.97,.16,.12,charcoal);
 for(let s of [-1,1]){
  f.pier(2+1.72*s,-.12,4.61,.39,.4,.55);
  for(const h of [.37,2.33])f.block(2+.72*s,h,1.15,.09,.18,.06,charcoal);
  f.block(2+.19*s,1.09,.075,.44,.21,.11,[1,.73,.24]);
  f.block(2+1.72*s,2.82,.24,.45,.43,.18,[1.7,1.25,.6])
 }
}
function visitBells(){
 visitSpot(bellDoor(9.3),bellDoor(6.5),'Harkness Tower · F to enter the spiral stair',.1)
}
function bellsAtTop(){return peal.step>=peal.limit}
function bellAction(){
 if(peal.inside&&bellsAtTop()&&questReady(5)&&archive.tower)return 'Enter the chamber of the ninth bell';
 if(peal.inside)return bellsAtTop()?'Ring bells · 1–8 to play':peal.step<1?'Exit Harkness':'';
 if(mode||driving||sequence||below||player.rooftop||resting||inBass||sciAway||player.h>.5)return '';
 return dist([player.x,player.z],bellDoor(6.7))<3.9?'Enter Harkness Tower':''
}
function ringBell(n){
 if(!bellLesson&&time-peal.strike<.11)return;
 const shift=guidedStrike(n+1);
 peal.note=n;peal.strike=time;
 if(!bellLesson)toast('Harkness carillon  ·  '+['C','D','E','F','G','A','B','C′'][n]+'  ·  S to descend',1650);
 try{
  const ctx=peal.context||(peal.context=new AudioContext());
  if(ctx.state==='suspended')ctx.resume();
  const t=ctx.currentTime,hz=261.626*2**([0,2,4,5,7,9,11,12][n]/12+shift/12);
  // Hum, prime, tierce, quint, nominal and the shorter upper partials.
  for(const [ratio,amp,decay] of [[.5,.042,4.5],[1,.082,4],[1.193,.034,3.1],[1.501,.022,2.7],[2.006,.048,2.4],[2.74,.014,1.4],[4.14,.012,.63],[6.81,.014,.13]]){
   const o=ctx.createOscillator(),g=ctx.createGain();
   o.frequency.value=hz*ratio;g.gain.setValueAtTime(0,t);
   g.gain.linearRampToValueAtTime(amp,t+.006);g.gain.exponentialRampToValueAtTime(.00001,t+decay);
   o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+decay+.01)
  }
 }catch{toast('Bell struck · Audio unavailable')}
 if(questReady(5)&&archive.echo)return echoStrike(n+1);
 if(!bellLesson)questNote(n);
 else if(bellLesson.song===towerSongs[2]&&questReady(5)){
  questNotes=bellLesson.pos;
  if(questNotes===questTune.length)startEcho()
 }
}
function useBells(){
 if(peal.inside&&bellsAtTop()&&questReady(5)&&archive.tower)return enterChamber(true);
 if(peal.inside){
  if(bellsAtTop())ringBell(questActive&&!questDone(5)?0:[0,2,4,7,6,4,1,0][peal.next++%8]);
  else if(peal.step<1)visitBells();
  return
 }
 resetMotion();route=-1;keys={};joystick=[0,0];
 chooseScore(null);questNotes=0;peal.next=0;peal.inside=true;peal.step=0;peal.radius=2.2;peal.base=ground(...bellDoor(7.4));
 heading=player.a=PI;look=.23;bellTick(0);
 toast('W to climb · S to descend · Shift to run · F at the top to ring',4900)
}
function bellTick(dt){
 const b=peal,old=b.step,top=bellsAtTop();
 if(!menu){
  const forward=clamp(pressed('KeyW')-pressed('KeyS')-joystick[1],-1,1);
  const run=keys.ShiftLeft||keys.ShiftRight||forward>.94&&joystick[1]<-.9;
  b.radius=clamp(b.radius-dt*1.4*(pressed('KeyD')-pressed('KeyA')+joystick[0]),1.7,2.72);
  b.step=clamp(old+dt*forward*(run?13:6),0,b.limit);
  heading+=(b.step-old)*b.angle+dt*1.9*(pressed('ArrowRight')-pressed('ArrowLeft'));
  look=clamp(look+dt*1.36*(pressed('ArrowUp')-pressed('ArrowDown')),-1.45,1.34);
  if(!top&&bellsAtTop()){heading=-PI/2;look=.19;toast('B for songs · 1–8 to play · S to descend',4800)}
  if(top&&!bellsAtTop()){heading=PI;look=-.17}
 }
 const a=b.step*b.angle;
 player.x=H[1]+Math.cos(a)*b.radius;player.z=H[2]+Math.sin(a)*b.radius;
 player.s=dt?Math.abs(b.step-old)*.43/dt:0;
 player.a=yaw=heading;pitch=look;
 cam=[player.x,b.base+1.61+b.step*b.rise,player.z]
}
function buildBellStair(){
 const b=peal,x=H[1],z=H[2],y=b.base,top=y+b.rise*b.limit;
 const stone=[.79,.72,.62],wood=[.42,.24,.12],iron=[.18,.16,.14],brass=[.9,.66,.33];
 const pt=(i,r,h)=>[x+Math.cos(i*b.angle)*r,h,z+Math.sin(i*b.angle)*r];
 const span=(i,r,h,R,H,c,t=13)=>quad(pt(i,r,h),pt(i+1,r,h),pt(i+1,R,H),pt(i,R,H),t,c);
 for(let i=0;i<32;i++){
  span(i,3.36,y-.5,3.36,top,stone,15);
  span(i,1.12,y-.5,1.12,top,stone,15);
  span(i,0,y-.19,3.38,y-.19,iron);
  span(i,0,top+6,5,top+6,wood);
  span(i,5,top-1,5,top+6,stone,15);
  span(i,3.35,top-.1,5,top-.1,wood);
  span(i,0,top-.1,1.13,top-.1,wood);
  if(i<6)span(i,1.11,top,3.38,top,wood);
  if(i%4===0){
   span(i,4.94,top+.51,4.94,top+5.39,[1.05,1.21,1.41],18);
   span(i,4.9,top+.5,4.9,top+.71,brass);
  }
 }
 for(let i=0;i<b.limit;i++){
  const h=y+b.rise*i;
  span(i,1.11,h,3.38,h,shade(stone,.89+.055*(i%3)));
  span(i,1.11,h-.16,3.38,h-.16,iron);
  quad(pt(i,1.11,h-b.rise),pt(i,3.38,h-b.rise),pt(i,3.38,h),pt(i,1.11,h),13,shade(stone,.65));
  quad(pt(i,1.11,h+.002),pt(i,3.38,h+.002),pt(i+.08,3.38,h+.002),pt(i+.08,1.11,h+.002),13,brass);
  for(let r of [1.33,3.06]){
   const bar=(k,v)=>pt(k,r,y+k*b.rise+v);
   quad(bar(i,.88),bar(i+1,.88),bar(i+1,.97),bar(i,.97),13,brass);
   if(!(i%3)){const [u,,v]=pt(i,r,h);cube(u,h-.1,v,.055,.055,1.04,13,iron)}
  }
  if(i%8===0){
   const [u,,v]=pt(i,3.21,h);cube(u,h+1.88,v,.21,.21,.55,13,[1.68,1.19,.56]);cube(u,h+1.79,v,.29,.29,.09,13,iron)
  }
 }
 for(let j=0;j<2;j++){
  const X=x-.4-j*2;
  cube(X,top+4.14,z,.34,7.6,.42,13,wood,0);
  for(const s of [-1,1])cube(X,top-.1,z+s*3.55,.33,.33,4.63,13,wood,0)
 }
}
function drawBellRoom(){
 const b=peal;
 if(!b.model){buildBellStair();b.model=mesh(batch);batch=[]}
 draw(b.model);drawn+=b.model.n;
 if(b.step<b.limit-27)return;
 const top=b.base+b.rise*b.limit;
 for(let n=0;n<8;n++){
  const j=n>>2,x=H[1]-.4-j*2,z=H[2]+(1.5-n%4)*1.58,k=1-.054*n;
  const dt=time-b.strike,swing=n===b.note?.21*Math.exp(-3*dt)*Math.sin(19*dt):0;
  const brass=n===b.note&&dt<.34?[1.56,1.08,.48]:[.93,.66,.29];
  const y=top+1.44+j*.87;
  cube(x,y+1.2*k,z,.12,.12,top+4.18-y-1.2*k,13,[.17,.13,.1]);
  const P=(a,r,h)=>[x+r*k*Math.cos(a*PI/10),y+h*k,z+r*k*Math.sin(a*PI/10)];
  const profile=[[.53,.08],[.71,0],[.71,.076],[.64,.14],[.55,.24],[.415,.61],[.39,.92],[.43,.95],[.39,1.01],[.31,1.18],[.17,1.23],[0,1.27]];
  for(let i=0;i<20;i++)for(let l=1;l<profile.length;l++){
   const u=profile[l-1],v=profile[l];
   quad(P(i,...u),P(i+1,...u),P(i+1,...v),P(i,...v),13,shade(brass,(l===1?.48:l===3||l===7?1.33:.9)+.17*Math.cos(i*.67)))
  }
  cube(x,y-.06,z+swing,.13,.35*k,.92,13,[.21,.17,.13],0);
  cube(x,y-.13,z+swing,.26,.26,.23,13,brass)
 }
}
