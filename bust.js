// Getting caught: hands up, a turn, cuffs behind the back, then a short fade to Timothy Dwight.
const bustTime=2.75;
function bustShade(k){const f=$('bustFade');if(f?.style)f.style.opacity=k}
function startBust(o){
 const p=player,vehicle=driving,q={kind:'bust',t:0,duration:bustTime,officer:o,ride:mode===1&&!scoot,from:[o.x,o.z]};
 let x=p.x,z=p.z;
 if(vehicle){
  // Out on the side the officer walked up to, clear of the bodywork.
  vehicle.s=0;vehicle.brake=true;
  const right=(o.x-vehicle.x)*Math.cos(vehicle.a)+(o.z-vehicle.z)*Math.sin(vehicle.a),k=right<0?-1:1;
  for(const side of [k,-k]){
   const at=localXZ(vehicle.x,vehicle.z,vehicle.a,side*(vehicle.motor?1:1.75),-.2);
   if(heightAt(...at)||doorBlocks(...at,.3)||vehicleAt(...at))continue;
   [x,z]=at;break
  }
 }
 if(scoot)parkScooter();if(scootSpill)endSpill();
 p.s=0;q.bike=p.a;q.x=x;q.z=z;q.start=p.a;
 // Face away from the officer, unless that would put the officer inside a wall.
 q.a=Math.atan2(x-o.x,o.z-z);
 for(const d of [0,.5,-.5,1,-1,1.7,-1.7,2.5,-2.5,PI]){
  const at=localXZ(x,z,q.a+d,0,-.66);
  if(!heightAt(...at)&&!doorBlocks(...at,.25)&&!vehicleAt(...at)){q.a+=d;break}
 }
 [q.ox,q.oz]=localXZ(x,z,q.a,.05,-.62);
 // Watch from whichever front corner has the clearest view.
 let best=-1;q.view=q.a+PI-.7;
 for(const d of [-.75,.75,-1.3,1.3,-.3,2.1,-2.1]){
  const a=q.a+PI+d;let open=0;
  for(let i=.4;i<=3.6;i+=.4){const u=x-Math.sin(a)*i,v=z+Math.cos(a)*i;if(heightAt(u,v)||doorBlocks(u,v,.15)||vehicleAt(u,v))break;open=i}
  if(open>best+.3){best=open;q.view=a}
 }
 q.high=!!vehicle; // over the roofs of passing cars
 sequence=q
}
function bustStep(q){
 const t=q.t,o=q.officer,walk=easeAt(t,0,.85);
 const x=blend(q.from[0],q.ox,walk),z=blend(q.from[1],q.oz,walk);
 o.step+=Math.hypot(x-o.x,z-o.z)*2.65;o.moving=walk>.02&&walk<.96;o.x=x;o.z=z;
 o.a=turnTo(o.a,Math.atan2(q.x-x,z-q.z),.3);
 o.hands=t>.95?[[-.1,1.02,.36],[.12,1.0,.36]]:null;
 sequenceCamera(q.x,ground(q.x,q.z)+1.22,q.z,q.view+.22*easeAt(t,.2,bustTime),q.high?-.42:-.1,(q.high?4.3:3.5)-.7*easeAt(t,.5,1.9));
 bustShade(easeAt(t,2.2,2.65));
 if(t>=q.duration){sequence=null;o.hands=null;policeEnd(true)}
}
function bustActors(q,hero){
 const t=q.t,up=easeAt(t,.1,.45),down=easeAt(t,.95,1.45),a=turnTo(q.start,q.a,easeAt(t,.15,.7));
 const hand=s=>[s*blend(blend(.27,.3,up),.075,down),blend(blend(.85,1.72,up),.93,down),blend(.06,-.2,down)];
 hero(q.x,q.z,a,{hands:[hand(-1),hand(1)],nod:.4*easeAt(t,1.3,1.7),face:t<1.5?'shock':'sad'});
 if(q.ride){const [x,z]=localXZ(q.x,q.z,q.view,1.15,.75),from=batch.length;person(x,z,q.bike,0,true,ink,ink,ink,0,0,false,{bikeOnly:true});rotateFall(from,x,ground(x,z),z,Math.cos(q.bike),Math.sin(q.bike),.22)}
 if(t>1.45){
  const y=ground(q.x,q.z)+.94,at=(r,f)=>{const [x,z]=localXZ(q.x,q.z,a,r,f);return [x,y,z]};
  for(const s of [-1,1])quad(at(s*.115,-.265),at(s*.035,-.265),at(s*.035,-.265).map((v,i)=>i===1?v+.04:v),at(s*.115,-.265).map((v,i)=>i===1?v+.04:v),13,[.78,.8,.84])
 }
}
