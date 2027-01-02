const colors=[[.045,.17,.39],[.67,.19,.15],[.22,.43,.28],[.91,.76,.49],[.85,.83,.75]],skins=[[.96,.74,.56],[.76,.48,.32],[.43,.25,.18],[.28,.16,.11]],hairs=[[.1,.074,.052],[.31,.17,.09],[.78,.54,.26],[.08,.07,.08]];
let player={x:H[4],z:H[5],a:-.89,h:0,s:0,v:0,lean:0},mode=0,look=-.043,heading=-.89,first=false,zoom=5.2,phase=0,started=false,menu='home',keys={},hood=0,skin=1,hair=0,labels=true,route=-1,startTime=0,record=0,joystick=[0,0],freeCam=0;
const tour=[0,1,2,3,5,11,12],ink=[.095,.111,.135],pants=[.19,.235,.31],shoe=[.95,.92,.86];
let armLength=Infinity,spaceHeld=false,stride=0;
// Jump state for the local player. A second press in the air starts the flip.
const leap={count:0,flip:0,spin:.6,squash:0,jumps:0,flips:0};
const flipping=()=>leap.flip>0&&leap.flip<1;
function underCeiling(p){
 if(p.rooftop||!campusActive)return false;
 return below||smlHere()>=0||!!hallAt(p.x,p.z)||memLevel(p.x,p.z)!==null||tsPass(p.x,p.z)>0||cryptRoom()||dcRoomPass(p.x,p.z)>0||galleryPass(p.x,p.z)>0||sciAway||sciInside(p.x,p.z)||!!hillRoom(p.x,p.z)&&battellPass(p.x,p.z)>0
}
function leapPress(p,grounded){
 const low=underCeiling(p),run=keys.ShiftLeft||keys.ShiftRight;
 if(grounded){p.v=low?(run?5.4:4.55):run?7.7:6.4;leap.count=1;leap.jumps++;leap.flip=leap.squash=0;return true}
 if(leap.count!==1)return false;
 leap.count=2;leap.flips++;if(bb?.peer)duoSend(bb.peer,['flip']);campusEvent('flip',p.x,p.z);ambientMix?.whoosh();p.v=Math.max(p.v,low?3.6:6.7);
 // Finish the turn before the feet reach the ground.
 leap.spin=clamp(.8*(p.v+Math.sqrt(p.v*p.v+28*Math.max(0,p.h)))/14,.42,.78);leap.flip=.001;
 return true
}
function leapLand(speed){
 if(speed>1.5)ambientMix?.land(speed);
 leap.count=leap.flip=0;leap.squash=clamp((speed-2.5)*.13,0,.75)
}
function leapTick(dt){
 if(leap.flip)leap.flip=Math.min(1,leap.flip+dt/leap.spin);
 leap.squash=Math.max(0,leap.squash-dt*3.1)
}
// Rotate the model just drawn about its middle. Ease in and out of the turn.
function flipModel(start,p,middle){
 flipAround(start,p.x,floorUnder(p)+p.h+middle,p.z,p.a,leap.flip)
}
// Exponential damping keeps the same handling across frame rates.
const flight={};
function resetMotion(){
 chamber=null;maze=null;
 shuttleReset();
 dorm=null;
 gilUp=gilOnFlight=false;smlTier=0;
 bkRide=null;bkUp=false;peal.inside=false;
 below=false;resting=null;perched=false;petTimer=0;
 dcLobby=null;wrightHint=inBass=dcDeep=bassLower=sciAway=false;sciH=0;wrightRide=bassFlight=wrightEase=null;wrightPending=false;sequence=null;player.rooftop=player.supported=false;
 if(driving)releaseCar();carShare=null;
 if(scoot)parkScooter();if(scootSpill)endSpill();
 Object.assign(flight,{x:0,z:0,v:0,roll:0,tilt:0,ready:false,lift:0});
 player.v=player.s=phase=stride=0;leap.count=leap.flip=leap.squash=player.lean=0;bustShade(0);
 if(mode!==2)player.h=0;
 armLength=Infinity;spaceHeld=false
}
// Third person inside a building. Rooms give their own floor, because the terrain
// knows nothing about stairs, stack levels or basements. The eye is already set.
let indoorFloor=null;
const floorUnder=p=>indoorFloor===null?ground(p.x,p.z):indoorFloor;
function indoorView(floor,clear,level,top,dt,room=.7){
 indoorFloor=floor;
 if(first||menu==='custom')return;
 const p=player,dog=danActive(),sit=resting?.36:0,arm=Math.min(pitch,0),sx=-Math.sin(yaw)*Math.cos(arm),sz=Math.cos(yaw)*Math.cos(arm);
 const wanted=dog?2:clamp(zoom*.68,2,4.6);let free=wanted;
 // Stop short of walls by more than the depth of the shelving along them.
 for(let t=.15;t<wanted+room;t+=.15)if(!clear(p.x+t*sx,p.z+t*sz)){free=Math.max(0,t-room);break}
 free=Math.min(free,wanted);
 if(!Number.isFinite(armLength))armLength=free;
 armLength=free<=armLength?free:armLength+(free-armLength)*(1-Math.exp(-6*dt));
 const t=armLength,near=clamp(t/1.2,0,1),x=p.x+t*sx,z=p.z+t*sz;
 const y=blend(cam[1],floor+p.h+(dog?.74:1.42)-sit+Math.min(.5,Math.max(0,pitch)*2),near)-t*Math.sin(arm);
 cam=[x,blend(cam[1],clamp(y,level(x,z)+.4,Math.max(floor,level(x,z))+top),near),z]
}
// Keep crowded multiplayer spawn points within the frame geometry budget.
let closeGuestModels=0,closePeople=0,finePeople=0;
// Sitting down and standing up take half a second, from where the player stood to the seat.
let seatEase={b:null,x:0,z:0,t:-9,up:false};
function seatMove(p){
 const q=seatEase;
 if(resting!==q.b){
  if(resting)Object.assign(q,{b:resting,h:resting.h,up:false,t:Math.hypot(q.x-p.x,q.z-p.z)<2.4?time:-9});
  else Object.assign(q,{b:null,up:true,sx:q.x,sz:q.z,t:Math.hypot(q.x-p.x,q.z-p.z)<2.4?time:-9})
 }
 const u=(time-q.t)/.55;
 if(u>=1||u<0||mode||p.h>.02||q.up&&stride>.3){if(!resting||u>=1||u<0){q.x=p.x;q.z=p.z}return null}
 const k=smoothGrade(clamp(u,0,1));
 return q.up?{x:blend(q.sx,p.x,k),z:blend(q.sz,p.z,k),h:q.h,k:1-k}:{x:blend(q.x,p.x,k),z:blend(q.z,p.z,k),h:q.h,k}
}
function person(x,z,a,cycle,bike,jacket,tone,hairColor,moving,elevation=0,flying=false,pose=null,hero=false,guest=null){
 let y=(hero&&x===player.x&&z===player.z?floorUnder(player):ground(x,z))+elevation,s=Math.sin(a),c=Math.cos(a);
 if(!flying)noteWalker(x,y,z,pose?.sit||pose?.ground||bike?1.35:1.76);
 const hop=hero?leap:guest?.leap,tuck=flying||pose||!hop||(player.rooftop&&player.supported&&x===player.x&&z===player.z)?0:hero?clamp(elevation*1.8,0,1):hop.lift,swing=Number(moving)*(1-tuck);
 // Walking and running share one gait: 0 is a walk, 1 a full run.
 const afoot=swing>.01&&!bike&&!flying&&!pose?.sit&&!pose?.ground&&!pose?.motor&&!pose?.lying&&!pose?.step&&!pose?.crouch,run=!afoot?0:pose?.run||guest?.runner?1:hero||hop?clamp((swing-1)/.23,0,1):0,go=afoot?Math.min(1,swing):0;
 const bob=afoot?go*hipRise(cycle,run):bike?0:.042*swing*Math.abs(Math.sin(cycle)),twist=go*Math.sin(cycle)*blend(.13,.2,run);
 // Standing people rest on one leg, breathe, and change legs now and then.
 const easy=!hero&&!guest?.suite&&!bike&&!flying&&!tuck&&(!pose||pose.easy)&&!pose?.sit&&!pose?.ground&&!pose?.motor&&!pose?.run&&!pose?.lying,rest=easy?1-Math.min(1,swing):0,self=hero?.3:Math.abs(Math.sin(x*12.9+z*78.2)*43.7)%1;
 const hip=rest*clamp(2.6*Math.sin(time*.23+self*6.28),-1,1),breath=.0035*rest*Math.sin(time*1.7+self*9),drift=.024*hip-.022*go*(1-.6*run)*Math.cos(cycle),tall=easy&&!hero&&!guest&&!pose?.pet&&!pose?.hand?(pose?.woman?.955:1)*(.975+.055*(Math.abs(jacket[0]*7.1+hairColor[0]*23.3+tone[1]*11.7)%1)):1;
 const put=(out,o,r,h,f)=>{if(drift){const t=clamp(h/.9,0,1);r+=drift*(t*t*(3-2*t)-.55*clamp((h-1)/.5,0,1))}if(tall!==1){r*=tall;h*=tall;f*=tall}
  // Hips turn with the leading leg and shoulders against it.
  if(twist&&h>.74&&h<1.44){const w=twist*(h<.88?(h-.74)/.14:h<1.33?1-2.3*(h-.88)/.45:-1.3*(1.44-h)/.11),R=r;r-=w*f;f+=w*R}
  out[o]=x+r*c+s*f;out[o+1]=y+h;out[o+2]=z+r*s-c*f},pos=(r,h,f)=>{const q=[0,0,0];put(q,0,r,h,f);return q},local=(r,f)=>[x+r*c+s*f,z+r*s-c*f];
 function body(r,h,f,w,d,l,color,t=13){let [u,v]=local(r,f);solid(boxPath(u,v,w,d,a),y+h,y+h+l,t,color,13)}
 function bone(r,h,f,u,k,g,w,color){
 let p=pos(r,h,f),q=pos(u,k,g),dx=u-r,dy=k-h,dz=g-f,len=Math.hypot(dy,dz)||1;
 let points=(r,h,f)=>[[1,1],[1,-1],[-1,-1],[-1,1]].map(([i,j])=>pos(r+i*w*.5,h-j*w*.5*dz/len,f+j*w*.5*dy/len));
 let m=points(r,h,f),n=points(u,k,g);for(let i=0;i<4;i++)quad(m[i],m[(i+1)%4],n[(i+1)%4],n[i],13,shade(color,[.89,.74,.83,1][i]))
 }
 const mount=bike?1:pose?.mount||0,airborne=!!hop&&tuck>0&&!bike,rising=hero?player.v:hop?.v||0,curl=airborne&&hop.flip>0&&hop.flip<1?Math.min(1,5*hop.flip,4*(1-hop.flip)):0,bend=pose?.crouch||(hop&&!bike?Math.max(hop.squash*(1-tuck),.85*curl):0),reach=pose?.reach||0;
 let torso=.86-.006*Math.abs(hip)+breath+.05*mount+bob-.29*bend+.09*Math.sin(PI*mount),lean=.19*mount+.15*bend+.1*reach+go*blend(.018,.1,run);
 if(pose?.sit){torso=.083+pose.sit;lean=.052+(pose.easing!==undefined?.42*Math.sin(PI*pose.easing):0)}
 if(pose?.ground){torso=.13;lean=.05}
 if(pose?.lean)lean+=pose.lean;
 if(bike&&!pose?.motor){
 let frame=[.13,.4,.68],metal=[.57,.61,.64];
 for(let f of [-.56,.56]){
 let w=(r,b,d)=>pos(r,.36+Math.cos(b)*d,f+Math.sin(b)*d);
 for(let i=0;i<32;i++){
 let b=i*PI/16,k=b+PI/16;
 for(let r of [-.029,.029])quad(w(r,b,.355),w(r,k,.355),w(r,k,.306),w(r,b,.306),13,ink);
 quad(w(-.029,b,.355),w(.029,b,.355),w(.029,k,.355),w(-.029,k,.355),13,ink);
 if(i%3==0)bone(0,.36,f,0,.36+.31*Math.cos(b+cycle),f+.31*Math.sin(b+cycle),.007,metal)
 }
 }
 for(let [h,f,k,g] of [[.36,-.56,.34,0],[.36,-.56,.8,-.14],[.34,0,.92,-.175],[.34,0,.81,.4],[.8,-.14,.81,.4],[.36,.56,1.05,.33]])bone(0,h,f,0,k,g,.05,frame);
 body(0,.89,-.15,.19,.29,.063,ink);body(0,1.025,.34,.73,.047,.045,ink)
 }
 if(pose?.bikeOnly)return;
 // Keep the same joints across detail levels. Static diners and shop staff
 // use compact meshes even if the starting camera is beside their building.
 const d2=(cam[0]-x)**2+(cam[2]-z)**2+(cam[1]-y-1)**2;
 const rig=hero||guest?.suite||(guest?.k!==undefined&&d2<81&&closeGuestModels++<2)
  ?avatarRig(put,torso,lean,jacket,tone,hairColor,pose?.motor,guest)
  :crowdRig(put,torso,lean,jacket,tone,hairColor,guest?.woman?2:pose?.woman,cycle,
     d2<150&&closePeople++<12?0:d2<900?1:2,guest?guest.pack!==false:pose?.pack,pose,swing,pose?.look,d2<30&&finePeople++<4);
 for(let i of [-1,1]){
 let step=swing*Math.sin(cycle)*i+.42*tuck*i;
 let lift=swing*Math.max(Math.cos(cycle)*i,0)+tuck*(i>0?1.35:.68);
 let fh=bike?.34+.16*Math.cos(cycle)*i:.085+lift*.12,ff=bike?.16*Math.sin(cycle)*i:.34*step,kh=bike?.65+.12*Math.cos(cycle)*i:.48+lift*.07,kf=bike?.325+ff*.3:.17*step+.14*lift;
 let kx,fx,roll=0;
 if(pose?.sit){
  fh=Math.max(.085,pose.sit-.46);ff=.49;kh=pose.sit+.03;kf=.44;
  // On the way down or up both feet stay on the floor and the knees bend.
  if(pose.easing!==undefined){fh=.085;ff=blend(.03+.05*i,.49,pose.easing);[kh,kf]=kneeAt(torso+.045,-.018,.125,ff)}
 }
 else if(pose?.ground==='cross'){fh=.1;ff=i>0?.27:.33;kh=.17;kf=.3;kx=i*.33;fx=-i*.13}
 else if(pose?.ground){fh=.085;ff=.52;kh=.46;kf=.36;kx=i*.13;fx=i*.12}
 else if(pose?.scoot){fh=.085;ff=i>0?.17:-.19;kh=.49;kf=i>0?.14:-.03;kx=i*.1;fx=i*.045}
 else if(pose?.motor){fh=.37;ff=-.06;kh=.66;kf=.32}
 else if(afoot){
  // Heel, toe and swing, blended in from standing as the walk gets going.
  const [ankle,F,tip]=footAt(cycle,i,run,blend(.36,.3,run),blend(.37,.4,run)),h=blend(.125,ankle,go),f=F*go;
  roll=tip*go;[kh,kf]=kneeAt(torso+.045,-.018,h,f);fh=h-.04;ff=f;kx=i*blend(.113,.096,go);fx=i*blend(.113,.078,go)
 }
 else if(pose&&!pose.easy){
  const over=pose.leg===-i?Math.sin(PI*mount):0;
  const walk=.22*Math.sin((pose.step||0)*PI*2)*i;
  fh+=.53*over+mount*(.255+.16*i)+Math.abs(walk)*.34;
  ff+=walk-.19*over;kh+=.35*over+mount*(.17+.12*i)-.09*bend;
  kf+=.25*bend+.325*mount+walk*.53;
 }
 else if(!bike&&bend>0){kf+=.25*bend;kh-=.09*bend}
 // Drive one knee up on takeoff, then reach both feet down for the landing.
 const rise=airborne?clamp(rising/5,0,1):.5,drop=airborne?clamp(-rising/5,0,1):0,front=i>0;
 if(tuck&&!bike){
  const mix=(a,b,c)=>blend(blend(a,b,drop),c,curl);
  kh=blend(kh,mix(front?.57+.1*rise:.46,front?.5:.47,.77),tuck);
  kf=blend(kf,mix(front?.32:-.03,front?.2:.1,.35),tuck);
  fh=blend(fh,mix(front?.24+.07*rise:.2,.1,.46),tuck);
  ff=blend(ff,mix(front?.17:-.31,front?.19:-.03,.17),tuck)
 }
 if(rest&&!afoot){
  // The free leg bends at the knee and steps out a little.
  const free=Math.max(0,-hip*i),base=.03*rest*(i>0?1:-1)*(self>.5?1:-1);
  kf+=.028*rest+.085*free;kh-=.012*free;ff+=base+.055*free;fx=i*(.118+.03*free);kx=i*(.113+.02*free)
 }
 rig.leg(i,kh,kf,fh,ff,kx,fx,roll);
 if(pose?.hands?.[i<0?0:1]){
  const [r,h,f]=pose.hands[i<0?0:1].map(v=>v/tall),up=h-torso;
  rig.arm(i,[i*.27*.6+r*.4,torso+.2+Math.max(0,up-.2)*.35,f*.42],[r,h,f+lean*clamp(up,0,1)*.6])
 }else if(pose?.run&&!bike){
  // Bent elbows driving against the stride.
  rig.arm(i,[i*.26,torso+.2,-.1-step*.2],[i*.19,torso+.24-.1*step,.15-step*.26])
 }else if(pose?.spread>0){
  const r=pose.spread;
  rig.arm(i,[i*(.26+.21*r),torso+.2+.34*r,-.03],[i*(.29+.41*r),torso-.07+.77*r,-.1]);
 }else if(flying){
  // Reach out for balance, with hands trailing at cruising speed.
  const drop=.08*Math.cos(time*2.7)+.16*(1-Math.min(1,player.s/22));
  rig.arm(i,[i*.48,torso+.41-drop*.5,-.04],[i*.79,torso+.36-drop,-.12]);
 }else{
 let af=bike?.34:-step*.29,ah=bike?1.06:torso-.07+.075*Math.abs(step)+.2*tuck;
 if(pose&&!pose.woman&&!pose.easy){af=blend(.24*bend,.34,mount)+.58*reach;ah=blend(torso-.07,1.06,mount)+.29*reach+.16*bend}
 if(pose?.sit||pose?.ground){af=.33;ah=torso+.095}
 if(pose?.pet){af=.64+.071*Math.sin(time*12);ah=.64+.032*Math.cos(time*12)}
 let ar=i*(pose?.pet?.085:.25);
 if(hero&&carryingTray()){ar=i*.255;ah=1.025;af=.435}
 if(pose?.hand){
  const g=pose.hand;
  ar=blend(ar,g.lateral+i*.14,g.grip);ah=blend(ah,g.height,g.grip);af=blend(af,g.forward,g.grip)
 }
 if(pose?.sit&&!pose.hand&&!pose.pet)ar=i*.125;
 let er=(i*.27+ar)*.5,eh=torso+.19+.19*reach;
  if(tuck&&!bike&&!pose){
   // Swing the opposite arm up, spread for balance on the way down, hug to flip.
   const mix=(a,b,c)=>blend(blend(a,b,drop),c,curl);
   ar=blend(ar,mix(i*.3,i*.62,i*.2),tuck);er=(i*.28+ar)*.5+i*.05*tuck;
   ah=blend(ah,mix(torso+(front?0:.12+.3*rise),torso+.2,.62),tuck);
   af=blend(af,mix(front?-.24:.36,.08,.42),tuck);
   eh=blend(eh,mix(torso+(front?.17:.2+.06*rise),torso+.3,torso+.12),tuck)
  }
 let ef=af*(.44+.1*tuck);
 if(easy&&!pose?.hand&&!pose?.pet&&!(hero&&carryingTray())){
  // Arms hang bent, hands just ahead of the hips, and fold as they swing forward.
  const fore=Math.max(0,-step),own=.012*Math.sin(self*40+i*2),loose=rest*.008*Math.sin(time*.9+i+self*7);
  ar=i*(.232+.012*Math.abs(step))-drift*.4;er=i*.243;eh=torso+.2+.012*fore;ah=torso-.062+.1*fore+own*rest;af=.05+own+loose-step*.3-.03*Math.max(0,step);ef=-.035-step*.13
 }
 if(run&&hero&&!carryingTray()&&!pose){
  // Elbows bend and drive against the stride as a walk becomes a run.
  const mix=(a,b)=>blend(a,b,run*(1-tuck));
  er=mix(er,i*.27);eh=mix(eh,torso+.2);ef=mix(ef,-.1-step*.2);ar=mix(ar,i*.2);ah=mix(ah,torso+.24-.1*step);af=mix(af,.15-step*.26)
 }
 rig.arm(i,[er,eh,ef],[ar,ah,af]);
 }
 }
}
let walkers=[];
function populate(){
 walkers=[];for(let l of lines){
 if(l.w>5||l.w<1.7)continue;
 for(let j=1;j<l.p.length;j++){
 let p=l.p[j-1],q=l.p[j];if(dist(p,q)<18||Math.hypot(...p)>990||rand()>.27)continue;
 walkers.push({p,q,off:rand()*400,a:Math.atan2(q[0]-p[0],p[1]-q[1]),len:dist(p,q),c:rand()*5|0})
 }}
}
function flyingAvatar(p){
 const start=batch.length,level=ground(p.x,p.z)+p.h+1;
 person(p.x,p.z,p.a,0,false,colors[hood],skins[skin],hairs[hair],0,p.h,true,null,true);
 // Rotate just this avatar's vertices about the waist, including the crest.
 const c=Math.cos(p.a),s=Math.sin(p.a),a=Math.sin(flight.roll),b=Math.cos(flight.roll),u=Math.sin(flight.tilt),v=Math.cos(flight.tilt);
 const q=rawBatch();
 for(let i=start;i<batch.length;i+=9){
  const x=q[i]-p.x,y=q[i+1]-level,z=q[i+2]-p.z;
  const r=x*c+z*s,f=x*s-z*c,h=y*b-r*a,right=r*b+y*a,forward=f*v+h*u;
  q[i]=p.x+c*right+s*forward;
  q[i+1]=level+h*v-f*u;
  q[i+2]=p.z+s*right-c*forward;
  if(rounded(q[i+5])){
   const x=q[i+6],y=q[i+7],z=q[i+8],r=x*c+z*s,f=x*s-z*c,h=y*b-r*a,right=r*b+y*a,forward=f*v+h*u;
   q[i+6]=c*right+s*forward;q[i+7]=h*v-f*u;q[i+8]=s*right-c*forward
  }
 }
}
function actors(){
 closeGuestModels=closePeople=finePeople=0;
 if(circuit)return circuitDraw();
 if(duel)return;
 if(runningNave()){
  runDraw();return
 }
 drawLiveClocks();
 waterRose();selinWater();drawLedyard();drawVisitors();drawCase();drawPartner();
 drawVehicles();drawDamage();drawScooters();drawPolice();if(inMatch())ballDraw();else shuttleDraw();
 let p=player;
 drawFalls();
 if(sequence&&menu!=='custom')sequenceActors();
 else if(started&&mode===2&&menu!=='custom')flyingAvatar(p);
 else if(danActive()&&!first&&Math.hypot(cam[0]-p.x,cam[2]-p.z)>1.05){const from=batch.length;drawPlayableDan(p);flipModel(from,p,.42)}
 else if(((started&&!shuttleRiding()&&!carShare&&!driving&&mode!=2&&(!first||bbParty()||scootSpill))||menu=='custom')&&Math.hypot(cam[0]-p.x,cam[2]-p.z)>1.05){
  if(scootSpill&&menu!=='custom')drawSpill();else if(scoot&&menu!=='custom')scooterRider(p);else{
  const from=batch.length,cheer=inMatch()?goalPose('me'):null;
  const move=cheer||menu==='custom'?null:seatMove(p);
  if(move)person(move.x,move.z,p.a,phase,false,colors[hood],skins[skin],hairs[hair],0,floorUnder(p)-ground(move.x,move.z),false,{sit:blend(.777,move.h,move.k),easing:move.k},true);
  else person(p.x,p.z,p.a,phase,mode===1&&!scoot,inMatch()?bbSide()>0?[.05,.32,.87]:bbGold:colors[hood],skins[skin],hairs[hair],menu==='custom'?0:stride,mode===0&&menu!=='custom'?p.h+(cheer?.h||0):0,false,menu==='custom'?null:cheer?cheer.pose:resting?{sit:resting.h}:petTimer>0?{crouch:1.38*petBlend(),pet:true}:perched?{}:null,true);
  if(cheer?.turn)rotateFall(from,p.x,floorUnder(p)+p.h+cheer.h+.9,p.z,Math.sin(p.a),-Math.cos(p.a),cheer.turn);
  if(menu!=='custom'){flipModel(from,p,.88);if(mode===1&&p.lean)rotateFall(from,p.x,floorUnder(p),p.z,Math.cos(p.a),Math.sin(p.a),p.lean)}}
 }
 lifePeople.length=0;
 drawVenues();drawTray();drawPeople();drawCast();drawDeepLeaves();drawLife();
 for(const q of lifeFalls)if(!(inMatch()&&onPitch(q.x,q.z))&&Math.hypot(q.x-cam[0],q.z-cam[2])<95)drawLifeFall(q)
}
// True travel restrictions also drive the mode bar. Leave partial restrictions
// (such as a challenge that still permits bikes) to the individual buttons.
function travelLock(){
 if(dorm)return 'Walking only · Press X to leave';
 if(gilUp||gilOnFlight)return 'Return downstairs first';
 if(smlTier)return 'Take the elevator to floor 1 first';
 if(bkRide||bkUp)return 'Return to the lobby to change travel modes';
 if(peal.inside)return 'Leave the tower first · X to exit';
 if(below)return 'Return upstairs to switch travel modes';
 if(inBass||sciAway)return sciAway&&sciH>0?'Walk down the stairs to change travel modes':'Walk up the stairs to change travel modes';
 return ''
}
function choose(n){
 if(runningNave()||inMatch()||shuttleRiding())return;
 if(duo?.racing&&n===2)return toast('Walk or bike during the race');
 const lock=travelLock();
 if(lock){if(n!==mode)toast(lock);return}
 if(n===2&&surviving())return toast('Survive Yale · Travel on the ground');
 if(n===2&&questActive)return toast('Flying disabled · Pause the challenge to fly');
 if(n===2&&ypd.level)return toast('No flying during a police chase');
 if(n===3)return;
 if(driving)exitCar();if(carShare){leaveCarShare();if(!n)return}
 if(scoot){parkScooter();if(!n)return refresh()}
 if(n===mode&&started)return;
 standUp();const before=mode,origin={...player};
 mode=n;let p=player;resetMotion();keys={};joystick=[0,0];
 if(mode===2){p.h=Math.max(origin.h,2,skyline(p.x,p.z)-ground(p.x,p.z)+3);flight.lift=Math.max(0,79-p.h);look=-.44}
 else if(!(started&&!menu&&before===2&&n===0)){[p.x,p.z]=clearPoint(p.x,p.z);p.h=0;look=-.043}
 p.a=heading;
 if(started&&!menu&&before===2&&n!==2&&origin.h>.3)landingSequence(origin,n);
 else if(started&&!menu&&n===1)summonBike();
 refresh()
}
function jump(index){
 if(noTeleport())return;
 if(campusActive&&index===0&&mode===0)return visitBells();
 resetMotion();
 let s=sites[index],p=player;[p.x,p.z]=clearPoint(s[4],s[5]);p.a=heading=Math.atan2(s[1]-p.x,p.z-s[2]);p.s=p.v=0;
 const aim=campusActive&&({2:[89.3,-176.1,12,86],8:[-98,-471,27,105],12:[581.2,-870.2,29,119],15:[255,-247,10.6,72],19:[633,-885,15,90],20:[605,-848,6.5,55],21:[20.5,-290.1,7.5,94]})[index];
 if(aim){
  const [x,z]=campusXY(...aim);
  if(mode===2){
   const [u,v]=campusXY(...({2:[157,-213],8:[-140,-350],12:[501,-927],15:[326,-334],19:[605,-763],20:[554,-806],21:[99,-239]})[index]);
   p.x=u;p.z=v;p.h=aim[3];
   heading=p.a=Math.atan2(s[1]-p.x,p.z-s[2]);
   look=Math.atan2(ground(s[1],s[2])+s[3]*.46-ground(u,v)-p.h,Math.hypot(s[1]-u,s[2]-v))
  }else{
   heading=p.a=Math.atan2(x-p.x,p.z-z);
   look=Math.atan2(ground(x,z)+aim[2]-ground(p.x,p.z)-1.7,Math.hypot(x-p.x,z-p.z)+zoom)
  }
 }else if(mode==2){p.h=Math.max(65,s[3]+32);look=-.61}else look=-.043;
 if(campusActive&&index===2&&mode!==2&&naveFrame){
  [p.x,p.z]=naveXY(2.24,-44);
  const [a,b]=naveXY(2.24,5);p.a=heading=Math.atan2(a-p.x,p.z-b);look=.18
 }
 if(campusActive&&index===3&&mode!==2){
  [p.x,p.z]=hewittXY(23.55,0);p.a=heading=Math.atan2(-bkC,bkS);look=.045
 }
 if(route>=0){route=-1;toast('Tour stopped after fast travel')}
 closePanel();refresh()
 if(campusActive&&mode===0&&(index===2||index===3))toast('Approach the door · F to open · V for first person',4200)
}
const pressed=k=>keys[k]?1:0;
function tick(dt){
 if(chamber)return chamberStep(dt);
 if(wrightPending){if(wrightNear())wrightStart();else wrightPending=false}
 davenportView();frameStep(dt);wrightSettle(dt)
}
// Inside Davenport the view is first person, and outside it is whatever it was before. V still
// changes it in there, until the player leaves.
let viewOutside=null;
const insideDavenport=()=>dorm?!!dorm.house||dorm.i===4&&!dorm.academic:!!dcLobby||dcDeep||!!dcHall&&mode===0&&!driving&&!below&&!inBass&&!sciAway&&!player.rooftop&&(resting?.dining==='Davenport'||dcRoomPass(player.x,player.z)>0);
function davenportView(){
 const inside=started&&menu!=='custom'&&insideDavenport();
 if(inside===(viewOutside!==null))return;
 if(inside){if(!first&&!dorm&&!wrightEase&&Math.hypot(cam[0]-player.x,cam[2]-player.z)<7)wrightEase={cam:[...cam],yaw,pitch,t:0};viewOutside=first;first=true}
 else{if(first&&!viewOutside)armLength=0;first=viewOutside;viewOutside=null} // the camera draws back from the eyes
}
function frameStep(dt){
 indoorFloor=null;
 if(circuit)return circuitStep(dt);
 if(runningNave())return;
 if(duel)return duelTick(dt);
 if(wrightRide)return wrightTick(dt);
 if(duo?.racing&&duo.countdown>0){keys={};joystick=[0,0]}
 if(!menu&&(dorm||peal.inside)&&ypd.level)policeStep(dt);
 if(dorm&&started&&menu!=='custom')return dormTick(dt);
 if(peal.inside&&started&&menu!=="custom")return bellTick(dt);
 if(!menu){
 vaultTick(dt);
 if(!below){walkVisitors(dt);hauntTick(dt);swingDoors(dt);deepLeaves(dt);streetPeople(dt);trafficStep(dt);scooterStep(dt);venueStep(dt)}
 if(!below||ypd.level)policeStep(dt);
 if(shuttleRiding())return;
 if(bkRide){rideRotor(dt);return}
 if(bkUp){bkWalk(dt);return}
 if(sequenceStep(dt))return;
 if(scootSpill){spillStep(dt);return}
 if(driving){driveStep(dt);return}
 if(carShare)return}
 let p=player;
 if(!started&&menu!='custom'){
 let a=.67+.095*Math.sin(time*.085);cam=[H[1]+Math.sin(a)*142,ground(H[1],H[2])+81,H[2]+Math.cos(a)*142];yaw=-a-(innerWidth/innerHeight<.9?.115:.35);pitch=-.338;return
 }
 if(menu==='custom'){
 let a=p.a+PI+Math.sin(time*.75)*.5;cam=[p.x-2.84*Math.sin(a),ground(p.x,p.z)+1.3,p.z+2.84*Math.cos(a)];yaw=a;pitch=innerWidth<=850&&innerHeight>530?-.37:-.123;return
 }
 let vx=0,vz=0;
 if(!menu){
 let forward=clamp(pressed('KeyW')-pressed('KeyS')-joystick[1],-1,1),right=clamp(pressed('KeyD')-pressed('KeyA')+joystick[0],-1,1);
 let mod=pressed('ShiftLeft')||pressed('ShiftRight'),speed=mode==2?mod?87:32:mode===1?scoot?mod?scooterRush:scooterPace:mod?12:7.8:mod?5.35:2.45;
 if(bbParty())forward=right=0;
 if(inMatch())speed=mod?7.2:5.35;else if(mode===0)speed*=diningBoost();
 if(resting&&(forward||right||keys.Space))standUp();
 if(petTimer>0){if(forward||right)petTimer=0;else player.a=heading}
 heading+=(pressed('ArrowRight')-pressed('ArrowLeft'))*dt*1.96;look=clamp(look+(pressed('ArrowUp')-pressed('ArrowDown'))*dt*1.36,-1.48,1.37);
 if(mode==1){
 let turn=right*dt*(Math.abs(p.s)>1?1.69:2.14);heading+=turn;p.lean+=(clamp(.30*(heading-(p.lastTurn??heading))/Math.max(.001,dt)*clamp(p.s/7.8,-.4,1.35),-.46,.46)-p.lean)*(1-Math.exp(-6.5*dt));p.lastTurn=heading;p.a=heading;
 let target=pressed('Space')?0:forward*speed*(forward<0?.4:1),rate=pressed('Space')?15:forward?scoot?7.4:5.6:scoot?4.6:2.4;
 p.s+=clamp(target-p.s,-dt*rate,dt*rate);vx=Math.sin(heading)*p.s;vz=-Math.cos(heading)*p.s;
 }else{
 let d=Math.max(1,Math.hypot(forward,right));let vx0=(Math.sin(heading)*forward+Math.cos(heading)*right)*speed/d,vz0=(-Math.cos(heading)*forward+Math.sin(heading)*right)*speed/d;
 if(mode===2){
  const ease=1-Math.exp(-dt*(forward||right?5.6:8));
  flight.x+=(vx0-flight.x)*ease;flight.z+=(vz0-flight.z)*ease;
  const turn=(heading-p.a)/Math.max(.001,dt);
  const banking=clamp(right*.31+turn*.115,-.55,.55);
  flight.roll+=(banking-flight.roll)*(1-Math.exp(-7*dt));
  flight.tilt+=(clamp((flight.x*Math.sin(heading)-flight.z*Math.cos(heading))*.018,-.35,.89)-flight.tilt)*ease;
  vx0=flight.x;vz0=flight.z
 }
 vx=vx0;vz=vz0;p.s=Math.hypot(vx,vz);if(!resting&&(first||mode===2))p.a=heading
 }
 let ox=p.x,oz=p.z;
 const feet=(below?vaultGround(ox,oz):sciAway?sci.Y+sciH:ground(ox,oz))+p.h;
 if(mode===0&&!p.rooftop&&!below&&!inBass&&!sciAway)vault(p,vx,vz,feet);
 for(let j=0,n=Math.max(1,Math.ceil(dt*Math.abs(p.s)/.3));j<n;j++){
 const lastX=p.x,lastZ=p.z;
 const gilPos=smlHere()===6?smlXY(p.x,p.z):null;
 let x=clamp(p.x+vx*dt/n,-R+28,R-28),z=clamp(p.z+vz*dt/n,-R+28,R-28);
 if(mode==2||(inBass?bassMove(x,p.z):p.rooftop?roofStep(x,p.z,feet):deepTry(x,p.z)??sciTry(x,p.z)??walkable(x,p.z,x+Math.sign(vx)*.31,p.z,feet)))p.x=x;
 if(!below&&mode===0&&!p.rooftop){bassTransition(p);sciSettle(p)}
 if(mode==2||(inBass?bassMove(p.x,z):p.rooftop?roofStep(p.x,z,feet):deepTry(p.x,z)??sciTry(p.x,z)??walkable(p.x,z,p.x,z+Math.sign(vz)*.31,feet)))p.z=z;
 if(!below&&mode===0&&!p.rooftop){bassTransition(p);sciSettle(p)}
 if(gilPos||gilUp)gilStep(p);
 const bump=!below&&!inBass&&!sciAway&&collideStreet(p.x,p.z,lastX,lastZ,p.a,Math.abs(p.s));
 if(bump&&scoot&&Math.abs(p.s)>scooterFall){const k=Math.sign(p.s);scooterCrash(-Math.sin(p.a)*k,Math.cos(p.a)*k,Math.abs(p.s)*1.35,true);return spillStep(0)}
 }
 if(mode<2&&!below&&!inBass&&!sciAway&&!p.rooftop){leaveVehicle(p,dt);if(mode===0&&p.h<.8)makeWay(p)}
 if(campusActive&&mode===0&&!p.rooftop&&!inBass&&!below&&Math.hypot(p.x-bkOrigin[0],p.z-bkOrigin[1])<19){
  const [u,v]=bkLocal();
  if(bkStairs(u,v)){
   bkUp=true;p.h=p.v=0;perched=false;bkEye(u,v,.1);bkView(.1,dt);return
  }
 }
 let delta=Math.hypot(ox-p.x,oz-p.z);
 if(scoot&&scooterBump(delta,Math.abs(p.s)*dt))return spillStep(0);
 if(delta<.0001)p.s=0;
 if(mode===0){
  // Animate the distance actually walked, including diagonal wall slides.
  if(!first&&delta>.0001){
   // Follow the way over the last moments: along a rough wall single steps point every which way.
   const k=1-Math.exp(-(delta<.88*Math.hypot(vx,vz)*dt?2.6:45)*dt),fresh=time-(p.wayAt??-9)>.25;p.wayAt=time;
   p.wayX=fresh?p.x-ox:blend(p.wayX,p.x-ox,k);p.wayZ=fresh?p.z-oz:blend(p.wayZ,p.z-oz,k);
   // The course is where the feet are really going, for doors and stairs that care.
   p.course=turnTo(fresh?p.a:p.course??p.a,Math.atan2(p.x-ox,oz-p.z),1-Math.exp(-16*dt));
   const turn=Math.atan2(p.wayX,-p.wayZ)-p.a;
   p.a+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-16*dt))
  }
  const actual=delta/Math.max(dt,.00001),run=clamp((actual-2.45)/2.9,0,1);
  const space=!!keys.Space;
  leapTick(dt);
  if(p.rooftop){
   walkRoof(p,feet,dt,space&&!spaceHeld);
   if(p.supported)phase+=delta*2*PI/(1.91+1.03*run)
  }else{
  const floorY=below?vaultGround(p.x,p.z):sciAway?sci.Y+sciH:ground(p.x,p.z);
  const perch=below||inBass||sciAway||resting?-Infinity:footing(p.x,p.z);
  if(!inBass&&!resting&&space&&!spaceHeld&&leapPress(p,p.h===0||perched))perched=false;
  if(perched&&Number.isFinite(perch)&&Math.abs(perch-feet)<.11){p.h=perch-floorY;p.v=0;phase+=delta*5}
  else{
  perched=false;
  if(p.h>0||p.v>0){
   // Integrate in world space so uphill and downhill landings follow the mesh.
   p.h=feet-floorY+dt*(p.v-7*dt);
   p.v-=14*dt;
   if(perch>floorY&&feet>=perch-.045&&p.v<=0&&floorY+p.h<=perch){leapLand(-p.v);p.h=perch-floorY;p.v=0;perched=true}
   if(p.h<=0){leapLand(-p.v);p.h=p.v=0}
  }
  else phase+=delta*2*PI/(1.91+1.03*run);
  }}
  spaceHeld=space;
  const desired=clamp(actual/2.45,0,1)*(1+.23*run);
  stride+=(desired-stride)*(1-Math.exp(-17*dt))
 }else if(mode===1)phase+=delta*1.7;

 if(mode==2){
 let climb=clamp(pressed('KeyE')+pressed('Space')-pressed('KeyQ')-pressed('ControlLeft'),-1,1);
 if(climb)flight.lift=0;
 const target=climb?climb*speed*.7:Math.min(37,flight.lift*3.2);
 flight.v+=(target-flight.v)*(1-Math.exp(-8*dt));
 flight.lift=Math.max(0,flight.lift-Math.max(0,flight.v)*dt);
 if(climb<0)flight.lift=0;
 // Maintain world altitude. Start gaining clearance before reaching a roof.
 const g=ground(p.x,p.z),alt=ground(ox,oz)+p.h+flight.v*dt;
 let required=skyline(p.x,p.z)+3;
 for(let i=1;i<=12;i++){
  const t=i*.05,x=p.x+vx*t,z=p.z+vz*t;
  const roof=skyline(x,z)+4;
  required=Math.max(required,alt+(roof-alt)*(1-Math.exp(-dt*1.8/t)))
 }
 p.h=Math.min(550,Math.max(alt,required)-g);
 if(flight.v<-.1)collideStreet(p.x,p.z,ox,oz,p.a,Math.hypot(p.s,flight.v),true)
 }
 if(route>=0){
 let s=sites[tour[route]];if(Math.hypot(p.x-s[4],p.z-s[5])<15){
 route++;if(route===tour.length){route=-1;let sec=(time-startTime).toFixed(1);if(!record||+sec<record){record=+sec;try{localStorage.yaleBest=sec}catch{}}toast('Campus tour complete · '+sec+' s',5500)}else toast('Checkpoint reached · '+s[0])
 }}
 }
 if(mode===2){
  // Follow the pilot even when first-person walking was selected before launch.
  const k=flight.ready?1-Math.exp(-dt*12):1;
  yaw+=(heading-yaw)*k;pitch+=(clamp(look,-1.44,1.22)-pitch)*k;
  const distance=clamp(zoom,3.7,12)+Math.min(1.6,p.s*.022);
  flight.distance=flight.ready?flight.distance+(distance-flight.distance)*(1-Math.exp(-7*dt)):distance;
  flight.ready=true;
  const y=ground(p.x,p.z)+p.h+1,arm=pitch-.124;
  const dx=-Math.sin(yaw)*Math.cos(arm),dz=Math.cos(yaw)*Math.cos(arm),dy=-Math.sin(arm);
  let reach=flight.distance;
  for(let d=1;d<=reach;d+=.4){
   const x=p.x+dx*d,z=p.z+dz*d;
   if(y+dy*d<skyline(x,z)+.4){reach=Math.max(1.15,d-.45);break}
  }
  cam=[p.x+dx*reach,y+dy*reach,p.z+dz*reach];
  return
 }
 yaw=heading;pitch=look;
 if(inBass){cam=[p.x,bassHeight(p.x,p.z)+1.65,p.z];indoorView(bassHeight(p.x,p.z),(x,z)=>bassMove(x,z,true),bassHeight,2.5,dt);return}
 if(campusActive&&mode===0&&!p.rooftop&&Math.hypot(p.x-bkOrigin[0],p.z-bkOrigin[1])<21){
  const [u,v]=bkLocal();
  if(Math.abs(u)<10.9&&Math.abs(v)<17.7){bkEye(u,v,.05+Math.min(p.h,1.45));bkView(.05,dt);return}
 }
 if(smlHere()>=0){
  const floor=naveFrame.Y+gilRise(p.x,p.z)+2.78*smlTier,stack=smlHere()===8;
  cam=[p.x,floor+1.67+Math.min(p.h,stack?.74:1.5)-(resting?.36:0),p.z];
  indoorView(floor,smlOpen,(x,z)=>naveFrame.Y+gilRise(x,z)+2.78*smlTier,stack?2.45:3.4,dt);return
 }
 if(!below&&!p.rooftop&&mode===0&&(dcRoomPass(p.x,p.z)>0||resting?.dining==='Davenport')){cam=[p.x,dcHall.level+1.64+p.h-(resting?.dining?.36:0),p.z];indoorView(dcHall.level,(x,z)=>dcRoomPass(x,z,true)>0,()=>dcHall.level,3.6,dt);return}
 if(!below&&!p.rooftop&&mode===0&&galleryPass(p.x,p.z)>0){cam=[p.x,gallery.level+1.64+p.h,p.z];indoorView(gallery.level,(x,z)=>galleryPass(x,z)>0,()=>gallery.level,3.6,dt);return}
 if(sci&&!below&&!p.rooftop&&mode===0&&(sciAway||sciInside(p.x,p.z)||resting?.dining===steep.name)){
  const floor=sci.Y+(sciAway?sciH:0);
  cam=[p.x,floor+1.64+Math.min(p.h,1)-(resting?.36:0),p.z];indoorView(floor,sciClear,sciFloor,sciHeadroom(),dt);return
 }
 if(cryptRoom()){cam=[p.x,tomb.y+1.64+p.h,p.z];indoorView(tomb.y,(x,z)=>tombPass(x,z)>0,()=>tomb.y,2.8,dt);return}
 if(below){cam=[p.x,vaultGround(p.x,p.z)+1.64+p.h,p.z];return}
 const dog=danActive();
 const y=ground(p.x,p.z),h=p.h+(dog?(first?.535:.74)+(resting?resting.h:0):(mode===2?0:first?1.69:1.22)-(resting?.36:0));
 const orbit=yaw+(mode===1?.33*Math.exp(-.30*Math.abs(p.s)):0);
 // Keep the third-person camera above the pavement while looking up.
 const arm=Math.min(pitch,0),sx=-Math.sin(orbit)*Math.cos(arm),sz=Math.cos(orbit)*Math.cos(arm);
 const rise=mode===2||first?0:Math.min(.65,Math.max(0,pitch)*3);
 const wanted=dog?Math.max(1.8,zoom*.61):zoom+(mode===1?1.15:0);
 let distance=0;
 if(mode!==2&&!first){
  // Trace the actual camera arm. Pull in immediately, ease back as the view opens.
  let clear=vehicleCameraArm(p.x,y+h+rise,p.z,sx,-Math.sin(arm),sz,wanted);
  for(let i=.2;i<clear+.2;i+=.2){
   const t=Math.min(i,clear),x=p.x+t*sx,z=p.z+t*sz;
   const above=y+h+rise-t*Math.sin(arm)-ground(x,z);
   if(p.rooftop?skyline(x,z)>above+ground(x,z)-.18:above<.28||doorBlocks(x,z)||heightAt(x,z)>above-.18){clear=Math.max(0,t-.24);break}
  }
  armLength=clear<=armLength?clear:armLength+(clear-armLength)*(1-Math.exp(-6*dt));
  distance=armLength;
 }else armLength=Infinity;
 cam=[p.x+distance*sx,y+h+rise-distance*Math.sin(arm),p.z+distance*sz];
 if(mode===1&&distance>1)yaw=orbit;
 cam[1]=Math.max(ground(cam[0],cam[2])+.45,cam[1])
}
