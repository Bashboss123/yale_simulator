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
function circuitMenu(){
 leaveDuo();
 const pb=circuitBest();
 panel('circuitMenu','Campus Circuit','<p>Race from Elm Street up Hillhouse Avenue to Science Hill, then back down Prospect. Barriers line the whole course and yellow arrows mark the bends. Clipping a barrier costs speed. Hold Shift while steering to drift, then release to regain grip.</p>'+
 '<button class="raceOption" id="soloLap"><b>Time trial</b><small>Beat '+raceLimit+' s'+(pb?' · Best '+raceTime(pb):'')+'</small></button>'+
 '<button class="raceOption" id="cpuLap"><b>Race AI</b><small>Two rivals</small></button>'+
 '<button class="raceOption" id="peerLap"><b>Multiplayer</b><small>Private · 2 drivers</small></button>'+
 '<p>W / ↑ accelerates. Steer with A / D or ← / →. Hold S / ↓ to brake and reverse. Space boosts under throttle. R resets your car.</p><footer><button id="circuitBack">Back to Games</button></footer>');
 $('soloLap').onclick=()=>circuitStart('solo');
 $('cpuLap').onclick=()=>circuitStart('cpu');
 $('peerLap').onclick=()=>duoLobby('',true);
 $('circuitBack').onclick=closePanel
}
$('circuitPlay').onclick=circuitMenu;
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
 return {offset,id,paint,m:0,s:0,boost:100,drift:0,drifting:false,finish:0,roll:0}
}
function circuitStart(kind,d=null){
 if(d)duo=null;
 beginSession('circuit');
 const me=circuitCar(kind==='peer'?(d.host?-1.4:1.4):0,0,[.045,.38,.96]);
 const others=kind==='solo'?[]:[circuitCar(kind==='peer'?-me.offset:-2.45,2,[.94,.19,.075])];
 if(kind==='cpu')others.push(circuitCar(2.45,3,[1,.69,.06]));
 circuit={...buildCircuit(),kind,me,others,elapsed:-3,over:false,send:0};
 for(const car of [me,...others])Object.assign(car,circuit.pose(0,car.offset),{steer:0,slip:0});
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
 Object.assign(c,r.pose(c.m),{s:0,offset:0,slip:0,steer:0,boost:0,empty:true});
 c.track=null;c.drifting=false;
 circuitCamera()
}
function circuitAdvance(r,c,dt,bot){
 if(c.finish)return;
 let boost=false,brake=false;
 if(bot){
  const bend=Math.abs(Math.sin(r.pose(c.m+22).a-r.pose(c.m-3).a));
  const goal=(19.5-c.id*.94)*(1-.51*bend);
  c.brake=c.s>goal;c.s+=clamp(goal-c.s,-dt*11,dt*6);
  c.m+=c.s*dt;Object.assign(c,r.pose(c.m,c.offset))
 }else{
  const throttle=pressed('KeyW')||pressed('ArrowUp');
  brake=!!(pressed('KeyS')||pressed('ArrowDown'));
  const steer=(pressed('KeyD')||pressed('ArrowRight'))-(pressed('KeyA')||pressed('ArrowLeft'));
  const slide=!!(pressed('ShiftLeft')||pressed('ShiftRight'))&&c.s>6&&!brake;
  boost=throttle&&!slide&&!brake&&!c.empty&&!!pressed('Space');
  c.boost=clamp(c.boost+dt*(boost?-22:7),0,100);
  if(c.boost<=0)c.empty=true;
  if(c.boost>=25)c.empty=false;
  c.brake=brake;
  const accel=brake?(c.s>0?-15:-4.3):throttle?(c.s<0?13:boost?12:8.6):0;
  c.s=clamp(c.s+accel*dt,-7,34);
  c.s-=Math.sign(c.s)*Math.min(Math.abs(c.s),dt*(.51+.009*c.s*c.s+(throttle||brake?0:1.35)));
  // Bicycle steering model with speed-sensitive lock, limited lateral
  // grip and damped side slip. No track tangent is fed into the heading.
  const speed=Math.abs(c.s),lock=.56/(1+speed*speed*.0038);
  c.steer+=clamp(steer-c.steer,-dt*5.8,dt*5.8);
  const turn=c.s*Math.tan(lock*c.steer)/2.68;
  // Rear grip breaks under handbrake. The chassis rotates ahead of
  // the direction of travel until countersteer or restored grip catches it.
  const grip=(slide?22:13.6)/(speed+.5);
  const yawRate=clamp(turn*(slide?1.36:1),-grip,grip);
  c.a+=yawRate*dt;
  const targetSlip=slide?clamp(yawRate*.42,-.63,.63):clamp(turn-yawRate,-1,1)*.11;
  c.slip+=(targetSlip-c.slip)*(1-Math.exp(-dt*(slide?4.4:7.5)));
  if(slide)c.s*=Math.exp(-dt*(.12+.32*Math.abs(c.slip)));
  const course=c.a-c.slip;
  c.x+=dt*Math.sin(course)*c.s;c.z-=dt*Math.cos(course)*c.s;
  let road=r.locate(c.x,c.z,c.m);
  c.wall=road.d>raceEdge;
  if(c.wall){
   // Slide along the barrier. Lose speed for the angle of the hit and
   // turn the nose most of the way back to the road.
   const side=road.offset<0?-1:1,hold=raceEdge/road.d;
   const lane=Math.atan2(side*road.v,side*road.u),forward=Math.cos(course-lane)*(c.s<0?-1:1)>-.35;
   const into=Math.max(0,Math.sin(course-lane)*side*Math.sign(c.s||1));
   c.x-=road.u*(1-hold);c.z-=road.v*(1-hold);
   if(into>.3&&Math.abs(c.s)>7&&!(r.elapsed-c.thud<.5)){c.thud=r.elapsed;crashSound(3+Math.min(6,Math.abs(c.s)*into*.4))}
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
  if(c.drifting)c.drift+=Math.abs(c.s)*dt;
  recordTracks(c)
 }
 if(c.m>=r.len){
  c.finish=r.elapsed-Math.min(dt,(c.m-r.len)/Math.max(.01,Math.abs(c.s)));c.s=0;c.m=r.len
 }
}
function circuitStep(dt){
 const r=circuit;if(menu||r.over)return;
 const dt0=dt;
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
  circuitAdvance(r,r.me,h,false);
  if(r.kind==='cpu')for(const c of r.others)circuitAdvance(r,c,h,true);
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
 $('raceStreet').textContent=r.marks.filter(x=>x.m<=Math.max(0,c.m)).at(-1).name+' · '+Math.ceil(r.len-c.m)+' m';
 $('raceSpeed').textContent=(c.s<0?'R ':'')+Math.round(Math.abs(c.s)*3.6)+' km/h';
 const context=$('trackMap').getContext('2d');
 context.clearRect(0,0,170,146);
 const {tx,tz}=r;
 context.lineWidth=6;context.strokeStyle='#c2dcfa';context.beginPath();
 for(const p of r.map)context.lineTo(tx(p.x),tz(p.z));
 context.closePath();context.stroke();
 const summit=r.pose(r.marks.find(p=>p.name==='Science Hill').m);
 context.fillStyle='#6cf0cd';context.fillRect(tx(summit.x)-3,tz(summit.z)-3,6,6);
 for(const car of [...r.others,c]){
  context.fillStyle=car===c?'#ffdb79':'#ff6444';context.beginPath();context.arc(tx(car.x),tz(car.z),5,0,2*PI);context.fill()
 }
 const look=r.pose(c.m+clamp(Math.abs(c.s)*2,15,49)),now=r.pose(c.m);
 const turn=Math.atan2(Math.sin(look.a-now.a),Math.cos(look.a-now.a));
 const advice=Math.cos(c.a-now.a)<-.24?'Wrong way':Math.abs(turn)>.56?(turn>0?'Right ↱':'↰ Left'):'';
 $('raceDistance').value=c.m/r.len;$('turbo').textContent=(c.empty?'Refill ':'Boost ')+Math.ceil(c.boost)+'%';
 $('raceCue').textContent=!Number.isFinite(t)?'Syncing…':t<0?Math.ceil(-t):t<.65?'GO!':c.finish?'Waiting for rival':c.drifting?'Drift · '+Math.floor(c.drift)+' m':advice
}
function circuitEnd(reason){
 const r=circuit,c=r.me;
 if(r.over)return;
 r.over=true;
 const ok=c.finish&&c.finish<=raceLimit,record=r.kind==='solo'&&ok&&(!circuitBest()||c.finish<circuitBest());
 if(record)try{localStorage.yaleCircuitHill=c.finish}catch{}
 const rank=circuitRank(r);
 const title=reason||(r.kind==='solo'?(ok?record?'Personal best':'Lap complete':'Time’s up'):r.kind==='peer'&&Math.abs(c.finish-r.others[0].finish)<.001?'Dead heat':rank===1?'You won!':rank===2?'Second place':'Third place');
 panel('circuitMenu',title,'<div class="scoreBoard">'+(c.finish?raceTime(c.finish):Math.floor(c.m)+' m')+'<span>'+Math.floor(c.drift)+' m drifted</span></div>'+
 (r.kind==='peer'&&!reason?'<p>Rival time · '+raceTime(r.others[0].finish)+'</p>':'')+
 '<footer><button id="lapBack">Games</button><button class="primary" id="lapAgain">'+(r.kind==='peer'?'New room':'Race again')+'</button></footer>');
 $('lapBack').onclick=titleScreen;
 $('lapAgain').onclick=()=>{if(r.kind==='peer'){titleScreen();duoLobby('',true)}else circuitStart(r.kind)}
}
function circuitPause(){
 if(circuit.kind==='peer')return titleScreen();
 panel('circuitMenu','Race paused','<p>Steer with A / D, accelerate with W, brake or reverse with S. Hold Shift in a turn to drift. Hold Space with W to boost. R puts you back on track.</p><footer><button id="lapExit">Games</button><button id="lapReset">Restart</button><button class="primary" id="lapResume">Resume</button></footer>');
 $('lapExit').onclick=titleScreen;$('lapReset').onclick=()=>circuitStart(circuit.kind);$('lapResume').onclick=closePanel
}
$('racePause').onclick=circuitPause;
$('raceReset').onclick=recoverCircuit;
for(const [id,key] of [['leftWheel','KeyA'],['rightWheel','KeyD'],['slowCar','KeyS'],['driftCar','ShiftLeft'],['turbo','Space'],['gasCar','KeyW']]){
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
 drawCarBody(c,0);
 if(c.s>24&&keys.Space&&!c.drifting&&!c.empty)for(const s of [-1,1])box(c,.22,.7,.1,.32,cyan,s*.58,-2.34)
}
