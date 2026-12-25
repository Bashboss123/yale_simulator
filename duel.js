// A short timing battle in the museum. One defense choice per windup.
let duel=null;
const attacks=[['Bite','Dodge'],['Tail sweep','Jump'],['Stomp','Jump']];
function startDuel(){
 if(!galleryAction()||duel)return;
 duel={hp:3,rex:4,phase:'warn',elapsed:0,span:2.6,action:'',turn:0,move:0,hit:0,evade:0};
 keys={};joystick=[0,0];$('hud').hidden=true;$('arena').hidden=false;
 duelTick(0)
}
function duelExit(won=false){
 duel=null;keys={};joystick=[0,0];$('arena').hidden=true;$('hud').hidden=false;
 if(won&&questReady(6))questWin(6);
 else toast(won?'The fossil rests again.':'Battle ended · Approach the exhibit to retry')
}
function duelInput(action){
 const b=duel;if(!b||b.phase==='finish')return;
 if(action==='Leave')return duelExit();
 if(b.phase==='lost'){
  if(action==='Strike'){duel=null;startDuel()}return
 }
 if(b.action)return;
 if(b.phase==='warn'&&action!=='Strike')b.action=action;
 if(b.phase==='open'&&action==='Strike'){
  b.action=action;b.rex--;b.hit=.38;
  if(!b.rex){b.phase='finish';b.span=2.4;b.elapsed=0}
 }
}
function duelTick(dt){
 const b=duel;
 b.elapsed+=dt;b.hit=Math.max(0,b.hit-dt);b.evade=Math.max(0,b.evade-dt);
 if(b.elapsed>=b.span&&b.phase!=='lost'){
  if(b.phase==='finish')return duelExit(true);
  b.elapsed=0;
  if(b.phase==='warn'){
   const safe=b.action===attacks[b.move][1];
   if(!safe)b.hp--;else b.evade=.55;
   b.phase=b.hp?'impact':'lost';b.span=.56
  }else if(b.phase==='impact'){
   b.phase='open';b.span=1.55;b.action=''
  }else{
   b.turn++;b.move=(b.move+1+Math.floor(Math.random()*2))%3;
   b.phase='warn';b.action='';b.span=Math.max(1.12,2.15-.17*b.turn)
  }
 }
 const warning=b.phase==='warn',open=b.phase==='open',lost=b.phase==='lost';
 const [name,defense]=attacks[b.move];
 $('duelStats').textContent='You  '+('♥'.repeat(b.hp)||'0')+'     /     T. rex  '+b.rex+' of 4';
 $('duelCue').textContent=warning?name+' · '+(b.action?b.action+' ready':defense+'!'):open?(b.action?'Direct hit!':'Strike now!'):lost?'Knocked back!':b.phase==='finish'?'Back to bone':b.evade?'Evaded!':'Hit!';
 $('duelTime').style.width=(lost?0:100*Math.max(0,1-b.elapsed/b.span))+'%';
 $('dodge').disabled=$('leap').disabled=!warning||!!b.action;
 $('strike').disabled=!lost&&(!open||!!b.action);$('strike').textContent=lost?'Retry':'Strike · F';
 $('flee').disabled=b.phase==='finish';
 const motion=b.phase==='impact'?Math.sin(PI*b.elapsed/b.span):0;
 const [x,z]=gallery.at(b.evade&&b.action==='Dodge'?motion*1.35:0,1.15);
 cam=[x,gallery.level+1.85+(b.evade&&b.action==='Jump'?motion*1.22:0),z];
 yaw=Math.atan2(gallery.s,gallery.c);pitch=.092
}
function drawRex(){
 if(!gallery||Math.hypot(cam[0]-gallery.x,cam[2]-gallery.z)>33)return;
 const b=duel,bones=b?b.phase==='finish'&&b.elapsed>.48:questDone(6);
 const slam=b?.phase==='impact'?Math.sin(b.elapsed/b.span*PI):0;
 const wind=b?.phase==='warn'?b.elapsed/b.span:0;
 const hit=b?.hit||0;
 const scale=b?Math.min(1,Math.max(.49,aspect*1.16)):1;
 const {x,z,s,c,level}=gallery;
 const P=(u,h,d)=>{
  let a=u*scale,y=h*scale,v=d*scale;
  if(!bones){
   const neck=clamp((-u-1.8)/1.9,0,1),tail=clamp((u-1)/4,0,1);
   const bite=b?.move===0?slam:0,sweep=b?.move===1?slam:0;
   const turn=neck*(.24*Math.sin(time*1.4)+wind*.39+bite*.93)-tail*(.18*Math.sin(time*1.9)+sweep*1.64);
   const pivot=u<0?-1.9*scale:1.1*scale;
   const rot=(a-pivot)*Math.cos(turn)-v*Math.sin(turn);
   v=v*Math.cos(turn)+(a-pivot)*Math.sin(turn);
   a=pivot+rot;
   y+=scale*(neck*(.105*Math.sin(time*2)+wind*.39-bite*1.36)+Math.min(1,h/2)*(.46*hit-(b?.move===2?slam*.55:0)));
   v+=hit*neck*1.45
  }
  return [x+c*a+s*(11+v),level+.45+y,z+s*a-c*(11+v)]
 };
 rexModel(P,bones);
 if(b?.phase==='finish'&&b.elapsed<1.44){
  for(let j=0;j<64;j++){
   const u=5.6*Math.sin(j*35.3),h=1+(j%13)*.23+b.elapsed*1.7,d=-1.3+Math.cos(j)*.44,r=.09*(1.44-b.elapsed);
   quad(P(u-r,h,d),P(u,h+r,d),P(u+r,h,d),P(u,h-r,d),13,[2.3,1.83,.63])
  }
 }
}
for(const [id,action] of [['dodge','Dodge'],['leap','Jump'],['strike','Strike'],['flee','Leave']])$(id).onclick=()=>duelInput(action);
