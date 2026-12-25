// One-on-one museum battle. Both fighters move, attack and take damage in real
// time. Positions are (u,d) metres in the gallery frame: along the front, inward.
let duel=null;
const attacks={
 bite:{name:'Bite',tip:'Roll aside',wind:.74,act:.24,rest:1.2,harm:20},
 tail:{name:'Tail sweep',tip:'Jump',wind:.82,act:.42,rest:1,harm:16},
 stomp:{name:'Stomp',tip:'Jump the wave',wind:.86,act:.8,rest:1.1,harm:14},
 charge:{name:'Charge',tip:'Get out of the way',wind:1,act:1.5,rest:1.9,harm:24}
};
const rexScale=.72,rexHealth=240,duelWave=t=>1.1+8*t;
const duelTurn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const onPlinth=(u,d)=>Math.abs(u)<7.1&&Math.abs(d-11)<1.75?.45:0;
function startDuel(){
 if(!galleryAction()||duel)return;
 const [u,d]=galleryLocal(player.x,player.z);
 duel={home:[player.x,player.z],hp:100,rex:rexHealth,stamina:100,rested:0,phase:'fight',elapsed:0,
  u,d,h:0,v:0,face:Math.atan2(11-d,-u),pushU:0,pushD:0,step:0,pace:0,view:null,
  act:null,actT:0,combo:0,comboT:0,queued:false,landed:false,safe:0,stun:0,counter:0,evaded:-1,
  R:{u:0,d:11,a:PI,state:'roar',t:0,move:'bite',cool:0,done:false,walk:0,flinch:0,poise:0,rage:false,serial:0},
  sparks:[],pops:[],shake:0,stop:0,note:'',noteT:0};
 keys={};joystick=[0,0];$('hud').hidden=true;$('arena').hidden=false;
 duelNote('Hit it with everything you’ve got!',1.6);duelTick(0)
}
function duelExit(won=false){
 if(duel)[player.x,player.z]=duel.home;
 duel=null;keys={};joystick=[0,0];player.h=player.v=player.s=0;armLength=Infinity;
 $('arena').hidden=true;$('hud').hidden=false;
 if(won&&questReady(6))questWin(6);
 else toast(won?'The fossil rests again.':'Battle ended · Approach the exhibit to retry')
}
function duelNote(text,time=.9){duel.note=text;duel.noteT=time}
function duelInput(action){
 const b=duel;if(!b||b.phase==='finish')return;
 if(action==='Leave')return duelExit();
 if(b.phase==='lost'){
  if(action==='Strike'){[player.x,player.z]=b.home;duel=null;startDuel()}return
 }
 if(b.stun>0||b.act==='Roll')return;
 if(action==='Strike'){
  if(b.act){b.queued=b.actT>.12;return}
  duelStrike()
 }else if(action==='Dodge'){
  if(b.h>0||b.act&&b.actT<.2)return;
  if(b.stamina<22)return duelNote('Out of breath!');
  b.stamina-=22;b.rested=0;b.act='Roll';b.actT=0;b.queued=false;
  const [x,z]=duelStick();
  // Roll the way you are steering, or straight back from the dinosaur.
  b.roll=x||z?Math.atan2(z,x):Math.atan2(b.d-b.R.d,b.u-b.R.u)
 }else if(action==='Jump'&&b.h<=0&&!b.act){b.v=5.7;b.h=.001}
}
function duelStrike(){
 const b=duel,air=b.h>.25,cost=air?16:9;
 if(b.stamina<cost)return duelNote('Out of breath!');
 b.stamina-=cost;b.rested=0;b.actT=0;b.landed=b.queued=false;
 if(air){b.act='Slam';b.v=Math.min(b.v,-1)}
 else{b.act='Swing';b.combo=b.comboT>0?b.combo%3+1:1}
 const q=rexNearest(b.u,b.d);
 if(q.gap<4)b.face=Math.atan2(q.d-b.d,q.u-b.u)
}
// Steering in gallery coordinates, relative to the camera.
function duelStick(){
 const right=clamp(pressed('KeyD')+pressed('ArrowRight')-pressed('KeyA')-pressed('ArrowLeft')+joystick[0],-1,1);
 const ahead=clamp(pressed('KeyW')+pressed('ArrowUp')-pressed('KeyS')-pressed('ArrowDown')-joystick[1],-1,1);
 if(Math.hypot(right,ahead)<.15)return [0,0];
 const a=duel.view??duel.face,n=Math.max(1,Math.hypot(right,ahead));
 return [(Math.cos(a)*ahead+Math.sin(a)*right)/n,(Math.sin(a)*ahead-Math.cos(a)*right)/n]
}
// Closest point on the dinosaur's spine. along runs from the snout to the tail.
function rexNearest(u,d,from=-4.1,to=3.2){
 const r=duel.R,c=Math.cos(r.a),s=Math.sin(r.a);
 const along=clamp(-((u-r.u)*c+(d-r.d)*s),from*1,to);
 const x=r.u-along*c,y=r.d-along*s;
 return {u:x,d:y,along,gap:Math.hypot(u-x,d-y)}
}
function duelHurt(harm,fromU,fromD){
 const b=duel;if(b.safe>0||b.phase!=='fight')return;
 if(b.act==='Roll'&&b.actT>.03&&b.actT<.44)return duelEvade();
 b.hp=Math.max(0,b.hp-harm);b.stun=.42;b.safe=1.05;b.act=null;b.combo=0;b.shake=.34;crashSound(9);
 const a=Math.atan2(b.d-fromD,b.u-fromU);b.pushU=Math.cos(a)*7;b.pushD=Math.sin(a)*7;b.v=2.4;b.h=Math.max(b.h,.001);
 b.pops.push({u:b.u,d:b.d,h:2,text:'−'+harm,bad:true,t:0});
 if(!b.hp){b.phase='lost';b.elapsed=0}
}
function duelEvade(){
 const b=duel;if(b.evaded===b.R.serial)return;
 b.evaded=b.R.serial;b.counter=2.2;b.stamina=Math.min(100,b.stamina+24);duelNote('Perfect dodge! Counter now!',1.2)
}
function duelHit(){
 const b=duel,r=b.R,reach=b.act==='Slam'?1.55:1.3;
 const q=rexNearest(b.u+Math.cos(b.face)*reach,b.d+Math.sin(b.face)*reach,-4.2,4);
 if(q.gap>(b.act==='Slam'?1.75:1.4))return;
 b.landed=true;
 const head=q.along<-2.5,open=r.state==='rest'||r.state==='down';
 let harm=b.act==='Slam'?7:[0,3,3,5][b.combo];
 harm*=(open?1.5:1)*(head?1.3:1)*(b.counter>0?1.5:1);harm=Math.max(1,Math.round(harm));
 b.rex=Math.max(0,b.rex-harm);r.flinch=.22;r.poise+=harm;b.stop=.055;b.shake=Math.max(b.shake,.12);crashSound(6);
 b.pops.push({u:q.u,d:q.d,h:head?3:2.4,text:harm+(b.counter>0?'!':''),big:harm>6,t:0});b.counter=0;
 for(let i=0;i<14;i++){
  const a=Math.random()*2*PI;b.sparks.push({u:q.u,d:q.d,h:1.5+Math.random(),x:Math.cos(a)*3.4,z:Math.sin(a)*3.4,y:1+Math.random()*3,t:0})
 }
 if(!b.rex){b.phase='finish';b.elapsed=0;r.state='down';r.t=0;b.act=null;duelNote('Extinct. Again.',2.4);return}
 if(r.poise>=52&&r.state!=='down'){r.poise=-18;r.state='down';r.t=0;duelNote('It’s down! Go, go, go!',1.7)}
 else if(!r.rage&&b.rex<=rexHealth/2){r.rage=true;r.state='roar';r.t=0;duelNote('Now it’s angry!',1.4)}
}
function rexStep(dt){
 const b=duel,r=b.R,k=r.rage?1.2:1,dx=b.u-r.u,dy=b.d-r.d,gap=Math.hypot(dx,dy),aim=duelTurn(r.a,Math.atan2(dy,dx)),m=attacks[r.move];
 r.t+=dt;r.flinch=Math.max(0,r.flinch-dt);
 const go=(state,move=r.move)=>{r.state=state;r.move=move;r.t=0;r.done=false;if(state==='wind')r.serial=(r.serial||0)+1};
 const turn=rate=>{r.a+=clamp(aim,-rate*dt,rate*dt)};
 const walk=v=>{
  r.u=clamp(r.u+Math.cos(r.a)*v*dt,-5.6,5.6);r.d=clamp(r.d+Math.sin(r.a)*v*dt,4.6,14.6);r.walk+=Math.abs(v)*dt*1.7
 };
 if(r.state==='roar'){turn(1.4);if(r.t>1.25)go('stalk')}
 else if(r.state==='stalk'){
  turn(1.65*k);
  if(gap>3.9&&Math.abs(aim)<1.1)walk(2.4*k);else if(gap<2.6)walk(-1.1);
  if(r.t>(r.rage?.55:.95)){
   const p=Math.random();
   if(Math.abs(aim)>1.7&&gap<5)go('wind','tail');
   else if(gap>6.2&&Math.abs(aim)<.5)go('wind',p<.7?'charge':'stomp');
   else if(gap<5.2&&Math.abs(aim)<.6)go('wind',p<.5?'bite':p<.73?'tail':p<.9?'stomp':'charge')
  }
 }else if(r.state==='wind'){
  if(r.t<m.wind*.62/k&&r.move!=='tail')turn(r.move==='charge'?1.9:1.3);
  if(r.t>m.wind/k)go('act')
 }else if(r.state==='act'){
  if(r.move==='bite'){
   walk(4.4);
   if(!r.done&&r.t>.07&&gap<4.75&&Math.abs(aim)<.6){r.done=true;duelHurt(m.harm,r.u,r.d)}
  }else if(r.move==='tail'){
   if(!r.done&&r.t>.12&&gap<4.9){
    if(b.h>.42){r.done=true;duelEvade()}else{r.done=true;duelHurt(m.harm,r.u,r.d)}
   }
  }else if(r.move==='stomp'){
   if(!r.done&&r.t<dt*1.5){b.shake=.28;crashSound(8)}
   if(!r.done&&Math.abs(gap-duelWave(r.t))<.42){r.done=true;if(b.h>.24)duelEvade();else duelHurt(m.harm,r.u,r.d)}
  }else{
   const u=r.u,d=r.d;walk(9.2);
   if(!r.done&&rexNearest(b.u,b.d,-4,1).gap<1.25&&b.h<1.7){r.done=true;duelHurt(m.harm,r.u,r.d)}
   if(Math.hypot(r.u-u,r.d-d)<9.2*dt*.6){b.shake=.3;crashSound(10);go('rest');duelNote('It hit the wall! Attack!',1.3);return}
  }
  if(r.t>m.act){
   if(r.rage&&r.move==='bite'&&Math.random()<.35)go('wind',Math.random()<.5?'tail':'bite');else go('rest')
  }
 }else if(r.state==='rest'){if(r.t>m.rest/k)go('stalk')}
 else if(r.state==='down'&&b.phase==='fight'&&r.t>2.3)go('stalk')
}
function duelTick(dt){
 const b=duel,r=b.R;
 b.noteT=Math.max(0,b.noteT-dt);b.shake=Math.max(0,b.shake-dt);
 for(const s of b.sparks){s.t+=dt;s.u+=s.x*dt;s.d+=s.z*dt;s.h+=s.y*dt;s.y-=9*dt}
 b.sparks=b.sparks.filter(s=>s.t<.55);for(const p of b.pops)p.t+=dt;b.pops=b.pops.filter(p=>p.t<.9);
 b.elapsed+=dt;
 if(b.phase==='finish'){r.t+=dt;if(b.elapsed>2.8)return duelExit(true)}
 // A tiny pause makes each blow land.
 if(b.stop>0)b.stop-=dt;
 else for(let left=dt;left>1e-6;left-=.02)duelStep(Math.min(left,.02));
 if(!duel)return;
 duelCamera(dt);duelHUD()
}
function duelStep(dt){
 const b=duel,r=b.R;
 if(b.phase==='fight')rexStep(dt);
 b.safe=Math.max(0,b.safe-dt);b.stun=Math.max(0,b.stun-dt);b.comboT=Math.max(0,b.comboT-dt);b.counter=Math.max(0,b.counter-dt);
 b.rested+=dt;if(b.rested>.45&&b.act!=='Roll')b.stamina=Math.min(100,b.stamina+30*dt);
 let x=0,y=0;
 if(b.phase==='fight'&&b.stun<=0){
  [x,y]=duelStick();
  const speed=b.act==='Swing'?1.3:4.9;
  if(b.act==='Roll'){const v=8.4*(1-.55*b.actT/.5);x=Math.cos(b.roll)*v;y=Math.sin(b.roll)*v;b.face=b.roll}
  else{
   if(b.act!=='Swing'&&(x||y))b.face+=duelTurn(b.face,Math.atan2(y,x))*(1-Math.exp(-14*dt));
   x*=speed;y*=speed;
   // Step into each swing.
   if(b.act==='Swing'&&b.actT<.2&&rexNearest(b.u,b.d).gap>1.5){x+=Math.cos(b.face)*4;y+=Math.sin(b.face)*4}
  }
 }
 b.u+=(x+b.pushU)*dt;b.d+=(y+b.pushD)*dt;const fade=Math.exp(-6*dt);b.pushU*=fade;b.pushD*=fade;
 // Stay in the room and out of the dinosaur's body.
 const body=rexNearest(b.u,b.d,-2.4,1.6);
 if(b.phase==='fight'&&body.gap<.95&&b.h<1.9){const n=Math.max(.01,body.gap);b.u+=(b.u-body.u)/n*(.95-n);b.d+=(b.d-body.d)/n*(.95-n)}
 b.u=clamp(b.u,-9.1,9.1);b.d=clamp(b.d,1.1,18.1);
 const pace=Math.hypot(x,y);b.pace+=(clamp(pace/4.9,0,1.2)-b.pace)*(1-Math.exp(-15*dt));if(b.h<=0)b.step+=pace*dt*2.35;
 if(b.h>0||b.v>0){
  b.h+=b.v*dt;b.v-=(b.act==='Slam'?30:14)*dt;
  if(b.h<=0){b.h=b.v=0;if(b.act==='Slam'&&!b.landed){duelHit();b.landed=true;b.actT=Math.max(b.actT,.2)}}
 }
 if(!b.act)return;
 b.actT+=dt;
 if(b.act==='Swing'){
  if(!b.landed&&b.actT>.13&&b.actT<.27)duelHit();
  if(b.act&&b.actT>(b.combo===3?.52:.36)){b.act=null;b.comboT=.5;if(b.queued&&b.phase==='fight')duelStrike()}
 }else if(b.act==='Slam'){if(b.actT>.42&&b.h<=0)b.act=null}
 else if(b.actT>.5)b.act=null
}
function duelCamera(dt){
 const b=duel,r=b.R,g=gallery,aim=Math.atan2(r.d-b.d,r.u-b.u);
 if(b.view===null)b.view=aim;
 b.view+=duelTurn(b.view,aim)*(1-Math.exp(-3.4*dt));
 const back=5.2,cu=clamp(b.u-Math.cos(b.view)*back,-9.2,9.2),cd=clamp(b.d-Math.sin(b.view)*back,.9,18.2);
 const real=Math.hypot(b.u-cu,b.d-cd),lift=2.55+(back-real)*.5,jolt=b.shake*.3;
 const [x,z]=g.at(cu+Math.sin(time*71)*jolt,cd);cam=[x,g.level+lift+Math.sin(time*83)*jolt,z];
 // Look past the player's shoulder toward the dinosaur.
 const tu=b.u*.55+r.u*.45,td=b.d*.55+r.d*.45,[X,Z]=g.at(tu,td);
 yaw=Math.atan2(X-x,z-Z);pitch=Math.atan2(1.55-lift,Math.max(1.2,Math.hypot(X-x,Z-z)));
 [player.x,player.z]=g.at(b.u,b.d);
 const [px,pz]=[g.c*Math.cos(b.face)+g.s*Math.sin(b.face),g.s*Math.cos(b.face)-g.c*Math.sin(b.face)];
 player.a=Math.atan2(px,-pz)
}
function duelHUD(){
 const b=duel,r=b.R,lost=b.phase==='lost',m=attacks[r.move];
 $('duelYou').style.width=b.hp+'%';$('duelBreath').style.width=b.stamina+'%';$('duelRex').style.width=100*b.rex/rexHealth+'%';
 $('duelStats').textContent='You '+Math.ceil(b.hp)+'   ·   T. rex '+Math.ceil(b.rex);
 $('duelCue').textContent=lost?'Knocked out!':r.state==='wind'&&b.phase==='fight'?m.name+' · '+m.tip+'!':b.noteT>0?b.note:r.state==='rest'||r.state==='down'?'Strike now!':b.comboT>0&&b.combo>1?'Combo ×'+b.combo:'';
 $('strike').textContent=lost?'Try again':'Strike · F';$('dodge').disabled=$('leap').disabled=lost;
 $('flee').disabled=b.phase==='finish';
 $('duelPops').innerHTML=b.pops.map(p=>{
  const [x,z]=gallery.at(p.u,p.d),v=[x-cam[0],gallery.level+p.h+p.t*1.1-cam[1],z-cam[2]],dep=dot3(v,dir);if(dep<.4)return '';
  return '<b class="'+(p.bad?'bad':p.big?'big':'')+'" style="left:'+50*(1+dot3(v,side)/(dep*aspect*fov))+'%;top:'+50*(1-dot3(v,up)/(dep*fov))+'%;opacity:'+(1-p.t/.9).toFixed(2)+'">'+p.text+'</b>'
 }).join('')
}
// Attack warnings painted on the floor: wedge, ring, shock wave and lane.
function duelMarks(){
 const b=duel,r=b.R,wind=r.state==='wind',k=wind?clamp(r.t/attacks[r.move].wind,0,1):0;
 const G=(u,d,h=.03)=>{u=clamp(u,-9.5,9.5);d=clamp(d,.6,18.5);const [x,z]=gallery.at(u,d);return [x,gallery.level+onPlinth(u,d)+h,z]};
 const ring=(R,w,col)=>{for(let i=0;i<48;i++){
  const a=i*PI/24,e=a+PI/24,q=(t,l)=>G(r.u+Math.cos(t)*l,r.d+Math.sin(t)*l);quad(q(a,R),q(e,R),q(e,R+w),q(a,R+w),13,col)
 }};
 if(b.phase!=='fight')return;
 const red=[1.1+.7*k,.22,.09];
 if(wind&&r.move==='bite')for(let i=0;i<12;i++){
  const a=r.a-.6+i*.1,q=(t,l)=>G(r.u+Math.cos(t)*l,r.d+Math.sin(t)*l),far=2.2+2.55*k;
  quad(q(a,2.1),q(a+.1,2.1),q(a+.1,far),q(a,far),13,red);quad(q(a,4.68),q(a+.1,4.68),q(a+.1,4.78),q(a,4.78),13,red)
 }
 if(wind&&(r.move==='tail'||r.move==='stomp')){ring(4.8,.12,red);ring(4.8*k,.2,red)}
 if(wind&&r.move==='charge')for(const s of [-1,1])for(let i=0;i<12*k;i++){
  const q=(l,w)=>G(r.u+Math.cos(r.a)*l-Math.sin(r.a)*w,r.d+Math.sin(r.a)*l+Math.cos(r.a)*w);
  quad(q(2+i,s*1.2),q(2.7+i,s*1.2),q(2.7+i,s*1.4),q(2+i,s*1.4),13,red)
 }
 if(r.state==='act'&&r.move==='stomp'){const R=duelWave(r.t);for(const [o,h] of [[0,.3],[.18,.16]])for(let i=0;i<48;i++){
  const a=i*PI/24,e=a+PI/24,q=(t,y)=>G(r.u+Math.cos(t)*(R-o),r.d+Math.sin(t)*(R-o),y);quad(q(a,.02),q(e,.02),q(e,h),q(a,h),13,[1.8,1.1,.4])
 }}
}
function duelTube(A,B,r,R,col){
 const d=[0,1,2].map(i=>B[i]-A[i]),n=Math.hypot(...d)||1,ref=Math.abs(d[1]/n)>.8?[1,0,0]:[0,1,0];
 const cross=(p,q)=>[p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]],unit=p=>{const l=Math.hypot(...p)||1;return p.map(v=>v/l)};
 const e=unit(cross(d,ref)),f=unit(cross(d,e)),pt=(P,w,i)=>P.map((v,k)=>v+w*(e[k]*Math.cos(i*PI/4)+f[k]*Math.sin(i*PI/4)));
 for(let i=0;i<8;i++)quad(pt(A,r,i),pt(A,r,i+1),pt(B,R,i+1),pt(B,R,i),13,shade(col,.82+.18*Math.cos(i*PI/4)))
}
function drawFighter(){
 const b=duel,{x,z,a}=player,start=batch.length,rise=gallery.level-ground(x,z)+onPlinth(b.u,b.d)+b.h;
 const t=b.actT;let hand={lateral:.22,height:1.02,forward:.3,grip:1},dirn=[.25,.85,-.35],crouch=.08;
 if(b.act==='Swing'){
  const p=clamp(t/.27,0,1),k=smoothGrade(p),wide=b.combo===2?-1:1;
  if(b.combo===3){hand={lateral:0,height:1.75-.95*k,forward:.12+.5*k,grip:1};dirn=[0,1-1.5*k,-.4+1.5*k];crouch=.5*k}
  else{const e=wide*(1.5-3*k);hand={lateral:Math.sin(e)*.42,height:1.2-.1*k,forward:.2+.34*Math.cos(e),grip:1};dirn=[Math.sin(e*1.25),.18,Math.cos(e*1.25)];crouch=.22}
 }else if(b.act==='Slam'){const k=b.h>0?0:1;hand={lateral:0,height:1.85-1.05*k,forward:.15+.45*k,grip:1};dirn=[0,1-1.4*k,-.5+1.5*k];crouch=.65*k}
 const down=b.phase==='lost'?smoothGrade(clamp(b.elapsed/.5,0,1)):0;
 player.h=0;leap.flip=0;
 person(x,z,a,b.step,false,colors[hood],skins[skin],hairs[hair],b.act==='Roll'?0:b.pace,rise,false,{hand,crouch:b.act==='Roll'?1.3:crouch,step:0},true);
 // The weapon is a borrowed leg bone from the prep lab.
 const c=Math.cos(a),s=Math.sin(a),y=ground(x,z)+rise-.29*crouch,W=(r,h,f)=>[x+r*c+f*s,y+h,z+r*s-f*c];
 const n=Math.hypot(...dirn),end=l=>W(hand.lateral+dirn[0]/n*l,hand.height+.12+dirn[1]/n*l,hand.forward+dirn[2]/n*l),bone=b.counter>0?[1.9,1.5,.6]:[.97,.92,.78];
 duelTube(end(-.18),end(.95),.045,.06,bone);
 for(const [l,r] of [[-.2,.075],[1,.12]])for(const o of [-.06,.06]){const q=end(l);duelTube([q[0]+c*o,q[1]-r*.7,q[2]+s*o],[q[0]+c*o,q[1]+r*.8,q[2]+s*o],r,r*.6,bone)}
 // A pale trail follows the swing.
 if((b.act==='Swing'||b.act==='Slam')&&t<.3){const A=end(.45),B=end(1.1),q=W(hand.lateral-dirn[2]/n*.5,hand.height+.3,hand.forward-.1);quad(A,B,q,q,13,[1.5,1.5,1.35])}
 if(b.act==='Roll')rotateFall(start,x,y+.62,z,Math.cos(b.roll)*gallery.c+Math.sin(b.roll)*gallery.s,Math.cos(b.roll)*gallery.s-Math.sin(b.roll)*gallery.c,2*PI*smoothGrade(clamp(t/.5,0,1)));
 if(down)rotateFall(start,x,y+.1,z,-s,c,1.5*down);
 if(b.safe>0&&b.phase==='fight'&&Math.floor(b.safe*14)%2)for(let i=start;i<batch.length;i+=9)for(let k=6;k<9;k++)batch[i+k]*=1.7
}
function drawRex(){
 if(!gallery||Math.hypot(cam[0]-gallery.x,cam[2]-gallery.z)>33)return;
 const b=duel,settled=b?.phase==='finish'&&b.elapsed>1.25,bones=b?settled:questDone(6);
 const {x,z,s,c,level}=gallery;
 if(!b||settled){
  const P=(u,h,d)=>{
   if(!bones){const neck=clamp((-u-1.8)/1.9,0,1);d+=neck*.24*Math.sin(time*1.4)*(-u-1.9);h+=neck*.105*Math.sin(time*2)}
   return [x+c*u+s*(11+d),level+.45+h,z+s*u-c*(11+d)]
  };
  rexModel(P,bones)
 }else{
  const r=b.R,m=attacks[r.move],mv=r.move,C=Math.cos(r.a),S=Math.sin(r.a);
  const wind=r.state==='wind'?clamp(r.t/m.wind,0,1):0,act=r.state==='act'?clamp(r.t/m.act,0,1):0,slam=act?Math.sin(act*PI):0;
  const down=r.state==='down'?smoothGrade(clamp(r.t/.35,0,1))*(b.phase==='finish'?1:1-smoothGrade(clamp((r.t-1.9)/.4,0,1))):0;
  const roar=r.state==='roar'?Math.sin(clamp(r.t/1.25,0,1)*PI):0,rest=r.state==='rest'?1-.5*r.t/m.rest:0;
  const size=rexScale+(1-rexScale)*(b.elapsed<.7&&b.phase==='fight'&&r.state==='roar'?1-smoothGrade(b.elapsed/.7):0);
  const spin=mv==='tail'?-.5*wind+(r.state==='act'?2*PI*smoothGrade(act)-.5*(1-act):0):0;
  const cs=Math.cos(spin),sn=Math.sin(spin),biting=mv==='bite',jaw=roar*.5+(biting?wind*.45-slam*.5:0);
  const bodyY=down*-1.15+(mv==='stomp'?wind*.42-(act?.35*(1-act):0):0)-rest*.12+(r.flinch?.08*Math.sin(time*90):0),plinth=onPlinth(r.u,r.d);
  const P=(u,h,d)=>{
   const neck=clamp((-u-1.8)/1.9,0,1),tail=clamp((u-1)/4,0,1),leg=clamp((2-h)/2,0,1)*(Math.abs(u)<1.6?1:0),k=Math.sign(d);
   let a=u,y=h,v=d;
   const sway=neck*(.16*Math.sin(time*1.6)+r.flinch*1.6)*(1-down)-tail*(.24*Math.sin(time*2.1)+(mv==='tail'?wind*.7-slam*.6:0));
   v+=sway*(Math.abs(u)-1.4)*.75;
   y+=neck*(.1*Math.sin(time*2)+roar*.95+(biting?wind*.75-slam*1.5:0)-(mv==='charge'?.75*(wind+(act?1:0)):0)-rest*.55-down*1.5);
   a-=neck*(biting?slam*1.1-wind*.5:0);
   if(neck>.5&&h<3.75)y-=jaw;
   if(leg){a+=leg*.62*k*Math.sin(r.walk*2);y+=leg*.24*Math.max(0,k*Math.cos(r.walk*2));if(mv==='stomp'&&k>0)y+=leg*(wind*1.05)*(r.state==='wind'?1:0)}
   y+=bodyY*clamp(h/1.6,0,1);
   // Topple sideways when its balance breaks.
   if(down){const t=down*1.05,q=v*Math.cos(t)+y*Math.sin(t)*.55;y=Math.max(.05,y*Math.cos(t)-v*Math.sin(t)*.55+.35);v=q}
   const p=(a*cs-v*sn)*size,w=(a*sn+v*cs)*size,U=r.u-p*C+w*S,D=r.d-p*S-w*C;
   return [x+c*U+s*D,level+plinth+y*size,z+s*U-c*D]
  };
  const from=batch.length;rexModel(P,false);
  if(r.flinch>.06||r.rage){const tint=r.flinch>.06?[1.9,1.35,1.2]:[1.24,.86,.8];for(let i=from;i<batch.length;i+=9)for(let k=0;k<3;k++)batch[i+6+k]*=tint[k]}
  duelMarks()
 }
 if(!b)return;
 drawFighter();
 for(const q of b.sparks){const [X,Z]=gallery.at(q.u,q.d);cube(X,level+Math.max(.05,q.h),Z,.07,.07,.07,13,[2,1.45,.5],q.t*9)}
 if(b.phase==='finish'&&b.elapsed>.9&&b.elapsed<2.4)for(let j=0;j<64;j++){
  const [X,Z]=gallery.at(5.6*Math.sin(j*35.3),11+Math.cos(j)*1.1),r=.09*(2.4-b.elapsed);
  cube(X,level+1+(j%13)*.23+(b.elapsed-.9)*1.7,Z,r,r,r,13,[2.3,1.83,.63],j)
 }
}
for(const [id,action] of [['dodge','Dodge'],['leap','Jump'],['strike','Strike'],['flee','Leave']])$(id).onclick=()=>duelInput(action);
// Mouse clicks strike. On a touchscreen, drag anywhere on the floor to move.
let duelTouch=null;
$('arena').onpointerdown=e=>{
 if(!duel||e.target?.closest?.('button'))return;
 if(e.pointerType==='touch'){duelTouch=[e.pointerId,e.clientX,e.clientY];return}
 if(!e.button)duelInput('Strike')
};
$('arena').onpointermove=e=>{
 if(!duelTouch||e.pointerId!==duelTouch[0])return;
 const x=e.clientX-duelTouch[1],y=e.clientY-duelTouch[2],n=Math.max(46,Math.hypot(x,y));joystick=[x/n,y/n]
};
$('arena').onpointerup=$('arena').onpointercancel=e=>{if(duelTouch&&e.pointerId===duelTouch[0]){duelTouch=null;joystick=[0,0]}};
