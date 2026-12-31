// Out via Hillhouse, across Sachem and back down Prospect.
let circuit=null;
const raceLimit=185;
// Distance from the road's center to the barrier face, and to the car's
// center when its side touches.
const raceWall=5.45,raceEdge=4.5;
// Corners of the race course, on the traffic graph.
const serviceNodes=[[161.8,-31.2,'Old Campus',.39],[202.7,-8.3,'Cross Campus',.77],[244.4,-83.5],[280.3,-147,'Woolsey Hall',.58],[329,-236.3],[326.4,-256.8],[326.3,-275.1],[336.9,-327.5],[358.1,-430.6],[370.5,-488.5],[385.8,-485],[492.2,-456.1],[510.3,-517.4],[530.6,-585.9,'Peabody Museum',.85],[565.5,-707.6],[526.7,-717.6,'Science Hill',.59],[435.7,-743.2],[426.2,-744.5,'Ingalls Rink',.16],[406,-644.1],[370.5,-488.5],[358.1,-430.6],[336.9,-327.5],[326.3,-275.1],[326.4,-256.8,'Beinecke',.67],[194.6,-330.5],[106.4,-344.2],[73.5,-355.4],[44.8,-369.6],[25.7,-382.5],[12.5,-393.4],[.5,-405.3],[-22.6,-427.6],[-44,-438.4],[-66.1,-443.8,'Payne Whitney',.55],[-84.3,-443.4],[-100,-438.7],[-154.8,-413.5],[-207.4,-389.2],[-227,-385.8],[-255.4,-386.4],[-259.1,-371.1],[-259,-365],[-251,-344.6],[-221,-310.7],[-185.7,-271.1],[-158.3,-239.9],[-149.8,-230.1],[-122.7,-196.9],[-116.2,-188.5],[-103.9,-177.7],[-94.3,-170.2],[-73.6,-159.7],[-58.3,-152.3],[-44.5,-144.9,'Broadway',.17],[63.2,-85,'Harkness',.36]];
function raceTime(s){return Math.max(0,s).toFixed(2)+' s'}
function circuitBest(){
 try{return Number(localStorage.yaleCircuitHill)||0}catch{return 0}
}
// The menu and pause screen teach the same race-only controls.
function raceGuide(){
 return '<div class="raceGuide">'+[
  ['W / ↑','Gas'],['S / ↓','Brake'],['Space','Boost'],
  ['A D / ← →','Steer'],['Shift','Drift'],['R','Reset']
 ].map(([key,label])=>'<span><kbd>'+key+'</kbd>'+label+'</span>').join('')+'</div>'+
 '<p>Hold Boost to accelerate. Brake overrides it. Keep braking at a stop to reverse. Boost recharges as you drive and unlocks at 25% after running out.</p>'+
 '<p>Hold Drift while turning. Straighten out after 13 feet without a hit to refill boost. Longer slides earn more.</p>'
}
function circuitMenu(){
 leaveDuo();
 const pb=circuitBest();
 panel('circuitMenu','Campus Circuit','<p>Elm Street to Science Hill and back. Watch for red braking cues before tight turns.</p>'+raceGuide()+
 '<button class="raceOption" id="soloLap"><b>Time trial</b><small>Beat '+raceLimit+' s'+(pb?' · Best '+raceTime(pb):'')+'</small></button>'+
 '<button class="raceOption" id="cpuLap"><b>Race AI</b><small>Two rivals</small></button>'+
 '<button class="raceOption" id="peerLap"><b>Multiplayer</b><small>Private · 2 drivers</small></button>'+
 '<footer><button id="circuitBack">Not now</button></footer>');
 $('soloLap').onclick=()=>circuitStart('solo');
 $('cpuLap').onclick=()=>circuitStart('cpu');
 $('peerLap').onclick=()=>duoLobby('',true);
 $('circuitBack').onclick=closePanel
}
function buildCircuit(){
 const pts=[],marks=[],nodes=[...serviceNodes.slice(53),...serviceNodes.slice(0,6),[417.4,-206.5],...serviceNodes.slice(11,53)];
 let len=0;
 function add(x,z){
  if(pts.length)len+=Math.hypot(pts.at(-1).x-x,pts.at(-1).z-z);
  pts.push({x,z,m:len})
 }
 const roads=nodes.map(([x,z])=>campusXY(x,z));
 const streets={0:'Elm Street',2:'Old Campus',3:'College Street',5:'Woolsey Hall',7:'Grove Street',8:'Hillhouse Avenue',11:'Peabody Museum',12:'Science Hill',15:'Prospect Street',20:'Beinecke',21:'Grove Street',24:'Tower Parkway',31:'Payne Whitney',37:'Broadway',50:'Elm Street'};
 roads.forEach((p,i)=>{
  const edge=q=>{const f=Math.min(.46,16/dist(p,q));return p.map((v,j)=>blend(v,q[j],f))};
  const a=edge(roads[(i+roads.length-1)%roads.length]),b=edge(roads[(i+1)%roads.length]);
  for(let k=0;k<=10;k++){
   const t=k/10,u=1-t;
   add(...p.map((v,j)=>a[j]*u*u+2*v*u*t+b[j]*t*t));
   if(k===0&&streets[i])marks.push({m:len,name:streets[i]})
  }
 });
 add(pts[0].x,pts[0].z);
 function point(m){
  m=(m%len+len)%len;
  let l=0,h=pts.length-1;
  while(h-l>1){let mid=(h+l)>>1;if(pts[mid].m<=m)l=mid;else h=mid}
  const a=pts[l],b=pts[h],t=(m-a.m)/(b.m-a.m);
  return [blend(a.x,b.x,t),blend(a.z,b.z,t)]
 }
 function pose(m,offset=0){
  const [x,z]=point(m),[u,v]=point(m-3),[w,t]=point(m+3);
  const a=Math.atan2(w-u,v-t);
  return {x:x+Math.cos(a)*offset,z:z+Math.sin(a)*offset,a}
 }
 // Project world coordinates onto the nearby road only. Unwrap the
 // timing line so reversing over the start never finishes a lap.
 function locate(x,z,progress){
  let best=Infinity,result;
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i];
   const shift=Math.round((progress-(a.m+b.m)*.5)/len)*len;
   if(a.m+shift>progress+12||b.m+shift<progress-12)continue;
   const dx=b.x-a.x,dz=b.z-a.z,L=b.m-a.m;
   if(L<.0001)continue;
   const f=clamp(((x-a.x)*dx+(z-a.z)*dz)/(L*L),0,1);
   const u=x-a.x-f*dx,v=z-a.z-f*dz,d=u*u+v*v;
   if(d<best){
    best=d;result={m:a.m+shift+f*L,offset:(v*dx-u*dz)/L,nx:-dz/L,nz:dx/L,u,v,d:Math.sqrt(d)}
   }
  }
  return result
 }
 return {len,pose,marks,locate}
}
function circuitCar(offset,id,paint){
 return {offset,id,paint,m:0,s:0,boost:100,boosting:false,reverseHold:0,drift:0,drifting:false,slideMeters:0,bestSlide:0,finish:0,roll:0}
}
function circuitStart(kind,d=null){
 if(d)duo=null;
 beginSession('circuit');
 const me=circuitCar(kind==='peer'?(d.host?-1.4:1.4):0,0,[.045,.38,.96]);
 const others=kind==='solo'?[]:[circuitCar(kind==='peer'?-me.offset:-2.45,2,[.94,.19,.075])];
 if(kind==='cpu')others.push(circuitCar(2.45,3,[1,.69,.06]));
 circuit={...buildCircuit(),kind,me,others,elapsed:-3,over:false,send:0};
 for(const car of [me,...others])Object.assign(car,circuit.pose(0,car.offset),{steer:0,slip:0});
 circuit.checks=circuit.marks.filter(m=>m.name==='Science Hill'||m.name==='Payne Whitney');
 circuit.splits=[];circuit.turns=raceTurns(circuit);
 if(kind==='solo')try{
  const best=JSON.parse(localStorage.yaleCircuitSplits);
  if(best.time===circuitBest()&&Array.isArray(best.splits)&&best.splits.length===circuit.checks.length&&
   best.splits.every((v,i)=>Number.isFinite(v)&&v>(best.splits[i-1]||0)&&v<best.time))circuit.reference=best.splits
 }catch{}
 tireMarks.length=0;circuit.walls=buildBarriers(circuit);
 circuit.map=Array.from({length:321},(_,i)=>circuit.pose(circuit.len*i/320));
 const xs=circuit.map.map(p=>p.x),zs=circuit.map.map(p=>p.z);
 const x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs);
 const scale=Math.min(146/(x1-x0),122/(z1-z0));
 circuit.tx=x=>85+(x-(x0+x1)/2)*scale;
 circuit.tz=z=>73+(z-(z0+z1)/2)*scale;
 if(d){duo=d;d.live=true;circuit.elapsed=-Infinity;circuit.lastPacket=performance.now()}
 $('raceUI').hidden=false;$('hud').classList.add('circuit');
 $('racePause').textContent=d?'Leave':'Pause';
 circuitCamera();circuitHUD()
}
// Both sides as rows of joined posts. Inside a tight bend the offset line
// folds over itself, so those posts are left out.
function buildBarriers(r){
 const n=Math.round(r.len/4),gap=r.len/n;
 const rows=[-1,1].map(side=>Array.from({length:n},(_,i)=>{
  const m=i*gap,p=r.pose(m,side*raceWall),q=r.pose(m,side*(raceWall+.42)),near=r.locate(p.x,p.z,m);
  const turn=r.pose(m+14).a-r.pose(m-14).a,bend=Math.atan2(Math.sin(turn),Math.cos(turn));
  return {x:p.x,z:p.z,y:ground(p.x,p.z),u:q.x,v:q.z,open:near.d>raceWall-.12,arrow:bend*side< -.45}
 }));
 return {n,gap,rows}
}
function drawBarriers(r,m0){
 const {n,gap,rows}=r.walls,blue=[.05,.2,.62],pale=[1.12,1.12,1.06],rail=[.12,1.17,1.58],gold=[1.5,1.08,.1],ink=[.03,.03,.04];
 const at=(p,h)=>[p.x,p.y+h,p.z],back=(p,h)=>[p.u,p.y+h,p.v];
 for(let k=Math.floor((m0-14)/gap);k<(m0+150)/gap;k++)for(let j=0;j<2;j++){
  const row=rows[j],i=(k%n+n)%n,a=row[i],b=row[(i+1)%n];
  if(!a.open||!b.open||Math.hypot(a.x-b.x,a.z-b.z)>8)continue;
  // Order each face so that it points at the road.
  const [p,q]=j?[a,b]:[b,a],face=(l,h,col)=>quad(at(p,l),at(q,l),at(q,h),at(p,h),13,col);
  face(-.15,.62,i%2?blue:pale);face(.62,.84,rail);
  quad(at(p,.84),at(q,.84),back(q,.84),back(p,.84),13,i%2?blue:pale);
  if(!a.arrow||!b.arrow)continue;
  // Arrow boards stand on the outside of a bend and point around it.
  face(.95,2.05,gold);
  const dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz),nx=(p.x-p.u)/.42*.05,nz=(p.z-p.v)/.42*.05,dir=j?1:-1;
  const spot=(f,h)=>[p.x+dx*f+nx,blend(p.y,q.y,f)+h,p.z+dz*f+nz];
  for(const c of L>2.6?[.3,.72]:[.5]){
   const w=.42/L*dir,t=.36/L*dir;
   for(const [l,h] of [[1.05,1.5],[1.95,1.5]]){
    const s=[spot(c-w,l),spot(c-w+t,l),spot(c+w*.4+t,h),spot(c+w*.4,h)];
    quad(...((h>l)===(dir>0)?s:s.reverse()),13,ink)
   }
  }
 }
}
function circuitCamera(dt=0){
 const r=circuit,c=r.me;
 const arm=7.2+Math.abs(c.s)*.065;
 // Follow the car's heading and height with a short lag. Steering inputs and
 // bumps in the ground no longer move the picture directly.
 const target=c.a-c.slip*.67,floor=ground(c.x,c.z);
 if(!dt||!r.view)r.view={a:target,y:floor};
 r.view.a+=Math.atan2(Math.sin(target-r.view.a),Math.cos(target-r.view.a))*(1-Math.exp(-dt*8));
 r.view.y+=(floor-r.view.y)*(1-Math.exp(-dt*7));
 const viewAngle=r.view.a;
 const x=c.x-Math.sin(viewAngle)*arm,z=c.z+Math.cos(viewAngle)*arm;
 cam=[x,Math.max(r.view.y+3.57,ground(x,z)+2.2),z];
 yaw=heading=viewAngle;pitch=-.222;
 Object.assign(player,{x:c.x,z:c.z,a:c.a,s:c.s})
}
function recoverCircuit(){
 const r=circuit,c=r?.me;
 if(!c||c.finish||r.elapsed<0||menu)return;
 c.m=Math.max(0,c.m-5);
 Object.assign(c,r.pose(c.m),{s:0,offset:0,slip:0,sideV:0,spinV:0,steer:0,wheel:0,bank:0,dive:0,boost:0,empty:true});
 c.track=null;c.drifting=c.boosting=c.brake=false;c.slideMeters=c.reverseHold=0;r.reward=null;
 circuitCamera()
}
function circuitAdvance(r,c,dt,bot){
 if(c.finish)return;
 let boost=false,brake=false;
 if(bot){
  const bend=Math.abs(Math.sin(r.pose(c.m+22).a-r.pose(c.m-3).a));
  const goal=(19.5-c.id*.94)*(1-.51*bend);
  c.brake=c.s>goal;c.s+=clamp(goal-c.s,-dt*11,dt*6);
  c.lane??=c.offset;
  dampImpact(c,dt);
  c.twist=clamp(((c.twist||0)+c.spinV*dt)*Math.exp(-dt*2.9),-.42,.42);
  c.offset=clamp(c.offset+dt*(c.sideV+clamp(c.lane-c.offset,-1,1)),-raceEdge,raceEdge);
  c.m+=c.s*dt;Object.assign(c,r.pose(c.m,c.offset));c.a+=c.twist
 }else{
  const turbo=!!pressed('Space');
  const throttle=pressed('KeyW')||pressed('ArrowUp')||turbo;
  brake=!!(pressed('KeyS')||pressed('ArrowDown'));
  const steer=(pressed('KeyD')||pressed('ArrowRight'))-(pressed('KeyA')||pressed('ArrowLeft'));
  const slide=!!(pressed('ShiftLeft')||pressed('ShiftRight'))&&c.s>6&&!brake&&(!!steer||Math.abs(c.slip)>.13);
  // A single thumb can boost. Braking, backing up and sliding never burn charge.
  boost=c.boosting=turbo&&!slide&&!brake&&!c.empty&&c.s>=0;
  chargeRaceCar(c,dt*(boost?-22:7));
  c.brake=brake;
  // Pause at zero so feathering the brake never unexpectedly backs the car up.
  c.reverseHold=brake&&c.s<=0?c.reverseHold+dt:0;
  if(brake&&c.s>0)c.s=Math.max(0,c.s-15*roadGrip()*dt);
  else if(brake){if(c.s<0||c.reverseHold>=.35)c.s=Math.max(-7,c.s-4.3*dt)}
  else if(throttle)c.s=Math.min(34,c.s+dt*(c.s<0?13:boost?12:8.6));
  c.s-=Math.sign(c.s)*Math.min(Math.abs(c.s),dt*(.51+.009*c.s*c.s+(throttle||brake?0:1.35)));
  // Bicycle steering model with speed-sensitive lock, limited lateral
  // grip and damped side slip. No track tangent is fed into the heading.
  const yawRate=chassis(c,steer,c.s,dt,slide,brake,true);
  dampImpact(c,dt);c.steer=c.wheel;c.a+=(yawRate+c.spinV)*dt;
  if(slide)c.s*=Math.exp(-dt*(.12+.32*Math.abs(c.slip)));
  const course=c.a-c.slip;
  c.x+=dt*(Math.sin(course)*c.s+Math.cos(c.a)*c.sideV);c.z+=dt*(-Math.cos(course)*c.s+Math.sin(c.a)*c.sideV);
  let road=r.locate(c.x,c.z,c.m);
  c.wall=road.d>raceEdge;
  if(c.wall){
   // Slide along the barrier. Lose speed for the angle of the hit and
   // turn the nose most of the way back to the road.
   const side=road.offset<0?-1:1,hold=raceEdge/road.d;
   const lane=Math.atan2(side*road.v,side*road.u),forward=Math.cos(course-lane)*(c.s<0?-1:1)>-.35;
   const into=Math.max(0,Math.sin(course-lane)*side*Math.sign(c.s||1));
   c.x-=road.u*(1-hold);c.z-=road.v*(1-hold);
   if(into>.3&&Math.abs(c.s)>7&&!(r.elapsed-c.thud<.5)){c.thud=r.elapsed;crashSound(3+Math.min(6,Math.abs(c.s)*into*.4));const bow=into>.6;markCar(c,side*.75,Math.sign(c.s)*1.7,bow?0:side*(Math.cos(c.a-lane)>0?1:-1),bow?Math.sign(c.s):0,Math.abs(c.s)*into)}
   if(into>.07&&Math.abs(c.s)>.5){
    const along=lane+(forward===(c.s>=0)?0:PI)+side*.07*(forward===(c.s>=0)?1:-1);
    const off=Math.atan2(Math.sin(along-course),Math.cos(along-course));
    c.a+=off*(1-Math.exp(-dt*8))
   }
   c.s*=Math.exp(-dt*(.7+7*into));
   road=r.locate(c.x,c.z,road.m)
  }
  c.m=road.m;c.offset=road.offset;
  if(c.m< -14)Object.assign(c,r.pose(-14),{m:-14,s:0,offset:0,slip:0});
  c.drifting=slide&&Math.abs(c.slip)>.14&&!c.wall;
  if(c.drifting){c.drift+=c.s*dt;c.slideMeters+=c.s*dt}
  recordTracks(c)
 }
 if(c.m>=r.len){
  c.boosting=false;c.finish=r.elapsed-Math.min(dt,(c.m-r.len)/Math.max(.01,Math.abs(c.s)));c.s=0;c.m=r.len
 }
}
function chargeRaceCar(c,amount){
 c.boost=clamp(c.boost+amount,0,100);
 if(c.boost<=0){c.empty=true;c.boosting=false}
 if(c.boost>=25)c.empty=false
}
function raceBonuses(r,previous,dt){
 const c=r.me,next=r.checks[r.splits.length];
 if(next&&previous<next.m&&c.m>=next.m){
  const split=r.elapsed-dt*(c.m-next.m)/(c.m-previous);
  r.splits.push(split);r.splitUntil=r.elapsed+2.8
 }
 if(!c.slideMeters)return;
 if(c.wall||c.s<0||Math.cos(c.a-r.pose(c.m).a)<.1){c.slideMeters=0;return}
 // Only bank a drift once the rear wheels have regained grip.
 if(c.drifting||Math.abs(c.slip)>.1)return;
 const m=c.slideMeters;c.slideMeters=0;
 if(m<4)return;
 c.bestSlide=Math.max(c.bestSlide,m);
 const before=c.boost;
 chargeRaceCar(c,m>=18?45:m>=10?30:15);
 r.reward={until:r.elapsed+1.55,m:Math.floor(m),gain:Math.round(c.boost-before)}
}
function circuitStep(dt){
 const r=circuit;if(menu||r.over)return;
 const dt0=dt;stepDamage(dt);
 const now=performance.now();
 if(r.kind==='peer'){
  if(now-r.lastPacket>15000)return circuitLost();
  if(!r.start)return;
  const target=(now-r.start)/1000;
  if(target<0){r.elapsed=target;return}
  dt=Math.max(0,target-Math.max(0,r.elapsed));r.elapsed=Math.max(0,r.elapsed);
  if(dt>3)return circuitLost()
 }
 while(dt>1e-8){
  const h=Math.min(dt,1/60,r.elapsed<0?-r.elapsed:Infinity);dt-=h;r.elapsed+=h;
  if(r.elapsed<=0)continue;
  const previous=r.me.m,finished=r.me.finish;
  circuitAdvance(r,r.me,h,false);
  if(r.kind==='cpu'){for(const c of r.others)circuitAdvance(r,c,h,true);raceContacts(r)}
  if(!finished)raceBonuses(r,previous,h);
  if(r.me.finish&&r.kind!=='peer')break;
  if(r.kind==='solo'&&r.elapsed>=raceLimit)break
 }
 if(r.kind==='peer'){
  const other=r.others[0],me=r.me;
  if(!other.finish&&r.packet){
   const age=clamp((now-r.packet.when)/1000,0,.18);
   other.m=clamp(r.packet.m+age*r.packet.speed,-14,r.len);
   const p=r.packet;
   other.x=p.x+Math.sin(p.a-p.slip)*age*p.speed;other.z=p.z-Math.cos(p.a-p.slip)*age*p.speed;
   other.a=p.a;other.slip=p.slip;other.s=p.speed;
   if(p!==other.lastPaint){
    if(other.lastPaint&&Math.abs(other.lastPaint.m-p.m)>4)other.track=null;
    recordTracks(other);other.lastPaint=p
   }
   other.offset=blend(other.offset,r.packet.offset,.56)
  }
  if(now>=r.send||me.finish&&!r.sentFinish){
   duoSend(duo,['lap',me.m,me.offset,me.s,me.finish,me.x,me.z,me.a,me.slip]);r.send=now+50;
   if(me.finish)r.sentFinish=true
  }
 }
 circuitCamera(dt0);
 if(r.kind==='solo'&&(r.me.finish||r.elapsed>=raceLimit))return circuitEnd();
 if(r.kind==='cpu'&&r.me.finish)return circuitEnd();
 if(r.kind==='peer'&&r.me.finish&&r.others[0].finish)return circuitEnd()
}
function circuitRank(r){
 const c=r.me;
 return 1+r.others.filter(o=>c.finish?(o.finish&&o.finish<c.finish):o.m>c.m).length
}
function circuitHUD(){
 const r=circuit,c=r.me,t=r.elapsed;
 $('raceClock').textContent=raceTime(r.kind==='solo'?Math.min(raceLimit,raceLimit-t):Math.max(0,c.finish||t));
 $('racePlace').textContent=r.kind==='solo'?'Time trial':r.kind==='peer'&&!c.finish&&Math.abs(c.m-r.others[0].m)<.65?'Even':'Pos '+circuitRank(r)+' / '+(1+r.others.length);
 $('raceStreet').textContent=r.marks.filter(x=>x.m<=Math.max(0,c.m)).at(-1).name+' · '+farText(r.len-c.m);
 $('raceSpeed').textContent=(c.s<0?'R ':'')+mph(c.s)+' mph';
 const context=$('trackMap').getContext('2d');
 context.clearRect(0,0,170,146);
 const {tx,tz}=r;
 context.lineWidth=6;context.strokeStyle='#c2dcfa';context.beginPath();
 for(const p of r.map)context.lineTo(tx(p.x),tz(p.z));
 context.closePath();context.stroke();
 for(const [i,mark] of r.checks.entries()){
  const p=r.pose(mark.m);context.fillStyle=i<r.splits.length?'#3b7384':'#6cf0cd';
  context.fillRect(tx(p.x)-3,tz(p.z)-3,6,6)
 }
 for(const car of [...r.others,c]){
  context.fillStyle=car===c?'#ffdb79':'#ff6444';context.beginPath();context.arc(tx(car.x),tz(car.z),5,0,2*PI);context.fill()
 }
 const wrong=Math.cos(c.a-r.pose(c.m).a)<-.24;
 const flag=!Number.isFinite(t)?'Syncing…':t<0?Math.ceil(-t):t<.65?'GO!':c.finish?'Waiting for rival':wrong?'Wrong way':'';
 $('raceCue').textContent=flag;
 $('raceDistance').value=clamp(c.m/r.len,0,1);
 raceControls(c);
 const turn=!flag&&r.turns.find(k=>k.m>c.m-4&&k.m-c.m<clamp(2.55*c.s,25,92));
 const cue=$('nextCorner');
 cue.hidden=!turn;
 if(turn){
  const gap=Math.max(0,turn.m-c.m),grip=roadGrip(),target=turn.speed*Math.sqrt(grip);
  const slow=c.s>target+1&&gap<(c.s*c.s-target*target)/(26*grip)+.63*c.s+7;
  cue.classList.toggle('slow',slow);
  cue.textContent=(slow?'Brake · ':'')+(turn.right?'Right ↱':'↰ Left')+(gap>9?' · '+10*Math.round(feet(gap)/10)+' ft':'')
 }
 const reward=r.reward,i=r.splits.length-1;
 const note=c.slideMeters?'Drift · '+Math.floor(feet(c.slideMeters))+' ft'+(c.slideMeters>=4?' · Straighten to collect':''):
  reward&&t<reward.until?'Clean drift · '+Math.floor(feet(reward.m))+' ft · '+(reward.gain?'+'+reward.gain+'% boost':'Boost full'):
  t<r.splitUntil?r.checks[i].name+' · '+raceTime(r.splits[i])+splitDelta(r,i):'';
 $('raceNote').hidden=!note||!!flag;
 $('raceNote').textContent=note
}
function splitDelta(r,i){
 if(!r.reference)return '';
 const delta=Math.round((r.splits[i]-r.reference[i])*100)/100;
 return delta===0?' · Even with best':' · '+raceTime(Math.abs(delta))+(delta<0?' ahead':' behind')
}
// Take the strongest change in heading per bend. Look ahead far enough
// to brake on a wet road, without calling a second turn through the first.
function raceTurns(r){
 const turns=[];
 for(let m=12;m<r.len-12;m+=3){
  const a=r.pose(m+12).a-r.pose(m-12).a,angle=Math.atan2(Math.sin(a),Math.cos(a)),size=Math.abs(angle);
  if(size<.53)continue;
  const last=turns.at(-1),right=angle>0;
  if(last&&last.right===right&&m-last.end<18){
   last.end=m;
   if(last.size>=size)continue;
   turns.pop()
  }
  turns.push({m,end:m,right,size,speed:clamp(Math.sqrt(237/size),10,21)})
 }
 return turns
}
function raceControls(c){
 for(const [id,key,alt] of raceInputs){
  const held=!!(pressed(key)||alt&&pressed(alt));
  $(id).classList.toggle('held',held)
 }
 const pct=Math.ceil(c.boost);
 $('boostFill').style.width=pct+'%';
 $('turbo').classList.toggle('charging',!!c.empty);
 $('turbo').classList.toggle('firing',c.boosting);
 $('boostLabel').textContent=c.empty?'Refill '+Math.floor(c.boost)+'/25':(c.boosting?'Boosting ':'Boost ')+pct+'%';
 $('brakeLabel').textContent=c.s<-.01?'Reverse':c.reverseHold?'Hold to reverse':'Brake'
}
function circuitEnd(reason){
 const r=circuit,c=r.me;
 if(r.over)return;
 r.over=true;
 const ok=c.finish&&c.finish<=raceLimit,record=r.kind==='solo'&&ok&&(!circuitBest()||c.finish<circuitBest());
 if(record)try{
  localStorage.yaleCircuitHill=c.finish;
  localStorage.yaleCircuitSplits=JSON.stringify({time:c.finish,splits:r.splits})
 }catch{}
 const rank=circuitRank(r);
 const title=reason||(r.kind==='solo'?(ok?record?'Personal best':'Lap complete':'Time’s up'):r.kind==='peer'&&Math.abs(c.finish-r.others[0].finish)<.001?'Dead heat':rank===1?'You won!':rank===2?'Second place':'Third place');
 panel('circuitMenu',title,'<div class="scoreBoard">'+(c.finish?raceTime(c.finish):farText(c.m))+'<span>'+Math.floor(feet(c.drift))+' ft drifted</span></div>'+
 (c.bestSlide?'<p>Best clean drift · '+Math.floor(feet(c.bestSlide))+' ft</p>':'')+
 r.splits.map((s,i)=>'<div class="raceSplit"><span>'+r.checks[i].name+'</span><strong>'+raceTime(s)+'</strong>'+splitDelta(r,i)+'</div>').join('')+
 (r.kind==='peer'&&!reason?'<p>Rival time · '+raceTime(r.others[0].finish)+'</p>':'')+
 '<footer><button id="lapBack">Back to campus</button><button class="primary" id="lapAgain">'+(r.kind==='peer'?'New room':'Race again')+'</button></footer>');
 $('lapBack').onclick=venueLeave;
 $('lapAgain').onclick=()=>{if(r.kind==='peer'){const g=venueBack;venueLeave();venueBack=g;duoLobby('',true)}else circuitStart(r.kind)}
}
function circuitPause(){
 if(circuit.kind==='peer')return venueLeave();
 panel('circuitMenu','Race paused',raceGuide()+'<footer><button id="lapExit">Back to campus</button><button id="lapReset">Restart</button><button class="primary" id="lapResume">Resume</button></footer>');
 $('lapExit').onclick=venueLeave;$('lapReset').onclick=()=>circuitStart(circuit.kind);$('lapResume').onclick=closePanel
}
$('racePause').onclick=circuitPause;
$('raceReset').onclick=recoverCircuit;
const raceInputs=[
 ['leftWheel','KeyA','ArrowLeft'],['rightWheel','KeyD','ArrowRight'],['slowCar','KeyS','ArrowDown'],
 ['driftCar','ShiftLeft','ShiftRight'],['turbo','Space'],['gasCar','KeyW','ArrowUp']
];
for(const [id,key] of raceInputs){
 const b=$(id);
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[key]=true};
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>{keys[key]=false}
}
// Both peers run the same fixed course. Schedule green after a round trip,
// then compare elapsed finish times rather than packet arrival order.
function circuitConnect(d){
 circuitStart('peer',d);
 duoSend(d,['grid','hill'])
}
function circuitLost(){
 if(circuit&&!circuit.over)circuitEnd('Connection lost')
}
function circuitReceive(d,v){
 const r=circuit,now=performance.now();
 if(!r||r.over||r.kind!=='peer'||duo!==d)return;
 if(!r.start){
  if(v[0]==='grid'&&v[1]!=='hill')return circuitEnd('Different courses · Refresh both games');
  if(v[0]==='grid'&&d.host){r.ping=now;duoSend(d,['ping']);return}
  if(v[0]==='ping'&&!d.host){duoSend(d,['pong']);return}
  if(v[0]==='pong'&&d.host&&Number.isFinite(r.ping)){
   r.start=now+3200;duoSend(d,['green',3200-clamp((now-r.ping)/2,0,800)])
  }else if(v[0]==='green'&&!d.host&&Number.isFinite(v[1])&&v[1]>=2400&&v[1]<=3200)r.start=now+v[1];
  return
 }
 const [tag,m,offset,speed,finish,x,z,a,slip=0]=v;
 if(!Number.isFinite(slip)||Math.abs(slip)>.65)return;
 if(tag!=='lap'||![m,offset,speed,finish,x,z,a].every(Number.isFinite)||m< -14.1||m>r.len+.01||Math.abs(offset)>10.1||speed< -7.1||speed>34.1||finish<0)return;
 if(m>Math.max(0,(now-r.start)/1000+1)*34||finish&&(m<r.len-.01||finish<r.len/34||finish>(now-r.start)/1000+1))return;
 const ref=r.pose(m,offset);
 if(Math.hypot(ref.x-x,ref.z-z)>5||Math.abs(a)>1e5)return;
 r.lastPacket=now;r.packet={m,offset,speed,x,z,a,slip,when:now};
 if(finish)Object.assign(r.others[0],{m:r.len,offset,finish,x,z,a})
}
function circuitDraw(){
 const r=circuit,c=r.me;
 const black=[.046,.056,.085],whitePaint=[1.28,1.26,1.18],cyan=[.12,1.17,1.58];
 function box(p,w,d,h,b,col,side=0,forward=0){
  const cs=Math.cos(p.a),sn=Math.sin(p.a);
  cube(p.x+cs*side+sn*forward,ground(p.x,p.z)+b,p.z+sn*side-cs*forward,w,d,h,13,col,p.a)
 }
 drawTireMarks();
 drawBarriers(r,c.m);
 // Paired cyan timing posts line up with the split markers on the map.
 for(const mark of r.checks)if(mark.m>c.m-12&&mark.m<c.m+130){
  const gate=r.pose(mark.m);
  for(const side of [-5.2,5.2]){
   box(gate,.19,.23,3.8,0,cyan,side);
   for(let j=0;j<4;j++)box(gate,.52,.28,.22,2.92+j*.22,j%2?whitePaint:black,side)
  }
 }
 if(c.m<14||c.m>r.len-150){
  const p=r.pose(0);
  for(const s of [-1,1])box(p,.24,.36,5.2,0,cyan,4.95*s);
  for(let i=0;i<20;i++){
   for(let j=0;j<2;j++){
    const col=(i+j)%2?black:whitePaint;
    box(p,.5,.26,.41,4.44+j*.41,col,(i-9.5)*.5);
    box(p,.41,.41,.022,.065,col,(i-9.5)*.41,j*.41)
   }
  }
 }
 for(const o of r.others)if(Math.abs(c.m-o.m)<145&&Math.hypot(o.x-c.x,o.z-c.z)>2.3)drawCarBody(o,Math.abs(c.m-o.m));
 drawCarBody(c,0);drawDamage();
 if(c.boosting&&!c.finish&&c.s>1)for(const s of [-1,1])box(c,.22,.7,.1,.32,cyan,s*.58,-2.34)
}
