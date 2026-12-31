// Motorcycles ride with the traffic, in every lane and in both directions.
const elmRoute=[],riders=[],tireMarks=[],riderCount=34,ridersNear=9;
let elmLength=0,streetTexture=null,streetCenter=null,streetCanvas=null;
function setupStreets(){
 streetCenter=null;
 elmLength=elmRoute.length=riders.length=tireMarks.length=0;
 if(!campusActive)return;
 // Elm Street from York to State, for the lookout and the parked motorcycle.
 let p=campusXY(-44.5,-144.9);
 for(let i=0;i<30;i++){
  const e=roadEdges.find(e=>dist(e.p,p)<.3&&e.dx>.77&&e.dz>.32&&e.dz<.65);
  if(!e)break;
  elmRoute.push({...e,start:elmLength});elmLength+=e.len;p=e.q;
  if(p[0]-campusOrigin[0]>560)break
 }
 if(elmLength<200)return;
 const starts=roadEdges.filter(e=>e.len>16&&e.next.length&&e.w>9);
 let seed=511;const pick=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 // Three start on Elm Street, so the lookout has something to see.
 for(let i=0;i<4000&&riders.length<riderCount;i++){
  const first=riders.length<3?roadEdges.filter(e=>elmRoute.some(o=>o.p===e.p&&o.q===e.q)&&e.len>16):starts;
  const e=first[Math.floor(pick()*first.length)],t=4+pick()*(e.len-8),[x,z]=lanePoint(e,t);
  if(heightAt(x,z)||vehicleAt(x,z)||[fleet,riders].some(l=>l.some(o=>Math.hypot(o.x-x,o.z-z)<9)))continue;
  const r={motor:true,id:riders.length,e,t,s:7,lift:0,lean:0,shift:0,trick:6+pick()*20};
  placeRider(r);riders.push(r)
 }
 // A parked bike by Old Campus stays where it is left.
 const e=elmRoute[1];
 for(const t of [34,45,15]){
  const [x,z]=lanePoint(e,t,4.86);
  if(heightAt(x,z)||vehicleAt(x,z))continue;
  riders.push({motor:true,parked:true,id:5,x,z,a:Math.atan2(e.dx,-e.dz),lift:0,s:0,home:[x,z,Math.atan2(e.dx,-e.dz)]});break
 }
}
function placeRider(r){[r.x,r.z,r.a]=carPose(r)}
// Keep some motorcycles around the player, like the cars.
let riderSpawn=0,riderTurn=0;
function riderRefill(dt){
 riderSpawn-=dt;if(riderSpawn>0)return;riderSpawn=.5/crowdSpots.length;const at=crowdSpots[riderTurn++%crowdSpots.length];
 let close=0,spare=null,most=330;
 for(const r of riders){
  if(r.parked||r===driving||r.wreck||!r.e)continue;
  if(Math.hypot(r.x-at.x,r.z-at.z)<260){close++;continue}const d=spotGap(r.x,r.z);if(d>most){most=d;spare=r}
 }
 if(!spare||close>=ridersNear)return;
 const list=roadEdges.filter(e=>{const d=Math.hypot((e.p[0]+e.q[0])/2-at.x,(e.p[1]+e.q[1])/2-at.z);return e.len>14&&e.w>9&&e.next.length&&d>170&&d<260});
 for(let i=0;i<8&&list.length;i++){
  const e=list[Math.floor(Math.random()*list.length)],t=e.len*(.2+.6*Math.random()),[x,z]=lanePoint(e,t);
  if(heightAt(x,z)||spotGap(x,z)<160||[fleet,riders,patrols(),shuttleBuses].some(l=>l.some(o=>Math.hypot(o.x-x,o.z-z)<13)))continue;
  Object.assign(spare,{e,t,s:7,go:null,from:null,shift:0,wait:0,lift:0,lean:0,rejoin:false});placeRider(spare);return
 }
}
// Distance and speed of whatever is next in this rider's path.
function riderAhead(r){
 if(spotGap(r.x,r.z)>330){const a=carAhead(r,30);return a&&{gap:a.gap-3,lead:a.lead}}
 const s=Math.sin(r.a),b=Math.cos(r.a);let gap=40,lead=null;
 for(const l of [fleet,riders,shuttleBuses,patrols()])for(const o of l){
  if(o===r||o.wreck)continue;
  const u=o.x-r.x,v=o.z-r.z;if(Math.abs(u)>42||Math.abs(v)>42)continue;
  const d=u*s-v*b-(o.next?4.3:o.motor?1:2.1),along=Math.sin(o.a)*s+Math.cos(o.a)*b;
  if(d<-1||d>=gap||Math.abs(u*b+v*s)>(o.motor?.75:o.next?1.65:1.35))continue;
  // Traffic from the side gets a moment, then the rider goes.
  if(along<.5&&!o.parked&&o!==driving&&(r.wait>1.4||along<-.6))continue;
  gap=d;lead={s:o.parked?0:Math.max(0,along)*(o.s||0)}
 }
 return lead&&{gap,lead}
}
function rideElm(dt){
 riderRefill(dt);
 for(const r of riders){
  if(r.wreck){stepWreck(r,dt);continue}
  if(r===driving||r.parked||!r.e)continue;
  if(!r.go||!r.e.next.includes(r.go))r.go=chooseTurn(r.e,r.id*3+1);
  if(r.from&&!r.from.next.includes(r.e))r.from=null;
  if(r.rejoin){
   const [X,Z]=carPose(r),dx=X-r.x,dz=Z-r.z,d=Math.hypot(dx,dz);
   if(d>.2){
    const step=Math.min(1,dt*4/d);
    r.a=turnTo(r.a,Math.atan2(dx,-dz),Math.min(1,dt*6));
    r.x+=dx*step;r.z+=dz*step;continue
   }
   r.rejoin=false
  }
  if(r.move&&r.e.twin)changeLane(r);
  const e=r.e,old={x:r.x,z:r.z,a:r.a,t:r.t,e,go:r.go,from:r.from},s=Math.sin(r.a),b=Math.cos(r.a);
  let limit=Math.min(laneSpeed(r),cornerLimit(r)*1.25);
  const red=boxFull(r)?Math.min(e.signal.at-r.t-1.3,30):redAhead(e,r.t,r.go,r.s,1.3);
  if(red<Infinity)limit=Math.min(limit,slowFor(red-.3,0,4));
  // Let oncoming cars through before turning left, but not for ever.
  r.free=Math.max(0,(r.free||0)-dt);
  const turn=r.free?Infinity:leftWait(r);r.yield=turn<3&&r.s<.5?(r.yield||0)+dt:0;
  if(r.yield>4){r.free=3;r.yield=0}
  if(turn<Infinity)limit=Math.min(limit,slowFor(turn));
  const ahead=riderAhead(r);
  if(ahead)limit=Math.min(limit,slowFor(ahead.gap-2.6,ahead.lead.s,4));
  if(!driving&&mode!==2&&player.h<1){
   const u=player.x-r.x,v=player.z-r.z,f=u*s-v*b;
   if(Math.hypot(u,v)<2.7||f>0&&f<4+r.s*r.s/16&&Math.abs(u*b+v*s)<1.3)limit=0
  }
  const folk=spotGap(r.x,r.z)<130?folkAhead(r,dt,.4):Infinity;
  if(folk<Infinity)limit=Math.min(limit,r.manners>7?1.1:slowFor(folk-3,0,4));
  r.wait=r.s<.4&&red>9&&turn>9&&folk>9?(r.wait||0)+dt:Math.max(0,(r.wait||0)-dt*.6);
  r.move=wantsLane(r,ahead&&{gap:ahead.gap+3,lead:ahead.lead});
  r.s=limit<r.s?Math.max(limit<.15?0:limit,r.s-dt*(ahead&&ahead.gap<5||!limit?13:6.5)):Math.min(limit,r.s+dt*6);
  steerAcross(r,0,dt,1.3);
  r.t+=r.s*dt;
  if(r.t>e.len){
   if(!e.next.length){
    // The street ends here. Come back on another one, out of sight.
    const next=roadEdges.find((o,i)=>i>=(r.id*53+Math.floor(time))%roadEdges.length&&o.len>14&&o.next.length&&spotGap(...o.p)>160);
    if(!next||spotGap(r.x,r.z)<130){r.t=e.len;r.s=0;continue}
    Object.assign(r,{e:next,t:2,from:null,go:null});placeRider(r);continue
   }
   r.from=e;r.e=r.go;r.t-=e.len;r.go=chooseTurn(r.e,r.id*3+1)
  }
  const [x,z,way]=carPose(r),to=way+driftAngle(r),k=1-Math.exp(-dt*14),bend=Math.atan2(Math.sin(to-r.a),Math.cos(to-r.a));
  r.a+=bend*(1-Math.exp(-dt*10));r.x+=(x-r.x)*k;r.z+=(z-r.z)*k;
  // Lean into the bend, more the faster it is taken.
  r.lean=(r.lean||0)+(clamp(bend*r.s*.55,-.5,.5)-(r.lean||0))*(1-Math.exp(-dt*5));
  // After a crash a bike can lie against a patrol car that waits for it in turn.
  // Squeeze past after a few seconds so nobody behind them stays stuck.
  r.held=serviceBarrier(r,old)?(r.held||0)+dt:0;
  if(r.held>0&&r.held<5)Object.assign(r,old,{s:0});
  // Now and then a wheelie, on a straight and open piece of street.
  r.trick-=dt;
  if(r.trick<0&&r.trick>-90&&r.s>9.5&&(!ahead||ahead.gap>24)&&red>29&&Math.abs(bend)<.03&&e.len-r.t+(straightOn(e)?.len||0)>45)r.trick=-100;
  if(r.trick<=-100){r.stunt=(r.stunt||0)+dt/2.6;if(r.stunt>=1||r.s<8){r.stunt=0;r.trick=16+r.id%7*4}}
  const pitch=r.stunt?.69*Math.sin(PI*r.stunt)**2:0;
  r.lift+=clamp(pitch-r.lift,-dt*1.7,dt*1.7)
 }
}
function watchElm(){
 if(noTeleport())return;
 choose(0);resetMotion();route=-1;
 const e=elmRoute[1],[x,z]=lanePoint(e,42,8.6);
 [player.x,player.z]=clearPoint(x,z);
 heading=player.a=Math.atan2(e.p[0]-player.x,player.z-e.p[1]);look=-.11;
 first=false;closePanel();refresh();toast('Orange dots are motorcycles · Walk up and press F',4200)
}
function drawMotor(r){
 const {x,z,a}=r,y=ground(x,z),s=Math.sin(a),b=Math.cos(a),start=batch.length;
 const pt=(u,h,f)=>[x+u*b+f*s,y+h,z+u*s-f*b];
 const paint=paintwork[r.id%paintwork.length];
 bikeBody(pt,paint,Math.hypot(cam[0]-x,cam[2]-z)<16);
 if(r.wreck)return drawWreck(r,start,y);
 if(!r.parked&&!(r===driving&&sequence)){
  const mine=r===driving;
  person(x,z,a,0,true,mine?colors[hood]:ink,mine?skins[skin]:skins[1],ink,false,0,false,{motor:true},mine);
  helmet(x,z,a,paint)
 }
 rotateFall(start,x-.71*s,y+.335,z+.71*b,s,-b,-r.lift);
 if(r.lean)rotateFall(start,x,y,z,b,s,r.lean)
}
function recordTracks(c){
 if(Math.abs(c.slip)<.14||c.s<4){c.track=null;return}
 const s=Math.sin(c.a),b=Math.cos(c.a);
 const strip=[-.91,-.69,.69,.91].map(u=>{
  const x=c.x+u*b-1.32*s,z=c.z+u*s+1.32*b;
  return [x,ground(x,z)+.033,z]
 });
 if(c.track)tireMarks.push({a:c.track,b:strip,t:time});
 c.track=strip;
 if(tireMarks.length>360)tireMarks.shift()
}
function drawStreetMotion(){
 for(const r of riders)if(!r.guest&&!(r===driving&&menu==="custom")&&Math.hypot(r.x-cam[0],r.z-cam[2])<145&&!besideView(r.x,r.z,5))drawMotor(r);
 drawTireMarks()
}
function drawTireMarks(){
 while(tireMarks.length&&time-tireMarks[0].t>7)tireMarks.shift();
 for(const {a,b,t} of tireMarks){
  const k=.095+.19*((time-t)/7)**2;
  for(const i of [0,2])quad(a[i],a[i+1],b[i+1],b[i],13,[k,k,k])
 }
}

// Keep paint and pavement at 8 texels per metre near the viewer without
// allocating a campus-sized texture. Fade into the overview before the edge.
function streetDetail(u){
 const x=cam[0],z=cam[2];
 if(!streetCenter||Math.max(Math.abs(x-streetCenter[0]),Math.abs(z-streetCenter[1]))>48){
  streetCenter=[Math.round(x/8)*8,Math.round(z/8)*8];
  streetCanvas??=canvas(2048);
  const c=streetCanvas.getContext('2d');
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,2048,2048);
  c.setTransform(8,0,0,8,1024-streetCenter[0]*8,1024-streetCenter[1]*8);
  // The citywide base texture alone spans almost two metres per pixel.
  // Rasterize nearby pedestrian paths alongside vehicle lanes for crisp borders.
  c.lineJoin='round';c.lineCap='round';
  // Paved areas and the three metres of sidewalk too, or their edges crumble into the grass.
  for(const o of parks){
   if(o.water||!o.p.some(q=>Math.abs(q[0]-x)<260&&Math.abs(q[1]-z)<260))continue;
   const hard=o.kind==='paved'&&'#c4b7a0';
   c.beginPath();path(c,o.p);c.closePath();for(const hole of o.holes||[]){path(c,hole);c.closePath()}
   c.globalCompositeOperation=hard?'source-over':'destination-out';c.fillStyle=hard||'#000';c.fill('evenodd')
  }
  c.globalCompositeOperation='source-over';c.fillStyle='#c4b7a0';
  // Wall Street's brick walk, so that no grass grows over its edge. The shader draws the brick.
  c.save();c.translate(...campusOrigin);c.translate(180.5,-242.225);c.rotate(.5);
  for(const [lo,hi,top,bottom,slope] of wallStreetBrickRuns()){const k=(hi-lo)*slope;c.beginPath();path(c,[[lo,top],[hi,top+k],[hi,bottom+k],[lo,bottom]]);c.closePath();c.fill()}
  c.restore();
  for(const l of lines){
   if(l.w<8||l.under)continue;
   for(let i=1;i<l.p.length;i++){
    const [a,b]=l.p[i-1],[h,k]=l.p[i];
    if(Math.min(a,h)>x+150||Math.max(a,h)<x-150||Math.min(b,k)>z+150||Math.max(b,k)<z-150)continue;
    c.beginPath();c.moveTo(a,b);c.lineTo(h,k);c.lineWidth=l.w+7;c.strokeStyle='#c4b7a0';c.stroke()
   }
  }
  for(const line of lines){
   if(line.w>5||line.under||line.court||line.p.length<2)continue;
   c.beginPath();let visible=false;
   for(let i=1;i<line.p.length;i++){
    const [a,b]=line.p[i-1],[h,k]=line.p[i];
    if(Math.min(a,h)>x+137||Math.max(a,h)<x-137||Math.min(b,k)>z+137||Math.max(b,k)<z-137)continue;
    visible=true;c.moveTo(a,b);c.lineTo(h,k)
   }
   if(visible){c.lineWidth=line.w;c.strokeStyle='#c4b7a0';c.stroke()}
  }
  // A walk ends at the edge of a car park.
  c.fillStyle='#97938b';
  for(const o of parks)if(o.kind==='parking'&&o.p.some(q=>Math.abs(q[0]-x)<260&&Math.abs(q[1]-z)<260)){
   c.beginPath();path(c,o.p);c.closePath();for(const hole of o.holes||[]){path(c,hole);c.closePath()}c.fill('evenodd')
  }
  // The college courts have their own walks.
  c.save();c.globalCompositeOperation='destination-out';
  for(const {F,box} of courtTurf){c.beginPath();path(c,courtShape(box).map(p=>F.at(...p)));c.closePath();c.fill()}
  c.restore();
  const roads=[];
  for(const l of lines)if(l.w>=8&&!l.under){
   for(let i=1;i<l.p.length;i++){
    const [a,b]=l.p[i-1],[h,k]=l.p[i];
    if(Math.min(a,h)>x+150||Math.max(a,h)<x-150||Math.min(b,k)>z+150||Math.max(b,k)<z-150)continue;
    roads.push({a,b,len:Math.hypot(h-a,k-b),angle:Math.atan2(k-b,h-a),w:l.w,one:l.oneway})
   }
  }
  c.lineCap='round';
  for(const [extra,color] of [[1.14,'#b6b3a8'],[.51,'#807f79'],[0,'#44484b'],[-.88,'#505456']]){
   for(const {a,b,len,angle,w} of roads){
    c.save();c.translate(a,b);c.rotate(angle);c.strokeStyle=color;c.lineWidth=w+extra;
    c.beginPath();c.moveTo(0,0);c.lineTo(len,0);c.stroke();c.restore()
   }
  }
  // Lane paint stops where another street crosses, at crosswalks, and in the middle of a junction.
  const zebra=crosswalks.filter(q=>Math.abs(q.p[0]-x)<160&&Math.abs(q.p[1]-z)<160),middles=trafficLights.filter(l=>l.split&&Math.abs(l.x-x)<160&&Math.abs(l.z-z)<160);
  const onZebra=(X,Z)=>zebra.some(q=>{const i=X-q.p[0],j=Z-q.p[1];return Math.abs(i*q.dz-j*q.dx)<2&&Math.abs(i*q.dx+j*q.dz)<q.w/2})||middles.some(l=>Math.hypot(X-l.x,Z-l.z)<11);
  for(const o of roads){o.u=Math.cos(o.angle);o.v=Math.sin(o.angle)}
  for(const o of roads)o.over=roads.filter(q=>q!==o&&Math.abs(q.u*o.u+q.v*o.v)<.93&&Math.abs((q.a+q.u*q.len/2)-(o.a+o.u*o.len/2))<(q.len+o.len)/2+9&&Math.abs((q.b+q.v*q.len/2)-(o.b+o.v*o.len/2))<(q.len+o.len)/2+9);
  const crossed=(o,t,y)=>{const X=o.a+o.u*t-o.v*y,Z=o.b+o.v*t+o.u*y;return onZebra(X,Z)||o.over.some(q=>{const i=X-q.a,j=Z-q.b,k=clamp(i*q.u+j*q.v,0,q.len);return Math.hypot(i-q.u*k,j-q.v*k)<q.w/2+.2})};
  const lane=(o,color,from,y,L,h)=>{for(let t=from,s=null;;t+=.5){const end=t>=from+L,on=!end&&!crossed(o,t+.25,y+h/2);if(on&&s===null)s=t;if(!on&&s!==null){fill(c,color,s,y,Math.min(t,from+L)-s,h);s=null}if(end)break}};
  for(const o of roads){
   const {a,b,len,angle,w,one}=o;
   if(len<15)continue;
   c.save();c.translate(a,b);c.rotate(angle);
   for(const side of [-1,1]){
    const y=side*(w/2-.6);
    lane(o,'#cac9bb',6,y-.07,len-12,.14);
    for(let j=12;j<len-8;j+=35){
     const g=side*(w/2-.24);if(crossed(o,j,g))continue;
     fill(c,'#292e30',j,g-.19,.86,.38);
     for(let n=0;n<7;n++)fill(c,'#767978',j+.07+n*.115,g-.17,.04,.34)
    }
   }
   if(!one)for(const y of [-.19,.07])lane(o,'#e3b84e',6,y,len-12,.12);
   else if(w>9)for(let j=7;j<len-7;j+=9)lane(o,'#e2dfd3',j,-.09,Math.min(3.1,len-6-j),.18);
   for(let j=19;j<len-10;j+=51){
    dot(c,j,1,.42,'#33383a');dot(c,j,1,.33,'#656765');
    for(let k=-2;k<=2;k++)fill(c,'#414647',j-.2,1+k*.094,.4,.04)
   }
   c.restore()
  }
  for(const {p,dx,dz,w} of crosswalks){
   if(Math.abs(p[0]-x)>150||Math.abs(p[1]-z)>150)continue;
   c.save();c.translate(...p);c.rotate(Math.atan2(dz,dx));
   for(let j=-w/2+.33;j<w/2-.45;j+=1.05)fill(c,'#e2e0d6',j,-1.58,.54,3.16);
   c.restore()
  }
  gl.activeTexture(gl.TEXTURE3);streetTexture??=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,streetTexture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,streetCanvas);
  gl.generateMipmap(gl.TEXTURE_2D);
  const ext=gl.getExtension('EXT_texture_filter_anisotropic');
  if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,4);
  gl.activeTexture(gl.TEXTURE1)
 }
 gl.uniform1i(u('streets'),3);gl.uniform2fv(u('streetCenter'),streetCenter)
}
