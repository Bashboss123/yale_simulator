// Woodbridge Hall (Howells & Stokes, 1901), drawn from a photograph by the project owner.
// Building history: nhba.yale.edu/building?id=342 (Indiana limestone, two floors and a basement,
// 80 by 45 feet, a railing around the roof, founders' names under the cornice).
// Sizes of the front are read from the photograph. The other sides, and the order of the
// names away from the front door, are estimates.
//
// d runs along the front, u runs in, and heights start at the floor inside the front door.
const wbFloor=.85,wbDoor={w:4.6,n:5,land:-1.75,foot:-3.75};
let wbPlan=null;
function woodbridgePlan(){
 if(wbPlan)return wbPlan;const o=buildings.find(b=>b.campus&&b.name==='Woodbridge Hall');if(!o||o.p.length!==4)return null;
 let [A,B]=o.p;const l=dist(A,B),m=center([A,B]);
 if(!inside([m[0]-(B[1]-A[1])/l*.4,m[1]+(B[0]-A[0])/l*.4],o.p))[A,B]=[B,A];
 const a=Math.atan2(B[1]-A[1],B[0]-A[0]),c=Math.cos(a),s=Math.sin(a),at=(d,u)=>[A[0]+d*c-u*s,A[1]+d*s+u*c];
 return wbPlan={a,th:a,at,L:l,W:dist(o.p[1],o.p[2]),low:0,local:([x,z])=>[(x-A[0])*c+(z-A[1])*s,(z-A[1])*c-(x-A[0])*s]}
}
function planWoodbridgeSteps(add){
 const w=woodbridgePlan();if(!w)return;
 w.low=bareGround(...w.at(w.L/2,wbDoor.foot));
 const f=add('Woodbridge steps',w.at(w.L/2,wbDoor.foot),w.at(w.L/2,wbDoor.land),wbDoor.w,wbDoor.n,w.low,wbFloor,false,true);
 f.tight=.4;f.side=.05;f.landing=-wbDoor.land;f.built=true
}
// The walls beside the steps sweep outward to the ground.
const wbCheek=[[2.5,-.05],[2.5,-1.7],[2.62,-2.5],[2.95,-3.25],[3.5,-3.85],[4.15,-4.2]];
function planWoodbridgeWalls(){
 const w=woodbridgePlan();if(!w)return;
 for(const s of [-1,1])for(let i=1;i<wbCheek.length;i++){const [a,b]=wbCheek[i-1],[c,d]=wbCheek[i];courtSolid(w,w.L/2+s*(a+c)/2,(b+d)/2,Math.hypot(c-a,d-b)/2,.18,1.1,Math.atan2(d-b,s*(c-a)))}
}
// A lawn with an old linden on either side of the steps.
function plantWoodbridge(){
 const w=woodbridgePlan();if(!w)return;
 const near=t=>{const [d,u]=w.local(t);return d>-6&&d<w.L+6&&u>-14&&u<.5};
 trees=trees.filter(t=>!near(t));for(const d of [2.2,w.L-2.2])trees.push([...w.at(d,-6.6),10.5,1])
}
// Along the front. paving.js paints them into the marble of the plaza (woodbridgeGreens).
const wbLawns=[[-.6,7.6],[18.1,26.3]];
function woodbridgeLawns(){const w=woodbridgePlan();return w?wbLawns.map(([a,b])=>[[a,-8.6],[b,-8.6],[b,.4],[a,.4]].map(p=>w.at(...p))):[]}
function woodbridgeBuild(o){
 if(o.name!=='Woodbridge Hall')return false;const w=woodbridgePlan();if(!w)return false;
 const pale=[.99,.935,.84],trim=[1.04,.985,.89],deep=[.70,.65,.565],gray=[.40,.42,.43],M=[13,[1.0,.945,.845],4],Y=w.low+wbFloor;
 const K=hallKit(o,0,{wall:M,trim,sash:4,reveal:pale,plan:{...w,Y}}),{wall,sub,frame,P,B}=K,{L,W}=w,low=-2.2,top=11.45;
 const lower=x=>({x,h:.95,w:1.32,v:2.8,rows:4,cols:3,head:0,sill:0,back:.24}),upper=x=>({x,h:5.75,w:1.32,v:3.05,rows:4,cols:3,head:0,sill:0,back:.24});
 // Shared turned shapes.
 const turn=(d,u,prof,col,n=8)=>{for(let i=1;i<prof.length;i++)for(let j=0;j<n;j++){const [r,h]=prof[i-1],[R,H]=prof[i],g=(k,q,y)=>P(d+q*Math.cos(2*PI*k/n),u+q*Math.sin(2*PI*k/n),y);quad(g(j,r,h),g(j+1,r,h),g(j+1,R,H),g(j,R,H),13,shade(col,.84+.17*Math.sin(2*PI*j/n+.6)+(R<r?.05:-.03)))}};
 const ball=(d,u,h,r)=>turn(d,u,[[r*.55,h],[r*.5,h+.12],...[-60,-30,0,30,60,90].map(a=>[r*Math.cos(a*PI/180),h+.12+r*(1+Math.sin(a*PI/180))])],trim,10);
 // Letters cut into the stone read from left to right from outside.
 const carve=(f,x,h,text,size,z)=>{
  const [a,b]=[f.at(0),f.at(1)],n=[f.at(0,1)[0]-a[0],f.at(0,1)[1]-a[1]],s=(b[0]-a[0])*n[1]-(b[1]-a[1])*n[0]>0?1:-1,l=(text.length*4.1-1.1)*size/4;
  strokeText((X,H)=>f.pt(x+s*X,H,z),text,-l/2,h,size,shade(deep,.80))
 };
 // Frame, ledge and brackets of one window.
 const dress=(f,q,brackets,z=0)=>{
  for(const s of [-1,1])f.box(q.x+s*(q.w/2+.13),q.h,.26,q.v,z,.07,trim);
  f.box(q.x,q.h+q.v,q.w+.52,.28,z,.07,trim);f.box(q.x,q.h+q.v+.28,q.w+.66,.07,z,.12,trim);
  f.box(q.x,q.h-.16,q.w+(brackets?.95:.6),.16,z,.2,trim);
  if(brackets){for(const s of [-1,1])f.box(q.x+s*(q.w/2+.3),q.h-.6,.2,.44,z,.14,trim);f.box(q.x,4.72,.44,.15,z,.012,[.12,.12,.115])}
  else f.box(q.x,.16,.44,.15,z+.1,.012,[.12,.12,.115])
 };
 // Fine joints between the blocks, broken by the openings.
 const joints=(f,x0,x1,holes,z=.004)=>{for(let h=.98,j=0;h<9.4;h+=.62,j++){const cut=holes.filter(q=>h>q.h-.2&&h<q.h+q.v+.34).map(q=>[q.x-q.w/2-.3,q.x+q.w/2+.3]).sort((a,b)=>a[0]-b[0]);let a=x0;for(const [p,q] of [...cut,[x1,x1]]){if(p-a>.1){f.rect(a,p,h,h+.014,z,13,shade(M[1],.8),4);for(let x=a+.5+(j%2)*.6;x<p-.2;x+=1.24)f.rect(x,x+.012,h,h+.62,z,13,shade(M[1],.86),4)}a=Math.max(a,q)}}};
 // Flat column with an Ionic capital.
 const pilaster=(f,x,z=0,t=.16)=>{
  f.box(x,.55,1.2,.2,z,t+.1,trim);f.box(x,.75,1.1,.1,z,t+.05,trim);
  f.rect(x-.5,x+.5,.85,8.95,z+t,M[0],M[1],M[2]);for(const s of [-1,1])quad(f.pt(x+s*.5,.85,z),f.pt(x+s*.5,.85,z+t),f.pt(x+s*.5,8.95,z+t),f.pt(x+s*.5,8.95,z),13,shade(pale,.8));
  f.box(x,8.95,1.04,.08,z,t+.05,trim);f.box(x,9.03,1,.34,z,t+.03,trim);
  for(const s of [-1,1]){f.disc(x+s*.46,9.2,.19,z+t+.08,13,trim);f.hoop(x+s*.46,9.2,.12,.05,z+t+.03,z+t+.11,deep);f.disc(x+s*.46,9.2,.05,z+t+.1,13,deep)}
  for(let i=0;i<4;i++)f.box(x-.24+i*.16,9.08,.09,.2,z+t+.03,.04,shade(trim,.9));
  f.box(x,9.37,1.22,.13,z,t+.12,trim)
 };
 const base=(f,x0,x1,z=0)=>{const m=(x0+x1)/2,l=x1-x0;f.box(m,low,l+.36,-.42-low,z,.3,pale);f.box(m,-.42,l+.3,.12,z,.25,trim);f.box(m,-.3,l+.2,.68,z,.1,pale);f.box(m,.38,l+.24,.17,z,.17,trim)};
 const order=(f,x0,x1,z=0)=>{
  const m=(x0+x1)/2,l=x1-x0;
  f.box(m,9.5,l+.36,.22,z,.2,trim);f.box(m,9.72,l+.42,.3,z,.23,pale);f.box(m,10.02,l+.5,.09,z,.3,trim);
  f.rect(x0-.18,x1+.18,10.11,10.98,z+.18,M[0],M[1],M[2]);
  f.box(m,10.98,l+.5,.14,z,.3,trim);const n=Math.round(l/.52);for(let i=0;i<=n;i++)f.box(x0+l*i/n,11.12,.2,.24,z,.62,trim);
  f.box(m,11.36,l+1.5,.17,z,.78,trim);f.box(m,11.53,l+1.66,.13,z,.86,trim)
 };
 // Stone railing around the roof, set back from the edge.
 const railing=(f,gap)=>{
  const z=-.75,x0=.75,x1=f.len-.75,n=Math.round((x1-x0)/3.1),g=(x1-x0)/n;
  for(let i=0;i<n;i++){
   const a=x0+i*g,m=a+g/2;if(gap&&Math.abs(m-f.len/2)<gap)continue;
   f.box(m,11.62,g,.72,z-.17,.36,pale);f.box(m,13.05,g,.2,z-.2,.42,trim);f.box(a,12.34,.62,.72,z-.19,.4,pale);f.box(a+g,12.34,.62,.72,z-.19,.4,pale);
   const k=Math.round((g-.7)/.27);for(let j=0;j<k;j++){const x=a+.35+(g-.7)*(j+.5)/k;f.box(x,12.34,.1,.71,z-.05,.1,trim);f.box(x,12.46,.16,.24,z-.08,.16,trim)}
  }
 };
 const F=[frame([0,0],[L,0],[L/2,-9]),frame([L,0],[L,W],[L+9,W/2]),frame([0,W],[L,W],[L/2,W+9]),frame([0,0],[0,W],[-9,W/2])],c=L/2;
 // Front.
 {
  const f=F[0],xs=[-10.1,-6.6,6.6,10.1].map(x=>c+x),q=.28,H=5.35;
  const holes=xs.flatMap(x=>[lower(x),upper(x)]);
  wall(f,0,c-H,low,top,holes.filter(o=>o.x<c));wall(f,c+H,L,low,top,holes.filter(o=>o.x>c));
  for(const o of holes)dress(f,o,o.h>5);joints(f,0,c-H,holes.filter(o=>o.x<c));joints(f,c+H,L,holes.filter(o=>o.x>c));
  for(const [a,b] of [[0,c-H],[c+H,L]]){base(f,a,b);order(f,a,b);f.box((a+b)/2,5.18,b-a-1.4,.1,0,.06,trim)}
  for(const x of [.72,L-.72])pilaster(f,x);
  // The middle steps forward under the pediment.
  const g=sub(f,c,q,2*H),m=H,arch={x:m,h:6.75,w:1.32,v:1.95,k:.5,rows:3,cols:2,back:.45,ring:.01,sill:0};
  wall(g,0,2*H,low,top,[{x:m,h:0,w:2.1,v:4.3,k:0,open:true,back:.5,ring:.02,proud:0},arch,...[-2.42,2.42].map(x=>({x:m+x,h:7.72,w:.36,v:.95,rows:2,cols:1,head:0,sill:0,back:.2}))]);
  for(const x of [0,2*H])K.tile(g.pt(x,low,0),g.pt(x,low,-q),g.pt(x,top,-q),g.pt(x,top,0),[M[0],shade(M[1],.8),M[2]],q,top-low);
  for(const [a,b] of [[0,m-1.75],[m+1.75,2*H]])base(g,a,b);order(g,0,2*H);
  for(const x of [-4.68,-3.3,3.3,4.68])pilaster(g,m+x);
  for(const s of [-1,1]){for(const [a,b,h,v] of [[2.42,.62,7.62,.1],[2.42,.62,8.67,.12]])g.box(m+s*a,h,b,v,0,.07,trim)}
  // Door frame, entablature with the date, and balcony.
  for(const s of [-1,1]){g.box(m+s*1.24,0,.38,4.3,0,.1,trim);g.box(m+s*1.65,0,.44,4.62,0,.2,pale);g.box(m+s*1.65,4.62,.56,.2,0,.28,trim)}
  g.box(m,4.3,2.86,.34,0,.1,trim);g.box(m,4.82,3.74,.62,0,.2,pale);carve(g,m,4.98,'MDCCCCI',.27,.206);
  g.box(m,5.44,4.1,.13,0,.42,trim);g.box(m,5.57,4.6,.16,0,.78,trim);g.box(m,5.73,4.3,.14,0,.66,trim);
  for(const s of [-1,1]){g.box(m+s*1.86,5.87,.5,.86,0,.62,trim);g.box(m+s*1.86,6.73,.58,.14,0,.68,trim)}
  g.box(m,6.68,3.3,.14,.36,.28,trim);for(let i=0;i<12;i++){const x=m-1.46+i*.2655;g.box(x,5.87,.09,.81,.46,.09,trim);g.box(x,6,.15,.26,.43,.15,trim)}
  // Arched window in a sunburst of cut stones.
  for(const s of [-1,1]){g.box(m+s*1.17,6.75,.96,1.08,0,.16,pale);g.box(m+s*1.17,7.83,1.08,.18,0,.24,trim)}
  {const n=15,R=[.67,1.36,1.62],h=8.02,p=(r,t,z)=>g.pt(m+r*Math.cos(t),h+r*Math.sin(t),z);
   for(let i=0;i<n;i++){const a=PI*i/n+.014,b=PI*(i+1)/n-.014,z=i%2?.2:.12;quad(p(R[0],a,z),p(R[0],b,z),p(R[1],b,z),p(R[1],a,z),13,shade(trim,i%2?1:.9));for(const t of [a,b])quad(p(R[0],t,0),p(R[0],t,z),p(R[1],t,z),p(R[1],t,0),13,shade(deep,.75))}
   btSteps=8;g.ring(m,2*R[1]+.03,h,.5,R[2]-R[1],0,.26,trim)}
  // Garlands between the capitals.
  for(const s of [-1,1])for(const [a,b,H0] of [[2.72,1.78,9.35],[1.72,.18,9.72]])for(let i=0;i<=12;i++){
   const t=i/12,x=m+s*(a+(b-a)*t),y=H0-(b<1?.12:.52)*4*t*(1-t)-(b<1?0:.1),r=.07+.06*Math.sin(PI*t)+(i%2?.015:0);if(b<1&&Math.hypot(x-m,y-8.02)<1.62)continue;
   g.disc(x,y,r,.09+(i%3)*.012,13,shade(trim,i%2?1.04:.88))
  }
  for(const s of [-1,1])for(const x of [2.72,1.75]){g.disc(m+s*x,9.32,.13,.13,13,trim);for(let i=0;i<4;i++)g.disc(m+s*x,9.12-i*.12,.09-i*.015,.1,13,shade(trim,i%2?1:.86))}
  // Pediment.
  const w2=H+.72,h0=11.66,h1=14.45,z=.3,edge=(x,k)=>h0+(h1-h0)*(1-Math.abs(x)/w2)+k;
  g.poly([[m-w2+.4,h0],[m+w2-.4,h0],[m,h1-.1]],.2,M[0],M[1],M[2]);
  g.poly([[m-3.6,h0+.4],[m+3.6,h0+.4],[m,h1-.66]],.225,13,shade(pale,.93));
  for(const s of [-1,1]){
   const e=(x,k,z)=>g.pt(m+s*x,edge(x,k),z),R=.86;
   quad(e(w2+.1,0,R),e(0,0,R),e(0,.32,R),e(w2+.1,.32,R),13,shade(trim,f.light));quad(e(w2+.1,.32,R),e(0,.32,R),e(0,.32,-3.4),e(w2+.1,.32,-3.4),13,shade(hallLead,1.35));
   quad(e(w2+.1,0,.2),e(0,0,.2),e(0,0,R),e(w2+.1,0,R),13,shade(trim,.62));quad(e(w2+.1,-.3,.32),e(0,-.3,.32),e(0,0,.32),e(w2+.1,0,.32),13,shade(pale,.92));
   for(let i=0;i<11;i++){const x=.28+i*.53;quad(e(x,-.22,.7),e(x+.2,-.22,.7),e(x+.2,.0,.7),e(x,.0,.7),13,trim);quad(e(x,-.22,.3),e(x+.2,-.22,.3),e(x+.2,-.22,.7),e(x,-.22,.7),13,shade(trim,.62));for(const X of [x,x+.2])quad(e(X,-.22,.3),e(X,0,.3),e(X,0,.7),e(X,-.22,.7),13,shade(trim,.78))}
  }
  carve(g,m,10.32,'WOODBRIDGE·HALL',.46,.186);
  for(const [x,t] of [[-10.6,'PIERPONT'],[-6.9,'WEBB'],[6.9,'NOYES'],[10.6,'RUSSEL']])carve(f,x*-((f.at(1)[0]-f.at(0)[0])*(f.at(0,1)[1]-f.at(0)[1])-(f.at(1)[1]-f.at(0)[1])*(f.at(0,1)[0]-f.at(0)[0])>0?-1:1)+c,10.34,t,.4,.186);
  // Gray door with side lights, a glazed head and a lantern.
  const d=sub(f,c,q-.5,2.1),D=1.05;
  d.rect(0,2.1,0,4.3,0,13,shade(gray,.8));K.glaze(d,.12,1.98,3.34,4.18,.02);d.box(D,3.14,2.1,.16,0,.08,gray);
  for(const x of [.24,1.86]){K.glaze(d,x-.13,x+.13,1.5,3.02,.02);d.box(x,.06,.34,1.36,0,.03,gray);d.box(x,.2,.2,1.05,.03,.015,shade(gray,.8))}
  d.box(D,.02,1.2,3.1,0,.06,shade(gray,1.12));for(const [h,v] of [[.2,.75],[1.15,.25],[1.6,1.25]])for(const s of [-1,1])d.box(D+s*.28,h,.4,v,.06,.012,shade(gray,.86));
  d.box(D-.48,1.28,.09,.09,.06,.08,[.78,.6,.28]);for(const x of [.44,1.66])d.box(x,0,.07,3.14,0,.09,gray);
  g.box(m,3.95,.03,.35,-.2,.03,hallDark);g.box(m,3.55,.24,.36,-.3,.24,[1.35,1.15,.8]);g.box(m,3.9,.32,.07,-.34,.32,hallDark);g.box(m,3.5,.3,.06,-.33,.3,hallDark);
  // Name board beside the door.
  g.box(m-2.33,1.75,.52,.62,.0,.04,[.05,.13,.34]);for(let i=0;i<3;i++)g.box(m-2.33,2.2-i*.14,.34-.05*i,.03,.04,.004,[.9,.9,.9])
 }
 // The ends and the back carry the same order without a pediment.
 for(const i of [1,2,3]){
  const f=F[i],l=f.len,back=i===2,xs=back?[-10.1,-6.6,-3.3,0,3.3,6.6,10.1].map(x=>c+x):[-3.5,0,3.5].map(x=>l/2+x),holes=xs.flatMap((x,j)=>[back&&j===3?{...lower(x),h:0,v:3.1,k:0,open:true,back:.3,ring:.02,proud:0}:lower(x),upper(x)]);
  wall(f,0,l,low,top,holes);joints(f,0,l,holes);for(const q of holes)dress(f,q.open?{...q,h:.17,v:2.93}:q,q.h>5);
  base(f,0,l);order(f,0,l);f.box(l/2,5.18,l-1.4,.1,0,.06,trim);for(const x of back?[.72,8.2,17.5,l-.72].map(x=>x===8.2?c-4.95:x===17.5?c+4.95:x):[.72,l-.72])pilaster(f,x);
  if(back){const d=sub(f,c,-.3,1.32);K.door(d,.66,0,{w:1.32,v:3.1,k:0,leaf:gray});f.box(c,-.45,2.4,.45,0,1.5,trim);f.box(c,-.85,3,.42,0,2.1,trim)}
  else{const names=i===1?['CHAUNCY','PIERSON','ANDREW']:['MATHER','BUCKINGHAM'];names.forEach((t,j)=>carve(f,l*(j+.5)/names.length,10.34,t,.4,.186));f.disc(l/2,4.9,.34,.03,13,trim);f.hoop(l/2,4.9,.34,.08,0,.1,trim)}
 }
 F.forEach((f,i)=>railing(f,i?0:6.2));
 roof2([[0,0],[L,0],[L,W],[0,W]].map(p=>w.at(...p)),Y+11.68);
 // Low roof with a skylight behind the railing.
 K.roof(3,L-3,W/2,[[0,13],[4.6,11.7]],{ends:4,M:[13,[.40,.42,.43],4]});
 // Landing, side walls and stone balls.
 quad(P(c-2.5,wbDoor.land-.02,0),P(c+2.5,wbDoor.land-.02,0),P(c+2.5,.3,0),P(c-2.5,.3,0),13,[.72,.70,.66]);
 const tread=(wbDoor.land-wbDoor.foot)/wbDoor.n,rise=wbFloor/wbDoor.n;
 for(let i=0;i<wbDoor.n;i++){
  const u=wbDoor.foot+i*tread,h=-wbFloor+(i+1)*rise,x=2.5+[.95,.5,.2,.05,0][i];
  quad(P(c-x,u,h-rise-.02),P(c+x,u,h-rise-.02),P(c+x,u,h),P(c-x,u,h),13,[.60,.585,.55]);quad(P(c-x,u,h),P(c+x,u,h),P(c+x,u+tread+.01,h),P(c-x,u+tread+.01,h),13,[.74,.72,.68])
 }
 for(const s of [-1,1]){
  const heights=[.92,.9,.72,.38,.02,-.12],t=.19;
  const n=wbCheek.map((p,i)=>{const a=wbCheek[Math.max(0,i-1)],b=wbCheek[Math.min(wbCheek.length-1,i+1)],l=dist(a,b);return [(b[1]-a[1])/l*t,-(b[0]-a[0])/l*t]}),pt=(i,k,h)=>P(c+s*(wbCheek[i][0]+n[i][0]*k),wbCheek[i][1]+n[i][1]*k,h);
  for(let i=1;i<wbCheek.length;i++){
   const a=heights[i-1],b=heights[i];
   for(const k of [-1,1])quad(pt(i-1,k,-1.3),pt(i,k,-1.3),pt(i,k,b),pt(i-1,k,a),13,shade(pale,k<0?.9:.84));
   for(const k of [-1,1])quad(pt(i-1,k*1.35,a),pt(i,k*1.35,b),pt(i,k*1.35,b+.13),pt(i-1,k*1.35,a+.13),13,shade(trim,.95));
   quad(pt(i-1,-1.35,a+.13),pt(i,-1.35,b+.13),pt(i,1.35,b+.13),pt(i-1,1.35,a+.13),13,shade(trim,1.06))
  }
  const [x,u]=wbCheek.at(-1);B(c+s*x,u,-1.2,.55,.55,1.18,pale);B(c+s*x,u,-.02,.66,.66,.1,trim);ball(c+s*x,u,.08,.21);B(c+s*2.5,-.45,.9,.55,.6,.3,pale);ball(c+s*2.5,-.45,1.2,.23);
  // Brass handrails, and flowers in stone bowls.
  const brass=[.72,.53,.24],A=P(c+s*.95,wbDoor.foot+.1,.18),C=P(c+s*.95,wbDoor.land+.2,.95);
  for(const [u,h,v] of [[wbDoor.foot+.1,-wbFloor+rise,.98],[wbDoor.land+.2,0,.95]])B(c+s*.95,u,h,.045,.045,v,brass);
  for(const y of [0,-.4]){const q=.025;quad([A[0],A[1]+y-q,A[2]],[C[0],C[1]+y-q,C[2]],[C[0],C[1]+y+q,C[2]],[A[0],A[1]+y+q,A[2]],13,brass)}
  turn(c+s*5.0,-4.4,[[.22,-.86],[.2,-.76],[.42,-.55],[.5,-.36],[.52,-.3],[.4,-.32]],[.66,.63,.57],10);
  for(let i=0;i<14;i++){const a=i*2.4,r=.09+.3*Math.sqrt(i/14);turn(c+s*5+r*Math.cos(a),-4.4+r*Math.sin(a),[[.1,-.34],[.11,-.2+.08*(i%3)],[.02,-.1+.08*(i%3)]],i%3?[.82,.18,.46]:[.22,.38,.15],5)}
  // Stone edging around the lawns.
 for(const [a,b] of wbLawns){const y=d=>bareGround(...w.at(d,-8.6))-Y+.0;B((a+b)/2,-8.6,y((a+b)/2)-.1,b-a+.3,.2,.17,pale);for(const d of [a,b])for(let i=0;i<4;i++){const u=-8.6+(i+.5)*2.1;B(d,u,bareGround(...w.at(d,u))-Y-.1,.2,2.12,.17,pale)}}
 // Clipped shrubs along the wall, in a dark bed.
  const lo=5.3,hi=c-.4,gy=d=>bareGround(...w.at(d,-.9))-Y;
  for(let i=0;i<5;i++){const a=c+s*(lo+(hi-lo)*i/5),b=c+s*(lo+(hi-lo)*(i+1)/5);quad(P(a,-1.7,gy(a)+.05),P(b,-1.7,gy(b)+.05),P(b,-.3,gy(b)+.05),P(a,-.3,gy(a)+.05),13,[.17,.115,.08]);const d=(a+b)/2;smlShrub(P,d,-1,gy(d),.42,.55,i*3.7+s,[.24,.36,.17])}
 }
 return true
}
