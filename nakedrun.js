// The five stages connect end to end, starting and finishing on High Street.
// Waypoints use Sterling's (u,d) floor plan. Obstacles are measured along
// the route, so two passes down the same aisle have distinct targets.
const runStages=[
 {name:'Nave & Starr',speed:4.8,targets:[8,19.5,40.5,58.5,71.5,89.5,99.5,125.5,135.5,155.5],
  path:[[0,9.5],[0,38.1],[-15.6,38.1],[-17.1,39.2],[-23.1,39.2],[-23.9,40],[-23.9,62.5],[-23.15,63.25],[-17.25,63.25],[-16.5,62.5],[-16.5,41.5],[-15.7,40.5],[-12.5,40.5],[-10.45,39],[-10.45,34.4],[-9.4,33],[-9.4,12.25],[-8,10.5],[-7.6,9],[-7.6,4.2],[-9,3],[-19,3]]},
 {name:'Franke & Stacks',speed:7.2,targets:[10,40,63,87,116,138,156,182,236,251],
  path:[[-19,3],[-33,3],[-32.5,5.5],[-31.5,6],[-30,8],[-30.5,10.5],[-30,9.5],[-30.5,6.75],[-31.5,6.25],[-33,4.25],[-33,3],[-16.5,3],[-16.5,-4],[-20.75,-1.25],[-38.75,-1.75],[-39,-3.5],[-39,-2],[-36.75,-1.25],[-18.75,-1.75],[-16.5,-4],[-16.25,1.25],[-13.5,2.75],[-7.85,3],[-7.85,11],[-9.2,12],[-9.5,33.5],[-10.45,34.4],[-10.45,43.75],[-9.4,45.5],[-7.5,45.5],[-6.45,46.75],[-6.4,48.75],[-4.75,49.75],[2,50],[2,68],[2,55],[4.5,51.25],[6.5,50],[6.75,47.75],[7,47.5],[6.5,44],[5.25,42],[4.5,41.75],[0,39],[0,11],[2.8,8.5],[3.2,7],[4.8,5.7],[7.3,5.2],[8,3.7],[9.75,3]]},
 {name:'Linonia to Archives',speed:10,targets:[15,30.5,68.5,84.4,118,136,153,180,216,244],
  path:[[9.75,3],[17,2.75],[20.25,0],[28.75,-2.75],[31,-6.25],[40,-6.5],[42,-7.5],[44,-7.5],[44.6,-6.75],[44.6,-3],[45,-2.25],[47.75,-2.5],[48,-3.25],[48,-5],[48,-2.75],[47.25,-2],[45.25,-2],[44.5,-3],[44.5,-6.75],[44,-7.5],[42,-7.5],[40,-6.5],[31,-6.25],[27.25,-1.25],[18,0.75],[15.25,3],[9.75,3],[10,8.25],[18,8.4],[31.5,10.5],[33.6,14],[33.6,28],[31,30.8],[17,31.2],[15.8,32.4],[16,36.5],[17.5,37.75],[41,37.75],[41,31],[44.25,30.25],[44.75,30],[47.25,30.25],[48,31],[48,4],[48,29],[46.5,34],[45,35.5],[45,37.75]]},
 {name:'Wall Street express',speed:13.8,targets:[12.7,38,59,77,97,118,140,160,178,196],
  path:[[45,37.75],[47,38.05],[52.4,38.05],[54.25,39.7],[54.25,45.2],[52.5,46.9],[49.5,46.9],[48.3,45.3],[46.5,44],[45.25,44],[45.25,52],[54,53],[45.25,52],[45.25,68],[33,68],[32.5,70.5],[31.75,71],[30.25,72.5],[30.75,77.5],[33,79],[-20,79],[33,79],[30.25,76.75],[30.75,71.75],[31.5,71.25],[33,69.75],[33,68]]},
 {name:'Gilmore to High Street',speed:18,targets:[18,30,50,64,81,120,133,151,170,216],
  path:[[33,68],[44.5,67.25],[45.25,65.5],[45.5,45],[47.5,42.5],[47.5,38.75],[45.25,37.8],[18,37.8],[16.15,40.4],[16.15,54],[17.5,55.3],[23,55.3],[24.5,57],[24.5,66.5],[23,68],[17.5,68],[16.15,66.5],[16.15,44],[21,44.75],[37,44.75],[19.25,44.75],[16.15,43],[15,41.5],[13,41.5],[10.5,38.5],[0,38.5],[0,8.6]]},
];
let sprintRun=null,runNext=0;
const runScores=runStages.map((_,i)=>{
 try{return clamp(Number(localStorage['sterlingDodge'+i])||0,0,10)}catch{return 0}
});
function runningNave(){return sessionKind==='run'}
function runPanel(preview=false){
 const r=preview?null:sprintRun,done=r?.done,won=done&&r.score>=8,final=won&&r.level===4;
 // Earlier runs retain stage access, with separate records for dodging.
 const locked=runScores.findIndex((n,i)=>{
  try{return n<8&&!(Number(localStorage['sterlingRelay'+i])>=8)}catch{return n<8}
 });
 const next=r?(won?(r.level+1)%5:r.level):Math.max(0,locked);
 const title=final?'Finals saved!':won?'Level cleared':done?'Try that leg again':r?'Run paused':'Sterling Naked Run';
 panel('runCard',title,
 '<div class="scoreBoard">'+(r?'Level '+(r.level+1)+' · '+r.score+'/10':'5 levels · 50 dodges')+'<span>Best · '+runScores.reduce((a,b)=>a+b,0)+'/50</span></div>'+
 (done?'<p>'+r.hits+' collisions · Best streak '+r.best+'  · '+r.elapsed.toFixed(1)+' seconds. '+(final?'All five levels cleared. The librarians are pretending they saw nothing.':won?'Next up · '+runStages[next].name+'.':'Dodge eight of ten obstacles to advance.')+'</p>':
 '<p>Dodge the book carts and stacks of moving boxes. Clear eight of ten gaps to advance. Each level gets faster.</p><p>Follow the green gap. Tap a lane to go there or use the arrows to move one lane. Hits break your streak and slow you down. Turns are automatic.</p><div class="row">Change lanes <span>A / D · ← / → · Tap</span></div>')+
 (!r?runStages.map((s,i)=>'<button class="stamp" id="leg'+i+'" '+(locked>=0&&i>locked?'disabled':'')+'><b>'+(i+1)+' · '+s.name+'</b><small>'+s.speed+' m/s · '+(locked>=0&&i>locked?'Locked':'Best '+runScores[i]+'/10')+'</small></button>').join(''):'')+
 '<footer><button id="runHome">Game modes</button>'+(r&&!done?'<button id="runResume">Resume</button>':'')+(won&&!final?'<button id="runRetry">Replay</button>':'')+'<button class="primary" id="runGo">'+(final?'Run again':won?'Level '+(next+1):r?'Retry level':next?'Continue · '+(next+1):'Start run')+'</button></footer>');
 const launch=i=>{runNext=i;beginSession('run')};
 $('runHome').onclick=titleScreen;
 if(r&&!done)$('runResume').onclick=closePanel;
 if(won&&!final)$('runRetry').onclick=()=>launch(r.level);
 if(!r)runStages.forEach((_,i)=>{if(locked<0||i<=locked)$('leg'+i).onclick=()=>launch(i)});
 $('runGo').onclick=()=>launch(next)
}
$('runPlay').onclick=()=>runPanel(true);
function newRun(){
 const level=runNext,stage=runStages[level],segments=[];
 runNext=0;
 let length=0,last=0;
 for(let i=1;i<stage.path.length;i++){
  const [x,y]=stage.path[i-1],[u,d]=stage.path[i],a=Math.atan2(u-x,d-y);
  const start=length;length+=Math.hypot(u-x,d-y);
  const prev=segments.at(-1)?.a??a;
  const turn=Math.atan2(Math.sin(a-prev),Math.cos(a-prev));
  segments.push({start,end:length,x,y,a:prev+turn,turn})
 }
 const rows=stage.targets.map(at=>{
  const lane=last===0?(Math.random()<.5?-1:1):level>1&&Math.random()<.48?-last:0;
  last=lane;
  const blocked=[-1,0,1].filter(n=>n!==lane);
  if(Math.random()<.5)blocked.reverse();
  return {lane,at,cart:blocked[0],boxes:blocked[1],passed:false}
 });
 sprintRun={level,stage,segments,length,rows,v:stage.speed*.5,vx:0,cx:0,progress:0,elapsed:0,score:0,streak:0,best:0,hits:0,lane:0,x:0,pause:2.5,slow:0,done:false};
 runSurvey();
 $('hud').classList.add('nakedRun');
 runCamera()
}
function runLane(n){
 if(!runningNave()||menu||!sprintRun||sprintRun.done)return;
 sprintRun.lane=clamp(sprintRun.lane+n,-1,1);runHUD()
}
// Touch acts on press. Keyboard and assistive clicks have no pointer press.
function bindRunButton(id,move){
 const b=$(id);
 b.onpointerdown=e=>{if(e.button===0){e.preventDefault();move()}};
 b.onclick=e=>{if(!e?.detail)move()}
}
bindRunButton('runLeft',()=>runLane(-1));bindRunButton('runRight',()=>runLane(1));
const runSideNames=['Left','Center','Right'];
runSideNames.forEach((name,i)=>bindRunButton('lane'+name,()=>runLane(i-1-(sprintRun?.lane||0))));
const laneWidth=.90;
function runFree(x,y){
 const world=naveXY(x,y),[t,w]=gilAlong(x,y);
 return bassPass(...world)>=0&&!(t>-.5&&t<gilStair.run+.5&&Math.abs(w)<gilStair.half+.5)&&navePass(...world)>0
}
// Everything the camera follows is a smooth function of distance. Corners are
// rounded, and wall clearances are surveyed once per level, so nothing
// has to be corrected from one frame to the next.
const surveyStep=.25,runArm=3.4;
const runEase=f=>{f=clamp(f,0,1);return f*f*(3-2*f)};
function runPoint(at){
 const {segments,length,stage}=sprintRun;
 at=clamp(at,0,length);
 let i=segments.findIndex(p=>at<=p.end);if(i<0)i=segments.length-1;
 const p=segments[i],t=at-p.start,after=segments[i+1];
 let x=p.x+t*Math.sin(p.a),y=p.y+t*Math.cos(p.a);
 const corner=t<(p.r||0)?p:after&&p.end-at<after.r?after:null;
 if(corner){
  const from=segments[segments.indexOf(corner)-1],r=corner.r,k=(at-corner.start+r)/(2*r),u=(1-k)*(1-k)*r,v=k*k*r;
  x=corner.x-u*Math.sin(from.a)+v*Math.sin(corner.a);y=corner.y-u*Math.cos(from.a)+v*Math.cos(corner.a)
 }
 // The runner turns close to the corner. The camera starts sooner and
 // swings for longer, more so on the faster levels.
 const near=2.2,wide=clamp(stage.speed*.27,2.4,4.6);
 let a=p.a,view=p.a,bend=0,slow=0;
 for(const q of segments){
  const d=at-q.start;
  if(!q.turn||Math.abs(d)>=wide*1.7)continue;
  const passed=q.start<=p.start?1:0,size=Math.abs(q.turn);
  a+=q.turn*(runEase(.5+d/near/2)-passed);
  view+=q.turn*(runEase(.5+d/wide/2)-passed);
  bend=Math.max(bend,size*runEase(1-Math.abs(d)/near));
  slow=Math.max(slow,size*runEase(1-Math.abs(d)/wide/1.7))
 }
 return {at,x,y,a,view,turn:bend,slow,forward:Math.sin(a),right:Math.cos(a)}
}
function runSample(list,at){
 const i=clamp(at/surveyStep,0,list.length-1),j=Math.min(list.length-1,Math.floor(i)+1),k=Math.floor(i);
 return blend(list[k],list[j],i-k)
}
// Clearances for the fixed routes come from runclear.js. Run node
// run-clear.cjs again after changing a route or the Sterling floor plan.
const runMarks='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
function runDecode(text,max){return Array.from(text,c=>runMarks.indexOf(c)/63*max)}
function runSurvey(){
 const r=sprintRun,data=runClear[r.level];
 r.segments.forEach((q,i)=>q.r=data.corners[i]);
 r.sides=[runDecode(data.left,laneWidth),runDecode(data.right,laneWidth)];
 r.room=runDecode(data.room,runArm);
 // Show a row early only when the route does not pass it on another leg.
 const points=Array.from({length:Math.ceil(r.length)},(_,i)=>runPoint(i));
 for(const o of r.rows){
  const p=runPoint(o.at);o.from=0;
  for(let i=Math.floor(o.at-3);i>=0;i--)if(Math.hypot(points[i].x-p.x,points[i].y-p.y)<2.3){o.from=i;break}
 }
}
function runOffset(p,side){
 const w=Math.sign(side)*Math.min(Math.abs(side),laneWidth)/laneWidth*runSample(sprintRun.sides[side<0?0:1],p.at);
 return [p.x+p.right*w,p.y-p.forward*w]
}
function runAngle(p){return Math.atan2(naveFrame.uz,naveFrame.ux)+p.a}
function runCamera(){
 const r=sprintRun,p=runPoint(r.progress),[u,d]=runOffset(p,r.x*laneWidth);
 [player.x,player.z]=naveXY(u,d);
 player.a=runAngle(p);heading=yaw=player.a+p.view-p.a;
 // The camera trails a lane change slightly instead of moving with it.
 const [m,n]=runOffset(p,r.cx*laneWidth);
 const back=runSample(r.room,r.progress);
 r.back=back;
 const [x,z]=naveXY(m-Math.sin(p.view)*back,n-Math.cos(p.view)*back);
 pitch=look=-.09-.16*back/runArm;
 cam=[x,naveFrame.Y+2.15,z];
 r.bend=p.slow
}
function runTick(dt){
 const r=sprintRun;if(menu||r.done)return;
 if(r.pause>0){
  const wait=Math.min(dt,r.pause);r.pause-=wait;dt-=wait;player.s=stride=0;
  if(dt<=0)return
 }
 // Advance exactly to each collision plane. A late input on a slow frame
 // must not retroactively change which lane the runner occupied.
 const next=r.rows.find(o=>!o.passed);
 const speed=r.v;
 const step=Math.min(dt,next?(next.at-r.progress)/speed:dt);
 if(step<dt-1e-8){
  runTick(step);runTick(dt-step);return
 }
 r.elapsed+=dt;r.slow=Math.max(0,r.slow-dt);
 player.s=speed;
 r.progress=Math.min(r.length,r.progress+dt*player.s);
 // Ease between speeds for corners and hits.
 const pace=r.stage.speed*(r.slow>0 ? .5 : 1)*clamp(1-r.bend*.27,.36,1);
 r.v+=(pace-r.v)*(1-Math.exp(-dt*7));
 // Critically damped lane change, exact for any frame length.
 const pull=17,gap=r.x-r.lane,drive=r.vx+pull*gap,fade=Math.exp(-pull*dt);
 r.x=r.lane+(gap+drive*dt)*fade;r.vx=(r.vx-pull*drive*dt)*fade;
 r.cx+=(r.x-r.cx)*(1-Math.exp(-dt*9));
 stride=1;phase+=dt*Math.min(23,player.s*2.55);
 for(const row of r.rows)if(!row.passed&&r.progress+1e-7>=row.at){
  row.passed=true;row.when=r.elapsed;
  if(Math.abs(r.x-row.lane)<=.5){
   r.score++;r.streak++;r.best=Math.max(r.best,r.streak);
   if(r.streak===3||r.streak===5||r.streak===10)toast(r.streak===10?'Perfect run!':r.streak+' in a row!',670)
  }else{
   row.hit=true;r.hits++;r.streak=0;r.slow=.78;crashSound(5);
   toast(Math.abs(r.x-row.cart)<=.5?'Clipped a cart!':'Straight into the boxes!',700)
  }
 }
 runCamera();
 if(next?.passed)runHUD();
 if(r.progress>=r.length){
  r.done=true;runScores[r.level]=Math.max(r.score,runScores[r.level]);
  try{localStorage['sterlingDodge'+r.level]=runScores[r.level]}catch{}
  runPanel()
 }
}
function runHUD(){
 const r=sprintRun;
 $('modeStatus').hidden=false;$('modeStatus').textContent='Level '+(r.level+1)+'/5 · Dodged '+r.score+'/10 · Pause';
 $('goal').hidden=false;
 const row=r.rows.find(o=>!o.passed),sides=runSideNames;
 sides.forEach((name,i)=>{
  const button=$('lane'+name);
  button.classList.toggle('gap',row?.lane===i-1);
  button.setAttribute('aria-pressed',String(r.lane===i-1))
 });
 $('goal').textContent=r.pause>0?'Start in '+Math.ceil(r.pause)+' · Open '+sides[row.lane+1]:!row?(r.level===4?'Finish at High Street':'Finish line'):'Open '+sides[row.lane+1]+' · '+(r.lane===row.lane?'Stay':r.lane<row.lane?'Move →':'← Move')+' · '+Math.ceil(row.at-r.progress)+' m';
 $('tags').innerHTML=''
}
function runDraw(){
 const r=sprintRun,Y=naveFrame.Y;
 const red=[.93,.18,.11],blue=[.12,.3,.59],cream=[1,.91,.71];
 // Keep the line of sight to each gate clear. Other runners used to
 // run through the carts and occupy the only safe lane.
 // Show later rows too, except where another leg of the route passes them.
 const next=r.rows.find(o=>!o.passed);
 for(const [i,o] of r.rows.entries()){
  if(o.passed?r.elapsed-o.when>.68||r.progress-o.at>3:o!==next&&r.progress<=o.from||o.at-r.progress>45)continue;
  const p=runPoint(o.at),a=runAngle(p);
  const [x,d]=runOffset(p,o.lane*laneWidth),[k,b]=runOffset(p,o.cart*laneWidth);
  const [m,n]=runOffset(p,o.boxes*laneWidth);
  const wobble=o.hit?Math.sin((r.elapsed-o.when)*12)*.12:0;
  // The open lane has two small floor chevrons. Both other lanes are solid.
  for(const f of [-.7,-.22])for(const sign of [-1,1]){
   const [u,v]=naveXY(x+sign*.15*p.right+f*p.forward,d-sign*.15*p.forward+f*p.right);
   cube(u,Y+.115,v,.11,.46,.035,13,[.37,1.55,.97],a-sign*.88)
  }
  function block(cart,side,h,w,l,t,col){
   side=side*.72+wobble*h;
   const [u,v]=naveXY((cart?k:m)+side*p.right,(cart?b:n)-side*p.forward);
   cube(u,Y+h,v,w*.72,l*.84,t,13,col,a)
  }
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
}
