// Sterling Law Building, 127 Wall Street (James Gamble Rogers, 1931), after photographs of its
// front and library: https://en.wikipedia.org/wiki/Sterling_Law_Building and
// https://law.yale.edu/about-yale-law-school/glance/architecture
// The outline and the three courts come from the campus map. The exact place of the entrance and
// of the library along Wall Street, the back of the building and all heights are estimates.
// Plan axes: d runs along Wall Street to the right as you face the front, u runs in from it.
let lawPlan=null;
const lawEave=11,lawFront=8.4,lawDoor=[35.5,49.5],lawHall=[54.5,69.5,9,60,24],lawBrick=[1.0,.80,.70];
function lawHeight(x,z){
 const q=lawPlan;if(!q||!campusActive||Math.abs(x-q.A[0]-40)>60||Math.abs(z-q.A[1]+5)>75)return null;
 const dx=x-q.A[0],dz=z-q.A[1],d=dx*q.e[0]+dz*q.e[1],u=dx*q.e[1]-dz*q.e[0];
 if(d>lawDoor[0]&&d<lawDoor[1]&&u>-1&&u<9.5)return 16.3;
 return d>lawHall[0]&&d<lawHall[1]&&u>lawHall[2]&&u<lawHall[3]?lawHall[4]:null
}
// A slim eight-sided turret with open lantern stages and a ring of small spires.
function lawTurret([x,z],y,r,h0,h1,ang){
 const g=(j,R,h)=>{const a=ang+PI/8+j*PI/4;return [x+R*Math.cos(a),y+h,z+R*Math.sin(a)]};
 const row=(R0,a,R1,b,t,c,k=1)=>{for(let j=0;j<8;j++)quad(g(j,R0,a),g(j+1,R0,a),g(j+1,R1,b),g(j,R1,b),t,shade(c,k*(.86+.18*Math.sin(j*PI/4+.7))),r*.2,(b-a)/4)};
 row(r,h0,r,h1,15,hqStone);
 // Brick shows between long and short stones on the lower part.
 for(let j=0;j<8;j++)for(let k=0,h=h0+1;h<h1-8;h+=1.3,k++)if((k+j)%2){const a=g(j,r+.03,h),b=g(j+1,r+.03,h),m=(p,q,t,v)=>[p[0]+(q[0]-p[0])*t,p[1]+v,p[2]+(q[2]-p[2])*t];quad(m(a,b,.15,0),m(a,b,.85,0),m(a,b,.85,.9),m(a,b,.15,.9),16,lawBrick,.3,.4)}
 for(const h of [h0+.2,h1-7.2,h1-3.9,h1-.3]){row(r,h-.2,r+.2,h,13,paleStone,.7);row(r+.2,h,r+.2,h+.18,13,paleStone);row(r+.2,h+.18,r,h+.34,13,paleStone,1.1)}
 for(let j=0;j<8;j++){
  const a=g(j,r,0),b=g(j+1,r,0);let f=landmarkFace([a[0],a[2]],[b[0],b[2]],y);const q=f.pt(0,0,1);if((q[0]-a[0])*(a[0]-x)+(q[2]-a[2])*(a[2]-z)<0)f=landmarkFace([b[0],b[2]],[a[0],a[2]],y);
  for(const [s,t] of [[h1-6.5,h1-5],[h1-3.3,h1-1.5]]){const line=pointedArch(f.len/2,.7,t,.9,2);for(let i=1;i<line.length;i++){const [m,p]=line[i-1],[k,n]=line[i];quad(f.pt(m,s,.03),f.pt(k,s,.03),f.pt(k,n,.03),f.pt(m,p,.03),13,[.10,.105,.12])}stoneRib(f,[[f.len/2-.4,s],...pointedArch(f.len/2,.8,t,.9,2),[f.len/2+.4,s]],.12,0,.12,paleStone)}
  const c=g(j,r+.08,h1-3.4);crocketPinnacle(c,ang+j*PI/4,.36,4.2,1.9,paleStone,2)
 }
 row(r*.8,h1,r*.62,h1+2.2,15,hqStone);row(r*.62,h1+2.2,0,h1+3,13,paleStone,.8);crocketPinnacle([x,y+h1+2.4,z],ang,.5,.5,1.9,paleStone,3)
}
function lawBuilding(o){
 if(o.name!=='Sterling Law Building'||o.p.length!==31||o.holes?.length!==3)return false;
 const {p,holes}=o,grade=buildingPad(p),y=grade.pad,low=grade.base-y,A=p[25],l=dist(A,p[26]),e=[(p[26][0]-A[0])/l,(p[26][1]-A[1])/l];
 const W=(d,u)=>[A[0]+e[0]*d+e[1]*u,A[1]+e[1]*d-e[0]*u],fr=(a,b,c,d)=>landmarkFace(W(a,b),W(c,d),y),ang=Math.atan2(e[1],e[0]),R=(d,u,h)=>{const q=W(d,u);return [q[0],y+h,q[1]]},pale=[1.52,1.43,1.24];
 lawPlan={A,e};o.h=lawEave;group(...center(p));
 const {stone,brick,cope,arcade,gable}=hqKit(low),slate=[1.38,1.48,1.56];
 const buttress=(f,x,top,z=0,carved=-1)=>{
  dressedBlock(f,x,low,.85,top-1.7-low,z,.95,shade(hqStone,.6),.06);const h=top-1.7;quad(f.pt(x-.43,h,z+.95),f.pt(x+.43,h,z+.95),f.pt(x+.43,top,z+.3),f.pt(x-.43,top,z+.3),13,shade(paleStone,f.light));
  for(const m of [-.43,.43])quad(f.pt(x+m,h,z),f.pt(x+m,h,z+.95),f.pt(x+m,top,z+.3),f.pt(x+m,top,z),13,shade(wornStone,.75));
  if(carved>=0)carvedFigure(f,x,top-.25,z+.24,1.25,carved)
 };
 // ---- Wall Street: a low wing on either side of the entrance ----
 const low1=(f,x0,x1,n,seed,arch)=>{
  const w=(x1-x0)/n;stone(f,x0,x1,low,lawFront);cope(f,x0,x1,lawFront);dripMold(f,x0,x1,6.9,0,.14,.2);dripMold(f,x0,x1,3.35,0,.14,.2);
  for(let i=0;i<n;i++){const x=x0+(i+.5)*w;if(arch(i))hqLancet(f,x,.7,1.7,1.7,0,1);else hqWindow(f,x,.9,2.4,1.5,3,{bar:0});hqWindow(f,x,4.2,2.5,2,3,{round:true,bar:0});if(i)buttress(f,x0+i*w,6.6,0,(i*3+seed)%16)}
 };
 {
  const f=fr(0,0,50.7,0);low1(f,0,35.5,7,2,i=>i%3===1);
  const g=fr(50.7,1.7,67.6,.2),L=g.len;stone(g,0,L,low,lawFront);cope(g,0,L,lawFront);dripMold(g,0,L,6.2,0,.14,.2);for(let i=0;i<4;i++){const x=(i+.5)*L/4;hqWindow(g,x,1.5,2.5,3.7,3,{round:true,bar:.5});if(i)buttress(g,i*L/4,6.4,0,i+8);for(const m of [-.9,0,.9])hqWindow(g,x+m,6.75,.5,.7,1,{bar:0,sill:false})}
  const s=fr(50.7,0,50.7,1.7);stone(s,0,1.7,low,lawFront);
  // Slate slope behind the parapet.
  for(const [a,b,u] of [[0,35.5,0],[49.5,67.6,1]])quad(R(a,u,lawFront-.1),R(b,u,lawFront-.1),R(b,4.5,lawEave),R(a,4.5,lawEave),2,slate,(b-a)/6,.8);
  for(const [d,u0] of [[0,0],[67.6,.2]])quad(R(d,u0,low),R(d,4.5,low),R(d,4.5,lawEave),R(d,u0,lawFront),15,hqStone,1,2);
  // Brick chimneys behind the ridge.
  for(const d of [13,29])hqStack(W,y,d,6.2,lawEave-.2,4.6,ang)
 }
 // ---- Entrance: two deep arches under a round bay window ----
 {
  const [a,b]=lawDoor,f=fr(a,-1,b,-1),L=f.len,c=L/2,top=16.2,w=3.3,spring=3.2,X=[c-2.45,c+2.45];
  stone(f,0,2.4,low,top);stone(f,L-2.4,L,low,top);
  X.forEach((x,i)=>{archedWall(f,i?c:2.4,i?L-2.4:c,low,6.6,x,w,-.3,spring,0,15,pale,1.6,.62);for(const m of [.32,.56])stoneRib(f,pointedArch(x,w+2*m,spring,.62),.12,0,m>.5?.2:.1,paleStone);
   // Steps, oak doors and a glazed head at the back of the arch.
   for(let k=0;k<5;k++)f.block(x,-.3+k*.17,w,.17,-1.6,1.55-.27*k,[.62,.60,.55]);
   const line=pointedArch(x,w,spring,.62);for(let j=1;j<line.length;j++){const [m,q]=line[j-1],[n,r]=line[j];quad(f.pt(m,.5,-1.55),f.pt(n,.5,-1.55),f.pt(n,r,-1.55),f.pt(m,q,-1.55),13,hqDoor)}
   for(const m of [-1.2,-.4,.4,1.2]){f.block(x+m,.55,.68,2.3,-1.55,.05,shade(hqDoor,1.15));f.face(x+m,1.35,.46,1.3,-1.48,21);f.face(x+m,3.1,.6,Math.abs(m)>1?.7:1.45,-1.5,18)}f.block(x,2.9,w,.14,-1.55,.12,hqDoor)});
  // Carved shaft between the arches.
  dressedBlock(f,c,low,.95,3.6-low,0,.34,paleStone,.06);for(let k=0;k<3;k++)stoneRib(f,[[c-.3,.9+k],[c,1.5+k],[c+.3,.9+k]],.09,.34,.1,wornStone);carvedFigure(f,c,3.75,.3,1.5,6);crocketPinnacle(f.pt(c,5.35,.2),ang,.5,.3,1,paleStone,2);
  f.face(c,6.6,L-4.8,top-6.6,0,15,hqStone,2.3,2.4);hqMottle(f,2.4,L-2.4,8.2,top-.2,.02,77);
  dripMold(f,2.4,L-2.4,6.7,0,.2,.26);dripMold(f,2.4,L-2.4,8,0,.2,.26);for(let k=0;k<22;k++){const x=2.7+k*(L-5.4)/21;if(Math.abs(x-c)>2.9)stoneRib(f,[[x-.18,7.1],[x,7.5],[x+.18,7.1]],.07,0,.07,paleStone)}
  // Corner buttresses with a figure in a niche on each.
  for(const x of [1.2,L-1.2]){
   for(const [h0,h1,q,d] of [[low,5.6,2.5,.75],[5.6,9.8,2.2,.5],[9.8,14.2,1.9,.28]]){stone(f,x-q/2,x+q/2,h0,h1,d);for(const s of [-1,1])quad(f.pt(x+s*q/2,h0,0),f.pt(x+s*q/2,h0,d),f.pt(x+s*q/2,h1,d),f.pt(x+s*q/2,h1,0),15,shade(hqStone,s<0?.66:.84),.2,(h1-h0)/4);quad(f.pt(x-q/2,h1,d),f.pt(x+q/2,h1,d),f.pt(x+q/2,h1+.6,d-.3),f.pt(x-q/2,h1+.6,d-.3),13,shade(paleStone,1.05))}
   canopiedFigure(f,x,10.7,.24,1.7,x<c?4:9);wallLantern(f,x,3.4,.75,1.1)
  }
  // The round bay. n flat sides stand on a carved bowl.
  const r=2.75,n=8,P=(j,q,h)=>{const t=PI*(1-j/n);return f.pt(c+q*Math.cos(t),h,q*.86*Math.sin(t))},band=(q0,h0,q1,h1,col=paleStone,k=1)=>{for(let j=0;j<n;j++)quad(P(j,q0,h0),P(j+1,q0,h0),P(j+1,q1,h1),P(j,q1,h1),13,shade(col,k*(.84+.2*Math.sin((j+.5)/n*PI))))};
  const bowl=[[.25,6.3],[.6,6.7],[1.4,7.15],[2.4,7.6],[2.9,7.95],[2.95,8.15],[2.8,8.3],[2.8,8.75],[2.95,8.9],[2.95,9.05],[2.75,9.15]];for(let i=1;i<bowl.length;i++)band(...bowl[i-1],...bowl[i],i%3?paleStone:wornStone,i<5?.72:1);
  for(let j=0;j<n;j++){leafKnob(P(j+.5,1.9,7.3),.17,paleStone);leafKnob(P(j+.5,2.85,8.52),.14,wornStone)}
  band(r,9.15,r,15.9,paleStone,.95);
  for(let j=0;j<n;j++){
   const p0=P(j,r+.02,0),p1=P(j+1,r+.02,0);let g=landmarkFace([p0[0],p0[2]],[p1[0],p1[2]],y);const G=g.len,t=g.pt(G/2,0,1),m=f.pt(c,0,0);if(dist([t[0],t[2]],[m[0],m[2]])<r)g=landmarkFace([p1[0],p1[2]],[p0[0],p0[2]],y);
   for(const [h,s] of [[9.4,11.3],[13,14.7]]){const line=pointedArch(G/2,G-.22,s,.85,3);for(let i=1;i<line.length;i++){const [a,b]=line[i-1],[q,k]=line[i];quad(g.pt(a,h,.02),g.pt(q,h,.02),g.pt(q,k,.02),g.pt(a,b,.02),21,shade(white,.9),(q-a)/G,1)}stoneRib(g,[[.11,h],...line,[G-.11,h]],.1,0,.11,paleStone)}
   for(const x of [G*.27,G*.73])stoneRib(g,pointedArch(x,G*.42,12.35,.9,2),.07,0,.08,wornStone);g.block(G/2,12.1,G,.1,0,.1,paleStone);g.block(G/2,12.85,G,.1,0,.12,paleStone);
   dressedBlock(g,.02,9.1,.17,6.9,-.02,.2,paleStone,.03);leafKnob(g.pt(0,16.05,.14),.2,paleStone);
   // Crown of the bay: sunk panels under small spires.
   for(const x of [G*.25,G*.75]){stoneRib(g,pointedArch(x,G*.42,17.7,.9,2),.08,.02,.1,paleStone);g.face(x,16.6,G*.32,1.1,.03,13,shade(wornStone,.55))}crocketPinnacle(g.pt(0,16.3,.06),ang,.26,2.3,1,paleStone,2)
  }
  band(r,15.9,r+.3,16.15,paleStone,.8);band(r+.3,16.15,r+.3,16.35);band(r+.3,16.35,r,16.45,paleStone,1.1);band(r,16.45,r,18.6,hqStone,.62);band(r+.12,18.5,r+.12,18.75);for(let j=0;j<n;j++)quad(P(j,r,18.6),P(j+1,r,18.6),f.pt(c,18.6,0),f.pt(c,18.6,0),13,[.35,.37,.38]);
  carvedFigure(f,c,18.7,r*.8,1.7,11);crocketPinnacle(f.pt(c,18.6,r*.35),ang,.95,1.8,2.1,paleStone,4);
  // Parapet, corner blocks and the sides.
  dripMold(f,0,L,15.9,0,.3,.34);for(const [q0,q1] of [[2.4,c-r],[c+r,L-2.4]]){f.face((q0+q1)/2,16.2,q1-q0,1.9,0,15,hqStone,.4,.5);piercedParapet(f,q0,q1,16.5,0,1.5,4,paleStone)}
  const back=11;for(const [d,k] of [[a,0],[b,1]]){const s=k?fr(d,-1,d,back-1):fr(d,back-1,d,-1);stone(s,0,back,low,16.2);cope(s,0,back,18.1);s.face(back/2,16.2,back,1.9,0,15,hqStone,2.6,.5);for(const q of [3.4,7])hqWindow(s,q,12,1.4,2.2,2,{round:true,bar:0});}
  const g=fr(b,back-1,a,back-1);g.face(L/2,lawEave,L,18.1-lawEave,0,16,lawBrick,6.5,2.8);cope(g,0,L,18.1);for(const q of [3.5,7,10.5])hqWindow(g,q,12.4,2,2.6,3);
  for(const d of [a+1.1,b-1.1]){const q=W(d,.1);cube(q[0],y+16.1,q[1],2.4,2.4,3.1,15,hqStone,ang);cube(q[0],y+19.1,q[1],2.6,2.6,.22,13,paleStone,ang);crocketPinnacle([q[0],y+19.2,q[1]],ang,.7,.3,1.2,paleStone,2)}
  roof([[W(a,-1),W(b,-1),W(b,back-1),W(a,back-1)]],y+16.9,13,[.34,.36,.37])
 }
 // ---- The library: a tall hall with a great window at each end and four turrets ----
 {
  const [a,b,u0,u1,H]=lawHall;
  for(const [f,end] of [[fr(a,u0,b,u0),1],[fr(b,u1,a,u1),0]]){
   const L=f.len,c=L/2;archedWall(f,0,L,lawEave,H,c,7.4,12.4,17,0,15,hqStone,.7,.85);hqMottle(f,.6,c-4.4,lawEave,H,.02,31+end);hqMottle(f,c+4.4,L-.6,lawEave,H,.02,41+end);
   for(const s of [-1,1])windowTracery(f,c+s*1.85,3.3,12.5,17,-.3,{glass:1,bars:[14.6],sharp:.95});stoneRib(f,[[c,12.4],[c,17.4]],.36,-.35,.4,paleStone);
   {const q=17.6+archRise(7.4,.85)*.55,line=pointedArch(c,7.4,17,.85);for(let i=1;i<line.length;i++){const [m,k]=line[i-1],[n,r]=line[i];quad(f.pt(m,16.6,-.42),f.pt(n,16.6,-.42),f.pt(n,r,-.42),f.pt(m,k,-.42),18,shade(white,.85),.3,.6)}const ring=[];for(let i=0;i<=12;i++)ring.push([c+1.05*Math.cos(i*PI/6),q+.6+1.05*Math.sin(i*PI/6)]);stoneRib(f,ring,.16,-.34,.2,paleStone);for(let i=0;i<4;i++)stoneRib(f,[[c+Math.cos(i*PI/4),q+.6+Math.sin(i*PI/4)],[c-Math.cos(i*PI/4),q+.6-Math.sin(i*PI/4)]],.09,-.33,.12,paleStone)}
   dripMold(f,0,L,H-.5,0,.34,.4);for(let i=0;i<9;i++){const x=2.4+i*(L-4.8)/8;f.block(x,H,.95,1.5+(i===4?.9:0),-.5,.6,hqStone,15);f.block(x,H+1.5+(i===4?.9:0),1.1,.16,-.58,.76,paleStone)}crocketPinnacle(f.pt(c,H+2.4,-.2),ang,.5,.3,1.6,paleStone,3);
   f.face(c,H,L,.6,-.1,15,hqStone,3.7,.2)
  }
  for(const f of [fr(a,u1,a,u0),fr(b,u0,b,u1)]){
   const L=f.len,n=7,w=(L-5)/n;stone(f,0,L,lawEave,H);dripMold(f,0,L,H-.5,0,.3,.38);
   for(let i=0;i<n;i++){const x=2.5+(i+.5)*w;stoneRib(f,[[x-1.5,13],...pointedArch(x,3,18.6,.9),[x+1.5,13]],.34,0,.22,paleStone);windowTracery(f,x,2.7,13,18.6,.14,{glass:1,bars:[15.8]})}
   for(let i=0;i<=n;i++){const x=2.5+i*w;f.block(x,lawEave,.9,H-1.5-lawEave,0,.9,hqStone,15);quad(f.pt(x-.45,H-1.5,.9),f.pt(x+.45,H-1.5,.9),f.pt(x+.45,H-.2,.1),f.pt(x-.45,H-.2,.1),13,paleStone);if(i%2===0)crocketPinnacle(f.pt(x,H-.6,.3),ang,.5,1.9,1.6,paleStone,2)}
   for(let i=0;i<20;i++)f.block(2.4+i*(L-4.8)/19,H,1.3,1.1,-.45,.55,hqStone,15);f.face(L/2,H,L,.5,-.1,15,hqStone,12,.15)
  }
  for(const [d,u] of [[a,u0],[b,u0],[b,u1],[a,u1]])lawTurret(W(d,u),y,1.75,lawEave-.4,31,ang);
  roof([[W(a,u0),W(b,u0),W(b,u1),W(a,u1)]],y+H-.1,13,[.34,.36,.37]);hqRoof(W,y,[[(a+b)/2,u0+1,(b-a)/2-1],[(a+b)/2,u1-1,(b-a)/2-1]],H-.1,.32)
 }
 // ---- The other streets and the courts ----
 const solid=q=>inside(q,p)&&!holes.some(h=>inside(q,h));
 const range=(a,b,court,seed)=>{
  let f=landmarkFace(a,b,y);const s=f.pt(f.len/2,0,.4);if(solid([s[0],s[2]]))f=landmarkFace(b,a,y);
  const L=f.len;if(L<.05)return;const skin=court?16:15,c=court?lawBrick:hqStone,wall=court?brick:stone,n=Math.floor(L/4.2),w=L/Math.max(1,n);
  if(L<3.6){wall(f,0,L,low,lawEave);cope(f,0,L,lawEave);return}
  if(court&&L>9)for(let i=0;i<n;i++)arcade(f,i*w,(i+1)*w,(i+.5)*w,2.8,skin,c);else{wall(f,0,L,low,5);for(let i=0;i<n;i++)hqWindow(f,(i+.5)*w,1.5,2.3,2.3,3,{round:i%2===0,bar:i%2?.6:0})}
  wall(f,0,L,5,lawEave);dripMold(f,0,L,4.95,0,.18,.26);cope(f,0,L,lawEave);
  for(let i=0;i<n;i++){const x=(i+.5)*w;hqWindow(f,x,5.9,2.2,1.8,3);hqWindow(f,x,8.55,2.2,1.35,3,{round:true,bar:0});if(!court&&i&&i%2===0)buttress(f,i*w,7.6)}
  if(L>18){gable(f,((n>>1)+.5)*w,4.6,lawEave,skin,c);if(court)for(let i=1;i<n;i+=3)wallLantern(f,i*w,2.8,0,.85)}
 };
 for(let i=0;i<p.length;i++)if(![25,26,27].includes(i))range(p[i],p[(i+1)%p.length],false,i);
 for(const h of holes)h.forEach((q,i)=>range(q,h[(i+1)%h.length],true,i));
 // The wing at the High Street corner ends in a gable toward Wall Street.
 {const f=landmarkFace(p[30],p[0],y);gable(f,f.len*.5,9.5,lawEave,15,hqStone)}
 const cutA=[[0,0],[50.7,0],[50.7,1.7],[67.6,.2],[67.6,4.5],[0,4.5]].map(q=>W(...q));
 roof([p,...holes,cutA],y+lawEave-.12,13,[.33,.36,.38]);
 hqRoof(W,y,[[81.6,8,6],[80.8,77.5,6],[60,76.6,4.6],[38,70,4.6],[14,62.2,4.4],[-3.7,56,4.3],[-3.7,5,4.3]],lawEave-.1,.8);
 for(const [d,u,q] of [[81.6,24,PI/2],[81,50,PI/2],[49,73.4,-.3],[26,66,-.3],[-3.7,40,PI/2],[-3.7,18,PI/2]])hqStack(W,y,d,u,lawEave+1.6,5,ang-q);
 return true
}
