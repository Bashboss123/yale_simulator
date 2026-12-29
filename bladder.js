// Old Campus lawn. Distances are metres, f points toward the gold posts.
const bbAngle=.495,bbC=Math.cos(bbAngle),bbS=Math.sin(bbAngle),bbRadius=1.08;
const bbBlue=[.035,.31,.92],bbGold=[1,.62,.055],bbIvory=[1,.95,.8];
const bbWorld=(r,f)=>({x:34+r*bbC+f*bbS,z:232+r*bbS-f*bbC});
function onPitch(x,z,pad=1.5){
 const dx=x-34,dz=z-232;
 return Math.abs(dx*bbC+dz*bbS)<12+pad&&Math.abs(dx*bbS-dz*bbC)<21+pad
}
const bbLocal=()=>({r:(player.x-34)*bbC+(player.z-232)*bbS,f:(player.x-34)*bbS-(player.z-232)*bbC});
let bb=null,ballPeer=null;
function bbServe(){
 const m=bb;
 m.ball={r:0,f:0,u:0,v:0,h:0,w:0,roll:0,tilt:0};
 m.bots=[[-5,-7,1],[1,-15,1],[0,8,-1],[6,9,-1],[-2,15,-1]].map(([r,f,team],i)=>({r,f,team,a:bbAngle+(team<0?PI:0),step:i,u:0,v:0,cool:0,run:0}));
 const side=bbSide(),turn=bbAngle+(side<0?PI:0);
 m.serve=(m.serve||0)+1;
 // The friend takes the place of one gold player.
 if(m.peer)Object.assign(m.bots[2],{human:true,r:0,f:5});
 if(m.peer?.host&&m.friend)Object.assign(m.friend,{R:0,F:5,U:0,V:0});
 Object.assign(player,bbWorld(0,-5*side),{s:0,a:turn,v:0,h:0});
 heading=turn;look=-.23;phase=0;armLength=Infinity;m.free=m.support=0;m.bluePress=m.goldPress=-1;m.cool=0;m.idle=0;m.last=bbLocal();m.party=null;m.hits={}
}
function ballStart(){
 bb={left:120,blue:0,gold:0,wait:0,result:'',peer:ballPeer};ballPeer=null;bbServe()
}
function ballResult(){return bb?.result||''}
function ballStatus(){
 if(!bb)return 'Bladderball';
 const t=Math.ceil(bb.left);
 return 'Blue '+bb.blue+'  ·  '+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+'  ·  '+bb.gold+' Gold'
}
function bbFinish(){
 const m=bb;goalHush();
 m.result=(m.blue===m.gold?'Draw':m.blue>m.gold?'Blue wins!':'Gold wins!')+'  ·  '+m.blue+'–'+m.gold;
 if(m.peer?.host)friendSend(m.peer)
}
function ballMarkers(){
 if(!bb)return [];
 return [{r:0,f:-21,color:'#398dff'},{r:0,f:21,color:'#ffbf38'},...bb.bots.filter(p=>!p.human).map(p=>({...p,color:p.team>0?'#398dff':'#ffbf38'})),...(bb.friend?[{...bb.friend,color:'#44ffff'}]:[]),{...bb.ball,color:'#ffffff'}].map(p=>({...bbWorld(p.r,p.f),color:p.color}))
}
function ballKick(){
 if(bbParty())return goalSkip();
 if(!bb||bb.wait||bb.result||bb.cool>0||menu)return;
 const p=bbLocal();
 if(!bbShot(bb.ball,{...p,h:player.h,s:player.s},heading-bbAngle,bbSide()))return toast('Get closer to the ball',850);
 bbTouched('me',bbSide());bb.cool=.58;if(bb.peer)bb.shot={n:(bb.shot?.n||0)+1,a:heading-bbAngle}
}
// Blue plays toward +f, gold toward -f.
const bbSide=()=>bb?.peer&&!bb.peer.host?-1:1;
function bbShot(b,p,a,side,reach=3){
 if(Math.hypot(p.r-b.r,p.f-b.f)>reach||b.h>1.65+p.h)return false;
 const goal=Math.atan2(-b.r,side*21-b.f),steer=clamp(Math.atan2(Math.sin(goal-a),Math.cos(goal-a)),-.16,.16),power=14+Math.min(4,p.s*.6);
 b.u=power*Math.sin(a+steer);b.v=power*Math.cos(a+steer);b.w=4.5;return true
}
// Running into the ball shoves it along. u and v are the runner's speed.
function bbShove(b,p,u,v){
 const dr=b.r-p.r,df=b.f-p.f,d=Math.hypot(dr,df)||.001;
 if(d>=1.51||b.h>=1.4+p.h)return false;
 const impulse=clamp((u*dr+v*df)/d*1.18+6*(1.51-d)-(dr*b.u+df*b.v)/d,0,18);
 b.u+=impulse*dr/d;b.v+=impulse*df/d;return true
}
function bbRoll(b,dt){
 const friction=Math.exp(-(b.h>0?.26:.77)*dt);
 b.u*=friction;b.v*=friction;
 b.r+=b.u*dt;b.f+=b.v*dt;b.roll+=b.v*dt/bbRadius;b.tilt+=b.u*dt/bbRadius;
 b.w-=10*dt;b.h+=b.w*dt;
 if(b.h<0){b.h=0;b.w=b.w<-.55?-b.w*.48:0}
 if(Math.abs(b.r)>12-bbRadius){b.r=Math.sign(b.r)*(12-bbRadius);b.u*=-.72}
 if(Math.abs(b.f)>21-bbRadius&&Math.abs(b.r)>4.3){b.f=Math.sign(b.f)*(21-bbRadius);b.v*=-.72}
}
// One challenger per side. Keep assignments stable through close races.
function bbTeam(dt,human){
 const m=bb,b=m.ball,dist=(p,q)=>Math.hypot(p.r-q.r,p.f-q.f);
 const lead={r:clamp(b.r+b.u*.29,-10.6,10.6),f:clamp(b.f+b.v*.29,-20,20)};
 // Teammates leave the ball to a person who is on it.
 const near=dist(human,b);
 if(near<3.8||m.cool>.18)m.support=.85;
 else m.support=Math.max(0,m.support-dt);
 m.yield=m.peer&&dist(m.bots[2],b)<3.8?.85:Math.max(0,(m.yield||0)-dt);
 for(const t of [1,-1]){
  const key=t===1?'bluePress':'goldPress';
  let best=-1,cost=Infinity;
  for(let i=0;i<5;i++){
   const p=m.bots[i],keeper=i===1||i===4;
   if(p.human||p.team!==t||keeper&&t*lead.f>-13)continue;
   const score=dist(p,lead)+(keeper?1:0)+(p.cool>.55?3:0)-(m[key]===i?1.9:0);
   if(score<cost){cost=score;best=i}
  }
  m[key]=(t===1?m.support:m.yield)>0?-1:best;
 }
 let kicker=null,closest=Infinity;
 m.bots.forEach((p,i)=>{
  if(p.human)return;
  p.cool-=dt;
  const t=p.team,guard=i===1||i===4,press=i===(t===1?m.bluePress:m.goldPress);
  const gap=dist(p,b);
  let r,f,speed;
  if(press){
   r=lead.r;f=lead.f-t*.85;speed=4.45;
  }else if(guard){
   r=clamp(lead.r*.44,-3.75,3.75);f=-t*(18.5+clamp(-t*lead.f/10,-1,1));speed=3.6
  }else{
   // Opposite flank on a wide ball. Hold the lane through midfield.
   if(!p.lane)p.lane=i===3?1:-1;
   if(Math.abs(lead.r)>3.3)p.lane=-Math.sign(lead.r);
   r=p.lane*6.6+lead.r*.16;f=clamp(lead.f*.78+t*3.6,-15,15);speed=4.1
  }
  const dr=r-p.r,df=f-p.f,d=Math.hypot(dr,df);
  let u=dr*Math.min(3.7,speed/(d||1)),v=df*Math.min(3.7,speed/(d||1));
  function avoid(o,radius){
   const x=p.r-o.r,z=p.f-o.f,l=Math.hypot(x,z);
   if(l>=radius)return;
   const force=(radius-l)*3.4;
   u+=l>.001?force*x/l:force*(i%2?1:-1);v+=l>.001?force*z/l:0
  }
  for(const o of m.bots)if(o!==p)avoid(o,o.team===t?3:1.65);
  avoid(human,t===1?3.2:1.85);
  if(!press)avoid(b,guard?3:4.6);
  const scale=Math.min(1,speed/(Math.hypot(u,v)||1)),blend=1-Math.exp(-8*dt);
  p.u+=(u*scale-p.u)*blend;p.v+=(v*scale-p.v)*blend;
  p.r=clamp(p.r+p.u*dt,-11.6,11.6);p.f=clamp(p.f+p.v*dt,-20.6,20.6);
  const pace=Math.hypot(p.u,p.v);
  p.run=Math.min(1,pace/3.5);p.step+=pace*dt*2.65;
  const turn=bbAngle+(pace>.5?Math.atan2(p.u,p.v):Math.atan2(b.r-p.r,b.f-p.f))-p.a;
  p.a+=clamp(Math.atan2(Math.sin(turn),Math.cos(turn)),-7*dt,7*dt);
  if(press&&p.cool<=0&&gap<1.66&&gap<closest){kicker=p;closest=gap}
 });
 if(kicker&&b.h<1.3&&m.cool<.06&&m.free<=0){
  const t=kicker.team,goal=3.6*Math.sin(m.left*1.4+t);
  const a=Math.atan2(goal-b.r,t*21-b.f),power=12+1.5*Math.sin(m.left+t);
  b.u=power*Math.sin(a);b.v=power*Math.cos(a);b.w=2.4;
  bbTouched(m.bots.indexOf(kicker),t);kicker.cool=1.12;m.free=.47
 }
}
function ballTick(dt){
 const m=bb;
 if(!m||menu&&!m.peer||m.result||dt<=0)return;
 goalStep(dt);
 if(m.peer&&ballShared(dt))return;
 if(m.wait){m.wait=Math.max(0,m.wait-dt);if(!m.wait){if(Math.max(m.blue,m.gold)>=3)bbFinish();else bbServe()}return}
 m.left=Math.max(0,m.left-dt);
 if(!m.left)return bbFinish();
 m.cool=Math.max(0,m.cool-dt);
 const b=m.ball,p=bbLocal();
 p.r=clamp(p.r,-11.8,11.8);p.f=clamp(p.f,-20.8,20.8);
 Object.assign(player,bbWorld(p.r,p.f));
 m.free=Math.max(0,m.free-dt);
 bbTeam(dt,p);
 if(m.cool<.28&&bbShove(b,{...p,h:player.h},(p.r-m.last.r)/dt,(p.f-m.last.f)/dt))bbTouched('me',bbSide());
 m.last=p;
 if(m.peer)friendPlays(m,b);
 bbRoll(b,dt);
 if(Math.abs(b.f)>=21){
  const blue=b.f>0,{who,own}=goalScorer(blue?1:-1);
  m[blue?'blue':'gold']++;
  m.wait=goalLength;goalScored(blue?1:-1,who,own,m.blue,m.gold);
  if(m.peer)goalTell(m.peer);
  return
 }
 m.idle=Math.hypot(b.u,b.v)<.4?m.idle+dt:0;
 if(m.idle>9){bbServe();toast('Ball reset at midfield',1100)}
}
function ballDraw(){
 if(!bb)return;
 const b=bb.ball,{x,z}=bbWorld(b.r,b.f),y=ground(x,z)+bbRadius+b.h;
 const at=(r,f,h=.062)=>{const p=bbWorld(r,f);return [p.x,ground(p.x,p.z)+h,p.z]};
 function stripe(r,f,u,v,width,color){
  const n=Math.ceil(Math.hypot(u-r,v-f)/3),a=Math.atan2(v-f,u-r);
  const w=Math.sin(a)*width/2,k=Math.cos(a)*width/2;
  for(let i=0;i<n;i++){
   const q=r+(u-r)*i/n,l=f+(v-f)*i/n,j=r+(u-r)*(i+1)/n,h=f+(v-f)*(i+1)/n;
   quad(at(q-w,l+k),at(q+w,l-k),at(j+w,h-k),at(j-w,h+k),13,color)
  }
 }
 stripe(-12,0,12,0,.095,bbIvory);
 for(let i=0;i<32;i++){
  const a=i*PI/16,c=a+PI/16;
  stripe(3*Math.sin(a),3*Math.cos(a),3*Math.sin(c),3*Math.cos(c),.11,bbIvory)
 }
 for(const side of [-1,1]){
  const color=shade(side>0?bbGold:bbBlue,postGlow(side));
  stripe(-12,21*side,12,21*side,.28,color);
  stripe(12*side,-21,12*side,21,.13,bbIvory);
  for(const j of [-1,1]){
   const [u,h,v]=at(j*4.65,side*21);
   cube(u,h-.18,v,.22,.22,4.5,13,color,bbAngle);
   for(let i=0;i<4;i++)cube(u,h+.25+i*.94,v,.23,.23,.19,13,bbIvory,bbAngle);
   const tip=at(j*6.6,side*21+.26*Math.sin(time*4),3.76);
   quad(at(j*4.65,side*21,4.38),tip,tip,at(j*4.65,side*21,3.19),13,color)
  }
 }
 bb.bots.forEach((p,i)=>{
  if(p.human)return;
  const o=bbWorld(p.r,p.f);
  goalPerson(i,o.x,o.z,p.a,(h,pose)=>person(o.x,o.z,p.a,p.step,false,p.team>0?bbBlue:bbGold,skins[i%4],hairs[(i+1)%4],p.run,h,false,pose,false,{woman:i%2===1,pack:false,j:0}))
 });
 drawFriend();drawNet(-1);drawNet(1);drawConfetti();
 const c=Math.cos(b.roll),s=Math.sin(b.roll),u=Math.cos(b.tilt),v=Math.sin(b.tilt);
 let prev;
 for(let i=0;i<=16;i++){
  const t=i*PI/16,row=[];
  for(let j=0;j<32;j++){
   const a=j*PI/16,r=Math.sin(t)*Math.cos(a),h=Math.cos(t),f=Math.sin(t)*Math.sin(a);
   const k=h*c-f*s,l=f*c+h*s,w=r*u+k*v,e=k*u-r*v;
   row.push([x+bbRadius*(bbC*w+bbS*l),y+bbRadius*e,z+bbRadius*(bbS*w-bbC*l)])
  }
  if(prev)for(let j=0;j<32;j++){
   const k=(j+1)%32,light=.8+.27*(row[j][1]-y)+.095*(row[j][0]-x);
   const col=(i<=2||i>=15)?bbGold:j%8<2?bbBlue:j%8===2?bbGold:bbIvory;
   quad(prev[j],prev[k],row[k],row[j],13,shade(col,light))
  }
  prev=row
 }
 for(let i=0;i<16;i++){
  const shadow=a=>at(b.r+.86*Math.sin(a),b.f+.86*Math.cos(a),.084);
  const center=at(b.r,b.f,.084);
  quad(center,shadow(i*PI/8),shadow((i+1)*PI/8),center,13,[.19,.22,.17])
 }
}
