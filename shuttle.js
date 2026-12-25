// Simulated clockwise service, traced on the same directed street graph as traffic.
// Stations are on the right curb. Distances are in metres and time in game seconds.
const shuttlePath=[],shuttleStops=[],shuttleBuses=[],shuttleMiles=[];
let rideTo=null,passengerView=false;
let shuttleTrip=0,shuttleSeat=null,shuttleQueue=null,shuttleBell=false,shuttleView=0;
const shuttleDwell=6;
function shuttleReset(){shuttleSeat=shuttleQueue=rideTo=null;shuttleBell=passengerView=false}
function shuttleRiding(){return !!shuttleSeat}
const serviceNodes=[[161.8,-31.2,'Old Campus',.39],[202.7,-8.3,'Cross Campus',.77],[244.4,-83.5],[280.3,-147,'Woolsey Hall',.58],[329,-236.3],[326.4,-256.8],[326.3,-275.1],[336.9,-327.5],[358.1,-430.6],[370.5,-488.5],[385.8,-485],[492.2,-456.1],[510.3,-517.4],[530.6,-585.9,'Peabody Museum',.85],[565.5,-707.6],[526.7,-717.6,'Science Hill',.59],[435.7,-743.2],[426.2,-744.5,'Ingalls Rink',.16],[406,-644.1],[370.5,-488.5],[358.1,-430.6],[336.9,-327.5],[326.3,-275.1],[326.4,-256.8,'Beinecke',.67],[194.6,-330.5],[106.4,-344.2],[73.5,-355.4],[44.8,-369.6],[25.7,-382.5],[12.5,-393.4],[.5,-405.3],[-22.6,-427.6],[-44,-438.4],[-66.1,-443.8,'Payne Whitney',.55],[-84.3,-443.4],[-100,-438.7],[-154.8,-413.5],[-207.4,-389.2],[-227,-385.8],[-255.4,-386.4],[-259.1,-371.1],[-259,-365],[-251,-344.6],[-221,-310.7],[-185.7,-271.1],[-158.3,-239.9],[-149.8,-230.1],[-122.7,-196.9],[-116.2,-188.5],[-103.9,-177.7],[-94.3,-170.2],[-73.6,-159.7],[-58.3,-152.3],[-44.5,-144.9,'Broadway',.17],[63.2,-85,'Harkness',.36]];
function shuttleBuild(){
 shuttleReset();
 shuttlePath.length=shuttleStops.length=shuttleBuses.length=shuttleMiles.length=0;
 if(!campusActive)return;
 // Elm → College → Prospect → Trumbull → Hillhouse → Sachem → Prospect → Grove → Tower Parkway → Broadway.
 const nodes=serviceNodes;
 const edges=nodes.map(([x,z],i)=>{
  const p=campusXY(x,z),q=campusXY(...nodes[(i+1)%nodes.length]);
  return roadEdges.find(e=>dist(e.p,p)<.05&&dist(e.q,q)<.05)
 });
 if(edges.some(e=>!e))return;
 function add(p){
  const n=shuttlePath.length;
  shuttleMiles.push(n?shuttleMiles[n-1]+dist(p,shuttlePath[n-1]):0);shuttlePath.push(p)
 }
 // Round street corners with a short quadratic, preserving long straight stretches.
 edges.forEach((e,i)=>{
  const prev=edges[(i+edges.length-1)%edges.length],offset=r=>r.w*.29;
  const a=lanePoint(prev,prev.len-Math.min(9,prev.len*.36),offset(prev)),b=lanePoint(e,Math.min(9,e.len*.36),offset(e));
  const c=lanePoint(e,0,offset(e)),d=lanePoint(prev,prev.len,offset(prev));
  for(let j=0;j<=6;j++){
   const t=j/6,u=1-t;add(a.map((v,k)=>v*u*u+(c[k]+d[k])*u*t+b[k]*t*t))
  }
  const [,,name,f]=nodes[i];if(!name)return;
  add(lanePoint(e,e.len*f,offset(e)));
  let x,z;
  for(const extra of [1.2,1.8,.7,2.4]){
   [x,z]=lanePoint(e,e.len*f+2.72,e.w/2+extra);
   if(!heightAt(x,z)&&!doorBlocks(x,z,.4))break
  }
  [x,z]=clearPoint(x,z);
  shuttleStops.push({name,x,z,a:Math.atan2(e.dx,-e.dz),m:shuttleMiles.at(-1)})
 });
 add(shuttlePath[0]);shuttleTrip=0;
 for(let i=0;i<shuttleStops.length;i++){
  const s=shuttleStops[i],next=shuttleStops[(i+1)%shuttleStops.length];
  const len=next.m-s.m+(i===shuttleStops.length-1?shuttleMiles.at(-1):0);
  const travel=len/10.5+3;
  Object.assign(s,{next,len,travel,at:shuttleTrip});
  shuttleTrip+=shuttleDwell+travel
 }
 // Keep parked cars clear of the boarding bays.
 for(let i=fleet.length-1;i>=0;i--){
  const c=fleet[i];
  if(c.parked&&shuttleStops.some(s=>Math.hypot(s.x-c.x,s.z-c.z)<9))fleet.splice(i,1)
 }
 for(let i=0;i<9;i++){
  const b={t:i*shuttleTrip/9,hold:0};shuttleBuses.push(b);shuttleMove(b,0)
 }
}
function shuttlePoint(m){
 const total=shuttleMiles.at(-1);m=(m+total)%total;
 let l=0,h=shuttleMiles.length-1;
 while(h-l>1){const j=(l+h)>>1;if(shuttleMiles[j]<=m)l=j;else h=j}
 const f=(m-shuttleMiles[l])/(shuttleMiles[h]-shuttleMiles[l]);
 return shuttlePath[l].map((x,i)=>blend(x,shuttlePath[h][i],f))
}
function shuttleMove(b,dt){
 b.t=(b.t+dt)%shuttleTrip;
 let s=shuttleStops[0];for(const stop of shuttleStops)if(stop.at<=b.t)s=stop;
 const t=b.t-s.at-shuttleDwell,T=s.travel;
 b.s=clamp(Math.min(t,T-t)*3.5,0,10.5);
 b.stop=t<0?s:null;b.next=s.next;
 const m=s.m+(t<=0?0:t<3?t*t*1.75:t>T-3?s.len-(T-t)**2*1.75:(t-1.5)*10.5);
 const p=shuttlePoint(m-2.6),q=shuttlePoint(m+2.6);
 b.x=(p[0]+q[0])/2;b.z=(p[1]+q[1])/2;b.a=Math.atan2(q[0]-p[0],p[1]-q[1])
}
function shuttleETA(s){
 let eta=Infinity;
 for(const b of shuttleBuses)eta=Math.min(eta,b.stop===s?0:(s.at-b.t+shuttleTrip)%shuttleTrip+(b.hold||0));
 return Math.ceil(eta)
}
function shuttleNear(){
 if(!started||menu||mode!==0||duo?.racing||driving||sequence||player.h>.7||player.rooftop||resting||below||inBass||dorm||peal.inside||bkRide||bkUp||duel||ypd.level)return null;
 return shuttleStops.find(s=>Math.hypot(s.x-player.x,s.z-player.z)<6)||
  shuttleBuses.find(b=>b.stop&&Math.hypot(player.x-b.x,player.z-b.z)<5.7)?.stop
}
function shuttleHint(){
 const b=shuttleSeat;
 if(b&&rideTo)return 'Cancel drop-off · '+rideTo.name;
 if(b)return b.stop?'Get off · '+b.stop.name:(shuttleBell?'Cancel stop':'Request stop')+' · '+b.next.name;
 const s=shuttleNear();if(!s)return '';
 const eta=shuttleETA(s);
 return eta?(s===shuttleQueue?'Cancel wait':'Wait for shuttle')+' · '+eta+'s':'Board Yale Shuttle'
}
function shuttleExit(){
 const s=shuttleSeat.stop;
 let x=s.x,z=s.z;
 for(const d of [0,-1,1,-2,2,-3,3]){
  const u=s.x+d*Math.sin(s.a),v=s.z-d*Math.cos(s.a);
  if(!heightAt(u,v)&&!doorBlocks(u,v,.45)&&!vehicleAt(u,v)){x=u;z=v;break}
 }
 shuttleReset();resetMotion();keys={};joystick=[0,0];player.x=x;player.z=z;heading=player.a=s.a+PI*.5;look=-.13;
 refresh();toast('Yale Shuttle · '+s.name)
}
function shuttleAction(){
 if(shuttleSeat){
  if(rideTo){rideTo=null;toast('Drop-off canceled')}
  else if(shuttleSeat.stop)shuttleExit();
  else{shuttleBell=!shuttleBell;toast(shuttleBell?'Getting off at '+shuttleSeat.next.name:'Stop request canceled')}
  return true
 }
 const s=shuttleNear();if(!s)return false;
 const b=shuttleBuses.find(bus=>bus.stop===s);
 if(!b){
  shuttleQueue=shuttleQueue===s?null:s;toast(shuttleQueue?'Stay by the sign to board · '+shuttleETA(s)+'s':'Wait canceled');return true
 }
 return boardShuttle(b)
}
function boardShuttle(b){
 resetMotion();mode=0;player.h=0;trackedStop=null;player.x=b.x;player.z=b.z;player.a=b.a;
 shuttleQueue=null;shuttleSeat=b;shuttleBell=false;first=false;
 heading=shuttleView=b.a;keys={};joystick=[0,0];look=-.29;refresh();
 $('tips').hidden=true;toast('Yale Shuttle · Next up, '+b.next.name);return true
}
function shuttleTick(dt){
 if(!started||menu||!shuttleBuses.length)return;
 for(const b of shuttleBuses)shuttlePhysics(b,dt);
 if(shuttleQueue){
  if(shuttleNear()!==shuttleQueue)shuttleQueue=null;
  else if(!shuttleETA(shuttleQueue))shuttleAction()
 }
 const b=shuttleSeat;if(!b)return;
 if(b.stop&&(shuttleBell||rideTo===b.stop)){shuttleExit();return}
 player.x=b.x;player.z=b.z;player.a=b.a;
 if(passengerView){
  yaw=heading=shuttleView=b.a;pitch=-.09;
  cam=[b.x+Math.sin(b.a)*3.88,ground(b.x,b.z)+2.11,b.z-Math.cos(b.a)*3.88];return
 }
 heading+=b.a-shuttleView;shuttleView=b.a;
 const turn=heading-yaw;yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*6));
 pitch=clamp(look,-.8,-.19);
 const dx=-Math.sin(yaw),dz=Math.cos(yaw),y=ground(b.x,b.z)+1.8;
 let arm=clamp(zoom+6,8,17);
 for(let i=3;i<arm;i+=.5)if(ground(b.x+i*dx,b.z+i*dz)+heightAt(b.x+i*dx,b.z+i*dz)>y-i*Math.tan(pitch)){
  arm=Math.max(i-.5,5.6);pitch=Math.min(pitch,-.48);break
 }
 cam=[b.x+arm*dx,y-arm*Math.tan(pitch),b.z+arm*dz]
}
// Two-tone low-floor buses, glass bands, opening door leaves and a painted wordmark.
const shuttleGlyph=['101101010010010','010101111101101','100100100100111','111100110100111'];
function shuttleDraw(){
 const blue=[.025,.16,.37],sky=[.17,.57,.89],cream=[.93,.95,.94],trim=[.07,.09,.12],glass=[.105,.2,.27],amber=[1.6,.78,.18];
 for(const s of shuttleStops){
  const d=Math.hypot(cam[0]-s.x,cam[2]-s.z);if(d>95)continue;
  const y=ground(s.x,s.z),sn=Math.sin(s.a),cs=Math.cos(s.a);
  cube(s.x,y,s.z,.078,.078,2.86,13,trim,s.a);
  cube(s.x,y+1.98,s.z,.71,.112,.95,13,blue,s.a);
  cube(s.x,y+1.97,s.z,.725,.12,.095,13,sky,s.a);
  if(d<48)for(let i=0;i<15;i++)if(shuttleGlyph[0][i]==='1'){
   const r=(i%3-1)*.138;
   cube(s.x+cs*r,y+2.69-.126*Math.floor(i/3),s.z+sn*r,.14,.132,.13,13,cream,s.a)
  }
 }
 for(const b of shuttleBuses){
  if(b===shuttleSeat&&passengerView)continue;
  const d=Math.hypot(cam[0]-b.x,cam[2]-b.z);if(d>170)continue;
  const sn=Math.sin(b.a),cs=Math.cos(b.a),y=ground(b.x,b.z);
  const rise=(ground(b.x+sn*4,b.z-cs*4)-ground(b.x-sn*4,b.z+cs*4))/8;
  const pt=(r,h,f)=>[b.x+r*cs+f*sn,y+h+rise*f,b.z+r*sn-f*cs];
  const face=(a,b,c,d,col)=>quad(a,b,c,d,13,col);
  function body(w,f,l,h,col,cut=.17){
   const ring=v=>[[w-cut,f],[w,f-cut],[w,-f+cut],[w-cut,-f],[-w+cut,-f],[-w,-f+cut],[-w,f-cut],[-w+cut,f]].map(([r,u])=>pt(r,v,u));
   const a=ring(l),z=ring(h);
   for(let i=0;i<8;i++){const j=(i+1)%8;face(a[i],a[j],z[j],z[i],shade(col,[.98,.92,.84,.76,.77,.82,.94,1][i]))}
   face(z[0],z[3],z[4],z[7],col);for(const i of [0,4])face(z[i],z[i+1],z[i+2],z[i+3],col)
  }
  function side(r,h,f,w,v,col){
   face(pt(r,h,f-w/2),pt(r,h,f+w/2),pt(r,h+v,f+w/2),pt(r,h+v,f-w/2),col)
  }
  function end(f,h,r,w,v,col){
   face(pt(r-w/2,h,f),pt(r+w/2,h,f),pt(r+w/2,h+v,f),pt(r-w/2,h+v,f),col)
  }
  body(1.22,4.34,.31,1.29,blue);body(1.22,4.34,1.29,1.4,sky);
  body(1.215,4.33,1.4,2.72,glass);body(1.22,4.34,2.72,3.03,cream);
  if(d<70){
   body(.82,1.94,3.03,3.22,[.7,.74,.76]);
   end(4.339,2.35,0,2.1,.36,trim);end(4.342,.37,0,2,.16,trim);
   end(-4.343,.42,0,2,.19,trim);
   for(let i=-2;i<=2;i++)end(4.344,2.56,i*.15,.10,.065,amber);
   for(const k of [-1,1]){
    for(let i=-3;i<=3;i++)side(k*1.218,1.4,i*1.25,.078,1.32,trim);
    side(k*1.219,2.19,0,8.32,.036,trim);
    end(4.344,.86,k*.86,.31,.18,[1.65,1.52,1.31]);end(-4.345,.73,k*.86,.22,.42,b.stop||b.hold?[1.9,.16,.05]:[.82,.08,.04]);
    end(4.344,2.8,k*.84,.18,.083,amber);
    if(d<38)for(let j=0;j<4;j++)for(let i=0;i<15;i++)if(shuttleGlyph[j][i]==='1'){
     side(k*1.228,1.057-.121*Math.floor(i/3),k*((j-1.5)*.46+(i%3-1)*.111),.115,.123,cream)
    }
   }
   side(1.23,.316,3.33,1.23,2.39,trim);
   for(const k of [-1,1]){
    const f=3.33+k*(b.stop?.79:.30);
    side(1.239,.35,f,.596,2.34,blue);side(1.243,.64,f,.48,1.9,glass);
    if(b.stop)side(1.242,.39+k*.074,3.33,.98,.058,amber)
   }
  }
  for(const k of [-1,1])for(const f of [-2.76,2.25]){
   const ring=rimAngles(d<40?16:8),p=(i,w,t)=>pt(k*w,.49+ring[i][0]*t,f+ring[i][1]*t);
   for(let i=0;i<ring.length-1;i++){
    face(p(i,1.26,.48),p(i+1,1.26,.48),p(i+1,1.26,.25),p(i,1.26,.25),trim);
    face(p(i,1.26,.25),p(i+1,1.26,.25),p(i+1,1.26,0),p(i,1.26,0),cream);
    face(p(i,1.26,.48),p(i+1,1.26,.48),p(i+1,.94,.48),p(i,.94,.48),trim)
   }
  }
 }
}

// All contact checks use the painted body dimensions plus pedestrian clearance.
function insideShuttle(b,x,z,pad=.26){
 const u=x-b.x,v=z-b.z;
 if(Math.abs(u)>6||Math.abs(v)>6)return false;
 const s=Math.sin(b.a),c=Math.cos(b.a);
 return Math.abs(u*c+v*s)<1.22+pad&&Math.abs(u*s-v*c)<4.34+pad
}
function brakeShuttle(b,duration){
 b.hold=Math.max(b.hold||0,duration);b.s=0
}
function shuttlePhysics(b,dt){
 if(b.hold>0){b.hold=Math.max(0,b.hold-dt);return}
 const before=b.t,old={x:b.x,z:b.z,a:b.a};
 shuttleMove(b,dt);
 if(shuttleBuses.some(o=>deeperContact(b,b.x,b.z,b.a,o,old))||shuttleTraffic(b,old)){
  b.t=before;shuttleMove(b,0);brakeShuttle(b,.25);return
 }
 if(shuttleSeat||inMatch()||duo?.racing||sequence||mode===2||below||inBass||player.rooftop||dorm||peal.inside||player.h>3.1)return;
 if(Math.abs(player.x-b.x)>9||Math.abs(player.z-b.z)>9)return;
 if(driving){
  if(driving.wreck||!deeperContact(b,b.x,b.z,b.a,driving,old))return;
  const h=roadContact(driving,player.x,player.z,player.a,player.s,b);
  b.t=before;shuttleMove(b,0);brakeShuttle(b,.75);
  if(h){
   roadImpact(driving,b,h);driving.s=player.s
  }
  return
 }
 if(!insideShuttle(b,player.x,player.z,.29))return;
 const s=Math.sin(b.a),c=Math.cos(b.a);
 const side=(player.x-b.x)*c+(player.z-b.z)*s>=0?1:-1;
 const f=clamp((player.x-b.x)*s-(player.z-b.z)*c,-4.2,4.2);
 const speed=Math.max(Math.abs(player.s),b.s);
 b.t=before;shuttleMove(b,0);brakeShuttle(b,1.1);
 for(const sign of [side,-side]){
  const [x,z]=localXZ(b.x,b.z,b.a,sign*1.75,f);
  if(heightAt(x,z)||doorBlocks(x,z,.27)||vehicleAt(x,z,b))continue;
  player.x=x;player.z=z;break
 }
 player.s=0;crashSound(speed);toast('Shuttle braking · Watch the road',1600)
}
// Buses stay on their timetable path. Traffic yields sideways when a bus
// swings out through a junction, preserving the vehicle's actual footprint.
function shuttleTraffic(b,old){
 if(Math.abs(player.x-b.x)>95||Math.abs(player.z-b.z)>95)return false;
 const s=Math.sin(b.a),c=Math.cos(b.a);
 for(const group of [fleet,riders,ypd.cars])for(const o of group){
  if(o===driving||o.wreck||Math.abs(b.x-o.x)>7||Math.abs(b.z-o.z)>7)continue;
  const hit=deeperContact(b,b.x,b.z,b.a,o,old);
  if(!hit)continue;
  if(o.motor&&b.s>5){tossBike(o,hit.nx,hit.nz,b.s);crashSound(b.s);return true}
  const side=(o.x-b.x)*c+(o.z-b.z)*s>=0?1:-1;
  for(const [dx,dz] of [[side*c,side*s],[hit.nx,hit.nz]]){
   const step=Math.max(.09,hit.depth+.025),x=o.x+step*dx,z=o.z+step*dz;
   if(heightAt(x,z)||doorBlocks(x,z,.35)||bodyOverlap(o,x,z,o.a,b)?.depth>=hit.depth)continue;
   if(driving?deeperContact(o,x,z,o.a,driving):!shuttleSeat&&Math.hypot(x-player.x,z-player.z)<2.45)continue;
   if([fleet,riders,ypd.cars,shuttleBuses].some(list=>list.some(q=>q!==b&&q!==o&&Math.abs(q.x-x)<7&&Math.abs(q.z-z)<7&&deeperContact(o,x,z,o.a,q))))continue;
   o.x=x;o.z=z;o.s=0;o.brake=true;break
  }
  if(bodyOverlap(b,b.x,b.z,b.a,o))return true
 }
 return false
}
