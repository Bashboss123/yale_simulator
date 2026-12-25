// Encounter clock advances only during play. All ghost coordinates use
// the Tomb's local floor plan, including the stereo positions of noises.
function resetVigil(){
 Object.assign(haunt,{stage:0,age:9,cool:0,elapsed:0,watch:null,stare:0,still:0,
   turn:0,nod:0,black:0,last:null,pulse:0,next:3.7,peek:0,glance:0,trail:0,
   side:Math.random()<.5?-1:1,wait:.64+Math.random()*.66,offset:Math.random()*PI*2})
}
resetVigil()
function sightLine(u,d,y=1.8){
 const [x,z]=tomb.at(u,d),a=x-player.x,b=z-player.z,c=y-1.64-player.h;
 const range=Math.hypot(a,b,c)||.001;
 return {range,aim:((a*Math.sin(heading)-b*Math.cos(heading))*Math.cos(look)+c*Math.sin(look))/range,
  pan:clamp((a*Math.cos(heading)+b*Math.sin(heading))/range,-1,1)}
}
function silenceTomb(){
 if(haunt.ctx){haunt.ctx.close().catch(()=>{});haunt.ctx=null}
}
// Breath, stone footsteps, and the faint second impact of each sound.
function murmur(type,u,d){
 const ctx=haunt.ctx;if(!ctx)return;
 try{
  const {range,pan}=sightLine(u,d),air=type==='breath',knock=type==='knock';
  const length=air?1.43:knock?.31:.5,rate=ctx.sampleRate;
  const noise=ctx.createBuffer(1,Math.ceil(rate*length),rate),data=noise.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*(.74+.26*Math.sin(i*31/rate));
  const wall=ctx.createStereoPanner();wall.pan.value=pan;wall.connect(ctx.destination);
  const count=knock?3:air?1:2;
  for(let j=0;j<count;j++){
   const start=ctx.currentTime+[0,.31,.83][j],v=(air?.068:knock?.135:.12)/(1+range*.073);
   const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
   src.buffer=noise;filter.type=air?'bandpass':'lowpass';filter.Q.value=air?2:5;
   filter.frequency.setValueAtTime(air?1700:knock?520:290,start);
   filter.frequency.exponentialRampToValueAtTime(air?520:87,start+length);
   gain.gain.setValueAtTime(.00001,start);gain.gain.linearRampToValueAtTime(v,start+(air?.41:.012));
   gain.gain.exponentialRampToValueAtTime(.00001,start+length);
   src.connect(filter);filter.connect(gain);gain.connect(wall);
   const bounce=ctx.createDelay(.5),echo=ctx.createGain();bounce.delayTime.value=.14+range*.005;echo.gain.value=.23;
   gain.connect(bounce);bounce.connect(echo);echo.connect(ctx.destination);src.start(start)
  }
 }catch{}
}
function watcherAt(u,d){
 haunt.watch={u,d,seen:0,steps:0,vanish:0,life:0};
 murmur('step',u,d)
}
function hauntTick(dt){
 const h=haunt,inside=!!cryptRoom();
 if(!inside){
  if(h.inside){resetVigil();silenceTomb()}
  h.inside=false;return
 }
 if(!h.inside){h.inside=true;resetVigil();cryptSound(4)}
 
 const [u,d]=cryptLocal(player.x,player.z),target=sightLine(0,19.61,4.26);
 h.age+=dt;h.elapsed+=dt;h.cool-=dt;h.next-=dt;
 const moved=h.last?Math.hypot(u-h.last[0],d-h.last[1]):0;
 h.last=[u,d];h.still=moved<.006?h.still+dt:0;
 h.stare=target.aim>.935&&d>6?h.stare+dt:Math.max(0,h.stare-2*dt);
 h.glance=Math.min(1,h.glance+(target.aim<.66?dt*1.4:-dt*.32));h.glance=Math.max(0,h.glance);
 const follow=1-Math.exp(-dt*(target.aim<.7?4.7:.72));
 h.turn+=(Math.atan2(u,Math.max(3,19.61-d))*.66-h.turn)*follow;
 h.nod+=(Math.min(.53,Math.max(0,d-6)*.044)-h.nod)*follow;
 if(h.next<0){
  const near=h.still>1.5;
  murmur(near?'breath':'knock',near?u-h.side*.84:-h.side*7.4,near?d-.76:clamp(d+2,6,17));
  h.next=4.5+Math.random()*4;
  if(near&&!h.watch&&h.stage===1)watcherAt(-h.side*3.8,clamp(d-3,6.3,16.6))
 }
 // The first presence waits behind the arcade. Only advance while unseen.
 if(!h.stage&&d>4.75){
  h.stage=1;h.age=0;h.cool=1.28;
  watcherAt(h.side*4.78,10.8+Math.sin(h.offset)*1.6);cryptSound(1)
 }
 const w=h.watch;
 if(w){
  const line=sightLine(w.u,w.d,2.03);w.life+=dt;
  if(line.aim>.91)w.seen+=dt;
  if(!w.vanish&&line.aim<.53&&line.range>1.58&&w.life>.35){
   const step=dt*2.86;
   w.u+=step*(u-w.u)/line.range;w.d+=step*(d-w.d)/line.range;
   w.steps+=step;
   if(w.steps>1.8){murmur('step',w.u,w.d);w.steps=0}
  }
  if(!w.vanish&&(w.seen>h.wait||line.range<1.46||w.life>8)){
   w.vanish=.001;murmur('breath',w.u,w.d)
  }
  if(w.vanish){w.vanish+=dt;if(w.vanish>.47)h.watch=null}
 }
 // Holding eye contact wakes the altar sooner. Running past it also counts.
 if(h.stage===1&&h.cool<=0&&(h.stare>1.35+h.wait&&d>8.4||d>14.1||d>7&&h.still>6)){
  h.stage=2;h.watch=null;h.age=0;h.cool=1.37;h.peak=d;cryptSound(2);murmur('breath',0,19)
 }
 if(h.stage===2){
  h.peak=Math.max(h.peak,d);
  if(h.cool<=0&&d<h.peak-1.23&&(d<9.65||target.aim<-.6&&d<12.8)){
   h.stage=3;h.age=0;h.watch=null;cryptSound(3)
  }
 }
 if(h.stage===2&&h.age>3.6&&!h.watch&&!h.peek){
  h.peek=1;watcherAt(-h.side*1.28,5.54)
 }
 h.black=h.stage===2?smoothGrade(h.age/.96)*(1-smoothGrade((h.age-2.18)/1.32)):0;
 h.pulse=h.stage===3?Math.max(0,1-h.age):0
}
// Tall pleated shroud, hollow hood and narrow, jointed arms. Local forward
// axis always faces the visitor, but the feet stay anchored in the room.
function penitent(u,d,k,veil,reach){
 const [x,z]=tomb.at(u,d),a=Math.atan2(player.x-x,player.z-z),c=Math.cos(a),s=Math.sin(a);
 const hem=[.047,.033,.046],silk=[.134,.073,.094];
 const P=(i,h,j)=>[x+c*i+s*j,tomb.y+h*k+veil*2.9,z-s*i+c*j];
 const ring=(i,r,y)=>{
  const t=i*PI/9;
  return P(Math.cos(t)*r*(1+.115*Math.cos(t*9)),y+.067*Math.sin(t*3+time*1.6),Math.sin(t)*r*.64)
 };
 const profile=[[.72,.07],[.44,1.23],[.55,1.91],[.245,2.08],[.34,2.39],[.19,2.67],[.001,2.71]];
 for(let j=0;j<profile.length-1;j++)for(let i=0;i<18;i++){
  const q=(a,b)=>ring(a,profile[b][0]*(1-veil*.94),profile[b][1]);
  quad(q(i,j),q(i+1,j),q(i+1,j+1),q(i,j+1),13,i%2?hem:silk)
 }
 if(veil>.14)return;
 const tilt=.23*Math.sin(time*1.51+u);
 const mask=(i,y,j)=>P(.385*(i*Math.cos(tilt)-y*Math.sin(tilt)),2.29+.385*(y*Math.cos(tilt)+i*Math.sin(tilt)),.175+.385*j);
 relic(mask,.06+.18*reach,true);
 for(let side of [-1,1]){
  const shoulder=side*.46,elbow=side*(.56+.19*reach),wrist=side*(.48-.18*reach);
  const hand=.74+reach*1.03;
  for(let i=0;i<8;i++){
   const p=(j,x,y,z,r)=>P(x+r*Math.cos(j*PI/4),y,z+r*Math.sin(j*PI/4));
   const A=j=>p(j,shoulder,1.86,0,.137),B=j=>p(j,elbow,1.38+.21*reach,.12+reach*.19,.112),C=j=>p(j,wrist,hand,.26+.71*reach,.07);
   quad(A(i),A(i+1),B(i+1),B(i),13,silk);quad(B(i),B(i+1),C(i+1),C(i),13,hem)
  }
  for(let j=-2;j<=2;j++){
   const x=wrist+j*.029,y=hand-.22+.13*reach+.017*Math.abs(j),z=.26+.71*reach;
   quad(P(x,hand,z),P(x+.019,hand,z),P(x+j*.024+.019,y,z+.14),P(x+j*.024,y,z+.14),13,sand)
  }
 }
}
function drawVigil(){
 if(!tomb||Math.hypot(cam[0]-tomb.x,cam[2]-tomb.z)>42)return;
 const h=haunt,t=h.age,awake=cryptRoom()&&!menu;
 const turn=awake?h.turn:0,nod=awake?h.nod:0;
 const jaw=awake&&h.stage===2?h.black:0;
 const at=(x,y,z)=>{
  const v=y*Math.cos(nod)-z*Math.sin(nod),r=z*Math.cos(nod)+y*Math.sin(nod);
  return point(tomb.at(2.84*(x*Math.cos(turn)+r*Math.sin(turn)),19.61-2.84*(r*Math.cos(turn)-x*Math.sin(turn))),tomb.y+4.26+2.84*v)
 };
 relic(at,.11+jaw*.255,!awake||h.stage>1||h.stare>.93);
 if(!awake)return;
 const w=h.watch;
 if(w)penitent(w.u,w.d,1,w.vanish/.48,smoothGrade(w.seen/h.wait));
 if(h.stage===2&&t>.58&&t<3.18){
  for(let i=0;i<6;i++){
   const angle=i*PI/3+h.offset,r=4.29-1.67*smoothGrade((t-.76)/1.85);
   const conceal=1-smoothGrade((t-.58-i*.077)/.38)+smoothGrade((t-2.54-i*.043)/.41);
   if(conceal<.98)penitent(r*Math.cos(angle),12.3+r*Math.sin(angle),.95,conceal,smoothGrade((t-1.45)/.74))
  }
 }
}
