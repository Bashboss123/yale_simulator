// Two landmarks at the foot of Science Hill.
// Osborn Memorial Laboratories (Charles C. Haight, 1913), after photographs of its gateway and court:
// https://en.wikipedia.org/wiki/Osborn_Memorial_Laboratories
// Yale Peabody Museum (Charles Z. Klauder, 1925), after photographs of its corner on Whitney Avenue:
// https://en.wikipedia.org/wiki/Peabody_Museum_of_Natural_History and
// https://capitalprojects.yale.edu/node/264
// The outlines come from the campus map. Heights and the rhythm of the windows are estimates.
const brownStone=[1.1,.94,.87],brownTrim=[.62,.51,.45],museumBrick=[1.14,.98,.82],museumTrim=[.62,.49,.38],darkBronze=[.15,.135,.12],hillSlate=[1.3,1.42,1.45];
// Parts that stand outside or above the mapped outlines: round towers, and flat areas.
let hillRounds=[],hillFlats=[];
function hillHallHeight(x,z){
 if(!campusActive||x<395||x>680||z<-635||z>-495)return null;
 for(const [a,b,r,h] of hillRounds)if((x-a)**2+(z-b)**2<r*r)return h;
 for(const [q,h] of hillFlats)if(inside([x,z],q))return h;
 return null
}
// The wall from one point of a frame to another. It faces the same way as the frame.
const turnedFace=(f,y,x0,z0,x1,z1)=>{const a=f.pt(x0,0,z0),b=f.pt(x1,0,z1);return landmarkFace([a[0],a[2]],[b[0],b[2]],y)};
// The outside of side j of an eight-sided tower.
function octagonFace([x,z],y,r,ang,j){
 const g=k=>{const a=ang+PI/8+k*PI/4;return [x+r*Math.cos(a),z+r*Math.sin(a)]},a=g(j),b=g(j+1),f=landmarkFace(a,b,y),q=f.pt(f.len/2,0,1);
 return dist([q[0],q[2]],[x,z])<r*Math.cos(PI/8)?landmarkFace(b,a,y):f
}
// Deep glass behind an arch, with dark bars.
function deepGlass(f,x,w,sill,spring,z,sharp,posts,rows,c=darkBronze){
 const line=pointedArch(x,w,spring,sharp),top=q=>{for(let i=1;i<line.length;i++)if(q<=line[i][0])return line[i-1][1]+(line[i][1]-line[i-1][1])*(q-line[i-1][0])/Math.max(.001,line[i][0]-line[i-1][0]);return spring};
 for(let i=1;i<line.length;i++){const [a,b]=line[i-1],[p,q]=line[i];quad(f.pt(a,sill,z),f.pt(p,sill,z),f.pt(p,q,z),f.pt(a,b,z),21,shade(white,f.light*.85),(p-a)/w,1)}
 for(let i=1;i<posts;i++){const u=x-w/2+w*i/posts;f.block(u,sill,.12,top(u)-sill,z,.12,c)}
 for(let i=1;i<rows;i++)f.block(x,sill+(spring-sill)*i/rows,w,.13,z,.11,c)
}
// A battlement on a corbelled course.
function battlement(f,x0,x1,h,z,skin,c,trim,step=1.5){
 dripMold(f,x0,x1,h,z,.24,.34,trim);const L=x1-x0,n=Math.max(1,Math.round(L/step)),w=L/n;
 f.block((x0+x1)/2,h+.3,L,.75,z-.34,.44,c,skin);
 for(let i=0;i<n;i++){const x=x0+(i+.5)*w;f.block(x,h+1.05,w*.56,.72,z-.34,.44,c,skin);f.block(x,h+1.77,w*.66,.13,z-.4,.56,trim)}
}
// A gable with its own small roof, which meets the main slope behind it.
function hillGable(f,x,w,h,rise,pitch,skin,c,trim,lights=3){
 const T=q=>f.pt(x,h+rise,q),A=s=>f.pt(x+s*w/2,h,0);
 quad(f.pt(x-w/2,h,.03),f.pt(x+w/2,h,.03),f.pt(x,h+rise,.03),f.pt(x,h+rise,.03),skin,shade(c,f.light),w/4,rise/4);
 for(const s of [-1,1])quad(A(s),T(0),T(-rise/pitch),A(s),2,hillSlate,1.3,1);
 stoneRib(f,[[x-w/2-.15,h-.12],[x,h+rise+.14],[x+w/2+.15,h-.12]],.34,-.2,.5,trim);
 for(const s of [-1,1])f.block(x+s*w/2,h-.5,.6,.6,0,.34,trim);
 if(lights)hqWindow(f,x,h+.45,Math.min(2.1,w*.34),Math.min(1.7,rise*.36),lights,{c:trim,bar:0,round:true});
 crocketPinnacle(f.pt(x,h+rise+.05,.05),0,.34,.25,.85,trim,1)
}
function osbornBuilding(o){
 if(o.name!=='Osborn Memorial Laboratories'||o.p.length!==21)return false;
 const p=o.p,grade=buildingPad(p),y=grade.pad,low=grade.base-y,F=scienceEdges(p,y),E=13,K=18,I=(a,b)=>[a,b],mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],skin=15,c=brownStone,t=brownTrim;
 o.h=E;group(...center(p));
 const wall=(f,x0,x1,h0,h1,z=0)=>{if(x1-x0>.01)f.face((x0+x1)/2,h0,x1-x0,h1-h0,z,skin,c,(x1-x0)/4,(h1-h0)/4)};
 const open=f=>{let a=null,b=null;for(let x=.02;x<f.len;x+=.04){const q=f.pt(x,0);if(passage(q[0],q[2])){a??=x;b=x}}return a===null?null:[a,b]};
 const wing=(i,{court=false,top=E,plain=false}={})=>{
  const f=F[i],L=f.len,n=Math.max(1,Math.round(L/4.3)),w=L/n,gap=open(f);
  if(gap){const x=(gap[0]+gap[1])/2,q=f.pt(x,0),r=ground(q[0],q[2])-y;archedWall(f,0,L,low,top,x,gap[1]-gap[0],r-.2,r+1.95,0,skin,c,.6,.5,t);stoneRib(f,pointedArch(x,gap[1]-gap[0]+.9,r+1.95,.5),.24,0,.24,t)}
  else wall(f,0,L,low,top);
  if(L>2.2){for(const h of [5.05,9.3])dripMold(f,0,L,h,0,.16,.24,t);dripMold(f,0,L,E-.42,0,.26,.34,t)}
  if(plain||L<2.2)return;
  for(let j=0;j<n;j++){
   const x=(j+.5)*w,q=f.pt(x,0,.6),g=ground(q[0],q[2])-y,free=!gap||x+1.6<gap[0]||x-1.6>gap[1],v=Math.min(2.5,w*.55),k=v>1.8?3:2;
   if(free){if(g<.35)f.face(x,g+.35,v*.8,.75,.04,21);if(g<2.6){const s=Math.max(1.9,g+.5);hqWindow(f,x,s,v,4.5-s,k,{c:t,bar:.66})}}
   if(court){hqWindow(f,x,5.75,v,2.0,k,{c:t,bar:0});const line=pointedArch(x,v,7.75,.5,4);for(let m=1;m<line.length;m++){const [a,b]=line[m-1],[d,e]=line[m];quad(f.pt(a,7.75,.05),f.pt(d,7.75,.05),f.pt(d,e,.05),f.pt(a,b,.05),18,white,.2,.3)}stoneRib(f,pointedArch(x,v+.3,7.75,.5,5),.3,0,.2,t)}
   else hqWindow(f,x,5.75,v,2.9,k,{c:t,bar:.64});
   hqWindow(f,x,10,v,1.95,k,{c:t,bar:0});
   if(j&&!court){f.block(j*w,low,.8,8.6-low,0,.62,c,skin);quad(f.pt(j*w-.4,8.6,.62),f.pt(j*w+.4,8.6,.62),f.pt(j*w+.4,9.6,.04),f.pt(j*w-.4,9.6,.04),13,shade(t,1.1));for(const s of [-.4,.4])quad(f.pt(j*w+s,8.6,0),f.pt(j*w+s,8.6,.62),f.pt(j*w+s,9.6,0),f.pt(j*w+s,9.6,0),13,shade(t,.7));f.block(j*w,4.6,.9,.2,0,.72,t)}
  }
  return f
 };
 for(let i=0;i<21;i++)if(i!==18)wing(i,{court:[6,10,11].includes(i),top:[7,8,9].includes(i)?K:E,plain:[1,2,3,4,17].includes(i)});
 // ---- The gate: towers on either side of a bay that rises over the arch ----
 const f=F[18],gap=open(f)||[f.len/2-1.75,f.len/2+1.75],m=(gap[0]+gap[1])/2,R=3.55,half=2.75,q0=f.pt(m,0),g0=ground(q0[0],q0[2])-y,top=20.4,ang=Math.atan2(f.pt(1,0)[2]-f.pt(0,0)[2],f.pt(1,0)[0]-f.pt(0,0)[0]);
 archedWall(f,m-half-.6,m+half+.6,low,top,m,gap[1]-gap[0],g0-.2,g0+1.95,.02,skin,c,1.1,.5,t);
 for(const [e,d,z] of [[.55,.2,.16],[.95,.22,.3],[1.4,.26,.44]])stoneRib(f,[[m-1.75-e/2,g0],...pointedArch(m,gap[1]-gap[0]+e,g0+1.95,.5),[m+1.75+e/2,g0]],d,0,z,t);
 {
  // Canted bay window: a tall lower stage, a shorter one over it, and a carved parapet.
  const w=1.95,x0=m-half+.1,x1=m+half-.1,Z=1.05,S=[turnedFace(f,y,x0,0,m-w,Z),turnedFace(f,y,m-w,Z,m+w,Z),turnedFace(f,y,m+w,Z,x1,0)];
  const slab=(h,a,b)=>quad(f.pt(x0,h,0),f.pt(x1,h,0),f.pt(m+w,h,Z),f.pt(m-w,h,Z),13,shade(t,a),b);slab(5.15,.4,1);slab(15.2,1,1);
  for(const x of [-1.7,-.55,.55,1.7]){f.block(m+x,4.55,.4,.62,0,.95,t);leafKnob(f.pt(m+x,4.5,.7),.2,t)}
  S.forEach((s,i)=>{const L=s.len,n=i===1?5:2;
   s.face(L/2,5.15,L,.95,0,13,t);s.face(L/2,6.1,L,3.9,0,21,shade(white,.8),L/1.6,2);s.face(L/2,10,L,1,0,skin,c,L/4,.25);s.face(L/2,11,L,2.4,0,21,shade(white,.8),L/1.6,1);s.face(L/2,13.4,L,1.8,0,skin,c,L/4,.4);
   for(let k=0;k<=n;k++){s.block(L*k/n,5.15,k%n?.13:.26,8.4,-.04,.17,t)}
   for(const h of [6,7.5,8.8,9.9,10.9,13.35])s.block(L/2,h,L,h===10.9||h===6?.2:.12,0,.13,t);
   for(let k=0;k<n;k++){const x=L*(k+.5)/n;stoneRib(s,pointedArch(x,L/n-.12,9.45,.8,2),.07,0,.09,t);stoneRib(s,pointedArch(x,L/n-.12,12.95,.8,2),.07,0,.09,t);stoneRib(s,[[x-.2,10.25],[x,10.7],[x+.2,10.25]],.06,0,.06,t);stoneRib(s,pointedArch(x,L/n-.16,14.3,.6,2),.07,0,.08,t)}
   dripMold(s,0,L,5.2,0,.2,.26,t);dripMold(s,0,L,13.6,0,.2,.26,t);s.block(L/2,15.1,L,.2,-.1,.24,t)});
  crocketPinnacle(f.pt(m,15.2,Z-.05),ang,.4,.4,.7,t,1);
  // Three lights, the shield and the battlement over the bay.
  hqWindow(f,m,16.1,3,1.7,3,{c:t,bar:0,round:true});dripMold(f,m-half,m+half,18.35,.02,.22,.3,t);
  dressedBlock(f,m,18.75,1.9,2.3,0,.3,t,.08);stoneRib(f,[[m-.55,20.6],[m-.55,19.7],[m,19],[m+.55,19.7],[m+.55,20.6],[m-.55,20.6]],.13,.28,.12,brownTrim);
  f.face(m,top,half*2+1.2,.02,0,13,t);battlement(f,m-half,m-1,top-.35,.02,skin,c,t,.9);battlement(f,m+1,m+half,top-.35,.02,skin,c,t,.9);f.block(m,21,2.2,.5,-.3,.65,t);
  const b=turnedFace(f,y,m+half+.6,-2.6,m-half-.6,-2.6);wall(b,0,b.len,K-1,top+.6);quad(f.pt(m-half-.6,top,0),f.pt(m+half+.6,top,0),f.pt(m+half+.6,top,-2.6),f.pt(m-half-.6,top,-2.6),13,[.34,.33,.32]);
  for(const s of [-1,1])wallLantern(f,m+s*2.35,2.1+g0,0,.95)
 }
 hillRounds=hillRounds.filter(r=>r[4]!=='o');
 const tower=([x,z],r,H,faces,wide)=>{
  hillRounds.push([x,z,r*.96,H,'o']);
  const lit=[[g0+2.4,1.2],[7.4,1.5],[12.2,1.4],[17.4,1.3],[22.6,1.5]];
  for(let j=0;j<8;j++){const s=octagonFace([x,z],y,r,ang,j),L=s.len;wall(s,0,L,low,H);
   for(const h of [5.05,9.6,15.9,H-6.4])if(h<H-2)dripMold(s,0,L,h,0,.15,.24,t);
   if(wide)lit.forEach(([h,v],k)=>{if((j+k)%2===0&&h<H-3){hqWindow(s,L/2,h+.6*(j%3),.62,v,1,{c:t,bar:0})}});
   for(let k=0;k<3;k++)s.block((k+.5)*L/3,H-.75,.3,.55,0,.26,t);battlement(s,0,L,H-.3,.22,skin,c,t,wide?1.42:1);}
  const g=k=>{const a=ang+PI/8+k*PI/4;return [x+r*Math.cos(a),z+r*Math.sin(a)]};roof([[0,1,2,3,4,5,6,7].map(g)],y+H,13,[.34,.33,.32])
 };
 for(const s of [-1,1]){const q=f.pt(m+s*(half+R*.93),0,-1.75);tower([q[0],q[2]],R,29.6,8,true)}
 {const [x,z]=mid(p[1],p[3]);tower([x,z],1.9,20.5,8,false)}
 // ---- Roofs ----
 const near=(i,j)=>{const a=F[i].pt(0,0);return dist([a[0],a[2]],p[j])<1};
 const inner=[near(18,18)?0:f.len,near(18,18)?f.len:0].map(x=>{const q=f.pt(x,0,-2.6);return [q[0],q[2]]}),G=[p[7],p[8],p[9],p[10],...inner];
 roof([p],y+E-.05,13,[.33,.33,.33]);roof([G],y+K-.1,13,[.34,.33,.32]);
 for(const [a,b] of [[inner[1],p[7]],[p[10],inner[0]],inner]){let s=landmarkFace(a,b,y);const q=s.pt(s.len/2,0,1);if(inside([q[0],q[2]],G))s=landmarkFace(b,a,y);wall(s,0,s.len,E-.1,K);battlement(s,0,s.len,K-.3,.02,skin,c,t,1.9)}
 for(const i of [7,8,9])battlement(F[i],0,F[i].len,K-.3,.02,skin,c,t,1.7);
 const P=.47,w1=mid(p[0],p[6]),w2=mid(p[20],p[7]),w3=[w2[0]+(w2[0]-w1[0])*.07,w2[1]+(w2[1]-w1[1])*.07],s1=mid(p[16],p[10]),pv=[p[14][0]+p[12][0]-p[13][0],p[14][1]+p[12][1]-p[13][1]],e1=mid(p[12],p[13]),e2=mid(p[14],pv),s2=mid(e1,e2),s0=[s1[0]-(s2[0]-s1[0])*.04,s1[1]-(s2[1]-s1[1])*.04];
 hqRoof(I,y,[[...w1,8.4],[...w3,10.4]],E,P,skin,c);hqRoof(I,y,[[...s0,8.7],[...s2,8.9]],E,P,skin,c);hqRoof(I,y,[[...e1,4.85],[...e2,4.85]],E,1,skin,c);
 // Gables beside the gate, at the ends of the wings and along the court.
 const put=(i,j,d,w,r,n)=>hillGable(F[i],near(i,j)?d:F[i].len-d,w,E,r,i===12||j===14?1:P,skin,c,t,n);
 put(20,20,6.6,8.6,4.7,3);put(20,0,5,7,3.7,3);put(14,15,6.4,8.6,4.7,3);put(14,14,4.85,9.7,4.85,3);put(12,12,4.85,9.7,4.85,3);
 const F6=F[6],n6=Math.round(F6.len/4.3),F10=F[10],n10=Math.round(F10.len/4.3);
 for(const k of [1,4])hillGable(F6,(k+.5)*F6.len/n6,4.2,E,2.9,P,skin,c,t,2);for(const k of [1,4,7])hillGable(F10,(k+.5)*F10.len/n10,4.2,E,2.9,P,skin,c,t,2);
 const stack=([a,b],[d,e],q,v)=>{const x=a+(d-a)*q,z=b+(e-b)*q,k=Math.atan2(e-b,d-a);cube(x,y+E+2.6,z,2.3,1.2,v,15,c,k);cube(x,y+E+2.6+v,z,2.6,1.45,.3,13,t,k);for(let i=-1;i<2;i++)cube(x+i*.7*Math.cos(k),y+E+2.9+v,z+i*.7*Math.sin(k),.5,.5,.8,13,t,k)};
 for(const q of [.18,.5,.8])stack(w1,w2,q,4.2);for(const q of [.2,.45,.72])stack(s1,s2,q,4.2);
 return true
}
function peabodyBuilding(o){
 if(o.name!=='Peabody Museum'||o.p.length!==27||o.holes?.length!==1)return false;
 const p=o.p,grade=buildingPad(p),y=grade.pad,low=grade.base-y,F=scienceEdges(p,y),E=15.5,V=18.4,c=museumBrick,t=museumTrim,skin=16;
 o.h=E;group(...center(p));
 const wall=(f,x0,x1,h0,h1,z=0)=>{if(x1-x0>.01&&h1>h0)f.face((x0+x1)/2,h0,x1-x0,h1-h0,z,skin,c,(x1-x0)/2.15,(h1-h0)/2.52)};
 const cope=(f,x0,x1,h,z=0)=>{for(const k of [0,1,2])f.block((x0+x1)/2,h-.75+k*.2,x1-x0,.2,z,.08+.07*k,shade(c,.92),skin);f.block((x0+x1)/2,h-.15,x1-x0,.24,z-.45,.75,t)};
 // A buttress that steps back twice and ends in a pointed cap.
 const buttress=(f,x,top,w=1,d=1.15)=>{
  const s=[[low,top*.52,d],[top*.52,top*.82,d*.62]];
  s.forEach(([a,b,k],i)=>{f.block(x,a,w-i*.12,b-a,0,k,c,skin);const n=(w-i*.12)/2,l=i?.04:d*.62;quad(f.pt(x-n,b,k),f.pt(x+n,b,k),f.pt(x+n,b+.75,l),f.pt(x-n,b+.75,l),13,shade(t,f.light*1.1));for(const e of [-n,n])quad(f.pt(x+e,b,l),f.pt(x+e,b,k),f.pt(x+e,b+.75,l),f.pt(x+e,b+.75,l),13,shade(t,.7));stoneRib(f,[[x-n-.05,b-.35],[x,b+.55],[x+n+.05,b-.35]],.15,k-.03,.14,t)});
  // The cap: a slim pier with a gablet.
  const h=top*.82+.4;f.block(x,h,w*.62,top-h,0,.36,c,skin);quad(f.pt(x-w*.36,top,.4),f.pt(x+w*.36,top,.4),f.pt(x,top+1.15,.2),f.pt(x,top+1.15,.2),13,shade(t,f.light*1.05));for(const e of [-1,1])quad(f.pt(x+e*w*.36,top,0),f.pt(x+e*w*.36,top,.4),f.pt(x,top+1.15,.2),f.pt(x,top+1.15,0),13,shade(t,e<0?.7:.9))
 };
 // One bay: tall bronze windows in a sunk panel, and a pair of small pointed ones above.
 const bay=(f,x,w,free=true)=>{
  const q=f.pt(x,0,.7),g=ground(q[0],q[2])-y,s=Math.max(1,g+.7);
  if(free){hqWindow(f,x,s,w,8.6-s,3,{c:darkBronze,bar:.72,sill:false});f.block(x,s-.25,w+.4,.24,0,.24,t);f.block(x,s+(8.6-s)*.36,w,.7,.04,.07,darkBronze);stoneRib(f,pointedArch(x,w+.5,8.75,.62,3),.26,0,.2,t);for(const e of [-1,1])stoneRib(f,[[x+e*(w/2+.22),s-.1],[x+e*(w/2+.22),8.75]],.2,0,.14,t)}
  for(const e of [-.62,.62])hqLancet(f,x+e,11.1,.58,12.5,0,1,t)
 };
 const range=(i,{plain=false,h=E}={})=>{
  const f=F[i],L=f.len;wall(f,0,L,low,h);cope(f,0,L,h);if(L<3.4)return;
  dripMold(f,0,L,.75,0,.14,.24,t);dripMold(f,0,L,10.3,0,.15,.24,t);
  const n=Math.max(1,Math.round(L/4.45)),w=L/n;for(let j=0;j<n;j++){if(!plain)bay(f,(j+.5)*w,Math.min(2.5,w*.55));if(j)buttress(f,j*w,12.6)}
 };
 // The fossil hall opens on Sachem Street and keeps its door and its room.
 galleryFront(F[3],y,y+E,grade.base,c,(f,m)=>{
  const L=f.len,d=f.pt(0,0)[1]-y;
  wall(f,0,m-2,low-d,3.36);wall(f,m+2,L,low-d,3.36);wall(f,m-2,m+2,low-d,-.02);wall(f,0,L,3.36,E-d);cope(f,0,L,E-d);dripMold(f,0,L,10.1,0,.15,.24,t);
  const n=7,w=L/n;for(let j=0;j<n;j++){const x=(j+.5)*w;if(Math.abs(x-m)>2.6)bay(f,x,2.4);else for(const e of [-.62,.62])hqLancet(f,x+e,11.1,.58,12.5,0,1,t);if(j&&Math.abs(j*w-m)>2)buttress(f,j*w,12.4)}
  // A pointed window over the door.
  stoneRib(f,[[m-1.75,4.6],...pointedArch(m,3.5,7.2,.62),[m+1.75,4.6]],.32,0,.28,t);deepGlass(f,m,3.2,4.6,7.2,.04,.62,4,3)
 });
 for(const i of [0,1,2,24,25,26])range(i,{plain:i>20});for(const i of [15,16,17,18,19,20,21,22,23])range(i);
 // ---- The two end blocks at the corner of Whitney Avenue and Sachem Street ----
 const A=[p[7],p[8],p[9],[p[7][0]+p[9][0]-p[8][0],p[7][1]+p[9][1]-p[8][1]]],B=[p[11],p[12],p[13],p[14],p[15]];
 const tall=(i,x0,x1,w)=>{const f=F[i],x=(x0+x1)/2,q=f.pt(x,0,1),g=Math.max(0,ground(q[0],q[2])-y);
  archedWall(f,x0,x1,low,V,x,w,g+.9,10.6,0,skin,c,.85,.85,t);deepGlass(f,x,w,g+.9,10.6,-.7,.85,w>2.6?4:3,5);for(const h of [4.1,7.4])f.block(x,g+h,w,.85,-.7,.16,darkBronze);
  stoneRib(f,[[x-w/2-.45,9.6],...pointedArch(x,w+.9,10.6,.85),[x+w/2+.45,9.6]],.24,0,.3,t)
 };
 const cap=(i)=>{const f=F[i];cope(f,0,f.len,V);dripMold(f,0,f.len,.75,0,.14,.24,t)};
 for(const [i,n] of [[8,3],[7,1],[11,2],[13,1]]){const f=F[i],L=f.len,w=L/n;for(let j=0;j<n;j++)tall(i,j*w,(j+1)*w,Math.min(3.2,w*.5));cap(i);for(let j=0;j<=n;j++){const x=j?j===n?L-.55:j*w:.55,q=f.pt(x,0);if(dist([q[0],q[2]],p[10])>3.4)buttress(f,x,14.6,1.1,1.25)}for(let j=0;j<n;j++)for(const e of [-.7,0,.7])hqLancet(f,(j+.5)*w+e,15,.42,15.9,0,0,t)}
 for(const i of [4,5,6,9,10,12,14]){wall(F[i],0,F[i].len,low,V);cap(i)}
 for(const q of [A,B]){const m=center(q);q.forEach((a,i)=>{const b=q[(i+1)%q.length];let s=landmarkFace(a,b,y);const u=s.pt(s.len/2,0,.5);if(inside([u[0],u[2]],q))s=landmarkFace(b,a,y);wall(s,0,s.len,E-.2,V,-.02);s.block(s.len/2,V-.15,s.len,.24,-.45,.5,t)});roof([q],y+V-.2,13,[.36,.34,.32])}
 // ---- The tower, with a door in the corner between the blocks ----
 const u=(a,b)=>{const l=dist(a,b);return [(b[0]-a[0])/l,(b[1]-a[1])/l]},da=u(p[8],p[9]),db=u(p[11],p[12]);
 let N=[-da[0]+db[0],-da[1]+db[1]];{const l=Math.hypot(...N);N=[N[0]/l,N[1]/l]}
 const k=mid2(p[10],p[9]),r=6.1,ap=r*Math.cos(PI/8),T=[k[0]-N[0]*(ap-3.1),k[1]-N[1]*(ap-3.1)],ang=Math.atan2(N[1],N[0])-PI/4,H=32.6;
 function mid2(a,b){return [(a[0]+b[0])/2,(a[1]+b[1])/2]}
 hillRounds=hillRounds.filter(q=>q[4]!=='p');hillRounds.push([...T,ap+.5,H,'p']);
 const q=f=>{const a=f.pt(f.len/2,0,1);return (a[0]-T[0])*N[0]+(a[2]-T[1])*N[1]};let front=null;
 for(let j=0;j<8;j++){
  const f=octagonFace(T,y,r,ang,j),L=f.len,x=L/2,door=q(f)>ap+.98;if(door)front=f;
  if(door){const v=f.pt(x,0,.6),g=ground(v[0],v[2])-y;archedWall(f,0,L,low,17,x,2.9,g,g+3.3,0,skin,c,.55,.85,t);for(const e of [.5,1])stoneRib(f,[[x-1.45-e/2,g],...pointedArch(x,2.9+e,g+3.3,.85),[x+1.45+e/2,g]],.24,0,.14+.14*e,t);
   deepGlass(f,x,2.9,g+2.6,g+3.3,-.5,.85,4,1);f.face(x,g,2.9,2.6,-.5,13,[.23,.12,.07]);for(const e of [-.72,.72]){f.face(x+e,g+.9,.9,1.45,-.48,21);f.block(x+e*.18,g+1.1,.05,.5,-.5,.1,brass)}f.block(x,g+2.55,2.9,.16,-.5,.14,t);
   canopiedFigure(f,x,g+8.6,0,2,3,t);for(const e of [-1,1])wallLantern(f,x+e*2.05,g+2.4,.82,.9)}
  else wall(f,0,L,low,17);
  // Two tall slots with stone louvers, one over the other.
  archedWall(f,0,L,17,H,x,2.3,20,29.2,0,skin,c,.8,.95,t);f.face(x,19.8,2.3,11.8,-.78,13,[.055,.05,.05]);
  for(let i=0;i<13;i++)f.block(x,20.2+i*.72,2.3,.14,-.76,.42,shade(t,.7));f.block(x,19.9,.22,10.7,-.4,.36,t);dripMold(f,0,L,18.6,0,.24,.34,t);dripMold(f,0,L,H-.9,0,.2,.3,t);
  stoneRib(f,[[x-1.5,28.4],...pointedArch(x,3,29.2,.95),[x+1.5,28.4]],.2,0,.24,t);f.block(x,H-.1,L,.24,-.5,.75,t);for(const e of [-1.1,0,1.1])stoneRib(f,pointedArch(x+e,.8,H-.75,.8,2),.1,0,.12,t)
 }
 // Piers climb the eight corners and end in tall pinnacles.
 for(let j=0;j<8;j++){
  const a=ang+PI/8+j*PI/4,C=[T[0]+r*Math.cos(a),T[1]+r*Math.sin(a)],s=[-Math.sin(a),Math.cos(a)];let f=landmarkFace([C[0]-s[0],C[1]-s[1]],[C[0]+s[0],C[1]+s[1]],y);const v=f.pt(1,0,1);if(dist([v[0],v[2]],T)<r)f=landmarkFace([C[0]+s[0],C[1]+s[1]],[C[0]-s[0],C[1]-s[1]],y);
  for(const [h0,h1,w,d] of [[low,18.8,1.5,.95],[18.8,26.2,1.3,.7],[26.2,33.8,1.1,.45]]){f.block(1,h0,w,h1-h0,-.7,.7+d,c,skin);const n=w/2;quad(f.pt(1-n,h1,d),f.pt(1+n,h1,d),f.pt(1+n,h1+.8,d-.3),f.pt(1-n,h1+.8,d-.3),13,shade(t,f.light*1.1));stoneRib(f,[[1-n-.04,h1-.5],[1,h1+.6],[1+n+.04,h1-.5]],.15,d-.03,.15,t);for(let h=h0+2.4;h>0&&h<h1-1.5;h+=3.1)f.block(1,h,w*.5,.5,d-.7,.75,t)}
  crocketPinnacle(f.pt(1,33.6,-.1),a,1,1.5,5.4,t,3)
 }
 const oct=[0,1,2,3,4,5,6,7].map(j=>{const a=ang+PI/8+j*PI/4;return [T[0]+r*.96*Math.cos(a),T[1]+r*.96*Math.sin(a)]});roof([oct],y+H-.1,13,[.34,.32,.3]);
 // ---- The low wall with the museum's name, on the lawn at the street corner ----
 {
  const n=[.5,.866],C=[664,-498],W=9.2,s=[n[1],-n[0]],P=(u,v)=>[C[0]+s[0]*u+n[0]*v,C[1]+s[1]*u+n[1]*v],g=ground(...C);
  let f=landmarkFace(P(-W/2,.25),P(W/2,.25),g);const v=f.pt(0,0,1);if((v[0]-C[0])*n[0]+(v[2]-C[1])*n[1]<(P(-W/2,.25)[0]-C[0])*n[0]+(P(-W/2,.25)[1]-C[1])*n[1])f=landmarkFace(P(W/2,.25),P(-W/2,.25),g);
  f.block(W/2,-.5,W,1.45,-.5,.5,[.62,.58,.52],15);f.block(W/2,.95,W+.12,.1,-.56,.62,[.72,.68,.6]);const b=turnedFace(f,g,W,-.5,0,-.5);b.face(W/2,-.5,W,1.45,0,15,[.62,.58,.52],2.3,.4);
  f.face(W/2,.2,W-.7,.58,.02,13,darkBronze);const text='YALE PEABODY MUSEUM',size=.34;strokeText((a,h)=>f.pt(W/2+a,h,.04),text,-size*(text.length*1.025-.27)/2,.32,size,[1.5,1.45,1.3]);
  hillFlats=[[A,V],[B,V],[o.holes[0],E],[[P(-W/2,.3),P(W/2,.3),P(W/2,-.3),P(-W/2,-.3)],1.05]]
 }
 // ---- Roof, and the glass over the central gallery ----
 roof([p,...o.holes],y+E-.2,13,[.37,.35,.33]);
 {
  const h=o.holes[0],a=h.slice(),long=dist(a[0],a[1])>dist(a[1],a[2])?a:[a[1],a[2],a[3],a[0]],P=(s,v,e=0)=>{const b=[long[0][0]+(long[1][0]-long[0][0])*s,long[0][1]+(long[1][1]-long[0][1])*s],d=[long[3][0]+(long[2][0]-long[3][0])*s,long[3][1]+(long[2][1]-long[3][1])*s];return [b[0]+(d[0]-b[0])*v,y+E+.2+2.6*(1-Math.abs(2*v-1))+e,b[1]+(d[1]-b[1])*v]};
  for(let i=0;i<12;i++)for(const [m,n] of [[0,.5],[.5,1]]){quad(P(i/12,m),P((i+1)/12,m),P((i+1)/12,n),P(i/12,n),28,[.8,.92,.95],2,2);quad(P(i/12-.004,m,.06),P(i/12+.004,m,.06),P(i/12+.004,n,.06),P(i/12-.004,n,.06),13,darkBronze)}
  for(const e of [0,1])quad(P(e,0),P(e,1),P(e,.5),P(e,.5),28,white,2,1)
 }
 return true
}
