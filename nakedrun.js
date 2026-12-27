// One loop, five speeds: from Sterling's main hall down the spiral stair, along the tunnel,
// once around Bass Library and back. The stairs take care of themselves.
// gap is the time between rows of obstacles in seconds.
const runStages=[
 {name:'Reading week',speed:6.4,gap:2.2},
 {name:'Midterms',speed:7.8,gap:1.75},
 {name:'Problem set night',speed:9.2,gap:1.45},
 {name:'Finals week',speed:10.8,gap:1.25},
 {name:'The last exam',speed:12.4,gap:1.1}
];
let sprintRun=null,runNext=0;
const runScores=runStages.map((_,i)=>{
 try{return clamp(Number(localStorage['sterlingDodge'+i])||0,0,10)}catch{return 0}
});
function runningNave(){return sessionKind==='run'}
const runStars=runStages.map((_,i)=>{try{return clamp(Number(localStorage['sterlingStars'+i])||0,0,3)}catch{return 0}});
const starText=n=>'★'.repeat(n)+'☆'.repeat(3-n);
function runPanel(preview=false){
 const r=preview?null:sprintRun,done=r?.done,won=done&&!r.caught,final=won&&r.level===4;
 // Levels cleared in earlier versions stay open.
 const locked=runStars.findIndex((n,i)=>{
  if(n)return false;
  try{return runScores[i]<8&&!(Number(localStorage['sterlingRelay'+i])>=8)}catch{return runScores[i]<8}
 });
 const next=r?(won?(r.level+1)%5:r.level):Math.max(0,locked),shut=i=>locked>=0&&i>locked;
 const title=final?'You made it back!':won?'Level cleared':done?'Caught by the guard':r?'Run paused':'Sterling Naked Run';
 panel('runCard',title,
 '<div class="scoreBoard">'+(r?'Level '+(r.level+1)+(won?' · '+starText(r.stars):''):'5 levels')+'<span>Stars · '+runStars.reduce((a,b)=>a+b,0)+'/15</span></div>'+
 (done?'<p>'+r.score+' of '+r.rows.length+' dodged · '+r.candy+' of '+r.sweets.length+' candies · Best streak '+r.best+' · '+r.elapsed.toFixed(1)+' seconds</p><p>'+
  (final?'All five levels cleared.':won?'Next up · '+runStages[next].name+'.':'Three hits let the guard catch up. Four clean dodges in a row win back one hit.')+(won&&r.stars<3?' For three stars, take no hits and collect 7 of every 10 candies.':'')+'</p>':
 '<p>Run from the main hall down to Bass, once around the library and back, before the security guard catches you. Three hits and you are out.</p><p>Collect candy to fill the sugar bar. A full bar lets you smash through everything for four seconds.</p>'+
 '<div class="row">Change lanes <span>A / D · ← / → · Swipe</span></div><div class="row">Jump over books <span>Space · W / ↑ · Swipe up</span></div><div class="row">Slide under banners <span>S / ↓ · Swipe down</span></div>')+
 (!r?runStages.map((s,i)=>'<button class="stamp" id="leg'+i+'" '+(shut(i)?'disabled':'')+'><b>'+(i+1)+' · '+s.name+'</b><small>'+(shut(i)?'Locked':starText(runStars[i]))+'</small></button>').join(''):'')+
 '<footer><button id="runHome">'+(r?'Back to campus':'Not now')+'</button>'+(r&&!done?'<button id="runResume">Resume</button>':'')+(won&&!final?'<button id="runRetry">Replay</button>':'')+'<button class="primary" id="runGo">'+(final?'Run again':won?'Level '+(next+1):r?'Retry level':next?'Continue · '+(next+1):'Start run')+'</button></footer>');
 const launch=i=>{runNext=i;beginSession('run')};
 $('runHome').onclick=r?venueLeave:closePanel;
 if(r&&!done)$('runResume').onclick=closePanel;
 if(won&&!final)$('runRetry').onclick=()=>launch(r.level);
 if(!r)runStages.forEach((_,i)=>{if(!shut(i))$('leg'+i).onclick=()=>launch(i)});
 $('runGo').onclick=()=>launch(next)
}
function newRun(){
 const level=runNext,stage=runStages[level],way=runRoute(),length=way.length;
 runNext=0;let last=0;
 // The first level introduces a jump and a slide in turn. Later rows are mixed,
 // never more than two of a kind in a row.
 const kinds=[];
 const rows=runTargets(way,stage).map((at,i)=>{
  let kind=level===0&&i<6?['gap','gap','jump','gap','duck','gap'][i]:Math.random()<.46?'gap':Math.random()<.55?'jump':'duck';
  if(kind===kinds.at(-1)&&kind===kinds.at(-2))kind=kind==='gap'?'jump':'gap';
  kinds.push(kind);
  if(kind!=='gap')return {kind,lane:last,at,passed:false};
  const lane=last===0?(Math.random()<.5?-1:1):level>1&&Math.random()<.48?-last:0;
  last=lane;
  const blocked=[-1,0,1].filter(n=>n!==lane);
  if(lane?Math.abs(blocked[0]-lane)>1:Math.random()<.5)blocked.reverse();
  // From the second level some carts roll out of the open lane as you come close.
  return {kind,lane,at,cart:blocked[0],boxes:blocked[1],roll:level>0&&Math.random()<.45,passed:false}
 });
 sprintRun={level,stage,way,length,rows,sweets:[],tosses:[],v:stage.speed*.5,vx:0,cx:0,progress:0,elapsed:0,score:0,streak:0,best:0,hits:0,lane:0,x:0,pause:2.5,slow:0,done:false,
  h:0,air:0,up:false,duck:0,slide:0,candy:0,sugar:0,rush:0,kick:0,lead:3,calm:0,seen:0,caught:0,stars:0};
 runSurvey();runSweets();
 $('hud').classList.add('nakedRun');
 runCamera()
}
function runLane(n){
 if(!runningNave()||menu||!sprintRun||sprintRun.done||sprintRun.caught)return;
 sprintRun.lane=clamp(sprintRun.lane+n,-1,1);runHUD()
}
// One jump and one slide, each long enough to be forgiving at every speed.
const runAir=.66,runHop=.86,runSlide=.74;
const hopHeight=t=>4*runHop*t*(runAir-t)/runAir/runAir;
function runJump(){
 const r=sprintRun;if(!runningNave()||menu||!r||r.done||r.caught||r.pause>0)return;
 // A press just before landing counts for the next jump.
 if(r.up){r.again=r.air>runAir-.16;return}
 r.up=true;r.air=0;r.duck=0;ambientMix?.whoosh?.()
}
function runDuck(){
 const r=sprintRun;if(!runningNave()||menu||!r||r.done||r.caught||r.pause>0)return;
 // Pressing down in the air drops straight into the slide.
 if(r.up){r.up=false;r.h=0;r.air=0}
 r.duck=runSlide;r.again=false;ambientMix?.whoosh?.()
}
// Swipes on the picture do the same as the keys.
let runTouch=null;
function runSwipe(e){
 if(e.type==='pointerdown'){runTouch=[e.clientX,e.clientY,e.pointerId];return}
 if(!runTouch||e.pointerId!==runTouch[2])return;
 const x=e.clientX-runTouch[0],y=e.clientY-runTouch[1];
 if(Math.max(Math.abs(x),Math.abs(y))<26)return;
 runTouch=null;
 if(Math.abs(x)>Math.abs(y))runLane(Math.sign(x));else if(y<0)runJump();else runDuck()
}
// Touch acts on press. Keyboard and assistive clicks have no pointer press.
function bindRunButton(id,move){
 const b=$(id);
 b.onpointerdown=e=>{if(e.button===0){e.preventDefault();move()}};
 b.onclick=e=>{if(!e?.detail)move()}
}
bindRunButton('runLeft',()=>runLane(-1));bindRunButton('runRight',()=>runLane(1));
bindRunButton('runJump',runJump);bindRunButton('runDuck',runDuck);
const runSideNames=['Left','Center','Right'];
runSideNames.forEach((name,i)=>bindRunButton('lane'+name,()=>runLane(i-1-(sprintRun?.lane||0))));
const laneWidth=.90;
// Open floor for a runner, upstairs in Sterling or down in Bass.
function runFree(x,y,low=false){
 const world=naveXY(x,y);
 if(low){
  const old=[inBass,bassLower,bassFlight,dcDeep];inBass=true;bassLower=dcDeep=false;bassFlight=null;
  const free=bassMove(...world);[inBass,bassLower,bassFlight,dcDeep]=old;return free
 }
 return bassPass(...world)>=0&&navePass(...world)>0
}
const surveyStep=.25,runArm=3.4;
const runEase=f=>{f=clamp(f,0,1);return f*f*(3-2*f)};
// The route, laid out once and sampled every quarter metre: place, heading, floor height, the
// room to either side, how far back the camera hangs, and the speed a bend allows.
let runWay=null;
function runRoute(){
 if(runWay?.frame===naveFrame)return runWay;
 const N=(u,d)=>[u,d],B=(U,V)=>smlXY(...bassXZ(U,V)),[cu,cv]=wrightCenter,ring=1.31,top=naveFrame.Y,low=bassFloor+wrightRise,dense=[];
 const add=(p,h)=>{const q=dense.at(-1);if(!q||Math.hypot(p[0]-q[0],p[1]-q[1])>.004)dense.push([p[0],p[1],h])};
 // Straight legs with round corners. Every entry is a point and the radius of the turn there.
 const legs=(list,h)=>{
  const pts=[];
  list.forEach(([p,r],i)=>{
   if(!r)return pts.push(p);
   const a=list[i-1][0],b=list[i+1][0],la=Math.hypot(a[0]-p[0],a[1]-p[1]),lb=Math.hypot(b[0]-p[0],b[1]-p[1]);
   const ua=[(a[0]-p[0])/la,(a[1]-p[1])/la],ub=[(b[0]-p[0])/lb,(b[1]-p[1])/lb],half=Math.acos(clamp(ua[0]*ub[0]+ua[1]*ub[1],-1,1))/2,t=r/Math.tan(half);
   const mid=[ua[0]+ub[0],ua[1]+ub[1]],lm=Math.hypot(...mid),c=[p[0]+mid[0]/lm*r/Math.sin(half),p[1]+mid[1]/lm*r/Math.sin(half)];
   const from=[p[0]+ua[0]*t,p[1]+ua[1]*t],to=[p[0]+ub[0]*t,p[1]+ub[1]*t],a0=Math.atan2(from[1]-c[1],from[0]-c[0]),d=Math.atan2(to[1]-c[1],to[0]-c[0])-a0,sweep=Math.atan2(Math.sin(d),Math.cos(d)),n=Math.ceil(Math.abs(sweep)*r/.05);
   for(let k=0;k<=n;k++)pts.push([c[0]+r*Math.cos(a0+sweep*k/n),c[1]+r*Math.sin(a0+sweep*k/n)])
  });
  for(let i=0;i<pts.length;i++){
   const p=pts[i],q=pts[i-1];
   if(q){const L=Math.hypot(p[0]-q[0],p[1]-q[1]),n=Math.ceil(L/.05);for(let k=1;k<n;k++)add([blend(q[0],p[0],k/n),blend(q[1],p[1],k/n)],h)}
   add(p,h)
  }
 };
 const spiral=(up)=>{for(let k=0;k<=170;k++){const a=(up?1.5:-.5)*PI+(up?-1:1)*k/170*2*PI;add(B(cu+ring*Math.cos(a),cv+ring*Math.sin(a)),up?blend(low,top,k/170):blend(top,low,k/170))}};
 const foot=cv-ring,turn=[0,B(-100.5,1)[1]],desk=N(0,36.5),bend=B(-99.9,foot);
 const mark=()=>dense.length-1;
 legs([[desk],[turn,3],[bend,.85],[B(cu,foot)]],top);const down0=mark();
 spiral(false);const down1=mark();
 const out=B(-98.1,foot),hall=B(-98.1,1),fork=B(-71.4,1);
 legs([[B(cu,foot)],[out,.85],[hall,4],[fork,4],[B(-63.4,7.1),4],[B(-55,7.1),14],[B(-48.5,8.2),14],[B(-11.3,8.2),7.15],[B(-11.3,-6.2),7.15],[B(-48.5,-6.2),14],[B(-55,-5.1),14],[B(-63.4,-5.1),4],[fork,4],[hall,4],[out,.85],[B(cu,foot)]],null);const up0=mark();
 spiral(true);const up1=mark();
 legs([[B(cu,foot)],[bend,.85],[turn,3],[desk]],top);
 for(const p of dense)if(p[2]===null){const [U]=bassUV(...naveXY(p[0],p[1]));p[2]=U< -70?bassFloor+wrightRise*clamp((-U-70)/4,0,1):bassFloor}
 let sum=0;const dist=dense.map((p,i)=>i?sum+=Math.hypot(p[0]-dense[i-1][0],p[1]-dense[i-1][1]):0),length=sum;
 const count=Math.floor(length/surveyStep)+2,xs=[],ys=[],hs=[];
 for(let i=0,j=0;i<count;i++){
  const at=Math.min(length,i*surveyStep);while(j<dist.length-2&&dist[j+1]<at)j++;
  const k=clamp((at-dist[j])/(dist[j+1]-dist[j]||1),0,1),[p,q]=[dense[j],dense[j+1]];xs.push(blend(p[0],q[0],k));ys.push(blend(p[1],q[1],k));hs.push(blend(p[2],q[2],k))
 }
 // A running mean over a short window, so that nothing starts or stops abruptly.
 const soft=(list,n)=>list.map((_,i)=>{let t=0;for(let j=-n;j<=n;j++)t+=list[clamp(i+j,0,list.length-1)];return t/(2*n+1)});
 const raw=[];for(let i=0;i<count;i++){const a=Math.max(0,i-1),b=Math.min(count-2,i+1),angle=b>a?Math.atan2(xs[b]-xs[a],ys[b]-ys[a]):raw.at(-1);raw.push(raw.length?raw.at(-1)+Math.atan2(Math.sin(angle-raw.at(-1)),Math.cos(angle-raw.at(-1))):angle)}
 const as=soft(raw,2),spin=as.map((_,i)=>Math.abs(as[Math.min(count-1,i+1)]-as[Math.max(0,i-1)])/surveyStep/2),stairs=[[dist[down0],dist[down1]],[dist[up0],dist[up1]]];
 const near=at=>Math.min(...stairs.map(([a,b])=>Math.max(a-at,at-b,0)));
 const back=soft(xs.map((_,i)=>blend(1.55,runArm,runEase((near(i*surveyStep)-1)/5))),5);
 // The bends set a pace, reached and left gradually.
 const cap=spin.map((k,i)=>near(i*surveyStep)<=0?3.8:clamp(3/Math.max(k,.01),4.2,30));
 for(let i=1;i<count;i++)cap[i]=Math.min(cap[i],Math.sqrt(cap[i-1]**2+2*20*surveyStep));
 for(let i=count-2;i>=0;i--)cap[i]=Math.min(cap[i],Math.sqrt(cap[i+1]**2+2*15*surveyStep));
 return runWay={frame:naveFrame,length,xs,ys,hs,as,spin,back,cap,stairs,sides:runClear.left?[runDecode(runClear.left,laneWidth),runDecode(runClear.right,laneWidth)]:[xs.map(()=>0),xs.map(()=>0)]}
}
function runPoint(at){
 const w=sprintRun?.way||runRoute(),t=clamp(at,0,w.length),a=runSample(w.as,t),forward=Math.sin(a),right=Math.cos(a),over=at-t;
 return {at:t,x:runSample(w.xs,t)+over*forward,y:runSample(w.ys,t)+over*right,h:runSample(w.hs,t),a,turn:runSample(w.spin,t),forward,right}
}
// Rows stand on straight stretches with three full lanes.
function runTargets(way,stage){
 const good=at=>{for(let t=-3.2;t<=1.2;t+=.4)if(runSample(way.spin,at+t)>.02)return false;for(let t=-.75;t<=.75;t+=.25)if(Math.min(...way.sides.map(l=>runSample(l,at+t)))<laneWidth-.06)return false;return true};
 const list=[],step=stage.gap*stage.speed,runs=[];
 for(let at=8;at<way.length-3;at+=.25)if(good(at)){const q=runs.at(-1);if(q&&at-q[1]<.3)q[1]=at;else runs.push([at,at])}
 for(let [a,b] of runs){
  a=Math.max(a,(list.at(-1)??-99)+step*.85);if(a>b)continue;
  const n=Math.floor((b-a)/step);for(let k=0;k<=n;k++)list.push(n?blend(a,b,k/n):a)
 }
 return list
}
function runSample(list,at){
 const i=clamp(at/surveyStep,0,list.length-1),j=Math.min(list.length-1,Math.floor(i)+1),k=Math.floor(i);
 return blend(list[k],list[j],i-k)
}
// Clearances beside the route come from runclear.js. Run node run-clear.cjs again
// after changing the route or the floor plans of Sterling and Bass.
const runMarks='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
function runDecode(text,max){return Array.from(text,c=>runMarks.indexOf(c)/63*max)}
function runSurvey(){
 const r=sprintRun;
 // Show a row early only when the route does not pass it on another leg.
 r.points=Array.from({length:Math.ceil(r.length)},(_,i)=>runPoint(i));
 for(const o of r.rows)o.from=runFrom(o.at);
 // Students along the way watch the run. Anyone standing on the route steps out of it.
 r.crowd=[];
 for(const m of cast){
  const y=m.y??naveFrame.Y,near=Math.min(...r.points.map(q=>{if(Math.abs(q.h-y)>1)return 99;const [x,z]=naveXY(q.x,q.y);return Math.hypot(x-m.x,z-m.z)}));
  if(near<8)r.crowd.push({m,away:near<1.35,fed:false})
 }
}
function runFrom(at){
 const p=runPoint(at),points=sprintRun.points;
 for(let i=Math.floor(at-3);i>=0;i--)if(Math.hypot(points[i].x-p.x,points[i].y-p.y)<2.3&&Math.abs(points[i].h-p.h)<2)return i;
 return 0
}
// Candy leads the way: along the open lane, in an arc over a jump, low under a banner.
function runSweets(){
 const r=sprintRun,v=r.stage.speed,add=(at,lane,h)=>{if(at>v*.7&&at<r.length-1)r.sweets.push({at,lane,h,from:runFrom(at),n:r.sweets.length})};
 let last=0,lane=0;
 for(const o of r.rows){
  const gap=o.at-last;
  // A long stretch gets a line of its own, off to one side.
  if(gap>v*2.3){const side=lane?0:Math.random()<.5?-1:1;for(let j=0;j<5;j++)add(last+gap*.42+(j-2)*v*.12,side,.8)}
  if(o.kind==='gap')for(let j=0;j<4;j++)add(o.at-v*(.5-j*.13),o.lane,.8);
  else if(o.kind==='jump')for(let j=-2;j<=2;j++)add(o.at+j*v*.11,o.lane,.8+hopHeight(runAir/2+j*.11));
  else for(let j=-1;j<=1;j++)add(o.at+j*v*.13,o.lane,.36);
  last=o.at;lane=o.lane
 }
 // A trail down the stairs and up again.
 for(const [a,b] of r.way.stairs)for(let k=0;k<6;k++)add(blend(a+.4,b-.4,k/5),0,.8);
 r.sweets.sort((a,b)=>a.at-b.at);r.sweets.forEach((c,i)=>c.n=i)
}
function runOffset(p,side){
 const w=Math.sign(side)*Math.min(Math.abs(side),laneWidth)/laneWidth*runSample((sprintRun?.way||runRoute()).sides[side<0?0:1],p.at);
 return [p.x+p.right*w,p.y-p.forward*w]
}
function runAngle(p){return Math.atan2(naveFrame.uz,naveFrame.ux)+p.a}
function runCamera(){
 const r=sprintRun,p=runPoint(r.progress),[u,d]=runOffset(p,r.x*laneWidth);
 // On the stairs both libraries are in view, as when walking them.
 const flight=r.way.stairs.findIndex(([a,b])=>r.progress>a-2&&r.progress<b+2);
 wrightRide=flight<0?null:{run:true,up:!!flight};
 inBass=flight>=0||r.progress>r.way.stairs[0][1]&&r.progress<r.way.stairs[1][0];indoorFloor=p.h;
 [player.x,player.z]=naveXY(u,d);
 player.a=runAngle(p);
 // The camera follows the route itself a few steps behind, so it never meets a wall. It
 // trails a lane change slightly instead of moving with it.
 const back=runSample(r.way.back,r.progress),c=runPoint(r.progress-back),[m,n]=runOffset(c,r.cx*laneWidth),aim=runPoint(r.progress+.8),[i,j]=runOffset(aim,r.cx*laneWidth);
 r.back=back;
 const [x,z]=naveXY(m,n),level=blend(p.h,c.h,.25),shut=1-(back-1.5)/(runArm-1.5);
 heading=yaw=runAngle({a:Math.atan2(i-m,j-n)});
 pitch=look=Math.atan2(p.h+1.2-level-2.15,back)*blend(1.07,.7,shut);
 cam=[x,level+2.15+.22*r.h-.3*r.slide,z]
}
function runTick(dt){
 const r=sprintRun;if(menu||r.done)return;
 if(r.pause>0){
  const wait=Math.min(dt,r.pause);r.pause-=wait;dt-=wait;player.s=stride=0;
  if(dt<=0)return
 }
 if(r.caught){
  // A moment to see the guard's hand land before the card opens.
  r.caught+=dt;r.elapsed+=dt;r.v*=Math.exp(-dt*6);player.s=r.v;stride=Math.min(1,r.v);
  r.progress=Math.min(r.length,r.progress+dt*r.v);runCamera();
  if(r.caught>1.5){r.done=true;runPanel()}
  return
 }
 // Advance exactly to each collision plane. A late input on a slow frame
 // must not retroactively change which lane the runner occupied.
 const next=r.rows.find(o=>!o.passed);
 const speed=r.v;
 const step=Math.min(dt,next?(next.at-r.progress)/speed:dt);
 if(step<dt-1e-8){
  runTick(step);runTick(dt-step);return
 }
 r.elapsed+=dt;r.slow=Math.max(0,r.slow-dt);r.rush=Math.max(0,r.rush-dt);r.seen=Math.max(0,r.seen-dt);
 player.s=speed;
 r.progress=Math.min(r.length,r.progress+dt*player.s);
 // Ease between speeds for corners, hits and the sugar rush.
 const pace=r.stage.speed*(r.slow>0 ? .5 : r.rush>0 ? 1.2 : 1);
 r.v+=(Math.min(pace,runSample(r.way.cap,r.progress+r.v*.15))-r.v)*(1-Math.exp(-dt*7));
 r.kick+=((r.rush>0?1:0)-r.kick)*(1-Math.exp(-dt*6));
 if(r.up){
  r.air+=dt;r.h=Math.max(0,hopHeight(r.air));
  if(r.air>=runAir){r.up=false;r.h=0;if(r.again){r.again=false;runJump()}}
 }
 r.duck=Math.max(0,r.duck-dt);
 r.slide+=((r.duck>.1?1:0)-r.slide)*(1-Math.exp(-dt*19));
 // Critically damped lane change, exact for any frame length.
 const pull=17,gap=r.x-r.lane,drive=r.vx+pull*gap,fade=Math.exp(-pull*dt);
 r.x=r.lane+(gap+drive*dt)*fade;r.vx=(r.vx-pull*drive*dt)*fade;
 r.cx+=(r.x-r.cx)*(1-Math.exp(-dt*9));
 stride=1;phase+=dt*Math.min(23,player.s*2.55);
 for(const c of r.sweets){
  if(c.at>r.progress)break;
  if(c.done)continue;
  c.done=true;
  const body=r.duck>0?.35:.8+r.h;
  if(r.rush>0||Math.abs(r.x-c.lane)*Math.max(...r.way.sides.map(l=>runSample(l,c.at)))<=.55*laneWidth&&Math.abs(body-c.h)<.52)runTreat(c)
 }
 for(const row of r.rows)if(!row.passed&&r.progress+1e-7>=row.at){
  row.passed=true;row.when=r.elapsed;
  const clear=row.kind==='jump'?r.h>.33:row.kind==='duck'?r.duck>0:Math.abs(r.x-row.lane)<=.5;
  if(clear||r.rush>0){
   if(!clear){row.smash=true;crashSound(6)}
   r.score++;r.streak++;r.best=Math.max(r.best,r.streak);
   if(++r.calm>=4&&r.lead<3){r.lead++;r.calm=0;toast('The guard is falling behind',800)}
   else if(r.streak===5||r.streak===10)toast(r.streak+' in a row!',670)
  }else{
   row.hit=true;r.hits++;r.streak=r.calm=0;r.slow=.62;r.lead--;r.seen=1.3;crashSound(5);
   if(r.lead<=0){r.caught=.001;toast('Caught!',1400);break}
   toast(r.lead===1?'The guard is right behind you!':'The guard is catching up!',900)
  }
 }
 r.tosses=r.tosses.filter(o=>r.elapsed-o.when<1.1);
 runCamera();
 if(next?.passed)runHUD();
 if(r.progress>=r.length&&!r.caught){
  r.done=true;r.stars=1+(r.hits===0)+(r.candy>=r.sweets.length*.7);
  runScores[r.level]=Math.max(Math.round(10*r.score/r.rows.length),runScores[r.level]);
  runStars[r.level]=Math.max(r.stars,runStars[r.level]);
  try{localStorage['sterlingDodge'+r.level]=runScores[r.level];localStorage['sterlingStars'+r.level]=runStars[r.level]}catch{}
  runPanel()
 }
}
const runSugar=18;
// Every candy goes to somebody studying nearby, who throws their hands up.
function runTreat(c){
 const r=sprintRun;r.candy++;c.got=true;
 if(r.rush<=0&&++r.sugar>=runSugar){r.sugar=0;r.rush=4;toast('Sugar rush!',1100);ambientMix?.cheer?.()}
 ambientMix?.ding?.(r.candy%8);
 let pick=null,far=9;
 for(const o of r.crowd){if(o.fed||o.away)continue;const d=Math.hypot(o.m.x-player.x,o.m.z-player.z);if(d<far){far=d;pick=o}}
 if(pick){pick.fed=true;pick.when=r.elapsed;r.tosses.push({x:player.x,z:player.z,m:pick.m,when:r.elapsed,n:c.n})}
}
function runCrowd(m){return runningNave()?sprintRun.crowd.find(o=>o.m===m):null}
function runHUD(){
 const r=sprintRun;
 $('modeStatus').hidden=false;$('modeStatus').textContent='Level '+(r.level+1)+'/5 · Dodged '+r.score+'/'+r.rows.length+' · Candy '+r.candy+' · Pause';
 $('goal').hidden=false;
 const row=r.rows.find(o=>!o.passed),close=row&&row.at-r.progress<r.stage.speed*2.4;
 runSideNames.forEach((name,i)=>{
  const button=$('lane'+name);
  button.classList.toggle('gap',!!close&&row.kind==='gap'&&row.lane===i-1);
  button.setAttribute('aria-pressed',String(r.lane===i-1))
 });
 $('runJump').classList.toggle('gap',!!close&&row.kind==='jump');$('runDuck').classList.toggle('gap',!!close&&row.kind==='duck');
 $('sugarMeter').value=r.rush>0?r.rush/4:r.sugar/runSugar;
 $('goal').textContent=r.caught?'Caught!':r.pause>0?'The guard has seen you · Run in '+Math.ceil(r.pause):r.rush>0?'Sugar rush! Smash through everything':!row?'The main hall is just ahead':!close?'Follow the candy':row.kind==='jump'?'↑ Jump':row.kind==='duck'?'↓ Slide':r.lane===row.lane?'Stay in this lane':r.lane<row.lane?'Move right →':'← Move left';
 $('tags').innerHTML=''
}
const treatColors=[[.93,.19,.23],[.17,.55,.93],[.98,.73,.16],[.35,.76,.35],[.83,.35,.85]];
function runWrapped(x,y,z,n,a,size=1){
 const c=treatColors[n%5],s=Math.sin(a),k=Math.cos(a);
 cube(x,y-.055*size,z,.13*size,.13*size,.11*size,13,shade(c,1.25),a+.78);
 for(const e of [-1,1])cube(x+e*.12*size*k,y-.045*size,z+e*.12*size*s,.07*size,.02,.09*size,13,shade(c,1.6),a)
}
// The runner, drawn upright, mid-jump, sliding feet first or stumbling.
function runRunner(){
 const r=sprintRun,a=player.a,from=batch.length,floor=floorUnder(player),still=r.slide>.3;
 player.v=r.up?5*(1-2*r.air/runAir):0;
 person(player.x,player.z,a,phase,false,colors[hood],skins[skin],hairs[hair],still?.25:stride,r.h,false,null,true,{runner:true,woman:womanAvatar,pack:false,j:hood});
 player.v=0;
 const f=[Math.sin(a),-Math.cos(a)],tip=.17*Math.sin(r.slow*15)*r.slow/.62;
 if(r.slide>.01)rotateFall(from,player.x,floor+.12,player.z,...f,-1.08*r.slide);
 else if(tip)rotateFall(from,player.x,floor,player.z,...f,tip+.24*r.slow);
 const bank=clamp(r.vx*.035,-.2,.2);
 if(Math.abs(bank)>.004)rotateFall(from,player.x,floor,player.z,Math.cos(a),Math.sin(a),bank)
}
// The guard comes into view beside the runner after a hit and when close to a catch.
function runGuard(){
 const r=sprintRun;if(!(r.seen>0||r.lead<=1)||r.back<2.7||r.progress<3)return;
 const k=r.caught?runEase(r.caught/.5):0,gap=blend(r.lead===1?1.15:1.5,.62,k),side=r.x>.1?-1:1,p=runPoint(r.progress-gap);
 const [u,d]=runOffset(p,clamp(r.x+side*blend(.95,.35,k),-1,1)*laneWidth),[x,z]=naveXY(u,d),a=runAngle(p),reach=.42+.12*k;
 person(x,z,a,phase*.93+1,false,[.09,.12,.19],skins[2],hairs[0],r.caught?Math.min(1,r.v):1,p.h-ground(x,z),false,{run:true,pack:false,look:guardLook,hands:[[-.2,1.18,.3],[-side*.16,1.34,reach]]});
}
function runDraw(){
 const r=sprintRun,here=floorUnder(player);
 const red=[.93,.18,.11],blue=[.12,.3,.59],cream=[1,.91,.71],gold=[1.1,.72,.12];
 drawCast();runGuard();
 for(const c of r.sweets){
  const ahead=c.at-r.progress;
  if(c.done||ahead<0||r.progress<=c.from||ahead>r.stage.speed*2.6+4)continue;
  const p=runPoint(c.at),[u,d]=runOffset(p,c.lane*laneWidth),[x,z]=naveXY(u,d);if(Math.abs(p.h-here)>3)continue;
  runWrapped(x,p.h+c.h+.05*Math.sin(r.elapsed*5+c.n),z,c.n,r.elapsed*2.6+c.n,1.25)
 }
 for(const o of r.tosses){
  const t=(r.elapsed-o.when)/1.1,h=(o.m.y??here)+1.25;
  runWrapped(blend(o.x,o.m.x,t),blend(here+1.3,h,t)+3.2*t*(1-t),blend(o.z,o.m.z,t),o.n,t*14)
 }
 // Show later rows too, except where another leg of the route passes them.
 const next=r.rows.find(o=>!o.passed);
 for(const o of r.rows){
  const since=o.passed?r.elapsed-o.when:0,loose=o.hit||o.smash;
  if(o.passed?since>(loose?.95:.68)||!loose&&r.progress-o.at>3:o!==next&&r.progress<=o.from||o.at-r.progress>45)continue;
  const p=runPoint(o.at),a=runAngle(p),turn=[p.x,p.y],Y=p.h;if(Math.abs(Y-here)>2)continue;
  // Struck pieces scatter forward and fall.
  let piece=0;
  const put=(at,side,h,w,l,t,col,out=0)=>{
   let up=h,spin=a;
   if(loose){const n=piece++,k=since*(o.smash?1.5:.8);side+=((n*7)%5-2||1)*1.5*k;up=Math.max(.02,h+(2.4+(n*3)%4*.8)*k-5.2*since*since);out+=(2.2+(n*5)%3)*k;spin+=((n%5)-2)*k*2.4}
   const [u,v]=naveXY(at[0]+side*p.right+out*p.forward,at[1]-side*p.forward+out*p.right);
   // Nothing may fly across the picture.
   if(loose&&Math.hypot(u-cam[0],v-cam[2])<2.1)return;
   cube(u,Y+up,v,w,l,t,13,col,spin)
  };
  if(o.kind==='jump'){
   // A line of toppled book stacks, knee high, right across the way.
   for(let i=0;i<7;i++){const s=-1.26+i*.42,t=(i*5+o.at|0)%3;
    for(let j=0;j<3;j++)put(turn,s+.03*((i+j)%3-1),.02+j*.105,.37,.3+.04*((i+j)%2),.095,[red,blue,cream,[.18,.42,.27]][(i+j*2+t)%4],.03*((i*j)%3-1))}
   for(let i=0;i<9;i++)put(turn,-1.28+i*.32,.012,.17,.09,.012,gold,-.42);
   continue
  }
  if(o.kind==='duck'){
   // A banner strung between two stands, at chest height.
   const w=[runSample(r.way.sides[0],o.at),runSample(r.way.sides[1],o.at)].map(n=>n+.42);
   for(const [i,s] of [[0,-1],[1,1]]){put(turn,s*w[i],0,.07,.07,1.9,[.55,.36,.12]);put(turn,s*w[i],0,.36,.36,.05,[.42,.27,.1])}
   const wide=w[0]+w[1],mid=(w[1]-w[0])/2;
   for(let i=0;i<10;i++)put(turn,mid-wide/2+(i+.5)*wide/10,1.12,wide/10+.004,.05,.12,i%2?ink:gold);
   for(let i=0;i<6;i++)put(turn,mid-wide/2+(i+.5)*wide/6,1.24+.02*Math.sin(r.elapsed*3+i),wide/6+.004,.035,.54,[.06,.16,.36]);
   for(const h of [1.33,1.65])put(turn,mid,h,wide*.96,.045,.04,cream);
   for(let i=0;i<9;i++)put(turn,-1.2+i*.3,.012,.05,.42,.012,gold,-.35);
   continue
  }
  const roll=o.roll&&!o.passed?1-runEase((2-(o.at-r.progress)/r.stage.speed)/.85):0;
  const [x,d]=runOffset(p,o.lane*laneWidth),cart=runOffset(p,blend(o.cart,o.lane,roll)*laneWidth),boxes=runOffset(p,o.boxes*laneWidth);
  // The open lane has two small floor chevrons. Both other lanes are solid.
  for(const f of [-.7,-.22])for(const sign of [-1,1]){
   const [u,v]=naveXY(x+sign*.15*p.right+f*p.forward,d-sign*.15*p.forward+f*p.right);
   cube(u,Y+.115,v,.11,.46,.035,13,[.37,1.55,.97],a-sign*.88)
  }
  const block=(c,side,h,w,l,t,col)=>put(c?cart:boxes,side*.72,h,w*.72,l*.84,t,col);
  for(let j=0;j<3;j++){
   const h=.22+j*.44,w=1-j*.12;
   block(false,0,h,w,.72,.43, j===1?[.58,.33,.16]:[.75,.52,.28]);
   block(false,0,h,.12,.735,.44,cream);
   block(false,-.22,h,.2,.74,.1,red)
  }
  for(const sign of [-1,1]){
   block(true,sign*.39,.1,.06,.54,1.02,blue);
   block(true,sign*.3,.045,.14,.3,.13,ink)
  }
  for(const t of [.21,.64,1.04])block(true,0,t,.82,.61,.055,blue);
  for(let j=0;j<7;j++)block(true,-.3+j*.1,.7,.09,.38,.23+.04*(j%3),j%2?red:cream)
 }
 if(r.back>=1.15)runRunner()
}
