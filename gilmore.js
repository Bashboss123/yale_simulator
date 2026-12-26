// The Irving S. Gilmore Music Library: a light court of 1931, roofed over in 1998.
// Plan: the library's visitor map of June 2025. Photographs, for looking only:
// hoadleymartinez.com/yale-music-library, yalealumnimagazine.com/blog_posts/4242,
// web.library.yale.edu/node/69036 and /69031,
// onlineexhibits.library.yale.edu/s/architecturalhistorysml/page/musiclibrary
// The mezzanine lies above the lobby, the desk and the offices. Its curved edge looks
// down on the reading room, and a balcony returns along the far end.
const gilDeck=4.14,gilDesks=[];
let gilUp=false,gilOnFlight=false,gilClimb=false,gilLevel=0;
// The stair: foot, direction in plan, 23 risers of 18 cm, going and half width.
const gilStair={u:24.8,d:53.06,x:Math.cos(.5),y:Math.sin(.5),n:23,going:.26,half:.98,run:5.98};
// Plan to stair: distance up the flight and distance to its left.
function gilAlong(u,d){const s=gilStair,a=u-s.u,b=d-s.d;return [a*s.x+b*s.y,b*s.x-a*s.y]}
function gilFrom(t,w){const s=gilStair;return [s.u+t*s.x-w*s.y,s.d+t*s.y+w*s.x]}
const gilTop=[gilFrom(5.98,1.05),gilFrom(5.98,-1.02)],gilEnd=40.4;
// Edge of the mezzanine: d for each u. A long curve meets the stair, a second one leaves it.
function gilFront(u){
 const [l,r]=gilTop,line=(p,q)=>p[1]+(q[1]-p[1])*(u-p[0])/(q[0]-p[0]);
 if(u<27.85)return 53.2+.02*(u-18.3)+.02755*(u-18.3)**2;
 if(u<l[0])return line([27.85,55.904],l);
 if(u<r[0])return line(l,r);
 const x=u-r[0];return r[1]+.46*x-.0228*x*x
}
const gilLine=(a,b,n=Math.max(1,Math.round((b-a)/.8)))=>Array.from({length:n+1},(_,k)=>{const u=a+(b-a)*k/n;return [u,gilFront(Math.min(u,b-1e-6))]});
const gilRails=[gilLine(18.3,gilTop[0][0]),[gilTop[1],...gilLine(gilTop[1][0],gilEnd).slice(1),[gilEnd,49.6]]];
function gilApart(u,d,list){
 let best=99;
 for(let k=1;k<list.length;k++){
  const [a,b]=list[k-1],[x,y]=[list[k][0]-a,list[k][1]-b],t=clamp(((u-a)*x+(d-b)*y)/(x*x+y*y||1),0,1);
  best=Math.min(best,Math.hypot(u-a-t*x,d-b-t*y))
 }
 return best
}
// Is there mezzanine floor at this place, with a margin to the rail and the walls?
function gilOver(u,d,gap=0){
 const side=gap?.74:0;
 if(u<18.3+side||u>43.8-side||d<49.6+side||d>66-side)return false;
 if(u<gilEnd&&d<gilFront(u))return false;
 return !gap||gilRails.every(list=>gilApart(u,d,list)>gap)
}
function gilRise(x,z){
 const q=smlXY(x,z);if(!q)return 0;
 const [s,w]=gilAlong(...q),S=gilStair,own=x===player.x&&z===player.z;
 let h=0;
 if(gilUp)h=gilDeck;
 else if(s>=0&&s<=S.run&&Math.abs(w)<=S.half)h=Math.min(S.n,s/S.going+.5)*.18;
 else if(!own&&gilLevel>2&&gilOver(...q))h=gilDeck;
 if(own)gilLevel=h;
 return h
}
// True or false where the stair and the mezzanine decide, null on the ground floor.
function gilWalk(x,z){
 const [u,d]=smlXY(x,z),[s,w]=gilAlong(u,d),[t,v]=gilAlong(...smlXY(player.x,player.z)),S=gilStair;
 const clear=Math.abs(w)<S.half-.27;
 if(gilUp){
  if(clear&&s>S.run-.6&&s<S.run+.5)return true;
  return gilOver(u,d,.36)&&!gilDesks.some(([X,D,a,l])=>Math.abs(u-X)<a&&Math.abs(d-D)<l)
 }
 if(t>=0&&t<=S.run&&Math.abs(v)<=S.half)return clear;
 if(s>-.05&&s<S.run+.3&&Math.abs(w)<S.half+.3)return clear&&t<0&&s<.4;
 return null
}
function gilStep(p){
 const q=smlXY(p.x,p.z);
 if(!q||smlIndex(...q)!==6){gilUp=gilOnFlight=gilClimb=false;return}
 const [s,w]=gilAlong(...q),S=gilStair,on=s>=0&&s<=S.run&&Math.abs(w)<=S.half;
 if(on)gilUp=false;
 else if(gilClimb&&s>S.run&&s<S.run+.6)gilUp=true;
 gilClimb=gilOnFlight=on
}
// Drawing tools on plan points [u,d].
function gilKit(P){
 const tone=(x,y)=>.9+.07*x-.06*y;
 // Upright box turned in plan: w along the angle, l across it. caps: 1 draws the top, 2 the bottom.
 function block(u,d,h,w,l,v,col,a=0,caps=h>.3?3:1){
  const c=Math.cos(a),s=Math.sin(a),q=(i,j,y)=>P(u+i*w/2*c-j*l/2*s,d+i*w/2*s+j*l/2*c,y),e=[[-1,-1],[1,-1],[1,1],[-1,1]];
  for(let k=0;k<4;k++){const [i,j]=e[k],[m,n]=e[(k+1)%4],x=(i+m)/2,y=(j+n)/2;quad(q(i,j,h),q(m,n,h),q(m,n,h+v),q(i,j,h+v),13,shade(col,tone(x*c-y*s,x*s+y*c)))}
  if(caps&1)quad(...e.map(([i,j])=>q(i,j,h+v)),13,shade(col,1.05));if(caps&2)quad(...e.map(([i,j])=>q(i,j,h)),13,shade(col,.7))
 }
 // Round bar through points [u,d,h].
 function tube(list,r,col,n=6){
  const rings=list.map((p,k)=>{
   const a=list[Math.max(0,k-1)],b=list[Math.min(list.length-1,k+1)],t=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...t)||1,f=Math.hypot(t[0],t[1]);
   const e=f>.001?[-t[1]/f,t[0]/f,0]:[1,0,0],g=f>.001?[-t[0]*t[2]/f/l,-t[1]*t[2]/f/l,f/l]:[0,1,0];
   return Array.from({length:n},(_,j)=>{const c=Math.cos(j*2*PI/n)*r,s=Math.sin(j*2*PI/n)*r;return P(p[0]+e[0]*c+g[0]*s,p[1]+e[1]*c+g[1]*s,p[2]+e[2]*c+g[2]*s)})
  });
  for(let k=1;k<rings.length;k++)for(let j=0;j<n;j++){const i=(j+1)%n;quad(rings[k-1][j],rings[k][j],rings[k][i],rings[k-1][i],13,shade(col,.88+.2*Math.sin((j+.5)*2*PI/n)))}
 }
 // A strip that follows a plan line: both faces, top and bottom. Heights are one number or a list, one per point.
 function ribbon(list,h0,h1,w,col,cap=1.06){
  const side=list.map((p,k)=>{const a=list[Math.max(0,k-1)],b=list[Math.min(list.length-1,k+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2]});
  const q=(k,s,h)=>P(list[k][0]+s*side[k][0],list[k][1]+s*side[k][1],h.length?h[k]:h);
  for(let k=1;k<list.length;k++){
   for(const s of [-1,1])quad(q(k-1,s,h0),q(k,s,h0),q(k,s,h1),q(k-1,s,h1),13,shade(col,tone(s*side[k][0]*2/w,s*side[k][1]*2/w)));
   quad(q(k-1,-1,h1),q(k,-1,h1),q(k,1,h1),q(k-1,1,h1),13,shade(col,cap));quad(q(k-1,-1,h0),q(k,-1,h0),q(k,1,h0),q(k-1,1,h0),13,shade(col,.62))
  }
  for(const k of [0,list.length-1])quad(q(k,-1,h0),q(k,1,h0),q(k,1,h1),q(k,-1,h1),13,shade(col,.85))
 }
 // A wall plane from p to q. t runs along it, z out of it toward s.
 function face(p,q,s){
  const len=Math.hypot(q[0]-p[0],q[1]-p[1]),x=(q[0]-p[0])/len,y=(q[1]-p[1])/len,n=[-y*s,x*s];
  return {len,light:tone(...n),angle:Math.atan2(y,x),plan:(t,z=0)=>[p[0]+x*t+n[0]*z,p[1]+y*t+n[1]*z],at:(t,h,z=0)=>P(p[0]+x*t+n[0]*z,p[1]+y*t+n[1]*z,h)}
 }
 // Four corners [t,h] on a wall. Brick keeps its courses from one piece to the next.
 function patch(f,c,z,id,col){
  const l=f.light,tints=Array.isArray(col[0])?col:c.map(()=>col);
  for(const k of [0,1,2,2,3,0])vertex(f.at(c[k][0],c[k][1],z),id===13?0:c[k][0]/2,id===13?0:-c[k][1]/2,id,shade(tints[k],l))
 }
 const crown=(h,x)=>h.top?h.top(x):h.hi+(h.rise||0)*Math.sqrt(Math.max(0,1-Math.abs(x-h.x)/h.w));
 const cuts=h=>{const n=h.n||(h.rise?6:1);return Array.from({length:n+1},(_,k)=>h.x-h.w+2*h.w*k/n)};
 // Wall with real openings. A hole is {x,w,lo,hi,rise,top,n}: center, half width, sill, spring, pointed rise.
 function wall(f,h0,h1,holes,o){
  const {id=13,col=white,deep=.22,reveal=shade(col,.75)}=o,head=typeof h1==='function'?h1:()=>h1;
  const xs=[0,f.len,...holes.flatMap(cuts),...(o.also||[])].filter(x=>x>=0&&x<=f.len).sort((a,b)=>a-b).filter((x,k,l)=>!k||x-l[k-1]>1e-4);
  for(let k=1;k<xs.length;k++){
   const a=xs[k-1],b=xs[k],m=(a+b)/2,open=holes.filter(h=>Math.abs(m-h.x)<h.w).sort((p,q)=>p.lo-q.lo);
   let l=h0,r=h0;
   for(const h of open){if(h.lo>Math.min(l,r)+.001)patch(f,[[a,l],[b,r],[b,h.lo],[a,h.lo]],0,id,col);l=crown(h,a);r=crown(h,b)}
   if(head(m)>Math.min(l,r)+.001)patch(f,[[a,l],[b,r],[b,head(b)],[a,head(a)]],0,id,col)
  }
  for(const h of holes){
   const D=h.deep||deep,C=h.reveal||reveal,x=cuts(h),L=h.x-h.w,R=h.x+h.w;
   for(const [t,g] of [[L,.86],[R,1]])quad(f.at(t,h.lo,0),f.at(t,h.lo,-D),f.at(t,crown(h,t),-D),f.at(t,crown(h,t),0),13,shade(C,g));
   if(h.lo>h0)quad(f.at(L,h.lo,0),f.at(R,h.lo,0),f.at(R,h.lo,-D),f.at(L,h.lo,-D),13,shade(C,1.15));
   for(let k=1;k<x.length;k++)quad(f.at(x[k-1],crown(h,x[k-1]),0),f.at(x[k],crown(h,x[k]),0),f.at(x[k],crown(h,x[k]),-D),f.at(x[k-1],crown(h,x[k-1]),-D),13,shade(C,.66));
   if(h.glass)for(let k=1;k<x.length;k++){
    const c=[[x[k-1],h.lo],[x[k],h.lo],[x[k],crown(h,x[k])],[x[k-1],crown(h,x[k-1])]],top=h.hi+(h.rise||0);
    for(const j of [0,1,2,2,3,0])vertex(f.at(c[j][0],c[j][1],-D),.509+.482*(c[j][0]-L)/(2*h.w),.491-.482*(c[j][1]-h.lo)/(top-h.lo),68,h.glass)
   }
   if(h.ring)trim(f,[[L-h.ring/2,h.lo],...x.map((t,k)=>[k?k===x.length-1?t+h.ring/2:t:t-h.ring/2,crown(h,t)+h.ring/2]),[R+h.ring/2,h.lo]],h.ring,.03,h.stone||reveal);
   if(h.sill)trim(f,[[L-.1,h.lo-.07],[R+.1,h.lo-.07]],.14,.09,h.stone||reveal)
  }
 }
 // Molding along points [t,h] of a wall: a face, a lit top and a dark underside.
 function trim(f,list,w,z,col){
  const off=list.map((p,k)=>{const a=list[Math.max(0,k-1)],b=list[Math.min(list.length-1,k+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return [-(b[1]-a[1])/l*w/2,(b[0]-a[0])/l*w/2]});
  const q=(k,s,e)=>f.at(list[k][0]+s*off[k][0],list[k][1]+s*off[k][1],e);
  for(let k=1;k<list.length;k++){
   quad(q(k-1,-1,z),q(k,-1,z),q(k,1,z),q(k-1,1,z),13,shade(col,f.light));
   quad(q(k-1,1,z),q(k,1,z),q(k,1,0),q(k-1,1,0),13,shade(col,1.08));quad(q(k-1,-1,z),q(k,-1,z),q(k,-1,0),q(k-1,-1,0),13,shade(col,.62))
  }
 }
 return {block,tube,ribbon,face,patch,wall,trim}
}
// The room itself. a,b,c,d are its walls in plan.
function specialRoom(i,a,b,c,d,t,B,P,slab,stop){
 if(t!=='music')return false;
 const cherry=[.44,.236,.145],dark=[.27,.138,.085],light=[.57,.355,.225],maple=[.76,.585,.4],steel=[.43,.385,.4],chrome=[.76,.77,.78],frost=[.62,.735,.67];
 const stone=[.84,.79,.69],ink=[.07,.075,.08],glow=[1.82,1.62,1.12],cream=[.9,.865,.77],leather=[.075,.105,.095],taupe=[1.58,1.5,1.38],brick=[.82,.79,.9];
 const {block,tube,ribbon,face,patch,wall,trim}=gilKit(P),F=.4,mid=(b+d)/2,half=(d-b)/2-F,bay=(c-a)/6,cell=(d-b)/4,S=gilStair;
 const day=[.98,1.04,1.08],lamplit=[1.5,1.22,.68],dusk=[.42,.47,.5];
 let turn=0;const lit=()=>[lamplit,dusk,day,lamplit,day,dusk,lamplit,day][turn++%8];
 gilDesks.length=0;
 // Partitions stop walkers and the camera on the ground floor, not above it.
 function bar(p,q){
  const n=Math.max(1,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/.6)),up=Math.abs(q[1]-p[1])>Math.abs(q[0]-p[0]);
  for(let k=0;k<n;k++){
   const at=j=>[0,1].map(m=>p[m]+(q[m]-p[m])*j/n),x=at(k),y=at(k+1),[l,r]=up?[x[1],y[1]]:[x[0],y[0]];
   smlWalls.push({get i(){return gilUp||gilLevel>2?-1:6},vertical:up,line:up?(x[0]+y[0])/2:(x[1]+y[1])/2,l:Math.min(l,r),r:Math.max(l,r),sign:1})
  }
 }
 // ---- Roof: a shallow vault of cream decking on five pairs of crossing steel arches.
 const roof=y=>11.72+1.64*(Math.sqrt(Math.max(0,1-(y/19.85)**2))-.9174)/.0826;
 for(let k=0;k<48;k++)for(let j=0;j<12;j++){
  const u=a+(c-a)*k/48,e=(c-a)/48,y=j=>-8.2+16.4*j/12,q=(m,n)=>P(u+m*e,mid+y(j+n),roof(y(j+n)));
  quad(q(0,0),q(1,0),q(1,1),q(0,1),13,shade(cream,(k%2?1.03:.95)*(1.05-.012*(j-5.5)**2/3)))
 }
 for(const y of [-3.4,3.4])tube([[a+F,mid+y,roof(y)-.1],[c-F,mid+y,roof(y)-.1]],.035,cream,5);
 // Curves in the plane across the room, as [y,h] from the middle.
 const arch=t=>{const r=1-t;return [-7.45*r**3-19.8*t*r*r-9.6*t*t*r+3.2*t**3,6.25*r**3+27.6*t*r*r+31.8*t*t*r+12.85*t**3]};
 const thick=.15;
 function rib(u,list,size,col=steel){
  const off=list.map((p,k)=>{const m=list[Math.max(0,k-1)],n=list[Math.min(list.length-1,k+1)],l=Math.hypot(n[0]-m[0],n[1]-m[1])||1,w=size(k/(list.length-1))/2;return [-(n[1]-m[1])/l*w,(n[0]-m[0])/l*w]});
  const q=(k,s,e)=>P(u+e*thick,mid+list[k][0]+s*off[k][0],list[k][1]+s*off[k][1]);
  for(let k=1;k<list.length;k++){
   for(const e of [-1,1])quad(q(k-1,-1,e),q(k,-1,e),q(k,1,e),q(k-1,1,e),13,shade(col,e<0?1.04:.92));
   for(const s of [-1,1]){const lift=off[k][1]*s>0;quad(q(k-1,s,-1.35),q(k,s,-1.35),q(k,s,1.35),q(k-1,s,1.35),13,shade(col,lift?1.16:.74))}
  }
 }
 // Plates round off the corners where two members meet at n.
 function gusset(u,n,p,q,r=.62){
  const to=v=>{const l=Math.hypot(v[0]-n[0],v[1]-n[1]);return [n[0]+(v[0]-n[0])/l*r,n[1]+(v[1]-n[1])/l*r]},x=to(p),y=to(q),m=4;
  const at=t=>[0,1].map(k=>x[k]*(1-t)**2+n[k]*2*t*(1-t)+y[k]*t*t),V=(v,e)=>P(u+e*thick,mid+v[0],v[1]);
  for(let k=0;k<m;k++){const g=at(k/m),h=at((k+1)/m);for(const e of [-1,1])quad(V(n,e),V(g,e),V(h,e),V(h,e),13,shade(steel,e<0?1.04:.92));quad(V(g,-1),V(h,-1),V(h,1),V(g,1),13,shade(steel,.8))}
 }
 const flip=v=>[-v[0],v[1]],steps=(n,f)=>Array.from({length:n+1},(_,k)=>f(k/n)),chord=y=>[y,roof(y)-.24];
 for(let k=1;k<6;k++){
  const u=a+k*bay;
  rib(u,steps(16,t=>chord(-7.7+15.4*t)),()=>.24);
  for(const s of [-1,1]){
   const m=s<0?v=>v:flip,node=arch(.46),end=chord(-6.7);
   rib(u,steps(18,t=>m(arch(t))),t=>.56-.3*t);
   rib(u,[m(node),m([-5.75,10.62]),m(end)],()=>.22);
   gusset(u,m(node),m(end),m(arch(.62)));gusset(u,m(node),m(end),m(arch(.3)),.8);
   gusset(u,m(end),m(node),m(chord(-5)),.7);gusset(u,m(chord(3.1)),m(arch(.88)),m(chord(1.6)),.66);gusset(u,m(chord(3.1)),m(arch(.88)),m(chord(4.6)),.8);
   gusset(u,[0,11.66],m(arch(.7)),m([-3,13]),.8);
   // The barbed foot: one thick plate that hooks back to the pier.
   const foot=[[7.18,6.02],[7.42,5.86],[7.68,6.2],[7.68,6.62],[7.86,6.7],[7.86,7.62],[7.62,7.5],[7.5,7.16],[7.36,7.05],[7.12,7.02]].map(([y,h])=>[s*y,h]),V=([y,h],e)=>P(u+e*.17,mid+y,h);
   for(const e of [-1,1])for(let n=1;n<foot.length-1;n++)quad(V([s*7.5,6.75],e),V(foot[n-1],e),V(foot[n],e),V(foot[n],e),13,shade(steel,e<0?1.04:.92));
   for(const e of [-1,1])for(let n=foot.length-2;n<foot.length;n++)quad(V([s*7.5,6.75],e),V(foot[n],e),V(foot[(n+1)%foot.length],e),V(foot[(n+1)%foot.length],e),13,shade(steel,e<0?1.04:.92));
   foot.forEach((v,n)=>{const w=foot[(n+1)%foot.length];quad(V(v,-1.25),V(w,-1.25),V(w,1.25),V(v,1.25),13,shade(steel,n<3?.7:n>4&&n<8?1.15:.86))});
  }
  gusset(u,[0,11.66],arch(.7),flip(arch(.7)),1);gusset(u,[0,11.66],arch(.97),flip(arch(.97)),.8);
  B(u,mid,7.38,.028,2*half-.2,.028,shade(steel,.8))
 }
 // ---- Courtyard walls: buff brick with stone moldings and leaded steel windows.
 const south=face([a,b+F],[c,b+F],1),north=face([a,d-F],[c,d-F],-1),west=face([a+F,b],[a+F,d],-1),east=face([c-F,b],[c-F,d],1);
 const sky=[1.42,1.58,1.7],skin={id:smlBuff,col:brick,reveal:shade(stone,.86)};
 const upper=(x,holes,low=true)=>{
  if(low)holes.push({x,w:.66,lo:4.98,hi:6.3,glass:lit(),sill:1,stone});
  holes.push({x,w:1.02,lo:7,hi:8.3,rise:.72,glass:lit(),sill:1,stone});
  for(const e of [-.6,0,.6])holes.push({x:x+e,w:.19,lo:9.86,hi:10.28,rise:.26,n:4,glass:dusk,ring:.09,stone,deep:.16});
  holes.push({x,w:bay/2-.26,lo:11,hi:11.56,reveal:steel})
 };
 const S0=[],N0=[{x:24.5-a,w:1.38,lo:0,hi:3.84,deep:.26,reveal:cherry}],W0=[{x:55.3-b,w:1.38,lo:0,hi:3.84,deep:.26,reveal:cherry}],E0=[];
 for(let k=0;k<6;k++){const x=(k+.5)*bay;S0.push({x,w:1.16,lo:.72,hi:3.62,ring:.16,stone,deep:.2});upper(x,S0);upper(x,N0)}
 for(let k=0;k<4;k++){
  const x=(k+.5)*cell;
  for(const e of [-.52,.52]){if(!k)W0.push({x:x+e,w:.36,lo:1.5,hi:2.95,glass:lit(),sill:1,stone});W0.push({x:x+e,w:.36,lo:5,hi:6.05,glass:lit(),sill:1,stone})}
  W0.push({x,w:.66,lo:6.72,hi:7.66,glass:lit(),sill:1,stone},{x,w:.74,lo:8.05,hi:8.82,rise:.5,glass:lit(),sill:1,stone});
  for(const e of [-.69,-.23,.23,.69])E0.push({x:x+e,w:.165,lo:5.02,hi:5.46,rise:.26,n:4,glass:dusk,ring:.09,stone,deep:.16});
  E0.push({x,w:.42,lo:6.5,hi:7.5,glass:dusk,sill:1,stone},{x,w:.42,lo:7.95,hi:8.62,rise:.34,glass:lit(),sill:1,stone});
  for(const e of [-.46,0,.46])E0.push({x:x+e,w:.15,lo:9.72,hi:10.12,rise:.22,n:4,glass:dusk,ring:.08,stone,deep:.16})
 }
 const vault=x=>roof(x-(d-b)/2);
 for(const [f,holes,sill] of [[west,W0,9.95],[east,E0,10.72]]){
  holes.push({x:(d-b)/2,w:7.5,lo:sill,top:x=>vault(x)-.2,n:16,reveal:steel});
  wall(f,0,vault,holes,skin);
  // Steel grid of the great end window.
  for(let k=0;k<16;k++){
   const l=.7+15*k/16,r=l+15/16;
   for(let h=sill,j=0;h<vault((l+r)/2)-.25;h+=.62,j++){const g=[h,h].map((v,m)=>Math.min(h+.62,vault(m?r:l)-.2));quad(f.at(l,h,-.2),f.at(r,h,-.2),f.at(r,g[1],-.2),f.at(l,g[0],-.2),13,shade(sky,.9+.05*((k*7+j*5)%4)))}
   if(k)trim(f,[[l,sill],[l,vault(l)-.22]],k%4?.045:.13,-.1,ink)
  }
  for(let h=sill+.62;h<13;h+=.62){let w=0;while(w<7.4&&vault((d-b)/2+w)-.3>h)w+=.15;if(w>.4)trim(f,[[(d-b)/2-w,h],[(d-b)/2+w,h]],.045,-.12,ink)}
  trim(f,[[.7,sill-.02],[f.len-.7,sill-.02]],.2,.1,steel)
 }
 for(const [f,holes] of [[south,S0],[north,N0]]){
  wall(f,0,11.72,holes,skin);
  for(let k=0;k<6;k++){
   const l=k*bay+.26,w=bay-.52;
   for(let j=0;j<4;j++){const q=(e,h)=>f.at(l+w*(j+e)/4,h,-.2);quad(q(0,11),q(1,11),q(1,11.56),q(0,11.56),13,shade(sky,j%2?.94:1.02))}
   for(let j=1;j<4;j++)trim(f,[[l+w*j/4,11],[l+w*j/4,11.56]],.05,-.1,ink)
  }
  trim(f,[[0,11.68],[f.len,11.68]],.2,.12,steel)
 }
 // Brick piers between the bays, a string course, and hoods that step from arch to arch.
 function pier(f,x,w,h0,h1,lamp){
  const z=.13,hs=lamp?[h0,Math.max(h0+.1,lamp-1),lamp-.1,lamp+.75,lamp+1.7,h1]:[h0,h1],warm=[1,1,1.05,1.5,1.12,1].map((v,k)=>[brick[0]*v,brick[1]*(1+(v-1)*.8),brick[2]*(1+(v-1)*.45)]);
  for(let k=1;k<hs.length;k++){
   const [p,q]=lamp?[warm[k-1],warm[k]]:[brick,brick];
   patch(f,[[x-w/2,hs[k-1]],[x+w/2,hs[k-1]],[x+w/2,hs[k]],[x-w/2,hs[k]]],z,smlBuff,[p,p,q,q]);
   for(const s of [-1,1])quad(f.at(x+s*w/2,hs[k-1],0),f.at(x+s*w/2,hs[k-1],z),f.at(x+s*w/2,hs[k],z),f.at(x+s*w/2,hs[k],0),13,shade([.56,.44,.33],s<0?.95:.74))
  }
  trim(f,[[x-w/2,h1+.05],[x+w/2,h1+.05]],.14,z+.04,stone)
 }
 const hood=(f,n,size,w,lo,rise)=>{
  const list=[];
  for(let k=0;k<n;k++){const x=(k+.5)*size;list.push([x-size/2,lo]);for(let j=0;j<=8;j++)list.push([x-w+w*j/4,lo+rise*Math.sqrt(1-Math.abs(j/4-1))])}
  list.push([n*size,lo]);trim(f,list,.17,.06,stone)
 };
 hood(south,6,bay,1.24,8.4,.92);hood(north,6,bay,1.24,8.4,.92);hood(west,4,cell,.98,8.92,.62);hood(east,4,cell,1.3,8.55,.86);
 for(const f of [south,north])trim(f,[[0,9.6],[f.len,9.6]],.16,.08,stone);trim(east,[[0,9.52],[east.len,9.52]],.16,.08,stone);trim(east,[[0,6.02],[east.len,6.02]],.12,.07,stone);
 const sconce=(f,x,h)=>{
  const [u,y]=f.plan(x,.52);
  smlTurned(P,u,y,12,[[h-.2,.03],[h-.12,.07,steel],[h+.05,.33,[1.7,1.45,.95]],[h+.09,.35,chrome]]);tube([[...f.plan(x,.1),h-.12],[u,y,h-.14]],.022,steel,4)
 };
 for(let k=1;k<6;k++){pier(south,k*bay,.86,0,5.92,4.75);pier(north,k*bay,.86,gilDeck,5.92);if(k%2)sconce(north,(k+.5)*bay-1.55,6.55);sconce(south,k*bay,4.9)}
 for(let k=1;k<4;k++){pier(west,k*cell,.6,k>1?gilDeck:0,8.6);pier(east,k*cell,.6,gilDeck,8.3)}
 // Tall stone-mullioned lights between the carrels.
 for(let k=0;k<6;k++){
  const x=(k+.5)*bay;
  for(let j=0;j<3;j++)for(let m=0;m<5;m++){const l=x-1.16+j*2.32/3,h=.72+m*.58;quad(south.at(l,h,-.2),south.at(l+2.32/3,h,-.2),south.at(l+2.32/3,h+.58,-.2),south.at(l,h+.58,-.2),13,shade([1.08,1.16,1.12],.9+.07*((j*5+m*3+k)%4)))}
  for(const e of [-.387,.387])trim(south,[[x+e,.72],[x+e,3.62]],.09,-.06,stone);for(const h of [1.88,3.04])trim(south,[[x-1.16,h],[x+1.16,h]],.08,-.08,stone);
  for(const h of [1.3,2.46])trim(south,[[x-1.16,h],[x+1.16,h]],.03,-.13,stone);for(const e of [-.77,0,.77])trim(south,[[x+e,.72],[x+e,3.62]],.03,-.13,stone);trim(south,[[x-1.4,.62],[x+1.4,.62]],.2,.12,stone)
 }
 // ---- Carpet, laid in squares. edge gives the lower bound in d at each u.
 function carpet(h,u0,u1,edge,d1,T,col){
  const cols=[u0,u1,...[gilTop[0][0],gilTop[1][0],gilEnd].filter(u=>u>u0&&u<u1)];
  for(let u=Math.ceil(u0/T)*T;u<u1;u+=T)cols.push(u);
  for(let u=u0;u<u1;u+=.1){const l=Math.floor(edge(u)/T),r=Math.floor(edge(u+.1)/T);cols.push(...l!==r?[u+.05]:[]);if(edge(u+.4)!==edge(u)&&Math.round(u*10)%6===0)cols.push(u)}
  cols.sort((x,y)=>x-y);
  for(let k=1;k<cols.length;k++){
   const l=cols[k-1],r=cols[k];if(r-l<.004)continue;
   const p=edge(l),q=edge(r===gilEnd?r-1e-6:r),x=Math.floor((l+r)/2/T)*T;
   for(let y=Math.floor(Math.min(p,q)/T)*T;y<d1;y+=T){
    const lo=v=>clamp(v,y,Math.min(d1,y+T)),top=Math.min(d1,y+T);if(lo(p)>=top&&lo(q)>=top)continue;
    const V=(u,v)=>vertex(P(u,v,h),.009+.482*clamp((u-x)/T,0,1),.509+.482*clamp((v-y)/T,0,1),68,col);
    V(l,lo(p));V(r,lo(q));V(r,top);V(r,top);V(l,top);V(l,lo(p))
   }
  }
 }
 carpet(.07,a+.1,c-.1,()=>b+.1,d-.1,2.2,taupe);
 const floor=u=>u>=gilEnd?b+F:gilFront(u);
 carpet(gilDeck,a+F,c-F,floor,d-F,2.2,taupe);
 for(let u=a+F;u<c-F-.01;){const e=Math.min(c-F,u<gilEnd&&u+.75>gilEnd?gilEnd:u+.75);quad(P(u,floor(u),3.82),P(e,floor(e===gilEnd?e-1e-6:e),3.82),P(e,d-F,3.82),P(u,d-F,3.82),13,cream);u=e}
 for(let u=20.4;u<43;u+=2.6)for(const y of [58.2,60.1,...u<26?[62.6,65]:[],...u>41?[51.6,54.4]:[]]){if(y<gilFront(Math.min(u,40))&&u<gilEnd)continue;smlTurned(P,u,y,10,[[3.815,.01],[3.81,.13,glow],[3.8,.16,chrome]])}
 // ---- Edge of the mezzanine: cherry fascia, frosted glass between steel posts, a round rail.
 const posts=[[19.75,.1],[25.3,.62],[31.25,.12],[34.45,.12],[37.65,.12],[40.62,.4]];
 const cap=u=>posts.some(([x])=>Math.abs(u-x)<.36);
 function guard(list){
  ribbon(list,3.7,4.3,.12,cherry);ribbon(list,4.3,4.34,.2,light,1.12);
  tube(list.map(([u,y])=>[u,y,5.24]),.036,chrome);tube(list.map(([u,y])=>[u,y,4.42]),.016,chrome,4);
  const L=[0];for(let k=1;k<list.length;k++)L.push(L[k-1]+Math.hypot(list[k][0]-list[k-1][0],list[k][1]-list[k-1][1]));
  const n=Math.max(1,Math.round(L.at(-1)/1.25)),at=s=>{let k=1;while(k<L.length-1&&L[k]<s)k++;const t=(s-L[k-1])/(L[k]-L[k-1]);return [0,1].map(m=>blend(list[k-1][m],list[k][m],t))};
  for(let k=0;k<=n;k++){
   const p=at(L.at(-1)*k/n),q=at(Math.min(L.at(-1),L.at(-1)*k/n+.05)),r=at(Math.max(0,L.at(-1)*k/n-.05)),A=Math.atan2(q[1]-r[1],q[0]-r[0]);
   block(p[0],p[1],4.32,.09,.05,.9,shade(chrome,.86),A);
   if(k){const o=at(L.at(-1)*(k-1)/n),l=Math.hypot(p[0]-o[0],p[1]-o[1]),cut=.09/l,g=[o,p].map((_,m)=>[0,1].map(j=>blend(o[j],p[j],m?1-cut:cut)));ribbon(g,4.46,5.12,.022,frost,1.35)}
  }
 }
 const between=(l,r)=>gilLine(l,r,Math.max(2,Math.round((r-l)/.7)));
 for(const [l,r] of [[a+F,19.38],[20.12,gilTop[0][0]]])guard(between(l,r));
 for(const [l,r] of [[gilTop[1][0],30.9],[31.62,34.08],[34.82,37.28],[38.02,40.3]])guard(between(l,r));
 guard([[gilEnd,57],[gilEnd,b+F]]);
 // Tapered cherry pylons carry the bowls of light.
 for(const [u,off] of posts){
  const e=.05,A=u>40?0:Math.atan2(gilFront(u+e)-gilFront(u-e),2*e),x=u-Math.sin(A)*off,y=(u>40?57.36:gilFront(u))+Math.cos(A)*off;
  const at=(r,h,k)=>{const q=A+PI/4+k*PI/2;return P(x+r*Math.cos(q),y+r*Math.sin(q),h)};
  const rows=[[.05,.6],[.22,.6,dark],[.22,.585],[3.04,.555,cherry],[3.05,.535,dark],[3.07,.535,dark],[3.08,.553,dark],[5.01,.535,cherry],[5.02,.515,dark],[5.04,.515,dark],[5.05,.533,dark],[6.12,.52,cherry],[6.12,.56],[6.2,.56,light],[6.2,.01,light]];
  for(let k=1;k<rows.length;k++)if(rows[k][2])for(let j=0;j<4;j++)quad(at(rows[k-1][1],rows[k-1][0],j),at(rows[k-1][1],rows[k-1][0],j+1),at(rows[k][1],rows[k][0],j+1),at(rows[k][1],rows[k][0],j),13,shade(rows[k][2],[1,.86,.94,1.06][j]));
  smlTurned(P,x,y,10,[[6.2,.2],[6.26,.2,chrome],[6.3,.15,steel],[8.22,.075,chrome],[8.26,.1,steel]]);
  for(let j=0;j<4;j++){const q=A+j*PI/2+.78;tube([[x+.16*Math.cos(q),y+.16*Math.sin(q),6.24],[x+.085*Math.cos(q),y+.085*Math.sin(q),8.24]],.022,shade(chrome,.8),4)}
  smlTurned(P,x,y,18,[[8.24,.08],[8.34,.3,glow],[8.5,.56,[1.7,1.5,1.05]],[8.53,.6,chrome],[8.57,.6,shade(chrome,.8)],[8.57,.02,glow]]);
  stop(x,y,.8,.8);if(off<.3||u<gilEnd)gilDesks.push([x,y,.72,.72])
 }
 // Cherry wall below the edge, with lit windows. Openings leave the lobby free.
 function panels(p,q,holes,h1=3.8,z=.12){
  const back=face(p,q,-1),front=face(p,q,1),turnd=holes.map(h=>({...h}));
  wall(front,.05,h1,holes.map(h=>({...h,deep:z,reveal:light})),{col:cherry});
  const l=back.len;for(const t of [0,l])quad(back.at(t,.05,0),back.at(t,.05,z),back.at(t,h1,z),back.at(t,h1,0),13,shade(light,.9));
  wall(face(back.plan(0,z),back.plan(l,z),-1),.05,h1,turnd.map(h=>({...h,deep:.01,reveal:light})),{col:cherry});
  for(const f of [front,face(back.plan(0,z),back.plan(l,z),-1)]){
   trim(f,[[0,.13],[l,.13]],.16,.02,dark);
   for(const h of [.98,3.02])if(!holes.some(o=>o.lo<h&&o.hi>h))trim(f,[[0,h],[l,h]],.02,.012,dark);
   for(const h of holes){
    trim(f,[[h.x-h.w,h.lo],[h.x-h.w,h.hi],[h.x+h.w,h.hi],[h.x+h.w,h.lo],[h.x-h.w,h.lo]],.07,.02,light);
    for(const e of [-1,1])for(const [m,n] of [[.2,h.lo],[h.hi,h1]])if(n-m>.2)trim(f,[[h.x+e*h.w,m],[h.x+e*h.w,n]],.018,.012,dark)
   }
  }
  for(const h of holes)if(h.lo>.3){
   if(h.w>.5)trim(front,[[h.x-h.w*.34,h.lo],[h.x-h.w*.34,h.hi]],.06,-.03,light);trim(front,[[h.x-h.w,h.hi-.5],[h.x+h.w,h.hi-.5]],.05,-.03,light)
  }
 }
 const pane=(x,w)=>({x,w,lo:.98,hi:3.02}),low=(l,r,holes)=>{const p=[l,gilFront(l)+.04],q=[r,gilFront(r)+.04];panels(q,p,holes.map(h=>({...h,x:Math.hypot(q[0]-p[0],q[1]-p[1])-h.x})));bar(p,q)};
 low(a+F,20.7,[]);low(23.15,29.5,[pane(1,.6),pane(3.4,.75),pane(5.3,.75)]);
 low(30.6,34.1,[pane(2.05,.9)]);low(34.1,37.3,[pane(1.75,1)]);low(37.3,40.4,[pane(1.7,1)]);low(40.4,c-F,[]);
 {const p=gilFrom(S.run+.1,1.05),q=gilFrom(S.run+.1,-1.1);panels(q,p,[]);bar(p,q)}
 // ---- Stair: carpeted treads, cherry strings, glass and two round rails on each side.
 const pile=[.235,.225,.19],sideLine=w=>[gilFrom(0,w),gilFrom(S.run,w)],G=S.going,rise=.18;
 for(let k=0;k<S.n;k++){
  const q=(t,w,h)=>P(...gilFrom(t,w),h),h=.07+k*rise,W=S.half-.1,t=k*G,H=Math.min(gilDeck+.004,h+rise);
  quad(q(t,-W,h),q(t,W,h),q(t+.012,W,H-.03),q(t+.012,-W,H-.03),13,shade(pile,.62));
  quad(q(t+.012,-W,H-.03),q(t+.012,W,H-.03),q(t-.02,W,H-.008),q(t-.02,-W,H-.008),13,shade(pile,1.5));
  quad(q(t-.02,-W,H-.008),q(t-.02,W,H-.008),q(t+G,W,H),q(t+G,-W,H),13,shade(pile,k%2?1.1:1.16))
 }
 for(const w of [-1,1]){
  const L=sideLine(w*(S.half-.05)),up=v=>[v,v+S.run/G*rise];
  // The open side is panelled down to the floor.
  ribbon(L,[.05,w<0?.05:3.5],up(.2).map(v=>Math.min(v,gilDeck+.2)),.1,cherry);ribbon(L,up(.2).map(v=>Math.min(v,gilDeck+.2)),up(.25).map(v=>Math.min(v,gilDeck+.24)),.16,light);
  if(w<0){const f=face(...sideLine(-S.half-.002).reverse(),1);for(let k=1;k<5;k++){const t=k*1.2;trim(f,[[t,.06],[t,Math.max(.1,(S.run-t)/G*rise+.12)]],.02,.012,dark)}for(const h of [1.05,2.1])trim(f,[[.02,h],[S.run-(h-.12)/rise*G,h]],.02,.012,dark);trim(f,[[0,.13],[S.run-.1,.13]],.16,.02,dark)}
  for(const [off,z,r] of [[.0,1.12,.034],[-.09,.88,.024]]){
   const x=w*(S.half-.05+off),foot=gilFrom(-.12,x),A=gilFrom(0,x),e=gilFrom(S.run,x);
   tube([[...gilFrom(-.2,x),z-.12],[...foot,z+.05],[...A,z+.12],[...e,z+.1+gilDeck]],r,chrome)
  }
  for(let k=0;k<=5;k++){
   const t=.06+k*(S.run-.12)/5,h=.24+t/G*rise,[u,y]=gilFrom(t,w*(S.half-.05));
   block(u,y,h-.05,.07,.045,.98,shade(chrome,.86),.5);
   if(k<5){const e=t+(S.run-.12)/5,g=[gilFrom(t+.08,w*(S.half-.05)),gilFrom(e-.08,w*(S.half-.05))],H=[t+.08,e-.08].map(v=>.24+v/G*rise);ribbon(g,H.map(v=>v+.12),H.map(v=>v+.78),.022,frost,1.35)}
  }
  bar(...sideLine(w*.55))
 }
 // ---- Rooms under the mezzanine: a small office by the entrance, the desk, the staff office.
 const J=61,K=23.3,door=(x,hi=2.3)=>({x,w:.48,lo:.05,hi});
 panels([K,J],[a+F,J],[pane(1.2,.62),pane(3.3,.62)]);panels([K,d-F],[K,J],[door(1.1),pane(3,.8)]);
 panels([c-F,59.5],[30.3,59.5],[pane(1.6,1),pane(4.5,1),pane(7.3,1),door(9.3),pane(11.4,1)]);panels([30.3,59.5],[30.3,d-F],[]);
 panels([26.2,d-F],[26.2,63.3],[]);
 bar([a,J],[K,J]);bar([K,J],[K,d]);bar([30.3,59.5],[c,59.5]);bar([26.4,63.3],[26.4,d]);bar([30.1,60.6],[30.1,d]);
 stop((a+K)/2,(J+d)/2,K-a-.2,d-J-.2);stop(37.1,62.8,13.4,6.3);stop(28.2,63.25,4,5.4);
 // Doors stand shut: a cherry leaf with a tall light and a steel lever.
 for(const [x,y,A] of [[K+.05,d-F-1.1,PI/2],[c-F-9.3,59.55,0]]){
  const s=Math.cos(A),n=Math.sin(A);
  for(const e of [-.33,.33])block(x+e*s,y+e*n,.06,.3,.045,2.22,light,A);for(const [h,v] of [[.06,.3],[2.08,.2]])block(x,y,h,.38,.045,v,light,A);block(x,y,.36,.38,.02,1.72,[1.25,1.13,.85],A);block(x+.35*s,y+.35*n,1.02,.1,.14,.025,chrome,A)
 }
 // What the lit windows show: shelves of scores, desks and screens.
 const shelf=(x,y,w,h,A,both=false,base=.07,n=1)=>{
  const s=Math.cos(A),v=Math.sin(A),D=both?.5:.3;
  block(x,y,base,w,D,h,cherry,A);
  for(const e of both?[-1,1]:[-1]){const q=(i,z)=>P(x+i*(w/2-.04)*s-e*(D/2+.006)*v,y+i*(w/2-.04)*v+e*(D/2+.006)*s,z);quad(q(-1,base+.1),q(1,base+.1),q(1,base+h-.05),q(-1,base+h-.05),56,white,Math.max(1,Math.round(w/2)),n)}
 };
 for(let u=32;u<43;u+=2.4)shelf(u,65.2,2.3,2.2,0);
 for(const u of [32.6,36.2,40]){
  block(u,62.2,.72,1.7,.8,.05,maple);for(const e of [-.75,.75])block(u+e,62.2,.07,.05,.7,.65,dark);block(u-.2,62.35,.78,.5,.05,.38,ink);block(u-.2,62.32,.81,.46,.012,.31,[.55,.72,.95])
 }
 shelf(20.8,65.3,3,2.2,0);block(20.9,63,.72,1.8,.85,.05,maple);block(20.9,63,.07,1.5,.6,.65,dark);
 // Service desk: a curved-front counter under a lowered light, with one member of staff.
 const front=[[26.2,63.2],[26.2,61.35],[26.27,61],[26.44,60.73],[26.7,60.56],[27.05,60.5],[30.25,60.5]];
 ribbon(front.map(([u,y])=>[u+.12,y+.12]),.07,1.02,.12,cherry);ribbon(front.map(([u,y])=>[u+.1,y+.1]),.07,.17,.13,dark);
 ribbon(front.map(([u,y])=>[u+.18,y+.18]),1.02,1.075,.5,[.3,.31,.3],1.25);ribbon(front.map(([u,y])=>[u+.075,y+.075]),.86,.89,.03,chrome);
 for(const u of [27.5,28.5,29.4])block(u,60.553,.2,.016,.02,.65,dark);
 ribbon([[26.95,63.1],[26.95,61.25],[30.2,61.25]],.7,.75,.62,maple);
 for(const [u,y,A] of [[28.15,61.2,0],[29.5,61.2,0]]){block(u,y,.75,.22,.16,.02,ink,A);block(u,y,.77,.03,.03,.16,ink,A);block(u,y,.9,.52,.035,.34,ink,A);block(u,y+.02,.92,.48,.006,.3,[.5,.68,.9],A)}
 for(const [u,y,h,col] of [[29.9,60.75,.16,[.52,.17,.13]],[29.86,60.72,.2,[.16,.27,.36]],[26.45,62.4,.12,[.62,.5,.3]]])block(u,y,1.08,.3,.24,h-.05,col,.2);
 for(let k=0;k<3;k++)shelf(27.35+k*1.12,65.15,1.06,2.2,0);
 block(28.2,62,3.5,3.7,2.4,.3,light);for(const u of [27,28.2,29.4])for(const y of [61.4,62.6])smlTurned(P,u,y,10,[[3.49,.01],[3.485,.15,glow],[3.47,.19,chrome]]);
 castAt(P(28.8,62.05,.07),P(28.6,60,.07),'type',{table:.76,sit:.5,when:inRoom(i)});block(28.8,62.1,.07,.08,.08,.42,chrome);block(28.8,62.1,.47,.46,.46,.07,leather);block(28.8,62.36,.62,.42,.05,.42,leather);
 // New recordings and scores face the lobby.
 block(a+.62,58.9,.07,.42,2.9,.95,cherry);
 for(let r=0;r<2;r++)for(let k=0;k<2;k++){const y=58.9+(k?.7:-.7),q=(e,m)=>P(a+.8-m*.24,y-e*.62,1.05+r*.52+m*.46);gilTile(q(-1,0),q(1,0),q(1,1),q(-1,1),3);block(a+.72,y,1.02+r*.52,.3,1.36,.035,light)}
 block(a+.5,58.9,1,.1,2.9,1.15,cherry);stop(a+.62,58.9,.5,2.9);
 // ---- Furniture. An armchair in light cherry with a dark seat and back. s is the side of the table it stands on.
 const chair=(x,y,s,base)=>{
  const o=(m,n,h,w,l,v,col,caps)=>block(x+s*m,y+n,base+h,w,l,v,col,0,caps);
  for(const n of [-.255,.255]){o(-.21,n,0,.042,.04,.63,light,0);o(.22,n,0,.042,.04,.62,shade(light,.92),0);o(.005,n,.63,.52,.058,.034,light,1);o(.24,n*.9,.62,.036,.036,.24,light,0)}
  o(0,0,.36,.44,.47,.045,shade(light,.86),0);o(-.01,0,.405,.45,.45,.055,leather,1);o(.225,0,.52,.05,.42,.31,leather,1);o(.255,0,.55,.02,.38,.25,shade(light,.9),0);o(.24,0,.83,.055,.5,.045,light,3)
 };
 const sitters=(x,y,s,base,job)=>castAt(P(x,y,base),P(x-s,y,base),job,{sit:.45,table:.76,when:inRoom(i)});
 // Listening tables: three places on each side of a low cabinet with players and headphones.
 function listening(x,y,who){
  block(x,y,.72,1.72,2.5,.045,light);for(const e of [-1,0,1])block(x,y+e*1.18,.07,1.5,.06,.65,cherry);
  for(let k=0;k<4;k++)block(x,y-1.2+k*.8,.765,.78,.035,.5,cherry);
  for(const s of [-1,1]){const q=(m,e,h)=>P(x+s*m,y+e*1.25,h);quad(q(.43,-1,1.25),q(.43,1,1.25),q(.12,1,1.36),q(.12,-1,1.36),13,shade(light,1.1));quad(q(.43,-1,1.25),q(.43,1,1.25),q(.43,1,1.2),q(.43,-1,1.2),13,cherry);quad(q(.4,-.94,1.195),q(.4,.94,1.195),q(.3,.94,1.195),q(.3,-.94,1.195),13,glow);quad(q(.03,-1,.76),q(.03,1,.76),q(.03,1,1.3),q(.03,-1,1.3),13,[.62,.41,.26])}
  for(const e of [-1,1])quad(P(x-.43,y+e*1.25,1.2),P(x+.43,y+e*1.25,1.2),P(x+.12,y+e*1.25,1.36),P(x-.12,y+e*1.25,1.36),13,cherry);block(x,y,1.35,.24,2.5,.015,light);
  for(const s of [-1,1])for(let k=0;k<3;k++){
   const z=y+(k-1)*.8;block(x+s*.2,z,.765,.28,.42,.1,ink);block(x+s*.2,z,.865,.27,.4,.07,[.2,.21,.22]);block(x+s*.345,z-.1,.8,.006,.16,.02,[.3,.9,.55]);
   // Headphones lie beside the player.
   const e=z+.27;tube([[x+s*.56,e-.075,.79],[x+s*.66,e-.07,.785],[x+s*.7,e,.785],[x+s*.66,e+.07,.785],[x+s*.56,e+.075,.79]],.011,ink,4);for(const m of [-.075,.075])block(x+s*.55,e+m,.766,.075,.03,.07,ink);
   chair(x+s*1.12,z,s,.07);
   const job=who[(s>0?3:0)+k];if(job)sitters(x+s*1.1,z,s,.07,job);
   else if((k+s)%2)gilTile(P(x+s*.78,z+s*.2,.772),P(x+s*.78,z-s*.2,.772),P(x+s*.5,z-s*.2,.772),P(x+s*.5,z+s*.2,.772),0)
  }
  stop(x,y,2.7,2.5)
 }
 listening(32.1,53.05,[0,'read',0,0,0,0]);listening(35.25,53.45,[0,0,0,0,'type',0]);listening(38.4,53.5,[0,0,0,'write',0,0]);
 // Carrels stand against the south wall, each behind a tall cherry screen.
 for(let k=0;k<6;k++){
  const x=27.6+k*2.12,y=b+F+.72;
  block(x,y,.07,.3,1.34,1.95,cherry);block(x,y,2.02,.42,1.46,.1,light);block(x,y,2.12,.34,1.36,.16,cherry);block(x,y+.6,.07,.36,.2,2,shade(cherry,.9));
  for(const h of [.2,1.06])block(x+.155,y-.06,h,.02,1.02,.8,shade(cherry,1.14));
  block(x-.52,y,.72,.76,1.26,.045,light);block(x-.88,y-.6,.07,.05,.05,.65,cherry);block(x-.88,y+.6,.07,.05,.05,.65,cherry);
  block(x-.2,y,1.32,.12,1.1,.05,light);block(x-.21,y,1.3,.09,.9,.016,glow);
  chair(x-1.12,y,-1,.07);if(k===2)sitters(x-1.1,y,-1,.07,'read');else gilTile(P(x-.75,y-.2,.772),P(x-.75,y+.2,.772),P(x-.45,y+.2,.772),P(x-.45,y-.2,.772),0);
  stop(x-.5,y,1.3,1.36)
 }
 // Computers under the far balcony, before a warm plaster wall.
 block(c-F-.02,53.3,.07,.05,6.6,3.6,[1.02,.84,.5]);
 block(c-F-.45,53.2,.72,.8,5.9,.045,light);for(const y of [50.35,53.2,56.05])block(c-F-.45,y,.07,.7,.05,.65,cherry);
 for(let k=0;k<4;k++){const y=51.05+k*1.43,x=c-F-.5;block(x,y,.765,.18,.24,.015,ink);block(x,y,.78,.03,.03,.14,ink);block(x,y,.9,.035,.54,.34,ink);block(x-.02,y,.915,.012,.5,.3,k%2?[.52,.7,.95]:[.75,.83,.9]);block(x-.26,y,.767,.14,.42,.014,[.16,.17,.18]);chair(c-F-1.2,y,-1,.07);if(k===2)sitters(c-F-1.18,y,-1,.07,'type')}
 stop(c-F-.7,53.2,1.3,5.9);
 // Mezzanine tables under one long bright tube.
 const above=(x,y,w,l)=>gilDesks.push([x,y,w/2+.3,l/2+.3]);
 for(let j=0;j<4;j++){
  const x=a+(j+1.5)*bay,y=60.9,h=gilDeck;
  block(x,y,h+.72,1.5,2.6,.05,maple);block(x,y,h+.66,1.42,2.52,.06,light);for(const e of [-1,1])block(x,y+e*1,h,1.05,.07,.66,light);block(x,y,h+.2,.05,2,.4,light);
  for(const e of [-1.05,1.05])tube([[x,y+e,h+.77],[x,y+e,h+1.23]],.018,chrome,5);
  tube([[x,y-1.25,h+1.25],[x,y+1.25,h+1.25]],.05,chrome,8);block(x,y,h+1.195,.06,2.3,.012,[1.9,1.85,1.6]);
  for(const s of [-1,1])for(const e of [-.62,.62]){chair(x+s*1.02,y+e,s,h);const n=j*4+(s>0?2:0)+(e>0?1:0);if([1,6,12].includes(n))sitters(x+s,y+e,s,h,deskJobs[n%8]);else if(n%3===0)gilTile(P(x+s*.62,y+e+s*.2,h+.775),P(x+s*.62,y+e-s*.2,h+.775),P(x+s*.32,y+e-s*.2,h+.775),P(x+s*.32,y+e+s*.2,h+.775),0)}
  above(x,y,2.5,2.6)
 }
 // Bookcases stand out from the north wall, their ends finished as cherry towers.
 for(let k=1;k<6;k++){
  const x=a+k*bay,y=64.5,h=gilDeck;
  shelf(x,y+.12,1.9,2.05,PI/2,true,h);block(x,y+.12,h+2.05,.62,2,.12,light);
  block(x,63.35,h,.86,.36,2.3,cherry);block(x,63.35,h+2.3,1,.48,.08,light);block(x,63.35,h+2.38,.74,.32,.14,cherry);block(x,63.14,h+.08,.5,.08,2.1,shade(cherry,1.08));block(x,63.16,h+2.4,.42,.02,.08,ink);
  above(x,64.4,.9,2.5)
 }
 // Low cases of reference scores behind the rail.
 for(const [l,r] of [[32,33.7],[35.2,36.9],[38.3,39.8]]){
  const n=(l+r)/2,A=Math.atan2(gilFront(r)-gilFront(l),r-l),x=n-Math.sin(A)*.5,y=gilFront(n)+Math.cos(A)*.5;
  shelf(x,y,r-l,.95,A+PI,false,gilDeck);block(x,y,gilDeck+.95,r-l+.08,.4,.045,light,A);above(x,y,r-l-.2,.55)
 }
 // Small tables by the balcony windows, armchairs in the quiet corner.
 for(const y of [51.3,53.55,55.8]){
  const x=c-F-.52;block(x,y,gilDeck+.72,.85,1.3,.045,maple);block(x,y,gilDeck,.6,.06,.72,cherry);chair(x-.82,y,-1,gilDeck);
  tube([[x+.2,y+.5,gilDeck+.76],[x+.2,y+.5,gilDeck+1.2]],.012,chrome,4);block(x+.08,y+.5,gilDeck+1.2,.36,.09,.03,glow);above(x-.4,y,1.5,1.3)
 }
 for(const [x,y,A] of [[19.7,57.4,0],[19.7,59,0],[19.75,64.4,-.5]]){
  const g=[.13,.29,.2],h=gilDeck,o=(m,n,z,w,l,v,k=1)=>block(x+m*Math.cos(A)-n*Math.sin(A),y+m*Math.sin(A)+n*Math.cos(A),h+z,w,l,v,shade(g,k),A);
  o(.02,0,.14,.62,.56,.18,.8);o(.05,0,.32,.6,.54,.13,1.15);o(-.31,0,.14,.18,.72,.78);o(-.33,0,.9,.12,.6,.06,1.1);for(const e of [-.34,.34]){o(0,e,.14,.72,.14,.42);o(0,e,.56,.66,.11,.05,1.12)}for(const m of [-.28,.28])for(const n of [-.28,.28])o(m,n,0,.05,.05,.14,.4);
  above(x,y,.8,.8)
 }
 block(19.62,58.2,gilDeck+.45,.5,.5,.04,light);block(19.62,58.2,gilDeck,.08,.08,.45,cherry);above(19.62,58.2,.5,.5);
 return true
}
// Stand inside the lobby arch, with the stair, the arches and the reading room ahead.
function visitGilmore(){
 visitSpot(naveXY(22.6,51.6),naveXY(39,54),'Irving S. Gilmore Music Library',.185)
}
// Sheet music, a leaded window, carpet and record sleeves, a quarter of a sheet each.
function gilArt(){
 const g=canvas(512).getContext('2d');
 const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 rect(0,0,256,256,'#fff4d5');g.fillStyle='#282119';g.font='bold 17px Georgia';g.textAlign='center';g.fillText('Andante',128,24);
 for(let j=0;j<6;j++){
  const y=38+j*36;
  for(let k=0;k<5;k++)rect(15,y+4*k,226,1,'#594938');
  for(let k=0;k<16;k++){
   const X=25+k*13,Y=y+18-2*((k*k+j*11+k*j)%10);
   g.fillStyle='#27201d';g.beginPath();g.ellipse(X,Y,3.7,2.5,-.31,0,2*Math.PI);g.fill();
   rect(X+2,Y-13,1.55,13,'#191613');
   if(k%4===3)rect(X+7,y,1.5,17,'#30251e')
  }
 }
 // A steel window: dark frame and bars, small leaded panes, a few in color.
 rect(256,0,256,256,'#15181a');
 let seed=71;const rand=()=>(seed=seed*16807%2147483647)/2147483647;
 for(let j=0;j<4;j++)for(let k=0;k<3;k++){
  const x=264+k*81,y=7+j*61.5;rect(x,y,76,57,'#5d6666');
  for(let m=0;m<4;m++)for(let n=0;n<3;n++){const v=Math.floor(214+34*rand());rect(x+m*19+.8,y+n*19+.8,17.4,17.4,'rgb('+(v-6)+','+v+','+(v-4)+')')}
  if((j*3+k*5)%4===1){rect(x+19.8,y+19.8,36.4,17.4,['#93573f','#4d6f8f','#b18a3f'][(j+k)%3]);rect(x+30,y+22,16,13,'#e4dcc0')}
 }
 for(let y=0;y<256;y+=2)for(let x=0;x<256;x+=2){
  const v=Math.floor(17*rand())-((x>>6)+(y>>6)&1)*4;
  rect(x,y+256,2,2,'rgb('+(86+v)+','+(82+v)+','+(76+v)+')')
 }
 rect(256,256,256,256,'#ece5d0');
 for(let j=0;j<3;j++){
  const x=263+j*82;
  rect(x,263,78,242,['#284853','#842f25','#343747'][j]);
  rect(x+5,270,68,225,'#ead49c');rect(x+7,273,64,220,['#284853','#842f25','#343747'][j]);
  g.fillStyle='#f6e8c3';g.font='bold 13px Georgia';g.fillText(['BACH','DEBUSSY','PRICE'][j],x+39,320,60);
  g.font='italic 10px Georgia';g.fillText(['Suites','Préludes','Sonata'][j],x+39,345);
  for(let k=0;k<5;k++)rect(x+18,393+k*4,42,1,'#ddba74')
 }
 return g.getImageData(0,0,512,512)
}
function gilTile(a,b,c,d,slot,tint=white){
 const u=(slot%2)*.5+.009,v=Math.floor(slot/2)*.5+.009;
 const V=(p,i,j)=>vertex(p,u+.482*i,v+.482*j,68,tint);
 V(a,0,1);V(b,1,1);V(c,1,0);V(c,1,0);V(d,0,0);V(a,0,1)
}

