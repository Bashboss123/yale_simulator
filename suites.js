// The doors of the residential colleges' main rooms, and walking about inside them. The player
// stays in view, as in the rest of the game. Each door is found by walking from a point in the
// court toward the wall it belongs to, so it sits flush whatever the range's angle.
const rescoDoorPlan=[
 // id, frame, start u, v, direction, search words, kind, leaf width, leaf color
 ['bk','bkS',13.5,3,0,1,'Berkeley College','berkeley'],['bk','bkN',-17,8,-1,0,'Berkeley College (North)','berkeley north music room'],
 ['gh','gh',.7,8,0,1,'Grace Hopper College','grace hopper calhoun'],['br','br',-37.6,-14.45,-1,0,'Branford College','branford'],
 ['sy','sy',12,30,0,-1,'Saybrook College','saybrook'],['je','je',23.3,-1,0,1,'Jonathan Edwards College','jonathan edwards je'],
 ['tc','tc',-17.2,13.2,1,0,'Trumbull College','trumbull'],['td','td',-3,-1.5,1,0,'Timothy Dwight College','timothy dwight td'],
 ['sm','sm',-27.6,-35,-1,0,'Silliman College','silliman'],['pc','pc',5,-37.5,0,-1,'Pierson College','pierson'],
 ['bf','bf',-13.85,-46.35,-.7,-.72,'Benjamin Franklin College','benjamin franklin'],['pm','pm',-27.2,19.4,0,1,'Pauli Murray College','pauli murray'],
 ['es','es',17.5,7.5,.8,.6,'Ezra Stiles College','ezra stiles'],['mc','mc',-19.6,-15.4,.7,-.7,'Morse College','morse'],
 ['brl','br',0,24,0,1,'Branford College Library','branford calliope reading',' · Calliope Court'],['jet','je',1.93,24,0,-1,'Taft Library','jonathan edwards je weir hall carrels',' · Jonathan Edwards College']
];
const rescoDoorLook={bk:[[.34,.19,.1],'stone'],gh:[[.72,.46,.18],'stone'],br:[[.6,.34,.14],'stone'],sy:[[.4,.23,.12],'stone'],je:[[.45,.27,.13],'stone'],brl:[[.5,.3,.15],'stone'],jet:[[.10,.10,.11],'stone'],tc:[[.38,.22,.12],'stone'],td:[[.95,.94,.9],'white'],sm:[[.12,.13,.14],'white'],pc:[[.05,.05,.06],'white'],bf:[[.42,.27,.15],'stone'],pm:[[.4,.24,.13],'stone'],es:[[.07,.07,.08],'plain'],mc:[[.07,.07,.08],'plain']};
let rescoDoors=[];
function setupRescoDoors(){
 for(const d of rescoDoors){const i=academicDoors.indexOf(d);if(i>=0)academicDoors.splice(i,1)}
 rescoDoors=[];if(!campusActive||!buildings.some(b=>b.name==='Branford College'))return;
 for(const [key,frame,u,v,du,dv,name,q,place] of rescoDoorPlan){
  if(!rescoSuites[key])continue;
  const F=rescoFrame(frame),o=F.at(u,v),e=F.at(u+du,v+dv),L=dist(o,e),dx=(e[0]-o[0])/L,dz=(e[1]-o[1])/L;
  let t=0;while(t<14&&(heightAt(o[0]+dx*t,o[1]+dz*t)||0)<3)t+=.05;
  if(t>=14)continue;
  const hit=[o[0]+dx*t,o[1]+dz*t];let best=1.6,n=[-dx,-dz];
  for(const b of buildings)for(const ring of [b.p,...(b.holes||[])])for(let i=0;i<ring.length;i++){
   const a=ring[i],c=ring[(i+1)%ring.length],l=dist(a,c);if(l<.6||Math.abs(a[0]-hit[0])>l+3||Math.abs(a[1]-hit[1])>l+3)continue;
   const ux=(c[0]-a[0])/l,uz=(c[1]-a[1])/l,s=(hit[0]-a[0])*ux+(hit[1]-a[1])*uz,k=Math.abs((hit[0]-a[0])*uz-(hit[1]-a[1])*ux);
   if(s<-.1||s>l+.1||k>=best)continue;
   const m=[uz,-ux],f=m[0]*dx+m[1]*dz;if(Math.abs(f)<.45)continue;
   best=k;n=f>0?[-m[0],-m[1]]:m
  }
  const p=[hit[0]+n[0]*1.05,hit[1]+n[1]*1.05],family=rescoDoors.filter(d=>d.key===key);
  const door={id:name.split(' (')[0],key,index:family.length,title:name+(place||' · Dining hall'),q:q+(place?' college library':' college dining hall common room library'),p,aim:hit,wall:hit,n,build:kit=>{const m=rescoSuites[key](suiteKit(kit));if(m.starts)[m.x,m.z,m.a]=m.starts[door.index]||m.starts[0];return m}};
  if(name.includes('(North)'))door.title='Berkeley College (North) · Music room';
  rescoDoors.push(door);academicDoors.push(door)
 }
}
// A pair of leaves in a stone or white frame with a lantern each side.
function drawRescoDoors(){
 for(const d of rescoDoors){
  const [x,z]=d.wall,[nx,nz]=d.n,Y=ground(...d.p),[wood,kind]=rescoDoorLook[d.key],a=Math.atan2(nx,-nz);
  group(x,z);
  const P=(s,h,o)=>[x-nz*s+nx*(o+.13),Y+h,z+nx*s+nz*(o+.13)],box=(s,h,o,w,t,v,c,id=13)=>{const q=P(s,h,o+t/2);cube(q[0],q[1],q[2],w,t,v,id,c,a)};
  const trim=kind==='white'?[1.02,1.0,.95]:kind==='plain'?[.62,.58,.52]:[.86,.79,.67],W=kind==='plain'?1.9:d.key==='pm'?1.5:2.1,H=kind==='plain'?2.5:2.35,leaf=(W-.06)/2;
  for(const s of [-1,1]){
   box(s*(W/2+.17),-.4,-.12,.34,.36,H+.42,trim);box(s*leaf/2+s*.015,.02,-.06,leaf,.1,H-.05,wood);
   box(s*leaf/2+s*.015,.25,.04,leaf-.34,.03,.75,shade(wood,.75));box(s*leaf/2+s*.015,1.2,.04,leaf-.34,.03,H-1.5,kind==='plain'||d.key==='sm'?[.32,.4,.44]:shade(wood,1.25));
   box(s*.12,1.02,.04,.05,.06,.18,[.85,.65,.3]);
   box(s*(W/2+.62),1.85,.02,.16,.2,.36,[.06,.06,.07]);box(s*(W/2+.62),1.9,.07,.13,.18,.26,[1.9,1.55,.95])
  }
  box(0,H,-.12,W+.68,.4,.3,trim);
  if(kind==='white'){for(let i=0;i<5;i++)box(0,H+.3+i*.11,-.1,W+.9-i*.52,.42,.12,trim)}
  else if(kind==='stone'){
   // A pointed blind arch over the lintel.
   for(let i=0;i<8;i++)for(const s of [-1,1]){const t=i/8,u=(i+1)/8,y=k=>H+.3+.72*Math.sqrt(Math.max(0,1-k*k)),r=W/2+.34;quad(P(s*t*r,H+.3,.22),P(s*u*r,H+.3,.22),P(s*u*r,y(u),.22),P(s*t*r,y(t),.22),13,shade(trim,.93));quad(P(s*t*r,y(t),-.1),P(s*u*r,y(u),-.1),P(s*u*r,y(u),.26),P(s*t*r,y(t),.26),13,trim)}
   box(0,H+.42,.2,.44,.05,.4,shade(wood,1.1))
  }
  box(0,-.3,0,W+.5,.75,.33,[.7,.68,.64])
 }
}
// Walking, camera and people inside a set of rooms.
function suiteTick(d,dt,ox,oz){
 if(d.house&&houseTick(d,ox,oz))return;
 const s=d.seat,floor=d.floor(d.x,d.z),moved=Math.hypot(d.x-ox,d.z-oz);
 if(moved>1e-4){const turn=Math.atan2(d.x-ox,oz-d.z)-(d.face??heading);d.face=(d.face??heading)+Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-16*dt))}
 else d.face??=heading;
 const pace=dt?moved/dt:0,run=clamp((pace-2.45)/2.9,0,1);
 phase+=moved*2*PI/(1.91+1.03*run);stride+=(clamp(pace/2.45,0,1)*(1+.23*run)-stride)*(1-Math.exp(-17*dt));
 const y=s?s.y+.78:floor+1.66;d.eye=d.eye==null||dt===0?y:d.eye+(y-d.eye)*(1-Math.exp(-dt*14));
 const X=s?s.x:d.x,Z=s?s.z:d.z,c=Math.cos(look),bx=-Math.sin(heading)*c,bz=Math.cos(heading)*c,by=-Math.sin(look);
 let t=0;const far=first?0:d.house?3.1:Math.min(3.1,armLength||3.1);
 while(t<far){const n=t+.12,px=X+bx*n,pz=Z+bz*n,py=d.eye+by*n;if(d.see?!d.see(px,py,pz):!d.air(px,pz)||py>d.lid(px,pz)-.2||py<d.floor(px,pz)+.2)break;t=n}
 d.arm=d.arm==null||t<d.arm||dt===0?t:d.arm+(t-d.arm)*(1-Math.exp(-dt*5));
 cam=[X+bx*d.arm,d.eye+by*d.arm,Z+bz*d.arm]
}
let suiteStrip=null,suiteMesh=null;
function drawSuitePeople(){
 const d=dorm,keep=batch,s=d.seat;batch=suiteStrip??=new Strip();batch.length=0;
 drawCast(d.guests);
 const x=s?s.x:d.x,z=s?s.z:d.z,floor=d.floor(x,z);
 if(!first&&Math.hypot(cam[0]-x,cam[1]-floor-1.2,cam[2]-z)>1.05){
  const from=batch.length;
  if(danActive())drawPlayableDan({...player,x,z,a:s?s.a:d.face,h:0,v:0});
  else person(x,z,s?s.a:d.face,phase,false,colors[hood],skins[skin],hairs[hair],s?0:stride,0,false,s?{sit:s.y-floor}:null,true);
  const lift=floor-ground(x,z);for(let i=from+1;i<batch.length;i+=9)batch.data[i]+=lift
 }
 drawRoomFriends();
 if(batch.length){
  if(!suiteMesh)suiteMesh=mesh(batch.view(),true);
  else{gl.bindBuffer(gl.ARRAY_BUFFER,suiteMesh.id);gl.bufferData(gl.ARRAY_BUFFER,batch.data,gl.DYNAMIC_DRAW,0,batch.length);suiteMesh.n=batch.length/9}
  draw(suiteMesh)
 }
 batch=keep
}
