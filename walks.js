// Grounded sidewalk panels and a shared pedestrian graph. Use actual path
// centrelines when present. Infer the remaining edges from the road widths.
const pathNodes=[],seats=[],lowProps=[],propCells=new Map();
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
 for(const e of segments){
  const {x,z,c,s,r,L}=e,road=r>=4,count=Math.ceil(L/(road?2.45:5));
  for(const sign of road?[-1,1]:[0]){
   let prev=null;
   const width=r>5?2.32:1.88,mid=sign*(r+.21+width/2);
   const at=(t,u=0)=>[x+c*t-s*(mid+sign*u),z+s*t+c*(mid+sign*u)];
   for(let i=0;i<count;i++){
    const a=L*i/count,b=L*(i+1)/count,[X,Z]=at((a+b)/2);
    if(!free(X,Z)){prev=null;continue}
    let junction=false,parallel=false;
    if(road)nearby(grid,X,Z,o=>{
     if(e===o)return;
     const dx=X-o.x,dz=Z-o.z,t=clamp(dx*o.c+dz*o.s,0,o.L),d=(dx-t*o.c)**2+(dz-t*o.s)**2;
     if(o.r>=4&&d<(o.r+.19)**2)junction=true;
     if(o.r<4&&d<1.65**2&&Math.abs(c*o.c+s*o.s)>.87)parallel=true
    });
    const n=node(X,Z);link(n,prev);prev=n;
    if(!road||junction||parallel||isPlaza(X,Z)||onSteps(X,Z)&&!yorkNear(X,Z,2)||!free(...at(a,width*.48))||!free(...at(b,width*.48)))continue;
    group(X,Z);
    const w=width/2,low=Math.min(a,L-b)<2.1||crosswalks.some(q=>Math.abs(q.p[0]-X)<8&&Math.hypot(q.p[0]-X,q.p[1]-Z)<r+2.4);
    const P=(t,u,h)=>{const p=at(t,u);return point(p,ground(...p)+h)};
    const y=low?.026:.087;
    // Follow the ground closely where it dips toward the foot of a stair.
    const fine=stairCells.has(stairKey(X,Z))?6:1;
    const strip=(l,r,h,col,t=b)=>{
     const m=r-l>1?fine:1,T=i=>a+(t-a)*i/fine,U=j=>l+(r-l)*j/m;
     for(let i=0;i<fine;i++)for(let j=0;j<m;j++)quad(P(T(i),U(j),h),P(T(i+1),U(j),h),P(T(i+1),U(j+1),h),P(T(i),U(j+1),h),13,col)
    };
    strip(-w,w,y,shade([.702,.682,.633],1-.024*(i%3)),b-.021);
    strip(-w,-w+.16,y+.008,[.81,.79,.73]);
    for(const u of [-w,w])for(let k=0;k<fine;k++){
     const t=a+(b-a)*k/fine,T=a+(b-a)*(k+1)/fine;quad(P(t,u,-.07),P(T,u,-.07),P(T,u,y),P(t,u,y),13,ash)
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
 const seen=new Set();let main=[];
 for(const n of pathNodes)if(!seen.has(n)){
  const set=[n];seen.add(n);
  for(const p of set)for(const q of p.adj)if(!seen.has(q)){seen.add(q);set.push(q)}
  if(set.length>main.length)main=set
 }
 pathNodes.length=0;for(const n of main)pathNodes.push(n);
 startRoaming();campusWalks=studentPaths()
}
