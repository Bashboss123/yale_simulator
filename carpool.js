// Riding along in a friend's car, and spotting friends in a crowd.
//
// A passenger's own page keeps them in the seat: it follows the car as its driver reports
// it. Only the car and the seat travel over the network, as r and the number of the car.
let carShare=null;
// How many people fit, the driver included.
const carSeats=c=>c.motor?1:[5,5,4,2,2,2,3,7][c.kind]||4;
const seatsTaken=c=>{const code=vehicleCode(c);let n=(c===driving||c.guest?1:0)+(carShare?.car===c?1:0);for(const g of sharedWas?.world.guests.values()||[])if(g.ride===code)n++;return n};
const friendName=id=>sharedWas?.public?publicName(id):'your friend';
function friendCar(){
 if(!sharedWas||carShare||driving||mode!==0||menu||sequence||scoot||duo?.racing||player.h>.6||player.rooftop||below||inBass||sciAway||resting)return null;
 let best=null,near=4.1;
 for(const c of fleet)if(c.guest&&Math.abs(c.x-player.x)<5&&Math.abs(c.z-player.z)<5){const d=Math.hypot(c.x-player.x,c.z-player.z);if(d<near){near=d;best=c}}
 return best
}
function friendCarHint(){
 if(carShare)return 'Get out';
 const c=friendCar();if(!c)return '';
 return seatsTaken(c)>=carSeats(c)?'':Math.abs(c.s)>3?'':'Ride with '+friendName(c.guest)
}
function carShareUse(){
 if(carShare){leaveCarShare();return true}
 const c=friendCar();if(!c||!friendCarHint())return false;
 resetMotion();mode=0;player.h=0;keys={};joystick=[0,0];route=-1;first=false;
 carShare={car:c,id:c.guest,seen:c.a};sharedWas.world.sendAt=0;
 player.x=c.x;player.z=c.z;heading=player.a=yaw=c.a;look=-.23;crashSound(2.1);refresh();
 toast('Riding with '+friendName(c.guest)+' · F to get out',3200);return true
}
function leaveCarShare(message=''){
 const {car:c}=carShare;carShare=null;if(sharedWas)sharedWas.world.sendAt=0;
 [player.x,player.z]=stepOutSpot(c);player.s=player.h=player.v=0;keys={};joystick=[0,0];heading=player.a=c.a;look=-.08;refresh();
 if(message)toast(message,2600)
}
function carShareStep(dt){
 const {car:c,id}=carShare,p=player;
 if(c.guest!==id||c===driving)return leaveCarShare(sharedWas?'The ride is over':'');
 // Two who climbed in for the last seat: the one whose turn comes later gets out again.
 if(seatsTaken(c)>carSeats(c)&&[...sharedWas.world.guests].some(([k,g])=>g.ride===vehicleCode(c)&&k<myRoomId(sharedWas)))return leaveCarShare('This car is full');
 const far=Math.hypot(c.x-p.x,c.z-p.z);p.s=far<20?Math.abs(c.s||0):0;p.x=c.x;p.z=c.z;p.h=p.v=0;
 const swung=Math.atan2(Math.sin(c.a-carShare.seen),Math.cos(c.a-carShare.seen));carShare.seen=c.a;p.a=c.a;
 // Look around freely. After a moment without looking, the view swings back behind the car.
 heading+=swung+(pressed('ArrowRight')-pressed('ArrowLeft'))*dt*1.96;look=clamp(look+(pressed('ArrowUp')-pressed('ArrowDown'))*dt*1.36,-1.1,.2);
 yaw+=Math.atan2(Math.sin(heading-yaw),Math.cos(heading-yaw))*(1-Math.exp(-dt*9));pitch=clamp(look,-.72,-.13);
 let arm=clamp(zoom+2+p.s*.065,5,13);const dx=-Math.sin(yaw),dz=Math.cos(yaw),y=ground(p.x,p.z)+1.2;
 for(let t=2;t<arm;t+=.45){const x=p.x+dx*t,z=p.z+dz*t;if(ground(x,z)+heightAt(x,z)>y+(.12-Math.tan(pitch))*t){arm=t-.35;break}}
 cam=[p.x+dx*arm,y+(.12-Math.tan(pitch))*arm,p.z+dz*arm]
}

// ---- Other players stand out: a color of their own, a ring at their feet, a bright marker
// overhead and a name tag that stays readable from far away, or at the edge of the screen.
const friendColors=[[.05,.95,1],[1,.62,.05],[.45,1,.25],[1,.3,.62],[.72,.5,1],[1,.9,.15],[.2,.65,1],[1,.42,.25]];
const friendColor=r=>friendColors[r.id?parseInt(r.id.slice(-2),16)%friendColors.length:0];
const friendCSS=r=>'rgb('+friendColor(r).map(v=>Math.round(v*255)).join(',')+')';
function drawFriendMark(r,h){
 const d=Math.hypot(cam[0]-r.x,cam[2]-r.z),col=friendColor(r),base=ground(r.x,r.z)+h,ride=r.wheel&&!r.wheel.motor;
 const glow=col.map(v=>v*1.7+.05),size=clamp(d/34,.8,2.4),y=base+(r.dog?1.15:ride?2.3:2.42)+.16*size+.06*Math.sin(time*3);
 // A gem that turns slowly and grows a little with distance.
 const w=.15*size,t=.24*size,ring=[0,1,2,3].map(k=>{const a=time*1.3+k*PI/2;return [r.x+w*Math.cos(a),y,r.z+w*Math.sin(a)]}),top=[r.x,y+t,r.z],low=[r.x,y-t,r.z];
 for(let k=0;k<4;k++){const a=ring[k],b=ring[(k+1)%4],c=glow.map(v=>v*(k%2?1:.72));quad(a,b,top,top,13,c);quad(b,a,low,low,13,c.map(v=>v*.8))}
 if(d>75||h>.2&&!r.zone&&indoorFloor===null||ride)return;
 const n=d<30?28:16,out=.66+.03*Math.sin(time*3),at=(a,q)=>{const x=r.x+q*Math.cos(a),z=r.z+q*Math.sin(a);return [x,(r.zone||h>.2?base:ground(x,z))+.045,z]};
 for(let k=0;k<n;k++){const a=2*PI*k/n,b=2*PI*(k+1)/n;quad(at(a,out),at(b,out),at(b,out-.09),at(a,out-.09),13,glow)}
}
const friendTags=new Map();
function placeFriendTags(){
 const box=$('friends');if(!box?.append)return;
 const d=duo,here=new Set(),show=d?.live&&!d.cars&&!d.ball&&started&&!menu;
 if(show){
  const list=(d.public?Array.from(d.roster.values()):d.remote?[d.remote]:[]).filter(seesGuest).sort((a,b)=>nearVisitor(a)-nearVisitor(b)).slice(0,12),stack=new Map();let edges=0;
  for(const r of list){
   const me=dorm?.seat||dorm||player,gap=Math.hypot(r.x-me.x,r.z-me.z);if(gap>600)continue;
   const c=r.rides||(r.wheel&&!r.wheel.motor?r.wheel:null),row=c?stack.get(c)||0:0;if(c)stack.set(c,row+1);
   const X=c?c.x:r.x,Z=c?c.z:r.z,v=[X-cam[0],(c?ground(X,Z):guestFeet(r))+(r.dog?1.75:3.0)-cam[1],Z-cam[2]],dep=dot3(v,dir);
   let x=innerWidth*.5*(1+dot3(v,side)/(Math.abs(dep)*aspect*fov)),y=innerHeight*.5*(1-dot3(v,up)/(Math.abs(dep)*fov))-row*34,edge=dep<.6||x<30||x>innerWidth-30||y<30||y>innerHeight-20;
   if(c&&carShare?.car===c){edge=false;x=innerWidth/2;y=innerHeight*.3-row*34}
   if(edge){
    // Out of view: a tag at the side of the screen points the way to the three closest.
    if(edges++>2)continue;
    const right=dot3(v,side)>0;x=right?innerWidth-14:14;y=clamp(dep>.6?y:innerHeight*.46,130,innerHeight*.66)+(edges-1)*46;r.edge=right?1:-1
   }else r.edge=0;
   const id=r.id||'peer';here.add(id);let t=friendTags.get(id);
   if(!t){t={el:document.createElement('div')};t.el.className='friend';t.name=document.createElement('b');t.note=document.createElement('small');t.el.append(t.name,t.note);box.append(t.el);friendTags.set(id,t)}
   const name=(r.edge<0?'◀ ':'')+(r.id?publicName(r.id):'Your friend')+(r.edge>0?' ▶':''),note=r.rides?'Passenger':(c||r.m===3?'Driving · ':r.m===2?'Flying · ':'')+(gap<1000?farText(gap):'');
   if(t.text!==name+note){t.text=name+note;t.name.textContent=name;t.note.textContent=note}
   if(t.el.style){
    const size=r.edge?1:clamp(1.16-gap/420,.82,1.12);
    t.el.style.cssText='--tag:'+friendCSS(r)+';transform:translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate('+(r.edge>0?'-100%':r.edge<0?'0':'-50%')+',-100%) scale('+size.toFixed(2)+');z-index:'+Math.max(1,900-Math.round(gap))
   }
  }
 }
 for(const [id,t] of friendTags)if(!here.has(id)){t.el.remove?.();friendTags.delete(id)}
}
