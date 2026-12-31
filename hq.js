// Humanities Quadrangle, 320 York Street (James Gamble Rogers, 1932, as the Hall of Graduate
// Studies), after photographs of its street front, tower and main court:
// https://en.wikipedia.org/wiki/Humanities_Quadrangle
// https://news.yale.edu/2021/04/01/humanities-quadrangle-cherished-yale-icon-reimagined
// https://whc.yale.edu/from-quadrangle/stone-heads-320-york
// The outline, the courts and the tower's place come from the campus map. The map leaves out the
// entrance court on York Street, so its depth is an estimate, as are the heights of the floors.
//
// Plan axes: d runs along York Street to the right as you face the building, u runs in from the
// street, and heights start at the building's pad.
let hqPlan=null;
const hqEave=13.2,hqHall=18.2,hqLink=7.6,hqArch=[3.1,8,12.9],hqTop=49.2;
const hqStone=[1.5,1.31,1.05],hqBrick=[1.04,.84,.74],hqCopper=[.36,.47,.44],hqDoor=[.36,.12,.075];
// Height of the parts that differ from the mapped outline: the entrance court and the walk through
// its right-hand arch are open, the low link is 8 m tall, and the hall beside it is the tallest.
function hqHeight(x,z){
 const q=hqPlan;if(!q||!campusActive||Math.abs(x-q.A[0]-7)>40||Math.abs(z-q.A[1]+20)>40)return null;
 const dx=x-q.A[0],dz=z-q.A[1],d=dx*q.e[0]+dz*q.e[1],u=dx*q.e[1]-dz*q.e[0];
 if(u<0||u>15.6||d<.1||d>30.8)return null;
 if(d>16.4)return u<12.4?hqHall:null;
 if(u>9.9&&d<2.4||u>11.2&&d>11.4)return null;
 if(u<5||Math.abs(d-hqArch[2])<1.3&&u<11.8)return 0;
 if(u<5.8)return hqArch.some(c=>Math.abs(d-c)<1.7)?0:8;
 return u<7.5&&d>.7&&d<15.8?0:8
}
// A window with stone jambs, uprights and a crossbar. Rounded lights get a pointed head.
function hqWindow(f,x,h,w,v,n,{round=false,bar=.66,c=paleStone,sill=true}={}){
 const g=.13,o=.12,b=(a,y,p,q,d=o)=>f.block(a,y,p,q,0,d,c);
 f.face(x,h,w,v,.045,n>1?21:22);
 for(const e of [-1,1])b(x+e*(w/2+g/2),h-.05,g,v+.1);
 b(x,h+v,w+.42,.2,.19);if(sill)b(x,h-.2,w+.42,.18,.22);
 for(let i=1;i<n;i++)b(x-w/2+w*i/n,h,.11,v,.1);
 if(bar)b(x,h+v*bar,w,.09,.085);
 if(round)for(let i=0;i<n;i++){
  const s=w/n,m=x-w/2+s*(i+.5),r=archRise(s,.8),line=pointedArch(m,s,h+v-r,.8,2);
  for(let j=1;j<line.length;j++){const [a,p]=line[j-1],[k,q]=line[j];quad(f.pt(a,p,.09),f.pt(k,q,.09),f.pt(k,h+v,.09),f.pt(a,h+v,.09),13,shade(c,f.light))}
 }
}
// A tall pointed window: glass in a deep reveal, with bars.
function hqLancet(f,x,sill,w,spring,z,bars=3,trim=paleStone){
 const small=w<.6,n=small?2:4,line=pointedArch(x,w,spring,.8,n),top=spring+archRise(w,.8);
 if(small){
  // Small lights get a flat stone surround with one face to the side.
  const out=[[x-w/2-.2,sill],...pointedArch(x,w+.4,spring,.8,n),[x+w/2+.2,sill]],inner=[[x-w/2,sill],...line,[x+w/2,sill]],c=shade(trim,f.light);
  for(let i=1;i<out.length;i++){const [a,b]=out[i-1],[p,q]=out[i],[s,t]=inner[i-1],[u,v]=inner[i];quad(f.pt(a,b,z+.13),f.pt(p,q,z+.13),f.pt(u,v,z+.13),f.pt(s,t,z+.13),13,c);quad(f.pt(a,b,z+.13),f.pt(p,q,z+.13),f.pt(p,q,z),f.pt(a,b,z),13,shade(c,.7))}
 }else stoneRib(f,[[x-w/2-.1,sill],...pointedArch(x,w+.2,spring,.8,n),[x+w/2+.1,sill]],.24,z,.16,trim);
 for(let i=1;i<line.length;i++){const [a,p]=line[i-1],[k,q]=line[i];quad(f.pt(a,sill,z+.03),f.pt(k,sill,z+.03),f.pt(k,q,z+.03),f.pt(a,p,z+.03),18,shade(white,f.light*.9),(k-a)/w,(top-sill)/w*.5)}
 for(let j=1;j<=bars;j++)f.block(x,sill+(spring-sill)*j/(bars+.3),w,.1,z,.08,[.13,.14,.14]);
 f.block(x,sill-.16,w+.5,.18,z,.24,trim)
}
// Blocks of orange and gray sandstone among the tan ones.
function hqMottle(f,x0,x1,h0,h1,z,seed){
 const n=Math.round((x1-x0)*(h1-h0)*.42),rnd=i=>{const s=Math.sin(i*127.1+seed*311.7)*43758.5453;return s-Math.floor(s)},tone=[[.64,.48,.33],[.68,.55,.40],[.55,.50,.42],[.60,.46,.34],[.74,.65,.50],[.57,.49,.39]];
 for(let i=0;i<n;i++){
  const w=.32+.55*rnd(i*4),v=.15+.17*Math.floor(rnd(i*4+1)*2.4),x=x0+w/2+(x1-x0-w)*rnd(i*4+2),h=h0+Math.floor((h1-h0-v)*rnd(i*4+3)/.34)*.34;
  f.face(x,h+.01,w,v,z,13,tone[i%6])
 }
}
// An eight-sided turret with a ribbed copper cap: a bell for the left one, a spire for the right.
function hqTurret([x,z],y,r,h0,h1,spire){
 const n=8,g=(j,R,h)=>{const a=2*PI*(j+.5)/n;return [x+R*Math.cos(a),y+h,z+R*Math.sin(a)]};
 const row=(R0,a,R1,b,t,c,k=1)=>{for(let j=0;j<n;j++)quad(g(j,R0,a),g(j+1,R0,a),g(j+1,R1,b),g(j,R1,b),t,shade(c,k*(.84+.2*Math.sin(2*PI*(j+1)/n+.7))),r*.2,(b-a)/4)};
 row(r,h0,r,h1,15,hqStone);row(r,h1-.3,r+.22,h1,13,paleStone,.75);row(r+.22,h1,r+.22,h1+.24,13,paleStone);row(r+.22,h1+.24,r*.98,h1+.34,13,paleStone,1.1);
 const line=spire?[[.98,.34],[1.02,.6],[.74,1.3],[.44,2.4],[.2,3.6],[.06,4.7]]:[[.98,.34],[1.04,.7],[1,1.2],[.82,1.9],[.55,2.45],[.24,2.8],[.08,3.1]];
 for(let i=1;i<line.length;i++)row(r*line[i-1][0],h1+line[i-1][1],r*line[i][0],h1+line[i][1],13,hqCopper,i%2?1:.94);
 for(let j=0;j<n;j++)for(let i=1;i<line.length-1;i++)leafKnob(g(j,r*line[i][0]+.05,h1+line[i][1]),spire?.17:.1,hqCopper);
 const top=h1+line.at(-1)[1],tip=(R,a,Q,b)=>row(R,a,Q,b,13,hqCopper,.8);tip(.07,top-.1,.2,top+.2);tip(.2,top+.2,.05,top+.5);tip(.05,top+.5,.012,top+(spire?2.3:1.5))
}
// Slate slopes on both sides of a ridge that turns corners. Each point is [d, u, half width].
function hqRoof(W,y,line,h,pitch,skin=16,c=hqBrick){
 const n=line.length,row=line.map((p,i)=>{
  const a=line[Math.max(0,i-1)],b=line[Math.min(n-1,i+1)],u1=[p[0]-a[0],p[1]-a[1]],u2=[b[0]-p[0],b[1]-p[1]],N=v=>{const l=Math.hypot(...v);return l?[-v[1]/l,v[0]/l]:null},A=N(u1)||N(u2),B=N(u2)||A,k=1+A[0]*B[0]+A[1]*B[1],m=[(A[0]+B[0])/k,(A[1]+B[1])/k];
  const at=(s,e)=>{const q=W(p[0]+m[0]*s*p[2],p[1]+m[1]*s*p[2]);return [q[0],y+h+e,q[1]]};return [at(-1,0),at(0,p[2]*pitch),at(1,0)]
 });
 for(let i=1;i<n;i++)for(const [a,b,k] of [[0,1,1],[2,1,.86]]){const A=row[i-1],B=row[i],L=Math.hypot(B[1][0]-A[1][0],B[1][2]-A[1][2]);quad(A[a],B[a],B[b],A[b],2,shade([1.38,1.48,1.56],k),L/6,1.4)}
 for(const r of [row[0],row[n-1]])quad(r[0],r[2],r[1],r[1],skin,c,2,1)
}
function hqStack(W,y,d,u,h,v,ang){
 const [x,z]=W(d,u);cube(x,y+h,z,2.1,1.15,v,16,hqBrick,ang);cube(x,y+h+v,z,2.36,1.4,.26,13,paleStone,ang);
 for(let i=-1;i<2;i++)cube(x+i*.65*Math.cos(ang),y+h+v+.26,z+i*.65*Math.sin(ang),.42,.42,.62,13,[.60,.40,.29],ang)
}
// Swensen Tower: brick with limestone, 14 floors, four window strips on each side.
function swensenTower(o){
 const {p}=o,grade=buildingPad(p),y=grade.pad;o.h=hqTop;group(...center(p));
 const mid=center(p),strips=[-3.1,-1.25,1.25,3.1],dull=[.66,.55,.45];
 const wall=(f,x0,x1,h0,h1,z)=>f.face((x0+x1)/2,h0,x1-x0,h1-h0,z,16,hqBrick,(x1-x0)/2.15,(h1-h0)/2.52);
 for(let i=0;i<4;i++){
  let a=p[i],b=p[(i+1)%4],f=landmarkFace(a,b,y);const s=f.pt(f.len/2,0,3);if(dist([s[0],s[2]],mid)<f.len/2)f=landmarkFace(b,a,y);
  const L=f.len,c=L/2,half=4.1;
  // Limestone foot with mullioned windows.
  f.face(c,grade.base-y,L,7.4-grade.base+y,0,15,[1.3,1.2,1.02],L/4,2);dripMold(f,-.05,L+.05,7.2,0,.3,.36);dressedBlock(f,c,-.3,L+.1,1,0,.16,wornStone,.08);
  for(const e of [-1,1]){hqWindow(f,c+e*2.2,1.5,3,2.1,4,{round:true,bar:0});hqWindow(f,c+e*2.2,4.4,3,2,4,{bar:.6})}
  // Corner masses. Each lift stands back from the one below and ends in a sloped course.
  const lifts=[[7.4,18.9,0],[18.9,31.4,.28],[31.4,43.4,.58],[43.4,46.6,.95]];
  for(const e of [0,1]){
   const X=q=>e?L-q:q;
   for(const [h0,h1,t] of lifts){
    const l=Math.min(X(t),X(c-half)),r=Math.max(X(t),X(c-half));wall(f,l,r,h0,h1,-t);
    quad(f.pt(X(c-half),h0,-t),f.pt(X(c-half),h1,-t),f.pt(X(c-half),h1,-1.3),f.pt(X(c-half),h0,-1.3),16,shade(hqBrick,f.light*(e?.7:.86)),.3,(h1-h0)/2.52);
    quad(f.pt(l,h1,-t),f.pt(r,h1,-t),f.pt(r,h1+.7,-t-.4),f.pt(l,h1+.7,-t-.4),13,shade(paleStone,f.light*1.1));dripMold(f,l,r,h1-.22,-t-.02,.14,.24);
    // Thin courses, and long and short stones up the edges.
    for(let h=h0+1.7,k=0;h<h1-1;h+=2.05,k++){if(k%3===1)f.block((l+r)/2,h,r-l,.13,-t-.02,.06,dull);f.block(X(t+(k%2?.22:.36)),h+.75,k%2?.44:.72,.32,-t-.02,.045,dull);if(k%2)f.block(X(c-half-.2),h+.4,.4,.3,-t-.02,.045,dull)}
   }
   // Niches at the setbacks.
   for(const [h,t,v] of [[19.6,.28,1.5],[32.1,.58,1.45]]){if(h<30)canopiedFigure(f,X(1.65),h+.75,-t,v,i*3+e);else crocketPinnacle(f.pt(X(1.65),h+.5,-t+.2),i*PI/2,.5,1.5,1.2,paleStone,2);stoneRib(f,[[X(1.65)-.62,h+2.6],[X(1.65),h+3.9],[X(1.65)+.62,h+2.6]],.15,-t-.02,.18,paleStone)}
   crocketPinnacle(f.pt(X(1.9),46.5,-1.25),i*PI/2,.8,1.9,1.3,paleStone,2)
  }
  // Window strips in three tiers, behind the line of the piers.
  for(const [h0,h1,sill,spring,rows] of [[7.4,13.2,8.2,11.6,1],[13.2,18.9,14.1,17.4,1],[18.9,31.4,19.7,29.7,3],[31.4,43.4,32.2,41.8,3]]){
   const z=-.85;
   strips.forEach((q,j)=>{
    const l=c+[-half,-2.18,0,2.18][j],r=c+[-2.18,0,2.18,half][j],w=1.2;
    archedWall(f,l,r,h0,h1,c+q,w,sill,spring,z,16,hqBrick,.32,.8);
    f.face(c+q,sill,w,spring+.95-sill,z-.3,22,[.5,.5,.52],.8,rows);
    for(let k=1;k<rows;k++){const h=sill+(spring+.7-sill)*k/rows;f.block(c+q,h-.42,w,.84,z-.3,.14,paleStone);stoneRib(f,pointedArch(c+q,.8,h-.25,.8,3),.09,z-.17,.05,wornStone)}
    for(const e of [-.02,.02])f.block(c+q+e*9,sill,.045,spring+.8-sill,z-.3,.05,[.10,.105,.11])
   });
   dripMold(f,c-half,c+half,h0+.1,z,.3,.3)
  }
  // Piers between the strips, with stone tabernacles where they end.
  for(const q of [-2.18,0,2.18]){
   const w=q?.56:.86;
   for(const [h0,h1,d] of [[7.4,18.9,.7],[18.9,31.4,.55],[31.4,44.2,.42]]){
    f.block(c+q,h0,w,h1-h0,-.87,d,hqBrick,16);f.block(c+q,h1-.1,w+.12,.24,-.87,d+.09,paleStone);
    for(let h=h0+.9,k=0;h<h1-1.6;h+=2.1,k++)f.block(c+q+(k%2?.1:-.1),h,w*.6,.3,-.87,d+.035,dull);
    if(h1<40){const z=d-.87;dressedBlock(f,c+q,h1-1.9,w+.06,1.8,z-.05,.14,paleStone,.05);stoneRib(f,[[c+q-w/2-.06,h1-.3],[c+q,h1+.75],[c+q+w/2+.06,h1-.3]],.13,z,.15,paleStone);leafKnob(f.pt(c+q,h1+.9,z+.08),.15,paleStone)}
   }
   crocketPinnacle(f.pt(c+q,44.1,-.72),i*PI/2,q?.5:.62,4.4,1.5,paleStone,2)
  }
  // Crown: a checkerboard of brick and limestone under an open parapet.
  wall(f,c-half,c+half,43.4,47.6,-.95);
  for(let k=0;k<8;k++)for(let j=0;j<20;j++)if((j+k)%2===0)f.face(c-half+.2+(j+.5)*.39,43.9+k*.42,.36,.38,-.925,13,j%3?paleStone:wornStone);
  dripMold(f,.9,L-.9,47.3,-.98,.36,.36);piercedParapet(f,1.3,L-1.3,47.6,-1.1,1.6,12,paleStone);
  for(const e of [1,L-1])quad(f.pt(e,46.6,-.95),f.pt(e,47.6,-.95),f.pt(e,47.6,-1.6),f.pt(e,46.6,-1.6),16,hqBrick)
 }
 roof([p.map(q=>[mid[0]+(q[0]-mid[0])*.84,mid[1]+(q[1]-mid[1])*.84])],y+47.5,13,[.30,.33,.34]);
 // Copper spire with leaves up its edges.
 const ang=Math.atan2(p[1][1]-p[0][1],p[1][0]-p[0][0]),g=(j,r,h)=>{const a=ang+PI/8+j*PI/4;return [mid[0]+r*Math.cos(a),y+h,mid[1]+r*Math.sin(a)]},line=[[4.5,47.4],[4.2,48.6],[2.75,51.6],[1.35,54.6],[.16,57.2],[.3,57.6],[.07,58],[.012,61]];
 for(let i=1;i<line.length;i++)for(let j=0;j<8;j++)quad(g(j,...line[i-1]),g(j+1,...line[i-1]),g(j+1,...line[i]),g(j,...line[i]),13,shade(hqCopper,(.84+.2*Math.sin(j*PI/4+.7))*(i%2?1:.95)));
 for(let j=0;j<8;j++)for(let k=0;k<9;k++){const t=k/9;leafKnob(g(j,4.25*(1-t)**1.05+.2,48.4+8.6*t),.27-.12*t,hqCopper)}
 for(let k=1;k<9;k++)for(let j=0;j<8;j++){const t=k/9,r=4.2*(1-t)**1.05+.03,h=48.4+8.6*t;quad(g(j,r,h),g(j+1,r,h),g(j+1,r-.02,h+.09),g(j,r-.02,h+.09),13,shade(hqCopper,.68))}
}
// Walls, copings, arcades and gables that HQ and the Law School share. low is the foot of the walls.
function hqKit(low){
 const stone=(f,x0,x1,h0,h1,z=0)=>{f.face((x0+x1)/2,h0,x1-x0,h1-h0,z,15,hqStone,(x1-x0)/4,(h1-h0)/4);hqMottle(f,x0,x1,Math.max(h0,0),h1,z+.02,x0+h1)};
 const brick=(f,x0,x1,h0,h1,z=0)=>f.face((x0+x1)/2,h0,x1-x0,h1-h0,z,16,hqBrick,(x1-x0)/2.15,(h1-h0)/2.52);
 const cope=(f,x0,x1,h)=>{dripMold(f,x0,x1,h-.62,0,.24,.3);f.block((x0+x1)/2,h-.02,x1-x0,.2,-.4,.62,paleStone)};
 // One bay of the ground-floor arcade: a wide pointed arch with a window set back in it.
 const arcade=(f,x0,x1,x,w,skin,c,top=5)=>{
  const rise=archRise(w,.62),spring=4.1-rise;archedWall(f,x0,x1,low,top,x,w,.9,spring,0,skin,c,.55,.62);
  const line=pointedArch(x,w,spring,.62);for(let i=1;i<line.length;i++){const [a,b]=line[i-1],[q,r]=line[i];quad(f.pt(a,.9,-.45),f.pt(q,.9,-.45),f.pt(q,r,-.45),f.pt(a,b,-.45),21,shade(white,f.light*.9),(q-a)/w,1)}
  for(const m of [-.25,0,.25])f.block(x+m*w,.9,.12,spring+rise*(m?.72:.96)-.9,-.45,.14,paleStone);f.block(x,spring-.1,w,.12,-.45,.13,paleStone)
 };
 const gable=(f,x,w,h=hqEave,skin=16,c=hqBrick)=>{
  const r=w*.62;quad(f.pt(x-w/2,h,.02),f.pt(x+w/2,h,.02),f.pt(x,h+r,.02),f.pt(x,h+r,.02),skin,shade(c,f.light),w/2.15,r/2.52);
  for(let j=0;j<5;j++)for(let i=-6;i<=6;i++){const u=i*.42,v=.3+j*.42;if((i+j)%2===0&&Math.abs(i)>1&&Math.abs(u)<w/2-v/1.24-.5)f.face(x+u,h+v,.38,.38,.045,13,paleStone)}
  hqLancet(f,x,h+.4,.8,h+1.7,.03,1);stoneRib(f,[[x-w/2-.1,h-.1],[x,h+r+.1],[x+w/2+.1,h-.1]],.3,-.15,.42,paleStone);leafKnob(f.pt(x,h+r+.42,.1),.24,paleStone);
  for(const s of [-1,1])quad(f.pt(x+s*w/2,h,0),f.pt(x,h+r,0),f.pt(x,h+r,-5.5),f.pt(x+s*w/2,h,-1),2,[1.38,1.48,1.56],1,1)
 };
 return {stone,brick,cope,arcade,gable}
}
function hqBuilding(o){
 if(o.name==='Swensen Tower'&&o.p.length===4){swensenTower(o);return true}
 if(o.name!=='Humanities Quadrangle'||o.p.length!==25||o.holes?.length!==2)return false;
 const {p,holes}=o,grade=buildingPad(p),y=grade.pad,low=grade.base-y,A=p[3],l=dist(A,p[4]),e=[(p[4][0]-A[0])/l,(p[4][1]-A[1])/l];
 // The map's u axis: in from the street.
 const W=(d,u)=>[A[0]+e[0]*d+e[1]*u,A[1]+e[1]*d-e[0]*u],D=([x,z])=>[(x-A[0])*e[0]+(z-A[1])*e[1],(x-A[0])*e[1]-(z-A[1])*e[0]],fr=(a,b,c,d)=>landmarkFace(W(a,b),W(c,d),y),ang=Math.atan2(e[1],e[0]);
 hqPlan={A,e};o.h=hqEave;group(...center(p));
 const {stone,brick,cope,arcade,gable}=hqKit(low);
 // ---- York Street, left block ----
 {
  const [a,b]=[D(p[1]),D(p[2])],f=fr(...a,...b),L=f.len,c=L-6.6,w=c/4;
  for(let i=0;i<4;i++){
   const x=(i+.5)*w;arcade(f,i*w,(i+1)*w,x,3,15,hqStone,5.1);hqMottle(f,i*w,x-1.75,0,5,.02,i);hqMottle(f,x+1.75,(i+1)*w,0,5,.02,i+9);
   hqWindow(f,x,6.2,2.6,2.9,3,{bar:.62});hqWindow(f,x,10.2,2.35,1.55,3,{round:true,bar:0});
   if(i%2)for(const m of [-.3,.3])hqLancet(f,x+m,12.3,.26,12.5,0,0);
   // Sloped buttresses between the arches.
   dressedBlock(f,i*w+.05,low,.8,3.9-low,0,.95,shade(hqStone,.58),.07);quad(f.pt(i*w-.35,3.9,.95),f.pt(i*w+.45,3.9,.95),f.pt(i*w+.45,5.1,0),f.pt(i*w-.35,5.1,0),13,shade(paleStone,f.light));for(const m of [-.35,.45])quad(f.pt(i*w+m,3.9,.95),f.pt(i*w+m,5.1,0),f.pt(i*w+m,3.9,0),f.pt(i*w+m,3.9,0),13,shade(wornStone,.75))
  }
  stone(f,0,c,5.1,hqEave);dripMold(f,0,c,5,0,.2,.28);dripMold(f,0,c,9.7,0,.13,.2);dripMold(f,0,c,11.95,0,.16,.22);cope(f,0,c,hqEave);
  // Corner block with one tall traceried window.
  stone(f,c,L,low,15.4);const x=c+2.5;hqWindow(f,x,1.3,1.5,1.7,2,{round:true,bar:0});
  stoneRib(f,[[x-.98,5.4],...pointedArch(x,1.96,11.2,1),[x+.98,5.4]],.3,0,.2,paleStone);windowTracery(f,x,1.7,5.5,11.2,.13,{glass:1,bars:[7.4,9.3],g:.12});
  for(const u of [c+.1,L-.35])for(let k=0;k<16;k++)f.block(u,.4+k*.92,k%2?.5:.8,.44,0,.05,k%3?wornStone:paleStone);
  cope(f,c,L,15.4);dripMold(f,c,L,4.7,0,.2,.28);
  const g=fr(...W2(c,f),...W2(c,f,9));function W2(x,f,back=0){const q=f.pt(x,0,-back);return D([q[0],q[2]])}
  // The corner block stands above the roofs behind it.
  const n1=W2(c,f),n2=W2(c,f,12),r=fr(...n2,...n1);r.face(6,hqEave,12,2.2,0,15,hqStone,3,.6);r.block(6,15.38,12,.2,-.4,.6,paleStone);
  const k1=W2(L,f,12.4),bk=fr(...k1,...n2);bk.face(bk.len/2,hqEave,bk.len,2.2,0,15,hqStone,1.6,.6);
  roof([[W(...n1),W(...b),W(...k1),W(...n2)]],y+15.36,13,[.34,.36,.37]);
  hqTurret(W(b[0]-1.75,b[1]+1.85),y,1.75,15.2,16.9,false);
  // Its side, along the entrance court.
  const s=fr(b[0],b[1],.1,9.9),S=s.len;stone(s,0,S,low,15.4);cope(s,0,S,15.4);dripMold(s,0,7.5,4.7,0,.2,.28);
  hqLancet(s,2.6,6,1.15,10.6,0,4);hqLancet(s,5,6,1.15,10.6,0,4);hqWindow(s,2.5,1.4,1.3,1.6,2,{round:true,bar:0});hqWindow(s,5.2,1.4,1.3,1.6,2,{round:true,bar:0});for(const q of [8.2,10.4])hqLancet(s,q,9.6,.8,12.4,0,2)
 }
 // ---- The tall hall right of the entrance court ----
 {
  const f=fr(16.4,0,30.8,0),L=f.len;stone(f,0,L,low,hqHall);
  // Four tall windows in one field of limestone.
  f.face(8.4,5.7,7.9,10.6,.028,15,[1.3,1.2,1.02],2,2.6);for(let i=0;i<4;i++)hqLancet(f,8.4+(i-1.5)*1.95,6.1,1,14.3,.03,5);
  for(const x of [2.4,5.2,8.4,11.6])for(const m of [-.42,.42])hqLancet(f,x+m,1.5,.55,3.1,0,1);
  dripMold(f,0,L,4.75,0,.22,.3);dripMold(f,0,L,16.05,0,.16,.24);
  const crown=(g,x0,x1)=>{for(let x=x0+.55;x<x1-.4;x+=.62){g.block(x,16.6,.17,.85,0,.1,paleStone);if(Math.round(x/.62)%4)g.face(x+.31,16.6,.4,.75,.03,13,[.13,.12,.11])}cope(g,x0,x1,hqHall)};
  crown(f,3.6,L);
  for(const u of [.35,L-.35])for(let k=0;k<19;k++)f.block(u,.4+k*.92,k%2?.5:.8,.44,0,.05,k%3?wornStone:paleStone);
  const s=fr(16.4,12.4,16.4,0);stone(s,0,12.4,hqLink,hqHall);stone(s,7.4,12.4,low,hqLink);crown(s,0,9);for(let i=0;i<4;i++)hqLancet(s,2+i*2.2,9.2,.95,14.3,0,3);for(const m of [8.6,9.5])hqLancet(s,m,1.5,.55,3.1,0,1);dripMold(s,7.4,12.4,4.75,0,.22,.3);
  const r=fr(30.8,0,30.8,12.7);r.face(6.35,hqEave,12.7,5,0,15,hqStone,3,1.3);cope(r,0,12.7,hqHall);
  const b=fr(30.8,12.7,16.4,11.6);brick(b,0,b.len,hqEave,hqHall);cope(b,0,b.len,hqHall);
  roof([[W(16.4,0),W(30.8,0),W(30.8,12.7),W(16.4,11.6)]],y+hqHall-.1,13,[.34,.36,.37]);
  hqTurret(W(18.35,1.95),y,1.95,17.8,20.6,true);for(const [d,u] of [[30.4,.4],[30.4,12.2]]){const q=W(d,u);crocketPinnacle([q[0],y+hqHall,q[1]],ang,.55,.7,1.3,paleStone,2)}
 }
 // ---- The wing that runs on along York Street ----
 {
  const f=fr(30.8,0,75.2,0),L=f.len,n=10,w=L/n;
  for(let i=0;i<n;i++){const x=(i+.5)*w;arcade(f,i*w,(i+1)*w,x,3,15,hqStone,5.1);hqMottle(f,i*w,x-1.75,0,5,.02,i+20);hqMottle(f,x+1.75,(i+1)*w,0,5,.02,i+40);hqWindow(f,x,6.2,2.6,2.9,3,{bar:.62});hqWindow(f,x,10.2,2.35,1.55,3,{round:true,bar:0});if(i)f.pier(i*w,low,5-low,.5,.5)}
  stone(f,0,L,5.1,hqEave);dripMold(f,0,L,5,0,.2,.28);dripMold(f,0,L,9.7,0,.13,.2);dripMold(f,0,L,11.95,0,.16,.22);cope(f,0,L,hqEave)
 }
 // ---- The low link: three arches, and a walk through the right-hand one ----
 {
  const f=fr(.1,5,16.4,5),L=f.len,X=hqArch.map(c=>c-.1),w=3.7,spring=2.5,bound=[0,X[0]+2.45,X[1]+2.45,L],limestone=[1.52,1.43,1.24];
  X.forEach((x,i)=>{archedWall(f,bound[i],bound[i+1],low,5.5,x,w,-.4,spring,0,15,limestone,.8,.62);
   for(const o of [.34,.6])stoneRib(f,[[x-w/2-o,o>.5?spring:low],...pointedArch(x,w+2*o,spring,.62),[x+w/2+o,o>.5?spring:low]],.12,0,o>.5?.2:.1,o>.5?paleStone:wornStone)});
  for(const x of [bound[1],bound[2]]){dressedBlock(f,x,low,.5,4.6-low,0,.42,paleStone,.06);crocketPinnacle(f.pt(x,4.5,.2),ang,.36,.7,1.1,paleStone,3)}
  // Twelve small carved heads, six on each side of the middle arch.
  const head=(x,h,z,s,k)=>{const ring=(a,r,q)=>Array.from({length:8},(_,j)=>f.pt(x+r*s*Math.cos(j*PI/4),h+a*s,z+s*(q+.9*r*Math.sin(j*PI/4))));smoothRows([ring(-1,0,.5),ring(-.75,.5,.5),ring(-.2,.72,.5),ring(.35,.78,.45),ring(.8,.55,.35),ring(1.05,0,.3)],shade(paleStone,k%2?.95:1.08),chiseled);f.block(x,h-.25*s,.22*s,.42*s,z+1.05*s,.28*s,paleStone);f.block(x,h+.28*s,1.1*s,.14*s,z+.95*s,.22*s,shade(paleStone,.7))};
  const arc=pointedArch(X[1],w+.95,spring,.62,7);[1,2,3,4,5,6,8,9,10,11,12,13].forEach((j,k)=>head(...arc[j],.03,.17,k));
  f.face(L/2,5.5,L,2.1,0,15,limestone,4,.5);dripMold(f,0,L,5.45,0,.2,.26);for(let i=0;i<34;i++)f.block(.4+i*(L-.8)/33,5.78,.05,.2,0,.04,wornStone);
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)hqLancet(f,L*(i+.5)/4+(j-1)*.78,6.2,.5,6.85,0,0);
  // Copper gutter and pale metal roof.
  f.block(L/2,7.45,L,.26,0,.42,hqCopper);for(let i=0;i<20;i++)leafKnob(f.pt((i+.5)*L/20,7.8,.4),.12,hqCopper);
  const R=(d,u,h)=>{const q=W(d,u);return [q[0],y+h,q[1]]},metal=[.60,.65,.64];quad(R(.1,4.65,7.7),R(16.4,4.65,7.7),R(16.4,8.3,9.1),R(.1,8.3,9.1),13,metal);quad(R(.1,11.7,7.7),R(16.4,11.7,7.7),R(16.4,8.3,9.1),R(.1,8.3,9.1),13,shade(metal,.85));
  for(let i=1;i<24;i++){const d=.1+16.3*i/24;for(const [u0,u1] of [[4.65,8.3],[11.7,8.3]])quad(R(d-.03,u0,7.74),R(d+.03,u0,7.74),R(d+.03,u1,9.15),R(d-.03,u1,9.15),13,shade(metal,.72))}
  roof([[W(2.2,11),W(11.4,11),W(11.3,15.7),W(2.2,15.7)]],y+hqLink,13,[.34,.36,.37]);
  // The porch behind the arches, with a brick vault, lanterns and glazed oak doors.
  const wall=fr(.1,7.6,16.4,7.6),red=[.60,.36,.27],wd=hqArch[2]-.1;for(const [a,b] of [[0,wd-1.45],[wd+1.45,L]])wall.face((a+b)/2,low,b-a,5.6-low,0,15,shade(limestone,.75),(b-a)/4,1.4);wall.face(wd,3.9,2.9,1.7,0,15,shade(limestone,.75),.7,.4);
  quad(R(.1,5.8,5.1),R(16.4,5.8,5.1),R(16.4,7.6,5.1),R(.1,7.6,5.1),16,shade(hqBrick,.62),7,.8);
  for(const [d,i] of [[.12,0],[16.38,1]])quad(R(d,5.8,low),R(d,7.6,low),R(d,7.6,5.1),R(d,5.8,5.1),15,shade(limestone,.55),.5,1.2);
  for(const x of X.slice(0,2)){
   const sp=2.35,line=pointedArch(x,3.2,sp,.62);stoneRib(wall,[[x-1.6,low],...line,[x+1.6,low]],.22,0,.16,paleStone);
   for(let i=1;i<line.length;i++){const [a,b]=line[i-1],[q,r]=line[i];quad(wall.pt(a,low,.03),wall.pt(q,low,.03),wall.pt(q,r,.03),wall.pt(a,b,.03),13,shade(hqDoor,.8))}
   for(const m of [-1.15,-.39,.39,1.15]){wall.face(x+m,.75,.5,1.4,.05,21);wall.face(x+m,2.45,.5,Math.abs(m)>1?.65:1.3,.05,21);wall.block(x+m,.05,.56,.5,.03,.05,shade(hqDoor,1.15))}
   for(const m of [-1.53,-.77,0,.77,1.53])wall.block(x+m,low,.1,(Math.abs(m)>1.4?2.5:3.6)-low,.03,.09,hqDoor);wall.block(x,2.22,3.1,.14,.03,.1,hqDoor);for(const m of [-.1,.1])wall.block(x+m,.95,.04,.6,.1,.08,[.80,.62,.28])
  }
  // The walk through to the main court.
  const c=hqArch[2],end=11.45;for(const [d,k] of [[c-1.45,.62],[c+1.45,.8]])quad(R(d,7.6,low),R(d,end,low),R(d,end,3.9),R(d,7.6,3.9),16,shade(hqBrick,k),1.8,1.7);quad(R(c-1.45,7.6,3.9),R(c+1.45,7.6,3.9),R(c+1.45,end,3.9),R(c-1.45,end,3.9),16,shade(hqBrick,.5),1.3,1.8);
  stoneRib(wall,[[wd-1.5,low],[wd-1.5,2.6],[wd-1.1,3.5],[wd,3.95],[wd+1.1,3.5],[wd+1.5,2.6],[wd+1.5,low]],.24,0,.14,paleStone);
  for(const x of [bound[1],bound[2]])wallLantern(wall,x,2.5,0,.9);wallLantern(f,.5,3.1,.02,.9);wallLantern(f,L-.5,3.1,.02,.9);
  // Paving over the gentle slope of the entrance court.
  const Q=(d,u)=>{const q=W(d,u);return [q[0],ground(...q)+.045,q[1]]},ps=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n),lay=(ds,us)=>{for(let i=1;i<ds.length;i++)for(let j=1;j<us.length;j++)quad(Q(ds[i-1],us[j-1]),Q(ds[i],us[j-1]),Q(ds[i],us[j]),Q(ds[i-1],us[j]),13,shade([.60,.575,.52],.94+.09*((i*7+j*5)%4)/3))};
  lay(ps(.1,16.4,13),ps(-2.4,7.6,8));lay(ps(c-1.45,c+1.45,2),ps(7.6,12.4,4));
  // Court side of the link.
  const back=(g,x0,x1)=>{brick(g,x0,x1,low,hqLink);g.block((x0+x1)/2,hqLink-.15,x1-x0,.26,0,.3,hqCopper)};
  const g=fr(16.4,11.6,11.4,11.2),m=g.len-(c-11.4);g.face((m-1.45)/2,low,m-1.45,hqLink-low,0,16,hqBrick,1,3);g.face((m+1.45+g.len)/2,low,g.len-m-1.45,hqLink-low,0,16,hqBrick,.2,3);g.face(m,3.9,2.9,hqLink-3.9,0,16,hqBrick,1.3,1.5);g.block(g.len/2,hqLink-.15,g.len,.26,0,.3,hqCopper);
  stoneRib(g,[[m-1.55,low],[m-1.55,2.6],[m-1.1,3.5],[m,4],[m+1.1,3.5],[m+1.55,2.6],[m+1.55,low]],.3,0,.2,paleStone);hqWindow(g,m,5,2.3,1.4,3,{round:true,bar:0});wallLantern(g,m-2,2.6,0,.85);
  const t=fr(11.4,11.2,11.2,15.6);back(t,0,t.len);hqWindow(t,2.2,1.3,2.4,2,3);hqWindow(t,2.2,4.6,2.4,1.6,3,{round:true,bar:0});const t2=fr(2.2,15.6,2.4,9.9);back(t2,0,t2.len);hqWindow(t2,2.8,1.3,2.8,2,3);hqWindow(t2,2.8,4.6,2.8,1.6,3,{round:true,bar:0})
 }
 // ---- Courts and the other sides ----
 const solid=q=>inside(q,p)&&!holes.some(h=>inside(q,h));
 const oriel=(f,x)=>{
  const w=2.9,z=.75,k=.7,b=w/2-k;f.block(x,5.55,w+.1,.3,0,z+.08,paleStone);f.block(x,12.35,w+.16,.26,0,z+.12,paleStone);
  const at=[[x-w/2,0],[x-b,z],[x+b,z],[x+w/2,0]];
  for(let i=0;i<3;i++){const [a,b2]=[at[i],at[i+1]],q=f.pt(a[0],0,a[1]),r=f.pt(b2[0],0,b2[1]),g=landmarkFace([q[0],q[2]],[r[0],r[2]],y),L=g.len;g.face(L/2,5.8,L,6.6,0,15,[1.3,1.2,1.02],L/4,1.6);for(const h of [6.4,9.6])hqWindow(g,L/2,h,L-.34,2.1,i===1?3:1,{round:h>9,bar:h>9?0:.62});for(const u of [.2,.5,.8])g.block(L*u,8.72,.07,.66,0,.05,wornStone);
   const s=f.pt(x+(a[0]-x)*.4,4.5,.02),t=f.pt(x+(b2[0]-x)*.4,4.5,.02);quad(s,t,g.pt(L,5.6,0),g.pt(0,5.6,0),13,shade(wornStone,.66+.1*i))}
 };
 const range=(a,b,court,seed)=>{
  let f=landmarkFace(a,b,y);const s=f.pt(f.len/2,0,.4);if(solid([s[0],s[2]]))f=landmarkFace(b,a,y);
  const L=f.len;if(L<.05)return;const n=Math.floor(L/4.1),w=L/Math.max(1,n);
  if(L<3.6){brick(f,0,L,low,hqEave);cope(f,0,L,hqEave);return}
  if(court&&L>8)for(let i=0;i<n;i++)arcade(f,i*w,(i+1)*w,(i+.5)*w,2.9,16,hqBrick);else{brick(f,0,L,low,5);for(let i=0;i<n;i++)hqWindow(f,(i+.5)*w,1.4,2.1,2.2,3)}
  brick(f,0,L,5,hqEave);dripMold(f,0,L,4.95,0,.18,.26);cope(f,0,L,hqEave);
  const mid=n>>1;
  for(let i=0;i<n;i++){
   const x=(i+.5)*w;if(court&&L>14&&i!==mid&&(i+seed)%3===1){oriel(f,x);continue}
   hqWindow(f,x,5.9,2.1,1.9,3);hqWindow(f,x,8.8,2.1,1.8,3);for(const m of [-.52,.52])hqLancet(f,x+m,11.35,.55,11.95,0,0)
  }
  if(court&&L>14){gable(f,(mid+.5)*w,4.4);for(let i=1;i<n;i+=3)wallLantern(f,i*w,2.8,0,.85)}
 };
 for(let i=0;i<p.length;i++)if(![1,2,3].includes(i))range(p[i],p[(i+1)%p.length],false,i);
 holes.forEach((h,k)=>h.forEach((q,i)=>{
  const a=q,b=h[(i+1)%h.length],[d0,u0]=D(a),[d1,u1]=D(b),near=(v,w)=>Math.abs(v-w)<1;
  // These stretches stand inside the tower, or belong to the low link.
  if(k===0&&near(d0,2.4)&&near(u0,9.9)||k===1&&(near(d0,13.8)&&near(u0,27.5)||near(d0,10.8)&&near(u0,25.8)))return;
  range(k===1&&near(d0,11.4)?W(16.4,11.6):a,b,true,i+k)
 }));
 const cut=[[0,0],[16.4,0],[16.4,11.6],[11.4,11.2],[11.2,15.6],[2.2,15.6],[2.4,9.9],[.1,9.9]].map(q=>W(...q));
 roof([...[p,...holes],cut],y+hqEave-.12,13,[.33,.36,.38]);
 hqRoof(W,y,[[-7.2,3.5,5],[-18.4,3.4,5],[-19.3,34.2,5],[-2.6,34.2,4.4]],hqEave-.1,.82);
 hqRoof(W,y,[[31.2,7.4,6.4],[67.2,8.3,6.4],[71,47.5,5],[52,58.6,5],[32,60.8,5],[9.5,46.6,4]],hqEave-.1,.82);
 for(const [d,u,a] of [[-13,3.4,0],[-19,19,PI/2],[42,7.6,0],[55,8,0],[68.8,24,PI/2],[70.4,41,PI/2],[43,59.6,0],[21,54,.5]])hqStack(W,y,d,u,hqEave+1.8,5.4,ang-a);
 return true
}
