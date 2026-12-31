// Traffic lights at the junctions where OpenStreetMap records them. Each one
// stays green for one street until somebody on the other is waiting, like real
// lights with sensors, so nobody sits at a red with an empty street in front.
// Cars, shuttles, motorcycles, patrol cars and people all ask lightFor.
let signalSpots=[];
const trafficLights=[],lightCells=new Map(),lightCell=48;
const lightTimes={least:7,most:24,amber:3.1,clear:1.2,walk:7};
// Where College Street, Prospect Street and Grove Street meet, the streets don't line up, so
// cars turning from one side block those from the other. Each street there gets a green of its
// own, and people get one in which every car waits and all four crosswalks are open.
const splitJunctions=[[277.7,-68.6]],walkTurn=3;
function buildSignals(){
 trafficLights.length=0;lightCells.clear();
 if(!campusActive)return;
 // The two halves of a wide or staggered junction work as one.
 const groups=[];
 for(const p of signalSpots){
  const near=groups.filter(g=>g.some(q=>dist(p,q)<21));
  const all=[p,...near.flat()];for(const g of near)groups.splice(groups.indexOf(g),1);groups.push(all)
 }
 const byEnd=new Map(),key=p=>Math.round(p[0])+'/'+Math.round(p[1]);
 for(const e of roadEdges){e.signal=null;const k=key(e.q);if(!byEnd.has(k))byEnd.set(k,[]);byEnd.get(k).push(e)}
 const ending=p=>{const out=[];for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++)for(const e of byEnd.get((Math.round(p[0])+i)+'/'+(Math.round(p[1])+j))||[])if(dist(e.q,p)<2.6)out.push(e);return out};
 for(const spots of groups){
  const inner=p=>spots.some(q=>dist(p,q)<2.6);
  const arrive=spots.flatMap(p=>ending(p)).filter((e,i,l)=>!inner(e.p)&&l.indexOf(e)===i);
  if(!arrive.length)continue;
  const main=arrive.reduce((a,b)=>b.w>a.w||b.w===a.w&&b.len>a.len?b:a);
  const x=spots.reduce((s,p)=>s+p[0],0)/spots.length,z=spots.reduce((s,p)=>s+p[1],0)/spots.length;
  const light={x,z,arms:[],heads:[],two:false,phase:trafficLights.length%2,c:'g',age:trafficLights.length%5,want:[-9,-9],lock:[0,0]};
  // Every street that meets here, including one-way streets leading away.
  for(const e of arrive){
   const phase=Math.abs(e.dx*main.dx+e.dz*main.dz)>.72?0:1;
   const cross=Math.max(8,...arrive.filter(o=>Math.abs(o.dx*e.dx+o.dz*e.dz)<.72).map(o=>o.w),...e.next.filter(o=>Math.abs(o.dx*e.dx+o.dz*e.dz)<.72).map(o=>o.w));
   if(phase)light.two=true;
   // Walk back from the junction to the stop line, over short pieces of street.
   let back=cross/2+3.6,on=e;
   // The line lies a step before the crosswalk of this street.
   for(const q of crosswalks){
    const u=e.q[0]-q.p[0],v=e.q[1]-q.p[1],along=u*e.dx+v*e.dz,skew=Math.abs(q.dx*e.dx+q.dz*e.dz);
    if(along>1&&along<cross/2+11&&Math.abs(u*e.dz-v*e.dx)<4&&skew<.6)back=Math.max(back,along+2.7+Math.min(3,skew*e.w/2))
   }

   while(on.len<back+1){
    const from=on.into.filter(o=>o.dx*on.dx+o.dz*on.dz>.8&&!inner(o.q));
    if(from.length!==1){back=Math.min(back,on.len-.6);break}
    back-=on.len;on=from[0]
   }
   if(back<0||on.signal)continue;
   // The left lane of a one-way street obeys the lamps of the right one.
   if(e.lane<0&&arrive.includes(e.twin)){on.signal={ctl:light,phase,at:on.len-back};continue}
   const arm={e:on,node:e.q,dx:e.dx,dz:e.dz,w:e.w,phase,setback:cross/2+3.6};
   on.signal={ctl:light,phase,at:on.len-back};light.arms.push(arm)
  }
  for(const o of spots.flatMap(p=>arrive.flatMap(e=>e.next)).filter((o,i,l)=>l.indexOf(o)===i&&!inner(o.q)))
   if(!light.arms.some(a=>a.dx*o.dx+a.dz*o.dz< -.9))light.arms.push({out:true,node:o.p,dx:-o.dx,dz:-o.dz,w:o.w,phase:Math.abs(o.dx*main.dx+o.dz*main.dz)>.72?0:1,setback:9});
  if(!light.arms.some(a=>a.e))continue;
  if(!light.two)light.phase=0;
  if(splitJunctions.some(p=>Math.hypot(p[0]-x,p[1]-z)<8)&&light.two){
   light.split=true;light.want=[-9,-9,-9,-9];light.lock=[0,0,0,0];light.phase=0;
   for(const e of arrive)if(e.signal?.ctl===light&&e.signal.phase&&e.dz>0)e.signal.phase=2;
   for(const a of light.arms)if(a.e){a.phase=a.phase&&a.dz>0?2:a.phase;if(a.e.signal)a.e.signal.phase=a.phase}
  }
  trafficLights.push(light);
  const r=Math.ceil(34/lightCell);
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const k=(Math.floor(x/lightCell)+i)+'/'+(Math.floor(z/lightCell)+j);if(!lightCells.has(k))lightCells.set(k,[]);lightCells.get(k).push(light)}
 }
}
// Phase 1 is the crossing street, or a pause for walkers where there is none.
function lightsStep(dt){
 const {least,most,amber,clear,walk}=lightTimes;
 for(const l of trafficLights){
  l.age+=dt;if(l.split){splitStep(l);continue}
  const other=1-l.phase,asked=time-l.want[other]<.5,busy=time-l.want[l.phase]<.5;
  if(l.c==='g'){
   const walking=l.phase&&!l.two;
   if(walking?l.age>walk:asked&&l.age>least&&(!busy||l.age>most)){l.c='y';l.age=walking?amber:0}
  }else if(l.c==='y'){if(l.age>amber){l.c='r';l.age=0}}
  else if(l.age>clear&&time>l.lock[other]){l.phase=other;l.c='g';l.age=0}
 }
}
function splitStep(l){
 const {least,amber,clear,walk}=lightTimes,wants=k=>time-l.want[k]<.5,people=l.phase===walkTurn;
 let next=-1;for(let i=1;i<4&&next<0;i++)if(wants((l.phase+i)%4))next=(l.phase+i)%4;
 if(l.c==='g'){
  if(people?l.age>walk:next>=0&&l.age>least&&(!wants(l.phase)||l.age>(l.phase?9:17))){l.c=people?'r':'y';l.age=0}
 }else if(l.c==='y'){if(l.age>amber){l.c='r';l.age=0}}
 // The next green waits until people are across and the last car has left the middle.
 else if(l.age>clear&&time>l.lock[0]&&(l.age>9||!middleBusy(l))){l.phase=next<0?(people?0:l.phase):next;l.c='g';l.age=0}
}
function middleBusy(l){
 for(const list of [fleet,shuttleBuses,riders,patrols()])for(const c of list)if(!c.parked&&!c.wreck&&Math.hypot(c.x-l.x,c.z-l.z)<9.5)return true;
 return false
}
// What one street sees now: g, y or r.
function lightFor(light,phase){return light.phase===phase&&(light.two||!phase)?light.c:'r'}
// May somebody this far from the stop line keep going? On amber only if it is
// too late to stop comfortably. Asking also tells the light that they are there.
function lightOpen(light,phase,gap,speed){
 light.want[phase]=time;
 const c=lightFor(light,phase);
 return c==='g'||c==='y'&&gap<speed*speed/(2*3.4)+.8&&gap+2<speed*(lightTimes.amber-light.age)
}
// People may step off while the cars of that street have a fresh red.
function walkOpen(light,phase){if(light.split)return light.phase===walkTurn&&light.c==='g'&&light.age<lightTimes.walk-.5;return light.phase!==phase&&light.c==='g'&&(light.age<6||time-light.want[phase]>.5)}
// Distance to a stop line that says no, or Infinity. Looks along this piece of
// street and onto the next one.
function redAhead(e,t,go,speed,nose=2.5){
 let s=e.signal,d=s?s.at-t-nose:Infinity;
 if((!s||d< -1.4)&&go?.signal){s=go.signal;d=e.len-t+s.at-nose}
 if(!s||d< -1.4||d>30)return Infinity;
 return lightOpen(s.ctl,s.phase,d,speed)?Infinity:d
}
// Don't enter a junction that traffic can't leave.
function boxFull(c){
 const s=c.e.signal;if(!s||!c.go)return false;
 const d=s.at-c.t-2.5;if(d< -1||d>13||c.e.next.length<1)return false;
 let e=c.go,far=c.e.len-c.t;
 for(let i=0;i<3&&e;i++){
  for(const o of e.traffic||[])if(o!==c&&o.s<.8&&far+o.t<s.at-c.t+20&&far+o.t>s.at-c.t+9)return true;
  far+=e.len;if(far>30)break;e=e.next.length===1?e.next[0]:null
 }
 return false
}
// Should somebody walking on heading a wait at the curb here? They cross a
// street while its own cars have a red light and enough time is left.
function curbWait(x,z,a){
 const list=lightCells.get(Math.floor(x/lightCell)+'/'+Math.floor(z/lightCell));if(!list)return false;
 const u=Math.sin(a),v=-Math.cos(a);
 for(const light of list){
  if(Math.abs(light.x-x)>34||Math.abs(light.z-z)>34)continue;
  for(const arm of light.arms){
   const p=x-arm.node[0],q=z-arm.node[1],along=-(p*arm.dx+q*arm.dz);
   if(along<-1.2||along>arm.setback+7)continue;
   const side=-p*arm.dz+q*arm.dx,toward=(-u*arm.dz+v*arm.dx)*-Math.sign(side),edge=Math.abs(side)-arm.w/2;
   if(edge<-.35||edge>1.25||toward<.5)continue;
   if(!walkOpen(light,arm.phase)){light.want[light.split?walkTurn:1-arm.phase]=time;return true}
   if(light.split){light.lock[0]=Math.max(light.lock[0],time+arm.w/1.25);continue}
   light.lock[arm.phase]=Math.max(light.lock[arm.phase],time+arm.w/1.3)
  }
 }
 return false
}
// Distance from a point to the edge of the closest street, negative on the street itself.
// Each 24 m square remembers the streets that can be the closest one from anywhere in it.
let curbCells=new Map(),curbCount=0;
function curbsNear(x,z){
 if(curbCount!==roadEdges.length){curbCells.clear();curbCount=roadEdges.length}
 const i=Math.floor(x/24),j=Math.floor(z/24),k=i*65536+j;let list=curbCells.get(k);
 if(!list){
  const X=(i+.5)*24,Z=(j+.5)*24;let least=Infinity;
  const all=roadEdges.map(e=>{
   const a=X-e.p[0],b=Z-e.p[1],t=clamp(a*e.dx+b*e.dz,0,e.len),d=Math.hypot(a-e.dx*t,b-e.dz*t)-e.w/2;
   least=Math.min(least,d);return d
  });
  // Twice the way from the middle of the square to its corner, and a little more.
  list=roadEdges.filter((e,n)=>all[n]<=least+34);curbCells.set(k,list)
 }
 return list
}
function curbClear(x,z){
 let best=99;
 for(const e of curbsNear(x,z)){
  const a=x-e.p[0],b=z-e.p[1],t=clamp(a*e.dx+b*e.dz,0,e.len);
  best=Math.min(best,Math.hypot(a-e.dx*t,b-e.dz*t)-e.w/2)
 }
 return best
}
// A sidewalk with a block behind it, not a scrap of paving between two streets.
function onCorner(x,z){
 for(let k=0;k<8;k++)if(curbClear(x+4.5*Math.cos(k*PI/4),z+4.5*Math.sin(k*PI/4))>3.4)return true;
 return false
}
// Distance from a point to the closest painted street, or to the closest path or drive,
// negative on top of one. Unlike curbClear it also knows streets without traffic.
let streetCells=null;
function indexStreets(){
 streetCells=new Map();
 for(const l of lines)if(!l.court&&!l.under)for(let i=1;i<l.p.length;i++){
  const [x,z]=l.p[i-1],[X,Z]=l.p[i],L=Math.hypot(X-x,Z-z);if(L<.05)continue;
  const s={x,z,u:(X-x)/L,v:(Z-z)/L,L,r:l.w/2,wide:l.w>5},m=s.r+10;
  for(let a=Math.floor((Math.min(x,X)-m)/24);a<=Math.floor((Math.max(x,X)+m)/24);a++)
  for(let b=Math.floor((Math.min(z,Z)-m)/24);b<=Math.floor((Math.max(z,Z)+m)/24);b++){
   const k=a*65536+b;if(!streetCells.has(k))streetCells.set(k,[]);streetCells.get(k).push(s)
  }
 }
}
function streetGap(x,z,wide=true){
 let best=10;
 for(const s of streetCells?.get(Math.floor(x/24)*65536+Math.floor(z/24))||[]){
  if(s.wide!==wide)continue;
  const a=x-s.x,b=z-s.z,t=clamp(a*s.u+b*s.v,0,s.L);
  best=Math.min(best,Math.hypot(a-s.u*t,b-s.v*t)-s.r)
 }
 return best
}
// A traffic island: paving with streets on every side of it.
function onIsland(x,z){
 const seen=new Set(['0,0']),queue=[[0,0]];
 for(let n=0;n<queue.length;n++)for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const a=queue[n][0]+i,b=queue[n][1]+j,k=a+','+b;
  if(seen.has(k)||streetGap(x+a*2,z+b*2)<.2)continue;
  if(seen.add(k).size>220)return false;
  queue.push([a,b])
 }
 return true
}
// The spot on a sidewalk closest to where a lamppost would fall, or nothing.
function lampSpot(x,z){
 const fits=(a,b)=>streetGap(a,b)>.7&&streetGap(a,b,false)>.35&&!heightAt(a,b)&&!doorBlocks(a,b,.35);
 if(fits(x,z)&&!onIsland(x,z))return [x,z];
 for(let r=1;r<=16;r+=.75)for(let k=0;k<20;k++){
  const a=x+r*Math.cos(k*PI/10),b=z+r*Math.sin(k*PI/10);
  if(fits(a,b)&&streetGap(a,b)<4&&!onIsland(a,b)&&!trees.some(t=>Math.hypot(t[0]-a,t[1]-b)<1.3))return [a,b]
 }
 return null
}
// Poles stand on the far right corner with an arm over the street, like the
// ones along Elm Street. Lamps are drawn live so they can change.
function lightPosts(){
 const poles=[],steel=[.62,.65,.66],box=[.055,.06,.058],amber=[.93,.7,.12];
 for(const light of trafficLights){
  light.heads=[];
  for(const arm of light.arms){
   if(arm.out)continue;
   const {dx,dz,w,node,setback}=arm,at=(f,r)=>[node[0]+dx*f-dz*r,node[1]+dz*f+dx*r];
   // Stay off every street that meets here and out of walls and doorways: try the far
   // corner first, then further along the curb, then the near corner, and a traffic
   // island only where there is nothing else. The arm ends above the right-hand lane.
   let f=setback-2.6,r=w/2+1.1,base=at(f,r),best=Infinity;
   for(const near of [0,1])for(let k=0;k<15;k++)for(const s of [1.1,.7,1.6,2.3,3.1,4.2,5.4]){
    const g=near?-setback+1.2-k*.8:setback-2.6+(k%2?-1:1)*Math.ceil(k/2)*1.2,q=at(g,w/2+s),score=near*9+k+Math.abs(s-1.1)+(streetGap(...q,false)<.25?6:0);
    if(score>=best||curbClear(...q)<=.45||!onCorner(...q)||poles.some(o=>dist(o,q)<1)||heightAt(...q)||doorBlocks(...q,.3)||vehicleAt(...q))continue;
    const cost=score+(onIsland(...q)?30:0);
    if(cost<best){best=cost;f=g;r=w/2+s;base=q}
   }
   arm.pole=base;poles.push(base);registerPole(...base);
   group(...base);
   const y=ground(...base),heading=Math.atan2(dx,-dz),reach=Math.min(r-w*.25,8.5);
   cube(base[0],y,base[1],.42,.42,.34,13,shade(steel,.8),heading);
   for(let i=0;i<8;i++){
    const A=i*PI/4,B=A+PI/4,ring=(t,R,h)=>[base[0]+R*Math.cos(t),y+h,base[1]+R*Math.sin(t)];
    quad(ring(A,.12,.3),ring(B,.12,.3),ring(B,.085,6),ring(A,.085,6),13,shade(steel,.78+.22*Math.cos(A-1)));
   }
   const tip=at(f,r-reach);
   beamBetween([base[0],y+5.55,base[1]],[tip[0],y+5.95,tip[1]],.13,steel);
   // One head over the lane and one on the pole, three lamps each.
   const head=(p,h)=>{
    const c=(R,F,H)=>[p[0]-dz*R+dx*F,h+H,p[1]+dx*R+dz*F];
    cube(p[0],h-.06,p[1],.36,.26,1.12,13,box,heading);
    quad(c(-.27,-.135,-.14),c(.27,-.135,-.14),c(.27,-.135,1.14),c(-.27,-.135,1.14),13,shade(box,.8));
    quad(c(.27,.14,-.14),c(-.27,.14,-.14),c(-.27,.14,1.14),c(.27,.14,1.14),13,shade(amber,.55));
    for(let i=0;i<3;i++)for(let k=0;k<4;k++){
     // Short visors shade the lamps.
     const A=PI*k/4,B=A+PI/4,m=.17+i*.33,q=(t,F)=>c(.135*Math.cos(t),F,m+.135*Math.sin(t));
     quad(q(A,-.14),q(B,-.14),q(B,-.33),q(A,-.33),13,box)
    }
    light.heads.push({x:p[0],y:h,z:p[1],dx,dz,phase:arm.phase})
   };
   head(at(f,r-reach+.25),y+4.86);head(at(f-.24,r-.05),y+3.15);
   // Walk signal, facing people who cross this street from the other side.
   const q=at(f-.05,r-.28);
   cube(q[0],y+2.25,q[1],.2,.42,.42,13,box,heading);
   light.heads.push({walk:true,x:q[0]+dz*.12,y:y+2.27,z:q[1]-dx*.12,dx:-dz,dz:dx,phase:arm.phase,w});
   // Stop line across the lanes that lead in.
   const e=arm.e,oneway=!roadEdges.some(o=>o.p===e.q&&o.q===e.p||dist(o.p,e.q)<.05&&dist(o.q,e.p)<.05);
   const L=e.signal.at,P=(t,s)=>{const [a,b]=lanePoint(e,t,s);return [a,ground(a,b)+.045,b]};
   for(let i=0,n=4,from=oneway?-w/2+.5:.35,to=w/2-.5;i<n;i++){
    const s=from+(to-from)*i/n,t=from+(to-from)*(i+1)/n;
    quad(P(L+.1,s),P(L+.1,t),P(L+.55,t),P(L+.55,s),13,[.86,.87,.85])
   }
  }
 }
}
function beamBetween(a,b,s,color){
 const d=b.map((v,i)=>v-a[i]),n=Math.hypot(d[0],d[2])||1,sx=-d[2]/n*s/2,sz=d[0]/n*s/2,h=s/2;
 const ring=p=>[[p[0]+sx,p[1]+h,p[2]+sz],[p[0]-sx,p[1]+h,p[2]-sz],[p[0]-sx,p[1]-h,p[2]-sz],[p[0]+sx,p[1]-h,p[2]+sz]],A=ring(a),B=ring(b);
 for(let i=0;i<4;i++){const j=(i+1)%4;quad(A[i],A[j],B[j],B[i],13,shade(color,[1.1,.85,.6,.85][i]))}
}
function drawSignals(){
 const on={g:[.04,1.15,.42],y:[1.5,.85,.06],r:[1.7,.12,.07]},off={g:[.05,.13,.09],y:[.16,.12,.045],r:[.16,.045,.04]};
 for(const light of trafficLights){
  if(Math.hypot(light.x-cam[0],light.z-cam[2])>210)continue;
  for(const h of light.heads){
   // Only from the side the lamps face.
   if((cam[0]-h.x)*h.dx+(cam[2]-h.z)*h.dz>0)continue;
   // Far away, lamps sit a little prouder and the lit one grows, so it still reads.
   const far=Math.hypot(cam[0]-h.x,cam[2]-h.z),c=(R,H,F=-.15-far*.0025)=>[h.x-h.dz*R+h.dx*F,h.y+H,h.z+h.dx*R+h.dz*F],s=lightFor(light,h.phase);
   if(h.walk){
    const go=walkOpen(light,h.phase),flash=s==='r'&&!go&&Math.sin(time*7)<0,col=go?[1.9,1.95,1.8]:flash?[.16,.07,.03]:[2.3,.85,.15];
    const bar=(l,r,b,t)=>quad(c(l,b),c(r,b),c(r,t),c(l,t),13,col);
    if(go){bar(-.03,.04,.13,.27);bar(-.02,.05,.29,.35);bar(-.09,-.03,.04,.15);bar(.03,.09,.04,.15);bar(-.1,.1,.2,.235)}
    else{bar(-.09,.08,.06,.21);for(let i=0;i<4;i++)bar(-.09+i*.043,-.06+i*.043,.21,.33);bar(.08,.115,.12,.24)}
    continue
   }
   for(const [i,k] of ['g','y','r'].entries()){
    const lit=s===k,col=(lit?on:off)[k],m=.17+i*.33,R=lit?Math.min(.26,.14+far*.0016):.13,p=t=>c(R*Math.cos(t),m+R*Math.sin(t),lit?-.16-far*.003:undefined);
    for(let j=0;j<4;j++){const A=j*PI/4;quad(p(A),p(A+PI/4),p(A+PI),p(A+PI+PI/4),13,col)}
   }
  }
 }
}
