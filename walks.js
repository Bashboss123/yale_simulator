// Grounded sidewalk panels and a shared pedestrian graph. Use actual path
// centrelines when present. Infer the remaining edges from the road widths.
const pathNodes=[],seats=[],lowProps=[],propCells=new Map();
// Somebody who sits down looks toward (s,-c): the back of the seat is on the other side.
function prop(x,z,c,s,w,d,h,seat=false){
 const b={x,z,c,s,w,d,h,y:ground(x,z),seat};lowProps.push(b);
 if(seat)seats.push(b);
 for(let i=Math.floor((x-w-d)/6);i<=Math.floor((x+w+d)/6);i++)
 for(let j=Math.floor((z-w-d)/6);j<=Math.floor((z+w+d)/6);j++){
  const k=i*65536+j;if(!propCells.has(k))propCells.set(k,[]);propCells.get(k).push(b)
 }
}
function supportAt(x,z){
 let top=-Infinity;
 for(const b of propCells.get(Math.floor(x/6)*65536+Math.floor(z/6))||[]){
  const a=x-b.x,r=z-b.z;
  if(Math.abs(a*b.c+r*b.s)<b.w/2+.06&&Math.abs(r*b.c-a*b.s)<b.d/2+.06)top=Math.max(top,b.y+b.h)
 }
 return top
}
// Top of a fence, garden wall or planter low enough to climb, or -Infinity.
function hurdleTop(x,z){
 const h=heightAt(x,z);
 return h>.4&&h<2.3&&!gardenBlock(x,z)?ground(x,z)+h:-Infinity
}
const footing=(x,z)=>Math.max(supportAt(x,z),hurdleTop(x,z));
// A jump that nearly clears what is ahead gets a push over the top of it.
function vault(p,vx,vz,feet){
 const l=Math.hypot(vx,vz);if(l<.6||p.h<.3||p.v< -4)return;
 for(const d of [.38,.75]){
  const gap=footing(p.x+vx/l*d,p.z+vz/l*d)-feet;
  if(gap>0&&gap<.95)p.v=Math.max(p.v,Math.sqrt(28*(gap+.16)))
 }
}
function resetWalks(){
 pathNodes.length=seats.length=lowProps.length=0;propCells.clear();resting=null;perched=false
}
function buildWalks(){
 if(!campusActive)return;
 const segments=[],grid=new Map(),nodes=new Map();
 function index(map,x,z,item){
  const key=Math.floor(x/9)*65536+Math.floor(z/9);
  if(!map.has(key))map.set(key,[]);map.get(key).push(item)
 }
 function link(a,b){
  if(a&&b&&a!==b&&!a.adj.includes(b)&&!footGated(a,b)){a.adj.push(b);b.adj.push(a)}
 }
 function node(x,z){
  const n={x,z,adj:[]};index(nodes,x,z,n);pathNodes.push(n);return n
 }
 for(const l of lines)if(l.campus&&!l.under)for(let i=1;i<l.p.length;i++){
  const [x,z]=l.p[i-1],[a,b]=l.p[i],L=Math.hypot(a-x,b-z);
  if(L<.2||Math.abs(x)>1450||Math.abs(z)>1530)continue;
  const e={x,z,L,c:(a-x)/L,s:(b-z)/L,r:l.w*.5};
  segments.push(e);
  for(let j=0;j<=Math.ceil(L/5);j++){
   const t=L*j/Math.ceil(L/5);index(grid,x+t*e.c,z+t*e.s,e)
  }
 }
 function nearby(map,x,z,fn){
  const k=Math.floor(x/9)*65536+Math.floor(z/9);
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(const e of map.get(k+i*65536+j)||[])fn(e)
 }
 const free=(x,z)=>!heightAt(x,z)&&!doorBlocks(x,z,.26)&&!gardenBlock(x,z)&&!cryptLocal(x,z)?.every((v,i)=>i?v>0&&v<22:Math.abs(v)<8);
 // The slabs of two streets meet at a corner on the line halfway between the curbs, and
 // none of them reaches into a carriageway.
 function cut(p,n,k){
  const out=[];
  for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length],u=a[0]*n[0]+a[1]*n[1]-k,v=b[0]*n[0]+b[1]*n[1]-k;
   if(u>=0)out.push(a);if(u>=0!==v>=0){const t=u/(u-v);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}
  }
  return out
 }
 // Where a street bends, both pieces run on to the line through the bend.
 function bendsOf(e){
  return [0,1].map(end=>{
   const x=e.x+e.c*e.L*end,z=e.z+e.s*e.L*end,w=end?1:-1;let best=null;
   nearby(grid,x,z,o=>{
    if(o===e||o.r<4)return;
    const near=Math.hypot(o.x-x,o.z-z)<.1?1:Math.hypot(o.x+o.c*o.L-x,o.z+o.s*o.L-z)<.1?-1:0;if(!near)return;
    const c=o.c*near,s=o.s*near,turn=(c*e.c+s*e.s)*w;if(turn>.55&&(!best||turn>best.turn))best={turn,c,s}
   });
   if(!best)return null;
   const n=[e.c*w+best.c,e.s*w+best.s],l=Math.hypot(...n);n[0]/=-l;n[1]/=-l;
   return {n,k:x*n[0]+z*n[1],more:(e.r+2.6)*Math.tan(Math.acos(Math.min(1,best.turn))/2)}
  })
 }
 function cutsAt(e,sign,X,Z,bends){
  const all=bends.filter(Boolean).filter(q=>Math.abs(X*q.n[0]+Z*q.n[1]-q.k)<4).map(q=>[q.n,q.k]);
  const N=[-e.s*sign,e.c*sign],K=e.x*N[0]+e.z*N[1]+e.r,seen=new Set([e]);
  nearby(grid,X,Z,o=>{
   if(o.r<4||seen.has(o))return;seen.add(o);
   const dx=X-o.x,dz=Z-o.z,along=dx*o.c+dz*o.s,t=clamp(along,0,o.L),a=o.x+o.c*t,b=o.z+o.s*t,d=Math.hypot(X-a,Z-b);
   if(d>o.r+5||d<.05)return;
   const n=[(X-a)/d,(Z-b)/d],k=a*n[0]+b*n[1]+o.r;all.push([n,k+.19]);
   // Halfway between the two curbs.
   const m=[n[0]-N[0],n[1]-N[1]],l=Math.hypot(...m);
   if(along>0&&along<o.L&&l>.35)all.push([m.map(v=>v/l),(k-K)/l])
  });
  return all
 }
 for(const e of segments){
  const {x,z,c,s,r,L}=e,road=r>=4,count=Math.ceil(L/(road?2.45:5)),bends=road?bendsOf(e):null;
  for(const sign of road?[-1,1]:[0]){
   let prev=null;
   const width=r>5?2.32:1.88,mid=sign*(r+.21+width/2);
   const at=(t,u=0)=>[x+c*t-s*(mid+sign*u),z+s*t+c*(mid+sign*u)];
   for(let i=0;i<count;i++){
    const a=L*i/count,b=L*(i+1)/count,[X,Z]=at((a+b)/2);
    if(!free(X,Z)){prev=null;continue}
    let parallel=false;
    if(road)nearby(grid,X,Z,o=>{
     if(e===o)return;
     const dx=X-o.x,dz=Z-o.z,t=clamp(dx*o.c+dz*o.s,0,o.L),d=(dx-t*o.c)**2+(dz-t*o.s)**2;
     if(o.r<4&&d<1.65**2&&Math.abs(c*o.c+s*o.s)>.87)parallel=true
    });
    const n=node(X,Z);link(n,prev);prev=n;
    if(!road||parallel||isPlaza(X,Z)||!free(...at(a,width*.48))||!free(...at(b,width*.48)))continue;
    let sunk=false;nearby(grid,X,Z,o=>{if(o===e||o.r<4)return;const u=X-o.x,v=Z-o.z,t=clamp(u*o.c+v*o.s,0,o.L);if(Math.hypot(u-t*o.c,v-t*o.s)<o.r-1.5)sunk=true});
    if(sunk)continue;
    group(X,Z);
    const w=width/2,low=Math.min(a,L-b)<2.1||crosswalks.some(q=>Math.abs(q.p[0]-X)<8&&Math.hypot(q.p[0]-X,q.p[1]-Z)<r+2.4);
    const y=low?.026:.087,A=i||!bends[0]?a:a-bends[0].more,B=i<count-1||!bends[1]?b:b+bends[1].more;
    const cuts=cutsAt(e,sign,X,Z,bends);
    // Slabs run up to the first tread or the last one, whichever end of the stair is here.
    let covered=false;
    if(!yorkNear(X,Z,2))for(const f of stairCells.get(stairKey(X,Z))||[]){
     if(f.well){covered||=onSteps(X,Z);continue}
     const u=X-f.a[0],v=Z-f.a[1],d=u*f.dx+v*f.dz,q=v*f.dx-u*f.dz,H=f.w/2+(f.ramp||0),far=f.length+(f.landing||0);
     if(d<-2.6||d>far+2.6||Math.abs(q)>H+2.6)continue;
     // Keep the side of the stair on which the slab lies furthest out.
     const out=[-d,d-far,q-H,-q-H],k=out.indexOf(Math.max(...out));
     const n=[[-f.dx,-f.dz],[f.dx,f.dz],[-f.dz,f.dx],[f.dz,-f.dx]][k],m=[0,far,H,H][k];
     cuts.push([n,f.a[0]*n[0]+f.a[1]*n[1]+m+.01])
    }
    if(covered)continue;
    const up=(p,h)=>point(p,ground(...p)+h);
    // Follow the ground closely where it dips toward the foot of a stair.
    const fine=stairCells.has(stairKey(X,Z))?6:1;
    const strip=(l,r,h,col,t=B,rim=false)=>{
     const m=r-l>1?fine:1,T=i=>A+(t-A)*i/fine,U=j=>l+(r-l)*j/m;
     for(let i=0;i<fine;i++)for(let j=0;j<m;j++){
      let p=[at(T(i),U(j)),at(T(i+1),U(j)),at(T(i+1),U(j+1)),at(T(i),U(j+1))];const whole=p;
      for(const q of cuts){p=cut(p,...q);if(p.length<3)break}
      if(p.length<3)continue;
      for(let k=1;k<p.length-1;k+=2)quad(up(p[0],h),up(p[k],h),up(p[k+1],h),up(p[Math.min(k+2,p.length-1)],h),13,col);
      if(rim)for(let k=0;k<p.length;k++){
       const a=p[k],b=p[(k+1)%p.length];if(p===whole||dist(a,b)<.02)continue;
       quad(up(a,-.07),up(b,-.07),up(b,h),up(a,h),13,ash)
      }
     }
    };
    strip(-w,w,y,shade([.702,.682,.633],1-.024*(i%3)),B-.021,true);
    strip(-w,-w+.16,y+.008,[.81,.79,.73]);
    for(const u of [-w,w])for(let k=0;k<fine;k++){
     let p=[at(A+(B-A)*k/fine,u),at(A+(B-A)*(k+1)/fine,u)];
     for(const q of cuts){p=cut(p,...q).slice(0,2);if(p.length<2)break}
     if(p.length>1)quad(up(p[0],-.07),up(p[1],-.07),up(p[1],y),up(p[0],y),13,ash)
    }
   }
  }
 }
 // Bridge junctions, including mapped path fragments and street crossings.
 for(const n of pathNodes){
  nearby(nodes,n.x,n.z,q=>{
   const dx=q.x-n.x,dz=q.z-n.z;
   if(dx<0||Math.abs(dx)>6||Math.abs(dz)>6||q===n||dx*dx+dz*dz>(n.adj.length<2?36:13))return;
   if(n.adj.includes(q)||!free(n.x+dx*.5,n.z+dz*.5))return;
   link(n,q)
  })
 }
 // Where all four crosswalks open together, people cross on the paint and nowhere else.
 for(const l of trafficLights)if(l.split){
  const by=crosswalks.filter(q=>Math.hypot(q.p[0]-l.x,q.p[1]-l.z)<20),ends=[];
  for(const n of pathNodes)if(Math.hypot(n.x-l.x,n.z-l.z)<36)for(const m of n.adj.slice()){
   let deep=9;for(let k=1;k<8;k++)deep=Math.min(deep,streetGap(n.x+(m.x-n.x)*k/8,n.z+(m.z-n.z)*k/8));
   if(deep<-.35){n.adj=n.adj.filter(o=>o!==m);m.adj=m.adj.filter(o=>o!==n)}
  }
  const dry=pathNodes.filter(n=>Math.hypot(n.x-l.x,n.z-l.z)<34&&streetGap(n.x,n.z)>.1);
  for(const q of by){
   let last=null;const tip=s=>{let d=q.w/2-1.5;while(d<q.w/2+5&&streetGap(q.p[0]+q.dx*d*s,q.p[1]+q.dz*d*s)<.45)d+=.25;return d*s},a=tip(-1),b=tip(1);
   for(let k=0;k<=4;k++){
    const t=a+(b-a)*k/4,n=node(q.p[0]+q.dx*t,q.p[1]+q.dz*t);link(n,last);last=n;
    if(k%4)continue;ends.push(n);
    for(const m of dry.slice().sort((u,v)=>Math.hypot(u.x-n.x,u.z-n.z)-Math.hypot(v.x-n.x,v.z-n.z)).slice(0,3))if(streetGap((n.x+m.x)/2,(n.z+m.z)/2)>-.3)link(n,m)
   }
  }
  for(const a of ends)for(const b of ends)if(a!==b&&Math.hypot(a.x-b.x,a.z-b.z)<11){let ok=true;for(let k=1;k<6;k++)ok&&=streetGap(a.x+(b.x-a.x)*k/6,a.z+(b.z-a.z)*k/6)>-.3;if(ok)link(a,b)}
 }
 const seen=new Set();let main=[];
 for(const n of pathNodes)if(!seen.has(n)){
  const set=[n];seen.add(n);
  for(const p of set)for(const q of p.adj)if(!seen.has(q)){seen.add(q);set.push(q)}
  if(set.length>main.length)main=set
 }
 pathNodes.length=0;for(const n of main)pathNodes.push(n);
 startRoaming();campusWalks=studentPaths()
}
