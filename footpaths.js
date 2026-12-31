// Where people can walk, and how a body moves there. The mapped paths run straight through
// pillars, planters and closed gates, so each stretch is checked the first time somebody
// takes it: small obstacles get a way around, and a stretch that ends in a wall is left out.
const footSolid=(x,z)=>{
 if(heightAt(x,z)||doorBlocks(x,z,.2))return true;
 const top=supportAt(x,z);if(top-ground(x,z)>.3)return true;
 for(let i=Math.floor((x-.9)/8);i<=Math.floor((x+.9)/8);i++)for(let j=Math.floor((z-.9)/8);j<=Math.floor((z+.9)/8);j++)
  for(const o of obstacleCells.get(i*65536+j)||[])if(!o.broken&&Math.hypot(x-o.x,z-o.z)<Math.min(o.r,.65)+.2)return true;
 return false
};
// Under the roof of a building rather than in an archway or a gate.
function indoorsAt(x,z){
 if(passage(x,z)||collegeTransit(x,z)===1||highArchPass(x,z)>0)return false;
 for(const o of grid.get(gkey(x,z))||[])if(!(o.min>2.3)&&inside([x,z],o.p)&&!o.holes?.some(p=>inside([x,z],p)))return true;
 return false
}
// With a wide berth, posts and trunks keep their distance too.
const footFree=(x,z,r=.24)=>!footSolid(x,z)&&(r<.35||!footSolid(x+r,z)&&!footSolid(x-r,z)&&!footSolid(x,z+r)&&!footSolid(x,z-r))&&!heightAt(x+r,z)&&!heightAt(x-r,z)&&!heightAt(x,z+r)&&!heightAt(x,z-r)&&!indoorsAt(x,z);
function footLine(a,b,r){
 const L=dist(a,b),n=Math.ceil(L/.3);
 for(let i=0;i<=n;i++){const t=n?i/n:0;if(!footFree(blend(a[0],b[0],t),blend(a[1],b[1],t),r))return false}
 return true
}
// A short way around whatever stands between two clear points, or null.
function footDetour(a,b,room=.3){
 const S=.45,near=dist(a,b)/2+7,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,street=Math.min(streetGap(...a),streetGap(...b))<.2;
 const from=new Map([['0,0',null]]),queue=[[0,0]],at=(i,j)=>[a[0]+i*S,a[1]+j*S];let end=null;
 for(let n=0;n<queue.length&&n<2600;n++){
  const [i,j]=queue[n],p=at(i,j);if(dist(p,b)<S*1.1){end=[i,j];break}
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const k=(i+u)+','+(j+v);if(from.has(k))continue;from.set(k,[i,j]);const [x,z]=at(i+u,j+v);
   if(Math.hypot(x-mx,z-mz)<near&&footFree(x,z,room)&&(street||streetGap(x,z)>.1))queue.push([i+u,j+v])
  }
 }
 if(!end)return null;
 const way=[b];for(let q=end;q;q=from.get(q+''))way.push(at(...q));way.push(a);way.reverse();
 // Pull the way tight.
 const out=[a];for(let i=0;i<way.length-1;){let k=Math.min(way.length-1,i+24);while(k>i+1&&!footLine(way[i],way[k],room-.02))k--;out.push(way[k]);i=k}
 return out
}
// The way along one stretch of path from node to node: points and length, or null.
function footWay(a,b){
 const known=(a.ways??=new Map()).get(b);if(known!==undefined)return known;
 let pts=[a.p];const L=dist(a.p,b.p),n=Math.max(1,Math.ceil(L/.3)),at=i=>[blend(a.p[0],b.p[0],i/n),blend(a.p[1],b.p[1],i/n)];
 let open=!!L&&footFree(...a.p,.2),last=0;
 for(let i=1;open&&i<=n;i++){
  if(footFree(...at(i),.2)){if(i-last>1){const way=footDetour(at(last),at(i));if(way)pts.push(...way);else open=false}if(open)last=i}
 }
 // A path to somebody's front door ends on the doorstep, and people turn back there.
 if((!open||last<n)&&last*.3>5&&footFree(...a.p,.2)){
  const p=at(last-3),end={p,links:[a],ways:new Map()};if(pts.at(-1)!==a.p&&dist(a.p,pts.at(-1))>dist(a.p,p))pts.pop();pts.push(p);pts=pts.filter((p,i)=>!i||dist(p,pts[i-1])>.02);
  const far=[0];for(let i=1;i<pts.length;i++)far.push(far[i-1]+dist(pts[i-1],pts[i]));
  const way={pts,far,len:Math.max(.01,far.at(-1)),end};a.ways.set(b,way);
  end.ways.set(a,{pts:pts.slice().reverse(),far:far.map(v=>way.len-v).reverse(),len:way.len});return way
 }
 let way=null;
 if(open&&last===n){
  pts.push(b.p);pts=pts.filter((p,i)=>!i||dist(p,pts[i-1])>.02);const far=[0];for(let i=1;i<pts.length;i++)far.push(far[i-1]+dist(pts[i-1],pts[i]));
  if(far.at(-1)<L*2.2+9)way={pts,far,len:Math.max(.01,far.at(-1))}
 }
 a.ways.set(b,way);
 if(way)(b.ways??=new Map()).set(a,{pts:pts.slice().reverse(),far:way.far.map(v=>way.len-v).reverse(),len:way.len});
 return way
}
// The spot a distance along a way, and the direction there.
function footSpot(way,s){
 let i=1;while(i<way.pts.length-1&&way.far[i]<s)i++;
 const a=way.pts[i-1],b=way.pts[i],t=clamp((s-way.far[i-1])/Math.max(.001,way.far[i]-way.far[i-1]),0,1);
 return [blend(a[0],b[0],t),blend(a[1],b[1],t),Math.atan2(b[0]-a[0],a[1]-b[1])]
}
// Put a trip on an open stretch: the one it is on, else another from either end.
function footStart(tr){
 for(const [a,b] of [[tr.a,tr.b],[tr.b,tr.a]]){
  for(const n of [b,...a.links]){const way=footWay(a,n);if(way){const same=a===tr.a&&n===tr.b;tr.a=a;tr.b=way.end||n;tr.way=way;tr.left=same?Math.min(tr.left,way.len):way.len;tr.len=way.len;return true}}
 }
 return false
}
// Somewhere beside the path to stand for a while, away from doors and other people.
function footPause(w){
 const tr=w.trip;if(tr.stand&&Math.hypot(tr.stand.px-w.px,tr.stand.pz-w.pz)<.5)return tr.stand;
 const taken=walkers.filter(q=>q!==w&&q.trip?.stand&&(q.trip.wait>0||q.halted)&&Math.abs(q.px-w.px)<9&&Math.abs(q.pz-w.pz)<9).map(q=>q.trip.stand).concat(campusPeople().filter(q=>Math.abs(q.x-w.px)<9&&Math.abs(q.z-w.pz)<9));
 let best={x:w.px,z:w.pz,px:w.px,pz:w.pz},gap=-1;
 for(let k=0;k<22;k++){
  const r=.8+.17*k,a=k*2.4+tr.id,x=w.px+r*Math.cos(a),z=w.pz+r*Math.sin(a);
  if(streetGap(x,z)<(w.halted?.35:.7)||Math.abs(ground(x,z)-ground(w.px,w.pz))>.5||entrances.some(d=>Math.hypot(d.x-x,d.z-z)<d.w+1.6)||!footLine([w.px,w.pz],[x,z],.24))continue;
  const g=Math.min(1.25,...taken.map(q=>Math.hypot(q.x-x,q.z-z)));if(g>gap+.02){gap=g;best={x,z,px:w.px,pz:w.pz}}if(g>=1.25)break
 }
 return tr.stand=best
}
// Turn no faster than a person can.
const footTurn=(a,b,dt)=>{const d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+clamp(d*(1-Math.exp(-8*dt)),-4.6*dt,4.6*dt)};
// Move a body toward a spot: smoothly, around other people, never into anything solid. The
// legs and the face follow the movement that really happened.
function footMove(w,x,z,most,dt,idle){
 const dx=x-w.x,dz=z-w.z,d=Math.hypot(dx,dz);
 if(!(d<7)){w.x=x;w.z=z;w.vx=w.vz=w.pace=0;w.lag=0;return}
 // Somebody waiting on a scooter keeps their place while others step around them.
 if(w.ride&&w.halted&&d<1){w.vx=w.vz=w.pace=w.lag=0;return}
 const want=Math.min(most,d*3.2);let u=d>.02?dx/d*want:0,v=d>.02?dz/d*want:0;
 if(w.distance<50*50){
  // Held up for a moment, people turn a shoulder and squeeze past. Those who stand need less room.
  const tight=(d<.5&&(w.halted||w.trip?.wait>0)?.78:1)*(1-.5*clamp(((w.lag||0)-1)/1.5,0,1));
  const push=(X,Z,room,k)=>{let a=w.x-X,b=w.z-Z,r=Math.hypot(a,b);room*=tight;
   if(r<.02){a=.02*Math.cos(w.trip?.id||0);b=.02*Math.sin(w.trip?.id||0);r=.02}
   if(r<room){
   // Give way sideways when walking straight at somebody.
   const f=k*(room-r)/room/r,toward=-(u*a+v*b)/r;u+=a*f;v+=b*f;
   if(toward>.2){const s=(dx*b-dz*a>0?1:-1)*Math.min(toward,1.4)*(room-r)/room*1.5/r;u+=b*s;v-=a*s}
  }};
  for(const q of passers){if(q===w||q.hit||q.act?.kind==='help')continue;push(q.x,q.z,.95,3.6);if(q.mate&&q.mate.t>time-.2)push(q.mate.x,q.mate.z,.8,2.2)}
  for(const q of lifePeople)if(q.group!==w&&!q.group?.trip&&!q.hit)push(q.x,q.z,.85,2.6);
  if(mode<2)push(player.x,player.z,.8,2.4);
  for(const q of friendBodies)push(q.x,q.z,.8,2.4);
  for(const q of campusPeople())push(q.x,q.z,.85,2.4)
 }
 const top=Math.max(most,1.1),l=Math.hypot(u,v);if(l>top){u*=top/l;v*=top/l}
 const k=1-Math.exp(-7*dt);w.vx=blend(w.vx||0,u,k);w.vz=blend(w.vz||0,v,k);
 let X=w.x+w.vx*dt,Z=w.z+w.vz*dt;const slow=d>.9&&Math.hypot(w.vx,w.vz)<.25;
 // Anybody held up for long steps through rather than standing there for good.
 w.lag=d>1.1?(w.lag||0)+dt:Math.max(0,(w.lag||0)-2*dt);
 if(w.distance<70*70&&w.lag<4&&!clearStep(X,Z)&&clearStep(w.x,w.z)){
  if(clearStep(X,w.z)){Z=w.z;w.vz=0}else if(clearStep(w.x,Z)){X=w.x;w.vx=0}else{X=w.x;Z=w.z;w.vx=w.vz=0}
 }
 if(w.distance<50*50){const x=w.x,z=w.z;w.x=X;w.z=Z;footPart(w,dt);X=w.x;Z=w.z;w.x=x;w.z=z}
 const step=Math.hypot(X-w.x,Z-w.z),pace=step/Math.max(.001,dt);w.x=X;w.z=Z;w.pace=blend(w.pace||0,pace,1-Math.exp(-9*dt));
 if(w.trip)w.trip.cycle+=step*3.72;
 w.face=footTurn(w.face??0,w.pace>.3&&!slow?Math.atan2(w.vx,-w.vz):idle,dt)
}
// Two bodies never share a spot: whoever moves is eased out of the other.
function footPart(w,dt){
 const near=w.lag>1.8?.36:.5;
 for(const list of [passers,lifePeople])for(const q of list){
  if(q===w||q.group===w||q.hit||q.act?.kind==='help'||q.act?.who===w)continue;
  let a=w.x-q.x,b=w.z-q.z,r=Math.hypot(a,b);if(r>near)continue;
  if(r<.02){a=Math.cos(w.trip.id);b=Math.sin(w.trip.id);r=1}
  const s=Math.min(near-Math.hypot(w.x-q.x,w.z-q.z),1.7*dt);
  for(const t of [0,1.1,-1.1]){const c=Math.cos(t),d=Math.sin(t),x=w.x+(a*c-b*d)/r*s,z=w.z+(b*c+a*d)/r*s;if(clearStep(x,z)){w.x=x;w.z=z;break}}
 }
}
// Somebody standing about shuffles aside when others end up in the same place.
function footNudge(w,dt){
 let u=0,v=0;for(const list of [passers,lifePeople])for(const q of list)if(q!==w&&q.group!==w&&!q.hit){const a=w.x-q.x,b=w.z-q.z,r=Math.hypot(a,b);if(r<.75){const f=(.75-r)*2.4/Math.max(r,.05);u+=(a||.01)*f;v+=b*f}}
 const x=w.x+u*dt,z=w.z+v*dt;if((u||v)&&clearStep(x,z)){w.x=x;w.z=z;w.trip.cycle+=Math.hypot(u,v)*dt*3.72}
}
// One step toward a spot for the leaders, roommates and Handsome Dan, feeling past anything in the way.
function footSteer(v,x,z,step){
 const dx=x-v.x,dz=z-v.z,d=Math.hypot(dx,dz);if(d<.001)return 0;
 let go=Math.min(step,d),a=Math.atan2(dx,-dz);
 // Around people in the way, and slower while the body still turns.
 if(spotGap(v.x,v.z)<70){
  const s=Math.sin(a),c=-Math.cos(a);let best=1.5,side=0;
  for(const list of [passers,campusPeople(),lifePeople])for(const q of list){
   if(q===v||q.hit)continue;const X=q.x-v.x,Z=q.z-v.z,f=X*s+Z*c,r=-X*c+Z*s;if(f<.05||f>best||Math.abs(r)>.7)continue;best=f;side=r>0?-1:1
  }
  v.bend=blend(v.bend||0,side*(1.5-best)*1.1,.25);if(Math.abs(v.bend)>.03&&clearStep(v.x+.5*Math.sin(a+v.bend),v.z-.5*Math.cos(a+v.bend)))a+=v.bend
 }
 if(Number.isFinite(v.a))go*=Math.max(.2,Math.cos(a-v.a));
 if(spotGap(v.x,v.z)<90&&clearStep(v.x,v.z)&&!(v.stuck>4)){
  const turn=[0,.5,-.5,1,-1,1.5,-1.5].map(t=>t*(v.lean||1)).find(t=>clearStep(v.x+.42*Math.sin(a+t),v.z-.42*Math.cos(a+t)));
  if(turn===undefined){v.stuck=(v.stuck||0)+step;return 0}
  if(turn){v.lean=Math.sign(turn)*Math.sign(v.lean||1)*Math.sign(v.lean||1);v.stuck=(v.stuck||0)+step;a+=turn}else v.stuck=Math.max(0,(v.stuck||0)-step*.5)
 }else if(v.stuck>4&&clearStep(v.x+.4*Math.sin(a),v.z-.4*Math.cos(a)))v.stuck=0;
 v.x+=go*Math.sin(a);v.z-=go*Math.cos(a);v.want=a;return go
}
// Move the points of a loop off posts, walls and closed gates.
function footLoop(points){
 return points.map((p,i)=>{
  if(footFree(...p,.4))return p;
  const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],L=dist(a,b)||1,u=-(b[1]-a[1])/L,v=(b[0]-a[0])/L;
  for(let r=.3;r<3.2;r+=.3)for(const k of [1,-1])if(footFree(p[0]+u*r*k,p[1]+v*r*k,.4))return [p[0]+u*r*k,p[1]+v*r*k];
  return p
 }).reduce((out,p)=>{
  const a=out.at(-1);
  if(a&&!footLine(a,p,.38)){const way=footFree(...a,.2)&&footFree(...p,.2)&&dist(a,p)<30&&(footDetour(a,p,.4)||footDetour(a,p));if(way)out.push(...way.slice(1,-1))}
  out.push(p);return out
 },[])
}
// True when a closed gate or door stands between two points.
const footGated=(a,b)=>entrances.some(d=>{
 if(d.open||d.fixed||d.push||d.kind==='rotor'||Math.abs(d.x-a.x)>9||Math.abs(d.z-a.z)>9)return false;
 const f=p=>(p.x-d.x)*d.dx+(p.z-d.z)*d.dz,g=p=>(p.x-d.x)*d.dz-(p.z-d.z)*d.dx,t=f(a),u=f(b);
 return t*u<0&&Math.abs(g(a)+(g(b)-g(a))*t/(t-u))<d.w+.2
})
// Where a friend walks: alongside, or a step behind where the path is narrow.
function footMate(w,run){
 const m=w.mate??={r:.72,f:-.06,turn:0,x:w.x,z:w.z,t:0},pt=(r,f)=>localXZ(w.x,w.z,w.face,r,f),old=m.t<time-.5;
 if(old||!(m.next>time)){
  m.next=time+.25;const free=(r,f)=>{const p=pt(r,f);return clearStep(...p)&&!passers.some(q=>q!==w&&Math.hypot(q.x-p[0],q.z-p[1])<.42)};
  const s=[[.72,-.06],[-.72,-.06],[.36,-.8],[-.36,-.8],[0,-.95]].find(q=>free(...q));m.to=s||(old?null:[Math.sign(m.r||1)*.3,-.75])
 }
 const k=old?1:1-Math.exp(-3.4*Math.min(.1,time-m.t));if(m.to){
  // Changing sides leads around the back, not through the walker.
  const over=m.r*m.to[0]<0&&Math.abs(m.r)>.12;m.r=blend(m.r,over&&m.f>-.62?m.r:m.to[0],k);m.f=blend(m.f,over||Math.abs(m.r-m.to[0])>.5&&m.f<-.5?-.85:m.to[1],k)
 }
 m.turn=blend(m.turn,run?0:-Math.sign(m.r||1)*1.05,k);const gone=time-m.t,[X,Z]=pt(m.r,m.f);m.t=time;
 const go=(x,z)=>{const d=Math.hypot(x-m.x,z-m.z),t=old||d<.001?1:Math.min(1,gone*((w.pace||0)*1.3+2)/d);m.x=blend(m.x,x,t);m.z=blend(m.z,z,t);return m};
 if(m.to&&clearStep(X,Z)){m.seen=time;return go(X,Z)}
 // For a moment in a narrow place, closer behind.
 if(m.seen>time-2.5)for(const f of [-.55,-.35]){const [x,z]=pt(0,f);if(clearStep(x,z))return go(x,z)}
 return null
}
