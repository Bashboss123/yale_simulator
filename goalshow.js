// What happens when the ball goes in: it hits the net, the camera swings round to whoever
// scored, that team celebrates, and then both sides walk back for the next kick-off.
// Places on the pitch are the same (r, f) metres as in bladder.js.
const goalLength=4.4,goalNet=2.35,goalCannons=[-1,1];
const bbParty=()=>{const p=bb?.party;return p&&!bb.result&&p.t<goalLength?p:null};
// Who touched the ball last on each side. A touch counts for a few seconds.
function bbTouched(who,team){(bb.hits||={})[team]={who,t:time}}
function goalScorer(team){
 const h=bb.hits||{},mine=h[team],theirs=h[-team],own=!mine&&!!theirs||!!mine&&time-mine.t>3.5;
 if(!own&&mine)return {who:mine.who,own};
 // An own goal: whoever stands closest gets to celebrate it.
 let who=team===1?0:3,best=Infinity;const b=bb.ball;
 bb.bots.forEach((p,i)=>{const d=Math.hypot(p.r-b.r,p.f-b.f);if(p.team===team&&!p.human&&d<best){best=d;who=i}});
 return {who,own}
}
// The three players of one side, scorer first.
function goalSide(team,who){
 const me=bbSide(),list=team===1?[me===1?'me':'friend',0,1]:bb.peer?[me===-1?'me':'friend',3,4]:[2,3,4];
 return [who,...list.filter(k=>k!==who)]
}
function goalScored(team,who,own,blue,gold){
 const m=bb,total=blue+gold;if(m.partied>=total)return;
 m.partied=total;const side=team,b=m.ball,spot={r:clamp(b.r*.6,-2.6,2.6),f:side*15};
 const party=m.party={t:0,team,who,own,blue,gold,spot,r:clamp(b.r,-3.4,3.4),hit:0,cam:null,won:Math.max(blue,gold)>=3,acts:new Map()};
 goalSide(team,who).forEach((k,n)=>party.acts.set(k,{n,joy:true,r:spot.r+[0,-1.75,1.75][n],f:spot.f+(n?side*.7:0),at:0}));
 for(const k of ['me','friend',0,1,2,3,4])if(!party.acts.has(k)&&(k!=='friend'||m.friend)&&!(typeof k==='number'&&m.bots[k].human)){
  // Everyone else stops where they are, out of the picture.
  const q=k==='me'?bbLocal():k==='friend'?m.friend:m.bots[k],close=Math.abs(q.r-spot.r)<3.4&&q.f*side>7&&q.f*side<17;
  party.acts.set(k,{n:typeof k==='number'?k:5,joy:false,r:close?spot.r+(q.r<spot.r?-1:1)*4.6:q.r,f:q.f,at:0})
 }
 const p=bbWorld(0,21*side);campusEvent('flip',p.x,p.z);
 if(ambientOn)ambientMix?.goal(team===bbSide());
 goalSign(party)
}
function goalSign(p){
 const e=$('goalCry'),mine=p.team===bbSide(),color=p.team===1?'Blue':'Gold';
 const by=p.own?'Own goal':p.who==='me'?'You scored':p.who==='friend'?'Your friend scored':mine?'Your teammate scored':color+' scored';
 e.className=p.team===1?'blue':'gold';e.hidden=false;
 e.innerHTML='<b aria-hidden="true">'+[...'GOAL!'].map((c,i)=>'<i style="animation-delay:'+(i*.06).toFixed(2)+'s">'+c+'</i>').join('')+'</b><p>'+by+(p.won?' · '+color+' wins!':'')+'</p><span>Blue '+p.blue+' – '+p.gold+' Gold</span>'
}
const goalHush=()=>{$('goalCry').hidden=true};
function goalSkip(){
 if(bb.peer)bb.party.t=goalLength;else bb.wait=Math.min(bb.wait,.05);
 goalHush()
}
// Move the ball and the players on by one frame.
function goalStep(dt){
 const m=bb,p=bbParty();if(!p){if(!$('goalCry').hidden)goalHush();return}
 p.t+=dt;const side=p.team,b=m.ball,far=21+goalNet-bbRadius;
 // The net gives, takes the speed out of the ball and drops it.
 if(b.v*side<6&&!p.hit)b.v=6*side;
 b.f+=b.v*dt;b.r+=b.u*dt;b.w-=10*dt;b.h+=b.w*dt;
 if(b.h<0){b.h=0;b.w=b.w<-.55?-b.w*.45:0}
 if(b.h>2){b.h=2;b.w=Math.min(b.w,0)}
 if(b.f*side>far){if(!p.hit)p.hit=p.t;p.push=Math.max(p.push||0,Math.min(1,Math.abs(b.v)/14));b.f=far*side;b.v*=-.16}
 if(Math.abs(b.r)>3.5){b.r=3.5*Math.sign(b.r);b.u*=-.3}
 const slow=Math.exp(-(p.hit?2.1:.2)*dt);b.u*=slow;b.v*=slow;b.roll+=b.v*dt/bbRadius;b.tilt+=b.u*dt/bbRadius;
 for(const [k,a] of p.acts){
  const bot=typeof k==='number',q=bot?m.bots[k]:k==='me'?bbLocal():null;
  // The friend moves on their own screen, and so do the host's players.
  if(!q||bot&&m.peer&&!m.peer.host){if(k==='friend'||bot){const o=bot?q:m.friend;if(!a.at&&Math.hypot(a.r-o.r,a.f-o.f)<.5&&p.t>.3)a.at=p.t}continue}
  // Someone who shot from far out catches up while the picture is on the ball.
  if(a.joy&&!a.near&&p.t>.75){
   a.near=true;const x=a.r-q.r,y=a.f-q.f,l=Math.hypot(x,y),most=a.n?10:6.5;
   if(l>most&&!calmCamera()){q.r=a.r-x/l*most;q.f=a.f-y/l*most;if(!bot)Object.assign(player,bbWorld(q.r,q.f))}
  }
  const dr=a.r-q.r,df=a.f-q.f,d=Math.hypot(dr,df),pace=p.t<.22?0:a.joy?a.n?7.4:8.2:2.4,go=Math.min(d,pace*dt);
  let turn;
  if(d>.05&&pace&&!a.at){
   const r=q.r+dr/d*go,f=q.f+df/d*go;turn=Math.atan2(dr,df);
   if(bot){q.r=r;q.f=f;q.run=Math.min(1,pace/3.5);q.step+=go*2.65}
   else{Object.assign(player,bbWorld(r,f));player.s=pace;stride=a.joy?1.23:.9;phase+=go*2*PI/(a.joy?2.94:1.95)}
  }else{
   if(!a.at&&d<=.05)a.at=p.t;
   // Scorers turn to the camera, the others to the goal.
   turn=a.joy?side>0?PI:0:Math.atan2(-q.r*.3,side*21-q.f);
   if(bot){q.run*=Math.exp(-9*dt)}else stride*=Math.exp(-9*dt)
  }
  const o=bot?q:player,want=bbAngle+turn-o.a;o.a+=Math.atan2(Math.sin(want),Math.cos(want))*(1-Math.exp(-11*dt))
 }
 m.last=bbLocal();goalCamera(p,dt)
}
const calmCamera=()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function goalCamera(p,dt){
 if(menu||calmCamera())return;
 const side=p.team,b=bb.ball,at=(r,f,h)=>{const q=bbWorld(r,f);return [q.x,ground(q.x,q.z)+h,q.z]};
 p.cam||={from:cam.slice(),aim:[cam[0]+Math.sin(yaw)*Math.cos(pitch)*9,cam[1]+Math.sin(pitch)*9,cam[2]-Math.cos(yaw)*Math.cos(pitch)*9]};
 const mix=(a,b,t)=>a.map((v,i)=>blend(v,b[i],t)),flip=goalPose(p.who)?.h||0;
 // First the ball in the net, then a slow turn around the scorer.
 const one=easeAt(p.t,0,.5),two=easeAt(p.t,1.0,1.75),swing=.42*Math.sin((p.t-1.4)*.42),s=p.spot;
 const wide=clamp(1.15/(aspect||1.6),1,1.9),near=4.7*wide;
 const goalEye=at(p.r*.5-3.1,side*(21-7.2*wide),2.1),goalAim=at(b.r,b.f,1.2+b.h*.7);
 const eye=at(s.r+near*Math.sin(swing),s.f-side*near*Math.cos(swing),1.45+.12*p.t),aim=at(s.r,s.f,1.95+.25*flip);
 const c=mix(mix(p.cam.from,goalEye,one),eye,two),l=mix(mix(p.cam.aim,goalAim,one),aim,two);
 // A short shake as the ball hits the net.
 if(p.hit){const k=.07*(p.push||0)*Math.exp(-9*(p.t-p.hit));l[0]+=k*Math.sin(p.t*71);l[1]+=k*Math.cos(p.t*83)}
 const d=[l[0]-c[0],l[1]-c[1],l[2]-c[2]],len=Math.hypot(...d)||1;
 cam=c;yaw=Math.atan2(d[0],-d[2]);pitch=Math.asin(clamp(d[1]/len,-1,1))
}
// How one player holds themselves: height off the ground, turn of a flip, and pose.
function goalPose(k){
 const p=bbParty(),a=p&&p.acts.get(k);if(!a)return null;
 if(!a.joy){
  // Hands on the head, or hands on the hips and eyes down.
  const on=easeAt(p.t,.3,.8),head=a.n%2;
  if(p.t<.3)return null;
  const h=head?[.13,blend(.8,1.62,on),.06]:[.25,blend(.8,1.0,on),.02];
  return {h:0,turn:0,pose:{easy:true,pack:false,nod:.3*on,lean:.03*on,hands:[[-h[0],h[1],h[2]],h]}}
 }
 if(!a.at){return p.t<.22?null:{h:0,turn:0,pose:{easy:true,pack:false,run:true,smile:true,spread:a.n?0:.62*easeAt(p.t,.22,.5),hands:a.n?[[-.3,1.72,.06],[.3,1.72,.06]]:null}}}
 const t=p.t-a.at;
 if(!a.n&&t<.86){
  // The scorer lands a front flip first.
  const u=t/.86;return {h:4*1.15*u*(1-u),turn:2*PI*(u*u*(3-2*u)),pose:{easy:true,pack:false,smile:true,crouch:.55*Math.sin(PI*u),hands:[[-.2,1.12,.34],[.2,1.12,.34]]}}
 }
 const beat=(t-(a.n?.0:.86))*1.55+a.n*.31,u=beat%1,up=4*u*(1-u),hop=a.n?.36:.46;
 const punch=.12*Math.sin(beat*2*PI),lift=blend(1.62,1.86,up);
 return {h:hop*up,turn:0,pose:{easy:true,pack:false,smile:true,crouch:.35*(1-up),hands:[[-.3-.05*up,lift+punch,.08],[.3+.05*up,lift-punch,.08]]}}
}
// Draw a person through a function, and turn the result over when they are in a flip.
function goalPerson(k,x,z,a,draw){
 const g=goalPose(k),from=batch.length;
 // Nobody runs right through the lens.
 if(g&&!calmCamera()&&Math.hypot(x-cam[0],z-cam[2])<2.1)return;
 draw(g?.h||0,g?.pose||null);
 if(g?.turn)rotateFall(from,x,ground(x,z)+g.h+.9,z,Math.sin(a),-Math.cos(a),g.turn)
}
// A ribbon of net between two points on the pitch. Each strand always faces the camera.
function netStrand(p,q,width,color){
 const x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],u=cam[0]-p[0],v=cam[1]-p[1],w=cam[2]-p[2];
 let a=y*w-z*v,b=z*u-x*w,c=x*v-y*u;const l=Math.hypot(a,b,c)||1,k=width/2/l;a*=k;b*=k;c*=k;
 quad([p[0]+a,p[1]+b,p[2]+c],[q[0]+a,q[1]+b,q[2]+c],[q[0]-a,q[1]-b,q[2]-c],[p[0]-a,p[1]-b,p[2]-c],13,color)
}
function drawNet(side){
 const mid=bbWorld(0,side*22),away=Math.hypot(mid.x-cam[0],mid.z-cam[2]);if(away>58)return;
 const p=bbParty(),b=bb.ball,live=p&&p.team===side&&p.hit,age=live?p.t-p.hit:0;
 const wave=live?.55*(p.push||0)*Math.exp(-2.4*age):0,tint=[.80,.83,.86],width=.018+away*.0007;
 // t runs from the top of the posts, over the back and down to the ground.
 const at=(r,t)=>{
  let h=t<.3?blend(4.2,3.4,t/.3):blend(3.4,0,(t-.3)/.7),d=t<.3?blend(0,1.25,t/.3):blend(1.25,goalNet,(t-.3)/.7);
  const near=Math.exp(-((r-(live?p.r:0))**2)/5-((h-1.2)**2)/2.4);
  d+=wave*near*(.75+.6*Math.cos(age*13))+(t>0&&t<1?.02*Math.sin(time*1.7+r*2+t*5):0);
  // The ball holds the net out while it leans on it.
  if(live){const x=r-b.r,y=h-bbRadius-b.h,k=bbRadius**2-x*x-y*y;if(k>0)d=Math.max(d,Math.abs(b.f)-21+Math.sqrt(k)+.03)}
  const q=bbWorld(r,side*(21+d));return [q.x,ground(q.x,q.z)+h,q.z]
 };
 const across=away<26?14:8,down=away<26?[0,.15,.3,.42,.54,.66,.78,.9,1]:[0,.3,.53,.76,1],grid=down.map(t=>Array.from({length:across+1},(_,i)=>at(-4.55+9.1*i/across,t)));
 grid.forEach((row,j)=>row.forEach((v,i)=>{if(i<across&&j)netStrand(v,row[i+1],j===down.length-1?width*2:width,tint);if(j)netStrand(grid[j-1][i],v,width,tint)}));
 // The two sides, from each post to the back edge.
 for(const r of [-4.55,4.55])for(let j=1;j<down.length;j++){const v=grid[j][r<0?0:across],q=bbWorld(r,side*21);netStrand([q.x,v[1],q.z],v,width,tint)}
}
// Paper from two cannons beside the posts. Every piece follows from its number and the time.
function drawConfetti(){
 const p=bbParty();if(!p||p.t<.18)return;
 const side=p.team,team=side>0?bbGold:bbBlue,scorers=side>0?bbBlue:bbGold,n=graphicsMode?210:90;
 const paint=[scorers,scorers,bbIvory,shade(scorers,1.35),[.96,.96,.98],shade(team,.9)],R=(i,k)=>{const v=Math.sin(i*127.1+k*311.7+p.blue*17+p.gold*29)*43758.5453;return v-Math.floor(v)};
 const drag=2.6,fall=1.55;
 for(let i=0;i<n;i++){
  const post=goalCannons[i%2],age=p.t-.18-(i%3===2?1.15:0)-.16*R(i,1);if(age<=0)continue;
  const e=(1-Math.exp(-drag*age))/drag,out=2+15*R(i,2),up=13+13*R(i,3);
  const h=1.1+(up+fall)*e-fall*age;
  const r=post*(6.1-out*.62*e)+(R(i,4)-.5)*9*e+.22*Math.sin(age*3.1+i),f=side*(20.6-out*1.15*e)+(R(i,5)-.5)*7*e+.2*Math.cos(age*2.7+i*2);
  const q=bbWorld(r,f),low=h<.05,y=ground(q.x,q.z)+(low?.05+.0004*i:h),a=i*2.4+(low?0:age*(3+5*R(i,6))),b=low?0:age*(4+7*R(i,7))+i;
  const w=.055+.035*R(i,8),l=.09+.05*R(i,9),c=Math.cos(a),s=Math.sin(a),k=Math.cos(b),v=Math.sin(b);
  const pt=(x,z)=>[q.x+x*w*c-z*l*s*k,y+z*l*v,q.z+x*w*s+z*l*c*k];
  quad(pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1),13,shade(paint[i%paint.length],low?.9:.82+.4*Math.abs(k)))
 }
}
// The posts of the goal that was just scored in light up.
const postGlow=side=>{const p=bbParty();return p&&p.team===side?1+.5*Math.exp(-.55*p.t)*(.5+.5*Math.cos(p.t*13)):1};
