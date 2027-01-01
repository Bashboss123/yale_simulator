// Two hinged leaves per threshold. Only this list has usable entrances.
// Rebuilding the renderer preserves any doors the player has opened.
let entrances=[];
function setEntrances(){
 const previous=new Map(entrances.map(d=>[d.id,d]));
 entrances=[];
 function add(id,[x,z],dx,dz,w,h,kind,swing=0){
  const old=previous.get(id);
  const fixed=id==='Noah Porter Gate'; // Always open. There is nothing to press.
  entrances.push({id,x,z,dx,dz,w,h,kind,fixed,push:kind==='leather'||kind==='glazed',swing,open:fixed||old?.open||false,angle:fixed?PI/2:old?.angle||0})
 }
 if(!campusActive)return;
 if(dcHall)for(const u of dcHall.doors)add('Davenport '+u,dcHall.at(u,0),dcHall.s,-dcHall.c,1.39,3.25,'oak');
 if(gallery)add('Gallery',gallery.at(0,0),gallery.s,-gallery.c,1.99,3.36,'glass');
 if(tomb)add('Skull and Bones',tomb.at(0,0),tomb.uz,-tomb.ux,1.035,3.22,'oak');
 if(burialGround){const g=burialGround;add("Grove Street Cemetery gate",[g.x,g.z],g.sin,-g.cos,2.01,3.18,"iron")}
 for(const g of perimeter)add(g.name,[g.x,g.z],g.dx,g.dz,g.w-.035,g.porter?3.82:2.35,'iron');
 collegeTunnels.forEach((g,i)=>portalKind(g)==='open'||g.through||g.colonnade||add('court '+i,g.pos(g.lo+(g.free?.5:.26)),g.dx,g.dz,g.w-.055,g.inner?2.31:g.style==='rail'?2.29:2.62,g.style==='rail'?'iron':portalDoor(g)));
 if(phelpsGate){
  const g=phelpsGate;add('Phelps Gate',g.pos(.84),g.dx,g.dz,g.w-.105,2.86,'iron')
 }
 if(naveFrame)for(let j of [-1,1])add('Sterling '+j,naveXY(2.24*j,.02),naveFrame.uz,-naveFrame.ux,1.68,3.58,'oak',-1);
 // The back door on York Street, between the porch and the lobby of the Poorvu Center.
 if(naveFrame)add('Sterling York Street',naveXY(yorkU,88),naveFrame.uz,-naveFrame.ux,1.02,2.78,'oak',-1);
 // Past the lobby, glazed leaves that open by themselves and swing back toward the street.
 if(naveFrame)for(let j of [-1,1])add('Sterling inner '+j,naveXY(entryDoor*j,entryLeaf),naveFrame.uz,-naveFrame.ux,1.33,2.68,'glazed',-1);
 // Studded leather leaves at both ways into the Starr Reference Room.
 if(naveFrame)for(const g of smlGaps)if((g.i===1||g.j===1)&&g.r-g.l<6){
  const m=(g.l+g.r)/2,at=g.vertical?naveXY(g.line,m):naveXY(m,g.line);
  add('Starr '+m.toFixed(1),at,g.vertical?naveFrame.ux:naveFrame.uz,g.vertical?naveFrame.uz:-naveFrame.ux,(g.r-g.l)/2-.1,3.5,'leather')
 }
 // Glazed leaves between the corridor and Selin Courtyard swing open to whoever walks up.
 if(naveFrame)for(const g of courtDoors())add(g.id,g.vertical?naveXY(g.line,g.m):naveXY(g.m,g.line),g.vertical?naveFrame.ux:naveFrame.uz,g.vertical?naveFrame.uz:-naveFrame.ux,g.half-.025,g.spring-.03,'glazed')
 if(buildings.some(o=>o.campus&&o.name==='Beinecke Library'))add('Beinecke',[bkOrigin[0]+10.7*bkC,bkOrigin[1]+10.7*bkS],-bkC,-bkS,2.08,2.75,'rotor');
 if(bassReady)for(const d of bassDoors)add(d.name,bassXZ(d.u,d.v),-bkC,-bkS,1.26,2.58,'glass');
 for(const h of halls)add(h.name,h.pos(13.75,0),h.dx,h.dz,2.03,3.24,'oak');
 const hall=buildings.find(o=>o.campus&&courtModel(o)==='commons');
 if(hall){
  const {a,b,cx,cz}=axisFrame(hall.p);
  add('Rotunda west',a,cx,cz,plazaDoorHalf,plazaDoorTall,'solid');
  if(memorial)for(let i=-2;i<=2;i++){
   const [x,,z]=portPoint(i*memBay,portWall,0);
   add(i===0?'Rotunda east':'Rotunda '+(i<0?'Grove ':'College ')+Math.abs(i),[x,z],(memorial.x-x)/portWall,(memorial.z-z)/portWall,1.075,3.48,'bronze',-1)
  }else add('Rotunda east',b,-cx,-cz,2.39,3.7,'bronze')
 }
}
function nearestThreshold(){
 if(bkRide||bkUp||below||sciAway||mode===2||player.rooftop||menu)return null;
 let chosen=null,best=Infinity;
 for(const d of entrances){
  if(d.fixed||d.push||inBass&&(!d.id.startsWith('Bass Library')||bassLower||wrightRide))continue;
  const x=player.x-d.x,z=player.z-d.z,u=Math.abs(z*d.dx-x*d.dz),t=Math.abs(x*d.dx+z*d.dz);
  if(u>d.w+.38||t>Math.max(4.1,d.w+.85))continue;
  const cost=t*t+u*u;
  if(cost<best){best=cost;chosen=d}
 }
 return chosen
}
function showThreshold(){
 const academic=academicNear();
 if(academic){$('useDoor').hidden=false;$('useDoor').textContent='F · Enter '+academic.title;return}
 if(wrightNear()){$('useDoor').hidden=false;$('useDoor').textContent=inBass?'F · Up to Sterling':'F · Down to Wright & Bass';return}
 if(wrightRide){$('useDoor').hidden=true;return}
 const hint=!duo?.racing&&shuttleHint();
 if(hint){$('useDoor').hidden=false;$('useDoor').textContent='F · '+hint;return}
 const share=friendCarHint();if(share){$('useDoor').hidden=false;$('useDoor').textContent='F · '+share;return}
 const d=nearestThreshold(),b=$('useDoor');if(sequence||driving?.wreck){b.hidden=true;return}
 if(bkRide||bkUp){b.hidden=!bkExhibit();b.textContent='F  ·  Examine the Gutenberg Bible';return}
 if(d?.kind==='rotor'){b.hidden=false;b.textContent='F  ·  Use revolving door';return}
 const bell=bellAction();
 if(bell||peal.inside){b.hidden=!bell;b.textContent='F  ·  '+bell;return}
 const extra=nearbyAction();
 if(extra&&(!d||resting)){b.hidden=false;b.textContent='F  ·  '+extra;return}
 if(below){b.hidden=true;return}
 const wheels=!driving&&!d&&(scoot||scooterNear());
 if(wheels){b.hidden=false;b.textContent=scoot?'F  ·  Step off scooter':'F  ·  Ride Veo scooter';return}
 const car=driving||(!d&&nearbyVehicle());
 if(car){b.hidden=false;b.textContent=car.motor?(driving?'F  ·  Dismount':car.parked?'F  ·  Ride motorcycle':'F  ·  Take motorcycle'):driving?'F  ·  Exit car':car.parked?'F  ·  Enter car':'F  ·  Take over car';return}
 b.hidden=!d;
 if(d)b.textContent='F  ·  '+(d.open?'Close':'Open')+(d.id==="Skull and Bones"||d.id==="Grove Street Cemetery gate"||halls.some(h=>h.name===d.id)||perimeter.some(g=>g.name===d.id)?' '+d.id:d.id.startsWith('court ')||d.kind==='iron'?' gate':' door')
}
// A leaf sweeps a quarter-circle around its hinge. At the centre of a
// wide opening a player can stand clear well before the full leaf length.
function withinSwing(d,t,u,r){
 return t>-r&&u<d.w+r&&Math.hypot(Math.max(0,t),d.w-u)<d.w+r
}
function useThreshold(){
 const classroom=academicNear();if(!chamber&&classroom)return enterAcademic(classroom);
 if(chamber)return chamberUse();
 if(wrightRide)return;
 if(wrightNear())return wrightStart();
 if(driving?.wreck)return;
 if(inMatch())return ballKick();
 if(!duo?.racing&&(shuttleRiding()||shuttleHint()))return shuttleAction();
 if((carShare||friendCarHint())&&!dorm&&carShareUse())return;
 if(dorm)return dormUse();
 if(bkRide)return;
 if(bkUp){if(bkExhibit())inspectBible();return}
 if(nearestThreshold()?.kind==='rotor'&&!driving)return startRotor(nearestThreshold());
 if(peal.inside||bellAction())return useBells();
 if(sequence)return;
 if(driving){exitCar();return}
 if(scootSpill)return;
 const d=nearestThreshold(),extra=nearbyAction();if(extra&&(!d||resting)){doAction(extra);return}if(below)return;if(!d&&scoot)return leaveScooter();if(!d&&scooterNear())return takeScooter(scooterNear());if(!d){const c=nearbyVehicle();if(c)takeWheel(c);return}
 const t=(player.x-d.x)*d.dx+(player.z-d.z)*d.dz;
 if(d.open&&withinSwing(d,t*(d.swing||1),Math.abs((player.x-d.x)*d.dz-(player.z-d.z)*d.dx),.45)){toast('Step clear of the doorway',1400);return}
 if(d.id==='Skull and Bones')cryptSound(0);
 d.open=!d.open;ambientMix?.door(d.open);showThreshold()
}
function swingDoors(dt){
 for(const d of entrances){
  if(d.kind==='rotor'||d.fixed)continue;
  if(d.push){
   // Swing doors give way to whoever walks up, always away from them.
   const u=player.x-d.x,v=player.z-d.z,near=!mode&&!below&&!inBass&&!player.rooftop&&Math.hypot(u,v)<d.w+1.1;
   if(!d.angle)d.side=d.swing||(u*d.dx+v*d.dz>0?-1:1);
   d.angle=d.side*clamp(Math.abs(d.angle)+(near?6:-2.4)*dt,0,PI/2);
   continue
  }
  const turn=d.swing||1;
  if(!d.open&&d.angle){
   const u=player.x-d.x,v=player.z-d.z;
   if(mode!==2&&!player.rooftop&&withinSwing(d,(u*d.dx+v*d.dz)*turn,Math.abs(u*d.dz-v*d.dx),.4))d.open=true
  }
  d.angle=turn*clamp(Math.abs(d.angle)+(d.open?1:-1)*dt*3.35,0,PI/2)
 }
}
function doorBlocks(x,z,r=.05){
 for(const d of entrances){
  let a=x-d.x,b=z-d.z;
  if(Math.abs(a)>4||Math.abs(b)>4)continue;
  const t=a*d.dx+b*d.dz,s=Math.abs(a*d.dz-b*d.dx);
  if(d.kind==='rotor'){
   if(Math.hypot(t,s)<1.62+r||s<2.15+r&&Math.abs(t)<.16+r)return true;
   continue
  }
  if(s>d.w+r+.09)continue;
  if(Math.abs(d.angle)<(d.push?.5:1.26)&&Math.abs(t)<.17+r)return true;
  const v=d.w-s,k=Math.cos(d.angle),j=Math.sin(d.angle),u=clamp(v*k+t*j,0,d.w);
  if((v-u*k)**2+(t-u*j)**2<(.075+r)**2)return true
 }
 return false
}
function visibleDoors(){
 for(const d of entrances)if((d.x-cam[0])**2+(d.z-cam[2])**2<170**2&&!besideView(d.x,d.z,9)){if(d.kind==='rotor')drawRotor(d);else drawThreshold(d)}
}
