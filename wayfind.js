// How everyone who walks to class finds the way: one connected network of footpaths and
// sidewalks, and the shortest distance to each destination worked out from its door.
let campusWalks=null;
function studentPaths(){
 const cells=new Map(),index=new Map(),list=[];
 for(const n of pathNodes){
  const q={p:[n.x,n.z],links:[],i:list.length,road:streetGap(n.x,n.z)<.2};index.set(n,q);list.push(q);
  const k=Math.floor(n.x/12)*65536+Math.floor(n.z/12);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(q)
 }
 for(const n of pathNodes){const q=index.get(n);for(const m of n.adj){const b=index.get(m);if(b&&b!==q)q.links.push(b)}}
 // The closest node to a point, looking outward ring by ring.
 const node=([x,z])=>{
  const I=Math.floor(x/12),J=Math.floor(z/12);let best=null,d=Infinity;
  for(let r=0;r<120&&d>Math.max(0,r-1)*12;r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j+=Math.abs(i)===r?1:2*r||1)
   for(const q of cells.get((I+i)*65536+J+j)||[]){const e=Math.hypot(q.p[0]-x,q.p[1]-z);if(e<d){d=e;best=q}}
  return best
 };
 const around=(x,z,r)=>{
  const out=[];for(let i=Math.floor((x-r)/12);i<=Math.floor((x+r)/12);i++)for(let j=Math.floor((z-r)/12);j<=Math.floor((z+r)/12);j++)for(const q of cells.get(i*65536+j)||[])out.push(q);
  return out
 };
 return {group:walkers,list,node,around,fields:new Map(),jobs:new Map(),changed:0,minute:-2}
}
// Walking in the street costs extra, so people cross it rather than follow it.
const wayCost=(a,b)=>dist(a.p,b.p)*(a.road&&b.road?2.2:1);
// Meters to walk from every node to one place. Worked out a piece at a time, so that the
// picture never stops for it, and again when a stretch turns out to be closed.
function wayField(map,goal){
 const old=map.fields.get(goal);
 if((!old||old.changed!==map.changed&&time-old.at>2)&&!map.jobs.has(goal)){
  const from=map.node([goal[4],goal[5]]);
  if(from){const far=new Float32Array(map.list.length).fill(1e9);far[from.i]=0;map.jobs.set(goal,{far,rows:[[from]],m:0,k:0,changed:map.changed})}
 }
 return old?.far
}
function wayWork(map,most=3500){
 for(const [goal,q] of map.jobs){
  for(;q.m<q.rows.length;q.m++,q.k=0){
   const row=q.rows[q.m]||[];
   for(;q.k<row.length;q.k++){
    if(most--<0)return;
    const a=row[q.k],d0=q.far[a.i];if(d0<q.m-1)continue;
    for(const b of a.links){const d=d0+wayCost(a,b);if(d<q.far[b.i]-.01){q.far[b.i]=d;(q.rows[Math.floor(d)]??=[]).push(b)}}
   }
   q.rows[q.m]=null
  }
  map.jobs.delete(goal);
  if(!map.fields.has(goal)&&map.fields.size>=34)map.fields.delete(map.fields.keys().next().value);
  map.fields.set(goal,{far:q.far,changed:q.changed,at:time})
 }
}
// The next stretch from a node toward the goal. People differ a little in which of two
// similar ways they like. A stretch that turns out to be blocked leaves the network.
function wayOn(tr,map,here,prev){
 const far=wayField(map,tr.goal);let best=Infinity,next=null,way=null;
 // Cut off from the rest of campus by something closed.
 if(far?.[here.i]>1e8)return false;
 for(const n of here.links.slice()){
  const left=far?far[n.i]:Math.hypot(n.p[0]-tr.goal[4],n.p[1]-tr.goal[5]),closer=!far||left<far[here.i]-.2;
  const score=left+wayCost(here,n)+(closer?((n.i*7+tr.id*13)%11)*.45:60)+(n===prev?25:0);
  if(score>=best)continue;
  const w=footWay(here,n);
  if(!w||w.end){here.links=here.links.filter(q=>q!==n);n.links=n.links.filter(q=>q!==here);map.changed++;continue}
  best=score;next=n;way=w
 }
 if(!next)return false;
 tr.a=here;tr.b=next;tr.way=way;tr.len=way.len;return true
}
function campusPeriod(map){
 if(map.minute===clockMinute)return;
 const label=campusSky?.label||'10:30 AM',h=parseInt(label)%12+(/PM/i.test(label)?12:0),m=parseInt(label.split(':')[1]);
 map.minute=clockMinute;map.late=h<6||h>=23;
 map.rush=h>=8&&h<18&&(m>48||m<5);
 map.period=Math.floor((h*60+m)/50);
 map.targets=map.late?[1,0]:h<8?[8,15,4]:h===12||h===18?[15,15,9,1]:
  h<17?[21,16,19,4,2,5,12]:h<20?[8,15,7,1]:[2,3,2,1,0];
}
function newTrip(w,a){w.trip={a,b:a,left:0,len:0,id:Math.floor(w.off*73),count:0,wait:0,cycle:w.off,gone:Math.floor(w.off*31)%70}}
function studentStep(w,map,dt){
 if(!w.trip){const u=w.off/w.len%2,k=u<1?u:2-u;newTrip(w,map.node([blend(w.p[0],w.q[0],k),blend(w.p[1],w.q[1],k)]))}
 const tr=w.trip;if(!tr.a){tr.lost=true;return}
 if(tr.period!==map.period){
  tr.period=map.period;
  tr.goal=sites[map.targets[(tr.id+map.period)%map.targets.length]];
  tr.speed=(1.06+(tr.id%11)*.054)*(map.rush?1.34:1);
 }
 if(!tr.way){if(!wayOn(tr,map,tr.a,null)){tr.lost=true;return}tr.left=tr.len}
 if(tr.wait>0){tr.wait-=dt;w.halted=false}
 else{
  // Wait for the light before stepping off the curb.
  if(w.face!==undefined&&w.distance<48400&&(w.distance<90*90?mustWait:curbWait)(w.x,w.z,w.course??w.face)){w.halted=true;w.face=w.course??w.face;return}
  w.halted=false;
  // The path waits for a body that was held up.
  const go=dt*tr.speed*(weather===2?1.21:1)*(w.ride?3.1:1)*clamp(1.6-(w.gap||0),0,1);
  tr.left-=go;tr.gone=(tr.gone||0)+go;
  for(let k=0;tr.left<=0&&k<8;k++){
   const here=tr.b,over=tr.left;let prev=tr.a;
   const far=wayField(map,tr.goal),rest=far?far[here.i]:Infinity;
   if(rest<8+(tr.id%8)*4&&!here.road||rest<.1){
    // There. A pause by the door, then on to the next place.
    tr.count++;tr.gone=0;tr.wait=here.road?0:5+(tr.id+tr.count)%8;prev=null;
    for(let j=0;j<6;j++){tr.goal=sites[map.targets[(tr.id+map.period+tr.count+j)%map.targets.length]];if(Math.hypot(here.p[0]-tr.goal[4],here.p[1]-tr.goal[5])>70)break;if(j>3)tr.goal=sites[(tr.id*7+tr.count)%14]||tr.goal}
   }else if(tr.gone>90+(tr.id%9)*22&&!here.road&&streetGap(...here.p)>1.4){
    tr.gone=0;tr.count++;if((tr.count+tr.id)%3===0)tr.wait=1.6+(tr.id%7)*(map.rush?.21:.69)
   }
   if(!wayOn(tr,map,here,prev)){if(w.shown&&w.distance<70*70){tr.wait=6;tr.left=0;break}tr.lost=true;return}
   tr.left=tr.len+over
  }
 }
 [w.x,w.z,w.course]=footSpot(tr.way,tr.len-tr.left);w.face=w.course;
 if(tr.wait>0){
  if((w.x-player.x)**2+(w.z-player.z)**2<16)w.face=Math.atan2(player.x-w.x,w.z-player.z);
  else w.face+=Math.sin(tr.id)*.78
 }
}
// Paths near the player stay as busy as a campus at midday: somebody far out of sight
// starts their next walk from around a corner instead, on a way that leads past.
let recruitAt=0,recruitTurn=0;
function recruit(map){
 if(time<recruitAt||map.late||mode===2||!map.list.length)return;recruitAt=time+.35/crowdSpots.length;
 const at=crowdSpots[recruitTurn++%crowdSpots.length],mine=at===player,ahead=mine&&dir?[dir[0],dir[2]]:[Math.sin(at.a),-Math.cos(at.a)],from=w=>w.x===undefined?1e9:(w.x-at.x)**2+(w.z-at.z)**2;
 let near=0,about=0;for(const w of walkers)if(w.distance<76*76&&from(w)<76*76){about++;if(w.shown&&from(w)<60*60)near++}
 if(about>20||near>=(weather===2?6:campusSky?.night>.6?7:14))return;
 const spare=walkers.find(w=>!w.act&&!w.hit&&!w.ride&&!w.shown&&!(w.distance<130*130));if(!spare)return;
 const ring=map.around(at.x,at.z,72),k=Math.floor(Math.random()*ring.length);
 for(let i=0;i<Math.min(ring.length,90);i++){
  const n=ring[(k+i*37)%ring.length],dx=n.p[0]-at.x,dz=n.p[1]-at.z,d=dx*dx+dz*dz;
  if(d<40*40||d>72*72||n.road||n.links.length<2||dx*ahead[0]+dz*ahead[1]>.35*Math.sqrt(d)&&d<62*62||crowdSpots.some(p=>p!==at&&Math.hypot(p.x-n.p[0],p.z-n.p[1])<40)||heightAt(...n.p)||passers.some(q=>Math.hypot(q.x-n.p[0],q.z-n.p[1])<5))continue;
  // Somewhere on the far side of the player, and not the same place for everyone.
  const goals=sites.filter(s=>{if(!s)return false;const u=s[4]-at.x,v=s[5]-at.z,L=Math.hypot(u,v);return L>30&&L<420&&-(u*dx+v*dz)>.35*L*Math.sqrt(d)});
  if(!spare.trip)newTrip(spare,n);
  const t=spare.trip,goal=goals.length?goals[Math.floor(Math.random()*goals.length)]:t.goal;if(!goal||!wayField(map,goal)){recruitAt=time+.05;return}
  if(wayField(map,goal)[n.i]>1e8)continue;
  Object.assign(t,{a:n,b:n,way:null,lost:false,stand:null,left:0,len:0,wait:0,goal,gone:0});
  Object.assign(spare,{px:undefined,gap:0,pace:0,vx:0,vz:0,lag:0,mate:null,ox:0,oz:0,lx:0,lz:0,words:null,halted:false,x:n.p[0],z:n.p[1],distance:d,idle:0,rested:time+Math.random()*6});return
 }
}
