// The dormitories and halls around Old Campus, drawn from photographs.
// Every hall: https://buildingsofnewengland.com/tag/yale-university/
// Second views: https://lostnewengland.com/tag/yale-university/
// Wall lines and positions come from the campus map. Storey heights, window
// spacing and the sides that no photograph shows are estimates.
//
// hallKit gives one building its own axes: d runs along the front, u runs in
// from the front, heights start at the ground pad.
let hallPanes=0;
const roof2=(p,y)=>roof([p],y,13,hallLead);
const roofCap=(o,y,tint)=>roof([o.p],y,13,tint);
const hallFlag=[.62,.60,.56],hallLead=[.36,.38,.40],hallOak=[.44,.23,.10],hallDark=[.05,.055,.065];
function hallPlan(p,edge){
 const Y=buildingPad(p).pad;
 let A=p[edge],B0=p[(edge+1)%p.length];
 const l=dist(A,B0),m=center([A,B0]);
 if(!inside([m[0]-(B0[1]-A[1])/l*.4,m[1]+(B0[0]-A[0])/l*.4],p))[A,B0]=[B0,A];
 const a=Math.atan2(B0[1]-A[1],B0[0]-A[0]),c=Math.cos(a),s=Math.sin(a);
 return {Y,a,at:(d,u)=>[A[0]+d*c-u*s,A[1]+d*s+u*c],local:([x,z])=>[(x-A[0])*c+(z-A[1])*s,(z-A[1])*c-(x-A[0])*s]}
}
// S.plan puts a building on axes that something else already uses.
function hallKit(o,edge,S){
 const p=o.p,n=p.length,{Y,a,at,local,lift}=S.plan||hallPlan(p,edge);
 const L=p.map(local),kit=planKit(at,Y,a,lift),{P,B,frame}=kit;
 group(...center(p));
 // The outside face of one edge of the plan.
 const side=i=>{
  const q=L[i],r=L[(i+1)%n],w=Math.hypot(r[0]-q[0],r[1]-q[1]),x=(q[0]+r[0])/2,y=(q[1]+r[1])/2,N=[-(r[1]-q[1])/w,(r[0]-q[0])/w];
  const k=inside(at(x+N[0]*.3,y+N[1]*.3),p)?-9:9;return frame(q,r,[x+N[0]*k,y+N[1]*k])
 };
 // The same face moved out by z and cut down to a width around x.
 const sub=(f,x,z,w)=>frame(f.at(x-w/2,z),f.at(x+w/2,z),f.at(x,z+9));
 // Bare glass. Corners carry small offsets inside one tile, so that the whole
 // pane is lit or dark together with its neighbors in the same window.
 function glass(f,pts,z){
  const U=hallPanes%29,V=hallPanes*7%13;for(let i=1;i<pts.length-1;i++)for(const [x,h] of [pts[0],pts[i],pts[i+1]])vertex(f.pt(x,h,z),U+.5+(x-pts[0][0])*.02,V+.5-(h-pts[0][1])*.02,44,[6,1,1])
 }
 const glaze=(f,x0,x1,h0,h1,z)=>glass(f,[[x0,h0],[x1,h0],[x1,h1],[x0,h1]],z);
 // A framed sash. The shader draws its bars: cols across and rows up.
 function sash(f,x0,x1,h0,h1,z,cols=1,rows=2,kind=S.sash){
  const U=hallPanes%29,V=hallPanes*7%13;const c=[[x0,h0,U,V+1],[x1,h0,U+1,V+1],[x1,h1,U+1,V],[x0,h1,U,V]];for(const i of [0,1,2,0,2,3])vertex(f.pt(c[i][0],c[i][1],z),c[i][2],c[i][3],44,[kind,cols,rows])
 }
 // Window: x center, h sill, w wide, v high, k arch shape, n lights.
 function pane(f,q){
  if(q.open)return archway(f,q);
  const {x,h,w,v,k,n:lights=1}=q,back=q.back??.17,top=h+v,sp=k?top-btRise(w,k):top,l=x-w/2,r=x+w/2,trim=q.trim||S.trim;hallPanes++;
  const jamb=(a,h0,h1,g)=>quad(f.pt(a,h0,0),f.pt(a,h0,-back),f.pt(a,h1,-back),f.pt(a,h1,0),13,shade(q.reveal||S.reveal||trim,g*f.light));
  jamb(l,h,sp,.72);jamb(r,h,sp,.88);
  if(q.sill!==0)quad(f.pt(l,h,0),f.pt(r,h,0),f.pt(r,h,-back),f.pt(l,h,-back),13,shade(trim,1.05));
  const g=w/lights,rows=q.rows||2;
  for(let i=0;i<lights;i++){hallPanes+=i?1:0;sash(f,l+g*i,l+g*(i+1),h,sp,-back,q.cols||1,rows,q.sash||S.sash)}
  if(k){
   const e=btArch(w,k);
   for(let i=1;i<e.length;i++){const u=[[x+e[i-1][0],sp],[x+e[i][0],sp],[x+e[i][0],sp+e[i][1]],[x+e[i-1][0],sp+e[i-1][1]]];q.tympanum?f.poly(u,-back,13,q.tympanum):glass(f,u,-back)}
   if(q.ring!==0)f.ring(x,w,sp,k,q.ring??.2,-back,q.proud??.05,trim,q.alt)
  }
  for(let i=1;i<lights;i++)f.box(l+g*i,h,q.mull||.12,(k&&!q.tympanum?sp-h+btRise(w,k)*(lights===2?.96:.75):sp-h),-back,back-.02,q.mullion||trim);
  if(q.heads&&!k)for(let i=0;i<lights;i++)lightHead(f,l+g*i+(i?.06:0),l+g*(i+1)-(i<lights-1?.06:0),sp,-back+.05,trim);
  if(q.transom)f.box(x,h+v*q.transom,w,.1,-back,back-.04,q.mullion||trim);
  if(!k&&q.head!==0)f.box(x,top,w+(q.wide??.3),q.head||.2,-.01,.05,trim);
  if(q.sill!==0)f.box(x,h-.13,w+.24,.13,-.01,.11,trim);
  if(q.shutters)for(const m of q.leaves||[-1,1]){const u=x+m*(w/2+.26);f.box(u,h-.02,.46,v+.02,0,.05,q.shutters);for(const t of [.06,.53])f.rect(u-.16,u+.16,h+v*t,h+v*(t+.4),.055,13,shade(q.shutters,1.9),9)}
 }
 // An opening right through a wall or porch, with a molded reveal.
 function archway(f,{x,h,w,v,k=.5,back=.5,ring=.3,trim=S.trim,alt,proud=.07}){
  if(!k){for(const m of [-1,1])f.box(x+m*(w+ring)/2,h,ring,v,-back,back+proud,trim);f.box(x,h+v,w+2*ring,ring,-back,back+proud,trim);return}
  const sp=h+v-btRise(w,k);f.ring(x,w,sp,k,ring,-back,proud,trim,alt,h)
 }
 // A wall with real openings. top is a height, or a list of [x, height] corners.
 function wall(f,x0,x1,h0,top,holes=[],M=S.wall){
  const line=typeof top==='number'?[[x0,top],[x1,top]]:top,[id,col,scale]=M;
  const roofAt=x=>{for(let i=1;i<line.length;i++)if(x<=line[i][0]+1e-6){const [a,p0]=line[i-1],[b,p1]=line[i];return p0+(p1-p0)*(b-a?(x-a)/(b-a):1)}return line.at(-1)[1]};
  const xs=[...new Set([x0,x1,...line.map(q=>q[0]),...holes.flatMap(({x,w})=>[x-w/2,x+w/2])])].filter(x=>x>=x0-1e-6&&x<=x1+1e-6).sort((p,q)=>p-q);
  for(let i=1;i<xs.length;i++){
   const l=xs[i-1],r=xs[i],mid=(l+r)/2;if(r-l<.002)continue;let h=h0;
   for(const q of holes.filter(q=>Math.abs(mid-q.x)<q.w/2).sort((p,q)=>p.h-q.h)){if(q.h>h)f.rect(l,r,h,q.h,0,id,col,scale);h=Math.max(h,q.h+q.v)}
   f.poly([[l,h],[r,h],[r,Math.max(h,roofAt(r-1e-4))],[l,Math.max(h,roofAt(l+1e-4))]],0,id,col,scale)
  }
  for(const q of holes){
   btSteps=q.open||q.w>2.6?8:q.w>1.3?5:3;
   if(q.k){const sp=q.h+q.v-btRise(q.w,q.k);f.over(q.x-q.w/2,q.x+q.w/2,q.x,q.w,sp,q.k,sp,q.h+q.v,0,id,col,scale)}
   pane(f,q);btSteps=8
  }
 }
 // A run of quads that carries a pattern in metres.
 const tile=(a,b,c,d,M,w,h)=>{const m=M[2]||3.4;quad(a,b,c,d,M[0],M[1],w/(m[0]||m),h/(m[1]||m))};
 // Roof planes over a run along d, or along u when across is set. The profile
 // lists [offset from the ridge line, height] from the ridge to one eave.
 function roof(s0,s1,mid,profile,{across=false,M=S.roof,ends=0}={}){
  const pt=(s,t,h)=>across?P(mid+t,s,h):P(s,mid+t,h),n=Math.max(1,Math.ceil((s1-s0)/9));
  for(const k of [-1,1])for(let i=1;i<profile.length;i++){
   const [a,ha]=profile[i-1],[b,hb]=profile[i],w=Math.hypot(b-a,hb-ha);
   // Hipped ends move in as the roof rises.
   const e=t=>ends?ends*(1-Math.abs(t)/profile.at(-1)[0]):0;
   for(let j=0;j<n;j++){
    const S0=t=>s0+e(t)+(s1-s0-2*e(t))*j/n,S1=t=>s0+e(t)+(s1-s0-2*e(t))*(j+1)/n;
    tile(pt(S0(b),k*b,hb),pt(S1(b),k*b,hb),pt(S1(a),k*a,ha),pt(S0(a),k*a,ha),[M[0],shade(M[1],k>0?1:.94),M[2]],(s1-s0)/n,w)
   }
   // Each hip spans both slopes. Emit it just once to avoid coincident faces.
   if(ends&&k===1)for(const [s,q] of [[s0,1],[s1,-1]])tile(pt(s+q*e(b),-b,hb),pt(s+q*e(b),b,hb),pt(s+q*e(a),a,ha),pt(s+q*e(a),-a,ha),[M[0],shade(M[1],.97),M[2]],2*b,Math.hypot(e(a)-e(b),hb-ha))
  }
 }
 // Stone or timber edge that follows the top of a gable.
 function coping(f,line,w,col,{z=.1,back=.45}={}){
  for(let i=1;i<line.length;i++){
   const [a,p]=line[i-1],[b,q]=line[i];
   quad(f.pt(a,p-w*.3,z),f.pt(b,q-w*.3,z),f.pt(b,q+w*.7,z),f.pt(a,p+w*.7,z),13,shade(col,f.light));
   quad(f.pt(a,p+w*.7,z),f.pt(b,q+w*.7,z),f.pt(b,q+w*.7,-back),f.pt(a,p+w*.7,-back),13,shade(col,1.07));
   quad(f.pt(a,p-w*.3,0),f.pt(b,q-w*.3,0),f.pt(b,q-w*.3,z),f.pt(a,p-w*.3,z),13,shade(col,.55))
  }
 }
 // Roof window. z is the front, measured out from the wall below.
 function dormer(f,x,h,{w=1.5,v=1.6,rise=.7,z=-.5,deep=2.6,M=S.wall,roofM=S.roof,over=.14,edge:trimCol=S.trim,win={},cheek=M}={}){
  const g=sub(f,x,z,w),hw=w/2,ow=w*(win.wide_||.62),n=win.n||1;
  const line=rise?[[0,h+v],[hw,h+v+rise],[w,h+v]]:h+v;
  wall(g,0,w,h,line,[{x:hw,h:h+.18,w:ow,v:v-.3,n,head:0,back:.1,...win}],M);
  for(const s of [0,w])tile(g.pt(s,h,0),g.pt(s,h,-deep),g.pt(s,h+v,-deep),g.pt(s,h+v,0),[cheek[0],shade(cheek[1],.85),cheek[2]],deep,v);
  if(rise){
   const e=over,drop=rise*e/hw;
   for(const s of [-1,1])tile(g.pt(hw+s*(hw+e),h+v-drop,e),g.pt(hw+s*(hw+e),h+v-drop,-deep),g.pt(hw,h+v+rise,-deep-.8),g.pt(hw,h+v+rise,e),roofM,deep,Math.hypot(hw,rise));
   for(const s of [-1,1])quad(g.pt(hw+s*(hw+e),h+v-drop-.1,e),g.pt(hw,h+v+rise-.12,e),g.pt(hw,h+v+rise+.03,e),g.pt(hw+s*(hw+e),h+v-drop+.05,e),13,shade(trimCol,f.light));
  }else quad(g.pt(-over,h+v+.04,over),g.pt(w+over,h+v+.04,over),g.pt(w+over,h+v+.3,-deep),g.pt(-over,h+v+.3,-deep),13,shade(hallLead,1.1))
 }
 // Merlons along a parapet.
 function crenels(f,x0,x1,h,{w=.8,gap=.55,v=.75,t=.5,col=S.trim,M=S.wall}={}){
  const n=Math.max(1,Math.round((x1-x0-w)/(w+gap))),g=(x1-x0-w)/n;
  for(let i=0;i<=n;i++){f.box(x0+w/2+i*g,h,w,v,-t,t+.02,M[1],M[0]);f.box(x0+w/2+i*g,h+v,w+.1,.1,-t-.05,t+.12,col)}
 }
 // Many-sided tower with string courses, narrow windows and a crown.
 function turret(d,u,r,h0,h1,{n=8,M=S.wall,bands=[],crown='crenel',cone=0,coneM=S.roof,flare=.22,slits=[],turn=.5,trim=S.trim}={}){
  const g=(j,R,h)=>{const t=2*PI*(j+turn)/n+PI/2;return P(d+R*Math.cos(t),u+R*Math.sin(t),h)},w=2*r*Math.sin(PI/n);
  const ring=(R0,h,R1,q,m,col=1)=>{for(let j=0;j<n;j++)tile(g(j,R0,h),g(j+1,R0,h),g(j+1,R1,q),g(j,R1,q),[m[0],shade(m[1],col*(.84+.18*Math.sin(2*PI*j/n+1.1))),m[2]],w,Math.max(.01,q-h))};
  const S1=[13,trim];ring(r,h0,r,h1,M);
  for(const h of bands){ring(r,h-.1,r+.11,h,S1,.7);ring(r+.11,h,r+.11,h+.17,S1);ring(r+.11,h+.17,r,h+.24,S1,1.1)}
  for(const [j,h,v=1.3,q=.3] of slits){
   const A=g(j,r+.05,h),B1=g(j+1,r+.05,h),mix=t=>A.map((x,i)=>x+(B1[i]-x)*t),up=(p,y)=>[p[0],p[1]+y,p[2]],a0=.5-q/2/w,a1=.5+q/2/w,e=.08/w;
   quad(up(mix(a0-e),-.08),up(mix(a1+e),-.08),up(mix(a1+e),v+.08),up(mix(a0-e),v+.08),13,shade(trim,1.05));
   const o1=.035;const N=[(A[0]+B1[0])/2-P(d,u,0)[0],0,(A[2]+B1[2])/2-P(d,u,0)[2]],L1=Math.hypot(N[0],N[2]),out=p=>[p[0]+N[0]/L1*o1,p[1],p[2]+N[2]/L1*o1];
   quad(out(mix(a0)),out(mix(a1)),out(up(mix(a1),v)),out(up(mix(a0),v)),13,hallDark)
  }
  if(crown==='crenel'){
   const R=r+flare;ring(r,h1-.35,R,h1,S1,.75);ring(R,h1,R,h1+.95,M);
   for(let j=0;j<n;j++){
    const a=g(j,R,h1+.95),b=g(j+1,R,h1+.95),ai=g(j,R-.3,h1+.95),bi=g(j+1,R-.3,h1+.95),mx=(p,q,t)=>p.map((x,i)=>x+(q[i]-x)*t),y=(p,v)=>[p[0],p[1]+v,p[2]];
    const A=mx(a,b,.22),C=mx(a,b,.78),D=mx(ai,bi,.78),E=mx(ai,bi,.22),v=.62,k=.84+.18*Math.sin(2*PI*j/n+1.1);
    tile(A,C,y(C,v),y(A,v),[M[0],shade(M[1],k),M[2]],w*.56,v);tile(D,E,y(E,v),y(D,v),[M[0],shade(M[1],.8),M[2]],w*.56,v);
    quad(E,A,y(A,v),y(E,v),13,shade(trim,.75));quad(C,D,y(D,v),y(C,v),13,shade(trim,.8));quad(y(A,v),y(C,v),y(D,v),y(E,v),13,shade(trim,1.12));
    quad(a,b,bi,ai,13,shade(trim,1.05));quad(ai,bi,y(bi,-.9),y(ai,-.9),13,shade(trim,.6))
   }
   for(let j=0;j<n;j++)quad(g(j,R-.3,h1+.1),g(j+1,R-.3,h1+.1),P(d,u,h1+.1),P(d,u,h1+.1),13,hallLead)
  }
  if(crown==='dome'){
   const R=[[1.12,0],[1.16,.35],[1.1,.95],[.86,1.6],[.52,2.1],[.22,2.5],[.08,2.9],[.03,3.9]].map(([q,h])=>[q*r,h1+.5+h*r/1.5]);
   ring(r,h1-.4,r+.3,h1,S1,.75);ring(r+.3,h1,r+.3,h1+.3,S1);ring(r+.3,h1+.3,r*1.12,h1+.5,S1,1.1);
   for(let i=1;i<R.length;i++)for(let j=0;j<n*2;j++){const q=(k,[a,h])=>{const t=PI*(k+turn)/n+PI/2;return P(d+a*Math.cos(t),u+a*Math.sin(t),h)};quad(q(j,R[i-1]),q(j+1,R[i-1]),q(j+1,R[i]),q(j,R[i]),13,shade([.42,.62,.54],.84+.2*Math.sin(PI*j/n+1.1)+(j%2?.03:-.03)))}
  }
  if(cone){const R=r+(crown==='cone'?.25:0);if(crown==='cone'){ring(r,h1-.2,R,h1,S1,.8)}for(let j=0;j<n;j++)tile(g(j,R,h1),g(j+1,R,h1),P(d,u,h1+cone),P(d,u,h1+cone),[coneM[0],shade(coneM[1],.85+.2*Math.sin(2*PI*j/n+1.1)),coneM[2]],w,cone)}
 }
 // Stack with a corbelled cap and clay pots.
 function chimney(d,u,h0,h1,l,w,{M=S.wall,cap=S.trim,pots=0}={}){
  B(d,u,h0,l,w,h1-h0,M[1],M[0]);B(d,u,h1-.5,l+.12,w+.12,.14,shade(M[1],.8),M[0]===108?13:13);B(d,u,h1-.18,l+.2,w+.2,.2,cap);B(d,u,h1,l+.06,w+.06,.12,shade(cap,.9));
  for(let i=0;i<pots;i++){const t=(i+.5)/pots-.5;B(d+(l>w?t*l:0),u+(l>w?0:t*w),h1+.1,.3,.3,.5,[.62,.32,.23])}
 }
 // Gabled stone porch around a doorway.
 function porch(f,x,{w=3,h=3.4,rise=1.7,depth=.9,ow=1.7,ov=2.9,k=.5,M=S.wall,trim=S.trim,alt,columns=false,disc=0,door:leaf=hallOak,step=.3,fan=true,roofM=null}={}){
  const g=sub(f,x,depth,w),hw=w/2,top=step+ov,line=[[0,h],[hw,h+rise],[w,h]];
  wall(g,0,w,-.6,line,[{x:hw,h:step,w:ow,v:ov,k,open:true,back:Math.min(depth,.45),ring:.26,trim,alt}],M);
  for(const s of [0,w])tile(g.pt(s,-.6,0),g.pt(s,-.6,-depth),g.pt(s,h,-depth),g.pt(s,h,0),[M[0],shade(M[1],s?.9:.78),M[2]],depth,h+.6);
  for(const s of [-1,1])tile(g.pt(hw+s*(hw+.12),h-.1,.12),g.pt(hw+s*(hw+.12),h-.1,-depth),g.pt(hw,h+rise+.06,-depth),g.pt(hw,h+rise+.06,.12),roofM||[13,trim],depth,2);
  coping(g,line,.26,trim,{z:.13,back:.2});g.box(hw,h+rise+.1,.2,.42,-.12,.24,trim);
  if(columns)for(const s of [-1,1]){const c=hw+s*(ow/2+.17),r=.13,q=(t,y)=>g.pt(c+r*Math.cos(t),y,.12+r*Math.sin(t)),y0=step+.35,y1=top-btRise(ow,k)-.22;for(let i=0;i<8;i++){const a=2*PI*i/8,b=2*PI*(i+1)/8;quad(q(a,y0),q(b,y0),q(b,y1),q(a,y1),13,shade(columns,.8+.25*Math.sin(a)))}g.box(c,y1,.42,.24,-.05,.4,trim);g.box(c,step,.42,.35,-.05,.4,trim)}
  if(disc){const y=h+rise*.26;g.disc(hw,y,disc,.02,13,[.30,.36,.40]);g.hoop(hw,y,disc,.12,0,.08,trim);for(let i=0;i<6;i++){const a=i*PI/3;g.disc(hw+disc*.6*Math.cos(a),y+disc*.6*Math.sin(a),disc*.23,.035,13,shade(trim,.7))}g.disc(hw,y,disc*.26,.035,13,shade(trim,.7))}
  door(sub(f,x,.24,ow),ow/2,step,{w:ow-.12,v:ov-.08,k,leaf,fan});
  f.box(x,-.4,w+.5,step+.4,0,depth+.25,hallFlag);f.box(x,-.4,w+1.1,step*.5+.4,0,depth+.75,shade(hallFlag,.93))
 }
 // Paired doors with panels, small panes and a glazed or carved head.
 // A shallow curved head over an opening.
 function segment(f,x,h,w,rise,z,col){const n=6,y=t=>rise*(1-(2*t-1)**2);for(let i=0;i<n;i++)f.poly([[x-w/2+w*i/n,h],[x-w/2+w*(i+1)/n,h],[x-w/2+w*(i+1)/n,h+y((i+1)/n)],[x-w/2+w*i/n,h+y(i/n)]],z,13,col)}
 function door(f,x,h,{w=1.5,v=2.6,k=.5,leaf=hallOak,fan=true,z=.03,glassed=true}={}){
  const sp=k?h+v-btRise(w,k):h+v;
  if(k)f.arch(x,h,w,sp,k,z,13,fan===true?hallDark:fan||leaf);else f.rect(x-w/2,x+w/2,h,h+v,z,13,hallDark);
  const top=Math.min(sp,h+2.25);f.rect(x-w/2,x+w/2,h,top,z+.012,13,leaf,9);
  for(const s of w>1.25?[-1,1]:[0]){
   const g=w>1.25?w/4:0,q=w>1.25?w*.36:w*.72,c=x+s*g;
   if(glassed)glaze(f,c-q/2,c+q/2,h+1.12,top-.2,z+.022,[1,.86,.62]);else f.rect(c-q/2,c+q/2,h+1.12,top-.2,z+.022,13,shade(leaf,.72));
   for(const y of [.18,.66])f.rect(c-q/2,c+q/2,h+y,h+y+.38,z+.022,13,shade(leaf,.72))
   if(glassed)for(const t of [-1/6,1/6])f.rect(c+q*t-.012,c+q*t+.012,h+1.12,top-.2,z+.026,13,leaf);
  }
  if(w>1.25)f.rect(x-.012,x+.012,h,top,z+.028,13,shade(leaf,.4));
  if(sp-top>.12||k)f.box(x,top,w,.1,z,.06,shade(leaf,.85))
 }
 // Regular bays across a wall. floors: [sill, height, window], x list of [x, window].
 function bays(xs,floors,skip=()=>false){return floors.flatMap(([h,v,q={}],j)=>xs.flatMap((x,i)=>skip(x,j,i)?[]:[{x,h,v,w:1,...q}]))}
 const spread=(x0,x1,g)=>{const n=Math.max(1,Math.round((x1-x0)/g));return Array.from({length:n},(_,i)=>x0+(x1-x0)*(i+.5)/n)};
 // Band across a whole face. f.gap=[from, to, height] keeps a doorway clear.
 const band=(f,h,v,t,col=S.trim,id=13,x0=0,x1=f.len)=>{
  const e=t>.05?t*.5:0,g=f.gap&&h<f.gap[2]?f.gap:null;
  for(const [a,b] of g?[[x0-e,g[0]],[g[1],x1+e]]:[[x0-e,x1+e]])if(b-a>.05)f.box((a+b)/2,h,b-a,v,0,t,col,id)
 };
 const oculus=(f,x,h,r,col=S.trim,z=.02)=>{f.disc(x,h,r,z,13,hallDark);f.hoop(x,h,r,.12,0,z+.06,col);for(const t of [-.4,0,.4])f.rect(x+r*t-.015,x+r*t+.015,h-r*.9,h+r*.9,z+.01,13,shade(col,.8),9);f.rect(x-r*.95,x+r*.95,h-.015,h+.015,z+.01,13,shade(col,.8),9)};
 const lantern=(f,x,h)=>{f.box(x,h+.3,.05,.05,0,.3,hallDark);f.box(x,h-.05,.2,.36,.18,.2,[1.6,1.25,.75])};
 // Bay window that hangs from the wall. floors: [sill, height].
 function oriel(f,x,h0,h1,{w=3.6,depth=.9,inner=.62,floors=[],M=S.wall,n=3,foot=1.1,crown=false,q={}}={}){
  const a=w/2,b=a*inner,e=[[x-a,0],[x-b,depth],[x+b,depth],[x+a,0]],trim=S.trim;
  for(let i=0;i<3;i++){
   const [l,r]=[e[i],e[i+1]],g=frame(f.at(...l),f.at(...r),f.at((l[0]+r[0])/2+(i-1)*9,9)),m=g.len/2,low=([t,z])=>f.pt(x+(t-x)*.3,h0-foot,z*.1);
   wall(g,0,g.len,h0,h1,floors.map(([h,v])=>({x:m,h,w:g.len-(i===1?.42:.36),v,n:i===1?n:1,head:0,sill:0,back:.1,...q})),M);
   band(g,h0,.2,.07);band(g,h1-.22,.24,.1);for(const [h] of floors.slice(1))band(g,h-.5,.16,.05);
   quad(f.pt(l[0],h0,l[1]),f.pt(r[0],h0,r[1]),low(r),low(l),13,shade(trim,.62+.08*i));
   if(crown){crenels(g,.05,g.len-.05,h1,{w:.45,gap:.35,v:.5,t:.3});quad(f.pt(l[0],h1+.02,l[1]),f.pt(r[0],h1+.02,r[1]),f.pt(x,h1+.02,0),f.pt(x,h1+.02,0),13,hallLead)}
   else quad(f.pt(l[0],h1,l[1]*1.12),f.pt(r[0],h1,r[1]*1.12),f.pt(x+(r[0]-x)*.6,h1+.95,0),f.pt(x+(l[0]-x)*.6,h1+.95,0),13,shade(hallLead,1+.08*i))
  }
 }
 // Wide window split by stone uprights and one crossbar.
 const stoneBay=(x,h,w,v,n,q={})=>({x,h,w,v,n,mull:.15,transom:.6,rows:1,head:.24,wide:.36,...q});
 return {...kit,oriel,stoneBay,L,side,sub,wall,pane,roof,coping,dormer,segment,sash,crenels,turret,chimney,porch,door,bays,spread,band,oculus,lantern,tile,glaze,archway,Y,at,frame,B,P}
}
// A long hall: a middle range between two gabled end wings. openings(i,part)
// lists the windows, where i is 0 for the front and 1 for the back.
function rangeHall(K,S,{L,W,pw,rec=.55,eave,ridge,peak,openings,ends}){
 const {frame,sub,wall,roof,coping,tile}=K,M=S.wall,low=-1.4,out={mid:[],wing:[]},line=[[0,eave],[pw/2,peak],[pw,eave]];
 [frame([0,0],[L,0],[L/2,-9]),frame([0,W],[L,W],[L/2,W+9])].forEach((f,i)=>{
  const mid=sub(f,L/2,-rec,L-2*pw);wall(mid,0,L-2*pw,low,eave,openings(i,'mid'));out.mid.push(mid);
  for(const s of [0,1]){
   const g=sub(f,s?L-pw/2:pw/2,0,pw),x=s?0:pw;out.wing.push(g);
   wall(g,0,pw,low,line,openings(i,s?'far':'near'));coping(g,line,.34,S.trim,{z:.14,back:.5});
   tile(g.pt(x,low,0),g.pt(x,low,-rec),g.pt(x,eave,-rec),g.pt(x,eave,0),[M[0],shade(M[1],.8),M[2]],rec,eave-low)
  }
 });
 for(const d of [0,L]){const f=frame([d,0],[d,W],[d?L+9:-9,W/2]);out.wing.push(f);wall(f,0,W,low,eave,ends||[])}
 roof(pw/2,L-pw/2,W/2,[[0,ridge],[W/2-rec+.35,eave-.02]]);
 for(const m of [pw/2,L-pw/2])roof(.3,W-.3,m,[[0,peak-.2],[pw/2+.3,eave-.12]],{across:true});
 return out
}
// The mirrored bay on the other end wing.
const hallFlip=(list,w)=>list.map(q=>({...q,x:w-q.x}));
const oldHalls={
 // 1752. Three storeys of brick under a gambrel roof, ten dormers on each side.
 'Connecticut Hall'(o){
  const brick=[108,[1.20,.86,.70],2.6],white=[.93,.92,.88],black=[.035,.042,.04];
  const K=hallKit(o,1,{wall:brick,trim:white,sash:3,reveal:white,roof:[109,[.86,.89,.90],3]});
  colonialHall(K,o,{brick,white,black,L:31.2,W:13.4,gambrel:true})
 },
 // 1925. Connecticut Hall's twin, with paired end chimneys and straight gables.
 'McClellan Hall'(o){
  const brick=[108,[1.02,.76,.68],2.6],white=[.93,.92,.88],black=[.05,.07,.062];
  const K=hallKit(o,0,{wall:brick,trim:white,sash:3,reveal:white,roof:[109,[.80,.84,.82],3]});
  colonialHall(K,o,{brick,white,black,L:31.1,W:13.8,gambrel:false})
 },
 // Bruce Price, 1891. Rock-faced brownstone with round-arched pairs on the third floor.
 'Welch Hall'(o){
  const stone=[106,[.84,.67,.60],3.6],trim=[.55,.41,.355],pale=[.62,.465,.40],clay=[108,[.92,.58,.48],2.6];
  const S={wall:stone,trim,sash:4,reveal:shade(trim,.9),roof:[109,[.76,.80,.85],3]},K=hallKit(o,0,S);
  const {porch,dormer,chimney,band}=K,L=50.5,W=13.7,pw=9.3,mw=L-2*pw;
  const plain=[28.9,20.1,9,2.2],arched=[24.4,5.6],hub=14.5;
  const low=(x,w=1.1)=>({x,h:.1,w,v:.8,head:0,sill:0,rows:1}),two=x=>[-.64,.64].map(t=>({x:x+t,h:9.55,w:.96,v:2.4,k:.5}));
  const middle=i=>[
   ...[...plain,...arched].flatMap(x=>[low(x),{x,h:5.75,w:2.2,v:2.2,n:2},...two(x)]),
   ...plain.map(x=>({x,h:1.95,w:2.1,v:2.1,n:2})),...arched.map(x=>({x,h:1.95,w:2.2,v:3.2,n:2,k:.5,tympanum:pale})),
   {x:hub,h:7.3,w:2.9,v:1.1,n:3,rows:1,head:.12},{x:hub,h:8.75,w:2.9,v:1.0,n:3,rows:1,head:.12,sill:0},...[-1.05,1.05].map(t=>({x:hub+t,h:10.35,w:.9,v:1.6,k:.5})),
   ...(i?[{x:hub,h:1.95,w:2.2,v:3.2,n:2,k:.5,tympanum:pale}]:[])
  ];
  const wing=i=>[
   {x:3.9,h:1.95,w:2.2,v:3.2,n:2,k:.5,tympanum:pale},{x:7.3,h:5.75,w:.95,v:2.2},{x:4.1,h:5.75,w:3.6,v:2.2,n:4},{x:7.3,h:9.55,w:.96,v:2.4,k:.5},{x:4.1,h:9.6,w:2.9,v:1.8,n:3},
   {x:7.1,h:12.75,w:.85,v:1.3},{x:4.2,h:12.9,w:2.4,v:1.9,n:3,rows:2},{x:pw/2,h:15.9,w:.4,v:.9,head:0},...(i?[{x:7.3,h:1.95,w:1,v:2.1}]:[])
  ];
  const sides=[3.4,W-3.4].flatMap(x=>[{x,h:1.95,w:2.1,v:2.1,n:2},{x,h:5.75,w:2.1,v:2.2,n:2},...two(x)]);
  const R=rangeHall(K,S,{L,W,pw,eave:12.6,ridge:18.7,peak:18,ends:sides,openings:(i,part)=>part==='mid'?middle(i):part==='near'?wing(i):hallFlip(wing(i),pw)});
  for(const [i,f] of R.mid.entries()){
   band(f,1.15,.3,.1);band(f,5.2,.24,.08);band(f,9.15,.24,.08);band(f,12.35,.3,.22);band(f,12.65,.16,.42,hallLead);
   if(!i)porch(f,hub,{w:4.6,h:3.7,rise:2.2,depth:1.0,ow:2.3,ov:3.1,step:.35,fan:hallDark});
   for(const x of plain)dormer(f,x,12.75,{w:2.5,v:1.75,rise:1.35,z:-.12,deep:2.5,cheek:S.roof,win:{n:2,wide_:.66}});
   for(const x of arched)dormer(f,x,12.75,{w:3.3,v:2.0,rise:2.0,z:.02,deep:3.4,cheek:S.roof,win:{n:2,wide_:.62}});
   dormer(f,hub,12.75,{w:4.4,v:2.3,rise:2.5,z:.05,deep:4.2,cheek:S.roof,win:{n:3,wide_:.6}});
   for(const x of [17.1,.4,mw-.4])f.box(x,.2,.12,12.2,.01,.12,hallLead)
  }
  for(const [i,f] of R.wing.entries()){for(const h of [1.15,5.2,9.15])band(f,h,.27,.09);if(i<2)porch(f,i?2.0:7.3,{w:2.9,h:3.3,rise:1.6,depth:.7,ow:1.5,ov:2.6,k:0,step:.35});if(i<4)band(f,12.4,.24,.08)}
  for(const [d,u] of [[pw+17.9,.33],[pw+12.3,.33],[pw+1.2,.33],[pw+31,.33],[pw+22,.67],[pw+9,.67],[pw+1.2,.67],[pw+31,.67]])chimney(d,W*u,15.2,22.4,1.35,1.35,{M:clay,cap:shade(clay[1],.55)})
 },
 // Russell Sturgis Jr., 1886. Red brick banded with stone, four gabled porches,
 // a slate mansard roof and a small tower beside Phelps Hall.
 'Lawrence Hall'(o){
  const brick=[108,[1.09,.745,.655],2.6],trim=[.62,.56,.50],clay=[.60,.33,.27],base=[106,[.62,.47,.42],3.6];
  const S={wall:brick,trim,sash:4,reveal:clay,roof:[109,[.72,.76,.82],3]},K=hallKit(o,4,S);
  const {frame,sub,side,wall,roof,dormer,porch,chimney,band,tile,P,B}=K,L=42.6,W=11.9,eave=13.5,bays=[34,29.9,23.4,19.1,12.8,8.7],doors=[26.5,15.8,5.4];
  const pair=(x,h,v,q={},g=.72)=>[-g,g].map(t=>({x:x+t,h,w:.95,v,...q}));
  const column=(x,first=true,g)=>[
   ...(first?[{x,h:1.6,w:1.9,v:3.05,n:2,k:.75,tympanum:clay,ring:.24,trim:shade(clay,.86)},{x,h:.05,w:1.6,v:.7,rows:1,head:0,sill:0}]:[]),
   ...pair(x,5.35,1.95,{k:.75,ring:.16},g),...pair(x,8.2,2.05,{k:.75,tympanum:clay,ring:.14,trim:shade(clay,.9)},g),...pair(x,11.0,1.6,{head:.16},g)
  ];
  const above=x=>[{x,h:6.7,w:.75,v:1.5,k:.75,ring:.16},{x,h:8.6,w:1.7,v:2.2,n:2,k:.75,ring:.2,tympanum:trim},...pair(x,11.35,1.25,{head:.16},.62)];
  const lines=f=>{band(f,-1.4,2.55,.07,base[1],106);band(f,1.12,.16,.13);for(const h of [4.85,7.62,10.62])band(f,h,.2,.05);band(f,12.78,.2,.1,clay);band(f,13.05,.22,.24,clay);band(f,13.27,.28,.44,shade(trim,.85));for(let x=.2;x<f.len;x+=.55)f.box(x,12.98,.22,.2,.1,.16,shade(clay,.9))};
  const f=frame([3.9,0],[36,0],[20,-9]),off=x=>x-3.9;
  wall(f,0,f.len,-1.4,eave,[...bays.flatMap(x=>column(off(x))),...doors.slice(0,2).flatMap(x=>above(off(x))),...above(off(5.4))]);lines(f);
  for(const x of bays)dormer(f,off(x),13.75,{w:1.5,v:1.65,rise:1.25,z:-.35,deep:2.2,cheek:S.roof,win:{n:2,wide_:.66,k:0}});
  for(const x of doors)porch(f,off(x),{w:3.3,h:4.05,rise:2.35,depth:1.15,ow:1.75,ov:3.25,k:.75,columns:[.45,.30,.26],disc:.62,leaf:[.23,.10,.08],alt:null});
  // End wing beside Farnam Hall.
  const g=frame([36,-.9],[L,-.9],[39,-9]);wall(g,0,g.len,-1.4,eave,[...column(4.7),...above(1.9)]);lines(g);porch(g,1.9,{w:3.2,h:4.05,rise:2.35,depth:.8,ow:1.7,ov:3.25,k:.75,columns:[.45,.30,.26],disc:.6,leaf:[.23,.10,.08]});
  for(const [d,q] of [[36,.8],[L,.95]])tile(P(d,0,-1.4),P(d,-.9,-1.4),P(d,-.9,eave),P(d,0,eave),[108,shade(brick[1],q),2.6],.9,15);
  dormer(g,4.6,13.75,{w:2.3,v:1.7,rise:1.5,z:-.3,deep:2.4,cheek:S.roof,win:{n:3,wide_:.7}});dormer(g,1.7,13.75,{w:1.4,v:1.5,rise:1.1,z:-.3,deep:2.2,cheek:S.roof});
  // Back and end walls follow the map outline.
  for(const i of [0,1,2]){const q=side(i),xs=K.spread(1.6,q.len-1.6,i===1?4.1:4.6);wall(q,0,q.len,-1.4,eave,xs.flatMap(x=>column(x)));lines(q);}
  {const q=frame([0,W],[L,W],[20,30]);for(const x of K.spread(1.6,L-1.6,4.1))dormer(q,x,13.75,{w:1.5,v:1.65,rise:1.25,z:-.35,deep:2.2,cheek:S.roof,win:{n:2,wide_:.66}})}
  roof(1.6,L-.1,W/2,[[0,18],[W/2-2.1,17.5],[W/2+.4,eave]],{ends:0});
  for(const [d,m] of [[L-.1,1]]){const e=[[-W/2-.4,eave],[-W/2+2.1,17.5],[0,18],[W/2-2.1,17.5],[W/2+.4,eave]];for(let i=1;i<e.length;i++)tile(P(d,W/2+e[i-1][0],eave),P(d,W/2+e[i][0],eave),P(d,W/2+e[i][0],e[i][1]),P(d,W/2+e[i-1][0],e[i-1][1]),S.roof,4,4)}
  roof(36.1,L,2.6,[[0,17.3],[2,17],[3.9,eave]]);
  // Corner tower with a steep truncated roof.
  const T=[[frame([0,-.35],[3.9,-.35],[2,-9]),true],[frame([0,3.9],[0,-.35],[-9,2]),true],[frame([3.9,-.35],[3.9,3.9],[9,2]),false],[frame([3.9,3.9],[0,3.9],[2,9]),false]];
  for(const [t,open] of T){const l=t.len,x=l/2;wall(t,0,l,open?-1.4:eave-1,16.2,[...(open?column(x,true,.62):[]),...pair(x,14.0,1.5,{head:.18},.62)]);if(open)lines(t);band(t,15.8,.2,.12,clay);band(t,16.05,.3,.35,trim)}
  const top=(d,u,k,h)=>P(1.95+d*(2.3-k),1.78+u*(2.45-k),h),Q=[[-1,-1],[1,-1],[1,1],[-1,1]];
  for(let i=0;i<4;i++){const a=Q[i],b=Q[(i+1)%4];tile(top(...a,0,16.35),top(...b,0,16.35),top(...b,1.35,20.7),top(...a,1.35,20.7),[109,shade([.8,.84,.92],1-.05*i),3],3.6,4.4)}
  quad(top(-1,-1,1.35,20.7),top(1,-1,1.35,20.7),top(1,1,1.35,20.7),top(-1,1,1.35,20.7),13,hallLead);
  for(const [d,u] of Q)B(1.95+d*.95,1.78+u*1.1,20.7,.1,.1,.9,[.30,.44,.38]);for(const u of [-1,1])B(1.95,1.78+u*1.1,21.1,1.9,.07,.09,[.30,.44,.38]);for(const d of [-1,1])B(1.95+d*.95,1.78,21.1,.07,2.2,.09,[.30,.44,.38]);
  for(const d of [10.6,21.2,32])chimney(d,W/2,16.8,21,1.7,.95,{M:brick,cap:trim,pots:3})
 },
 // Russell Sturgis Jr., 1870. Orange-red brick, pale arch heads and a green copper roof.
 'Farnam Hall'(o){
  const brick=[108,[1.12,.735,.59],2.6],trim=[.66,.65,.60],granite=[.50,.50,.47],green=[.42,.56,.49],pale=[.72,.71,.67],soot=[.23,.16,.13];
  const S={wall:brick,trim,sash:4,reveal:shade(brick[1],.55),roof:[13,green,4]},K=hallKit(o,1,S);
  const {side,wall,roof,dormer,porch,band,tile,P,B,chimney}=K,L=52.4,W=11.8,c=26.2,eave=12.2;
  const wide=[-14.6,-10.4,-6.4,6.4,10.4,14.6].map(x=>x+c),slim=[-25.1,-23.6,-17.6,-3.6,3.6,17.6,23.6,25.1].map(x=>x+c),doors=[-20.4,0,20.4].map(x=>x+c);
  const arch=(x,h,w,v)=>({x,h,w,v:v+btRise(w,.72),n:2,k:.72,tympanum:pale,ring:.24,alt:shade(brick[1],.5)}),lancet=(x,h,v=2)=>({x,h,w:.7,v,k:.8,ring:.15});
  const wideBay=x=>[{x,h:.3,w:1.5,v:.85,rows:1,head:0,sill:0},arch(x,2.05,1.9,1.85),arch(x,5.95,1.75,1.55),lancet(x-.55,9.15,2.05),lancet(x+.55,9.15,2.05)],slimBay=x=>[lancet(x,2.4,2.1),lancet(x,6.2,2.1),lancet(x,9.15,2.05)];
  const doorBay=x=>[arch(x,5.95,1.75,1.55),...[-1.15,0,1.15].map(t=>lancet(x+t,9.15,2.05))];
  const lines=f=>{band(f,-1.4,3.05,.12,granite,106);band(f,1.62,.2,.2,trim);band(f,5.42,.22,.06);band(f,8.78,.18,.05);band(f,11.45,.16,.08,shade(brick[1],.55));band(f,11.75,.2,.24,soot);band(f,11.95,.3,.46,shade(green,.92));for(let x=.35;x<f.len;x+=.8)f.box(x,11.55,.2,.24,.06,.3,soot)};
  for(let i=0;i<11;i++){
   const f=side(i);if(f.len<1)continue;
   if(i===1){wall(f,0,L,-1.4,eave,[...wide.flatMap(wideBay),...slim.flatMap(slimBay),...doors.flatMap(doorBay)]);lines(f);
    for(const x of doors)porch(f,x,{w:3.9,h:4.2,rise:1.15,depth:1.3,ow:2.2,ov:3.55,k:.5,trim:pale,alt:soot,columns:[.17,.17,.18],leaf:[.24,.12,.08],fan:pale,M:brick});
    for(const x of wide)dormer(f,x,12.45,{w:2.2,v:1.8,rise:1.45,z:-.25,deep:2.4,M:[13,[.33,.30,.26]],cheek:[13,shade(green,.85),4],roofM:[13,shade(green,.8),4],edge:soot,win:{n:2,wide_:.72}});
    for(const x of [slim[2],slim[3],slim[4],slim[5]])dormer(f,x,12.45,{w:1.2,v:1.6,rise:.95,z:-.25,deep:2.2,M:[13,[.33,.30,.26]],cheek:[13,shade(green,.85),4],roofM:[13,shade(green,.8),4],edge:soot});
    for(const x of doors)dormer(f,x,12.45,{w:3.3,v:2.3,rise:2.35,z:-.05,deep:3.6,M:[13,[.31,.27,.23]],cheek:[13,shade(green,.85),4],roofM:[13,shade(green,.8),4],edge:soot,over:.3,win:{n:3,wide_:.74}});
   }else{const xs=f.len<4?[f.len/2]:K.spread(.8,f.len-.8,3.9);wall(f,0,f.len,-1.4,eave,xs.flatMap(f.len<4?slimBay:wideBay));lines(f);if(f.len>12)for(const x of xs)dormer(f,x,12.45,{w:2.2,v:1.8,rise:1.45,z:-.4,deep:2.4,M:[13,[.33,.30,.26]],cheek:[13,shade(green,.85),4],roofM:[13,shade(green,.8),4],edge:soot,win:{n:2,wide_:.72}})}
  }
  roofCap(o,K.Y+eave-.05,green);
  roof(-.45,L+.5,W/2,[[0,17.3],[W/2-1.9,16.8],[W/2+.45,12.2]],{ends:0});
  for(const d of [-.45,L+.5]){const q=[[-W/2-.45,12.2],[-W/2+1.9,16.8],[0,17.3],[W/2-1.9,16.8],[W/2+.45,12.2]];for(let i=1;i<5;i++)quad(P(d,W/2+q[i-1][0],12.2),P(d,W/2+q[i][0],12.2),P(d,W/2+q[i][0],q[i][1]),P(d,W/2+q[i-1][0],q[i-1][1]),13,shade(green,.9))}
  // Standing seams on the copper.
  for(let d=.3;d<L;d+=1.05)for(const [u,m] of [[-.45,2.35],[W+.45,-2.35]])quad(P(d,u,12.24),P(d+.07,u,12.24),P(d+.07,u+m,16.86),P(d,u+m,16.86),13,shade(green,1.14));
  B(L/2,W/2,17.25,L*.96,.35,.18,shade(green,.7));
  for(const d of [9,20,32.4,43.4])chimney(d,W/2+.6,16.4,20.2,2.1,.95,{M:brick,cap:trim,pots:4})
 },
 // Russell Sturgis Jr., 1871. Variegated rock-faced stone, pale bands, five porches.
 'Durfee Building'(o){
  const stone=[106,[.76,.69,.635],3.2],trim=[.68,.66,.60],red=[.44,.20,.15],clay=[108,[.72,.52,.45],2.6];
  const S={wall:stone,trim,sash:4,reveal:shade(trim,.7),roof:[109,[.78,.82,.81],3]},K=hallKit(o,3,S);
  const {porch,dormer,chimney,band,P,B}=K,L=55.5,W=12.9,pw=10.2,mw=L-2*pw,doors=[mw/2-11.8,mw/2,mw/2+11.8],xs=[-15.5,-8.1,-3.7,3.7,8.1,15.5].map(x=>x+mw/2);
  const flat=(x,h,v,w=1.15,q={})=>({x,h,w,v,head:.26,wide:.4,...q}),duo=(x,h,v)=>[-.62,.62].map(t=>flat(x+t,h,v,.82));
  const stair=x=>[{x,h:5.7,w:1.7,v:1.5,n:2,rows:1},{x,h:7.7,w:1.7,v:2.6,n:2,k:.8,ring:.3}];
  const middle=i=>[...xs.flatMap(x=>[{x,h:.15,w:.9,v:.75,rows:1,head:0,sill:0},{x,h:2.1,w:1.5,v:2.95,k:.5,tympanum:red,ring:.24,n:1},flat(x,6.0,2.0,1.4),...duo(x,9.45,1.75)]),...doors.flatMap(x=>i?[...stair(x),flat(x,2.1,2.2,1.4)]:stair(x))];
  const wing=i=>{const c=pw/2;return [
   ...[-3.4,3.4].flatMap(t=>[{x:c+t,h:2.1,w:1.7,v:3.05,n:2,k:.5,tympanum:red,ring:.24},...duo(c+t,6.0,2.3),...duo(c+t,9.9,1.8),{x:c+t,h:.15,w:.9,v:.75,rows:1,head:0,sill:0}]),
   ...(i?[{x:c,h:2.1,w:1.7,v:3.05,n:2,k:.5,tympanum:red,ring:.24}]:[]),{x:c,h:6.0,w:2,v:1.4,n:2,rows:1},{x:c,h:7.9,w:2,v:3.2,n:2,k:.8,ring:.32},
   ...[-2.25,2.25].map(t=>({x:c+t,h:13.0,w:1.9,v:2.75,n:2,k:.5,tympanum:red,ring:.22})),flat(c,13.2,1.7,1.0),{x:c,h:16.1,w:.95,v:1.7,k:.8,ring:.2}
  ]};
  const sides=[3.2,W-3.2].flatMap(x=>[{x,h:2.1,w:1.7,v:3.05,n:2,k:.5,tympanum:red,ring:.24},...duo(x,6.0,2.3),...duo(x,9.45,1.75)]);
  const R=rangeHall(K,S,{L,W,pw,eave:12.4,ridge:18.4,peak:20.4,ends:sides,openings:(i,part)=>part==='mid'?middle(i):wing(i)});
  for(const [i,f] of R.mid.entries()){
   for(const [h,v,t] of [[1.5,.32,.12],[5.5,.26,.05],[9.0,.24,.05],[11.4,.2,.05]])band(f,h,v,t);band(f,12.15,.28,.36,hallLead);
   if(!i)for(const x of doors)porch(f,x,{w:3.1,h:4.1,rise:2.1,depth:1.0,ow:1.75,ov:3.5,k:.8,M:[107,[1.02,.98,.90],3],trim:shade(trim,1.02),fan:[.50,.50,.47],step:.55});
   for(const x of xs)dormer(f,x,12.5,{w:2.0,v:1.75,rise:1.3,z:-.35,deep:2.6,cheek:S.roof,win:{n:2,wide_:.74}});
   for(const x of doors)dormer(f,x,12.4,{w:2.7,v:2.4,rise:2.0,z:-.02,deep:3.8,cheek:S.roof,win:{n:2,wide_:.62}})
  }
  for(const [i,f] of R.wing.entries()){for(const [h,v,t] of [[1.5,.32,.12],[5.5,.26,.05],[9.4,.24,.05],[12.45,.3,.07]])band(f,h,v,t);if(i<2)porch(f,pw/2,{w:3.3,h:4.1,rise:2.1,depth:.9,ow:1.9,ov:3.5,k:.8,M:[107,[1.02,.98,.90],3],trim:shade(trim,1.02),fan:[.50,.50,.47],step:.55})}
  // Slender paired stacks with pointed stone caps.
  const stack=(d,u,h)=>{chimney(d,u,14.5,h,.95,1.25,{M:clay,cap:trim});const a=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++){const p=a[i],q=a[(i+1)%4];quad(P(d+p[0]*.5,u+p[1]*.65,h+.1),P(d+q[0]*.5,u+q[1]*.65,h+.1),P(d,u,h+1.9),P(d,u,h+1.9),13,shade(clay[1],.45+.05*i))}};
  for(const d of [pw+5.9,pw+17.5,pw+29.2])for(const t of [-1.25,1.25])for(const u of [.32,.68])stack(d+t,W*u,21);
  for(const d of [pw/2,L-pw/2])for(const t of [-1.6,1.6])stack(d+t,W*.5,21.6)
 },
 // Charles C. Haight, 1896. Gate tower of smooth brownstone with four copper-capped turrets.
 'Phelps Hall'(o){
  const stone=[107,[.80,.655,.60],3.8],trim=[.52,.40,.355],S={wall:stone,trim,sash:4,reveal:shade(trim,.8),roof:[109,[.8,.8,.8],3]},K=hallKit(o,7,S);
  const {side,wall,band,crenels,turret,spread,Y}=K,top=28.6,rows=[[8.1,3.1],[13.1,3.1],[18,3.1],[22.9,3]];
  const trio=(x,h,v,j)=>({x,h,w:2.95,v,n:3,mull:.16,head:.2,transom:j===1?.66:.72,rows:1,q:0});
  for(let i=0;i<9;i++){
   const f=side(i),l=f.len;
   if(i===1||i===7){
    // The portal stands on the walkway, which lies lower than the building pad.
    const m=l/2,g=f.pt(m,0),low=ground(g[0],g[2])-Y,w=phelpsGate?.w||1.75,spring=low+3;f.gap=[m-w-1.05,m+w+1.05,spring+w];
    wall(f,0,l,-1.6,top,[...rows.flatMap(([h,v],j)=>[trio(m-2.05,h,v,j),trio(m+2.05,h,v,j),...[-1,1].map(k=>({x:m+k*5.45,h:h+.1,w:.85,v:v-.3,transom:.7,rows:1}))]),...[-1,1].map(k=>({x:m+k*5.45,h:2,w:.9,v:3,transom:.7,rows:1})),{x:m,h:-1.6,w:2*w,v:spring+w+1.6,k:.5,open:true,back:.45,ring:.34,proud:.1,alt:shade(trim,.86)}]);
    // Stepped moldings around the arch, and the stone lunette over the vault.
    for(const [e,z,c] of [[.34,.17,1.08],[.72,.24,.92],[1.05,.16,1.1]])f.ring(m,2*(w+e),spring,.5,.3,0,z,shade(trim,c),undefined,low);
    for(let j=0;j<16;j++){const at=(t,b)=>{const a=t*PI/16;return f.pt(m+w*Math.cos(a),spring+(b?w:1.08)*Math.sin(a),-.4)};quad(at(j,1),at(j+1,1),at(j+1,0),at(j,0),13,shade(trim,.8))}
    for(const k of [-1,1]){f.box(m+k*4.1,6.9,.5,top-7.9,0,.22,stone[1],107);f.box(m+k*6.65,6.9,.4,top-7.9,0,.16,stone[1],107)}
    f.box(m,7.9,.55,top-9.2,0,.16,stone[1],107);
    for(const [h] of rows.slice(1))band(f,h-1.15,.5,.09,stone[1],107,m-3.9,m+3.9);
    f.box(m,top+.9,1.7,1.5,-.1,.3,trim);f.disc(m,top+1.65,.45,.24,13,shade(trim,.7));f.box(m,top+2.4,.4,.7,-.05,.25,trim)
   }else if(l>1){const xs=l<5?[l/2]:spread(1.2,l-1.2,4.2);wall(f,0,l,-1.6,top,xs.flatMap(x=>[[2,3],...rows].map(([h,v])=>({x,h,w:l<5?1.2:2.1,v,n:l<5?1:2,transom:.7,rows:1,head:.2}))))}
   for(const [h,v,t] of [[1.0,.3,.12],[7.15,.42,.2],[top-1.9,.24,.12],[top-.35,.42,.3]])band(f,h,v,t);
   wall(f,0,l,top,top+.85,[]);if(l>3)crenels(f,.2,l-.2,top+.85,{w:.95,gap:.7,v:.8,t:.55})
  }
  roofCap(o,Y+top-.1,hallLead);
  for(const [d,u] of [[1.45,1.4],[17,1.4],[2.7,21],[17.2,19.9]])turret(d,u,1.85,-1.6,top+3.3,{bands:[1.15,7.3,top-1.75,top-.1],crown:'dome',slits:[0,3,7].flatMap(j=>[2.6,9,14,19,23.6].map(h=>[j,h,1.6,.3]))})
 },
 // Charles C. Haight, 1894. A turreted gate tower between two long wings.
 'Vanderbilt Hall'(o){
  const stone=[107,[.92,.735,.655],3.8],trim=[.62,.47,.41],S={wall:stone,trim,sash:4,reveal:shade(trim,.8),roof:[109,[.74,.78,.82],3]},K=hallKit(o,1,S);
  const {side,sub,frame,wall,band,roof,crenels,turret,spread,stoneBay,oriel,dormer,chimney,coping,tile,door,P,B,Y}=K,L=55.5,c=L/2,eave=14,ridge=20;
  const bay=x=>[stoneBay(x,2.0,2.5,2.7,3),stoneBay(x,7.0,2.5,2.2,3),stoneBay(x,10.9,2.5,2.2,3),{x,h:.05,w:1.7,v:.8,n:2,rows:1,head:0,sill:0}],lone=x=>[{x,h:2.1,w:1.15,v:2.9,k:.5},{x,h:7.0,w:1.05,v:2.2,transom:.6,rows:1},{x,h:10.9,w:1.05,v:2.2,transom:.6,rows:1}];
  const lines=f=>{for(const [h,v,t] of [[1.15,.28,.12],[6.0,.3,.14],[10.2,.2,.07],[eave-.42,.34,.2]])band(f,h,v,t);band(f,eave-.08,.16,.42,hallLead)};
  const F=side(1),X=d=>F.at(0)[0]>1?L-d:d;
  for(const s of [-1,1]){
   const f=sub(F,X(c+s*17.65),-.35,20.2),l=f.len,xs=[2.4,6.4,11.4,16.9],g=xs.map(x=>s<0===(X(0)===0)?x:l-x);
   wall(f,0,l,-1.5,eave,g.flatMap((x,i)=>i%2?bay(x):[...lone(x-.0)]));lines(f);
   for(const [i,x] of g.entries())dormer(f,x,eave+.2,i%2?{w:3.1,v:2.0,rise:1.7,z:-.1,deep:3,cheek:S.roof,win:{n:3,wide_:.7,rows:1,transom:.6}}:{w:1.7,v:1.7,rise:1.1,z:-.4,deep:2.6,cheek:S.roof});
   for(const x of [g[0]+(g[1]-g[0])*.5,g[2]+(g[3]-g[2])*.5])f.box(x,.2,.12,eave-.8,.01,.12,hallLead)
  }
  // Remaining walls: ends, the Chapel Street wings and the court.
  for(let i=0;i<16;i++){if(i===1)continue;const f=side(i),l=f.len;if(l<1)continue;const xs=l<6?[l/2]:spread(1,l-1,4.6);wall(f,0,l,-1.5,eave,xs.flatMap(l<6?lone:bay));lines(f);if(l>9)for(const x of xs)dormer(f,x,eave+.2,{w:2.5,v:1.8,rise:1.4,z:-.3,deep:2.8,cheek:S.roof,win:{n:2,wide_:.7}})}
  // Gate tower.
  const t=sub(F,X(c),0,15),m=7.5,W=2.05,top=25,up=(h,v,w,n)=>stoneBay(m,h,w,v,n);
  wall(t,0,15,-1.5,top,[{x:m,h:-1.5,w:2*W,v:4.75+1.5,k:.5,open:true,back:1.3,ring:.32,proud:.1,alt:shade(trim,.88)},up(15.6,2.1,3.9,4),up(20,2.3,2.9,3)]);
  for(const [e,z,k] of [[.32,.2,1.08],[.72,.3,.93],[1.2,.18,1.08]])t.ring(m,2*(W+e),4.75-W,.5,.34,0,z,shade(trim,k),undefined,.2);
  t.arch(m,-.3,2*W,4.75-W,.5,-1.25,13,[.20,.24,.17]);t.rect(m-W,m+W,-.3,1.5,-1.24,13,[.34,.36,.26]);
  for(let x=-W+.14;x<W;x+=.26)t.box(m+x,-.2,.045,4.7-W+Math.sqrt(Math.max(0,W*W-x*x))-.1,-1.12,.05,hallDark);for(const h of [.3,1.6,2.75])t.box(m,h,2*W,.07,-1.13,.07,hallDark);
  t.rect(m-W,m+W,-.32,-.28,-.5,13,hallFlag);quad(t.pt(m-W,.03,-1.25),t.pt(m+W,.03,-1.25),t.pt(m+W,.03,.4),t.pt(m-W,.03,.4),13,hallFlag);
  oriel(t,m,6.9,14.1,{w:4.4,depth:1.0,inner:.6,floors:[[7.6,2.3],[11.6,2.1]],n:2,foot:.55,q:{transom:.62,rows:1}});
  for(const h of [6.15,14.9,18.9,24.45])band(t,h,.32,.16);band(t,23.1,1.05,.08,shade(trim,.95));for(let x=m-2.9;x<m+3;x+=.75)t.disc(x,23.62,.27,.1,13,shade(trim,.72));
  crenels(t,2.6,12.4,top+.55,{w:.95,gap:.7,v:.85,t:.55});wall(t,1.5,13.5,top,top+.55,[]);
  for(const x of [m-5.6,m+5.6]){const [d,u]=t.at(x,-1.05);turret(d,u,2.05,-1.5,29.6,{n:12,bands:[1.15,6.15,14.9,24.45],slits:[0,1,11].flatMap(j=>[2.4,8,12,16.4,21,26.6].map(h=>[j,h,1.4,.3]))})}
  for(const x of [0,15]){const a=t.at(x),b=t.at(x,-11.5),q=frame(a,b,t.at(x?40:-25,-5));wall(q,0,q.len,eave-2,top,[4,8].flatMap(x=>[stoneBay(x,20,1.7,2.3,2)]));band(q,24.45,.32,.16);crenels(q,.5,q.len-.5,top,{w:.95,gap:.7,v:.85,t:.55})}
  const back=frame(t.at(0,-11.5),t.at(15,-11.5),t.at(7,-30));wall(back,0,15,eave-2,top,[3.4,7.5,11.6].flatMap(x=>[stoneBay(x,16.2,2.4,2.2,3),stoneBay(x,20.4,2.4,2.2,3)]));band(back,24.45,.32,.16);crenels(back,.5,14.5,top,{w:.95,gap:.7,v:.85,t:.55});
  quad(P(c-7.4,.1,top-.1),P(c+7.4,.1,top-.1),P(c+7.4,11.4,top-.1),P(c-7.4,11.4,top-.1),13,hallLead);
  roofCap(o,Y+eave-.06,hallLead);
  roof(5.8,L-5.8,6.7,[[0,ridge],[6.7,eave]]);
  for(const [m2,s0,s1] of [[5.9,.4,35.6],[49.3,.4,35.8]]){roof(s0,s1,m2,[[0,ridge],[6.2,eave]],{across:true});
   for(const u of [0,36]){const f=frame([m2-6.1,u?36.05:-.06],[m2+6.1,u?36.05:-.06],[m2,u?50:-20]),line=[[0,eave],[6.1,ridge+.5],[12.2,eave]];wall(f,0,12.2,eave-.02,line,[stoneBay(6.1,15.0,2.6,1.9,3),{x:6.1,h:17.9,w:.5,v:.9}]);coping(f,line,.34,trim,{z:.14,back:.5})}}
  for(const [d,u,w] of [[14.6,3.2,2.4],[40.9,3.2,2.4],[9.6,10,1.6],[45.9,10,1.6],[2.6,22,1.6],[52.9,22,1.6]])chimney(d,u,15,25.6,w,1.2,{M:stone,cap:trim,pots:3})
 },
 // Walter B. Chambers, 1928. Seam-faced stone wings around a tall corner tower.
 'Bingham Hall'(o){
  const stone=[106,[.66,.56,.50],2.9],smooth=[107,[.80,.66,.585],3.8],trim=[.56,.44,.385],S={wall:stone,trim,sash:4,reveal:shade(trim,.75),roof:[109,[.74,.79,.82],3]},K=hallKit(o,6,S);
  const {side,sub,frame,wall,band,roof,crenels,turret,spread,stoneBay,oriel,dormer,chimney,coping,porch,door,lantern,P,Y}=K,eave=11.6,ridge=17.4,lead={cols:3,rows:4,transom:0};
  const bay=x=>[{x,h:1.7,w:2.3,v:2.6,n:3,k:.5,cols:2,rows:4,mull:.14,ring:.22},stoneBay(x,5.6,2.2,2.1,3,{...lead,cols:2}),stoneBay(x,9.0,2.2,1.9,3,{...lead,cols:2})].map((q,i)=>i?q:stoneBay(x,1.7,2.3,2.3,3,{...lead,cols:2})),lone=x=>[1.8,5.7,9.0].map(h=>({x,h,w:.95,v:1.9,cols:2,rows:4,head:.22}));
  const lines=f=>{band(f,.85,.24,.12);band(f,4.75,.2,.08);band(f,8.4,.18,.06);band(f,eave-.3,.3,.2);band(f,eave,.14,.4,hallLead)};
  const entry=(face,at)=>{const f=sub(face,at,.14,3.4),x=1.7;f.rect(x-1.6,x+1.6,-.5,4.6,.03,107,smooth[1],3.8);f.ring(x,1.7,2.2,.5,.3,0,.16,trim,shade(trim,.86));f.ring(x,2.3,2.2,.5,.24,0,.09,shade(trim,1.12));door(f,x,.1,{w:1.7,v:2.95,k:.5,z:.045,fan:[.30,.17,.09]});f.box(x,-.4,2.6,.5,0,.9,hallFlag);f.box(x,3.75,1.1,.9,.02,.16,trim);lantern(f,x-1.5,2.5);lantern(f,x+1.5,2.5)};
  const gables=new Map([[4,33.9],[12,0],[2,0]]);
  for(let i=0;i<18;i++){
   const f=side(i),l=f.len;if(l<1.2)continue;
   // The range between the pavilions carries the entrances and stone oriels.
   const doors=i===6?[7.2,19.4]:i===4?[2.1]:i===12?[4]:i===10?[]:[],hang=i===6?[13.3]:i===4?[l/2+.6]:i===12?[l*.68]:[];
   const xs=(l<4.5?[l/2]:spread(.9,l-.9,3.9)).filter(x=>!hang.some(q=>Math.abs(q-x)<2.3)),ok=(q,x)=>!(q.h<4.4&&doors.some(d=>Math.abs(d-x)<2.6));
   wall(f,0,l,-1.5,eave,xs.flatMap(x=>(l<4.5?lone(x):bay(x)).filter(q=>ok(q,x))));lines(f);
   for(const d of doors)entry(f,d);
   for(const x of hang)oriel(f,x,4.9,11.3,{w:3.7,depth:.95,floors:[[5.7,2.1],[8.9,1.8]],M:smooth,n:3,foot:1.0,q:{cols:2,rows:4}});
   if(l>12&&i!==4&&i!==12&&i!==2)for(const x of spread(1.4,l-1.4,3.9))dormer(f,x,eave+.15,{w:2.3,v:1.7,rise:.0,z:-.6,deep:2.6,M:[13,shade(hallLead,1.2)],cheek:[13,shade(hallLead,1.1)],win:{n:3,wide_:.86}});
   if(i===4||i===12){
    const line=[[0,eave],[l/2,ridge+2.4],[l,eave]];wall(f,0,l,eave,line,[stoneBay(l/2,12.5,2.3,2.0,3,{...lead,cols:2}),{x:l/2,h:16,w:.6,v:1.2,cols:2,rows:3}]);coping(f,line,.36,trim,{z:.16,back:.6});f.box(l/2,ridge+2.5,.5,.9,-.4,.5,trim)
   }
  }
  roofCap(o,Y+eave-.06,hallLead);
  roof(1,31.4,5.4,[[0,ridge],[5.75,eave]]);
  // End pavilions run across the ranges.
  roof(-3.9,11.6,29.7,[[0,ridge+2.1],[4.4,eave]],{across:true});
  roof(-19.1,-11.8,-6.3,[[0,ridge+2.1],[7.9,eave]],{across:true});roof(-11.9,1.7,-9.1,[[0,ridge],[5.7,eave]],{across:true});
  {const f=frame([-14.1,-11.6],[1.5,-11.6],[-6,20]);wall(f,0,15.6,eave,[[0,eave],[7.8,ridge+2.4],[15.6,eave]],[])}
  // College Street and Chapel Street gables of the same pavilions.
  for(const [p,q,to] of [[[25.4,11.65],[33.9,11.85],[29,30]]]){const f=frame(p,q,to),l=f.len,line=[[0,eave],[l/2,ridge+2.4],[l,eave]];wall(f,0,l,eave,line,[stoneBay(l/2,12.5,2.3,2.0,3,{...lead,cols:2})]);coping(f,line,.36,trim,{z:.16,back:.6})}
  // Corner tower.
  const [d0,d1,u0,u1]=[-13.7,2.5,1.6,16.4],top=33.4,T=[frame([d0,u0],[d1,u0],[-5,-20]),frame([d1,u1],[d0,u1],[-5,40]),frame([d0,u1],[d0,u0],[-40,8]),frame([d1,u0],[d1,u1],[40,8])];
  for(const f of T){
   const l=f.len,m=l/2,cols=[m-5,m+5],mid=[m-1.7,m+1.7],high=[12.6,16.0,19.4,22.8];
   wall(f,0,l,9,top,[...cols.flatMap(x=>[...high,26.2,29.6].map(h=>stoneBay(x,h,1.9,1.9,2,{...lead,cols:2}))),...mid.flatMap(x=>high.map(h=>stoneBay(x,h,1.9,1.9,2,{...lead,cols:2}))),{x:m,h:26.4,w:3.6,v:5.1,n:4,k:.6,cols:2,rows:6,mull:.16,ring:.34}]);
   for(const [h,v,t] of [[11.9,.3,.14],[25.4,.4,.2],[top-.3,.4,.28]])band(f,h,v,t);
   for(const x of [m-3.35,m+3.35]){f.box(x,9,.7,top-9.2,0,.45,smooth[1],107);f.box(x,top,.55,2.4,-.1,.5,trim)}
   wall(f,0,l,top,top+.8,[],smooth);crenels(f,.3,l-.3,top+.8,{w:1.1,gap:.8,v:.9,t:.55,M:smooth})
  }
  quad(P(d0,u0,top-.05),P(d1,u0,top-.05),P(d1,u1,top-.05),P(d0,u1,top-.05),13,hallLead);
  for(const [d,u,r] of [[d0+.5,u1-.5,1.6],[d1-.5,u1-.5,1.6],[d0+.5,u0+.5,1.6]])turret(d,u,r,9,top+2.6,{M:smooth,bands:[11.9,25.4,top-.1],slits:[]});
  // Stair turret with an open lantern, over the main entrance corner.
  turret(d1-.3,u0-.3,2.0,-1.4,top+4.4,{M:smooth,bands:[.9,4.8,eave,18,25.4,top],crown:'crenel',slits:[1,2,3,4].flatMap(j=>[7,14,20,28,35].map(h=>[j,h,h>30?2.2:1.7,h>30?.6:.35]))});
  turret(d1-.3,u0-.3,1.15,top+4.4,top+6.4,{M:smooth,crown:'cone',cone:2.2,slits:[0,2,4,6].map(j=>[j,top+4.8,1.2,.4])});
  for(const [d,u,h] of [[8.6,5.4,22.4],[17.2,5.4,22.4],[25.4,1.5,24],[33.2,3.8,24],[-13.2,-12.5,24],[-6.5,-8.5,24]])chimney(d,u,13,h,1.9,1.15,{M:stone,cap:trim,pots:3})
 },
 // Peter B. Wight, 1866. Pointed windows, a gabled porch bay on Chapel Street and a patterned slate roof.
 'Street Hall'(o){
  const stone=[107,[.83,.715,.64],3.8],trim=[.60,.50,.44],pale=[.78,.74,.67],S={wall:stone,trim,sash:4,reveal:shade(trim,.75),roof:[109,[.86,.80,.86],3]},K=hallKit(o,0,S);
  const {side,sub,wall,band,roof,turret,spread,coping,dormer,chimney,door,P,Y}=K,eave=13.4,grid={cols:4,rows:8},alt=shade(trim,.8);
  const tall=x=>({x,h:3.5,w:1.95,v:5.0,n:2,k:.72,...grid,ring:.3,trim:pale,alt,mullion:trim}),pairs=x=>[-.55,.55].map(t=>({x:x+t,h:.35,w:.85,v:1.25,head:0,sill:0}));
  // Pierced four-lobed panels high in the wall.
  const lobe=(f,x,h)=>{for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]])f.disc(x+a*.2,h+b*.2,.19,.05,13,hallDark);for(let i=0;i<4;i++){const q=[[0,.62],[.62,0],[0,-.62],[-.62,0]],a=q[i],b=q[(i+1)%4];f.poly([[x+a[0],h+a[1]],[x+b[0],h+b[1]],[x+b[0]*.72,h+b[1]*.72],[x+a[0]*.72,h+a[1]*.72]],.04,13,pale)}};
  const lines=f=>{band(f,2.35,.3,.16);band(f,9.3,.16,.05);band(f,eave-.35,.32,.2);band(f,eave,.14,.42,hallLead)};
  for(let i=0;i<19;i++){
   const f=side(i),l=f.len;if(l<1)continue;
   if(i===8){
    const m=l/2,line=[[0,eave],[m,17.2],[l,eave]];f.gap=[m-1.2,m+1.2,4];
    wall(f,0,l,-1.6,line,[{x:m,h:1.7,w:1.75,v:3.9,k:.72,open:true,back:.9,ring:.36,trim:pale,alt},{x:m,h:7.2,w:1.95,v:5.7,n:2,k:.72,...grid,ring:.34,trim:pale,alt,mullion:trim}]);lines(f);coping(f,line,.34,pale,{z:.2,back:.6});
    f.disc(m,14.5,.42,.03,13,hallDark);f.hoop(m,14.5,.42,.2,0,.12,pale);f.box(m,17.3,.3,.75,-.1,.3,pale);
    const g=sub(f,m,-.9,1.8);door(g,.9,1.7,{w:1.7,v:3.1,k:.72,leaf:[.22,.12,.08]});
    for(const k of [-1,1]){f.box(m+k*1.12,1.6,.3,2.2,.05,.34,[.42,.30,.26]);f.box(m+k*1.12,3.75,.46,.25,.0,.46,pale);f.box(m+k*(l/2-.25),-1.4,.5,eave-1.2,0,.35,stone[1],107)}
    // Balcony over the entrance and the front steps.
    f.box(m,6.75,2.9,.2,0,.95,trim);for(let x=-1.4;x<1.41;x+=.2)f.box(m+x,6.95,.035,.95,.85,.035,hallDark);f.box(m,7.88,2.9,.06,.83,.07,hallDark);
    for(let j=0;j<8;j++)f.box(m,-.35,2.3,2.05-j*.26,j*.3,.3,hallFlag);for(const k of [-1,1])f.box(m+k*1.35,-.4,.35,2.3,0,2.5,trim)
   }else{
    const xs=l<4.6?[l/2]:spread(1.2,l-1.2,4.4);
    wall(f,0,l,-1.6,eave,l<2.4?[]:xs.flatMap(x=>[l<4.6?{...tall(x),w:1.1,n:1}:tall(x),...(l<4.6?[]:pairs(x))]));lines(f);
    if(l>4)for(const x of xs)lobe(f,x,11.6);
    if(l>12)for(const x of xs)dormer(f,x,eave+.35,{w:1.9,v:.05,rise:1.15,z:-.7,deep:2.2,M:[13,pale],cheek:S.roof,over:.2,edge:pale,win:{w:.01,v:.01,ring:0}});
    if(l>12)for(const x of xs)f.poly([[x-.62,eave+.5],[x+.62,eave+.5],[x,eave+1.25]],-.66,13,hallDark)
   }
  }
  roofCap(o,Y+eave-.05,hallLead);
  const metal=[13,[.56,.60,.58],4],mid=10.6;
  roof(-.4,33.4,mid,[[7.6,16.1],[11,eave+.1]],{across:true,ends:11});roof(3,30,mid,[[0,18.2],[3.2,18.1],[7.6,16.1]],{across:true,ends:7.6,M:metal});
  roof(12,27.5,27.8,[[0,16.9],[6.3,eave+.1]],{ends:6.3});roof(12,31.5,4.4,[[0,16.4],[4.9,eave+.1]],{ends:4.9});
  for(let u=7;u<27;u+=.95)for(const k of [-1,1])quad(P(mid+k*7.6,u,16.13),P(mid+k*7.6,u+.07,16.13),P(mid+k*3.2,u+.07,18.14),P(mid+k*3.2,u,18.14),13,shade(metal[1],1.2));
  for(const [d,u] of [[7.4,8],[7.4,16.5],[7.4,25],[13.8,8],[13.8,25]])chimney(d,u,17.5,20.2,.7,.7,{M:stone,cap:trim});
  for(const [d,u] of [[.8,.8],[30.2,.9],[.9,32.9],[26.1,32.6]])turret(d,u,1.35,-1.6,16.2,{bands:[2.35,eave-.3],crown:'none',cone:.9,coneM:[13,trim]})
 },
 // Linsly (Charles C. Haight, 1907) faces Old Campus with a gable between two towers.
 // Chittenden (J. Cleaveland Cady, 1889) faces High Street with great round arches.
 'Linsly-Chittenden Hall'(o){
  const smooth=[107,[.86,.68,.585],3.8],rough=[106,[.66,.485,.42],3.3],trim=[.60,.45,.385],red=[.42,.285,.24],S={wall:smooth,trim,sash:4,reveal:shade(trim,.75),roof:[109,[.74,.78,.82],3]},K=hallKit(o,12,S);
  const {side,sub,frame,wall,band,roof,crenels,turret,spread,stoneBay,oriel,coping,door,chimney,lantern,P,Y}=K,lead={cols:3,rows:4,transom:.62},eave=15.4;
  const group=(x,h,w,v,n=2)=>stoneBay(x,h,w,v,n,lead);
  // The Old Campus gable.
  const f=side(12),flip=f.at(0)[0]>5,X=d=>flip?11.6-d:d,line=[[0,16.6],[5.8,21.6],[11.6,16.6]];
  wall(f,0,11.6,-1.5,line,[...[-.86,.86].flatMap(t=>[group(X(3.6+t),2.4,1.55,2.9),group(X(3.6+t),7.0,1.55,2.8),group(X(3.6+t),11.7,1.55,2.4),group(X(8.5+t),11.7,1.55,2.4),{x:X(3.6+t),h:.25,w:1.3,v:.8,n:2,rows:1,head:0,sill:0}]),...[-1.5,0,1.5].map(t=>group(5.8+t,15.7,1.2,1.7))]);
  f.gap=[X(8.5)-1.15,X(8.5)+1.15,3];for(const [h,v,t] of [[1.75,.3,.16],[10.55,.3,.14],[14.75,.24,.1]])band(f,h,v,t);coping(f,line,.4,trim,{z:.2,back:.7});f.box(5.8,21.7,.3,1.3,-.1,.3,trim);
  for(const x of [X(6.05)])f.box(x,-1.4,.75,11.9,0,.5,smooth[1],107);f.box(X(6.05),12.2,.8,2.6,0,.3,trim);
  oriel(f,X(8.5),5.0,10.3,{w:3.5,depth:.95,inner:.62,floors:[[5.7,3.9]],n:2,foot:.8,q:{cols:3,rows:6,transom:.55}});
  f.ring(X(8.5),1.7,2.7,.55,.3,0,.2,trim,shade(trim,.86));f.ring(X(8.5),2.3,2.7,.55,.28,0,.1,shade(trim,1.1));door(f,X(8.5),.5,{w:1.7,v:3.1,k:.55,leaf:[.22,.13,.09],z:.05});for(let j=0;j<3;j++)f.box(X(8.5),-.4,2.9+j*.3,.9-j*.28,0,.7+j*.35,hallFlag);lantern(f,X(10.3),2.9);
  for(const [d,u] of [[.35,.95],[12.55,-.45]])turret(d,u,1.42,-1.5,19.6,{bands:[1.8,10.6,16.6],slits:[5,6,7,0,1,2].flatMap(j=>[3.4,8.4,12.6].map(h=>[j,h,1.0,.28]))});
  // Smooth walls of Linsly, rough walls of Chittenden, and the low library wing.
  const smoothBays=l=>spread(1,l-1,3.7).flatMap(x=>[group(x,2.2,2.2,2.2),group(x,6.6,2.4,5.6,2),{x,h:13,w:2.2,v:1.3,n:2,rows:1,head:.2}]);
  const arches=xs=>xs.flatMap(x=>[{x,h:6.2,w:2.5,v:4.9,n:2,k:.5,tympanum:red,ring:.62,proud:.09,trim:red,alt:shade(red,.86)},...[-.95,0,.95].map(t=>({x:x+t,h:12.9,w:.72,v:1.05,rows:1,head:0,sill:0}))]),doorways=xs=>xs.map(x=>({x,h:1.5,w:1.5,v:3.3,k:.5,ring:.5,trim:red,alt:shade(red,.86)}));
  const soft=g=>{for(const [h,v,t] of [[1.1,.3,.14],[5.6,.24,.08],[12.5,.28,.12],[eave-.4,.42,.24]])band(g,h,v,t)},hard=g=>{for(const [h,v,t] of [[1.1,.26,.14],[5.5,.24,.08],[12.3,.3,.14],[14.4,.24,.1],[eave-.42,.42,.4]])band(g,h,v,t,red);for(let x=.3;x<g.len;x+=.7)g.box(x,eave-.7,.24,.28,0,.3,shade(red,.9))},low=g=>{band(g,.9,.24,.12,red);band(g,4.9,.5,.3,red)};
  for(const i of [6,7,8,9,10,11,13,14]){const g=side(i),l=g.len;if(l<1)continue;wall(g,0,l,-1.5,eave,l<4?[]:smoothBays(l));soft(g);wall(g,0,l,eave,eave+.6,[]);if(l>4)crenels(g,.3,l-.3,eave+.6,{w:.95,gap:.7,v:.7,t:.45})}
  for(const i of [15,16]){const g=side(i),l=g.len,xs=spread(.8,l-.8,4.4);wall(g,0,l,-1.5,eave,[...arches(xs),...doorways(xs)],rough);hard(g)}
  const h=side(4),hf=h.at(0)[0]>30,H=d=>{const t=(41.7-d)/24.3*h.len;return hf?t:h.len-t},a=Math.min(H(19),H(33)),b=Math.max(H(19),H(33)),big=[21.4,25.8,30.2].map(H),mainDoor=H(25.8);
  wall(h,a,b,-1.5,eave,[...arches(big),...doorways(big.filter(x=>x!==mainDoor)),{x:mainDoor,h:3.7,w:1.5,v:1.1,k:.5,ring:.45,trim:red,alt:shade(red,.86)}],rough);
  const front=sub(h,(a+b)/2,0,b-a);front.gap=[mainDoor-a-.9,mainDoor-a+.9,3];hard(front);
  door(h,mainDoor,.5,{w:1.7,v:2.6,k:0,z:.06});h.box(mainDoor,3.2,2.9,.35,0,.55,[.16,.14,.14]);h.box(mainDoor,-.4,3,.9,0,1.3,hallFlag);
  // The rounded end buttress of Chittenden.
  h.box(H(33.1),-1.5,1.3,19.6,-.4,.95,rough[1],106);h.disc(H(33.1),18.1,.65,.55,106,rough[1]);h.disc(H(33.1),18.1,.65,-.4,106,rough[1]);
  {const c1=Math.min(H(19),H(17.4)),c2=Math.max(H(19),H(17.4));wall(h,c1,c2,-1.5,eave,[])}
  const wingWall=(g,x0,x1)=>{const w=x1-x0;wall(g,x0,x1,-1.5,5.3,w>4?[{x:(x0+x1)/2,h:1.9,w:Math.min(w-1.4,5.4),v:2.1,n:4,cols:4,rows:4,head:0}]:[],rough);low(sub(g,(x0+x1)/2,0,w))};
  wingWall(h,Math.min(H(33),H(41.7)),Math.max(H(33),H(41.7)));for(const i of [0,1,2,3]){const g=side(i);wingWall(g,0,g.len)}
  {const g=frame([34.1,12.7],[33,29.4],[60,20]);wall(g,0,g.len,4.8,eave,spread(1,g.len-1,4.4).flatMap(x=>arches([x])),rough);hard(g)}
  roofCap(o,Y+5.2,hallLead);
  // Flat decks under the roofs, cut to each block.
  for(const q of [[[0,0],[12,0],[17.4,32],[14.7,34.2],[-3.3,36],[-4.8,24.2],[2.8,22.7]],[[12,0],[14,0],[32.6,-2.2],[34.1,12.7],[33,29.4],[17.4,32.1]]])roof2(q.map(([d,u])=>{const t=P(d,u,0);return [t[0],t[2]]}),Y+eave-.03);
  roof(-.05,33,5.8,[[0,21.3],[5.9,16.5]],{across:true});
  for(const u of [33]){const g=frame([0,u],[11.6,u],[6,60]);wall(g,0,11.6,eave,line,[])}
  roof(15,33.4,14.8,[[0,20.2],[14.6,eave]],{ends:9});roof(33.2,44.6,20,[[0,9],[8.2,5.3]],{ends:5.6});
  turret(17.6,33.2,2.0,-1.5,22.8,{n:8,bands:[1.4,eave,20.6],slits:[1,2,3,4].flatMap(j=>[2.8,8,13].map(h=>[j,h,1.1,.35]))});
  for(const [d,u] of [[20,6],[29,6],[29,24]])chimney(d,u,16,21.6,1.6,1.1,{M:rough,cap:red})
 },
 // Henry Austin, 1846. The former library: a chapel front with two copper-topped
 // towers, low links and a gabled pavilion on each side.
 'Dwight Hall & Memorial Chapel'(o){
  const stone=[106,[.60,.49,.455],2.7],trim=[.385,.30,.27],copper=[.36,.55,.47],bronze=[.27,.25,.19],S={wall:stone,trim,sash:4,reveal:shade(trim,.8),roof:[13,shade(copper,.95),4]},K=hallKit(o,18,S);
  const {L:Q,side,sub,frame,wall,band,roof,crenels,turret,spread,coping,door,lantern,B,P,Y}=K,grid={cols:3,rows:6};
  const inNave=i=>{const a=Q[i],b=Q[(i+1)%22],m=(a[0]+b[0])/2;return m>-13.4&&m<1.4};
  const buttress=(f,x,h,t=.8)=>{f.box(x,-1.5,.75,h*.55+1.5,0,t,stone[1],106);f.box(x,h*.55,.75,.14,0,t+.08,trim);f.box(x,h*.55+.1,.65,h*.45,0,t*.55,stone[1],106);f.box(x,h,.8,.2,0,t*.6,trim)};
  for(let i=0;i<22;i++){
   const f=side(i),l=f.len;if(l<1)continue;
   const a=Q[i],b=Q[(i+1)%22],pavilion=i===11||i===20;
   if(i===16)continue;
   if(pavilion){
    const m=l/2,line=[[0,7.5],[m,9.1],[l,7.5]];wall(f,0,l,-1.5,line,[{x:m,h:2.1,w:2.4,v:4.6,n:3,k:.55,...grid,ring:.34,mull:.13}]);
    for(const [h,v,t] of [[.9,.26,.16]])band(f,h,v,t);coping(f,line,.3,trim,{z:.16,back:.5});for(const x of [.45,l-.45]){buttress(f,x,8.6,.7);f.box(x,8.8,.62,1.0,-.35,.62,stone[1],106);f.box(x,9.8,.76,.16,-.42,.76,trim)}continue
   }
   if(inNave(i)&&i!==12&&i!==13&&i!==18){
    const xs=l<4?[l/2]:spread(.6,l-.6,3.6);wall(f,0,l,-1.5,10.6,l<2?[]:xs.map(x=>({x,h:2.6,w:Math.min(1.7,l*.5),v:6.4,n:2,k:.62,...grid,ring:.3})));band(f,.9,.26,.16);band(f,10.2,.3,.2);crenels(f,.2,l-.2,10.6,{w:.7,gap:.5,v:.6,t:.4});if(l>6)for(const x of [.4,...xs.slice(1).map((x,j)=>(x+xs[j])/2),l-.4])buttress(f,x,9.6);continue
   }
   // Links and the outer walls of the pavilions.
   const link=i===13||i===18||i===12||i===19,h=link?6.4:7.5,xs=l<4?[]:spread(.7,l-.7,2.9),gate=i===13||i===18?xs[1]??l/2:null;
   wall(f,0,l,-1.5,h,xs.flatMap(x=>link?[{x,h:3.9,w:1.25,v:1.3,n:2,cols:2,rows:4,head:.22},...(x===gate?[]:[{x,h:1.0,w:1.25,v:1.6,n:2,cols:2,rows:4,head:.22}])]:[{x,h:2.1,w:1.7,v:3.9,n:2,k:.55,...grid,ring:.3}]));
   if(gate)f.gap=[gate-.75,gate+.75,3];band(f,.6,.22,.14);band(f,h-.3,.34,.22);if(gate){door(f,gate,.5,{w:1.3,v:2.5,k:0,leaf:bronze,z:.06});f.box(gate,3.0,1.9,.24,0,.2,trim);for(let j=0;j<3;j++)f.box(gate,-.5,1.7+j*.2,1-j*.3,0,.6+j*.35,hallFlag)}
   if(!link&&l>8)for(const x of [.45,...xs.slice(1).map((x,j)=>(x+xs[j])/2),l-.45])buttress(f,x,6.6)
  }
  // Nave walls above the links on both sides.
  for(const [d,u0,u1,to] of [[-12.5,.2,13.6,-30],[.4,-.1,13.6,20]]){const g=frame([d,u0],[d,u1],[to,6]);wall(g,0,g.len,5.6,10.6,spread(1,g.len-1,3.4).map(x=>({x,h:7.0,w:1.5,v:2.6,n:2,k:.55,...grid,ring:.26})));band(g,10.2,.3,.2);crenels(g,.3,g.len-.3,10.6,{w:.7,gap:.5,v:.6,t:.4})}
  // Chapel front, set across the short outline edges at its foot.
  const f=frame([-12.5,-6.9],[.1,-6.4],[-6,-30]),l=f.len,m=l/2,line=[[0,8.4],[m-3.6,11.2],[m-2.2,12.6],[m,14.6],[m+2.2,12.6],[m+3.6,11.2],[l,8.4]];
  wall(f,0,l,-1.5,line,[{x:m,h:5.3,w:2.15,v:7.0,n:3,k:.72,...grid,rows:8,ring:.42,mull:.12}]);coping(f,line,.32,trim,{z:.16,back:.5});
  for(let i=1;i<3;i++)for(let k=-1;k<2;k+=2){const a=f.at(m+k*(m-.02),0),b=f.at(m+k*(m-.02),-2);if(i===1){const g=frame(a,b,f.at(m+k*30,0));wall(g,0,g.len,-1.5,8.4,[])}}
  f.box(m,-1.5,6.3,6.1,0,.7,stone[1],106);f.box(m,4.6,6.5,.3,0,.85,trim);f.box(m,-1.5,6.7,2.3,0,.95,stone[1],106);
  {const g=sub(f,m,.96,3);g.rect(.25,2.75,.3,4.2,.0,13,trim);g.box(1.5,4.15,2.9,.22,0,.3,trim);door(g,1.5,.35,{w:1.75,v:3.3,k:.62,leaf:bronze,glassed:false,z:.05,fan:shade(bronze,.8)});for(let j=0;j<3;j++)g.box(1.5,-.5,3.2+j*.4,.85-j*.28,0,.6+j*.4,hallFlag);lantern(g,-.35,2.6);lantern(g,3.35,2.6)}
  for(const x of [.5,l-.5]){buttress(f,x,8.6,1.1)}
  const spire=(d,u,q,h,v=3.2)=>{turret(d,u,q,h-.01,h,{crown:'none',cone:v,coneM:[13,copper,4]});turret(d,u,q*1.12,h-.35,h+.3,{M:[13,shade(copper,.9)],crown:'none'});for(let j=0;j<8;j++){const t=PI*(j+.5)/4;B(d+q*Math.cos(t),u+q*Math.sin(t),h+.3,.16,.16,.75,copper)}B(d,u,h+v-.2,.1,.1,.9,copper)};
  for(const k of [-1,1]){const [d,u]=f.at(m+k*2.35,-.05);turret(d,u,1.12,-1.5,17.4,{bands:[4.6,9.6,13.6,17],crown:'none',slits:[5,6,7,0,1,2].flatMap(j=>[[j,14.6,1.6,.26]])});spire(d,u,1.12,17.4,3.6)}
  crenels(f,m-1.3,m+1.3,14.2,{w:.4,gap:.4,v:.7,t:.3,col:copper,M:[13,copper]});
  for(const [d,u] of [[-12.4,-2],[0,-2],[-12.6,19],[-.6,19]]){turret(d,u,.75,8,13,{bands:[10.6],crown:'none'});spire(d,u,.75,13,2.2)}
  roofCap(o,Y+6.3,shade(copper,.8));
  roof(-6.6,20.9,-6.2,[[0,13.6],[6.1,10.7]],{across:true});
  for(const m2 of [-24.6,12]){roof(-3.7,14.9,m2,[[0,9],[4.1,7.4]],{across:true})}
 }
};
function colonialHall(K,o,{brick,white,black,L,W,gambrel}){
 const {frame,wall,roof,coping,dormer,segment,door,chimney,oculus,lantern,B}=K,eave=9.55,rise=gambrel?6.1:7.2,rowlock=shade(brick[1],.78);
 const faces=[frame([0,0],[L,0],[L/2,-9]),frame([L,W],[0,W],[L/2,W+9])],ends=[frame([0,W],[0,0],[-9,W/2]),frame([L,0],[L,W],[L+9,W/2])];
 const win=(x,h,v=1.72,w=1.08,leaves)=>({x,h,w,v,cols:3,rows:4,shutters:black,leaves,head:0,back:.13});
 const floors=[[.9,2.0],[3.98,1.95],[7.0,1.82]],cut=gambrel?[[.215,.66]]:[];
 // Bays run in from both ends to a closer pair in the middle.
 const half=gambrel?[1.55,4.0,6.45,8.9,11.35,13.75]:[1.7,4.3,7.0,9.3,11.9,14.3],xs=[...half,...half.map(x=>L-x).reverse()],doors=gambrel?[6.45,L-6.45]:[4.3,L/2,L-4.3];
 for(const [i,f] of faces.entries()){
  const holes=floors.flatMap(([h,v],j)=>xs.filter(x=>j||!doors.some(d=>Math.abs(d-x)<1.4)).map(x=>win(x,h,v)));
  wall(f,0,L,-1.4,eave,holes);
  for(const q of holes)f.box(q.x,q.h+q.v,1.3,.2,-.01,.025,rowlock);
  for(const h of [3.42,...(gambrel?[6.42]:[])])f.box(L/2,h,L,.26,-.01,.05,shade(brick[1],.9),108);
  f.box(L/2,-1.4,L+.1,1.75,0,.07,gambrel?[.52,.38,.34]:white);
  for(const x of doors){
   f.box(x,0,1.75,2.75,0,.1,white);door(f,x,.12,{w:1.16,v:2.3,k:0,leaf:gambrel?[.055,.085,.075]:hallOak,z:.11,glassed:!gambrel});
   if(gambrel)segment(f,x,2.75,1.75,.28,.1,white);else{f.box(x,2.75,2.1,.2,0,.3,white);lantern(f,x-1.35,2.2)}
   f.box(x,-.3,1.9,.42,0,.9,hallFlag)
  }
  // Cornice: frieze, dentils and a gutter board.
  f.box(L/2,eave-.62,L+.1,.42,0,.09,white);f.box(L/2,eave-.2,L+.5,.16,0,.36,white);f.box(L/2,eave-.04,L+.7,.12,0,.5,white);
  for(let x=.2;x<L;x+=.42)f.box(x,eave-.34,.17,.14,.08,.14,shade(white,.94));
  for(const x of [9.95,L-7.7]){f.box(x,.2,.11,eave-.8,.02,.12,[.26,.2,.17])}
  const n=10;for(let k=0;k<n;k++)dormer(f,L*(k+.5)/n*.94+L*.03,eave+.35,{w:1.75,v:2.15,rise:.62,z:-.4,deep:gambrel?1.8:2.5,M:[13,white],cheek:[109,[.8,.84,.84],3],edge:white,win:{cols:gambrel?3:2,rows:4,sash:gambrel?3:4,wide_:.58}})
 }
 const top=W/2,g=gambrel?[[0,eave-.1],[W*.2,eave+rise*.64],[top,eave+rise],[W*.8,eave+rise*.64],[W,eave-.1]]:[[0,eave+.5],[W*.27,eave+rise*.72],[W*.27,eave+rise+.1],[W*.73,eave+rise+.1],[W*.73,eave+rise*.72],[W,eave+.5]];
 for(const f of ends){
  const cols=gambrel?[1.75,5.05,8.35,11.65]:[2.0,5.95,7.85,11.8],holes=[...floors.flatMap(([h,v])=>cols.map((x,i)=>win(x,h,v,1.0,gambrel||i%3===0?0:[i===1?-1:1]))),...cols.map((x,i)=>win(x,gambrel?9.95:10,gambrel?1.55:1.7,.9,gambrel||i%3===0?0:[i===1?-1:1]))];
  if(gambrel){holes.at(-4).x+=.75;holes.at(-1).x-=.75}else{holes.at(-4).x+=.35;holes.at(-1).x-=.35}
  wall(f,0,W,-1.4,g,holes);for(const q of holes)f.box(q.x,q.h+q.v,1.25,.19,-.01,.025,rowlock);
  for(const h of [3.42,...(gambrel?[6.42,9.5]:[])])f.box(W/2,h,W,.26,-.01,.05,shade(brick[1],.9),108);
  f.box(W/2,-1.4,W+.1,1.75,0,.07,gambrel?[.52,.38,.34]:white);
  oculus(f,W/2,eave+rise*(gambrel?.62:.58),.5,gambrel?hallDark:white);
  if(gambrel)coping(f,g,.42,white,{z:.22,back:.5});
  else{coping(f,g.slice(0,2),.3,[.60,.57,.52]);coping(f,g.slice(4),.3,[.60,.57,.52]);f.box(W/2,eave+rise+.1,W*.46,.14,-.5,.6,[.60,.62,.63])}
 }
 if(gambrel)roof(-.05,L+.05,W/2,[[0,eave+rise],[W*.3,eave+rise*.64],[W/2+.42,eave]]);else roof(.35,L-.35,W/2,[[0,eave+rise-.45],[W/2+.42,eave]]);
 B(L/2,W/2,eave+rise-(gambrel?.08:.5),L,.4,.16,hallLead);
 const M=brick,cap=[.58,.6,.61];
 if(gambrel)for(const d of [1.1,L*.36,L*.64,L-1.1])for(const u of [W*.33,W*.67])chimney(d,u,eave+rise*.55,eave+rise+(d<2||d>L-2?2.6:1.9),1.15,1.75,{M,cap});
 else{for(const d of [.62,L-.62])for(const u of [W*.27+.75,W*.73-.75])chimney(d,u,eave+rise*.5,eave+rise+1.9,1.2,1.7,{M,cap});for(const d of [L*.34,L*.66])for(const u of [W*.36,W*.64])chimney(d,u,eave+rise*.5,eave+rise+1,1.1,1.6,{M,cap})}
}
// The stone steps up to Street Hall reach past its outline, so they are solid too.
let streetSteps=null;
function hallStepAt(x,z){
 if(Math.abs(x+87)>8||Math.abs(z-349)>8)return false;
 if(!streetSteps){
  const o=buildings.find(b=>b.campus&&b.name==='Street Hall'&&b.p.length===19);if(!o)return false;
  const [a,b]=[o.p[8],o.p[9]],l=dist(a,b),e=[(b[0]-a[0])/l,(b[1]-a[1])/l],m=center([a,b]),k=inside([m[0]-e[1]*.4,m[1]+e[0]*.4],o.p)?1:-1;streetSteps={m,e,n:[e[1]*k,-e[0]*k]}
 }
 const {m,e,n}=streetSteps,q=[x-m[0],z-m[1]],out=q[0]*n[0]+q[1]*n[1];return out>-.2&&out<2.55&&Math.abs(q[0]*e[0]+q[1]*e[1])<1.6
}
function oldHallBuild(o){
 const draw=o.campus&&oldHalls[o.name];if(!draw||o.p.length!==oldCampusOutline[o.name])return false;
 draw(o);o.fabric.detail='Old Campus';return true
}
